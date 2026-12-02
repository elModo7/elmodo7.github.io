function numPagesToShowInPagination(curPage, totalPages) {
    // Pagination allows max 7 pages ex: [Prev 1, 2, 3, 4, 5, 6, 7 Next]
    const maxPagesToShow = 5;
    let startPage, endPage;

    if (totalPages <= maxPagesToShow) {
        // Less than or equal to maxPagesToShow, show all pages
        startPage = 1;
        endPage = totalPages;
    } else {
        if (curPage <= Math.ceil(maxPagesToShow / 2)) {
            // Near the start
            startPage = 1;
            endPage = maxPagesToShow;
        } else if (curPage + Math.floor(maxPagesToShow / 2) >= totalPages) {
            // Near the end
            startPage = totalPages - maxPagesToShow + 1;
            endPage = totalPages;
        } else {
            // Somewhere in the middle
            startPage = curPage - Math.floor(maxPagesToShow / 2);
            endPage = curPage + Math.floor(maxPagesToShow / 2);
        }
    }

    // Create the pages array
    const pages = Array.from({
        length: (endPage - startPage + 1)
    }, (_, i) => startPage + i);

    // Determine the active page index within the displayed pages
    let activePageIndex = pages.indexOf(curPage) + 1; // +1 to make it 1-based

    return {
        pages,
        activePageIndex
    };
}

function unbindEvents(){
	$(".page-link").unbind(); // Pagination
	$(".article-link").unbind(); // Articles
}

function articleGalleryImages(article) {
	const images = article.imageGallery?.images;
	return Array.isArray(images)
		? [...new Set(images.filter(image => typeof image === "string" && image.trim()))]
		: [];
}

function renderArticleImage(article, imageClasses = "img-fluid article-image w-100", showControls = false) {
	const escapeAttribute = value => String(value ?? "").replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;");
	const title = escapeAttribute(article.title.replace(/<[^>]*>/g, ""));
	const images = articleGalleryImages(article);
	if (images.length < 2) {
		return '<figure><img src="' + escapeAttribute(images[0] ?? article.img) + '" alt="' + title + '" class="' + imageClasses + '"></figure>';
	}

	const { intervalMs, fadeMs } = article.imageGallery;
	const interval = Number.isFinite(intervalMs) && intervalMs > 0 && intervalMs <= 2147483647 ? intervalMs : 4000;
	const fade = Number.isFinite(fadeMs) && fadeMs >= 0 ? fadeMs : 650;
	const slides = images.map((image, index) => {
		const attributes = index === 0 ? 'alt="' + title + '" data-active' : 'alt="" aria-hidden="true"';
		return '<img src="' + escapeAttribute(image) + '" ' + attributes + ' class="img-fluid article-image w-100">';
	});
	const controls = showControls ? '<div class="article-gallery-controls" role="group" aria-label="Cover images">' +
		images.map((image, index) => {
			const number = index + 1;
			return '<button type="button" class="btn btn-sm btn-outline-secondary" data-slide="' + index +
				'" aria-label="Show image ' + number + '" aria-pressed="' + (index === 0) + '">' + number + '</button>';
		}).join("") + '<button type="button" class="btn btn-sm btn-outline-secondary" data-pause>Pause</button></div>' : "";

	return '<figure class="article-gallery-frame"><article-cover-gallery data-interval-ms="' + interval +
		'" data-fade-ms="' + fade + '"><div class="article-gallery-slides">' + slides.join("") + '</div>' +
		controls + '</article-cover-gallery></figure>';
}

class ArticleCoverGallery extends HTMLElement {
	connectedCallback() {
		this.addEventListener("click", this.handleControl);
		this.schedule();
	}

	disconnectedCallback() {
		this.removeEventListener("click", this.handleControl);
		clearTimeout(this.timer);
		this.animation?.cancel();
		this.animation = null;
	}

	handleControl = event => {
		const button = event.target.closest("button");
		if (!button) return;
		if (button.hasAttribute("data-pause")) {
			this.paused = !this.paused;
			button.textContent = this.paused ? "Play" : "Pause";
			this.schedule();
		} else if (button.hasAttribute("data-slide")) {
			const image = this.querySelectorAll(".article-gallery-slides img")[Number(button.dataset.slide)];
			if (image?.complete && image.naturalWidth > 0) this.show(image);
		}
	};

