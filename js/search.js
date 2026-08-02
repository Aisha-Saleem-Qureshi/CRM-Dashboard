/* ===========================================================
   ADVANCED SEARCH
   global search across customers + transactions
   =========================================================== */
const SearchModule = (function(){
  let debounceTimer = null;

  function highlight(text){ return text; }

  function run(query){
    const resultsBox = document.getElementById('searchResults');
    const q = query.trim().toLowerCase();
    if(!q){ resultsBox.classList.remove('active'); resultsBox.innerHTML=''; return; }

    const custMatches = Store.customers.filter(c =>
      c.name.toLowerCase().includes(q) || c.company.toLowerCase().includes(q) || c.email.toLowerCase().includes(q)
    ).slice(0,5);
    const txMatches = Store.transactions.filter(t =>
      t.name.toLowerCase().includes(q) || t.product.toLowerCase().includes(q)
    ).slice(0,5);

    if(custMatches.length === 0 && txMatches.length === 0){
      resultsBox.innerHTML = '<div class="sr-empty">No results found</div>';
      resultsBox.classList.add('active');
      return;
    }

    let html = '';
    if(custMatches.length){
      html += '<div class="sr-group-label">Customers</div>';
      html += custMatches.map(c => `<div class="sr-item"><span>${c.name} — ${c.company}</span><span class="badge ${c.status}">${c.status}</span></div>`).join('');
    }
    if(txMatches.length){
      html += '<div class="sr-group-label">Transactions</div>';
      html += txMatches.map(t => `<div class="sr-item"><span>${t.name} — ${t.product}</span><span class="mono">Rs ${t.amount.toLocaleString()}</span></div>`).join('');
    }
    resultsBox.innerHTML = html;
    resultsBox.classList.add('active');
  }

  function bind(){
    const input = document.getElementById('globalSearch');
    input.addEventListener('input', function(){
      clearTimeout(debounceTimer);
      const val = this.value;
      // debounce to avoid excessive re-render / would-be API calls on every keystroke
      debounceTimer = setTimeout(() => run(val), 220);
    });
    document.addEventListener('click', function(e){
      const wrap = document.querySelector('.search-wrap');
      if(!wrap.contains(e.target)){
        document.getElementById('searchResults').classList.remove('active');
      }
    });
  }

  return { bind };
})();
