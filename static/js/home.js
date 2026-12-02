$(document).ready(function () {
	let searchParams = new URLSearchParams(window.location.search);
	$("#header").load("common/header.html", function(){
		$("#contact_me_header").click(function(){
			event.preventDefault();
			goContactMe();
		});
	}); 
	$("#menu").load("common/menu.html", function(){
		$("#btn_about").click(function(){
			event.preventDefault();
			goAboutMe();
		});
		
		$("#btn_work_projects").click(function(){
			event.preventDefault();
			goWorkProjects();
		});
		
		$("#btn_personal_projects").click(function(){
			event.preventDefault();
			goPersonalProjects();
		});
		
		$("#btn_pills").click(function(){
			event.preventDefault();
			goPills();
		});	
		
		$("#btn_upcoming_content").click(function(){
			event.preventDefault();
			goUpcomingContent();
		});
	});
	
	if(!searchParams.has("article")){
		$("#divMainContent").load("about.html", function(){
			loadBreadcrumbEvents();
		});
	}else{
		// Allow for direct article -> http://localhost/?article=/pills/wireshark_vnc_capture.html&title=Wireshark%20VNC%20Capture
		var articlePath = searchParams.get("article");
		var articleTitle = searchParams.get("title");
		var articleDescription = searchParams.get("description");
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
			if(articlePath != "undefined" && articlePath != ""){
				$("#article_breadcrumb").html(articleTitle);
				$("#article_body").load(articlePath, function(responseText, textStatus){
					if (textStatus !== "error") showArticleGallery(articlePath);
					loadJS("static/js/prism.js", true);
					animateToTop();
				});
			}else{
				$("#article_breadcrumb").html("Under construction!");
				$("#article_body").load("common/under_construction.html", function(){
					$("#article_title").html("Ooops, there is no more info about this article yet!");
					$("#article_title_description").html("This is probably due to me adding the article to the list before making a page for it.<br>If you want more <i>information about this specific topic</i>, you can always <a class='text-danger' href='mailto:martinez.picardo.victor@gmail.com' target='_blank'>contact me <i class='fas fa-envelope'></i></a> to fill in this article.");
					$("#article_title_description").append('<br>I am also available for <span class="text-warning">real time feedback about it on </span><a class="text-primary" href="https://discord.gg/stu2vkJ" target="_blank">Discord <i class="fab fa-discord"></i></a>.');
					$("#article_title_description").append('<br>And you can also find me on <a class="text-info" href="https://t.me/victor_smp" target="_blank">Telegram <i class="fab fa-telegram-plane"></i></a>.');
					animateToTop();
				});
			}
		});
	}
	
	if(isMobile){
		$(".sidebar-mini").addClass("sidebar-collapse");
	}else{
		$(".sidebar-mini").removeClass("sidebar-collapse");
	}
		
	document.getElementById("year_footer").innerHTML = new Date().getFullYear();
});

window.addEventListener("popstate", function(e) {
	if(window.location.hash !== "#article" && $("#article_body").length > 0) {
		if(currentMenuTab == "about_me") goAboutMe();
		else if(currentMenuTab == "work_projects") goWorkProjects();
		else if(currentMenuTab == "personal_projects") goPersonalProjects();
		else if(currentMenuTab == "pills") goPills();
		else if(currentMenuTab == "upcoming_content") goUpcomingContent();
	}
});

function goAboutMe(){
	if(typeof event !== 'undefined' && event) event.preventDefault();
	if(window.location.hash === "#article") history.replaceState(null, "", window.location.pathname + window.location.search);
	currentMenuTab = "about_me";
	$(".nav-link").removeClass("active");
	$("#btn_about").addClass("active");
	$("#divMainContent").load("about.html", function(){
		loadBreadcrumbEvents();
		animateToTop();
	});
}

function goWorkProjects(){
	if(typeof event !== 'undefined' && event) event.preventDefault();
	if(window.location.hash === "#article") history.replaceState(null, "", window.location.pathname + window.location.search);
	currentMenuTab = "work_projects";
	$(".nav-link").removeClass("active");
	$("#btn_work_projects").addClass("active");
	$("#divMainContent").load("work_projects.html", function(){
		workProjectsEvents();
		animateToTop();
	});
}

function goPersonalProjects(){
	if(typeof event !== 'undefined' && event) event.preventDefault();
	if(window.location.hash === "#article") history.replaceState(null, "", window.location.pathname + window.location.search);
	currentMenuTab = "personal_projects";
	$(".nav-link").removeClass("active");
	$("#btn_personal_projects").addClass("active");
	$("#divMainContent").load("personal_projects.html", function(){
		personalProjectsEvents();
		animateToTop();
	});
}

function goPills(){
	if(typeof event !== 'undefined' && event) event.preventDefault();
	if(window.location.hash === "#article") history.replaceState(null, "", window.location.pathname + window.location.search);
	currentMenuTab = "pills";
	$(".nav-link").removeClass("active");
	$("#btn_pills").addClass("active");
	$("#divMainContent").load("pills.html", function(){
		pillsEvents();
		animateToTop();
	});
}

function goUpcomingContent(){
	if(typeof event !== 'undefined' && event) event.preventDefault();
	if(window.location.hash === "#article") history.replaceState(null, "", window.location.pathname + window.location.search);
	currentMenuTab = "upcoming_content";
	$(".nav-link").removeClass("active");
	$("#btn_upcoming_content").addClass("active");
	$("#divMainContent").load("upcoming_content.html", function(){
		animateToTop();
		loadBreadcrumbEvents();
	});
}

function goContactMe(){
	if(typeof event !== 'undefined' && event) event.preventDefault();
	if(window.location.hash === "#article") history.replaceState(null, "", window.location.pathname + window.location.search);
	copyMail();
}
