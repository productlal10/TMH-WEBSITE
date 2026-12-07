/* dc-lite.js — small standalone runtime for The Manufacturing House pages.
   Renders the page template: {{ holes }} in text and attributes, on*="{{ handler }}" events,
   <sc-if value="{{ x }}"> blocks, and a Component class with state, setState,
   renderVals, componentDidMount and componentWillUnmount. */
(function () {
  var HOLE = /\{\{\s*([\w.$]+)\s*\}\}/g;
  var ONLY = /^\s*\{\{\s*([\w.$]+)\s*\}\}\s*$/;
  var comp = null, vals = {}, binds = [], queued = false, mounted = false, afterRender = [];

  function get(o, path) {
    var p = path.split('.');
    for (var i = 0; i < p.length; i++) { if (o == null) return undefined; o = o[p[i]]; }
    return o;
  }
  function str(v) { return v == null ? '' : String(v); }
  function fill(tpl) { return tpl.replace(HOLE, function (_, k) { return str(get(vals, k)); }); }
  function truthy(v) { return !!v && v !== 'false' && v !== '0'; }

  function DCLogic(props) { this.props = props || {}; this.state = {}; }
  DCLogic.prototype.setState = function (patch, cb) {
    var next = typeof patch === 'function' ? patch(this.state, this.props) : patch;
    this.state = Object.assign({}, this.state, next || {});
    if (cb) afterRender.push(cb);
    schedule();
  };
  DCLogic.prototype.forceUpdate = function () { schedule(); };
  DCLogic.prototype.renderVals = function () { return {}; };
  window.DCLogic = DCLogic;

  function schedule() {
    if (queued) return; queued = true;
    Promise.resolve().then(function () { queued = false; render(); });
  }

  function compile(node) {
    if (node.nodeType === 3) {
      if (HOLE.test(node.nodeValue)) binds.push({ t: 'text', n: node, tpl: node.nodeValue });
      HOLE.lastIndex = 0;
      return;
    }
    if (node.nodeType !== 1) return;
    var tag = node.tagName.toLowerCase();
    if (tag === 'sc-if') {
      var m = ONLY.exec(node.getAttribute('value') || '');
      var anchor = document.createComment('sc-if');
      var tpl = node.querySelector(':scope > template');
      var kids = Array.prototype.slice.call(tpl ? document.importNode(tpl.content, true).childNodes : node.childNodes);
      node.parentNode.insertBefore(anchor, node);
      node.parentNode.removeChild(node);
      kids.forEach(function (k) { compile(k); });
      binds.push({ t: 'if', a: anchor, kids: kids, key: m ? m[1] : null, lit: node.getAttribute('value'), on: false });
      return;
    }
    var attrs = Array.prototype.slice.call(node.attributes);
    attrs.forEach(function (at) {
      var name = at.name, val = at.value;
      if (name.indexOf('hint-placeholder') === 0) { node.removeAttribute(name); return; }
      var m = ONLY.exec(val);
      if (name.length > 2 && name.slice(0, 2) === 'on' && m) {
        node.removeAttribute(name);
        var key = m[1];
        node.addEventListener(name.slice(2), function (e) { var f = get(vals, key); if (typeof f === 'function') f(e); });
        return;
      }
      HOLE.lastIndex = 0;
      if (HOLE.test(val)) {
        HOLE.lastIndex = 0;
        binds.push({ t: 'attr', n: node, name: name, tpl: val });
      }
    });
    Array.prototype.slice.call(node.childNodes).forEach(compile);
  }

  function render() {
    try { vals = comp.renderVals() || {}; } catch (e) { console.error(e); return; }
    for (var i = 0; i < binds.length; i++) {
      var b = binds[i];
      if (b.t === 'text') { var t = fill(b.tpl); if (b.n.nodeValue !== t) b.n.nodeValue = t; }
      else if (b.t === 'attr') {
        var v = fill(b.tpl);
        if (b.n.getAttribute(b.name) !== v) b.n.setAttribute(b.name, v);
        if (b.name === 'value' && 'value' in b.n && b.n.value !== v) b.n.value = v;
      } else if (b.t === 'if') {
        var want = b.key ? truthy(get(vals, b.key)) : truthy(b.lit);
        if (want && !b.on) {
          var ref = b.a.nextSibling, par = b.a.parentNode;
          b.kids.forEach(function (k) { par.insertBefore(k, ref); });
          b.on = true;
        } else if (!want && b.on) {
          b.kids.forEach(function (k) { if (k.parentNode) k.parentNode.removeChild(k); });
          b.on = false;
        }
      }
    }
    if (!mounted) {
      mounted = true;
      if (comp.componentDidMount) { try { comp.componentDidMount(); } catch (e) { console.error(e); } }
    }
    var cbs = afterRender; afterRender = [];
    cbs.forEach(function (f) { try { f(); } catch (e) { console.error(e); } });
  }

  function boot() {
    var root = document.querySelector('x-dc');
    if (!root) return;
    var helmet = root.querySelector('helmet');
    if (helmet) {
      Array.prototype.slice.call(helmet.childNodes).forEach(function (k) { document.head.appendChild(k); });
      helmet.parentNode.removeChild(helmet);
    }
    var sc = document.querySelector('script[data-dc-script]');
    var props = {};
    try {
      var decl = JSON.parse(sc.getAttribute('data-props') || '{}');
      Object.keys(decl).forEach(function (k) { if (k.charAt(0) !== '$' && decl[k] && 'default' in decl[k]) props[k] = decl[k]['default']; });
    } catch (e) {}
    var Comp;
    try { Comp = new Function('DCLogic', sc.textContent + '\n;return Component;')(DCLogic); }
    catch (e) { console.error(e); return; }
    compile(root);
    comp = new Comp(props);
    if (!comp.state) comp.state = {};
    render();
    window.addEventListener('pagehide', function () { if (comp.componentWillUnmount) try { comp.componentWillUnmount(); } catch (e) {} });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
