(() => {
 'use strict';
 const url=new URL(location.href);
 const {machines,methodology:{nodes,stages}}=JSON.parse(document.getElementById('technique-map-data').textContent);
 const esc=value=>String(value).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
 const reading=window.STBReadingMap(document.getElementById('reading-map'),{
  machines,nodes,phases:stages,esc
 });
 reading.load(url.searchParams.get('machine'),true);
})();