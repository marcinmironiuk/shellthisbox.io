(() => {
 const form=document.querySelector('#terminal-search-form');
 if(!form)return;
 const input=form.querySelector('input');
 document.querySelectorAll('[data-query]').forEach(button=>button.addEventListener('click',()=>{
  input.value=button.dataset.query; input.dispatchEvent(new Event('input',{bubbles:true})); input.focus();
 }));
})();