	schedule() {
		clearTimeout(this.timer);
		if (this.isConnected && !this.paused) {
			this.timer = setTimeout(() => this.advance(), Number(this.dataset.intervalMs));
		}
	}

	prefersReducedMotion() {
		return window.matchMedia("(prefers-reduced-motion: reduce)").matches &&
			!this.closest("[data-animate-covers]");
	}

	advance() {
		const focusedCard = this.closest("a.article-link:focus-visible");
		if (this.animation || document.hidden || this.prefersReducedMotion() || focusedCard) {
			this.schedule();
			return;
		}

		const current = this.querySelector("[data-active]");
		const images = [...this.querySelectorAll(".article-gallery-slides img")];
		const index = images.indexOf(current);
		const next = images.slice(index + 1).concat(images.slice(0, index))
			.find(image => image.complete && image.naturalWidth > 0);
		if (next) this.show(next);
		else this.schedule();
	}

	async show(next) {
		clearTimeout(this.timer);
		this.animation?.cancel();
		this.animation = null;
		const current = this.querySelector("[data-active]");
		if (next === current) {
			this.schedule();
			return;
		}

		const fade = this.prefersReducedMotion() ? 0 : Number(this.dataset.fadeMs);
		if (fade > 0) {
			const animation = next.animate({ opacity: [0, 1], zIndex: [1, 1] }, { duration: fade, easing: "ease-in-out", fill: "forwards" });
			this.animation = animation;
			try {
				await animation.finished;
			} catch {
				return;
			}
			if (this.animation !== animation) return;
		}
		current.removeAttribute("data-active");
		next.setAttribute("data-active", "");
		this.animation?.cancel();
		this.animation = null;
		const activeIndex = Array.from(next.parentElement.children).indexOf(next);
		this.querySelectorAll("[data-slide]").forEach((button, index) => {
			button.setAttribute("aria-pressed", index === activeIndex);
		});
		this.schedule();
	}
}

customElements.define("article-cover-gallery", ArticleCoverGallery);

function showArticleGallery(articlePath) {
	const container = document.getElementById("article_gallery");
	const path = articlePath.replace(/^(?:\.\/|\/)+/, "");
	const section = path.split("/")[0];
	const catalogs = { personal_projects: personalProjects, work_projects: workProjects, pills };
	if (!container || !Object.hasOwn(catalogs, section)) return;

	const render = articles => {
		const article = articles.find(item => item.page === path);
		if (container.isConnected && article && (article.img || articleGalleryImages(article).length)) {
			container.innerHTML = renderArticleImage(article, undefined, true);
			container.hidden = false;
		}
	};
	if (catalogs[section]) {
		render(catalogs[section]);
	} else {
		fetch("static/data/" + section + ".json").then(response => response.json()).then(render).catch(() => {});
	}
}

