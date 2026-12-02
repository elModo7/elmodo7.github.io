var personalProjectsPage = 0;

function personalProjectsEvents(){
	unbindEvents();
	var itemsPerRow = 3;
	const itemsPerPage = 9;
	const totalPages = Math.ceil(personalProjects.length / itemsPerPage);
	const pageStart = personalProjectsPage * itemsPerPage;
	const pageProjects = personalProjects.slice(pageStart, pageStart + itemsPerPage);
	const showMotionToggle = window.matchMedia("(prefers-reduced-motion: reduce)").matches &&
		pageProjects.some(project => articleGalleryImages(project).length > 1);
	var personalProjectsHTML = showMotionToggle ?
		'<div class="custom-control custom-switch"><input type="checkbox" class="custom-control-input" id="animate_project_covers">' +
		'<label class="custom-control-label" for="animate_project_covers">Animate covers</label></div>' : '';
	for (const [key, value] of pageProjects.entries()) {
		if(key % itemsPerRow == 0){
			personalProjectsHTML += '<div class="row mt-4">';
		}
		personalProjectsHTML += '<div class="col-sm-4 mb-4 d-flex align-items-stretch">';
		personalProjectsHTML += '<div class="glass-card p-3 w-100 position-relative d-flex flex-column">';
		personalProjectsHTML += '<div class="mb-2">';
		for (const [keyBadge, valueBadge] of Object.entries(value.badges)) {
			personalProjectsHTML +=	'<span class="badge ' + valueBadge.color + '">' + valueBadge.name + '</span> ';
		}
		personalProjectsHTML += '</div>';
		personalProjectsHTML += '<a ' + (value.url == '' ? '' : ('href="' + value.url + '" target="_blank"')) + ' class="link article-link flex-grow-1 d-flex flex-column" article="' + value.page + '" title="' + value.title + '" description="' + value.description + '">';
		personalProjectsHTML +=	'<div class="article-image column mb-3 mt-2"><div>' + renderArticleImage(value) + '</div></div>';
		if(value.ribbon && value.ribbon.color && value.ribbon.name){
			personalProjectsHTML +=	'<div class="ribbon-wrapper ribbon-lg">';
			personalProjectsHTML +=	'<div class="ribbon ' + value.ribbon.color + ' text-lg">' + value.ribbon.name + '</div></div>';
		}
		personalProjectsHTML += '<h4 class="text-center mt-auto font-weight-bold">' + value.title + '</h4><p class="text-center text-secondary">' + value.description + '</p></a></div></div>';
		if((key + 1) % itemsPerRow == 0 || key + 1 == pageProjects.length){
			personalProjectsHTML += '</div>';
		}
	}

	if(personalProjects.length > itemsPerPage){
		personalProjectsHTML += '<br><br><div class="row col-sm-12"><div class="col-sm-12 col-md-12 d-flex justify-content-center"><div class="dataTables_paginate paging_simple_numbers" id="example2_paginate"><ul class="pagination">';
		personalProjectsHTML += '<li class="paginate_button page-item previous ' + (personalProjectsPage == 0 ? 'disabled' : '') + '" id="example2_previous"><a href="#" aria-controls="example2" data-dt-idx="' + personalProjectsPage + '" tabindex="0" class="page-link">Previous</a></li>';
		
		var info = numPagesToShowInPagination(parseInt(personalProjectsPage) + 1, totalPages);
		for (const [key, value] of Object.entries(info.pages)) {
			personalProjectsHTML +=	'<li class="paginate_button page-item ' + ((parseInt(key) + 1 == info.activePageIndex) ? 'active' : '') + '"><a href="#" aria-controls="example2" data-dt-idx="' + value + '" tabindex="0" class="page-link">' + value + '</a></li>';
		}

		personalProjectsHTML += '<li class="paginate_button page-item next ' + ((parseInt(personalProjectsPage) + 1 == totalPages) ? 'disabled' : '') + '" id="example2_next"><a href="#" aria-controls="example2" data-dt-idx="' + parseInt(parseInt(personalProjectsPage) + 2) + '" tabindex="0" class="page-link">Next</a></li></ul></div></div></div>';
	}
	
	$("#body_personal_projects").html(personalProjectsHTML);
	bindProjectCoverMotion();
	loadBreadcrumbEvents();
	bindPersonalProjectsPagination();
	bindArticles(); // Important after pagination
}

function bindProjectCoverMotion() {
	const list = document.getElementById("body_personal_projects");
	const toggle = document.getElementById("animate_project_covers");
	list.removeAttribute("data-animate-covers");
	if (!toggle) return;

	const preference = "personalProjects.animateCovers";
	try {
		toggle.checked = localStorage.getItem(preference) === "true";
	} catch {
		// The switch still works for the open page if storage is unavailable.
	}
	list.toggleAttribute("data-animate-covers", toggle.checked);
	toggle.addEventListener("change", () => {
		list.toggleAttribute("data-animate-covers", toggle.checked);
		try {
			localStorage.setItem(preference, String(toggle.checked));
		} catch {
			// Keep the current selection even when the browser can't save it.
		}
	});
}

function bindPersonalProjectsPagination(){
	$(".page-link").click(function(){
		event.preventDefault();
		personalProjectsPage = parseInt($(this).attr("data-dt-idx")) - 1;
		personalProjectsEvents();
		animateToTop();
	});
}
