// New Life Sangam website: menu, tabs, EMI calculator, eligibility checker, scroll effects.
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function r2(n) { return Math.round((n + Number.EPSILON) * 100) / 100; }
  function rupees(n, dec) {
    var d = dec === false ? 0 : 2;
    return '₹' + r2(n).toLocaleString('en-IN', { minimumFractionDigits: d, maximumFractionDigits: d });
  }

  /* Loan products: keep in step with the rates table in index.html */
  var LOANS = {
    emergency: { name: 'Emergency', rate: 1.0, cap: 5000, months: 6, minMember: 6 },
    education: { name: 'Education', rate: 1.25, cap: 20000, months: 10, minMember: 12 },
    income: { name: 'Income generation', rate: 1.5, cap: 50000, months: 18, minMember: 24 },
    bank: { name: 'Bank-linkage', rate: 1.5, cap: 100000, months: 24, minMember: 36 }
  };

  function emiFor(P, r, n) {
    return r === 0 ? P / n : P * r * Math.pow(1 + r, n) / (Math.pow(1 + r, n) - 1);
  }

  /* Mobile menu */
  var menuBtn = $('menuBtn'), nav = $('siteNav');
  if (menuBtn && nav) {
    menuBtn.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') { nav.classList.remove('open'); menuBtn.setAttribute('aria-expanded', 'false'); }
    });
  }

  /* Footer year and next meeting date (5th of each month) */
  if ($('year')) $('year').textContent = new Date().getFullYear();
  (function () {
    var now = new Date(), d = new Date(now.getFullYear(), now.getMonth(), 5);
    var today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    if (d < today) d = new Date(now.getFullYear(), now.getMonth() + 1, 5);
    var long = d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
    var short = d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
    if ($('nextMeeting')) $('nextMeeting').textContent = long;
    if ($('mobMeet')) $('mobMeet').textContent = short;
  })();

  /* Tabs (arrow keys, Home, End) */
  Array.prototype.forEach.call(document.querySelectorAll('.tabs'), function (group) {
    var tabs = Array.prototype.slice.call(group.querySelectorAll('[role="tab"]'));
    function select(tab, focus) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
        var panel = $(t.getAttribute('aria-controls'));
        if (panel) panel.hidden = !on;
      });
      if (focus) tab.focus();
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { select(t, false); });
      t.addEventListener('keydown', function (e) {
        var j = null;
        if (e.key === 'ArrowRight') j = (i + 1) % tabs.length;
        else if (e.key === 'ArrowLeft') j = (i - 1 + tabs.length) % tabs.length;
        else if (e.key === 'Home') j = 0;
        else if (e.key === 'End') j = tabs.length - 1;
        if (j !== null) { e.preventDefault(); select(tabs[j], true); }
      });
    });
  });

  /* EMI calculator */
  var amt = $('emiAmt');
  if (amt) {
    var type = $('emiType'), rate = $('emiRate'), months = $('emiMonths'), err = $('emiErr');
    var o = { emi: $('oEmi'), int: $('oInt'), tot: $('oTot'), apr: $('oApr'), sched: $('oSched'),
      bp: $('barP'), bi: $('barI'), pp: $('pctP'), pi: $('pctI'), cmp: $('oCompare') };

    var calc = function () {
      var P = parseFloat(amt.value), r = parseFloat(rate.value) / 100, n = parseInt(months.value, 10), problem = '';
      if (!(P > 0)) problem = 'Enter a loan amount greater than zero.';
      else if (!(r >= 0) || r > 0.1) problem = 'Enter an interest rate between 0 and 10% per month.';
      else if (!(n >= 1) || n > 60) problem = 'Enter a number of months between 1 and 60.';
      if (problem) {
        err.textContent = problem; err.hidden = false;
        o.emi.textContent = o.int.textContent = o.tot.textContent = o.apr.textContent = '–';
        o.sched.innerHTML = ''; o.cmp.innerHTML = ''; o.bp.style.width = o.bi.style.width = '0';
        o.pp.textContent = o.pi.textContent = '';
        return;
      }
      err.hidden = true;
      var emi = r2(emiFor(P, r, n)), bal = P, totalInt = 0, rows = [];
      for (var k = 1; k <= n; k++) {
        var interest = r2(bal * r);
        var principal = k === n ? r2(bal) : r2(emi - interest);
        bal = r2(bal - principal);
        totalInt += interest;
        rows.push('<tr><td>' + k + '</td><td class="n">' + rupees(principal + interest) + '</td><td class="n">' + rupees(principal) +
          '</td><td class="n">' + rupees(interest) + '</td><td class="n">' + rupees(Math.max(bal, 0)) + '</td></tr>');
      }
      totalInt = r2(totalInt);
      var total = P + totalInt, pctI = total ? totalInt / total * 100 : 0;
      o.emi.textContent = rupees(emi);
      o.int.textContent = rupees(totalInt);
      o.tot.textContent = rupees(total);
      o.apr.textContent = r2(r * 1200) + '% p.a.';
      o.sched.innerHTML = rows.join('');
      o.bp.style.width = (100 - pctI) + '%';
      o.bi.style.width = pctI + '%';
      o.pp.textContent = (100 - pctI).toFixed(1) + '%';
      o.pi.textContent = pctI.toFixed(1) + '%';

      var notes = [], flat = P * r * n;
      if (flat - totalInt > 0.5 && n > 1) {
        notes.push('Because interest is charged on the reducing balance, you pay ' + rupees(flat - totalInt) +
          ' less than if the same rate were charged on the full amount for ' + n + ' months.');
      }
      var prod = LOANS[type.value];
      if (prod) {
        if (P > prod.cap) notes.push('Note: ' + prod.name + ' loans are limited to ' + rupees(prod.cap, false) + '.');
        if (n > prod.months) notes.push('Note: ' + prod.name + ' loans run for at most ' + prod.months + ' months.');
      }
      o.cmp.innerHTML = notes.join('<br>');
    };

    type.addEventListener('change', function () {
      var prod = LOANS[type.value];
      if (prod) {
        rate.value = prod.rate;
        if (parseInt(months.value, 10) > prod.months) months.value = prod.months;
        if (parseFloat(amt.value) > prod.cap) amt.value = prod.cap;
      }
      calc();
    });
    rate.addEventListener('input', function () {
      var prod = LOANS[type.value];
      if (prod && parseFloat(rate.value) !== prod.rate) type.value = 'custom';
      calc();
    });
    [amt, months].forEach(function (el) { el.addEventListener('input', calc); });
    $('emiForm').addEventListener('submit', function (e) { e.preventDefault(); });
    calc();
  }

  /* Eligibility checker */
  var eType = $('eType');
  if (eType) {
    var ids = ['eType', 'eMonths', 'eSavings', 'eAttend', 'eOverdue'];
    var check = function () {
      var prod = LOANS[eType.value];
      var mem = parseInt($('eMonths').value, 10), sav = parseFloat($('eSavings').value), att = parseFloat($('eAttend').value);
      var overdue = $('eOverdue').value === 'yes';
      if (!(mem >= 0)) mem = 0; if (!(sav >= 0)) sav = 0; if (!(att >= 0)) att = 0;
      var limit = Math.floor(Math.min(sav * 4, prod.cap) / 100) * 100;
      var tests = [
        { ok: mem >= prod.minMember, label: 'Member for at least ' + prod.minMember + ' months', val: mem + ' months' },
        { ok: att >= 80, label: 'Meeting attendance of 80% or more', val: att + '%' },
        { ok: !overdue, label: 'No overdue instalment', val: overdue ? 'Overdue' : 'None' },
        { ok: limit > 0, label: 'Savings give a loan limit (4× savings)', val: rupees(sav * 4, false) }
      ];
      var failed = tests.filter(function (t) { return !t.ok; });
      var pass = failed.length === 0;
      var v = $('eVerdict');
      v.className = 'verdict ' + (pass ? 'yes' : 'no');
      v.innerHTML = pass
        ? 'You can apply for the ' + prod.name.toLowerCase() + ' loan<small>You meet every requirement. The members approve at the monthly meeting.</small>'
        : 'Not eligible yet<small>' + failed.map(function (t) { return t.label; }).join('; ') + '.</small>';
      $('eChecks').innerHTML = tests.map(function (t) {
        return '<li class="' + (t.ok ? 'pass' : 'fail') + '"><span>' + t.label + '</span><b>' + (t.ok ? '✓ ' : '✗ ') + t.val + '</b></li>';
      }).join('');
      $('eMax').textContent = pass ? rupees(limit, false) : '–';
      $('eEmi').textContent = pass ? rupees(emiFor(limit, prod.rate / 100, prod.months)) : '–';
      $('eTerms').textContent = prod.rate.toFixed(2) + '% · ' + prod.months + ' mo';
    };
    ids.forEach(function (id) { $(id).addEventListener('input', check); $(id).addEventListener('change', check); });
    $('eligForm').addEventListener('submit', function (e) { e.preventDefault(); });
    check();
  }

  /* Header shadow and active link */
  var head = document.querySelector('.site-head');
  if (head) {
    var onScroll = function () { head.classList.toggle('scrolled', window.scrollY > 8); };
    window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  }
  if ('IntersectionObserver' in window && nav) {
    var links = {};
    Array.prototype.forEach.call(nav.querySelectorAll('a[href^="#"]'), function (a) { links[a.getAttribute('href').slice(1)] = a; });
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        Object.keys(links).forEach(function (k) { links[k].classList.toggle('active', k === en.target.id); });
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    Object.keys(links).forEach(function (k) { var s = $(k); if (s) spy.observe(s); });

    /* Scroll reveal: only elements below the fold are hidden, so nothing is blank at load */
    if (!reduce) {
      var sel = '.sec-head, .rules li, .product, .panel, .process li, .calc, .ratios > div, .stmt, .notices, .steps li, .faq details, .levels li, .stats, .tabs, .tbl-wrap, .example-note';
      var vh = window.innerHeight, items = Array.prototype.slice.call(document.querySelectorAll(sel)).filter(function (el) {
        return el.getBoundingClientRect().top > vh * 0.95 && !el.closest('.tabpanel[hidden]');
      });
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
      }, { rootMargin: '0px 0px -6% 0px' });
      items.forEach(function (el, i) { el.classList.add('reveal'); el.style.setProperty('--d', (i % 4) * 70 + 'ms'); io.observe(el); });
      setTimeout(function () { items.forEach(function (el) { if (el.getBoundingClientRect().top < window.innerHeight * 1.2) el.classList.add('in'); }); }, 2500);
    }
  }
})();
