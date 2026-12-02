// Maps the tab names used by flows (Images, Videos...) to the app's labels. Sets output.galleryTab.
var t = String(TAB).toLowerCase();
output.galleryTab = { all: 'All', image: 'Image', images: 'Image', video: 'Video', videos: 'Video', favorite: 'Favorites', favorites: 'Favorites' }[t] || TAB;