function bindArticles(){
	$(".article-link").click(function(){
		if($(this).attr('href') === undefined) { 
			var articlePath = $(this).attr("article");
			var articleTitle = $(this).attr("title");
			var articleDescription = $(this).attr("description");
			if(articlePath != "undefined" && articlePath != ""){
				history.pushState(null, "", "#article");
				$("#divMainContent").load("common/article.html", function(){
					$("#article_title").html(articleTitle);
					$("#article_title_description").html(articleDescription);
					removeBreadcrumbClasses();
					if(currentMenuTab == "about_me"){
						$("#article_breadcrumb_menu").addClass("goAboutMe");
						$("#article_breadcrumb_menu").html("About me");
					}else if(currentMenuTab == "work_projects"){
						$("#article_breadcrumb_menu").addClass("goWorkProjects");
						$("#article_breadcrumb_menu").html("Work projects");
					}else if(currentMenuTab == "personal_projects"){
						$("#article_breadcrumb_menu").addClass("goPersonalProjects");
						$("#article_breadcrumb_menu").html("Personal projects");
					}else if(currentMenuTab == "pills"){
						$("#article_breadcrumb_menu").addClass("goPills");
						$("#article_breadcrumb_menu").html("Pills & Code Snippets");
					}else if(currentMenuTab == "upcoming_content"){
						$("#article_breadcrumb_menu").addClass("goUpcomingContent");
						$("#article_breadcrumb_menu").html("Content Log");
					}
					loadBreadcrumbEvents();
					
					$("#article_breadcrumb").html(articleTitle);
					$("#article_body").load(articlePath, function(responseText, textStatus, XMLHttpRequest){
						loadJS("static/js/prism.js", true);
						if(textStatus == "error"){
							$("#article_breadcrumb").html("Under construction!");
							$("#article_body").load("common/under_construction.html", function(responseText, textStatus, XMLHttpRequest){
								$("#article_title").html("Ooops, there is no more info about this article yet!");
								$("#article_title_description").html("This is probably due to me adding the article to the list before making a page for it.<br>If you want more <i>information about this specific topic</i>, you can always <a class='text-danger' href='mailto:martinez.picardo.victor@gmail.com' target='_blank' onclick='copyMail()'>contact me <i class='fas fa-envelope'></i></a> to fill in this article.");
								$("#article_title_description").append('<br>I am also available for <span class="text-warning">real time feedback about it on </span><a class="text-primary" href="https://discord.gg/stu2vkJ" target="_blank">Discord <i class="fab fa-discord"></i></a>.');
								$("#article_title_description").append('<br>And you can also find me on <a class="text-info" href="https://t.me/victor_smp" target="_blank">Telegram <i class="fab fa-telegram-plane"></i></a>.');
							});
						}else{
							showArticleGallery(articlePath);
						}
						animateToTop();
					});
				});
			}else{
				// Article has no defined page nor url attached, do nothing (sometimes I may want to show a preview in the list of projects but not necessarily create a whole article for it, this is specially the case with most work projects where I can not disclose much info about them via public articles, but I am fond of asking questions in interviews)
			}
		}
	});
}

function loadBreadcrumbEvents(){
	$(".goAboutMe").unbind();
	$(".goAboutMe").click(function(){
		goAboutMe();
	});
	
	$(".goWorkProjects").unbind();
	$(".goWorkProjects").click(function(){
		goWorkProjects();
	});
	
	$(".goPersonalProjects").unbind();
	$(".goPersonalProjects").click(function(){
		goPersonalProjects();
	})	;
	
	$(".goPills").unbind();
	$(".goPills").click(function(){
		goPills();
	});
	
	$(".goUpcomingContent").unbind();
	$(".goUpcomingContent").click(function(){
		goUpcomingContent();
	});
}

function removeBreadcrumbClasses(){
	$("#article_breadcrumb_menu").removeClass("goAboutMe");
	$("#article_breadcrumb_menu").removeClass("goWorkProjects");
	$("#article_breadcrumb_menu").removeClass("goPersonalProjects");
	$("#article_breadcrumb_menu").removeClass("goPills");
	$("#article_breadcrumb_menu").removeClass("goUpcomingContent");
}

function loadJS(FILE_URL, async = true) {
  let scriptEle = document.createElement("script");

  scriptEle.setAttribute("src", FILE_URL);
  scriptEle.setAttribute("type", "text/javascript");
  scriptEle.setAttribute("async", async);

  document.body.appendChild(scriptEle);

  // success event 
  scriptEle.addEventListener("load", () => {
    console.log("File loaded")
  });
   // error event
  scriptEle.addEventListener("error", (ev) => {
    console.log("Error on loading file", ev);
  });
}

function animateToTop(){
	$("html, body").animate({ scrollTop: 0 }, "slow");
	$("#divMainContent").removeClass("page-transition");
	void document.getElementById("divMainContent").offsetWidth; // trigger reflow
	$("#divMainContent").addClass("page-transition");
}

function copyMail(){
	navigator.clipboard.writeText("martinez.picardo.victor@gmail.com");

	toastr.options = {
	  "closeButton": false,
	  "debug": false,
	  "newestOnTop": false,
	  "progressBar": false,
	  "positionClass": "toast-top-center",
	  "preventDuplicates": false,
	  "onclick": null,
	  "showDuration": "300",
	  "hideDuration": "1000",
	  "timeOut": "5000",
	  "extendedTimeOut": "1000",
	  "showEasing": "swing",
	  "hideEasing": "linear",
	  "showMethod": "fadeIn",
	  "hideMethod": "fadeOut"
	}
	toastr["success"]("martinez.picardo.victor@gmail.com", "Copied to Clipboard")
	//toastr.success('Mail copied to the clipboard!', 'Copied');
}
