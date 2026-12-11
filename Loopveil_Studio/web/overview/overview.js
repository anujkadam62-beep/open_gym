var Ux = (e) => {
  throw TypeError(e);
};
var Ix = (e, t, r) => t.has(e) || Ux("Cannot " + r);
var hn = (e, t, r) => (Ix(e, t, "read from private field"), r ? r.call(e) : t.get(e)), Lx = (e, t, r) => t.has(e) ? Ux("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, r), ap = (e, t, r, i) => (Ix(e, t, "write to private field"), i ? i.call(e, r) : t.set(e, r), r);
function lj(e, t) {
  for (var r = 0; r < t.length; r++) {
    const i = t[r];
    if (typeof i != "string" && !Array.isArray(i)) {
      for (const u in i)
        if (u !== "default" && !(u in e)) {
          const c = Object.getOwnPropertyDescriptor(i, u);
          c && Object.defineProperty(e, u, c.get ? c : {
            enumerable: !0,
            get: () => i[u]
          });
        }
    }
  }
  return Object.freeze(Object.defineProperty(e, Symbol.toStringTag, { value: "Module" }));
}
function $E(e) {
  return e && e.__esModule && Object.prototype.hasOwnProperty.call(e, "default") ? e.default : e;
}
var ip = { exports: {} }, Wc = {};
var kx;
function uj() {
  if (kx) return Wc;
  kx = 1;
  var e = /* @__PURE__ */ Symbol.for("react.transitional.element"), t = /* @__PURE__ */ Symbol.for("react.fragment");
  function r(i, u, c) {
    var f = null;
    if (c !== void 0 && (f = "" + c), u.key !== void 0 && (f = "" + u.key), "key" in u) {
      c = {};
      for (var d in u)
        d !== "key" && (c[d] = u[d]);
    } else c = u;
    return u = c.ref, {
      $$typeof: e,
      type: i,
      key: f,
      ref: u !== void 0 ? u : null,
      props: c
    };
  }
  return Wc.Fragment = t, Wc.jsx = r, Wc.jsxs = r, Wc;
}
var Hx;
function oj() {
  return Hx || (Hx = 1, ip.exports = uj()), ip.exports;
}
var U = oj(), lp = { exports: {} }, Ee = {};
var Bx;
function cj() {
  if (Bx) return Ee;
  Bx = 1;
  var e = /* @__PURE__ */ Symbol.for("react.transitional.element"), t = /* @__PURE__ */ Symbol.for("react.portal"), r = /* @__PURE__ */ Symbol.for("react.fragment"), i = /* @__PURE__ */ Symbol.for("react.strict_mode"), u = /* @__PURE__ */ Symbol.for("react.profiler"), c = /* @__PURE__ */ Symbol.for("react.consumer"), f = /* @__PURE__ */ Symbol.for("react.context"), d = /* @__PURE__ */ Symbol.for("react.forward_ref"), v = /* @__PURE__ */ Symbol.for("react.suspense"), m = /* @__PURE__ */ Symbol.for("react.memo"), g = /* @__PURE__ */ Symbol.for("react.lazy"), p = /* @__PURE__ */ Symbol.for("react.activity"), y = /* @__PURE__ */ Symbol.for("react.view_transition"), _ = Symbol.iterator;
  function S(z) {
    return z === null || typeof z != "object" ? null : (z = _ && z[_] || z["@@iterator"], typeof z == "function" ? z : null);
  }
  var x = {
    isMounted: function() {
      return !1;
    },
    enqueueForceUpdate: function() {
    },
    enqueueReplaceState: function() {
    },
    enqueueSetState: function() {
    }
  }, E = Object.assign, A = {};
  function C(z, te, pe) {
    this.props = z, this.context = te, this.refs = A, this.updater = pe || x;
  }
  C.prototype.isReactComponent = {}, C.prototype.setState = function(z, te) {
    if (typeof z != "object" && typeof z != "function" && z != null)
      throw Error(
        "takes an object of state variables to update or a function which returns an object of state variables."
      );
    this.updater.enqueueSetState(this, z, te, "setState");
  }, C.prototype.forceUpdate = function(z) {
    this.updater.enqueueForceUpdate(this, z, "forceUpdate");
  };
  function N() {
  }
  N.prototype = C.prototype;
  function R(z, te, pe) {
    this.props = z, this.context = te, this.refs = A, this.updater = pe || x;
  }
  var D = R.prototype = new N();
  D.constructor = R, E(D, C.prototype), D.isPureReactComponent = !0;
  var M = Array.isArray;
  function P() {
  }
  var $ = { H: null, A: null, T: null, S: null }, X = Object.prototype.hasOwnProperty;
  function F(z, te, pe) {
    var ge = pe.ref;
    return {
      $$typeof: e,
      type: z,
      key: te,
      ref: ge !== void 0 ? ge : null,
      props: pe
    };
  }
  function J(z, te) {
    return F(z.type, te, z.props);
  }
  function G(z) {
    return typeof z == "object" && z !== null && z.$$typeof === e;
  }
  function se(z) {
    var te = { "=": "=0", ":": "=2" };
    return "$" + z.replace(/[=:]/g, function(pe) {
      return te[pe];
    });
  }
  var fe = /\/+/g;
  function ve(z, te) {
    return typeof z == "object" && z !== null && z.key != null ? se("" + z.key) : te.toString(36);
  }
  function W(z) {
    switch (z.status) {
      case "fulfilled":
        return z.value;
      case "rejected":
        throw z.reason;
      default:
        switch (typeof z.status == "string" ? z.then(P, P) : (z.status = "pending", z.then(
          function(te) {
            z.status === "pending" && (z.status = "fulfilled", z.value = te);
          },
          function(te) {
            z.status === "pending" && (z.status = "rejected", z.reason = te);
          }
        )), z.status) {
          case "fulfilled":
            return z.value;
          case "rejected":
            throw z.reason;
        }
    }
    throw z;
  }
  function ie(z, te, pe, ge, je) {
    var ae = typeof z;
    (ae === "undefined" || ae === "boolean") && (z = null);
    var re = !1;
    if (z === null) re = !0;
    else
      switch (ae) {
        case "bigint":
        case "string":
        case "number":
          re = !0;
          break;
        case "object":
          switch (z.$$typeof) {
            case e:
            case t:
              re = !0;
              break;
            case g:
              return re = z._init, ie(
                re(z._payload),
                te,
                pe,
                ge,
                je
              );
          }
      }
    if (re)
      return je = je(z), re = ge === "" ? "." + ve(z, 0) : ge, M(je) ? (pe = "", re != null && (pe = re.replace(fe, "$&/") + "/"), ie(je, te, pe, "", function(Qe) {
        return Qe;
      })) : je != null && (G(je) && (je = J(
        je,
        pe + (je.key == null || z && z.key === je.key ? "" : ("" + je.key).replace(
          fe,
          "$&/"
        ) + "/") + re
      )), te.push(je)), 1;
    re = 0;
    var le = ge === "" ? "." : ge + ":";
    if (M(z))
      for (var K = 0; K < z.length; K++)
        ge = z[K], ae = le + ve(ge, K), re += ie(
          ge,
          te,
          pe,
          ae,
          je
        );
    else if (K = S(z), typeof K == "function")
      for (z = K.call(z), K = 0; !(ge = z.next()).done; )
        ge = ge.value, ae = le + ve(ge, K++), re += ie(
          ge,
          te,
          pe,
          ae,
          je
        );
    else if (ae === "object") {
      if (typeof z.then == "function")
        return ie(
          W(z),
          te,
          pe,
          ge,
          je
        );
      throw te = String(z), Error(
        "Objects are not valid as a React child (found: " + (te === "[object Object]" ? "object with keys {" + Object.keys(z).join(", ") + "}" : te) + "). If you meant to render a collection of children, use an array instead."
      );
    }
    return re;
  }
  function ce(z, te, pe) {
    if (z == null) return z;
    var ge = [], je = 0;
    return ie(z, ge, "", "", function(ae) {
      return te.call(pe, ae, je++);
    }), ge;
  }
  function _e(z) {
    if (z._status === -1) {
      var te = z._result, pe = te();
      pe.then(
        function(ge) {
          (z._status === 0 || z._status === -1) && (z._status = 1, z._result = ge, pe.status === void 0 && (pe.status = "fulfilled", pe.value = ge));
        },
        function(ge) {
          (z._status === 0 || z._status === -1) && (z._status = 2, z._result = ge, pe.status === void 0 && (pe.status = "rejected", pe.reason = ge));
        }
      ), z._status === -1 && (z._status = 0, z._result = pe);
    }
    if (z._status === 1) return z._result.default;
    throw z._result;
  }
  var ue = typeof reportError == "function" ? reportError : function(z) {
    if (typeof window == "object" && typeof window.ErrorEvent == "function") {
      var te = new window.ErrorEvent("error", {
        bubbles: !0,
        cancelable: !0,
        message: typeof z == "object" && z !== null && typeof z.message == "string" ? String(z.message) : String(z),
        error: z
      });
      if (!window.dispatchEvent(te)) return;
    } else if (typeof process == "object" && typeof process.emit == "function") {
      process.emit("uncaughtException", z);
      return;
    }
    console.error(z);
  };
  function De(z) {
    var te = $.T, pe = {};
    pe.types = te !== null ? te.types : null, $.T = pe;
    try {
      var ge = z(), je = $.S;
      je !== null && je(pe, ge), typeof ge == "object" && ge !== null && typeof ge.then == "function" && ge.then(P, ue);
    } catch (ae) {
      ue(ae);
    } finally {
      te !== null && pe.types !== null && (te.types = pe.types), $.T = te;
    }
  }
  function it(z) {
    var te = $.T;
    if (te !== null) {
      var pe = te.types;
      pe === null ? te.types = [z] : pe.indexOf(z) === -1 && pe.push(z);
    } else De(it.bind(null, z));
  }
  var ht = {
    map: ce,
    forEach: function(z, te, pe) {
      ce(
        z,
        function() {
          te.apply(this, arguments);
        },
        pe
      );
    },
    count: function(z) {
      var te = 0;
      return ce(z, function() {
        te++;
      }), te;
    },
    toArray: function(z) {
      return ce(z, function(te) {
        return te;
      }) || [];
    },
    only: function(z) {
      if (!G(z))
        throw Error(
          "React.Children.only expected to receive a single React element child."
        );
      return z;
    }
  };
  return Ee.Activity = p, Ee.Children = ht, Ee.Component = C, Ee.Fragment = r, Ee.Profiler = u, Ee.PureComponent = R, Ee.StrictMode = i, Ee.Suspense = v, Ee.ViewTransition = y, Ee.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = $, Ee.__COMPILER_RUNTIME = {
    __proto__: null,
    c: function(z) {
      return $.H.useMemoCache(z);
    }
  }, Ee.addTransitionType = it, Ee.cache = function(z) {
    return function() {
      return z.apply(null, arguments);
    };
  }, Ee.cacheSignal = function() {
    return null;
  }, Ee.cloneElement = function(z, te, pe) {
    if (z == null)
      throw Error(
        "The argument must be a React element, but you passed " + z + "."
      );
    var ge = E({}, z.props), je = z.key;
    if (te != null)
      for (ae in te.key !== void 0 && (je = "" + te.key), te)
        !X.call(te, ae) || ae === "key" || ae === "__self" || ae === "__source" || ae === "ref" && te.ref === void 0 || (ge[ae] = te[ae]);
    var ae = arguments.length - 2;
    if (ae === 1) ge.children = pe;
    else if (1 < ae) {
      for (var re = Array(ae), le = 0; le < ae; le++)
        re[le] = arguments[le + 2];
      ge.children = re;
    }
    return F(z.type, je, ge);
  }, Ee.createContext = function(z) {
    return z = {
      $$typeof: f,
      _currentValue: z,
      _currentValue2: z,
      _threadCount: 0,
      Provider: null,
      Consumer: null
    }, z.Provider = z, z.Consumer = {
      $$typeof: c,
      _context: z
    }, z;
  }, Ee.createElement = function(z, te, pe) {
    var ge, je = {}, ae = null;
    if (te != null)
      for (ge in te.key !== void 0 && (ae = "" + te.key), te)
        X.call(te, ge) && ge !== "key" && ge !== "__self" && ge !== "__source" && (je[ge] = te[ge]);
    var re = arguments.length - 2;
    if (re === 1) je.children = pe;
    else if (1 < re) {
      for (var le = Array(re), K = 0; K < re; K++)
        le[K] = arguments[K + 2];
      je.children = le;
    }
    if (z && z.defaultProps)
      for (ge in re = z.defaultProps, re)
        je[ge] === void 0 && (je[ge] = re[ge]);
    return F(z, ae, je);
  }, Ee.createRef = function() {
    return { current: null };
  }, Ee.forwardRef = function(z) {
    return { $$typeof: d, render: z };
  }, Ee.isValidElement = G, Ee.lazy = function(z) {
    return {
      $$typeof: g,
      _payload: { _status: -1, _result: z },
      _init: _e
    };
  }, Ee.memo = function(z, te) {
    return {
      $$typeof: m,
      type: z,
      compare: te === void 0 ? null : te
    };
  }, Ee.startTransition = De, Ee.unstable_useCacheRefresh = function() {
    return $.H.useCacheRefresh();
  }, Ee.use = function(z) {
    return $.H.use(z);
  }, Ee.useActionState = function(z, te, pe) {
    return $.H.useActionState(z, te, pe);
  }, Ee.useCallback = function(z, te) {
    return $.H.useCallback(z, te);
  }, Ee.useContext = function(z) {
    return $.H.useContext(z);
  }, Ee.useDebugValue = function() {
  }, Ee.useDeferredValue = function(z, te) {
    return $.H.useDeferredValue(z, te);
  }, Ee.useEffect = function(z, te) {
    return $.H.useEffect(z, te);
  }, Ee.useEffectEvent = function(z) {
    return $.H.useEffectEvent(z);
  }, Ee.useId = function() {
    return $.H.useId();
  }, Ee.useImperativeHandle = function(z, te, pe) {
    return $.H.useImperativeHandle(z, te, pe);
  }, Ee.useInsertionEffect = function(z, te) {
    return $.H.useInsertionEffect(z, te);
  }, Ee.useLayoutEffect = function(z, te) {
    return $.H.useLayoutEffect(z, te);
  }, Ee.useMemo = function(z, te) {
    return $.H.useMemo(z, te);
  }, Ee.useOptimistic = function(z, te) {
    return $.H.useOptimistic(z, te);
  }, Ee.useReducer = function(z, te, pe) {
    return $.H.useReducer(z, te, pe);
  }, Ee.useRef = function(z) {
    return $.H.useRef(z);
  }, Ee.useState = function(z) {
    return $.H.useState(z);
  }, Ee.useSyncExternalStore = function(z, te, pe) {
    return $.H.useSyncExternalStore(
      z,
      te,
      pe
    );
  }, Ee.useTransition = function() {
    return $.H.useTransition();
  }, Ee.version = "19.3.1", Ee;
}
var $x;
function $o() {
  return $x || ($x = 1, lp.exports = cj()), lp.exports;
}
var w = $o();
const sj = /* @__PURE__ */ $E(w), Wi = /* @__PURE__ */ lj({
  __proto__: null,
  default: sj
}, [w]);
var up = { exports: {} }, vn = {};
var qx;
function fj() {
  if (qx) return vn;
  qx = 1;
  var e = $o();
  function t(g) {
    var p = "https://react.dev/errors/" + g;
    if (1 < arguments.length) {
      p += "?args[]=" + encodeURIComponent(arguments[1]);
      for (var y = 2; y < arguments.length; y++)
        p += "&args[]=" + encodeURIComponent(arguments[y]);
    }
    return "Minified React error #" + g + "; visit " + p + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
  }
  function r() {
  }
  var i = {
    d: {
      f: r,
      r: function() {
        throw Error(t(522));
      },
      D: r,
      C: r,
      L: r,
      m: r,
      X: r,
      S: r,
      M: r
    },
    p: 0,
    findDOMNode: null
  }, u = /* @__PURE__ */ Symbol.for("react.portal"), c = /* @__PURE__ */ Symbol.for("react.recoverable"), f = /* @__PURE__ */ Symbol.for("react.optimistic_key");
  function d(g, p, y) {
    var _ = 3 < arguments.length && arguments[3] !== void 0 ? arguments[3] : null;
    return {
      $$typeof: u,
      key: _ == null ? null : _ === f ? f : "" + _,
      children: g,
      containerInfo: p,
      implementation: y
    };
  }
  var v = e.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;
  function m(g, p) {
    if (g === "font") return "";
    if (typeof p == "string")
      return p === "use-credentials" ? p : "";
  }
  return vn.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = i, vn.browser = function(g) {
    return { $$typeof: c, _reason: g };
  }, vn.createPortal = function(g, p) {
    var y = 2 < arguments.length && arguments[2] !== void 0 ? arguments[2] : null;
    if (!p || p.nodeType !== 1 && p.nodeType !== 9 && p.nodeType !== 11)
      throw Error(t(299));
    return d(g, p, null, y);
  }, vn.flushSync = function(g) {
    var p = v.T, y = i.p;
    try {
      if (v.T = null, i.p = 2, g) return g();
    } finally {
      v.T = p, i.p = y, i.d.f();
    }
  }, vn.preconnect = function(g, p) {
    typeof g == "string" && (p ? (p = p.crossOrigin, p = typeof p == "string" ? p === "use-credentials" ? p : "" : void 0) : p = null, i.d.C(g, p));
  }, vn.prefetchDNS = function(g) {
    typeof g == "string" && i.d.D(g);
  }, vn.preinit = function(g, p) {
    if (typeof g == "string" && p && typeof p.as == "string") {
      var y = p.as, _ = m(y, p.crossOrigin), S = typeof p.integrity == "string" ? p.integrity : void 0, x = typeof p.fetchPriority == "string" ? p.fetchPriority : void 0;
      y === "style" ? i.d.S(
        g,
        typeof p.precedence == "string" ? p.precedence : void 0,
        {
          crossOrigin: _,
          integrity: S,
          fetchPriority: x
        }
      ) : y === "script" && i.d.X(g, {
        crossOrigin: _,
        integrity: S,
        fetchPriority: x,
        nonce: typeof p.nonce == "string" ? p.nonce : void 0
      });
    }
  }, vn.preinitModule = function(g, p) {
    if (typeof g == "string")
      if (typeof p == "object" && p !== null) {
        if (p.as == null || p.as === "script") {
          var y = m(
            p.as,
            p.crossOrigin
          );
          i.d.M(g, {
            crossOrigin: y,
            integrity: typeof p.integrity == "string" ? p.integrity : void 0,
            nonce: typeof p.nonce == "string" ? p.nonce : void 0,
            fetchPriority: typeof p.fetchPriority == "string" ? p.fetchPriority : void 0
          });
        }
      } else p == null && i.d.M(g);
  }, vn.preload = function(g, p) {
    if (typeof g == "string" && typeof p == "object" && p !== null && typeof p.as == "string") {
      var y = p.as, _ = m(y, p.crossOrigin);
      i.d.L(g, y, {
        crossOrigin: _,
        integrity: typeof p.integrity == "string" ? p.integrity : void 0,
        nonce: typeof p.nonce == "string" ? p.nonce : void 0,
        type: typeof p.type == "string" ? p.type : void 0,
        fetchPriority: typeof p.fetchPriority == "string" ? p.fetchPriority : void 0,
        referrerPolicy: typeof p.referrerPolicy == "string" ? p.referrerPolicy : void 0,
        imageSrcSet: typeof p.imageSrcSet == "string" ? p.imageSrcSet : void 0,
        imageSizes: typeof p.imageSizes == "string" ? p.imageSizes : void 0,
        media: typeof p.media == "string" ? p.media : void 0
      });
    }
  }, vn.preloadModule = function(g, p) {
    if (typeof g == "string")
      if (p) {
        var y = m(p.as, p.crossOrigin);
        i.d.m(g, {
          as: typeof p.as == "string" && p.as !== "script" ? p.as : void 0,
          crossOrigin: y,
          integrity: typeof p.integrity == "string" ? p.integrity : void 0,
          nonce: typeof p.nonce == "string" ? p.nonce : void 0,
          fetchPriority: typeof p.fetchPriority == "string" ? p.fetchPriority : void 0
        });
      } else i.d.m(g);
  }, vn.requestFormReset = function(g) {
    i.d.r(g);
  }, vn.unstable_batchedUpdates = function(g, p) {
    return g(p);
  }, vn.useFormState = function(g, p, y) {
    return v.H.useFormState(g, p, y);
  }, vn.useFormStatus = function() {
    return v.H.useHostTransitionStatus();
  }, vn.version = "19.3.1", vn;
}
var Gx;
function qE() {
  if (Gx) return up.exports;
  Gx = 1;
  function e() {
    if (!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ > "u" || typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE != "function"))
      try {
        __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(e);
      } catch (t) {
        console.error(t);
      }
  }
  return e(), up.exports = fj(), up.exports;
}
var Yg = qE(), op = { exports: {} }, es = {}, cp = { exports: {} }, sp = {};
var Yx;
function dj() {
  return Yx || (Yx = 1, (function(e) {
    function t(W, ie) {
      var ce = W.length;
      W.push(ie);
      e: for (; 0 < ce; ) {
        var _e = ce - 1 >>> 1, ue = W[_e];
        if (0 < u(ue, ie))
          W[_e] = ie, W[ce] = ue, ce = _e;
        else break e;
      }
    }
    function r(W) {
      return W.length === 0 ? null : W[0];
    }
    function i(W) {
      if (W.length === 0) return null;
      var ie = W[0], ce = W.pop();
      if (ce !== ie) {
        W[0] = ce;
        e: for (var _e = 0, ue = W.length, De = ue >>> 1; _e < De; ) {
          var it = 2 * (_e + 1) - 1, ht = W[it], z = it + 1, te = W[z];
          if (0 > u(ht, ce))
            z < ue && 0 > u(te, ht) ? (W[_e] = te, W[z] = ce, _e = z) : (W[_e] = ht, W[it] = ce, _e = it);
          else if (z < ue && 0 > u(te, ce))
            W[_e] = te, W[z] = ce, _e = z;
          else break e;
        }
      }
      return ie;
    }
    function u(W, ie) {
      var ce = W.sortIndex - ie.sortIndex;
      return ce !== 0 ? ce : W.id - ie.id;
    }
    if (e.unstable_now = void 0, typeof performance == "object" && typeof performance.now == "function") {
      var c = performance;
      e.unstable_now = function() {
        return c.now();
      };
    } else {
      var f = Date, d = f.now();
      e.unstable_now = function() {
        return f.now() - d;
      };
    }
    var v = [], m = [], g = 1, p = null, y = 3, _ = !1, S = !1, x = !1, E = !1, A = typeof setTimeout == "function" ? setTimeout : null, C = typeof clearTimeout == "function" ? clearTimeout : null, N = typeof setImmediate < "u" ? setImmediate : null;
    function R(W) {
      for (var ie = r(m); ie !== null; ) {
        if (ie.callback === null) i(m);
        else if (ie.startTime <= W)
          i(m), ie.sortIndex = ie.expirationTime, t(v, ie);
        else break;
        ie = r(m);
      }
    }
    function D(W) {
      if (x = !1, R(W), !S)
        if (r(v) !== null)
          S = !0, M || (M = !0, G());
        else {
          var ie = r(m);
          ie !== null && ve(D, ie.startTime - W);
        }
    }
    var M = !1, P = -1, $ = 5, X = -1;
    function F() {
      return E ? !0 : !(e.unstable_now() - X < $);
    }
    function J() {
      if (E = !1, M) {
        var W = e.unstable_now();
        X = W;
        var ie = !0;
        try {
          e: {
            S = !1, x && (x = !1, C(P), P = -1), _ = !0;
            var ce = y;
            try {
              t: {
                for (R(W), p = r(v); p !== null && !(p.expirationTime > W && F()); ) {
                  var _e = p.callback;
                  if (typeof _e == "function") {
                    p.callback = null, y = p.priorityLevel;
                    var ue = _e(
                      p.expirationTime <= W
                    );
                    if (W = e.unstable_now(), typeof ue == "function") {
                      p.callback = ue, R(W), ie = !0;
                      break t;
                    }
                    p === r(v) && i(v), R(W);
                  } else i(v);
                  p = r(v);
                }
                if (p !== null) ie = !0;
                else {
                  var De = r(m);
                  De !== null && ve(
                    D,
                    De.startTime - W
                  ), ie = !1;
                }
              }
              break e;
            } finally {
              p = null, y = ce, _ = !1;
            }
            ie = void 0;
          }
        } finally {
          ie ? G() : M = !1;
        }
      }
    }
    var G;
    if (typeof N == "function")
      G = function() {
        N(J);
      };
    else if (typeof MessageChannel < "u") {
      var se = new MessageChannel(), fe = se.port2;
      se.port1.onmessage = J, G = function() {
        fe.postMessage(null);
      };
    } else
      G = function() {
        A(J, 0);
      };
    function ve(W, ie) {
      P = A(function() {
        W(e.unstable_now());
      }, ie);
    }
    e.unstable_IdlePriority = 5, e.unstable_ImmediatePriority = 1, e.unstable_LowPriority = 4, e.unstable_NormalPriority = 3, e.unstable_Profiling = null, e.unstable_UserBlockingPriority = 2, e.unstable_cancelCallback = function(W) {
      W.callback = null;
    }, e.unstable_forceFrameRate = function(W) {
      0 > W || 125 < W ? console.error(
        "forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported"
      ) : $ = 0 < W ? Math.floor(1e3 / W) : 5;
    }, e.unstable_getCurrentPriorityLevel = function() {
      return y;
    }, e.unstable_next = function(W) {
      switch (y) {
        case 1:
        case 2:
        case 3:
          var ie = 3;
          break;
        default:
          ie = y;
      }
      var ce = y;
      y = ie;
      try {
        return W();
      } finally {
        y = ce;
      }
    }, e.unstable_requestPaint = function() {
      E = !0;
    }, e.unstable_runWithPriority = function(W, ie) {
      switch (W) {
        case 1:
        case 2:
        case 3:
        case 4:
        case 5:
          break;
        default:
          W = 3;
      }
      var ce = y;
      y = W;
      try {
        return ie();
      } finally {
        y = ce;
      }
    }, e.unstable_scheduleCallback = function(W, ie, ce) {
      var _e = e.unstable_now();
      switch (typeof ce == "object" && ce !== null ? (ce = ce.delay, ce = typeof ce == "number" && 0 < ce ? _e + ce : _e) : ce = _e, W) {
        case 1:
          var ue = -1;
          break;
        case 2:
          ue = 250;
          break;
        case 5:
          ue = 1073741823;
          break;
        case 4:
          ue = 1e4;
          break;
        default:
          ue = 5e3;
      }
      return ue = ce + ue, W = {
        id: g++,
        callback: ie,
        priorityLevel: W,
        startTime: ce,
        expirationTime: ue,
        sortIndex: -1
      }, ce > _e ? (W.sortIndex = ce, t(m, W), r(v) === null && W === r(m) && (x ? (C(P), P = -1) : x = !0, ve(D, ce - _e))) : (W.sortIndex = ue, t(v, W), S || _ || (S = !0, M || (M = !0, G()))), W;
    }, e.unstable_shouldYield = F, e.unstable_wrapCallback = function(W) {
      var ie = y;
      return function() {
        var ce = y;
        y = ie;
        try {
          return W.apply(this, arguments);
        } finally {
          y = ce;
        }
      };
    };
  })(sp)), sp;
}
var Vx;
function hj() {
  return Vx || (Vx = 1, cp.exports = dj()), cp.exports;
}
var Kx;
function vj() {
  if (Kx) return es;
  Kx = 1;
  var e = hj(), t = $o(), r = qE();
  function i(n) {
    var a = "https://react.dev/errors/" + n;
    if (1 < arguments.length) {
      a += "?args[]=" + encodeURIComponent(arguments[1]);
      for (var l = 2; l < arguments.length; l++)
        a += "&args[]=" + encodeURIComponent(arguments[l]);
    }
    return "Minified React error #" + n + "; visit " + a + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
  }
  function u(n) {
    return !(!n || n.nodeType !== 1 && n.nodeType !== 9 && n.nodeType !== 11);
  }
  function c(n) {
    for (var a = n, l = a; l && !l.alternate; )
      a = l, (a.flags & 4098) !== 0 && (n = a.return), l = a.return;
    for (; a.return; ) a = a.return;
    return a.tag === 3 ? n : null;
  }
  function f(n) {
    if (n.tag === 13) {
      var a = n.memoizedState;
      if (a === null && (n = n.alternate, n !== null && (a = n.memoizedState)), a !== null) return a.dehydrated;
    }
    return null;
  }
  function d(n) {
    if (n.tag === 31) {
      var a = n.memoizedState;
      if (a === null && (n = n.alternate, n !== null && (a = n.memoizedState)), a !== null) return a.dehydrated;
    }
    return null;
  }
  function v(n) {
    if (c(n) !== n)
      throw Error(i(188));
  }
  function m(n) {
    var a = n.alternate;
    if (!a) {
      if (a = c(n), a === null) throw Error(i(188));
      return a !== n ? null : n;
    }
    for (var l = n, o = a; ; ) {
      var s = l.return;
      if (s === null) break;
      var h = s.alternate;
      if (h === null) {
        if (o = s.return, o !== null) {
          l = o;
          continue;
        }
        break;
      }
      if (s.child === h.child) {
        for (h = s.child; h; ) {
          if (h === l) return v(s), n;
          if (h === o) return v(s), a;
          h = h.sibling;
        }
        throw Error(i(188));
      }
      if (l.return !== o.return) l = s, o = h;
      else {
        for (var b = !1, O = s.child; O; ) {
          if (O === l) {
            b = !0, l = s, o = h;
            break;
          }
          if (O === o) {
            b = !0, o = s, l = h;
            break;
          }
          O = O.sibling;
        }
        if (!b) {
          for (O = h.child; O; ) {
            if (O === l) {
              b = !0, l = h, o = s;
              break;
            }
            if (O === o) {
              b = !0, o = h, l = s;
              break;
            }
            O = O.sibling;
          }
          if (!b) throw Error(i(189));
        }
      }
      if (l.alternate !== o) throw Error(i(190));
    }
    if (l.tag !== 3) throw Error(i(188));
    return l.stateNode.current === l ? n : a;
  }
  function g(n) {
    var a = n.tag;
    if (a === 5 || a === 26 || a === 27 || a === 6) return n;
    for (n = n.child; n !== null; ) {
      if (a = g(n), a !== null) return a;
      n = n.sibling;
    }
    return null;
  }
  function p(n, a, l, o, s, h) {
    for (; n !== null; ) {
      if ((n.tag === 5 || n.tag === 27 || n.tag === 6) && l(n, o, s, h) || (n.tag !== 22 || n.memoizedState === null) && (a || n.tag !== 5 && n.tag !== 27) && p(
        n.child,
        a,
        l,
        o,
        s,
        h
      ))
        return !0;
      n = n.sibling;
    }
    return !1;
  }
  function y(n) {
    for (n = n.return; n !== null; ) {
      if (n.tag === 3 || n.tag === 5 || n.tag === 27) return n;
      n = n.return;
    }
    return null;
  }
  function _(n) {
    var a = !1;
    for (n = n.return; n !== null && (n.tag === 4 && (a = !0), !(n.tag === 3 || n.tag === 5 || n.tag === 27)); )
      n = n.return;
    return a;
  }
  function S(n) {
    var a = [null, null], l = y(n);
    return l === null || x(
      a,
      n,
      l.child,
      { foundSelf: !1 }
    ), a;
  }
  function x(n, a, l, o) {
    for (; l !== null; ) {
      if (l === a) o.foundSelf = !0;
      else if (l.tag === 5 || l.tag === 27 || l.tag === 6) {
        if (o.foundSelf) return n[1] = l, !0;
        n[0] = l;
      } else if ((l.tag !== 22 || l.memoizedState === null) && x(
        n,
        a,
        l.child,
        o
      ))
        return !0;
      l = l.sibling;
    }
    return !1;
  }
  function E(n) {
    switch (n.tag) {
      case 5:
      case 27:
      case 6:
        return n.stateNode;
      case 3:
        return n.stateNode.containerInfo;
      default:
        throw Error(i(559));
    }
  }
  var A = null, C = null;
  function N(n, a, l) {
    return n === l ? !0 : n === a ? (A = n, !0) : !1;
  }
  function R(n, a, l) {
    return n === l ? (C = n, !1) : n === a ? (C !== null && (A = n), !0) : !1;
  }
  function D(n) {
    if (n === null) return null;
    do
      n = n === null ? null : n.return;
    while (n && n.tag !== 5 && n.tag !== 27 && n.tag !== 3);
    return n || null;
  }
  function M(n, a, l) {
    for (var o = 0, s = n; s; s = l(s)) o++;
    s = 0;
    for (var h = a; h; h = l(h)) s++;
    for (; 0 < o - s; ) n = l(n), o--;
    for (; 0 < s - o; ) a = l(a), s--;
    for (; o--; ) {
      if (n === a || a !== null && n === a.alternate)
        return n;
      n = l(n), a = l(a);
    }
    return null;
  }
  var P = Object.assign, $ = /* @__PURE__ */ Symbol.for("react.element"), X = /* @__PURE__ */ Symbol.for("react.transitional.element"), F = /* @__PURE__ */ Symbol.for("react.portal"), J = /* @__PURE__ */ Symbol.for("react.fragment"), G = /* @__PURE__ */ Symbol.for("react.strict_mode"), se = /* @__PURE__ */ Symbol.for("react.profiler"), fe = /* @__PURE__ */ Symbol.for("react.consumer"), ve = /* @__PURE__ */ Symbol.for("react.context"), W = /* @__PURE__ */ Symbol.for("react.forward_ref"), ie = /* @__PURE__ */ Symbol.for("react.suspense"), ce = /* @__PURE__ */ Symbol.for("react.suspense_list"), _e = /* @__PURE__ */ Symbol.for("react.memo"), ue = /* @__PURE__ */ Symbol.for("react.lazy"), De = /* @__PURE__ */ Symbol.for("react.activity"), it = /* @__PURE__ */ Symbol.for("react.legacy_hidden"), ht = /* @__PURE__ */ Symbol.for("react.memo_cache_sentinel"), z = /* @__PURE__ */ Symbol.for("react.view_transition"), te = /* @__PURE__ */ Symbol.for("react.recoverable"), pe = Symbol.iterator;
  function ge(n) {
    return n === null || typeof n != "object" ? null : (n = pe && n[pe] || n["@@iterator"], typeof n == "function" ? n : null);
  }
  var je = /* @__PURE__ */ Symbol.for("react.client.reference");
  function ae(n) {
    if (n == null) return null;
    if (typeof n == "function")
      return n.$$typeof === je ? null : n.displayName || n.name || null;
    if (typeof n == "string") return n;
    switch (n) {
      case J:
        return "Fragment";
      case se:
        return "Profiler";
      case G:
        return "StrictMode";
      case ie:
        return "Suspense";
      case ce:
        return "SuspenseList";
      case De:
        return "Activity";
      case z:
        return "ViewTransition";
    }
    if (typeof n == "object")
      switch (n.$$typeof) {
        case F:
          return "Portal";
        case ve:
          return n.displayName || "Context";
        case fe:
          return (n._context.displayName || "Context") + ".Consumer";
        case W:
          var a = n.render;
          return n = n.displayName, n || (n = a.displayName || a.name || "", n = n !== "" ? "ForwardRef(" + n + ")" : "ForwardRef"), n;
        case _e:
          return a = n.displayName || null, a !== null ? a : ae(n.type) || "Memo";
        case ue:
          a = n._payload, n = n._init;
          try {
            return ae(n(a));
          } catch {
          }
      }
    return null;
  }
  var re = Array.isArray, le = t.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE, K = r.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE, Qe = {
    pending: !1,
    data: null,
    method: null,
    action: null
  }, Be = [], lt = -1;
  function Ke(n) {
    return { current: n };
  }
  function et(n) {
    0 > lt || (n.current = Be[lt], Be[lt] = null, lt--);
  }
  function qe(n, a) {
    lt++, Be[lt] = n.current, n.current = a;
  }
  var fr = Ke(null), Qr = Ke(null), Fr = Ke(null), gu = Ke(null);
  function ti(n, a) {
    switch (qe(Fr, a), qe(Qr, n), qe(fr, null), a.nodeType) {
      case 9:
      case 11:
        n = (n = a.documentElement) && (n = n.namespaceURI) ? Y_(n) : 0;
        break;
      default:
        if (n = a.tagName, a = a.namespaceURI)
          a = Y_(a), n = V_(a, n);
        else
          switch (n) {
            case "svg":
              n = 1;
              break;
            case "math":
              n = 2;
              break;
            default:
              n = 0;
          }
    }
    et(fr), qe(fr, n);
  }
  function ni() {
    et(fr), et(Qr), et(Fr);
  }
  function tc(n) {
    var a = n.memoizedState;
    a !== null && (vo._currentValue = a.memoizedState, qe(gu, n)), a = fr.current;
    var l = V_(a, n.type);
    a !== l && (qe(Qr, n), qe(fr, l));
  }
  function yu(n) {
    Qr.current === n && (et(fr), et(Qr)), gu.current === n && (et(gu), vo._currentValue = Qe);
  }
  var nc, tf;
  function Jr(n) {
    if (nc === void 0)
      try {
        throw Error();
      } catch (l) {
        var a = l.stack.trim().match(/\n( *(at )?)/);
        nc = a && a[1] || "", tf = -1 < l.stack.indexOf(`
    at`) ? " (<anonymous>)" : -1 < l.stack.indexOf("@") ? "@unknown:0:0" : "";
      }
    return `
` + nc + n + tf;
  }
  var bu = !1;
  function sl(n, a) {
    if (!n || bu) return "";
    bu = !0;
    var l = Error.prepareStackTrace;
    Error.prepareStackTrace = void 0;
    try {
      var o = {
        DetermineComponentFrameRoot: function() {
          try {
            if (a) {
              var Q = function() {
                throw Error();
              };
              if (Object.defineProperty(Q.prototype, "props", {
                set: function() {
                  throw Error();
                }
              }), typeof Reflect == "object" && Reflect.construct) {
                try {
                  Reflect.construct(Q, []);
                } catch (oe) {
                  var I = oe;
                }
                Reflect.construct(n, [], Q);
              } else {
                try {
                  Q.call();
                } catch (oe) {
                  I = oe;
                }
                Q = !1;
                try {
                  var B = Object.getOwnPropertyDescriptor(
                    n.prototype,
                    "props"
                  );
                  Object.defineProperty(n.prototype, "props", {
                    configurable: !0,
                    set: function() {
                      throw Error();
                    }
                  }), Q = !0, new n();
                } finally {
                  Q && (B !== void 0 ? Object.defineProperty(n.prototype, "props", B) : delete n.prototype.props);
                }
              }
            } else {
              try {
                throw Error();
              } catch (oe) {
                I = oe;
              }
              (Q = n()) && typeof Q.catch == "function" && Q.catch(function() {
              });
            }
          } catch (oe) {
            if (oe && I && typeof oe.stack == "string")
              return [oe.stack, I.stack];
          }
          return [null, null];
        }
      };
      o.DetermineComponentFrameRoot.displayName = "DetermineComponentFrameRoot";
      var s = Object.getOwnPropertyDescriptor(
        o.DetermineComponentFrameRoot,
        "name"
      );
      s && s.configurable && Object.defineProperty(
        o.DetermineComponentFrameRoot,
        "name",
        { value: "DetermineComponentFrameRoot" }
      );
      var h = o.DetermineComponentFrameRoot(), b = h[0], O = h[1];
      if (b && O) {
        var T = b.split(`
`), k = O.split(`
`);
        for (s = o = 0; o < T.length && !T[o].includes("DetermineComponentFrameRoot"); )
          o++;
        for (; s < k.length && !k[s].includes(
          "DetermineComponentFrameRoot"
        ); )
          s++;
        if (o === T.length || s === k.length)
          for (o = T.length - 1, s = k.length - 1; 1 <= o && 0 <= s && T[o] !== k[s]; )
            s--;
        for (; 1 <= o && 0 <= s; o--, s--)
          if (T[o] !== k[s]) {
            if (o !== 1 || s !== 1)
              do
                if (o--, s--, 0 > s || T[o] !== k[s]) {
                  var V = `
` + T[o].replace(" at new ", " at ");
                  return n.displayName && V.includes("<anonymous>") && (V = V.replace("<anonymous>", n.displayName)), V;
                }
              while (1 <= o && 0 <= s);
            break;
          }
      }
    } finally {
      bu = !1, Error.prepareStackTrace = l;
    }
    return (l = n ? n.displayName || n.name : "") ? Jr(l) : "";
  }
  function rc(n, a) {
    switch (n.tag) {
      case 26:
      case 27:
      case 5:
        return Jr(n.type);
      case 16:
        return Jr("Lazy");
      case 13:
        return n.child !== a && a !== null ? Jr("Suspense Fallback") : Jr("Suspense");
      case 19:
        return Jr("SuspenseList");
      case 0:
      case 15:
        return sl(n.type, !1);
      case 11:
        return sl(n.type.render, !1);
      case 1:
        return sl(n.type, !0);
      case 31:
        return Jr("Activity");
      case 30:
        return Jr("ViewTransition");
      default:
        return "";
    }
  }
  function fl(n) {
    try {
      var a = "", l = null;
      do
        a += rc(n, l), l = n, n = n.return;
      while (n);
      return a;
    } catch (o) {
      return `
Error generating stack: ` + o.message + `
` + o.stack;
    }
  }
  var _u = Object.prototype.hasOwnProperty, ac = e.unstable_scheduleCallback, xu = e.unstable_cancelCallback, Su = e.unstable_shouldYield, B0 = e.unstable_requestPaint, On = e.unstable_now, nf = e.unstable_getCurrentPriorityLevel, ri = e.unstable_ImmediatePriority, wu = e.unstable_UserBlockingPriority, Rn = e.unstable_NormalPriority, rf = e.unstable_LowPriority, ic = e.unstable_IdlePriority, af = e.log, lf = e.unstable_setDisableYieldValue, ai = null, yn = null;
  function Rt(n) {
    if (typeof af == "function" && lf(n), yn && typeof yn.setStrictMode == "function")
      try {
        yn.setStrictMode(ai, n);
      } catch {
      }
  }
  var Xt = Math.clz32 ? Math.clz32 : ui, ii = Math.log, li = Math.LN2;
  function ui(n) {
    return n >>>= 0, n === 0 ? 32 : 31 - (ii(n) / li | 0) | 0;
  }
  var wa = 256, Wr = 262144, jr = 4194304;
  function Oa(n) {
    var a = n & 42;
    if (a !== 0) return a;
    switch (n & -n) {
      case 1:
        return 1;
      case 2:
        return 2;
      case 4:
        return 4;
      case 8:
        return 8;
      case 16:
        return 16;
      case 32:
        return 32;
      case 64:
        return 64;
      case 128:
        return 128;
      case 256:
      case 512:
      case 1024:
      case 2048:
      case 4096:
      case 8192:
      case 16384:
      case 32768:
      case 65536:
      case 131072:
        return n & -n;
      case 262144:
      case 524288:
      case 1048576:
      case 2097152:
        return n & 3932160;
      case 4194304:
      case 8388608:
      case 16777216:
      case 33554432:
        return n & 62914560;
      case 67108864:
        return 67108864;
      case 134217728:
        return 134217728;
      case 268435456:
        return 268435456;
      case 536870912:
        return 536870912;
      case 1073741824:
        return 0;
      default:
        return n;
    }
  }
  function zr(n, a, l) {
    var o = n.pendingLanes;
    if (o === 0) return 0;
    var s = 0, h = n.suspendedLanes, b = n.pingedLanes;
    n = n.warmLanes;
    var O = o & 134217727;
    return O !== 0 ? (o = O & ~h, o !== 0 ? s = Oa(o) : (b &= O, b !== 0 ? s = Oa(b) : l || (l = O & ~n, l !== 0 && (s = Oa(l))))) : (O = o & ~h, O !== 0 ? s = Oa(O) : b !== 0 ? s = Oa(b) : l || (l = o & ~n, l !== 0 && (s = Oa(l)))), s === 0 ? 0 : a !== 0 && a !== s && (a & h) === 0 && (h = s & -s, l = a & -a, h >= l || h === 32 && (l & 4194048) !== 0) ? a : s;
  }
  function Rr(n, a) {
    return (n.pendingLanes & ~(n.suspendedLanes & ~n.pingedLanes) & a) === 0;
  }
  function oi(n, a) {
    (a & 8) !== 0 && (a |= a & 32);
    var l = n.entangledLanes;
    if (l !== 0)
      for (n = n.entanglements, l &= a; 0 < l; ) {
        var o = 31 - Xt(l), s = 1 << o;
        a |= n[o], l &= ~s;
      }
    return a;
  }
  function lc(n, a) {
    switch (n) {
      case 1:
      case 2:
      case 4:
      case 8:
      case 64:
        return a + 250;
      case 16:
      case 32:
      case 128:
      case 256:
      case 512:
      case 1024:
      case 2048:
      case 4096:
      case 8192:
      case 16384:
      case 32768:
      case 65536:
      case 131072:
      case 262144:
      case 524288:
      case 1048576:
      case 2097152:
        return a + 5e3;
      case 4194304:
      case 8388608:
      case 16777216:
      case 33554432:
        return -1;
      case 67108864:
      case 134217728:
      case 268435456:
      case 536870912:
      case 1073741824:
        return -1;
      default:
        return -1;
    }
  }
  function Pr() {
    var n = jr;
    return jr <<= 1, (jr & 62914560) === 0 && (jr = 4194304), n;
  }
  function Ou(n) {
    for (var a = [], l = 0; 31 > l; l++) a.push(n);
    return a;
  }
  function Ea(n, a) {
    n.pendingLanes |= a, a !== 268435456 && (n.suspendedLanes = 0, n.pingedLanes = 0, n.warmLanes = 0);
  }
  function Eu(n, a, l, o, s, h) {
    var b = n.pendingLanes;
    n.pendingLanes = l, n.suspendedLanes = 0, n.pingedLanes = 0, n.warmLanes = 0, n.expiredLanes &= l, n.entangledLanes &= l, n.errorRecoveryDisabledLanes &= l, n.shellSuspendCounter = 0;
    var O = n.entanglements, T = n.expirationTimes, k = n.hiddenUpdates;
    for (l = b & ~l; 0 < l; ) {
      var V = 31 - Xt(l), Q = 1 << V;
      O[V] = 0, T[V] = -1;
      var I = k[V];
      if (I !== null)
        for (k[V] = null, V = 0; V < I.length; V++) {
          var B = I[V];
          B !== null && (B.lane &= -536870913);
        }
      l &= ~Q;
    }
    o !== 0 && Ur(n, o, 0), h !== 0 && s === 0 && n.tag !== 0 && (n.suspendedLanes |= h & ~(b & ~a));
  }
  function Ur(n, a, l) {
    n.pendingLanes |= a, n.suspendedLanes &= ~a;
    var o = 31 - Xt(a);
    n.entangledLanes |= a, n.entanglements[o] = n.entanglements[o] | 1073741824 | l & 261930;
  }
  function Au(n, a) {
    var l = n.entangledLanes |= a;
    for (n = n.entanglements; l; ) {
      var o = 31 - Xt(l), s = 1 << o;
      s & a | n[o] & a && (n[o] |= a), l &= ~s;
    }
  }
  function dl(n, a) {
    var l = a & -a;
    return l = (l & 42) !== 0 ? 1 : ci(l), (l & (n.suspendedLanes | a)) !== 0 ? 0 : l;
  }
  function ci(n) {
    switch (n) {
      case 2:
        n = 1;
        break;
      case 8:
        n = 4;
        break;
      case 32:
        n = 16;
        break;
      case 256:
      case 512:
      case 1024:
      case 2048:
      case 4096:
      case 8192:
      case 16384:
      case 32768:
      case 65536:
      case 131072:
      case 262144:
      case 524288:
      case 1048576:
      case 2097152:
      case 4194304:
      case 8388608:
      case 16777216:
      case 33554432:
        n = 128;
        break;
      case 268435456:
        n = 134217728;
        break;
      default:
        n = 0;
    }
    return n;
  }
  function dr(n) {
    return n &= -n, 2 < n ? 8 < n ? (n & 134217727) !== 0 ? 32 : 268435456 : 8 : 2;
  }
  function hr() {
    var n = K.p;
    return n !== 0 ? n : (n = window.event, n === void 0 ? 32 : Mx(n.type));
  }
  function hl(n, a) {
    var l = K.p;
    try {
      return K.p = n, a();
    } finally {
      K.p = l;
    }
  }
  var Dt = Math.random().toString(36).slice(2), xt = "__reactFiber$" + Dt, an = "__reactProps$" + Dt, qn = "__reactContainer$" + Dt, uc = "__reactEvents$" + Dt, Tu = "__reactListeners$" + Dt, Cu = "__reactHandles$" + Dt, si = "__reactResources$" + Dt, vl = "__reactMarker$" + Dt, Mu = "__reactLoad$" + Dt;
  function Nu(n) {
    delete n[xt], delete n[an], delete n[Tu], delete n[Cu];
  }
  function Ir(n) {
    var a;
    if (a = n[xt]) return a;
    for (var l = n.parentNode; l; ) {
      if (a = l[qn] || l[xt]) {
        if (l = a.alternate, a.child !== null || l !== null && l.child !== null)
          for (n = cx(n); n !== null; ) {
            if (l = n[xt]) return l;
            n = cx(n);
          }
        return a;
      }
      n = l, l = n.parentNode;
    }
    return null;
  }
  function ml(n) {
    if (n = n[xt] || n[qn]) {
      var a = n.tag;
      if (a === 5 || a === 6 || a === 13 || a === 31 || a === 26 || a === 27 || a === 3)
        return n;
    }
    return null;
  }
  function Y(n) {
    var a = n.tag;
    if (a === 5 || a === 26 || a === 27 || a === 6) return n.stateNode;
    throw Error(i(33));
  }
  function ee(n) {
    var a = n[si];
    return a || (a = n[si] = { hoistableStyles: /* @__PURE__ */ new Map(), hoistableScripts: /* @__PURE__ */ new Map() }), a;
  }
  function ne(n) {
    n[vl] = !0;
  }
  function ye(n) {
    n[Mu] = void 0;
  }
  var Ae = /* @__PURE__ */ new Set(), Oe = {};
  function Ne(n, a) {
    tt(n, a), tt(n + "Capture", a);
  }
  function tt(n, a) {
    for (Oe[n] = a, n = 0; n < a.length; n++)
      Ae.add(a[n]);
  }
  var Xe = RegExp(
    "^[:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD][:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040]*$"
  ), Se = {}, Te = {};
  function $e(n) {
    return _u.call(Te, n) ? !0 : _u.call(Se, n) ? !1 : Xe.test(n) ? Te[n] = !0 : (Se[n] = !0, !1);
  }
  var xe = !1;
  function $t() {
    var n = xe;
    return xe = !1, n;
  }
  function St(n, a, l) {
    if ($e(a))
      if (l === null) n.removeAttribute(a);
      else {
        switch (typeof l) {
          case "undefined":
          case "function":
          case "symbol":
            n.removeAttribute(a);
            return;
          case "boolean":
            var o = a.toLowerCase().slice(0, 5);
            if (o !== "data-" && o !== "aria-") {
              n.removeAttribute(a);
              return;
            }
        }
        n.setAttribute(a, l);
      }
  }
  function Gn(n, a, l) {
    if (l === null) n.removeAttribute(a);
    else {
      switch (typeof l) {
        case "undefined":
        case "function":
        case "symbol":
        case "boolean":
          n.removeAttribute(a);
          return;
      }
      n.setAttribute(a, l);
    }
  }
  function Pt(n, a, l, o) {
    if (o === null) n.removeAttribute(l);
    else {
      switch (typeof o) {
        case "undefined":
        case "function":
        case "symbol":
        case "boolean":
          n.removeAttribute(l);
          return;
      }
      n.setAttributeNS(a, l, o);
    }
  }
  function Ut(n) {
    switch (typeof n) {
      case "bigint":
      case "boolean":
      case "number":
      case "string":
      case "undefined":
        return n;
      case "object":
        return n;
      default:
        return "";
    }
  }
  function Du(n) {
    var a = n.type;
    return (n = n.nodeName) && n.toLowerCase() === "input" && (a === "checkbox" || a === "radio");
  }
  function oc(n, a, l) {
    var o = Object.getOwnPropertyDescriptor(
      n.constructor.prototype,
      a
    );
    if (!n.hasOwnProperty(a) && typeof o < "u" && typeof o.get == "function" && typeof o.set == "function") {
      var s = o.get, h = o.set;
      return Object.defineProperty(n, a, {
        configurable: !0,
        get: function() {
          return s.call(this);
        },
        set: function(b) {
          l = "" + b, h.call(this, b);
        }
      }), Object.defineProperty(n, a, {
        enumerable: o.enumerable
      }), {
        getValue: function() {
          return l;
        },
        setValue: function(b) {
          l = "" + b;
        },
        stopTracking: function() {
          n._valueTracker = null, delete n[a];
        }
      };
    }
  }
  function Aa(n) {
    if (!n._valueTracker) {
      var a = Du(n) ? "checked" : "value";
      n._valueTracker = oc(
        n,
        a,
        "" + n[a]
      );
    }
  }
  function ju(n) {
    if (!n) return !1;
    var a = n._valueTracker;
    if (!a) return !0;
    var l = a.getValue(), o = "";
    return n && (o = Du(n) ? n.checked ? "true" : "false" : n.value), n = o, n !== l ? (a.setValue(n), !0) : !1;
  }
  var uf = /[\n"\\]/g;
  function vt(n) {
    return n.replace(
      uf,
      function(a) {
        return "\\" + a.charCodeAt(0).toString(16) + " ";
      }
    );
  }
  function bn(n, a, l, o, s, h, b, O) {
    n.name = "", b != null && typeof b != "function" && typeof b != "symbol" && typeof b != "boolean" ? n.type = b : n.removeAttribute("type"), a != null ? b === "number" ? (a === 0 && n.value === "" || n.value != a) && (n.value = "" + Ut(a)) : n.value !== "" + Ut(a) && (n.value = "" + Ut(a)) : b !== "submit" && b !== "reset" || n.removeAttribute("value"), a != null ? b === "number" && n.value == a ? zu(n, Ut(n.value)) : zu(n, Ut(a)) : l != null ? zu(n, Ut(l)) : o != null && n.removeAttribute("value"), s == null && h != null && (n.defaultChecked = !!h), s != null && (n.checked = s && typeof s != "function" && typeof s != "symbol"), O != null && typeof O != "function" && typeof O != "symbol" && typeof O != "boolean" ? n.name = "" + Ut(O) : n.removeAttribute("name");
  }
  function fi(n, a, l, o, s, h, b, O) {
    if (h != null && typeof h != "function" && typeof h != "symbol" && typeof h != "boolean" && (n.type = h), a != null || l != null) {
      if (!(h !== "submit" && h !== "reset" || a != null)) {
        Aa(n);
        return;
      }
      l = l != null ? "" + Ut(l) : "", a = a != null ? "" + Ut(a) : l, O || a === n.value || (n.value = a), n.defaultValue = a;
    }
    o = o ?? s, o = typeof o != "function" && typeof o != "symbol" && !!o, n.checked = O ? n.checked : !!o, n.defaultChecked = !!o, b != null && typeof b != "function" && typeof b != "symbol" && typeof b != "boolean" && (n.name = b), Aa(n);
  }
  function zu(n, a) {
    n.defaultValue !== "" + a && (n.defaultValue = "" + a);
  }
  function Pn(n, a, l, o) {
    if (n = n.options, a) {
      a = {};
      for (var s = 0; s < l.length; s++)
        a["$" + l[s]] = !0;
      for (l = 0; l < n.length; l++)
        s = a.hasOwnProperty("$" + n[l].value), n[l].selected !== s && (n[l].selected = s), s && o && (n[l].defaultSelected = !0);
    } else {
      for (l = "" + Ut(l), a = null, s = 0; s < n.length; s++) {
        if (n[s].value === l) {
          n[s].selected = !0, o && (n[s].defaultSelected = !0);
          return;
        }
        a !== null || n[s].disabled || (a = n[s]);
      }
      a !== null && (a.selected = !0);
    }
  }
  function Ru(n, a, l) {
    if (a != null && (a = "" + Ut(a), a !== n.value && (n.value = a), l == null)) {
      n.defaultValue !== a && (n.defaultValue = a);
      return;
    }
    n.defaultValue = l != null ? "" + Ut(l) : "";
  }
  function Yn(n, a, l, o) {
    if (a == null) {
      if (o != null) {
        if (l != null) throw Error(i(92));
        if (re(o)) {
          if (1 < o.length) throw Error(i(93));
          o = o[0];
        }
        l = o;
      }
      l == null && (l = ""), a = l;
    }
    l = Ut(a), n.defaultValue = l, o = n.textContent, o === l && o !== "" && o !== null && (n.value = o), Aa(n);
  }
  function En(n, a) {
    if (a) {
      var l = n.firstChild;
      if (l && l === n.lastChild && l.nodeType === 3) {
        l.nodeValue = a;
        return;
      }
    }
    n.textContent = a;
  }
  var di = new Set(
    "animationIterationCount aspectRatio borderImageOutset borderImageSlice borderImageWidth boxFlex boxFlexGroup boxOrdinalGroup columnCount columns flex flexGrow flexPositive flexShrink flexNegative flexOrder gridArea gridRow gridRowEnd gridRowSpan gridRowStart gridColumn gridColumnEnd gridColumnSpan gridColumnStart fontWeight lineClamp lineHeight opacity order orphans scale tabSize widows zIndex zoom fillOpacity floodOpacity stopOpacity strokeDasharray strokeDashoffset strokeMiterlimit strokeOpacity strokeWidth MozAnimationIterationCount MozBoxFlex MozBoxFlexGroup MozLineClamp msAnimationIterationCount msFlex msZoom msFlexGrow msFlexNegative msFlexOrder msFlexPositive msFlexShrink msGridColumn msGridColumnSpan msGridRow msGridRowSpan WebkitAnimationIterationCount WebkitBoxFlex WebKitBoxFlexGroup WebkitBoxOrdinalGroup WebkitColumnCount WebkitColumns WebkitFlex WebkitFlexGrow WebkitFlexPositive WebkitFlexShrink WebkitLineClamp".split(
      " "
    )
  );
  function cc(n, a, l) {
    var o = a.indexOf("--") === 0;
    l == null || typeof l == "boolean" || l === "" ? o ? n.setProperty(a, "") : a === "float" ? n.cssFloat = "" : n[a] = "" : o ? n.setProperty(a, l) : typeof l != "number" || l === 0 || di.has(a) ? a === "float" ? n.cssFloat = l : n[a] = ("" + l).trim() : n[a] = l + "px";
  }
  function Vn(n, a, l) {
    if (a != null && typeof a != "object")
      throw Error(i(62));
    if (n = n.style, l != null) {
      for (var o in l)
        !l.hasOwnProperty(o) || a != null && a.hasOwnProperty(o) || (o.indexOf("--") === 0 ? n.setProperty(o, "") : o === "float" ? n.cssFloat = "" : n[o] = "", xe = !0);
      for (var s in a)
        o = a[s], a.hasOwnProperty(s) && l[s] !== o && (cc(n, s, o), xe = !0);
    } else
      for (var h in a)
        a.hasOwnProperty(h) && cc(n, h, a[h]);
  }
  function pl(n) {
    if (n.indexOf("-") === -1) return !1;
    switch (n) {
      case "annotation-xml":
      case "color-profile":
      case "font-face":
      case "font-face-src":
      case "font-face-uri":
      case "font-face-format":
      case "font-face-name":
      case "missing-glyph":
        return !1;
      default:
        return !0;
    }
  }
  var sc = /* @__PURE__ */ new Map([
    ["acceptCharset", "accept-charset"],
    ["htmlFor", "for"],
    ["httpEquiv", "http-equiv"],
    ["crossOrigin", "crossorigin"],
    ["accentHeight", "accent-height"],
    ["alignmentBaseline", "alignment-baseline"],
    ["arabicForm", "arabic-form"],
    ["baselineShift", "baseline-shift"],
    ["capHeight", "cap-height"],
    ["clipPath", "clip-path"],
    ["clipRule", "clip-rule"],
    ["colorInterpolation", "color-interpolation"],
    ["colorInterpolationFilters", "color-interpolation-filters"],
    ["colorProfile", "color-profile"],
    ["colorRendering", "color-rendering"],
    ["dominantBaseline", "dominant-baseline"],
    ["enableBackground", "enable-background"],
    ["fillOpacity", "fill-opacity"],
    ["fillRule", "fill-rule"],
    ["floodColor", "flood-color"],
    ["floodOpacity", "flood-opacity"],
    ["fontFamily", "font-family"],
    ["fontSize", "font-size"],
    ["fontSizeAdjust", "font-size-adjust"],
    ["fontStretch", "font-stretch"],
    ["fontStyle", "font-style"],
    ["fontVariant", "font-variant"],
    ["fontWeight", "font-weight"],
    ["glyphName", "glyph-name"],
    ["glyphOrientationHorizontal", "glyph-orientation-horizontal"],
    ["glyphOrientationVertical", "glyph-orientation-vertical"],
    ["horizAdvX", "horiz-adv-x"],
    ["horizOriginX", "horiz-origin-x"],
    ["imageRendering", "image-rendering"],
    ["letterSpacing", "letter-spacing"],
    ["lightingColor", "lighting-color"],
    ["markerEnd", "marker-end"],
    ["markerMid", "marker-mid"],
    ["markerStart", "marker-start"],
    ["maskType", "mask-type"],
    ["overlinePosition", "overline-position"],
    ["overlineThickness", "overline-thickness"],
    ["paintOrder", "paint-order"],
    ["panose-1", "panose-1"],
    ["pointerEvents", "pointer-events"],
    ["renderingIntent", "rendering-intent"],
    ["shapeRendering", "shape-rendering"],
    ["stopColor", "stop-color"],
    ["stopOpacity", "stop-opacity"],
    ["strikethroughPosition", "strikethrough-position"],
    ["strikethroughThickness", "strikethrough-thickness"],
    ["strokeDasharray", "stroke-dasharray"],
    ["strokeDashoffset", "stroke-dashoffset"],
    ["strokeLinecap", "stroke-linecap"],
    ["strokeLinejoin", "stroke-linejoin"],
    ["strokeMiterlimit", "stroke-miterlimit"],
    ["strokeOpacity", "stroke-opacity"],
    ["strokeWidth", "stroke-width"],
    ["textAnchor", "text-anchor"],
    ["textDecoration", "text-decoration"],
    ["textRendering", "text-rendering"],
    ["transformOrigin", "transform-origin"],
    ["underlinePosition", "underline-position"],
    ["underlineThickness", "underline-thickness"],
    ["unicodeBidi", "unicode-bidi"],
    ["unicodeRange", "unicode-range"],
    ["unitsPerEm", "units-per-em"],
    ["vAlphabetic", "v-alphabetic"],
    ["vHanging", "v-hanging"],
    ["vIdeographic", "v-ideographic"],
    ["vMathematical", "v-mathematical"],
    ["vectorEffect", "vector-effect"],
    ["vertAdvY", "vert-adv-y"],
    ["vertOriginX", "vert-origin-x"],
    ["vertOriginY", "vert-origin-y"],
    ["wordSpacing", "word-spacing"],
    ["writingMode", "writing-mode"],
    ["xmlnsXlink", "xmlns:xlink"],
    ["xHeight", "x-height"]
  ]), fc = /^[\u0000-\u001F ]*j[\r\n\t]*a[\r\n\t]*v[\r\n\t]*a[\r\n\t]*s[\r\n\t]*c[\r\n\t]*r[\r\n\t]*i[\r\n\t]*p[\r\n\t]*t[\r\n\t]*:/i;
  function ln(n) {
    return fc.test("" + n) ? "javascript:throw new Error('React has blocked a javascript: URL as a security precaution.')" : n;
  }
  function An() {
  }
  var gl = null;
  function yl(n) {
    return n = n.target || n.srcElement || window, n.correspondingUseElement && (n = n.correspondingUseElement), n.nodeType === 3 ? n.parentNode : n;
  }
  var ke = null, Zt = null;
  function vr(n) {
    var a = ml(n);
    if (a && (n = a.stateNode)) {
      var l = n[an] || null;
      e: switch (n = a.stateNode, a.type) {
        case "input":
          if (bn(
            n,
            l.value,
            l.defaultValue,
            l.defaultValue,
            l.checked,
            l.defaultChecked,
            l.type,
            l.name
          ), a = l.name, l.type === "radio" && a != null) {
            for (l = n; l.parentNode; ) l = l.parentNode;
            for (l = l.querySelectorAll(
              'input[name="' + vt(
                "" + a
              ) + '"][type="radio"]'
            ), a = 0; a < l.length; a++) {
              var o = l[a];
              if (o !== n && o.form === n.form) {
                var s = o[an] || null;
                if (!s) throw Error(i(90));
                bn(
                  o,
                  s.value,
                  s.defaultValue,
                  s.defaultValue,
                  s.checked,
                  s.defaultChecked,
                  s.type,
                  s.name
                );
              }
            }
            for (a = 0; a < l.length; a++)
              o = l[a], o.form === n.form && ju(o);
          }
          break e;
        case "textarea":
          Ru(n, l.value, l.defaultValue);
          break e;
        case "select":
          a = l.value, a != null && Pn(n, !!l.multiple, a, !1);
      }
    }
  }
  var Kn = !1;
  function bl(n, a, l) {
    if (Kn) return n(a, l);
    Kn = !0;
    try {
      var o = n(a);
      return o;
    } finally {
      if (Kn = !1, (ke !== null || Zt !== null) && (ud(), ke && (a = ke, n = Zt, Zt = ke = null, vr(a), n)))
        for (a = 0; a < n.length; a++) vr(n[a]);
    }
  }
  function Ta(n, a) {
    var l = n.stateNode;
    if (l === null) return null;
    var o = l[an] || null;
    if (o === null) return null;
    l = o[a];
    e: switch (a) {
      case "onClick":
      case "onClickCapture":
      case "onDoubleClick":
      case "onDoubleClickCapture":
      case "onMouseDown":
      case "onMouseDownCapture":
      case "onMouseMove":
      case "onMouseMoveCapture":
      case "onMouseUp":
      case "onMouseUpCapture":
      case "onMouseEnter":
        (o = !o.disabled) || (n = n.type, o = !(n === "button" || n === "input" || n === "select" || n === "textarea")), n = !o;
        break e;
      default:
        n = !1;
    }
    if (n) return null;
    if (l && typeof l != "function")
      throw Error(
        i(231, a, typeof l)
      );
    return l;
  }
  var un = !(typeof window > "u" || typeof window.document > "u" || typeof window.document.createElement > "u"), _l = !1;
  if (un)
    try {
      var dc = {};
      Object.defineProperty(dc, "passive", {
        get: function() {
          _l = !0;
        }
      }), window.addEventListener("test", dc, dc), window.removeEventListener("test", dc, dc);
    } catch {
      _l = !1;
    }
  var hi = null, $0 = null, of = null;
  function B1() {
    if (of) return of;
    var n, a = $0, l = a.length, o, s = "value" in hi ? hi.value : hi.textContent, h = s.length;
    for (n = 0; n < l && a[n] === s[n]; n++) ;
    var b = l - n;
    for (o = 1; o <= b && a[l - o] === s[h - o]; o++) ;
    return of = s.slice(n, 1 < o ? 1 - o : void 0);
  }
  function cf(n) {
    var a = n.keyCode;
    return "charCode" in n ? (n = n.charCode, n === 0 && a === 13 && (n = 13)) : n = a, n === 10 && (n = 13), 32 <= n || n === 13 ? n : 0;
  }
  function sf() {
    return !0;
  }
  function $1() {
    return !1;
  }
  function Tn(n) {
    function a(l, o, s, h, b) {
      this._reactName = l, this._targetInst = s, this.type = o, this.nativeEvent = h, this.target = b, this.currentTarget = null;
      for (var O in n)
        n.hasOwnProperty(O) && (l = n[O], this[O] = l ? l(h) : h[O]);
      return this.isDefaultPrevented = (h.defaultPrevented != null ? h.defaultPrevented : h.returnValue === !1) ? sf : $1, this.isPropagationStopped = $1, this;
    }
    return P(a.prototype, {
      preventDefault: function() {
        this.defaultPrevented = !0;
        var l = this.nativeEvent;
        l && (l.preventDefault ? l.preventDefault() : typeof l.returnValue != "unknown" && (l.returnValue = !1), this.isDefaultPrevented = sf);
      },
      stopPropagation: function() {
        var l = this.nativeEvent;
        l && (l.stopPropagation ? l.stopPropagation() : typeof l.cancelBubble != "unknown" && (l.cancelBubble = !0), this.isPropagationStopped = sf);
      },
      persist: function() {
      },
      isPersistent: sf
    }), a;
  }
  var vi = {
    eventPhase: 0,
    bubbles: 0,
    cancelable: 0,
    timeStamp: function(n) {
      return n.timeStamp || Date.now();
    },
    defaultPrevented: 0,
    isTrusted: 0
  }, ff = Tn(vi), hc = P({}, vi, { view: 0, detail: 0 }), D3 = Tn(hc), q0, G0, vc, df = P({}, hc, {
    screenX: 0,
    screenY: 0,
    clientX: 0,
    clientY: 0,
    pageX: 0,
    pageY: 0,
    ctrlKey: 0,
    shiftKey: 0,
    altKey: 0,
    metaKey: 0,
    getModifierState: V0,
    button: 0,
    buttons: 0,
    relatedTarget: function(n) {
      return n.relatedTarget === void 0 ? n.fromElement === n.srcElement ? n.toElement : n.fromElement : n.relatedTarget;
    },
    movementX: function(n) {
      return "movementX" in n ? n.movementX : (n !== vc && (vc && n.type === "mousemove" ? (q0 = n.screenX - vc.screenX, G0 = n.screenY - vc.screenY) : G0 = q0 = 0, vc = n), q0);
    },
    movementY: function(n) {
      return "movementY" in n ? n.movementY : G0;
    }
  }), q1 = Tn(df), j3 = P({}, df, { dataTransfer: 0 }), z3 = Tn(j3), R3 = P({}, hc, { relatedTarget: 0 }), Y0 = Tn(R3), P3 = P({}, vi, {
    animationName: 0,
    elapsedTime: 0,
    pseudoElement: 0
  }), U3 = Tn(P3), I3 = P({}, vi, {
    clipboardData: function(n) {
      return "clipboardData" in n ? n.clipboardData : window.clipboardData;
    }
  }), L3 = Tn(I3), k3 = P({}, vi, { data: 0 }), G1 = Tn(k3), H3 = {
    Esc: "Escape",
    Spacebar: " ",
    Left: "ArrowLeft",
    Up: "ArrowUp",
    Right: "ArrowRight",
    Down: "ArrowDown",
    Del: "Delete",
    Win: "OS",
    Menu: "ContextMenu",
    Apps: "ContextMenu",
    Scroll: "ScrollLock",
    MozPrintableKey: "Unidentified"
  }, B3 = {
    8: "Backspace",
    9: "Tab",
    12: "Clear",
    13: "Enter",
    16: "Shift",
    17: "Control",
    18: "Alt",
    19: "Pause",
    20: "CapsLock",
    27: "Escape",
    32: " ",
    33: "PageUp",
    34: "PageDown",
    35: "End",
    36: "Home",
    37: "ArrowLeft",
    38: "ArrowUp",
    39: "ArrowRight",
    40: "ArrowDown",
    45: "Insert",
    46: "Delete",
    112: "F1",
    113: "F2",
    114: "F3",
    115: "F4",
    116: "F5",
    117: "F6",
    118: "F7",
    119: "F8",
    120: "F9",
    121: "F10",
    122: "F11",
    123: "F12",
    144: "NumLock",
    145: "ScrollLock",
    224: "Meta"
  }, $3 = {
    Alt: "altKey",
    Control: "ctrlKey",
    Meta: "metaKey",
    Shift: "shiftKey"
  };
  function q3(n) {
    var a = this.nativeEvent;
    return a.getModifierState ? a.getModifierState(n) : (n = $3[n]) ? !!a[n] : !1;
  }
  function V0() {
    return q3;
  }
  var G3 = P({}, hc, {
    key: function(n) {
      if (n.key) {
        var a = H3[n.key] || n.key;
        if (a !== "Unidentified") return a;
      }
      return n.type === "keypress" ? (n = cf(n), n === 13 ? "Enter" : String.fromCharCode(n)) : n.type === "keydown" || n.type === "keyup" ? B3[n.keyCode] || "Unidentified" : "";
    },
    code: 0,
    location: 0,
    ctrlKey: 0,
    shiftKey: 0,
    altKey: 0,
    metaKey: 0,
    repeat: 0,
    locale: 0,
    getModifierState: V0,
    charCode: function(n) {
      return n.type === "keypress" ? cf(n) : 0;
    },
    keyCode: function(n) {
      return n.type === "keydown" || n.type === "keyup" ? n.keyCode : 0;
    },
    which: function(n) {
      return n.type === "keypress" ? cf(n) : n.type === "keydown" || n.type === "keyup" ? n.keyCode : 0;
    }
  }), Y3 = Tn(G3), V3 = P({}, df, {
    pointerId: 0,
    width: 0,
    height: 0,
    pressure: 0,
    tangentialPressure: 0,
    tiltX: 0,
    tiltY: 0,
    twist: 0,
    pointerType: 0,
    isPrimary: 0
  }), Y1 = Tn(V3), K3 = P({}, vi, { submitter: 0 }), X3 = Tn(K3), Z3 = P({}, hc, {
    touches: 0,
    targetTouches: 0,
    changedTouches: 0,
    altKey: 0,
    metaKey: 0,
    ctrlKey: 0,
    shiftKey: 0,
    getModifierState: V0
  }), Q3 = Tn(Z3), F3 = P({}, vi, {
    propertyName: 0,
    elapsedTime: 0,
    pseudoElement: 0
  }), J3 = Tn(F3), W3 = P({}, df, {
    deltaX: function(n) {
      return "deltaX" in n ? n.deltaX : "wheelDeltaX" in n ? -n.wheelDeltaX : 0;
    },
    deltaY: function(n) {
      return "deltaY" in n ? n.deltaY : "wheelDeltaY" in n ? -n.wheelDeltaY : "wheelDelta" in n ? -n.wheelDelta : 0;
    },
    deltaZ: 0,
    deltaMode: 0
  }), e4 = Tn(W3), t4 = P({}, vi, {
    newState: 0,
    oldState: 0,
    source: 0
  }), n4 = Tn(t4), r4 = [9, 13, 27, 32], K0 = un && "CompositionEvent" in window, mc = null;
  un && "documentMode" in document && (mc = document.documentMode);
  var a4 = un && "TextEvent" in window && !mc, V1 = un && (!K0 || mc && 8 < mc && 11 >= mc), K1 = " ", X1 = !1;
  function Z1(n, a) {
    switch (n) {
      case "keyup":
        return r4.indexOf(a.keyCode) !== -1;
      case "keydown":
        return a.keyCode !== 229;
      case "keypress":
      case "mousedown":
      case "focusout":
        return !0;
      default:
        return !1;
    }
  }
  function Q1(n) {
    return n = n.detail, typeof n == "object" && "data" in n ? n.data : null;
  }
  var Pu = !1;
  function i4(n, a) {
    switch (n) {
      case "compositionend":
        return Q1(a);
      case "keypress":
        return a.which !== 32 ? null : (X1 = !0, K1);
      case "textInput":
        return n = a.data, n === K1 && X1 ? null : n;
      default:
        return null;
    }
  }
  function l4(n, a) {
    if (Pu)
      return n === "compositionend" || !K0 && Z1(n, a) ? (n = B1(), of = $0 = hi = null, Pu = !1, n) : null;
    switch (n) {
      case "paste":
        return null;
      case "keypress":
        if (!(a.ctrlKey || a.altKey || a.metaKey) || a.ctrlKey && a.altKey) {
          if (a.char && 1 < a.char.length)
            return a.char;
          if (a.which) return String.fromCharCode(a.which);
        }
        return null;
      case "compositionend":
        return V1 && a.locale !== "ko" ? null : a.data;
      default:
        return null;
    }
  }
  var u4 = {
    color: !0,
    date: !0,
    datetime: !0,
    "datetime-local": !0,
    email: !0,
    month: !0,
    number: !0,
    password: !0,
    range: !0,
    search: !0,
    tel: !0,
    text: !0,
    time: !0,
    url: !0,
    week: !0
  };
  function F1(n) {
    var a = n && n.nodeName && n.nodeName.toLowerCase();
    return a === "input" ? !!u4[n.type] : a === "textarea";
  }
  function J1(n, a, l, o) {
    ke ? Zt ? Zt.push(o) : Zt = [o] : ke = o, a = hd(a, "onChange"), 0 < a.length && (l = new ff(
      "onChange",
      "change",
      null,
      l,
      o
    ), n.push({ event: l, listeners: a }));
  }
  var pc = null, gc = null;
  function o4(n) {
    k_(n, 0);
  }
  function hf(n) {
    var a = Y(n);
    if (ju(a)) return n;
  }
  function W1(n, a) {
    if (n === "change") return a;
  }
  var eb = !1;
  if (un) {
    var X0;
    if (un) {
      var Z0 = "oninput" in document;
      if (!Z0) {
        var tb = document.createElement("div");
        tb.setAttribute("oninput", "return;"), Z0 = typeof tb.oninput == "function";
      }
      X0 = Z0;
    } else X0 = !1;
    eb = X0 && (!document.documentMode || 9 < document.documentMode);
  }
  function nb() {
    pc && (pc.detachEvent("onpropertychange", rb), gc = pc = null);
  }
  function rb(n) {
    if (n.propertyName === "value" && hf(gc)) {
      var a = [];
      J1(
        a,
        gc,
        n,
        yl(n)
      ), bl(o4, a);
    }
  }
  function c4(n, a, l) {
    n === "focusin" ? (nb(), pc = a, gc = l, pc.attachEvent("onpropertychange", rb)) : n === "focusout" && nb();
  }
  function s4(n) {
    if (n === "selectionchange" || n === "keyup" || n === "keydown")
      return hf(gc);
  }
  function f4(n, a) {
    if (n === "click") return hf(a);
  }
  function d4(n, a) {
    if (n === "input" || n === "change")
      return hf(a);
  }
  function h4(n, a) {
    return n === a && (n !== 0 || 1 / n === 1 / a) || n !== n && a !== a;
  }
  var Xn = typeof Object.is == "function" ? Object.is : h4;
  function yc(n, a) {
    if (Xn(n, a)) return !0;
    if (typeof n != "object" || n === null || typeof a != "object" || a === null)
      return !1;
    var l = Object.keys(n), o = Object.keys(a);
    if (l.length !== o.length) return !1;
    for (o = 0; o < l.length; o++) {
      var s = l[o];
      if (!_u.call(a, s) || !Xn(n[s], a[s]))
        return !1;
    }
    return !0;
  }
  function Q0(n) {
    if (n = n || (typeof document < "u" ? document : void 0), typeof n > "u") return null;
    try {
      return n.activeElement || n.body;
    } catch {
      return n.body;
    }
  }
  function ab(n) {
    for (; n && n.firstChild; ) n = n.firstChild;
    return n;
  }
  function ib(n, a) {
    var l = ab(n);
    n = 0;
    for (var o; l; ) {
      if (l.nodeType === 3) {
        if (o = n + l.textContent.length, n <= a && o >= a)
          return { node: l, offset: a - n };
        n = o;
      }
      e: {
        for (; l; ) {
          if (l.nextSibling) {
            l = l.nextSibling;
            break e;
          }
          l = l.parentNode;
        }
        l = void 0;
      }
      l = ab(l);
    }
  }
  function lb(n, a) {
    return n && a ? n === a ? !0 : n && n.nodeType === 3 ? !1 : a && a.nodeType === 3 ? lb(n, a.parentNode) : "contains" in n ? n.contains(a) : n.compareDocumentPosition ? !!(n.compareDocumentPosition(a) & 16) : !1 : !1;
  }
  function ub(n) {
    n = n != null && n.ownerDocument != null && n.ownerDocument.defaultView != null ? n.ownerDocument.defaultView : window;
    for (var a = Q0(n.document); a instanceof n.HTMLIFrameElement; ) {
      try {
        var l = typeof a.contentWindow.location.href == "string";
      } catch {
        l = !1;
      }
      if (l) n = a.contentWindow;
      else break;
      a = Q0(n.document);
    }
    return a;
  }
  function F0(n) {
    var a = n && n.nodeName && n.nodeName.toLowerCase();
    return a && (a === "input" && (n.type === "text" || n.type === "search" || n.type === "tel" || n.type === "url" || n.type === "password") || a === "textarea" || n.contentEditable === "true");
  }
  var v4 = un && "documentMode" in document && 11 >= document.documentMode, Uu = null, J0 = null, bc = null, W0 = !1;
  function ob(n, a, l) {
    var o = l.window === l ? l.document : l.nodeType === 9 ? l : l.ownerDocument;
    W0 || Uu == null || Uu !== Q0(o) || (o = Uu, "selectionStart" in o && F0(o) ? o = { start: o.selectionStart, end: o.selectionEnd } : (o = (o.ownerDocument && o.ownerDocument.defaultView || window).getSelection(), o = {
      anchorNode: o.anchorNode,
      anchorOffset: o.anchorOffset,
      focusNode: o.focusNode,
      focusOffset: o.focusOffset
    }), bc && yc(bc, o) || (bc = o, o = hd(J0, "onSelect"), 0 < o.length && (a = new ff(
      "onSelect",
      "select",
      null,
      a,
      l
    ), n.push({ event: a, listeners: o }), a.target = Uu)));
  }
  function xl(n, a) {
    var l = {};
    return l[n.toLowerCase()] = a.toLowerCase(), l["Webkit" + n] = "webkit" + a, l["Moz" + n] = "moz" + a, l;
  }
  var Iu = {
    animationend: xl("Animation", "AnimationEnd"),
    animationiteration: xl("Animation", "AnimationIteration"),
    animationstart: xl("Animation", "AnimationStart"),
    transitionrun: xl("Transition", "TransitionRun"),
    transitionstart: xl("Transition", "TransitionStart"),
    transitioncancel: xl("Transition", "TransitionCancel"),
    transitionend: xl("Transition", "TransitionEnd")
  }, ev = {}, cb = {};
  un && (cb = document.createElement("div").style, "AnimationEvent" in window || (delete Iu.animationend.animation, delete Iu.animationiteration.animation, delete Iu.animationstart.animation), "TransitionEvent" in window || delete Iu.transitionend.transition);
  function Sl(n) {
    if (ev[n]) return ev[n];
    if (!Iu[n]) return n;
    var a = Iu[n], l;
    for (l in a)
      if (a.hasOwnProperty(l) && l in cb)
        return ev[n] = a[l];
    return n;
  }
  var sb = Sl("animationend"), fb = Sl("animationiteration"), db = Sl("animationstart"), m4 = Sl("transitionrun"), p4 = Sl("transitionstart"), g4 = Sl("transitioncancel"), hb = Sl("transitionend"), vb = /* @__PURE__ */ new Map(), tv = "abort auxClick beforeToggle cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error fullscreenChange fullscreenError gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(
    " "
  );
  tv.push("scrollEnd");
  function Lr(n, a) {
    vb.set(n, a), Ne(a, [n]);
  }
  var y4 = 0;
  function Ca(n, a) {
    if (n.name != null && n.name !== "auto") return n.name;
    if (a.autoName !== null) return a.autoName;
    n = $r.identifierPrefix;
    var l = y4++;
    return n = "_" + n + "t_" + l.toString(32) + "_", a.autoName = n;
  }
  function mb(n) {
    if (n == null || typeof n == "string")
      return n;
    var a = null, l = ro;
    if (l !== null)
      for (var o = 0; o < l.length; o++) {
        var s = n[l[o]];
        if (s != null) {
          if (s === "none") return "none";
          a = a == null ? s : a + (" " + s);
        }
      }
    return a ?? n.default;
  }
  function Ma(n, a) {
    return n = mb(n), a = mb(a), a == null ? n === "auto" ? null : n : a === "auto" ? null : a;
  }
  var vf = typeof reportError == "function" ? reportError : function(n) {
    if (typeof window == "object" && typeof window.ErrorEvent == "function") {
      var a = new window.ErrorEvent("error", {
        bubbles: !0,
        cancelable: !0,
        message: typeof n == "object" && n !== null && typeof n.message == "string" ? String(n.message) : String(n),
        error: n
      });
      if (!window.dispatchEvent(a)) return;
    } else if (typeof process == "object" && typeof process.emit == "function") {
      process.emit("uncaughtException", n);
      return;
    }
    console.error(n);
  }, mr = [], Lu = 0, nv = 0;
  function mf() {
    for (var n = Lu, a = nv = Lu = 0; a < n; ) {
      var l = mr[a];
      mr[a++] = null;
      var o = mr[a];
      mr[a++] = null;
      var s = mr[a];
      mr[a++] = null;
      var h = mr[a];
      if (mr[a++] = null, o !== null && s !== null) {
        var b = o.pending;
        b === null ? s.next = s : (s.next = b.next, b.next = s), o.pending = s;
      }
      h !== 0 && pb(l, s, h);
    }
  }
  function pf(n, a, l, o) {
    mr[Lu++] = n, mr[Lu++] = a, mr[Lu++] = l, mr[Lu++] = o, nv |= o, n.lanes |= o, n = n.alternate, n !== null && (n.lanes |= o);
  }
  function rv(n, a, l, o) {
    return pf(n, a, l, o), gf(n);
  }
  function wl(n, a) {
    return pf(n, null, null, a), gf(n);
  }
  function pb(n, a, l) {
    n.lanes |= l;
    var o = n.alternate;
    o !== null && (o.lanes |= l);
    for (var s = !1, h = n.return; h !== null; )
      h.childLanes |= l, o = h.alternate, o !== null && (o.childLanes |= l), h.tag === 22 && (n = h.stateNode, n === null || n._visibility & 1 || (s = !0)), n = h, h = h.return;
    return n.tag === 3 ? (h = n.stateNode, s && a !== null && (s = 31 - Xt(l), n = h.hiddenUpdates, o = n[s], o === null ? n[s] = [a] : o.push(a), a.lane = l | 536870912), h) : null;
  }
  function gf(n) {
    if (50 < Bc)
      throw Bc = 0, ld = null, Error(i(185));
    for (var a = n.return; a !== null; )
      n = a, a = n.return;
    return n.tag === 3 ? n.stateNode : null;
  }
  var ku = {};
  function b4(n, a, l, o) {
    this.tag = n, this.key = l, this.sibling = this.child = this.return = this.stateNode = this.type = this.elementType = null, this.index = 0, this.refCleanup = this.ref = null, this.pendingProps = a, this.dependencies = this.memoizedState = this.updateQueue = this.memoizedProps = null, this.mode = o, this.subtreeFlags = this.flags = 0, this.deletions = null, this.childLanes = this.lanes = 0, this.alternate = null;
  }
  function Un(n, a, l, o) {
    return new b4(n, a, l, o);
  }
  function av(n) {
    return n = n.prototype, !(!n || !n.isReactComponent);
  }
  function Na(n, a) {
    var l = n.alternate;
    return l === null ? (l = Un(
      n.tag,
      a,
      n.key,
      n.mode
    ), l.elementType = n.elementType, l.type = n.type, l.stateNode = n.stateNode, l.alternate = n, n.alternate = l) : (l.pendingProps = a, l.type = n.type, l.flags = 0, l.subtreeFlags = 0, l.deletions = null), l.flags = n.flags & 1206910976, l.childLanes = n.childLanes, l.lanes = n.lanes, l.child = n.child, l.memoizedProps = n.memoizedProps, l.memoizedState = n.memoizedState, l.updateQueue = n.updateQueue, a = n.dependencies, l.dependencies = a === null ? null : { lanes: a.lanes, firstContext: a.firstContext }, l.sibling = n.sibling, l.index = n.index, l.ref = n.ref, l.refCleanup = n.refCleanup, l;
  }
  function gb(n, a) {
    n.flags &= 1206910978;
    var l = n.alternate;
    return l === null ? (n.childLanes = 0, n.lanes = a, n.child = null, n.subtreeFlags = 0, n.memoizedProps = null, n.memoizedState = null, n.updateQueue = null, n.dependencies = null, n.stateNode = null) : (n.childLanes = l.childLanes, n.lanes = l.lanes, n.child = l.child, n.subtreeFlags = 0, n.deletions = null, n.memoizedProps = l.memoizedProps, n.memoizedState = l.memoizedState, n.updateQueue = l.updateQueue, n.type = l.type, a = l.dependencies, n.dependencies = a === null ? null : {
      lanes: a.lanes,
      firstContext: a.firstContext
    }), n;
  }
  function yf(n, a, l, o, s, h) {
    var b = 0;
    if (o = n, typeof o == "function") av(o) && (b = 1);
    else if (typeof o == "string")
      b = KD(
        n,
        l,
        fr.current
      ) ? 26 : n === "html" || n === "head" || n === "body" ? 27 : 5;
    else
      e: switch (o) {
        case De:
          return n = Un(31, l, a, s), n.elementType = De, n.lanes = h, n;
        case J:
          return Ol(l.children, s, h, a);
        case G:
          b = 8, s |= 24;
          break;
        case se:
          return n = Un(12, l, a, s | 2), n.elementType = se, n.lanes = h, n;
        case ie:
          return n = Un(13, l, a, s), n.elementType = ie, n.lanes = h, n;
        case ce:
          return n = Un(19, l, a, s), n.elementType = ce, n.lanes = h, n;
        case it:
        case z:
          return n = s | 32, n = Un(30, l, a, n), n.elementType = z, n.lanes = h, n.stateNode = {
            autoName: null,
            paired: null,
            clones: null,
            ref: null
          }, n;
        default:
          if (typeof o == "object" && o !== null)
            switch (o.$$typeof) {
              case ve:
                b = 10;
                break e;
              case fe:
                b = 9;
                break e;
              case W:
                b = 11;
                break e;
              case _e:
                b = 14;
                break e;
              case ue:
                b = 16, o = null;
                break e;
            }
          b = 29, l = Error(
            i(130, n === null ? "null" : typeof n, "")
          ), o = null;
      }
    return a = Un(b, l, a, s), a.elementType = n, a.type = o, a.lanes = h, a;
  }
  function Ol(n, a, l, o) {
    return n = Un(7, n, o, a), n.lanes = l, n;
  }
  function iv(n, a, l) {
    return n = Un(6, n, null, a), n.lanes = l, n;
  }
  function yb(n) {
    var a = Un(18, null, null, 0);
    return a.stateNode = n, a;
  }
  function lv(n, a, l) {
    return a = Un(
      4,
      n.children !== null ? n.children : [],
      n.key,
      a
    ), a.lanes = l, a.stateNode = {
      containerInfo: n.containerInfo,
      pendingChildren: null,
      implementation: n.implementation
    }, a;
  }
  var bb = /* @__PURE__ */ new WeakMap();
  function pr(n, a) {
    if (typeof n == "object" && n !== null) {
      var l = bb.get(n);
      return l !== void 0 ? l : (a = {
        value: n,
        source: a,
        stack: fl(a)
      }, bb.set(n, a), a);
    }
    return {
      value: n,
      source: a,
      stack: fl(a)
    };
  }
  var Hu = [], Bu = 0, bf = null, _c = 0, gr = [], yr = 0, mi = null, ea = 1, ta = "";
  function Da(n, a) {
    Hu[Bu++] = _c, Hu[Bu++] = bf, bf = n, _c = a;
  }
  function _b(n, a, l) {
    gr[yr++] = ea, gr[yr++] = ta, gr[yr++] = mi, mi = n;
    var o = ea;
    n = ta;
    var s = 32 - Xt(o) - 1;
    o &= ~(1 << s), l += 1;
    var h = 32 - Xt(a) + s;
    if (30 < h) {
      var b = s - s % 5;
      h = (o & (1 << b) - 1).toString(32), o >>= b, s -= b, ea = 1 << 32 - Xt(a) + s | l << s | o, ta = h + n;
    } else
      ea = 1 << h | l << s | o, ta = n;
  }
  function _f(n) {
    n.return !== null && (Da(n, 1), _b(n, 1, 0));
  }
  function uv(n) {
    for (; n === bf; )
      bf = Hu[--Bu], Hu[Bu] = null, _c = Hu[--Bu], Hu[Bu] = null;
    for (; n === mi; )
      mi = gr[--yr], gr[yr] = null, ta = gr[--yr], gr[yr] = null, ea = gr[--yr], gr[yr] = null;
  }
  function xb(n, a) {
    gr[yr++] = ea, gr[yr++] = ta, gr[yr++] = mi, ea = a.id, ta = a.overflow, mi = n;
  }
  var Qt = null, ct = null, ze = !1, pi = null, br = !1, ov = Error(i(519));
  function gi(n) {
    var a = Error(
      i(
        418,
        1 < arguments.length && arguments[1] !== void 0 && arguments[1] ? "text" : "HTML",
        ""
      )
    );
    throw xc(pr(a, n)), ov;
  }
  function Sb(n) {
    var a = n.stateNode, l = n.type, o = n.memoizedProps;
    switch (a[xt] = n, a[an] = o, l) {
      case "dialog":
        Pe("cancel", a), Pe("close", a);
        break;
      case "iframe":
      case "object":
      case "embed":
        Pe("load", a);
        break;
      case "video":
      case "audio":
        for (l = 0; l < qc.length; l++)
          Pe(qc[l], a);
        break;
      case "source":
        Pe("error", a);
        break;
      case "img":
      case "image":
      case "link":
        Pe("error", a), Pe("load", a);
        break;
      case "details":
        Pe("toggle", a);
        break;
      case "input":
        Pe("invalid", a), fi(
          a,
          o.value,
          o.defaultValue,
          o.checked,
          o.defaultChecked,
          o.type,
          o.name,
          !0
        );
        break;
      case "select":
        Pe("invalid", a);
        break;
      case "textarea":
        Pe("invalid", a), Yn(a, o.value, o.defaultValue, o.children);
    }
    l = o.children, typeof l != "string" && typeof l != "number" && typeof l != "bigint" || a.textContent === "" + l || o.suppressHydrationWarning === !0 || q_(a.textContent, l) ? (o.popover != null && (Pe("beforetoggle", a), Pe("toggle", a)), o.onScroll != null && Pe("scroll", a), o.onScrollEnd != null && Pe("scrollend", a), o.onClick != null && (a.onclick = An), a = !0) : a = !1, a || gi(n, !0);
  }
  function xf(n) {
    for (Qt = n.return; Qt; )
      switch (Qt.tag) {
        case 5:
        case 31:
        case 13:
          br = !1;
          return;
        case 27:
        case 3:
          br = !0;
          return;
        default:
          Qt = Qt.return;
      }
  }
  function $u(n) {
    if (n !== Qt) return !1;
    if (!ze) return xf(n), ze = !0, !1;
    var a = n.tag, l;
    if ((l = a !== 3 && a !== 27) && ((l = a === 5) && (l = n.type, l = !(l !== "form" && l !== "button") || Lm(n.type, n.memoizedProps)), l = !l), l && ct && gi(n), xf(n), a === 13) {
      if (n = n.memoizedState, n = n !== null ? n.dehydrated : null, !n) throw Error(i(317));
      ct = ox(n);
    } else if (a === 31) {
      if (n = n.memoizedState, n = n !== null ? n.dehydrated : null, !n) throw Error(i(317));
      ct = ox(n);
    } else
      a === 27 ? (a = ct, zi(n.type) ? (n = Km, Km = null, ct = n) : ct = a) : ct = Qt ? xr(n.stateNode.nextSibling) : null;
    return !0;
  }
  function El() {
    ct = Qt = null, ze = !1;
  }
  function cv() {
    var n = pi;
    return n !== null && (kn === null ? kn = n : kn.push.apply(
      kn,
      n
    ), pi = null), n;
  }
  function xc(n) {
    pi === null ? pi = [n] : pi.push(n);
  }
  var sv = Ke(null), Al = null, ja = null;
  function yi(n, a, l) {
    qe(sv, a._currentValue), a._currentValue = l;
  }
  function za(n) {
    n._currentValue = sv.current, et(sv);
  }
  function Sf(n, a, l) {
    for (; n !== null; ) {
      var o = n.alternate;
      if ((n.childLanes & a) !== a ? (n.childLanes |= a, o !== null && (o.childLanes |= a)) : o !== null && (o.childLanes & a) !== a && (o.childLanes |= a), n === l) break;
      n = n.return;
    }
  }
  function fv(n, a, l, o) {
    var s = n.child;
    for (s !== null && (s.return = n); s !== null; ) {
      var h = s.dependencies;
      if (h !== null) {
        var b = s.child;
        h = h.firstContext;
        e: for (; h !== null; ) {
          var O = h;
          h = s;
          for (var T = 0; T < a.length; T++)
            if (O.context === a[T]) {
              h.lanes |= l, O = h.alternate, O !== null && (O.lanes |= l), Sf(
                h.return,
                l,
                n
              ), o || (b = null);
              break e;
            }
          h = O.next;
        }
      } else if (s.tag === 18) {
        if (b = s.return, b === null) throw Error(i(341));
        b.lanes |= l, h = b.alternate, h !== null && (h.lanes |= l), Sf(b, l, n), b = null;
      } else
        s.tag === 13 && s.memoizedState !== null && s.memoizedState.dehydrated === null ? (s.lanes |= l, b = s.alternate, b !== null && (b.lanes |= l), Sf(
          s.return,
          l,
          n
        ), b = s.child, b = b !== null ? b.sibling : null) : b = s.child;
      if (b !== null) b.return = s;
      else
        for (b = s; b !== null; ) {
          if (b === n) {
            b = null;
            break;
          }
          if (s = b.sibling, s !== null) {
            s.return = b.return, b = s;
            break;
          }
          b = b.return;
        }
      s = b;
    }
  }
  function Tl(n, a, l, o) {
    n = null;
    for (var s = a, h = !1; s !== null; ) {
      if (!h) {
        if ((s.flags & 524288) !== 0) h = !0;
        else if ((s.flags & 262144) !== 0) break;
      }
      if (s.tag === 10) {
        var b = s.alternate;
        if (b === null) throw Error(i(387));
        if (b = b.memoizedProps, b !== null) {
          var O = s.type;
          Xn(s.pendingProps.value, b.value) || (n !== null ? n.push(O) : n = [O]);
        }
      } else if (s === gu.current) {
        if (b = s.alternate, b === null) throw Error(i(387));
        b.memoizedState.memoizedState !== s.memoizedState.memoizedState && (n !== null ? n.push(vo) : n = [vo]);
      }
      s = s.return;
    }
    return n !== null && fv(
      a,
      n,
      l,
      o
    ), a.flags |= 262144, n !== null;
  }
  function wf(n) {
    for (n = n.firstContext; n !== null; ) {
      if (!Xn(
        n.context._currentValue,
        n.memoizedValue
      ))
        return !0;
      n = n.next;
    }
    return !1;
  }
  function Cl(n) {
    Al = n, ja = null, n = n.dependencies, n !== null && (n.firstContext = null);
  }
  function on(n) {
    return wb(Al, n);
  }
  function Of(n, a) {
    return Al === null && Cl(n), wb(n, a);
  }
  function wb(n, a) {
    var l = a._currentValue;
    if (a = { context: a, memoizedValue: l, next: null }, ja === null) {
      if (n === null) throw Error(i(308));
      ja = a, n.dependencies = { lanes: 0, firstContext: a }, n.flags |= 524288;
    } else ja = ja.next = a;
    return l;
  }
  var _4 = typeof AbortController < "u" ? AbortController : function() {
    var n = [], a = this.signal = {
      aborted: !1,
      addEventListener: function(l, o) {
        n.push(o);
      }
    };
    this.abort = function() {
      a.aborted = !0, n.forEach(function(l) {
        return l();
      });
    };
  }, x4 = e.unstable_scheduleCallback, S4 = e.unstable_NormalPriority, It = {
    $$typeof: ve,
    Consumer: null,
    Provider: null,
    _currentValue: null,
    _currentValue2: null,
    _threadCount: 0
  };
  function dv() {
    return {
      controller: new _4(),
      data: /* @__PURE__ */ new Map(),
      refCount: 0
    };
  }
  function Sc(n) {
    n.refCount--, n.refCount === 0 && x4(S4, function() {
      n.controller.abort();
    });
  }
  function Ob(n, a) {
    if ((n.pendingLanes & 4194048) !== 0) {
      var l = n.transitionTypes;
      for (l === null && (l = n.transitionTypes = []), n = 0; n < a.length; n++) {
        var o = a[n];
        l.indexOf(o) === -1 && l.push(o);
      }
    }
  }
  var wc = null;
  function w4(n) {
    var a = n.transitionTypes;
    return n.transitionTypes = null, a;
  }
  var Oc = null, hv = 0, Ml = 0, qu = null;
  function O4(n, a) {
    if (Oc === null) {
      var l = Oc = [];
      hv = 0, Ml = Mm(), qu = {
        status: "pending",
        value: void 0,
        then: function(o) {
          l.push(o);
        }
      };
    }
    return hv++, a.then(Eb, Eb), a;
  }
  function Eb() {
    if (--hv === 0 && (wc = null, Oc !== null)) {
      qu !== null && (qu.status = "fulfilled");
      var n = Oc;
      Oc = null, Ml = 0, qu = null;
      for (var a = 0; a < n.length; a++) (0, n[a])();
    }
  }
  function E4(n, a) {
    var l = [], o = {
      status: "pending",
      value: null,
      reason: null,
      then: function(s) {
        l.push(s);
      }
    };
    return n.then(
      function() {
        o.status = "fulfilled", o.value = a;
        for (var s = 0; s < l.length; s++) (0, l[s])(a);
      },
      function(s) {
        for (o.status = "rejected", o.reason = s, s = 0; s < l.length; s++)
          (0, l[s])(void 0);
      }
    ), o;
  }
  var Ab = le.S;
  le.S = function(n, a) {
    if (y_ = On(), typeof a == "object" && a !== null && typeof a.then == "function" && O4(n, a), wc !== null)
      for (var l = uo; l !== null; )
        Ob(l, wc), l = l.next;
    if (l = n.types, l !== null) {
      for (var o = uo; o !== null; )
        Ob(o, l), o = o.next;
      if (Ml !== 0) {
        o = wc, o === null && (o = wc = []);
        for (var s = 0; s < l.length; s++) {
          var h = l[s];
          o.indexOf(h) === -1 && o.push(h);
        }
      }
    }
    Ab !== null && Ab(n, a);
  };
  var Nl = Ke(null);
  function vv() {
    var n = Nl.current;
    return n !== null ? n : ut.pooledCache;
  }
  function Ef(n, a) {
    a === null ? qe(Nl, Nl.current) : qe(Nl, a.pool);
  }
  function Tb() {
    var n = vv();
    return n === null ? null : { parent: It._currentValue, pool: n };
  }
  var Gu = Error(i(460)), mv = Error(i(474)), Af = Error(i(542)), Tf = { then: function() {
  } };
  function Cb(n) {
    return n = n.status, n === "fulfilled" || n === "rejected";
  }
  function Mb(n, a, l) {
    switch (l = n[l], l === void 0 ? n.push(a) : l !== a && (a.then(An, An), a = l), a.status) {
      case "fulfilled":
        return a.value;
      case "rejected":
        throw n = a.reason, Db(n), n === void 0 && !("reason" in a) ? Error(i(600)) : n;
      default:
        if (typeof a.status == "string") a.then(An, An);
        else {
          if (n = ut, n !== null && 100 < n.shellSuspendCounter)
            throw Error(i(482));
          n = a, n.status = "pending", n.then(
            function(o) {
              if (a.status === "pending") {
                var s = a;
                s.status = "fulfilled", s.value = o;
              }
            },
            function(o) {
              if (a.status === "pending") {
                var s = a;
                s.status = "rejected", s.reason = o;
              }
            }
          );
        }
        switch (a.status) {
          case "fulfilled":
            return a.value;
          case "rejected":
            throw n = a.reason, Db(n), n;
        }
        throw jl = a, Gu;
    }
  }
  function Dl(n) {
    try {
      var a = n._init;
      return a(n._payload);
    } catch (l) {
      throw l !== null && typeof l == "object" && typeof l.then == "function" ? (jl = l, Gu) : l;
    }
  }
  var jl = null;
  function Nb() {
    if (jl === null) throw Error(i(459));
    var n = jl;
    return jl = null, n;
  }
  function Db(n) {
    if (n === Gu || n === Af)
      throw Error(i(483));
  }
  var Yu = null, Ec = 0;
  function Cf(n) {
    var a = Ec;
    return Ec += 1, Yu === null && (Yu = []), Mb(Yu, n, a);
  }
  function bi(n, a) {
    a = a.props.ref, n.ref = a !== void 0 ? a : null;
  }
  function Mf(n, a) {
    throw a.$$typeof === $ ? Error(i(525)) : (n = Object.prototype.toString.call(a), Error(
      i(
        31,
        n === "[object Object]" ? "object with keys {" + Object.keys(a).join(", ") + "}" : n
      )
    ));
  }
  function jb(n) {
    function a(L, j) {
      if (n) {
        var H = L.deletions;
        H === null ? (L.deletions = [j], L.flags |= 16) : H.push(j);
      }
    }
    function l(L, j) {
      if (!n) return null;
      for (; j !== null; )
        a(L, j), j = j.sibling;
      return null;
    }
    function o(L) {
      for (var j = /* @__PURE__ */ new Map(); L !== null; )
        L.key === null ? j.set(L.index, L) : j.set(L.key, L), L = L.sibling;
      return j;
    }
    function s(L, j) {
      return L = Na(L, j), L.index = 0, L.sibling = null, L;
    }
    function h(L, j, H) {
      return L.index = H, n ? (H = L.alternate, H !== null ? (H = H.index, H < j ? (L.flags |= 2, j) : H) : (L.flags |= 134217730, j)) : (L.flags |= 1048576, j);
    }
    function b(L) {
      return n && L.alternate === null && (L.flags |= 134217730), L;
    }
    function O(L, j, H, Z) {
      return j === null || j.tag !== 6 ? (j = iv(H, L.mode, Z), j.return = L, j) : (j = s(j, H), j.return = L, j);
    }
    function T(L, j, H, Z) {
      var de = H.type;
      return de === J ? (L = V(
        L,
        j,
        H.props.children,
        Z,
        H.key
      ), bi(L, H), L) : j !== null && (j.elementType === de || typeof de == "object" && de !== null && de.$$typeof === ue && Dl(de) === j.type) ? (j = s(j, H.props), bi(j, H), j.return = L, j) : (j = yf(
        H.type,
        H.key,
        H.props,
        null,
        L.mode,
        Z
      ), bi(j, H), j.return = L, j);
    }
    function k(L, j, H, Z) {
      return j === null || j.tag !== 4 || j.stateNode.containerInfo !== H.containerInfo || j.stateNode.implementation !== H.implementation ? (j = lv(H, L.mode, Z), j.return = L, j) : (j = s(j, H.children || []), j.return = L, j);
    }
    function V(L, j, H, Z, de) {
      return j === null || j.tag !== 7 ? (j = Ol(
        H,
        L.mode,
        Z,
        de
      ), j.return = L, j) : (j = s(j, H), j.return = L, j);
    }
    function Q(L, j, H) {
      if (typeof j == "string" && j !== "" || typeof j == "number" || typeof j == "bigint")
        return j = iv(
          "" + j,
          L.mode,
          H
        ), j.return = L, j;
      if (typeof j == "object" && j !== null) {
        switch (j.$$typeof) {
          case X:
            return H = yf(
              j.type,
              j.key,
              j.props,
              null,
              L.mode,
              H
            ), bi(H, j), H.return = L, H;
          case F:
            return j = lv(
              j,
              L.mode,
              H
            ), j.return = L, j;
          case ue:
            return j = Dl(j), Q(L, j, H);
        }
        if (re(j) || ge(j))
          return j = Ol(
            j,
            L.mode,
            H,
            null
          ), j.return = L, j;
        if (typeof j.then == "function")
          return Q(L, Cf(j), H);
        if (j.$$typeof === ve)
          return Q(
            L,
            Of(L, j),
            H
          );
        Mf(L, j);
      }
      return null;
    }
    function I(L, j, H, Z) {
      var de = j !== null ? j.key : null;
      if (typeof H == "string" && H !== "" || typeof H == "number" || typeof H == "bigint")
        return de !== null ? null : O(L, j, "" + H, Z);
      if (typeof H == "object" && H !== null) {
        switch (H.$$typeof) {
          case X:
            return H.key === de ? T(L, j, H, Z) : null;
          case F:
            return H.key === de ? k(L, j, H, Z) : null;
          case ue:
            return H = Dl(H), I(L, j, H, Z);
        }
        if (re(H) || ge(H))
          return de !== null ? null : V(L, j, H, Z, null);
        if (typeof H.then == "function")
          return I(
            L,
            j,
            Cf(H),
            Z
          );
        if (H.$$typeof === ve)
          return I(
            L,
            j,
            Of(L, H),
            Z
          );
        Mf(L, H);
      }
      return null;
    }
    function B(L, j, H, Z, de) {
      if (typeof Z == "string" && Z !== "" || typeof Z == "number" || typeof Z == "bigint")
        return L = L.get(H) || null, O(j, L, "" + Z, de);
      if (typeof Z == "object" && Z !== null) {
        switch (Z.$$typeof) {
          case X:
            return L = L.get(
              Z.key === null ? H : Z.key
            ) || null, T(j, L, Z, de);
          case F:
            return L = L.get(
              Z.key === null ? H : Z.key
            ) || null, k(j, L, Z, de);
          case ue:
            return Z = Dl(Z), B(
              L,
              j,
              H,
              Z,
              de
            );
        }
        if (re(Z) || ge(Z))
          return L = L.get(H) || null, V(j, L, Z, de, null);
        if (typeof Z.then == "function")
          return B(
            L,
            j,
            H,
            Cf(Z),
            de
          );
        if (Z.$$typeof === ve)
          return B(
            L,
            j,
            H,
            Of(j, Z),
            de
          );
        Mf(j, Z);
      }
      return null;
    }
    function oe(L, j, H, Z) {
      for (var de = null, Ie = null, be = j, we = j = 0, Ht = null; be !== null && we < H.length; we++) {
        be.index > we ? (Ht = be, be = null) : Ht = be.sibling;
        var He = I(
          L,
          be,
          H[we],
          Z
        );
        if (He === null) {
          be === null && (be = Ht);
          break;
        }
        n && be && He.alternate === null && a(L, be), j = h(He, j, we), Ie === null ? de = He : Ie.sibling = He, Ie = He, be = Ht;
      }
      if (we === H.length)
        return l(L, be), ze && Da(L, we), de;
      if (be === null) {
        for (; we < H.length; we++)
          be = Q(L, H[we], Z), be !== null && (j = h(
            be,
            j,
            we
          ), Ie === null ? de = be : Ie.sibling = be, Ie = be);
        return ze && Da(L, we), de;
      }
      for (be = o(be); we < H.length; we++)
        Ht = B(
          be,
          L,
          we,
          H[we],
          Z
        ), Ht !== null && (n && (He = Ht.alternate, He !== null && be.delete(He.key === null ? we : He.key)), j = h(
          Ht,
          j,
          we
        ), Ie === null ? de = Ht : Ie.sibling = Ht, Ie = Ht);
      return n && be.forEach(function(Li) {
        return a(L, Li);
      }), ze && Da(L, we), de;
    }
    function me(L, j, H, Z) {
      if (H == null) throw Error(i(151));
      for (var de = null, Ie = null, be = j, we = j = 0, Ht = null, He = H.next(); be !== null && !He.done; we++, He = H.next()) {
        be.index > we ? (Ht = be, be = null) : Ht = be.sibling;
        var Li = I(L, be, He.value, Z);
        if (Li === null) {
          be === null && (be = Ht);
          break;
        }
        n && be && Li.alternate === null && a(L, be), j = h(Li, j, we), Ie === null ? de = Li : Ie.sibling = Li, Ie = Li, be = Ht;
      }
      if (He.done)
        return l(L, be), ze && Da(L, we), de;
      if (be === null) {
        for (; !He.done; we++, He = H.next())
          He = Q(L, He.value, Z), He !== null && (j = h(He, j, we), Ie === null ? de = He : Ie.sibling = He, Ie = He);
        return ze && Da(L, we), de;
      }
      for (be = o(be); !He.done; we++, He = H.next())
        He = B(be, L, we, He.value, Z), He !== null && (n && (Ht = He.alternate, Ht !== null && be.delete(
          Ht.key === null ? we : Ht.key
        )), j = h(He, j, we), Ie === null ? de = He : Ie.sibling = He, Ie = He);
      return n && be.forEach(function(ij) {
        return a(L, ij);
      }), ze && Da(L, we), de;
    }
    function Me(L, j, H, Z) {
      if (typeof H == "object" && H !== null && H.type === J && H.key === null && H.props.ref === void 0 && (H = H.props.children), typeof H == "object" && H !== null) {
        switch (H.$$typeof) {
          case X:
            e: {
              for (var de = H.key; j !== null; ) {
                if (j.key === de) {
                  if (de = H.type, de === J) {
                    if (j.tag === 7) {
                      l(
                        L,
                        j.sibling
                      ), Z = s(
                        j,
                        H.props.children
                      ), bi(Z, H), Z.return = L, L = Z;
                      break e;
                    }
                  } else if (j.elementType === de || typeof de == "object" && de !== null && de.$$typeof === ue && Dl(de) === j.type) {
                    l(
                      L,
                      j.sibling
                    ), Z = s(j, H.props), bi(Z, H), Z.return = L, L = Z;
                    break e;
                  }
                  l(L, j);
                  break;
                } else a(L, j);
                j = j.sibling;
              }
              H.type === J ? (Z = Ol(
                H.props.children,
                L.mode,
                Z,
                H.key
              ), bi(Z, H), Z.return = L, L = Z) : (Z = yf(
                H.type,
                H.key,
                H.props,
                null,
                L.mode,
                Z
              ), bi(Z, H), Z.return = L, L = Z);
            }
            return b(L);
          case F:
            e: {
              for (de = H.key; j !== null; ) {
                if (j.key === de)
                  if (j.tag === 4 && j.stateNode.containerInfo === H.containerInfo && j.stateNode.implementation === H.implementation) {
                    l(
                      L,
                      j.sibling
                    ), Z = s(j, H.children || []), Z.return = L, L = Z;
                    break e;
                  } else {
                    l(L, j);
                    break;
                  }
                else a(L, j);
                j = j.sibling;
              }
              Z = lv(H, L.mode, Z), Z.return = L, L = Z;
            }
            return b(L);
          case ue:
            return H = Dl(H), Me(
              L,
              j,
              H,
              Z
            );
        }
        if (re(H))
          return oe(
            L,
            j,
            H,
            Z
          );
        if (ge(H)) {
          if (de = ge(H), typeof de != "function") throw Error(i(150));
          return H = de.call(H), me(
            L,
            j,
            H,
            Z
          );
        }
        if (typeof H.then == "function")
          return Me(
            L,
            j,
            Cf(H),
            Z
          );
        if (H.$$typeof === ve)
          return Me(
            L,
            j,
            Of(L, H),
            Z
          );
        Mf(L, H);
      }
      return typeof H == "string" && H !== "" || typeof H == "number" || typeof H == "bigint" ? (H = "" + H, j !== null && j.tag === 6 ? (l(L, j.sibling), Z = s(j, H), Z.return = L, L = Z) : (l(L, j), Z = iv(H, L.mode, Z), Z.return = L, L = Z), b(L)) : l(L, j);
    }
    return function(L, j, H, Z) {
      try {
        Ec = 0;
        var de = Me(
          L,
          j,
          H,
          Z
        );
        return Yu = null, de;
      } catch (be) {
        if (be === Gu || be === Af) throw be;
        var Ie = Un(29, be, null, L.mode);
        return Ie.lanes = Z, Ie.return = L, Ie;
      }
    };
  }
  var zl = jb(!0), zb = jb(!1), _i = !1;
  function pv(n) {
    n.updateQueue = {
      baseState: n.memoizedState,
      firstBaseUpdate: null,
      lastBaseUpdate: null,
      shared: { pending: null, lanes: 0, hiddenCallbacks: null },
      callbacks: null
    };
  }
  function gv(n, a) {
    n = n.updateQueue, a.updateQueue === n && (a.updateQueue = {
      baseState: n.baseState,
      firstBaseUpdate: n.firstBaseUpdate,
      lastBaseUpdate: n.lastBaseUpdate,
      shared: n.shared,
      callbacks: null
    });
  }
  function xi(n) {
    return { lane: n, tag: 0, payload: null, callback: null, next: null };
  }
  function Si(n, a, l) {
    var o = n.updateQueue;
    if (o === null) return null;
    if (o = o.shared, (Ye & 2) !== 0) {
      var s = o.pending;
      return s === null ? a.next = a : (a.next = s.next, s.next = a), o.pending = a, a = gf(n), pb(n, null, l), a;
    }
    return pf(n, o, a, l), gf(n);
  }
  function Ac(n, a, l) {
    if (a = a.updateQueue, a !== null && (a = a.shared, (l & 4194048) !== 0)) {
      var o = a.lanes;
      o &= n.pendingLanes, l |= o, a.lanes = l, Au(n, l);
    }
  }
  function yv(n, a) {
    var l = n.updateQueue, o = n.alternate;
    if (o !== null && (o = o.updateQueue, l === o)) {
      var s = null, h = null;
      if (l = l.firstBaseUpdate, l !== null) {
        do {
          var b = {
            lane: l.lane,
            tag: l.tag,
            payload: l.payload,
            callback: null,
            next: null
          };
          h === null ? s = h = b : h = h.next = b, l = l.next;
        } while (l !== null);
        h === null ? s = h = a : h = h.next = a;
      } else s = h = a;
      l = {
        baseState: o.baseState,
        firstBaseUpdate: s,
        lastBaseUpdate: h,
        shared: o.shared,
        callbacks: o.callbacks
      }, n.updateQueue = l;
      return;
    }
    n = l.lastBaseUpdate, n === null ? l.firstBaseUpdate = a : n.next = a, l.lastBaseUpdate = a;
  }
  var bv = !1;
  function Tc() {
    if (bv) {
      var n = qu;
      if (n !== null) throw n;
    }
  }
  function Cc(n, a, l, o) {
    bv = !1;
    var s = n.updateQueue;
    _i = !1;
    var h = s.firstBaseUpdate, b = s.lastBaseUpdate, O = s.shared.pending;
    if (O !== null) {
      s.shared.pending = null;
      var T = O, k = T.next;
      T.next = null, b === null ? h = k : b.next = k, b = T;
      var V = n.alternate;
      V !== null && (V = V.updateQueue, O = V.lastBaseUpdate, O !== b && (O === null ? V.firstBaseUpdate = k : O.next = k, V.lastBaseUpdate = T));
    }
    if (h !== null) {
      var Q = s.baseState;
      b = 0, V = k = T = null, O = h;
      do {
        var I = O.lane & -536870913, B = I !== O.lane;
        if (B ? (Ue & I) === I : (o & I) === I) {
          I !== 0 && I === Ml && (bv = !0), V !== null && (V = V.next = {
            lane: 0,
            tag: O.tag,
            payload: O.payload,
            callback: null,
            next: null
          });
          e: {
            var oe = n, me = O;
            I = a;
            var Me = l;
            switch (me.tag) {
              case 1:
                if (oe = me.payload, typeof oe == "function") {
                  Q = oe.call(Me, Q, I);
                  break e;
                }
                Q = oe;
                break e;
              case 3:
                oe.flags = oe.flags & -65537 | 128;
              case 0:
                if (oe = me.payload, I = typeof oe == "function" ? oe.call(Me, Q, I) : oe, I == null) break e;
                Q = P({}, Q, I);
                break e;
              case 2:
                _i = !0;
            }
          }
          I = O.callback, I !== null && (n.flags |= 64, B && (n.flags |= 8192), B = s.callbacks, B === null ? s.callbacks = [I] : B.push(I));
        } else
          B = {
            lane: I,
            tag: O.tag,
            payload: O.payload,
            callback: O.callback,
            next: null
          }, V === null ? (k = V = B, T = Q) : V = V.next = B, b |= I;
        if (O = O.next, O === null) {
          if (O = s.shared.pending, O === null)
            break;
          B = O, O = B.next, B.next = null, s.lastBaseUpdate = B, s.shared.pending = null;
        }
      } while (!0);
      V === null && (T = Q), s.baseState = T, s.firstBaseUpdate = k, s.lastBaseUpdate = V, h === null && (s.shared.lanes = 0), Mi |= b, n.lanes = b, n.memoizedState = Q;
    }
  }
  function Rb(n, a) {
    if (typeof n != "function")
      throw Error(i(191, n));
    n.call(a);
  }
  function Pb(n, a) {
    var l = n.callbacks;
    if (l !== null)
      for (n.callbacks = null, n = 0; n < l.length; n++)
        Rb(l[n], a);
  }
  var wi = Ke(null), Nf = Ke(0);
  function Ub(n, a) {
    n = La, qe(Nf, n), qe(wi, a), La = n | a.baseLanes;
  }
  function _v() {
    qe(Nf, La), qe(wi, wi.current);
  }
  function xv() {
    La = Nf.current, et(wi), et(Nf);
  }
  var cn = Ke(null), _n = null;
  function Oi(n) {
    var a = n.alternate;
    qe(sn, sn.current & 1), qe(cn, n), _n === null && (a === null || wi.current !== null || a.memoizedState !== null) && (_n = n);
  }
  function Sv(n) {
    qe(sn, sn.current), qe(cn, n), _n === null && (_n = n);
  }
  function Ib(n) {
    n.tag === 22 ? (qe(sn, sn.current), qe(cn, n), _n === null && (_n = n)) : Ei();
  }
  function Ei() {
    qe(sn, sn.current), qe(cn, cn.current);
  }
  function Zn(n) {
    et(cn), _n === n && (_n = null), et(sn);
  }
  var sn = Ke(0);
  function Mc(n, a) {
    qe(cn, cn.current), qe(sn, a);
  }
  function wv(n) {
    et(sn), et(cn), _n === n && (_n = null);
  }
  function Df(n) {
    for (var a = n; a !== null; ) {
      if (a.tag === 13) {
        var l = a.memoizedState;
        if (l !== null && (l = l.dehydrated, l === null || Ym(l) || Vm(l)))
          return a;
      } else if (a.tag === 19 && a.memoizedProps.revealOrder !== "independent") {
        if ((a.flags & 128) !== 0) return a;
      } else if (a.child !== null) {
        a.child.return = a, a = a.child;
        continue;
      }
      if (a === n) break;
      for (; a.sibling === null; ) {
        if (a.return === null || a.return === n) return null;
        a = a.return;
      }
      a.sibling.return = a.return, a = a.sibling;
    }
    return null;
  }
  var Ra = 0, Ce = null, nt = null, Lt = null, jf = !1, Vu = !1, Rl = !1, zf = 0, Nc = 0, Ku = null, A4 = 0;
  function At() {
    throw Error(i(321));
  }
  function Ov(n, a) {
    if (a === null) return !1;
    for (var l = 0; l < a.length && l < n.length; l++)
      if (!Xn(n[l], a[l])) return !1;
    return !0;
  }
  function Ev(n, a, l, o, s, h) {
    return Ra = h, Ce = a, a.memoizedState = null, a.updateQueue = null, a.lanes = 0, le.H = n === null || n.memoizedState === null ? _2 : x2, Rl = !1, h = l(o, s), Rl = !1, Vu && (h = kb(
      a,
      l,
      o,
      s
    )), Lb(n), h;
  }
  function Lb(n) {
    le.H = Hf;
    var a = nt !== null && nt.next !== null;
    if (Ra = 0, Lt = nt = Ce = null, jf = !1, Nc = 0, Ku = null, a) throw Error(i(300));
    n === null || kt || (n = n.dependencies, n !== null && wf(n) && (kt = !0));
  }
  function kb(n, a, l, o) {
    Ce = n;
    var s = 0;
    do {
      if (Vu && (Ku = null), Nc = 0, Vu = !1, 25 <= s) throw Error(i(301));
      if (s += 1, Lt = nt = null, n.updateQueue != null) {
        var h = n.updateQueue;
        h.lastEffect = null, h.events = null, h.stores = null, h.memoCache != null && (h.memoCache.index = 0);
      }
      le.H = R4, h = a(l, o);
    } while (Vu);
    return h;
  }
  function T4() {
    var n = le.H, a = n.useState()[0];
    return a = typeof a.then == "function" ? Dc(a) : a, n = n.useState()[0], (nt !== null ? nt.memoizedState : null) !== n && (Ce.flags |= 1024), a;
  }
  function Av() {
    var n = zf !== 0;
    return zf = 0, n;
  }
  function Tv(n, a, l) {
    a.updateQueue = n.updateQueue, a.flags &= -2053, n.lanes &= ~l;
  }
  function Cv(n) {
    if (jf) {
      for (n = n.memoizedState; n !== null; ) {
        var a = n.queue;
        a !== null && (a.pending = null), n = n.next;
      }
      jf = !1;
    }
    Ra = 0, Lt = nt = Ce = null, Vu = !1, Nc = zf = 0, Ku = null;
  }
  function Cn() {
    var n = {
      memoizedState: null,
      baseState: null,
      baseQueue: null,
      queue: null,
      next: null
    };
    return Lt === null ? Ce.memoizedState = Lt = n : Lt = Lt.next = n, Lt;
  }
  function jt() {
    if (nt === null) {
      var n = Ce.alternate;
      n = n !== null ? n.memoizedState : null;
    } else n = nt.next;
    var a = Lt === null ? Ce.memoizedState : Lt.next;
    if (a !== null)
      Lt = a, nt = n;
    else {
      if (n === null)
        throw Ce.alternate === null ? Error(i(467)) : Error(i(310));
      nt = n, n = {
        memoizedState: nt.memoizedState,
        baseState: nt.baseState,
        baseQueue: nt.baseQueue,
        queue: nt.queue,
        next: null
      }, Lt === null ? Ce.memoizedState = Lt = n : Lt = Lt.next = n;
    }
    return Lt;
  }
  function Rf() {
    return { lastEffect: null, events: null, stores: null, memoCache: null };
  }
  function Dc(n) {
    var a = Nc;
    return Nc += 1, Ku === null && (Ku = []), n = Mb(Ku, n, a), a = Ce, (Lt === null ? a.memoizedState : Lt.next) === null && (a = a.alternate, le.H = a === null || a.memoizedState === null ? _2 : x2), n;
  }
  function Pf(n) {
    if (n !== null && typeof n == "object") {
      if (typeof n.then == "function") return Dc(n);
      if (n.$$typeof === te) return;
      if (n.$$typeof === ve) return on(n);
    }
    throw Error(i(438, String(n)));
  }
  function Mv(n) {
    var a = null, l = Ce.updateQueue;
    if (l !== null && (a = l.memoCache), a == null) {
      var o = Ce.alternate;
      o !== null && (o = o.updateQueue, o !== null && (o = o.memoCache, o != null && (a = {
        data: o.data.map(function(s) {
          return s.slice();
        }),
        index: 0
      })));
    }
    if (a == null && (a = { data: [], index: 0 }), l === null && (l = Rf(), Ce.updateQueue = l), l.memoCache = a, l = a.data[a.index], l === void 0)
      for (l = a.data[a.index] = Array(n), o = 0; o < n; o++)
        l[o] = ht;
    return a.index++, l;
  }
  function Pa(n, a) {
    return typeof a == "function" ? a(n) : a;
  }
  function Uf(n) {
    var a = jt();
    return Nv(a, nt, n);
  }
  function Nv(n, a, l) {
    var o = n.queue;
    if (o === null) throw Error(i(311));
    o.lastRenderedReducer = l;
    var s = n.baseQueue, h = o.pending;
    if (h !== null) {
      if (s !== null) {
        var b = s.next;
        s.next = h.next, h.next = b;
      }
      a.baseQueue = s = h, o.pending = null;
    }
    if (h = n.baseState, s === null) n.memoizedState = h;
    else {
      a = s.next;
      var O = b = null, T = null, k = a, V = !1;
      do {
        var Q = k.lane & -536870913;
        if (Q !== k.lane ? (Ue & Q) === Q : (Ra & Q) === Q) {
          var I = k.revertLane;
          if (I === 0)
            T !== null && (T = T.next = {
              lane: 0,
              revertLane: 0,
              gesture: null,
              action: k.action,
              hasEagerState: k.hasEagerState,
              eagerState: k.eagerState,
              next: null
            }), Q === Ml && (V = !0);
          else if ((Ra & I) === I) {
            k = k.next, I === Ml && (V = !0);
            continue;
          } else
            Q = {
              lane: 0,
              revertLane: k.revertLane,
              gesture: null,
              action: k.action,
              hasEagerState: k.hasEagerState,
              eagerState: k.eagerState,
              next: null
            }, T === null ? (O = T = Q, b = h) : T = T.next = Q, Ce.lanes |= I, Mi |= I;
          Q = k.action, Rl && l(h, Q), h = k.hasEagerState ? k.eagerState : l(h, Q);
        } else
          I = {
            lane: Q,
            revertLane: k.revertLane,
            gesture: k.gesture,
            action: k.action,
            hasEagerState: k.hasEagerState,
            eagerState: k.eagerState,
            next: null
          }, T === null ? (O = T = I, b = h) : T = T.next = I, Ce.lanes |= Q, Mi |= Q;
        k = k.next;
      } while (k !== null && k !== a);
      if (T === null ? b = h : T.next = O, !Xn(h, n.memoizedState) && (kt = !0, V && (l = qu, l !== null)))
        throw l;
      n.memoizedState = h, n.baseState = b, n.baseQueue = T, o.lastRenderedState = h;
    }
    return s === null && (o.lanes = 0), [n.memoizedState, o.dispatch];
  }
  function Dv(n) {
    var a = jt(), l = a.queue;
    if (l === null) throw Error(i(311));
    l.lastRenderedReducer = n;
    var o = l.dispatch, s = l.pending, h = a.memoizedState;
    if (s !== null) {
      l.pending = null;
      var b = s = s.next;
      do
        h = n(h, b.action), b = b.next;
      while (b !== s);
      Xn(h, a.memoizedState) || (kt = !0), a.memoizedState = h, a.baseQueue === null && (a.baseState = h), l.lastRenderedState = h;
    }
    return [h, o];
  }
  function Hb(n, a, l) {
    var o = Ce, s = jt(), h = ze;
    if (h) {
      if (l === void 0) throw Error(i(407));
      l = l();
    } else l = a();
    var b = !Xn(
      (nt || s).memoizedState,
      l
    );
    if (b && (s.memoizedState = l, kt = !0), s = s.queue, Rv(qb.bind(null, o, s, n), [
      n
    ]), n = s.getSnapshot !== a || b || Lt !== null && (Lt.memoizedState.tag & 1) !== 0, Xu(
      n ? 9 : 8,
      { destroy: void 0 },
      $b.bind(null, o, s, l, a),
      null
    ), n) {
      if (o.flags |= 2048, ut === null) throw Error(i(349));
      h || (Ra & 127) !== 0 || Bb(o, a, l);
    }
    return l;
  }
  function Bb(n, a, l) {
    n.flags |= 16384, n = { getSnapshot: a, value: l }, a = Ce.updateQueue, a === null ? (a = Rf(), Ce.updateQueue = a, a.stores = [n]) : (l = a.stores, l === null ? a.stores = [n] : l.push(n));
  }
  function $b(n, a, l, o) {
    a.value = l, a.getSnapshot = o, Gb(a) && Yb(n);
  }
  function qb(n, a, l) {
    return l(function() {
      Gb(a) && Yb(n);
    });
  }
  function Gb(n) {
    var a = n.getSnapshot;
    n = n.value;
    try {
      var l = a();
      return !Xn(n, l);
    } catch {
      return !0;
    }
  }
  function Yb(n) {
    var a = wl(n, 2);
    a !== null && Hn(a, n, 2);
  }
  function jv(n) {
    var a = Cn();
    if (typeof n == "function") {
      var l = n;
      if (n = l(), Rl) {
        Rt(!0);
        try {
          l();
        } finally {
          Rt(!1);
        }
      }
    }
    return a.memoizedState = a.baseState = n, a.queue = {
      pending: null,
      lanes: 0,
      dispatch: null,
      lastRenderedReducer: Pa,
      lastRenderedState: n
    }, a;
  }
  function Vb(n, a, l, o) {
    return n.baseState = l, Nv(
      n,
      nt,
      typeof o == "function" ? o : Pa
    );
  }
  function C4(n, a, l, o, s) {
    if (kf(n)) throw Error(i(485));
    if (n = a.action, n !== null) {
      var h = {
        payload: s,
        action: n,
        next: null,
        isTransition: !0,
        status: "pending",
        value: null,
        reason: null,
        listeners: [],
        then: function(b) {
          h.listeners.push(b);
        }
      };
      le.T !== null ? l(!0) : h.isTransition = !1, o(h), l = a.pending, l === null ? (h.next = a.pending = h, Kb(a, h)) : (h.next = l.next, a.pending = l.next = h);
    }
  }
  function Kb(n, a) {
    var l = a.action, o = a.payload, s = n.state;
    if (a.isTransition) {
      var h = le.T, b = {};
      b.types = h !== null ? h.types : null, le.T = b;
      try {
        var O = l(s, o), T = le.S;
        T !== null && T(b, O), Xb(n, a, O);
      } catch (k) {
        zv(n, a, k);
      } finally {
        h !== null && b.types !== null && (h.types = b.types), le.T = h;
      }
    } else
      try {
        h = l(s, o), Xb(n, a, h);
      } catch (k) {
        zv(n, a, k);
      }
  }
  function Xb(n, a, l) {
    l !== null && typeof l == "object" && typeof l.then == "function" ? l.then(
      function(o) {
        Zb(n, a, o);
      },
      function(o) {
        return zv(n, a, o);
      }
    ) : Zb(n, a, l);
  }
  function Zb(n, a, l) {
    a.status = "fulfilled", a.value = l, Qb(a), n.state = l, a = n.pending, a !== null && (l = a.next, l === a ? n.pending = null : (l = l.next, a.next = l, Kb(n, l)));
  }
  function zv(n, a, l) {
    var o = n.pending;
    if (n.pending = null, o !== null) {
      o = o.next;
      do
        a.status = "rejected", a.reason = l, Qb(a), a = a.next;
      while (a !== o);
    }
    n.action = null;
  }
  function Qb(n) {
    n = n.listeners;
    for (var a = 0; a < n.length; a++) (0, n[a])();
  }
  function Fb(n, a) {
    return a;
  }
  function Jb(n, a) {
    if (ze) {
      var l = ut.formState;
      if (l !== null) {
        e: {
          var o = Ce;
          if (ze) {
            if (ct) {
              t: {
                for (var s = ct, h = br; s.nodeType !== 8; ) {
                  if (!h) {
                    s = null;
                    break t;
                  }
                  if (s = xr(
                    s.nextSibling
                  ), s === null) {
                    s = null;
                    break t;
                  }
                }
                h = s.data, s = h === "F!" || h === "F" ? s : null;
              }
              if (s) {
                ct = xr(
                  s.nextSibling
                ), o = s.data === "F!";
                break e;
              }
            }
            gi(o);
          }
          o = !1;
        }
        o && (a = l[0]);
      }
    }
    return l = Cn(), l.memoizedState = l.baseState = a, o = {
      pending: null,
      lanes: 0,
      dispatch: null,
      lastRenderedReducer: Fb,
      lastRenderedState: a
    }, l.queue = o, l = g2.bind(
      null,
      Ce,
      o
    ), o.dispatch = l, o = jv(!1), h = kv.bind(
      null,
      Ce,
      !1,
      o.queue
    ), o = Cn(), s = {
      state: a,
      dispatch: null,
      action: n,
      pending: null
    }, o.queue = s, l = C4.bind(
      null,
      Ce,
      s,
      h,
      l
    ), s.dispatch = l, o.memoizedState = n, [a, l, !1];
  }
  function Wb(n) {
    var a = jt();
    return e2(a, nt, n);
  }
  function e2(n, a, l) {
    if (a = Nv(
      n,
      a,
      Fb
    )[0], n = Uf(Pa)[0], typeof a == "object" && a !== null && typeof a.then == "function")
      try {
        var o = Dc(a);
      } catch (b) {
        throw b === Gu ? Af : b;
      }
    else o = a;
    a = jt();
    var s = a.queue, h = s.dispatch;
    return l !== a.memoizedState && (Ce.flags |= 2048, Xu(
      9,
      { destroy: void 0 },
      M4.bind(null, s, l),
      null
    )), [o, h, n];
  }
  function M4(n, a) {
    n.action = a;
  }
  function t2(n) {
    var a = jt(), l = nt;
    if (l !== null)
      return e2(a, l, n);
    jt(), a = a.memoizedState, l = jt();
    var o = l.queue.dispatch;
    return l.memoizedState = n, [a, o, !1];
  }
  function Xu(n, a, l, o) {
    return n = { tag: n, create: l, deps: o, inst: a, next: null }, a = Ce.updateQueue, a === null && (a = Rf(), Ce.updateQueue = a), l = a.lastEffect, l === null ? a.lastEffect = n.next = n : (o = l.next, l.next = n, n.next = o, a.lastEffect = n), n;
  }
  function n2() {
    return jt().memoizedState;
  }
  function If(n, a, l, o) {
    var s = Cn();
    Ce.flags |= n, s.memoizedState = Xu(
      1 | a,
      { destroy: void 0 },
      l,
      o === void 0 ? null : o
    );
  }
  function Lf(n, a, l, o) {
    var s = jt();
    o = o === void 0 ? null : o;
    var h = s.memoizedState.inst;
    nt !== null && o !== null && Ov(o, nt.memoizedState.deps) ? s.memoizedState = Xu(a, h, l, o) : (Ce.flags |= n, s.memoizedState = Xu(
      1 | a,
      h,
      l,
      o
    ));
  }
  function r2(n, a) {
    If(8390656, 8, n, a);
  }
  function Rv(n, a) {
    Lf(2048, 8, n, a);
  }
  function N4(n) {
    Ce.flags |= 4;
    var a = Ce.updateQueue;
    if (a === null)
      a = Rf(), Ce.updateQueue = a, a.events = [n];
    else {
      var l = a.events;
      l === null ? a.events = [n] : l.push(n);
    }
  }
  function a2(n) {
    var a = jt().memoizedState;
    return N4({ ref: a, nextImpl: n }), function() {
      if ((Ye & 2) !== 0) throw Error(i(440));
      return a.impl.apply(void 0, arguments);
    };
  }
  function i2(n, a) {
    return Lf(4, 2, n, a);
  }
  function l2(n, a) {
    return Lf(4, 4, n, a);
  }
  function u2(n, a) {
    if (typeof a == "function") {
      n = n();
      var l = a(n);
      return function() {
        typeof l == "function" ? l() : a(null);
      };
    }
    if (a != null)
      return n = n(), a.current = n, function() {
        a.current = null;
      };
  }
  function o2(n, a, l) {
    l = l != null ? l.concat([n]) : null, Lf(4, 4, u2.bind(null, a, n), l);
  }
  function Pv() {
  }
  function c2(n, a) {
    var l = jt();
    a = a === void 0 ? null : a;
    var o = l.memoizedState;
    return a !== null && Ov(a, o[1]) ? o[0] : (l.memoizedState = [n, a], n);
  }
  function s2(n, a) {
    var l = jt();
    a = a === void 0 ? null : a;
    var o = l.memoizedState;
    if (a !== null && Ov(a, o[1]))
      return o[0];
    if (o = n(), Rl) {
      Rt(!0);
      try {
        n();
      } finally {
        Rt(!1);
      }
    }
    return l.memoizedState = [o, a], o;
  }
  function Uv(n, a, l) {
    return l === void 0 || (Ra & 1073741824) !== 0 && (Ue & 261930) === 0 ? n.memoizedState = a : (n.memoizedState = l, n = __(), Ce.lanes |= n, Mi |= n, l);
  }
  function f2(n, a, l, o) {
    return Xn(l, a) ? l : wi.current !== null ? (n = Uv(n, l, o), Xn(n, a) || (kt = !0), n) : (Ra & 106) === 0 || (Ra & 1073741824) !== 0 && (Ue & 261930) === 0 ? (kt = !0, n.memoizedState = l) : (n = __(), Ce.lanes |= n, Mi |= n, a);
  }
  function d2(n, a, l, o, s) {
    var h = K.p;
    K.p = h !== 0 && 8 > h ? h : 8;
    var b = le.T, O = {};
    O.types = b !== null ? b.types : null, le.T = O, kv(n, !1, a, l);
    try {
      var T = s(), k = le.S;
      if (k !== null && k(O, T), T !== null && typeof T == "object" && typeof T.then == "function") {
        var V = E4(
          T,
          o
        );
        jc(
          n,
          a,
          V,
          Wn(n)
        );
      } else
        jc(
          n,
          a,
          o,
          Wn(n)
        );
    } catch (Q) {
      jc(
        n,
        a,
        { then: function() {
        }, status: "rejected", reason: Q },
        Wn()
      );
    } finally {
      K.p = h, b !== null && O.types !== null && (b.types = O.types), le.T = b;
    }
  }
  function D4() {
  }
  function Iv(n, a, l, o) {
    if (n.tag !== 5) throw Error(i(476));
    var s = h2(n).queue;
    d2(
      n,
      s,
      a,
      Qe,
      l === null ? D4 : function() {
        return v2(n), l(o);
      }
    );
  }
  function h2(n) {
    var a = n.memoizedState;
    if (a !== null) return a;
    a = {
      memoizedState: Qe,
      baseState: Qe,
      baseQueue: null,
      queue: {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: Pa,
        lastRenderedState: Qe
      },
      next: null
    };
    var l = {};
    return a.next = {
      memoizedState: l,
      baseState: l,
      baseQueue: null,
      queue: {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: Pa,
        lastRenderedState: l
      },
      next: null
    }, n.memoizedState = a, n = n.alternate, n !== null && (n.memoizedState = a), a;
  }
  function v2(n) {
    var a = h2(n);
    a.next === null && (a = n.alternate.memoizedState), jc(
      n,
      a.next.queue,
      {},
      Wn()
    );
  }
  function Lv() {
    return on(vo);
  }
  function m2() {
    return jt().memoizedState;
  }
  function p2() {
    return jt().memoizedState;
  }
  function j4(n) {
    for (var a = n.return; a !== null; ) {
      switch (a.tag) {
        case 24:
        case 3:
          var l = Wn();
          n = xi(l);
          var o = Si(a, n, l);
          o !== null && (Hn(o, a, l), Ac(o, a, l)), a = { cache: dv() }, n.payload = a;
          return;
      }
      a = a.return;
    }
  }
  function z4(n, a, l) {
    var o = Wn();
    l = {
      lane: o,
      revertLane: 0,
      gesture: null,
      action: l,
      hasEagerState: !1,
      eagerState: null,
      next: null
    }, kf(n) ? y2(a, l) : (l = rv(n, a, l, o), l !== null && (Hn(l, n, o), b2(l, a, o)));
  }
  function g2(n, a, l) {
    var o = Wn();
    jc(n, a, l, o);
  }
  function jc(n, a, l, o) {
    var s = {
      lane: o,
      revertLane: 0,
      gesture: null,
      action: l,
      hasEagerState: !1,
      eagerState: null,
      next: null
    };
    if (kf(n)) y2(a, s);
    else {
      var h = n.alternate;
      if (n.lanes === 0 && (h === null || h.lanes === 0) && (h = a.lastRenderedReducer, h !== null))
        try {
          var b = a.lastRenderedState, O = h(b, l);
          if (s.hasEagerState = !0, s.eagerState = O, Xn(O, b))
            return pf(n, a, s, 0), ut === null && mf(), !1;
        } catch {
        }
      if (l = rv(n, a, s, o), l !== null)
        return Hn(l, n, o), b2(l, a, o), !0;
    }
    return !1;
  }
  function kv(n, a, l, o) {
    if (o = {
      lane: 2,
      revertLane: Mm(),
      gesture: null,
      action: o,
      hasEagerState: !1,
      eagerState: null,
      next: null
    }, kf(n)) {
      if (a) throw Error(i(479));
    } else
      a = rv(
        n,
        l,
        o,
        2
      ), a !== null && Hn(a, n, 2);
  }
  function kf(n) {
    var a = n.alternate;
    return n === Ce || a !== null && a === Ce;
  }
  function y2(n, a) {
    Vu = jf = !0;
    var l = n.pending;
    l === null ? a.next = a : (a.next = l.next, l.next = a), n.pending = a;
  }
  function b2(n, a, l) {
    if ((l & 4194048) !== 0) {
      var o = a.lanes;
      o &= n.pendingLanes, l |= o, a.lanes = l, Au(n, l);
    }
  }
  var Hf = {
    readContext: on,
    use: Pf,
    useCallback: At,
    useContext: At,
    useEffect: At,
    useImperativeHandle: At,
    useLayoutEffect: At,
    useInsertionEffect: At,
    useMemo: At,
    useReducer: At,
    useRef: At,
    useState: At,
    useDebugValue: At,
    useDeferredValue: At,
    useTransition: At,
    useSyncExternalStore: At,
    useId: At,
    useHostTransitionStatus: At,
    useFormState: At,
    useActionState: At,
    useOptimistic: At,
    useMemoCache: At,
    useCacheRefresh: At,
    useEffectEvent: At
  }, _2 = {
    readContext: on,
    use: Pf,
    useCallback: function(n, a) {
      return Cn().memoizedState = [
        n,
        a === void 0 ? null : a
      ], n;
    },
    useContext: on,
    useEffect: r2,
    useImperativeHandle: function(n, a, l) {
      l = l != null ? l.concat([n]) : null, If(
        4194308,
        4,
        u2.bind(null, a, n),
        l
      );
    },
    useLayoutEffect: function(n, a) {
      return If(4194308, 4, n, a);
    },
    useInsertionEffect: function(n, a) {
      If(4, 2, n, a);
    },
    useMemo: function(n, a) {
      var l = Cn();
      a = a === void 0 ? null : a;
      var o = n();
      if (Rl) {
        Rt(!0);
        try {
          n();
        } finally {
          Rt(!1);
        }
      }
      return l.memoizedState = [o, a], o;
    },
    useReducer: function(n, a, l) {
      var o = Cn();
      if (l !== void 0) {
        var s = l(a);
        if (Rl) {
          Rt(!0);
          try {
            l(a);
          } finally {
            Rt(!1);
          }
        }
      } else s = a;
      return o.memoizedState = o.baseState = s, n = {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: n,
        lastRenderedState: s
      }, o.queue = n, n = n.dispatch = z4.bind(
        null,
        Ce,
        n
      ), [o.memoizedState, n];
    },
    useRef: function(n) {
      var a = Cn();
      return n = { current: n }, a.memoizedState = n;
    },
    useState: function(n) {
      n = jv(n);
      var a = n.queue, l = g2.bind(null, Ce, a);
      return a.dispatch = l, [n.memoizedState, l];
    },
    useDebugValue: Pv,
    useDeferredValue: function(n, a) {
      var l = Cn();
      return Uv(l, n, a);
    },
    useTransition: function() {
      var n = jv(!1);
      return n = d2.bind(
        null,
        Ce,
        n.queue,
        !0,
        !1
      ), Cn().memoizedState = n, [!1, n];
    },
    useSyncExternalStore: function(n, a, l) {
      var o = Ce, s = Cn();
      if (ze) {
        if (l === void 0)
          throw Error(i(407));
        l = l();
      } else {
        if (l = a(), ut === null)
          throw Error(i(349));
        (Ue & 127) !== 0 || Bb(o, a, l);
      }
      s.memoizedState = l;
      var h = { value: l, getSnapshot: a };
      return s.queue = h, r2(qb.bind(null, o, h, n), [
        n
      ]), o.flags |= 2048, Xu(
        9,
        { destroy: void 0 },
        $b.bind(
          null,
          o,
          h,
          l,
          a
        ),
        null
      ), l;
    },
    useId: function() {
      var n = Cn(), a = ut.identifierPrefix;
      if (ze) {
        var l = ta, o = ea;
        l = (o & ~(1 << 32 - Xt(o) - 1)).toString(32) + l, a = "_" + a + "R_" + l, l = zf++, 0 < l && (a += "H" + l.toString(32)), a += "_";
      } else
        l = A4++, a = "_" + a + "r_" + l.toString(32) + "_";
      return n.memoizedState = a;
    },
    useHostTransitionStatus: Lv,
    useFormState: Jb,
    useActionState: Jb,
    useOptimistic: function(n) {
      var a = Cn();
      a.memoizedState = a.baseState = n;
      var l = {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: null,
        lastRenderedState: null
      };
      return a.queue = l, a = kv.bind(
        null,
        Ce,
        !0,
        l
      ), l.dispatch = a, [n, a];
    },
    useMemoCache: Mv,
    useCacheRefresh: function() {
      return Cn().memoizedState = j4.bind(
        null,
        Ce
      );
    },
    useEffectEvent: function(n) {
      var a = Cn(), l = { impl: n };
      return a.memoizedState = l, function() {
        if ((Ye & 2) !== 0)
          throw Error(i(440));
        return l.impl.apply(void 0, arguments);
      };
    }
  }, x2 = {
    readContext: on,
    use: Pf,
    useCallback: c2,
    useContext: on,
    useEffect: Rv,
    useImperativeHandle: o2,
    useInsertionEffect: i2,
    useLayoutEffect: l2,
    useMemo: s2,
    useReducer: Uf,
    useRef: n2,
    useState: function() {
      return Uf(Pa);
    },
    useDebugValue: Pv,
    useDeferredValue: function(n, a) {
      var l = jt();
      return f2(
        l,
        nt.memoizedState,
        n,
        a
      );
    },
    useTransition: function() {
      var n = Uf(Pa)[0], a = jt().memoizedState;
      return [
        typeof n == "boolean" ? n : Dc(n),
        a
      ];
    },
    useSyncExternalStore: Hb,
    useId: m2,
    useHostTransitionStatus: Lv,
    useFormState: Wb,
    useActionState: Wb,
    useOptimistic: function(n, a) {
      var l = jt();
      return Vb(l, nt, n, a);
    },
    useMemoCache: Mv,
    useCacheRefresh: p2,
    useEffectEvent: a2
  }, R4 = {
    readContext: on,
    use: Pf,
    useCallback: c2,
    useContext: on,
    useEffect: Rv,
    useImperativeHandle: o2,
    useInsertionEffect: i2,
    useLayoutEffect: l2,
    useMemo: s2,
    useReducer: Dv,
    useRef: n2,
    useState: function() {
      return Dv(Pa);
    },
    useDebugValue: Pv,
    useDeferredValue: function(n, a) {
      var l = jt();
      return nt === null ? Uv(l, n, a) : f2(
        l,
        nt.memoizedState,
        n,
        a
      );
    },
    useTransition: function() {
      var n = Dv(Pa)[0], a = jt().memoizedState;
      return [
        typeof n == "boolean" ? n : Dc(n),
        a
      ];
    },
    useSyncExternalStore: Hb,
    useId: m2,
    useHostTransitionStatus: Lv,
    useFormState: t2,
    useActionState: t2,
    useOptimistic: function(n, a) {
      var l = jt();
      return nt !== null ? Vb(l, nt, n, a) : (l.baseState = n, [n, l.queue.dispatch]);
    },
    useMemoCache: Mv,
    useCacheRefresh: p2,
    useEffectEvent: a2
  };
  function Hv(n, a, l, o) {
    a = n.memoizedState, l = l(o, a), l = l == null ? a : P({}, a, l), n.memoizedState = l, n.lanes === 0 && (n.updateQueue.baseState = l);
  }
  var Bv = {
    enqueueSetState: function(n, a, l) {
      n = n._reactInternals;
      var o = Wn(), s = xi(o);
      s.payload = a, l != null && (s.callback = l), a = Si(n, s, o), a !== null && (Hn(a, n, o), Ac(a, n, o));
    },
    enqueueReplaceState: function(n, a, l) {
      n = n._reactInternals;
      var o = Wn(), s = xi(o);
      s.tag = 1, s.payload = a, l != null && (s.callback = l), a = Si(n, s, o), a !== null && (Hn(a, n, o), Ac(a, n, o));
    },
    enqueueForceUpdate: function(n, a) {
      n = n._reactInternals;
      var l = Wn(), o = xi(l);
      o.tag = 2, a != null && (o.callback = a), a = Si(n, o, l), a !== null && (Hn(a, n, l), Ac(a, n, l));
    }
  };
  function S2(n, a, l, o, s, h, b) {
    return n = n.stateNode, typeof n.shouldComponentUpdate == "function" ? n.shouldComponentUpdate(o, h, b) : a.prototype && a.prototype.isPureReactComponent ? !yc(l, o) || !yc(s, h) : !0;
  }
  function w2(n, a, l, o) {
    n = a.state, typeof a.componentWillReceiveProps == "function" && a.componentWillReceiveProps(l, o), typeof a.UNSAFE_componentWillReceiveProps == "function" && a.UNSAFE_componentWillReceiveProps(l, o), a.state !== n && Bv.enqueueReplaceState(a, a.state, null);
  }
  function Pl(n, a) {
    var l = a;
    if ("ref" in a) {
      l = {};
      for (var o in a)
        o !== "ref" && (l[o] = a[o]);
    }
    if (n = n.defaultProps) {
      l === a && (l = P({}, l));
      for (var s in n)
        l[s] === void 0 && (l[s] = n[s]);
    }
    return l;
  }
  function O2(n) {
    vf(n);
  }
  function E2(n) {
    console.error(n);
  }
  function A2(n) {
    vf(n);
  }
  function Bf(n, a) {
    try {
      var l = n.onUncaughtError;
      l(a.value, { componentStack: a.stack });
    } catch (o) {
      setTimeout(function() {
        throw o;
      });
    }
  }
  function T2(n, a, l) {
    try {
      var o = n.onCaughtError;
      o(l.value, {
        componentStack: l.stack,
        errorBoundary: a.tag === 1 ? a.stateNode : null
      });
    } catch (s) {
      setTimeout(function() {
        throw s;
      });
    }
  }
  function $v(n, a, l) {
    return l = xi(l), l.tag = 3, l.payload = { element: null }, l.callback = function() {
      Bf(n, a);
    }, l;
  }
  function C2(n) {
    return n = xi(n), n.tag = 3, n;
  }
  function M2(n, a, l, o) {
    var s = l.type.getDerivedStateFromError;
    if (typeof s == "function") {
      var h = o.value;
      n.payload = function() {
        return s(h);
      }, n.callback = function() {
        T2(a, l, o);
      };
    }
    var b = l.stateNode;
    b !== null && typeof b.componentDidCatch == "function" && (n.callback = function() {
      T2(a, l, o), typeof s != "function" && (Ni === null ? Ni = /* @__PURE__ */ new Set([this]) : Ni.add(this));
      var O = o.stack;
      this.componentDidCatch(o.value, {
        componentStack: O !== null ? O : ""
      });
    });
  }
  function P4(n, a, l, o, s) {
    if (l.flags |= 32768, o !== null && typeof o == "object" && typeof o.then == "function") {
      if (a = l.alternate, a !== null && Tl(
        a,
        l,
        s,
        !0
      ), l = cn.current, l !== null) {
        switch (l.tag) {
          case 31:
          case 13:
          case 19:
            return _n === null ? od() : l.alternate === null && Tt === 0 && (Tt = 3), l.flags &= -257, l.flags |= 65536, l.lanes = s, o === Tf ? l.flags |= 16384 : (a = l.updateQueue, a === null ? l.updateQueue = /* @__PURE__ */ new Set([o]) : a.add(o), Am(n, o, s)), !1;
          case 22:
            return l.flags |= 65536, o === Tf ? l.flags |= 16384 : (a = l.updateQueue, a === null ? (a = {
              transitions: null,
              markerInstances: null,
              retryQueue: /* @__PURE__ */ new Set([o])
            }, l.updateQueue = a) : (l = a.retryQueue, l === null ? a.retryQueue = /* @__PURE__ */ new Set([o]) : l.add(o)), Am(n, o, s)), !1;
        }
        throw Error(i(435, l.tag));
      }
      return Am(n, o, s), od(), !1;
    }
    if (ze)
      return a = cn.current, a !== null ? ((a.flags & 65536) === 0 && (a.flags |= 256), a.flags |= 65536, a.lanes = s, o !== ov && (n = Error(i(422), { cause: o }), xc(pr(n, l)))) : (o !== ov && (a = Error(i(423), {
        cause: o
      }), xc(
        pr(a, l)
      )), n = n.current.alternate, n.flags |= 65536, s &= -s, n.lanes |= s, o = pr(o, l), s = $v(
        n.stateNode,
        o,
        s
      ), yv(n, s), Tt !== 4 && (Tt = 2)), !1;
    var h = Error(i(520), { cause: o });
    if (h = pr(h, l), Hc === null ? Hc = [h] : Hc.push(h), Tt !== 4 && (Tt = 2), a === null) return !0;
    o = pr(o, l), l = a;
    do {
      switch (l.tag) {
        case 3:
          return l.flags |= 65536, n = s & -s, l.lanes |= n, n = $v(l.stateNode, o, n), yv(l, n), !1;
        case 1:
          if (a = l.type, h = l.stateNode, (l.flags & 128) === 0 && (typeof a.getDerivedStateFromError == "function" || h !== null && typeof h.componentDidCatch == "function" && (Ni === null || !Ni.has(h))))
            return l.flags |= 65536, s &= -s, l.lanes |= s, s = C2(s), M2(
              s,
              n,
              l,
              o
            ), yv(l, s), !1;
          break;
        case 22:
          if (l.memoizedState !== null)
            return l.flags |= 65536, !1;
      }
      l = l.return;
    } while (l !== null);
    return !1;
  }
  var qv = Error(i(461)), kt = !1;
  function qt(n, a, l, o) {
    a.child = n === null ? zb(a, null, l, o) : zl(
      a,
      n.child,
      l,
      o
    );
  }
  function N2(n, a, l, o, s) {
    l = l.render;
    var h = a.ref;
    if ("ref" in o) {
      var b = {};
      for (var O in o)
        O !== "ref" && (b[O] = o[O]);
    } else b = o;
    return Cl(a), o = Ev(
      n,
      a,
      l,
      b,
      h,
      s
    ), O = Av(), n !== null && !kt ? (Tv(n, a, s), Ua(n, a, s)) : (ze && O && _f(a), a.flags |= 1, qt(n, a, o, s), a.child);
  }
  function D2(n, a, l, o, s) {
    if (n === null) {
      var h = l.type;
      return typeof h == "function" && !av(h) && h.defaultProps === void 0 && l.compare === null ? (a.tag = 15, a.type = h, j2(
        n,
        a,
        h,
        o,
        s
      )) : (n = yf(
        l.type,
        null,
        o,
        a,
        a.mode,
        s
      ), n.ref = a.ref, n.return = a, a.child = n);
    }
    if (h = n.child, !Fv(n, s)) {
      var b = h.memoizedProps;
      if (l = l.compare, l = l !== null ? l : yc, l(b, o) && n.ref === a.ref)
        return Ua(n, a, s);
    }
    return a.flags |= 1, n = Na(h, o), n.ref = a.ref, n.return = a, a.child = n;
  }
  function j2(n, a, l, o, s) {
    if (n !== null) {
      var h = n.memoizedProps;
      if (yc(h, o) && n.ref === a.ref)
        if (kt = !1, a.pendingProps = o = h, Fv(n, s))
          (n.flags & 131072) !== 0 && (kt = !0);
        else
          return a.lanes = n.lanes, Ua(n, a, s);
    }
    return Gv(
      n,
      a,
      l,
      o,
      s
    );
  }
  function z2(n, a, l, o) {
    var s = o.children, h = n !== null ? n.memoizedState : null;
    if (n === null && a.stateNode === null && (a.stateNode = {
      _visibility: 1,
      _pendingMarkers: null,
      _retryCache: null,
      _transitions: null
    }), o.mode === "hidden") {
      if ((a.flags & 128) !== 0) {
        if (h = h !== null ? h.baseLanes | l : l, n !== null) {
          for (o = a.child = n.child, s = 0; o !== null; )
            s = s | o.lanes | o.childLanes, o = o.sibling;
          o = s & ~h;
        } else o = 0, a.child = null;
        return R2(
          n,
          a,
          h,
          l,
          o
        );
      }
      if ((l & 536870912) !== 0)
        a.memoizedState = { baseLanes: 0, cachePool: null }, n !== null && Ef(
          a,
          h !== null ? h.cachePool : null
        ), h !== null ? Ub(a, h) : _v(), Ib(a);
      else
        return o = a.lanes = 536870912, R2(
          n,
          a,
          h !== null ? h.baseLanes | l : l,
          l,
          o
        );
    } else
      h !== null ? (Ef(a, h.cachePool), Ub(a, h), Ei(), a.memoizedState = null) : (n !== null && Ef(a, null), _v(), Ei());
    return qt(n, a, s, l), a.child;
  }
  function zc(n, a) {
    return n !== null && n.tag === 22 || a.stateNode !== null || (a.stateNode = {
      _visibility: 1,
      _pendingMarkers: null,
      _retryCache: null,
      _transitions: null
    }), a.sibling;
  }
  function R2(n, a, l, o, s) {
    var h = vv();
    return h = h === null ? null : { parent: It._currentValue, pool: h }, a.memoizedState = {
      baseLanes: l,
      cachePool: h
    }, n !== null && Ef(a, null), _v(), Ib(a), n !== null && Tl(n, a, o, !0), a.childLanes = s, null;
  }
  function $f(n, a) {
    return a = qf(
      { mode: a.mode, children: a.children },
      n.mode
    ), a.ref = n.ref, n.child = a, a.return = n, a;
  }
  function P2(n, a, l) {
    return zl(a, n.child, null, l), n = $f(a, a.pendingProps), n.flags |= 2, Zn(a), a.memoizedState = null, n;
  }
  function U4(n, a, l) {
    var o = a.pendingProps, s = (a.flags & 128) !== 0;
    if (a.flags &= -129, n === null) {
      if (ze) {
        if (o.mode === "hidden")
          return n = $f(a, o), a.lanes = 536870912, n.memoizedState = { baseLanes: 0, cachePool: null }, zc(null, n);
        if (Sv(a), (n = ct) ? (n = ux(
          n,
          br
        ), n = n !== null && n.data === "&" ? n : null, n !== null && (a.memoizedState = {
          dehydrated: n,
          treeContext: mi !== null ? { id: ea, overflow: ta } : null,
          retryLane: 536870912,
          hydrationErrors: null
        }, l = yb(n), l.return = a, a.child = l, Qt = a, ct = null)) : n = null, n === null) throw gi(a);
        return a.lanes = 536870912, null;
      }
      return $f(a, o);
    }
    var h = n.memoizedState;
    if (h !== null) {
      var b = h.dehydrated;
      if (Sv(a), s)
        if (a.flags & 256)
          a.flags &= -257, a = P2(
            n,
            a,
            l
          );
        else if (a.memoizedState !== null)
          a.child = n.child, a.flags |= 128, a = null;
        else throw Error(i(558));
      else if (kt || Tl(n, a, l, !1), s = (l & n.childLanes) !== 0, kt || s) {
        if (wi.current === null) {
          if (o = ut, o !== null && (b = dl(o, l), b !== 0 && b !== h.retryLane))
            throw h.retryLane = b, wl(n, b), Hn(o, n, b), qv;
          od();
        }
        a = P2(
          n,
          a,
          l
        );
      } else
        n = h.treeContext, ct = xr(b.nextSibling), Qt = a, ze = !0, pi = null, br = !1, n !== null && xb(a, n), a = $f(a, o), a.flags |= 134221824;
      return a;
    }
    return n = Na(n.child, {
      mode: o.mode,
      children: o.children
    }), n.ref = a.ref, a.child = n, n.return = a, n;
  }
  function Zu(n, a) {
    var l = a.ref;
    if (l === null)
      n !== null && n.ref !== null && (a.flags |= 4194816);
    else {
      if (typeof l != "function" && typeof l != "object")
        throw Error(i(284));
      (n === null || n.ref !== l) && (a.flags |= 4194816);
    }
  }
  function Gv(n, a, l, o, s) {
    return Cl(a), l = Ev(
      n,
      a,
      l,
      o,
      void 0,
      s
    ), o = Av(), n !== null && !kt ? (Tv(n, a, s), Ua(n, a, s)) : (ze && o && _f(a), a.flags |= 1, qt(n, a, l, s), a.child);
  }
  function U2(n, a, l, o, s, h) {
    return Cl(a), a.updateQueue = null, l = kb(
      a,
      o,
      l,
      s
    ), Lb(n), o = Av(), n !== null && !kt ? (Tv(n, a, h), Ua(n, a, h)) : (ze && o && _f(a), a.flags |= 1, qt(n, a, l, h), a.child);
  }
  function I2(n, a, l, o, s) {
    if (Cl(a), a.stateNode === null) {
      var h = ku, b = l.contextType;
      typeof b == "object" && b !== null && (h = on(b)), h = new l(o, h), a.memoizedState = h.state !== null && h.state !== void 0 ? h.state : null, h.updater = Bv, a.stateNode = h, h._reactInternals = a, h = a.stateNode, h.props = o, h.state = a.memoizedState, h.refs = {}, pv(a), b = l.contextType, h.context = typeof b == "object" && b !== null ? on(b) : ku, h.state = a.memoizedState, b = l.getDerivedStateFromProps, typeof b == "function" && (Hv(
        a,
        l,
        b,
        o
      ), h.state = a.memoizedState), typeof l.getDerivedStateFromProps == "function" || typeof h.getSnapshotBeforeUpdate == "function" || typeof h.UNSAFE_componentWillMount != "function" && typeof h.componentWillMount != "function" || (b = h.state, typeof h.componentWillMount == "function" && h.componentWillMount(), typeof h.UNSAFE_componentWillMount == "function" && h.UNSAFE_componentWillMount(), b !== h.state && Bv.enqueueReplaceState(h, h.state, null), Cc(a, o, h, s), Tc(), h.state = a.memoizedState), typeof h.componentDidMount == "function" && (a.flags |= 4194308), o = !0;
    } else if (n === null) {
      h = a.stateNode;
      var O = a.memoizedProps, T = Pl(l, O);
      h.props = T;
      var k = h.context, V = l.contextType;
      b = ku, typeof V == "object" && V !== null && (b = on(V));
      var Q = l.getDerivedStateFromProps;
      V = typeof Q == "function" || typeof h.getSnapshotBeforeUpdate == "function", O = a.pendingProps !== O, V || typeof h.UNSAFE_componentWillReceiveProps != "function" && typeof h.componentWillReceiveProps != "function" || (O || k !== b) && w2(
        a,
        h,
        o,
        b
      ), _i = !1;
      var I = a.memoizedState;
      h.state = I, Cc(a, o, h, s), Tc(), k = a.memoizedState, O || I !== k || _i ? (typeof Q == "function" && (Hv(
        a,
        l,
        Q,
        o
      ), k = a.memoizedState), (T = _i || S2(
        a,
        l,
        T,
        o,
        I,
        k,
        b
      )) ? (V || typeof h.UNSAFE_componentWillMount != "function" && typeof h.componentWillMount != "function" || (typeof h.componentWillMount == "function" && h.componentWillMount(), typeof h.UNSAFE_componentWillMount == "function" && h.UNSAFE_componentWillMount()), typeof h.componentDidMount == "function" && (a.flags |= 4194308)) : (typeof h.componentDidMount == "function" && (a.flags |= 4194308), a.memoizedProps = o, a.memoizedState = k), h.props = o, h.state = k, h.context = b, o = T) : (typeof h.componentDidMount == "function" && (a.flags |= 4194308), o = !1);
    } else {
      h = a.stateNode, gv(n, a), b = a.memoizedProps, V = Pl(l, b), h.props = V, Q = a.pendingProps, I = h.context, k = l.contextType, T = ku, typeof k == "object" && k !== null && (T = on(k)), O = l.getDerivedStateFromProps, (k = typeof O == "function" || typeof h.getSnapshotBeforeUpdate == "function") || typeof h.UNSAFE_componentWillReceiveProps != "function" && typeof h.componentWillReceiveProps != "function" || (b !== Q || I !== T) && w2(
        a,
        h,
        o,
        T
      ), _i = !1, I = a.memoizedState, h.state = I, Cc(a, o, h, s), Tc();
      var B = a.memoizedState;
      b !== Q || I !== B || _i || n !== null && n.dependencies !== null && wf(n.dependencies) ? (typeof O == "function" && (Hv(
        a,
        l,
        O,
        o
      ), B = a.memoizedState), (V = _i || S2(
        a,
        l,
        V,
        o,
        I,
        B,
        T
      ) || n !== null && n.dependencies !== null && wf(n.dependencies)) ? (k || typeof h.UNSAFE_componentWillUpdate != "function" && typeof h.componentWillUpdate != "function" || (typeof h.componentWillUpdate == "function" && h.componentWillUpdate(o, B, T), typeof h.UNSAFE_componentWillUpdate == "function" && h.UNSAFE_componentWillUpdate(
        o,
        B,
        T
      )), typeof h.componentDidUpdate == "function" && (a.flags |= 4), typeof h.getSnapshotBeforeUpdate == "function" && (a.flags |= 1024)) : (typeof h.componentDidUpdate != "function" || b === n.memoizedProps && I === n.memoizedState || (a.flags |= 4), typeof h.getSnapshotBeforeUpdate != "function" || b === n.memoizedProps && I === n.memoizedState || (a.flags |= 1024), a.memoizedProps = o, a.memoizedState = B), h.props = o, h.state = B, h.context = T, o = V) : (typeof h.componentDidUpdate != "function" || b === n.memoizedProps && I === n.memoizedState || (a.flags |= 4), typeof h.getSnapshotBeforeUpdate != "function" || b === n.memoizedProps && I === n.memoizedState || (a.flags |= 1024), o = !1);
    }
    return h = o, Zu(n, a), o = (a.flags & 128) !== 0, h || o ? (h = a.stateNode, l = o && typeof l.getDerivedStateFromError != "function" ? null : h.render(), a.flags |= 1, n !== null && o ? (a.child = zl(
      a,
      n.child,
      null,
      s
    ), a.child = zl(
      a,
      null,
      l,
      s
    )) : qt(n, a, l, s), a.memoizedState = h.state, n = a.child) : n = Ua(
      n,
      a,
      s
    ), n;
  }
  function L2(n, a, l, o) {
    return El(), a.flags |= 256, qt(n, a, l, o), a.child;
  }
  var Yv = {
    dehydrated: null,
    treeContext: null,
    retryLane: 0,
    hydrationErrors: null
  };
  function Vv(n) {
    return { baseLanes: n, cachePool: Tb() };
  }
  function Kv(n, a, l) {
    return n = n !== null ? n.childLanes & ~l : 0, a && (n |= Jn), n;
  }
  function k2(n, a, l) {
    var o = a.pendingProps, s = !1, h = (a.flags & 128) !== 0, b;
    if ((b = h) || (b = n !== null && n.memoizedState === null ? !1 : (sn.current & 2) !== 0), b && (s = !0, a.flags &= -129), b = (a.flags & 32) !== 0, a.flags &= -33, n === null) {
      if (ze) {
        if (s ? Oi(a) : Ei(), (n = ct) ? (n = ux(
          n,
          br
        ), n = n !== null && n.data !== "&" ? n : null, n !== null && (a.memoizedState = {
          dehydrated: n,
          treeContext: mi !== null ? { id: ea, overflow: ta } : null,
          retryLane: 536870912,
          hydrationErrors: null
        }, l = yb(n), l.return = a, a.child = l, Qt = a, ct = null)) : n = null, n === null) throw gi(a);
        return Vm(n) ? a.lanes = 32 : a.lanes = 536870912, null;
      }
      return h = o.children, o = o.fallback, s ? (Ei(), s = a.mode, h = qf(
        { mode: "hidden", children: h },
        s
      ), o = Ol(
        o,
        s,
        l,
        null
      ), h.return = a, o.return = a, h.sibling = o, a.child = h, o = a.child, o.memoizedState = Vv(l), o.childLanes = Kv(
        n,
        b,
        l
      ), a.memoizedState = Yv, zc(null, o)) : (Oi(a), Xv(a, h));
    }
    var O = n.memoizedState;
    if (O !== null) {
      var T = O.dehydrated;
      if (T !== null)
        return I4(
          n,
          a,
          h,
          b,
          o,
          T,
          O,
          l
        );
    }
    return s ? (Ei(), s = o.fallback, h = a.mode, O = n.child, T = O.sibling, o = Na(O, {
      mode: "hidden",
      children: o.children
    }), o.subtreeFlags = O.subtreeFlags & 1206910976, T !== null ? s = Na(T, s) : (s = Ol(
      s,
      h,
      l,
      null
    ), s.flags |= 2), s.return = a, o.return = a, o.sibling = s, a.child = o, zc(null, o), o = a.child, s = n.child.memoizedState, s === null ? s = Vv(l) : (h = s.cachePool, h !== null ? (O = It._currentValue, h = h.parent !== O ? { parent: O, pool: O } : h) : h = Tb(), s = {
      baseLanes: s.baseLanes | l,
      cachePool: h
    }), o.memoizedState = s, o.childLanes = Kv(
      n,
      b,
      l
    ), a.memoizedState = Yv, zc(n.child, o)) : (Oi(a), l = n.child, n = l.sibling, l = Na(l, {
      mode: "visible",
      children: o.children
    }), l.return = a, l.sibling = null, n !== null && (b = a.deletions, b === null ? (a.deletions = [n], a.flags |= 16) : b.push(n)), a.child = l, a.memoizedState = null, l);
  }
  function Xv(n, a) {
    return a = qf(
      { mode: "visible", children: a },
      n.mode
    ), a.return = n, n.child = a;
  }
  function qf(n, a) {
    return n = Un(22, n, null, a), n.lanes = 0, n;
  }
  function Gf(n, a, l) {
    return zl(a, n.child, null, l), n = Xv(
      a,
      a.pendingProps.children
    ), n.flags |= 2, a.memoizedState = null, n;
  }
  function I4(n, a, l, o, s, h, b, O) {
    if (l)
      return a.flags & 256 ? (Oi(a), a.flags &= -257, Gf(
        n,
        a,
        O
      )) : a.memoizedState !== null ? (Ei(), a.child = n.child, a.flags |= 128, null) : (Ei(), h = s.fallback, b = a.mode, s = qf(
        { mode: "visible", children: s.children },
        b
      ), h = Ol(
        h,
        b,
        O,
        null
      ), h.flags |= 2, s.return = a, h.return = a, s.sibling = h, a.child = s, zl(a, n.child, null, O), s = a.child, s.memoizedState = Vv(O), s.childLanes = Kv(
        n,
        o,
        O
      ), a.memoizedState = Yv, zc(null, s));
    if (Oi(a), Vm(h)) {
      if (o = h.nextSibling && h.nextSibling.dataset, o) var T = o.dgst;
      return o = T, o !== "" && (s = Error(i(419)), s.stack = "", s.digest = o, xc({ value: s, source: null, stack: null })), Gf(
        n,
        a,
        O
      );
    }
    if (kt || Tl(n, a, O, !1), o = (O & n.childLanes) !== 0, kt || o) {
      if (wi.current !== null)
        return Gf(
          n,
          a,
          O
        );
      if (o = ut, o !== null && (s = dl(
        o,
        O
      ), s !== 0 && s !== b.retryLane))
        throw b.retryLane = s, wl(n, s), Hn(o, n, s), qv;
      return Ym(h) || od(), Gf(
        n,
        a,
        O
      );
    }
    return Ym(h) ? (a.flags |= 192, a.child = n.child, null) : (n = b.treeContext, ct = xr(h.nextSibling), Qt = a, ze = !0, pi = null, br = !1, n !== null && xb(a, n), a = Xv(
      a,
      s.children
    ), a.flags |= 134221824, a);
  }
  function H2(n, a, l) {
    n.lanes |= a;
    var o = n.alternate;
    o !== null && (o.lanes |= a), Sf(n.return, a, l);
  }
  function B2(n) {
    for (var a = null; n !== null; ) {
      var l = n.alternate;
      l !== null && Df(l) === null && (a = n), n = n.sibling;
    }
    return a;
  }
  function Yf(n, a, l, o, s, h) {
    var b = n.memoizedState;
    b === null ? n.memoizedState = {
      isBackwards: a,
      rendering: null,
      renderingStartTime: 0,
      last: o,
      tail: l,
      tailMode: s,
      treeForkCount: h
    } : (b.isBackwards = a, b.rendering = null, b.renderingStartTime = 0, b.last = o, b.tail = l, b.tailMode = s, b.treeForkCount = h);
  }
  function Zv(n) {
    var a = n.child;
    for (n.child = null; a !== null; ) {
      var l = a.sibling;
      a.sibling = n.child, n.child = a, a = l;
    }
  }
  function Qv(n, a, l) {
    var o = a.pendingProps, s = o.revealOrder, h = o.tail;
    o = o.children;
    var b = sn.current;
    if (a.flags & 128)
      return Mc(a, b), null;
    var O = (b & 2) !== 0;
    if (O ? (b = b & 1 | 2, a.flags |= 128) : b &= 1, Mc(a, b), s === "backwards" && n !== null ? (Zv(n), qt(n, a, o, l), Zv(n)) : qt(n, a, o, l), o = ze ? _c : 0, !O && n !== null && (n.flags & 128) !== 0)
      e: for (n = a.child; n !== null; ) {
        if (n.tag === 13)
          n.memoizedState !== null && H2(n, l, a);
        else if (n.tag === 19)
          H2(n, l, a);
        else if (n.child !== null) {
          n.child.return = n, n = n.child;
          continue;
        }
        if (n === a) break e;
        for (; n.sibling === null; ) {
          if (n.return === null || n.return === a)
            break e;
          n = n.return;
        }
        n.sibling.return = n.return, n = n.sibling;
      }
    switch (s) {
      case "backwards":
        l = B2(a.child), l === null ? (s = a.child, a.child = null) : (s = l.sibling, l.sibling = null, Zv(a)), Yf(
          a,
          !0,
          s,
          null,
          h,
          o
        );
        break;
      case "unstable_legacy-backwards":
        for (l = null, s = a.child, a.child = null; s !== null; ) {
          if (n = s.alternate, n !== null && Df(n) === null) {
            a.child = s;
            break;
          }
          n = s.sibling, s.sibling = l, l = s, s = n;
        }
        Yf(
          a,
          !0,
          l,
          null,
          h,
          o
        );
        break;
      case "together":
        Yf(
          a,
          !1,
          null,
          null,
          void 0,
          o
        );
        break;
      case "independent":
        a.memoizedState = null;
        break;
      default:
        l = B2(a.child), l === null ? (s = a.child, a.child = null) : (s = l.sibling, l.sibling = null), Yf(
          a,
          !1,
          s,
          l,
          h,
          o
        );
    }
    return a.child;
  }
  function $2(n, a, l) {
    var o = a.pendingProps;
    return yi(a, a.type, o.value), qt(n, a, o.children, l), a.child;
  }
  function Ua(n, a, l) {
    if (n !== null && (a.dependencies = n.dependencies), Mi |= a.lanes, (l & a.childLanes) === 0)
      if (n !== null) {
        if (Tl(
          n,
          a,
          l,
          !1
        ), (l & a.childLanes) === 0)
          return null;
      } else return null;
    if (n !== null && a.child !== n.child)
      throw Error(i(153));
    if (a.child !== null) {
      for (n = a.child, l = Na(n, n.pendingProps), a.child = l, l.return = a; n.sibling !== null; )
        n = n.sibling, l = l.sibling = Na(n, n.pendingProps), l.return = a;
      l.sibling = null;
    }
    return a.child;
  }
  function Fv(n, a) {
    return (n.lanes & a) !== 0 ? !0 : (n = n.dependencies, !!(n !== null && wf(n)));
  }
  function L4(n, a, l) {
    switch (a.tag) {
      case 3:
        ti(a, a.stateNode.containerInfo), yi(a, It, n.memoizedState.cache), El();
        break;
      case 27:
      case 5:
        tc(a);
        break;
      case 4:
        ti(a, a.stateNode.containerInfo);
        break;
      case 10:
        yi(
          a,
          a.type,
          a.memoizedProps.value
        );
        break;
      case 31:
        if (a.memoizedState !== null)
          return a.flags |= 128, Sv(a), null;
        break;
      case 13:
        var o = a.memoizedState;
        if (o !== null) {
          if (o.dehydrated !== null)
            return Oi(a), a.flags |= 128, null;
          o = Tl(
            n,
            a,
            l,
            !1
          );
          var s = a.child.childLanes;
          return o || (l & s) !== 0 ? k2(n, a, l) : (Oi(a), n = Ua(
            n,
            a,
            l
          ), n !== null ? n.sibling : null);
        }
        Oi(a);
        break;
      case 19:
        if (a.flags & 128)
          return Qv(
            n,
            a,
            l
          );
        if (s = (n.flags & 128) !== 0, o = (l & a.childLanes) !== 0, o || (Tl(
          n,
          a,
          l,
          !1
        ), o = (l & a.childLanes) !== 0), s) {
          if (o)
            return Qv(
              n,
              a,
              l
            );
          a.flags |= 128;
        }
        if (s = a.memoizedState, s !== null && (s.rendering = null, s.tail = null, s.lastEffect = null), Mc(a, sn.current), o) break;
        return null;
      case 22:
        return a.lanes = 0, z2(
          n,
          a,
          l,
          a.pendingProps
        );
      case 24:
        yi(a, It, n.memoizedState.cache);
    }
    return Ua(n, a, l);
  }
  function q2(n, a, l) {
    if (n !== null)
      if (n.memoizedProps !== a.pendingProps)
        kt = !0;
      else {
        if (!Fv(n, l) && (a.flags & 128) === 0)
          return kt = !1, L4(
            n,
            a,
            l
          );
        kt = (n.flags & 131072) !== 0;
      }
    else
      kt = !1, ze && (a.flags & 1048576) !== 0 && _b(a, _c, a.index);
    switch (a.lanes = 0, a.tag) {
      case 16:
        e: {
          var o = a.pendingProps;
          if (n = Dl(a.elementType), a.type = n, typeof n == "function")
            av(n) ? (o = Pl(n, o), a.tag = 1, a = I2(
              null,
              a,
              n,
              o,
              l
            )) : (a.tag = 0, a = Gv(
              null,
              a,
              n,
              o,
              l
            ));
          else {
            if (n != null) {
              var s = n.$$typeof;
              if (s === W) {
                a.tag = 11, a = N2(
                  null,
                  a,
                  n,
                  o,
                  l
                );
                break e;
              } else if (s === _e) {
                a.tag = 14, a = D2(
                  null,
                  a,
                  n,
                  o,
                  l
                );
                break e;
              } else if (s === ve) {
                a.tag = 10, a.type = n, a = $2(
                  null,
                  a,
                  l
                );
                break e;
              }
            }
            throw a = ae(n) || n, Error(i(306, a, ""));
          }
        }
        return a;
      case 0:
        return Gv(
          n,
          a,
          a.type,
          a.pendingProps,
          l
        );
      case 1:
        return o = a.type, s = Pl(
          o,
          a.pendingProps
        ), I2(
          n,
          a,
          o,
          s,
          l
        );
      case 3:
        e: {
          if (ti(
            a,
            a.stateNode.containerInfo
          ), n === null) throw Error(i(387));
          o = a.pendingProps;
          var h = a.memoizedState;
          s = h.element, gv(n, a), Cc(a, o, null, l);
          var b = a.memoizedState;
          if (o = b.cache, yi(a, It, o), o !== h.cache && fv(
            a,
            [It],
            l,
            !0
          ), Tc(), o = b.element, h.isDehydrated)
            if (h = {
              element: o,
              isDehydrated: !1,
              cache: b.cache
            }, a.updateQueue.baseState = h, a.memoizedState = h, a.flags & 256) {
              a = L2(
                n,
                a,
                o,
                l
              );
              break e;
            } else if (o !== s) {
              s = pr(
                Error(i(424)),
                a
              ), xc(s), a = L2(
                n,
                a,
                o,
                l
              );
              break e;
            } else
              for (n = a.stateNode.containerInfo, n.nodeType === 9 ? n = n.body : n = n.nodeName === "HTML" ? n.ownerDocument.body : n, ct = xr(n.firstChild), Qt = a, ze = !0, pi = null, br = !0, l = zb(
                a,
                null,
                o,
                l
              ), a.child = l; l; )
                l.flags = l.flags & -3 | 134221824, l = l.sibling;
          else {
            if (El(), o === s) {
              a = Ua(
                n,
                a,
                l
              );
              break e;
            }
            qt(n, a, o, l);
          }
          a = a.child;
        }
        return a;
      case 26:
        return Zu(n, a), n === null ? (l = vx(
          a.type,
          null,
          a.pendingProps,
          null
        )) ? a.memoizedState = l : ze || (a.stateNode = K_(
          a.type,
          a.pendingProps,
          Fr.current,
          a
        )) : a.memoizedState = vx(
          a.type,
          n.memoizedProps,
          a.pendingProps,
          n.memoizedState
        ), null;
      case 27:
        return tc(a), n === null && ze && (o = a.stateNode = sx(
          a.type,
          a.pendingProps,
          Fr.current
        ), Qt = a, br = !0, s = ct, zi(a.type) ? (Km = s, ct = xr(o.firstChild)) : ct = s), qt(
          n,
          a,
          a.pendingProps.children,
          l
        ), Zu(n, a), n === null && (a.flags |= 4194304), a.child;
      case 5:
        return n === null && ze && ((s = o = ct) && (o = jD(
          o,
          a.type,
          a.pendingProps,
          br
        ), o !== null ? (a.stateNode = o, Qt = a, ct = xr(o.firstChild), br = !1, s = !0) : s = !1), s || gi(a)), tc(a), s = a.type, h = a.pendingProps, b = n !== null ? n.memoizedProps : null, o = h.children, Lm(s, h) ? o = null : b !== null && Lm(s, b) && (a.flags |= 32), a.memoizedState !== null && (s = Ev(
          n,
          a,
          T4,
          null,
          null,
          l
        ), vo._currentValue = s), Zu(n, a), qt(n, a, o, l), a.child;
      case 6:
        return n === null && ze && ((n = l = ct) && (l = zD(
          l,
          a.pendingProps,
          br
        ), l !== null ? (a.stateNode = l, Qt = a, ct = null, n = !0) : n = !1), n || gi(a)), null;
      case 13:
        return k2(n, a, l);
      case 4:
        return ti(
          a,
          a.stateNode.containerInfo
        ), o = a.pendingProps, n === null ? a.child = zl(
          a,
          null,
          o,
          l
        ) : qt(n, a, o, l), a.child;
      case 11:
        return N2(
          n,
          a,
          a.type,
          a.pendingProps,
          l
        );
      case 7:
        return o = a.pendingProps, Zu(n, a), qt(n, a, o, l), a.child;
      case 8:
        return qt(
          n,
          a,
          a.pendingProps.children,
          l
        ), a.child;
      case 12:
        return qt(
          n,
          a,
          a.pendingProps.children,
          l
        ), a.child;
      case 10:
        return $2(n, a, l);
      case 9:
        return s = a.type._context, o = a.pendingProps.children, Cl(a), s = on(s), o = o(s), a.flags |= 1, qt(n, a, o, l), a.child;
      case 14:
        return D2(
          n,
          a,
          a.type,
          a.pendingProps,
          l
        );
      case 15:
        return j2(
          n,
          a,
          a.type,
          a.pendingProps,
          l
        );
      case 19:
        return Qv(n, a, l);
      case 31:
        return U4(n, a, l);
      case 22:
        return z2(
          n,
          a,
          l,
          a.pendingProps
        );
      case 24:
        return Cl(a), o = on(It), n === null ? (s = vv(), s === null && (s = ut, h = dv(), s.pooledCache = h, h.refCount++, h !== null && (s.pooledCacheLanes |= l), s = h), a.memoizedState = { parent: o, cache: s }, pv(a), yi(a, It, s)) : ((n.lanes & l) !== 0 && (gv(n, a), Cc(a, null, null, l), Tc()), s = n.memoizedState, h = a.memoizedState, s.parent !== o ? (s = { parent: o, cache: o }, a.memoizedState = s, a.lanes === 0 && (a.memoizedState = a.updateQueue.baseState = s), yi(a, It, o)) : (o = h.cache, yi(a, It, o), o !== s.cache && fv(
          a,
          [It],
          l,
          !0
        ))), qt(
          n,
          a,
          a.pendingProps.children,
          l
        ), a.child;
      case 30:
        return a.stateNode === null && (a.stateNode = {
          autoName: null,
          paired: null,
          clones: null,
          ref: null
        }), o = a.pendingProps, o.name != null && o.name !== "auto" ? a.flags |= n === null ? 18882560 : 18874368 : ze && _f(a), n !== null && n.memoizedProps.name !== o.name ? a.flags |= 4194816 : Zu(n, a), qt(n, a, o.children, l), a.child;
      case 29:
        throw a.pendingProps;
    }
    throw Error(i(156, a.tag));
  }
  function Ia(n) {
    n.flags |= 4;
  }
  function Jv(n, a, l, o, s) {
    var h;
    if ((h = (n.mode & 32) !== 0) && (h = l === null ? yx(a, o) : yx(a, o) && (o.src !== l.src || o.srcSet !== l.srcSet)), h) {
      if (n.flags |= 16777216, (s & 335544128) === s)
        if (n.stateNode.complete) n.flags |= 8192;
        else if (O_()) n.flags |= 8192;
        else
          throw jl = Tf, mv;
    } else n.flags &= -16777217;
  }
  function G2(n, a) {
    if (a.type !== "stylesheet" || (a.state.loading & 4) !== 0)
      n.flags &= -16777217;
    else if (n.flags |= 16777216, !bx(a))
      if (O_()) n.flags |= 8192;
      else
        throw jl = Tf, mv;
  }
  function Vf(n, a) {
    a !== null && (n.flags |= 4), n.flags & 16384 && (a = n.tag !== 22 ? Pr() : 536870912, n.lanes |= a, eo |= a);
  }
  function Rc(n, a) {
    if (!ze)
      switch (n.tailMode) {
        case "visible":
          break;
        case "collapsed":
          for (var l = n.tail, o = null; l !== null; )
            l.alternate !== null && (o = l), l = l.sibling;
          o === null ? a || n.tail === null ? n.tail = null : n.tail.sibling = null : o.sibling = null;
          break;
        default:
          for (a = n.tail, l = null; a !== null; )
            a.alternate !== null && (l = a), a = a.sibling;
          l === null ? n.tail = null : l.sibling = null;
      }
  }
  function st(n) {
    var a = n.alternate !== null && n.alternate.child === n.child, l = 0, o = 0;
    if (a)
      for (var s = n.child; s !== null; )
        l |= s.lanes | s.childLanes, o |= s.subtreeFlags & 1206910976, o |= s.flags & 1206910976, s.return = n, s = s.sibling;
    else
      for (s = n.child; s !== null; )
        l |= s.lanes | s.childLanes, o |= s.subtreeFlags, o |= s.flags, s.return = n, s = s.sibling;
    return n.subtreeFlags |= o, n.childLanes = l, a;
  }
  function k4(n, a, l) {
    var o = a.pendingProps;
    switch (uv(a), a.tag) {
      case 16:
      case 15:
      case 0:
      case 11:
      case 7:
      case 8:
      case 12:
      case 9:
      case 14:
        return st(a), null;
      case 1:
        return st(a), null;
      case 3:
        return l = a.stateNode, o = null, n !== null && (o = n.memoizedState.cache), a.memoizedState.cache !== o && (a.flags |= 2048), za(It), ni(), l.pendingContext && (l.context = l.pendingContext, l.pendingContext = null), (n === null || n.child === null) && ($u(a) ? Ia(a) : n === null || n.memoizedState.isDehydrated && (a.flags & 256) === 0 || (a.flags |= 1024, cv())), st(a), null;
      case 26:
        var s = a.type, h = a.memoizedState;
        return n === null ? (Ia(a), h !== null ? (st(a), G2(a, h)) : (st(a), Jv(
          a,
          s,
          null,
          o,
          l
        ))) : h ? h !== n.memoizedState ? (Ia(a), st(a), G2(a, h)) : (st(a), a.flags &= -16777217) : (n = n.memoizedProps, n !== o && Ia(a), st(a), Jv(
          a,
          s,
          n,
          o,
          l
        )), null;
      case 27:
        if (yu(a), l = Fr.current, s = a.type, n !== null && a.stateNode != null)
          n.memoizedProps !== o && Ia(a);
        else {
          if (!o) {
            if (a.stateNode === null)
              throw Error(i(166));
            return st(a), a.subtreeFlags &= -33554433, null;
          }
          n = fr.current, $u(a) ? Sb(a) : (n = sx(s, o, l), a.stateNode = n, Ia(a));
        }
        return st(a), a.subtreeFlags &= -33554433, null;
      case 5:
        if (yu(a), s = a.type, n !== null && a.stateNode != null)
          n.memoizedProps !== o && Ia(a);
        else {
          if (!o) {
            if (a.stateNode === null)
              throw Error(i(166));
            return st(a), a.subtreeFlags &= -33554433, null;
          }
          if (h = fr.current, $u(a))
            Sb(a);
          else {
            var b = Yc(
              Fr.current
            );
            switch (h) {
              case 1:
                h = b.createElementNS(
                  "http://www.w3.org/2000/svg",
                  s
                );
                break;
              case 2:
                h = b.createElementNS(
                  "http://www.w3.org/1998/Math/MathML",
                  s
                );
                break;
              default:
                switch (s) {
                  case "svg":
                    h = b.createElementNS(
                      "http://www.w3.org/2000/svg",
                      s
                    );
                    break;
                  case "math":
                    h = b.createElementNS(
                      "http://www.w3.org/1998/Math/MathML",
                      s
                    );
                    break;
                  case "script":
                    h = b.createElement("div"), h.innerHTML = "<script><\/script>", h = h.removeChild(
                      h.firstChild
                    );
                    break;
                  case "select":
                    h = typeof o.is == "string" ? b.createElement("select", {
                      is: o.is
                    }) : b.createElement("select"), o.multiple ? h.multiple = !0 : o.size && (h.size = o.size);
                    break;
                  default:
                    h = typeof o.is == "string" ? b.createElement(s, { is: o.is }) : b.createElement(s);
                }
            }
            h[xt] = a, h[an] = o;
            e: for (b = a.child; b !== null; ) {
              if (b.tag === 5 || b.tag === 6)
                h.appendChild(b.stateNode);
              else if (b.tag !== 4 && b.tag !== 27 && b.child !== null) {
                b.child.return = b, b = b.child;
                continue;
              }
              if (b === a) break e;
              for (; b.sibling === null; ) {
                if (b.return === null || b.return === a)
                  break e;
                b = b.return;
              }
              b.sibling.return = b.return, b = b.sibling;
            }
            a.stateNode = h;
            e: switch (dn(h, s, o), s) {
              case "button":
              case "input":
              case "select":
              case "textarea":
                o = !!o.autoFocus;
                break e;
              case "img":
                o = !0;
                break e;
              default:
                o = !1;
            }
            o && Ia(a);
          }
        }
        return st(a), a.subtreeFlags &= -33554433, Jv(
          a,
          a.type,
          n === null ? null : n.memoizedProps,
          a.pendingProps,
          l
        ), null;
      case 6:
        if (n && a.stateNode != null)
          n.memoizedProps !== o && Ia(a);
        else {
          if (typeof o != "string" && a.stateNode === null)
            throw Error(i(166));
          if (n = Fr.current, $u(a)) {
            if (n = a.stateNode, l = a.memoizedProps, o = null, s = Qt, s !== null)
              switch (s.tag) {
                case 27:
                case 5:
                  o = s.memoizedProps;
              }
            n[xt] = a, n = !!(n.nodeValue === l || o !== null && o.suppressHydrationWarning === !0 || q_(n.nodeValue, l)), n || gi(a, !0);
          } else
            n = Yc(n).createTextNode(
              o
            ), n[xt] = a, a.stateNode = n;
        }
        return st(a), null;
      case 31:
        if (l = a.memoizedState, n === null || n.memoizedState !== null) {
          if (o = $u(a), l !== null) {
            if (n === null) {
              if (!o) throw Error(i(318));
              if (n = a.memoizedState, n = n !== null ? n.dehydrated : null, !n) throw Error(i(557));
              n[xt] = a;
            } else
              El(), (a.flags & 128) === 0 && (a.memoizedState = null), a.flags |= 4;
            st(a), n = !1;
          } else
            l = cv(), n !== null && n.memoizedState !== null && (n.memoizedState.hydrationErrors = l), n = !0;
          if (!n)
            return a.flags & 256 ? (Zn(a), a) : (Zn(a), null);
          if ((a.flags & 128) !== 0)
            throw Error(i(558));
        }
        return st(a), null;
      case 13:
        if (o = a.memoizedState, n === null || n.memoizedState !== null && n.memoizedState.dehydrated !== null) {
          if (s = $u(a), o !== null && o.dehydrated !== null) {
            if (n === null) {
              if (!s) throw Error(i(318));
              if (s = a.memoizedState, s = s !== null ? s.dehydrated : null, !s) throw Error(i(317));
              s[xt] = a;
            } else
              El(), (a.flags & 128) === 0 && (a.memoizedState = null), a.flags |= 4;
            st(a), s = !1;
          } else
            s = cv(), n !== null && n.memoizedState !== null && (n.memoizedState.hydrationErrors = s), s = !0;
          if (!s)
            return a.flags & 256 ? (Zn(a), a) : (Zn(a), null);
        }
        return Zn(a), (a.flags & 128) !== 0 ? (a.lanes = l, a) : (l = o !== null, n = n !== null && n.memoizedState !== null, l && (o = a.child, s = null, o.alternate !== null && o.alternate.memoizedState !== null && o.alternate.memoizedState.cachePool !== null && (s = o.alternate.memoizedState.cachePool.pool), h = null, o.memoizedState !== null && o.memoizedState.cachePool !== null && (h = o.memoizedState.cachePool.pool), h !== s && (o.flags |= 2048)), l !== n && l && (a.child.flags |= 8192), Vf(a, a.updateQueue), st(a), null);
      case 4:
        return ni(), n === null && zm(a.stateNode.containerInfo), a.flags |= 67108864, st(a), null;
      case 10:
        return za(a.type), st(a), null;
      case 19:
        if (wv(a), o = a.memoizedState, o === null) return st(a), null;
        if (s = (a.flags & 128) !== 0, h = o.rendering, h === null)
          if (s) Rc(o, !1);
          else {
            if (Tt !== 0 || n !== null && (n.flags & 128) !== 0)
              for (n = a.child; n !== null; ) {
                if (h = Df(n), h !== null) {
                  for (a.flags |= 128, Rc(o, !1), n = h.updateQueue, a.updateQueue = n, Vf(a, n), a.subtreeFlags = 0, n = l, l = a.child; l !== null; )
                    gb(l, n), l = l.sibling;
                  return Mc(
                    a,
                    sn.current & 1 | 2
                  ), ze && Da(a, o.treeForkCount), a.child;
                }
                n = n.sibling;
              }
            o.tail !== null && On() > ad && (a.flags |= 128, s = !0, Rc(o, !1), a.lanes = 4194304);
          }
        else {
          if (!s)
            if (n = Df(h), n !== null) {
              if (a.flags |= 128, s = !0, n = n.updateQueue, a.updateQueue = n, Vf(a, n), Rc(o, !0), o.tail === null && o.tailMode !== "collapsed" && o.tailMode !== "visible" && !h.alternate && !ze)
                return st(a), null;
            } else
              2 * On() - o.renderingStartTime > ad && l !== 536870912 && (a.flags |= 128, s = !0, Rc(o, !1), a.lanes = 4194304);
          o.isBackwards ? (h.sibling = a.child, a.child = h) : (n = o.last, n !== null ? n.sibling = h : a.child = h, o.last = h);
        }
        if (o.tail !== null) {
          n = o.tail;
          e: {
            for (l = n; l !== null; ) {
              if (l.alternate !== null) {
                l = !1;
                break e;
              }
              l = l.sibling;
            }
            l = !0;
          }
          return o.rendering = n, o.tail = n.sibling, o.renderingStartTime = On(), n.sibling = null, h = sn.current, h = s ? h & 1 | 2 : h & 1, o.tailMode === "visible" || o.tailMode === "collapsed" || !l || ze ? Mc(a, h) : (l = h, qe(cn, a), qe(sn, l), _n === null && (_n = a)), ze && Da(a, o.treeForkCount), n;
        }
        return st(a), null;
      case 22:
      case 23:
        return Zn(a), xv(), o = a.memoizedState !== null, n !== null ? n.memoizedState !== null !== o && (a.flags |= 8192) : o && (a.flags |= 8192), o ? (l & 536870912) !== 0 && (a.flags & 128) === 0 && (st(a), a.subtreeFlags & 6 && (a.flags |= 8192)) : st(a), l = a.updateQueue, l !== null && Vf(a, l.retryQueue), l = null, n !== null && n.memoizedState !== null && n.memoizedState.cachePool !== null && (l = n.memoizedState.cachePool.pool), o = null, a.memoizedState !== null && a.memoizedState.cachePool !== null && (o = a.memoizedState.cachePool.pool), o !== l && (a.flags |= 2048), n !== null && et(Nl), null;
      case 24:
        return l = null, n !== null && (l = n.memoizedState.cache), a.memoizedState.cache !== l && (a.flags |= 2048), za(It), st(a), null;
      case 25:
        return null;
      case 30:
        return a.flags |= 33554432, st(a), null;
    }
    throw Error(i(156, a.tag));
  }
  function H4(n, a) {
    switch (uv(a), a.tag) {
      case 1:
        return n = a.flags, n & 65536 ? (a.flags = n & -65537 | 128, a) : null;
      case 3:
        return za(It), ni(), n = a.flags, (n & 65536) !== 0 && (n & 128) === 0 ? (a.flags = n & -65537 | 128, a) : null;
      case 26:
      case 27:
      case 5:
        return yu(a), null;
      case 31:
        if (a.memoizedState !== null) {
          if (Zn(a), a.alternate === null)
            throw Error(i(340));
          El();
        }
        return n = a.flags, n & 65536 ? (a.flags = n & -65537 | 128, a) : null;
      case 13:
        if (Zn(a), n = a.memoizedState, n !== null && n.dehydrated !== null) {
          if (a.alternate === null)
            throw Error(i(340));
          El();
        }
        return n = a.flags, n & 65536 ? (a.flags = n & -65537 | 128, a) : null;
      case 19:
        return wv(a), n = a.flags, n & 65536 ? (a.flags = n & -65537 | 128, n = a.memoizedState, n !== null && (n.rendering = null, n.tail = null), a.flags |= 4, a) : null;
      case 4:
        return ni(), null;
      case 10:
        return za(a.type), null;
      case 22:
      case 23:
        return Zn(a), xv(), n !== null && et(Nl), n = a.flags, n & 65536 ? (a.flags = n & -65537 | 128, a) : null;
      case 24:
        return za(It), null;
      case 25:
        return null;
      default:
        return null;
    }
  }
  function Y2(n, a) {
    switch (uv(a), a.tag) {
      case 3:
        za(It), ni();
        break;
      case 26:
      case 27:
      case 5:
        yu(a);
        break;
      case 4:
        ni();
        break;
      case 31:
        a.memoizedState !== null && Zn(a);
        break;
      case 13:
        Zn(a);
        break;
      case 19:
        wv(a);
        break;
      case 10:
        za(a.type);
        break;
      case 22:
      case 23:
        Zn(a), xv(), n !== null && et(Nl);
        break;
      case 24:
        za(It);
    }
  }
  function Pc(n, a) {
    try {
      var l = a.updateQueue, o = l !== null ? l.lastEffect : null;
      if (o !== null) {
        var s = o.next;
        l = s;
        do {
          if ((l.tag & n) === n) {
            o = void 0;
            var h = l.create, b = l.inst;
            o = h(), b.destroy = o;
          }
          l = l.next;
        } while (l !== s);
      }
    } catch (O) {
      Je(a, a.return, O);
    }
  }
  function Ai(n, a, l) {
    try {
      var o = a.updateQueue, s = o !== null ? o.lastEffect : null;
      if (s !== null) {
        var h = s.next;
        o = h;
        do {
          if ((o.tag & n) === n) {
            var b = o.inst, O = b.destroy;
            if (O !== void 0) {
              b.destroy = void 0, s = a;
              var T = l, k = O;
              try {
                k();
              } catch (V) {
                Je(
                  s,
                  T,
                  V
                );
              }
            }
          }
          o = o.next;
        } while (o !== h);
      }
    } catch (V) {
      Je(a, a.return, V);
    }
  }
  function V2(n) {
    var a = n.updateQueue;
    if (a !== null) {
      var l = n.stateNode;
      try {
        Pb(a, l);
      } catch (o) {
        Je(n, n.return, o);
      }
    }
  }
  function K2(n, a, l) {
    l.props = Pl(
      n.type,
      n.memoizedProps
    ), l.state = n.memoizedState;
    try {
      l.componentWillUnmount();
    } catch (o) {
      Je(n, a, o);
    }
  }
  function na(n, a) {
    try {
      var l = n.ref;
      if (l !== null) {
        switch (n.tag) {
          case 26:
          case 27:
          case 5:
            var o = n.stateNode;
            break;
          case 30:
            var s = n.stateNode, h = Ca(n.memoizedProps, s);
            (s.ref === null || s.ref.name !== h) && (s.ref = ex(h)), o = s.ref;
            break;
          case 7:
            if (n.stateNode === null) {
              var b = new er(n);
              p(
                n.child,
                !1,
                ND,
                b,
                void 0,
                void 0
              ), n.stateNode = b;
            }
            o = n.stateNode;
            break;
          default:
            o = n.stateNode;
        }
        typeof l == "function" ? n.refCleanup = l(o) : l.current = o;
      }
    } catch (O) {
      Je(n, a, O);
    }
  }
  function fn(n, a) {
    var l = n.ref, o = n.refCleanup;
    if (l !== null)
      if (typeof o == "function")
        try {
          o();
        } catch (s) {
          Je(n, a, s);
        } finally {
          n.refCleanup = null, n = n.alternate, n != null && (n.refCleanup = null);
        }
      else if (typeof l == "function")
        try {
          l(null);
        } catch (s) {
          Je(n, a, s);
        }
      else l.current = null;
  }
  function Kf(n, a) {
    if ((n.tag === 5 || n.tag === 27 || n.tag === 6) && n.alternate === null && a !== null)
      for (var l = 0; l < a.length; l++)
        lx(
          n.stateNode,
          a[l]
        );
  }
  function X2(n) {
    for (var a = n.return; a !== null && (em(a) && lx(n.stateNode, a.stateNode), !Wv(a)); )
      a = a.return;
  }
  function Uc(n) {
    for (var a = n.return; a !== null && (em(a) && DD(n.stateNode, a.stateNode), !Wv(a)); )
      a = a.return;
  }
  function Wv(n) {
    return n.tag === 5 || n.tag === 3 || n.tag === 27;
  }
  function em(n) {
    return n && n.tag === 7 && n.stateNode !== null;
  }
  function tm(n) {
    var a = n.type, l = n.memoizedProps, o = n.stateNode;
    try {
      e: switch (a) {
        case "button":
        case "input":
        case "select":
        case "textarea":
          l.autoFocus && o.focus();
          break e;
        case "img":
          l.src ? o.src = l.src : l.srcSet && (o.srcset = l.srcSet);
      }
    } catch (s) {
      Je(n, n.return, s);
    }
  }
  function nm(n, a, l) {
    try {
      var o = n.stateNode;
      dD(o, n.type, l, a), o[an] = a;
    } catch (s) {
      Je(n, n.return, s);
    }
  }
  function Z2(n) {
    return n.tag === 5 || n.tag === 3 || n.tag === 26 || n.tag === 27 && zi(n.type) || n.tag === 4;
  }
  function rm(n) {
    e: for (; ; ) {
      for (; n.sibling === null; ) {
        if (n.return === null || Z2(n.return)) return null;
        n = n.return;
      }
      for (n.sibling.return = n.return, n = n.sibling; n.tag !== 5 && n.tag !== 6 && n.tag !== 18; ) {
        if (n.tag === 27 && zi(n.type) || n.flags & 2 || n.child === null || n.tag === 4) continue e;
        n.child.return = n, n = n.child;
      }
      if (!(n.flags & 2)) return n.stateNode;
    }
  }
  function am(n, a, l, o) {
    var s = n.tag;
    if (s === 5 || s === 6)
      s = n.stateNode, a ? (l.nodeType === 9 ? l.body : l.nodeName === "HTML" ? l.ownerDocument.body : l).insertBefore(s, a) : (a = l.nodeType === 9 ? l.body : l.nodeName === "HTML" ? l.ownerDocument.body : l, a.appendChild(s), l = l._reactRootContainer, l != null || a.onclick !== null || (a.onclick = An)), Kf(n, o), xe = !0;
    else if (s !== 4 && (s === 27 && (Kf(n, o), o = null, zi(n.type) && (l = n.stateNode, a = null)), n = n.child, n !== null))
      for (am(
        n,
        a,
        l,
        o
      ), n = n.sibling; n !== null; )
        am(
          n,
          a,
          l,
          o
        ), n = n.sibling;
  }
  function Xf(n, a, l, o) {
    var s = n.tag;
    if (s === 5 || s === 6)
      s = n.stateNode, a ? l.insertBefore(s, a) : l.appendChild(s), Kf(n, o), xe = !0;
    else if (s !== 4 && (s === 27 && (Kf(n, o), o = null, zi(n.type) && (l = n.stateNode)), n = n.child, n !== null))
      for (Xf(
        n,
        a,
        l,
        o
      ), n = n.sibling; n !== null; )
        Xf(
          n,
          a,
          l,
          o
        ), n = n.sibling;
  }
  function Q2(n) {
    var a = n.stateNode, l = n.memoizedProps;
    try {
      for (var o = n.type, s = a.attributes; s.length; )
        a.removeAttributeNode(s[0]);
      dn(a, o, l), a[xt] = n, a[an] = l;
    } catch (h) {
      Je(n, n.return, h);
    }
  }
  var Zf = !1, Qn = null;
  function F2(n) {
    (n.tag === 30 || (n.subtreeFlags & 33554432) !== 0) && (Zf = !0);
  }
  var ra = null;
  function J2() {
    var n = ra;
    return ra = null, n;
  }
  var In = 0;
  function Qu(n, a, l, o, s) {
    return In = 0, W2(
      n.child,
      a,
      l,
      o,
      s
    );
  }
  function W2(n, a, l, o, s) {
    for (var h = !1; n !== null; ) {
      if (n.tag === 5) {
        var b = n.stateNode;
        if (o !== null) {
          var O = Bm(b);
          o.push(O), O.view && (h = !0);
        } else
          h || Bm(b).view && (h = !0);
        Zf = !0, J_(
          b,
          In === 0 ? a : a + "_" + In,
          l
        ), In++;
      } else (n.tag !== 22 || n.memoizedState === null) && (n.tag === 30 && s || W2(
        n.child,
        a,
        l,
        o,
        s
      ) && (h = !0));
      n = n.sibling;
    }
    return h;
  }
  function aa(n, a) {
    for (; n !== null; )
      n.tag === 5 ? W_(n.stateNode, n.memoizedProps) : (n.tag !== 22 || n.memoizedState === null) && (n.tag === 30 && a || aa(
        n.child,
        a
      )), n = n.sibling;
  }
  function Qf(n) {
    if ((n.subtreeFlags & 18874368) !== 0)
      for (n = n.child; n !== null; ) {
        if ((n.tag !== 22 || n.memoizedState === null) && (Qf(n), n.tag === 30 && (n.flags & 18874368) !== 0 && n.stateNode.paired)) {
          var a = n.memoizedProps;
          if (a.name == null || a.name === "auto")
            throw Error(i(544));
          var l = a.name;
          a = Ma(a.default, a.share), a !== "none" && (Qu(
            n,
            l,
            a,
            null,
            !1
          ) || aa(n.child, !1));
        }
        n = n.sibling;
      }
  }
  function im(n, a) {
    if (n.tag === 30) {
      var l = n.stateNode, o = n.memoizedProps, s = Ca(o, l), h = Ma(
        o.default,
        l.paired ? o.share : o.enter
      );
      h !== "none" ? Qu(n, s, h, null, !1) ? (Qf(n), l.paired || a || ao(n, o.onEnter)) : aa(n.child, !1) : Qf(n);
    } else if ((n.subtreeFlags & 33554432) !== 0)
      for (n = n.child; n !== null; )
        im(n, a), n = n.sibling;
    else Qf(n);
  }
  function lm(n) {
    if (Qn !== null && Qn.size !== 0) {
      var a = Qn;
      if ((n.subtreeFlags & 18874368) !== 0)
        for (n = n.child; n !== null; ) {
          if (n.tag !== 22 || n.memoizedState === null) {
            if (n.tag === 30 && (n.flags & 18874368) !== 0) {
              var l = n.memoizedProps, o = l.name;
              if (o != null && o !== "auto") {
                var s = a.get(o);
                if (s !== void 0) {
                  var h = Ma(
                    l.default,
                    l.share
                  );
                  if (h !== "none" && (Qu(
                    n,
                    o,
                    h,
                    null,
                    !1
                  ) ? (h = n.stateNode, s.paired = h, h.paired = s, ao(n, l.onShare)) : aa(n.child, !1)), a.delete(o), a.size === 0) break;
                }
              }
            }
            lm(n);
          }
          n = n.sibling;
        }
    }
  }
  function um(n) {
    if (n.tag === 30) {
      var a = n.memoizedProps, l = Ca(a, n.stateNode), o = Qn !== null ? Qn.get(l) : void 0, s = Ma(
        a.default,
        o !== void 0 ? a.share : a.exit
      );
      s !== "none" && (Qu(n, l, s, null, !1) ? o !== void 0 ? (s = n.stateNode, o.paired = s, s.paired = o, Qn.delete(l), ao(n, a.onShare)) : ao(n, a.onExit) : aa(n.child, !1)), Qn !== null && lm(n);
    } else if ((n.subtreeFlags & 33554432) !== 0)
      for (n = n.child; n !== null; )
        um(n), n = n.sibling;
    else
      Qn !== null && lm(n);
  }
  function e_(n) {
    for (n = n.child; n !== null; ) {
      if (n.tag === 30) {
        var a = n.memoizedProps, l = Ca(a, n.stateNode);
        a = Ma(a.default, a.update), n.flags &= -5, a !== "none" && Qu(
          n,
          l,
          a,
          n.memoizedState = [],
          !1
        );
      } else
        (n.subtreeFlags & 33554432) !== 0 && e_(n);
      n = n.sibling;
    }
  }
  function om(n) {
    if ((n.subtreeFlags & 18874368) !== 0)
      for (n = n.child; n !== null; ) {
        if (n.tag !== 22 || n.memoizedState === null) {
          if (n.tag === 30 && (n.flags & 18874368) !== 0) {
            var a = n.stateNode;
            a.paired !== null && (a.paired = null, aa(n.child, !1));
          }
          om(n);
        }
        n = n.sibling;
      }
  }
  function Ff(n) {
    if (n.tag === 30)
      n.stateNode.paired = null, aa(n.child, !1), om(n);
    else if ((n.subtreeFlags & 33554432) !== 0)
      for (n = n.child; n !== null; )
        Ff(n), n = n.sibling;
    else om(n);
  }
  function t_(n) {
    for (n = n.child; n !== null; )
      n.tag === 30 ? aa(n.child, !1) : (n.subtreeFlags & 33554432) !== 0 && t_(n), n = n.sibling;
  }
  function cm(n, a, l, o, s, h, b) {
    for (var O = !1; a !== null; ) {
      if (a.tag === 5) {
        var T = a.stateNode;
        if (h !== null && In < h.length) {
          var k = h[In], V = Bm(T);
          (k.view || V.view) && (O = !0);
          var Q;
          if (Q = (n.flags & 4) === 0)
            if (V.clip) Q = !0;
            else {
              Q = k.rect;
              var I = V.rect;
              Q = Q.y !== I.y || Q.x !== I.x || Q.height !== I.height || Q.width !== I.width;
            }
          Q && (n.flags |= 4), V.abs ? V = !k.abs : (k = k.rect, V = V.rect, V = k.height !== V.height || k.width !== V.width), V && (n.flags |= 32);
        } else n.flags |= 32;
        (n.flags & 4) !== 0 && J_(
          T,
          In === 0 ? l : l + "_" + In,
          s
        ), O && (n.flags & 4) !== 0 || (ra === null && (ra = []), ra.push(
          T,
          In === 0 ? o : o + "_" + In,
          a.memoizedProps
        )), In++;
      } else (a.tag !== 22 || a.memoizedState === null) && (a.tag === 30 && b ? n.flags |= a.flags & 32 : cm(
        n,
        a.child,
        l,
        o,
        s,
        h,
        b
      ) && (O = !0));
      a = a.sibling;
    }
    return O;
  }
  function n_(n, a) {
    for (n = n.child; n !== null; ) {
      if (n.tag === 30) {
        var l = n.memoizedProps, o = n.stateNode, s = Ca(l, o), h = Ma(l.default, l.update), b;
        b = n.memoizedState, n.memoizedState = null, o = n;
        var O = n.child;
        In = 0, s = cm(
          o,
          O,
          s,
          s,
          h,
          b,
          !1
        ), (n.flags & 4) !== 0 && s && ao(n, l.onUpdate);
      } else
        (n.subtreeFlags & 33554432) !== 0 && n_(n);
      n = n.sibling;
    }
  }
  var Ft = !1, Ze = !1, ia = !1, sm = !1, r_ = typeof WeakSet == "function" ? WeakSet : Set, Jt = null, la = !1, Ic = !1, Jf = !1, fm = !1;
  function B4(n, a, l) {
    if (n = n.containerInfo, Um = mo, n = ub(n), F0(n)) {
      if ("selectionStart" in n)
        var o = {
          start: n.selectionStart,
          end: n.selectionEnd
        };
      else
        e: {
          o = (o = n.ownerDocument) && o.defaultView || window;
          var s = o.getSelection && o.getSelection();
          if (s && s.rangeCount !== 0) {
            o = s.anchorNode;
            var h = s.anchorOffset, b = s.focusNode;
            s = s.focusOffset;
            try {
              o.nodeType, b.nodeType;
            } catch {
              o = null;
              break e;
            }
            var O = 0, T = -1, k = -1, V = 0, Q = 0, I = n, B = null;
            t: for (; ; ) {
              for (var oe; I !== o || h !== 0 && I.nodeType !== 3 || (T = O + h), I !== b || s !== 0 && I.nodeType !== 3 || (k = O + s), I.nodeType === 3 && (O += I.nodeValue.length), (oe = I.firstChild) !== null; )
                B = I, I = oe;
              for (; ; ) {
                if (I === n) break t;
                if (B === o && ++V === h && (T = O), B === b && ++Q === s && (k = O), (oe = I.nextSibling) !== null) break;
                I = B, B = I.parentNode;
              }
              I = oe;
            }
            o = T === -1 || k === -1 ? null : { start: T, end: k };
          } else o = null;
        }
      o = o || { start: 0, end: 0 };
    } else o = null;
    for (Im = { focusedElem: n, selectionRange: o }, mo = !1, l = (l & 335544064) === l, Jt = a, a = l ? 9270 : 1024; Jt !== null; ) {
      if (n = Jt, l && (o = n.deletions, o !== null))
        for (h = 0; h < o.length; h++)
          l && um(o[h]);
      if (n.alternate === null && (n.flags & 2) !== 0)
        l && F2(n), Wf(l);
      else {
        if (n.tag === 22) {
          if (o = n.alternate, n.memoizedState !== null) {
            o !== null && o.memoizedState === null && l && um(o), Wf(l);
            continue;
          } else if (o !== null && o.memoizedState !== null) {
            l && F2(n), Wf(l);
            continue;
          }
        }
        o = n.child, (n.subtreeFlags & a) !== 0 && o !== null ? (o.return = n, Jt = o) : (l && e_(n), Wf(l));
      }
    }
    Qn = null;
  }
  function Wf(n) {
    for (; Jt !== null; ) {
      var a = Jt, l = n, o = a.alternate, s = a.flags;
      switch (a.tag) {
        case 0:
        case 11:
        case 15:
          break;
        case 1:
          if ((s & 1024) !== 0 && o !== null) {
            l = void 0, s = o.memoizedProps, o = o.memoizedState;
            var h = a.stateNode;
            try {
              var b = Pl(
                a.type,
                s
              );
              l = h.getSnapshotBeforeUpdate(
                b,
                o
              ), h.__reactInternalSnapshotBeforeUpdate = l;
            } catch (O) {
              Je(a, a.return, O);
            }
          }
          break;
        case 3:
          if ((s & 1024) !== 0) {
            if (o = a.stateNode.containerInfo, l = o.nodeType, l === 9)
              Gm(o);
            else if (l === 1)
              switch (o.nodeName) {
                case "HEAD":
                case "HTML":
                case "BODY":
                  Gm(o);
                  break;
                default:
                  o.textContent = "";
              }
          }
          break;
        case 5:
        case 26:
        case 27:
        case 6:
        case 4:
        case 17:
          break;
        case 30:
          l && o !== null && (l = Ca(
            o.memoizedProps,
            o.stateNode
          ), s = a.memoizedProps, s = Ma(s.default, s.update), s !== "none" && Qu(
            o,
            l,
            s,
            o.memoizedState = [],
            !0
          ));
          break;
        default:
          if ((s & 1024) !== 0) throw Error(i(163));
      }
      if (o = a.sibling, o !== null) {
        o.return = a.return, Jt = o;
        break;
      }
      Jt = a.return;
    }
  }
  function a_(n, a, l) {
    var o = l.flags;
    switch (l.tag) {
      case 0:
      case 11:
      case 15:
        ua(n, l), o & 4 && Pc(5, l);
        break;
      case 1:
        if (ua(n, l), o & 4)
          if (n = l.stateNode, a === null)
            try {
              n.componentDidMount();
            } catch (b) {
              Je(l, l.return, b);
            }
          else {
            var s = Pl(
              l.type,
              a.memoizedProps
            );
            a = a.memoizedState;
            try {
              n.componentDidUpdate(
                s,
                a,
                n.__reactInternalSnapshotBeforeUpdate
              );
            } catch (b) {
              Je(
                l,
                l.return,
                b
              );
            }
          }
        o & 64 && V2(l), o & 512 && na(l, l.return);
        break;
      case 3:
        if (ua(n, l), o & 64 && (n = l.updateQueue, n !== null)) {
          if (a = null, l.child !== null)
            switch (l.child.tag) {
              case 27:
              case 5:
                a = l.child.stateNode;
                break;
              case 1:
                a = l.child.stateNode;
            }
          try {
            Pb(n, a);
          } catch (b) {
            Je(l, l.return, b);
          }
        }
        break;
      case 27:
        a === null && o & 4 && Q2(l);
      case 26:
      case 5:
        ua(n, l), a === null && o & 4 && tm(l), o & 512 && na(l, l.return);
        break;
      case 12:
        ua(n, l);
        break;
      case 31:
        ua(n, l), o & 4 && o_(n, l);
        break;
      case 13:
        ua(n, l), o & 4 && c_(n, l), o & 64 && (n = l.memoizedState, n !== null && (n = n.dehydrated, n !== null && (l = W4.bind(
          null,
          l
        ), RD(n, l))));
        break;
      case 22:
        if (o = l.memoizedState !== null || Ft, !o) {
          var h = a !== null && a.memoizedState !== null || Ze;
          a = Ft, s = Ze, Ft = o, (Ze = h) && !s ? (o = 2, (l.subtreeFlags & 8772) !== 0 && (o |= 1), Br(
            n,
            l,
            o
          )) : ua(n, l), Ft = a, Ze = s;
        }
        break;
      case 30:
        ua(n, l), o & 512 && na(l, l.return);
        break;
      case 7:
        o & 512 && na(l, l.return);
      default:
        ua(n, l);
    }
  }
  function dm(n, a) {
    for (n = n.child; n !== null; )
      i_(n, a), n = n.sibling;
  }
  function i_(n, a) {
    switch (n.tag) {
      case 5:
      case 26:
        try {
          var l = n.stateNode;
          if (a) {
            var o = l.style;
            typeof o.setProperty == "function" ? o.setProperty("display", "none", "important") : o.display = "none";
          } else {
            var s = n.stateNode, h = n.memoizedProps.style, b = h != null && h.hasOwnProperty("display") ? h.display : null;
            s.style.display = b == null || typeof b == "boolean" ? "" : ("" + b).trim();
          }
        } catch (T) {
          Je(n, n.return, T);
        }
        hm(n, a);
        break;
      case 6:
        try {
          n.stateNode.nodeValue = a ? "" : n.memoizedProps, xe = !0;
        } catch (T) {
          Je(n, n.return, T);
        }
        break;
      case 18:
        try {
          var O = n.stateNode;
          a ? F_(O, !0) : F_(n.stateNode, !1);
        } catch (T) {
          Je(n, n.return, T);
        }
        break;
      case 22:
      case 23:
        n.memoizedState === null && dm(n, a);
        break;
      default:
        dm(n, a);
    }
  }
  function hm(n, a) {
    if (n.subtreeFlags & 67108864)
      for (n = n.child; n !== null; ) {
        e: {
          var l = n, o = a;
          switch (l.tag) {
            case 4:
              i_(l, o);
              break e;
            case 22:
              l.memoizedState === null && hm(l, o);
              break e;
            default:
              hm(l, o);
          }
        }
        n = n.sibling;
      }
  }
  function l_(n) {
    var a = n.alternate;
    a !== null && (n.alternate = null, l_(a)), n.child = null, n.deletions = null, n.sibling = null, n.tag === 5 && (a = n.stateNode, a !== null && Nu(a)), n.stateNode = null, n.return = null, n.dependencies = null, n.memoizedProps = null, n.memoizedState = null, n.pendingProps = null, n.stateNode = null, n.updateQueue = null;
  }
  var gt = null, Ln = !1;
  function kr(n, a, l) {
    for (l = l.child; l !== null; )
      u_(n, a, l), l = l.sibling;
  }
  function u_(n, a, l) {
    if (yn && typeof yn.onCommitFiberUnmount == "function")
      try {
        yn.onCommitFiberUnmount(ai, l);
      } catch {
      }
    switch (l.tag) {
      case 26:
        Ze || fn(l, a), kr(
          n,
          a,
          l
        ), l.memoizedState ? l.memoizedState.count-- : l.stateNode && !Ze && (l = l.stateNode, l.parentNode.removeChild(l));
        break;
      case 27:
        Ze || fn(l, a), Uc(l);
        var o = gt, s = Ln;
        zi(l.type) && (gt = l.stateNode, Ln = !1), kr(
          n,
          a,
          l
        ), fx(
          l.stateNode,
          l.type,
          l.memoizedProps
        ), gt = o, Ln = s;
        break;
      case 5:
        Ze || fn(l, a), Uc(l);
      case 6:
        if (l.tag === 6 && Uc(l), o = gt, s = Ln, gt = null, kr(
          n,
          a,
          l
        ), gt = o, Ln = s, gt !== null)
          if (Ln)
            try {
              (gt.nodeType === 9 ? gt.body : gt.nodeName === "HTML" ? gt.ownerDocument.body : gt).removeChild(l.stateNode), xe = !0;
            } catch (h) {
              Je(
                l,
                a,
                h
              );
            }
          else
            try {
              gt.removeChild(l.stateNode), xe = !0;
            } catch (h) {
              Je(
                l,
                a,
                h
              );
            }
        break;
      case 18:
        gt !== null && (Ln ? (n = gt, Q_(
          n.nodeType === 9 ? n.body : n.nodeName === "HTML" ? n.ownerDocument.body : n,
          l.stateNode
        ), po(n)) : Q_(gt, l.stateNode));
        break;
      case 4:
        o = gt, s = Ln, gt = l.stateNode.containerInfo, Ln = !0, kr(
          n,
          a,
          l
        ), gt = o, Ln = s;
        break;
      case 0:
      case 11:
      case 14:
      case 15:
        Ai(2, l, a), Ze || Ai(4, l, a), kr(
          n,
          a,
          l
        );
        break;
      case 1:
        Ze || (fn(l, a), o = l.stateNode, typeof o.componentWillUnmount == "function" && K2(
          l,
          a,
          o
        )), kr(
          n,
          a,
          l
        );
        break;
      case 21:
        kr(
          n,
          a,
          l
        );
        break;
      case 22:
        Ze = (o = Ze) || l.memoizedState !== null, kr(
          n,
          a,
          l
        ), Ze = o;
        break;
      case 30:
        fn(l, a), kr(
          n,
          a,
          l
        );
        break;
      case 7:
        Ze || fn(l, a), kr(
          n,
          a,
          l
        );
        break;
      default:
        kr(
          n,
          a,
          l
        );
    }
  }
  function o_(n, a) {
    if (a.memoizedState === null && (n = a.alternate, n !== null && (n = n.memoizedState, n !== null))) {
      n = n.dehydrated;
      try {
        po(n);
      } catch (l) {
        Je(a, a.return, l);
      }
    }
  }
  function c_(n, a) {
    if (a.memoizedState === null && (n = a.alternate, n !== null && (n = n.memoizedState, n !== null && (n = n.dehydrated, n !== null))))
      try {
        po(n);
      } catch (l) {
        Je(a, a.return, l);
      }
  }
  function $4(n) {
    switch (n.tag) {
      case 31:
      case 13:
      case 19:
        var a = n.stateNode;
        return a === null && (a = n.stateNode = new r_()), a;
      case 22:
        return n = n.stateNode, a = n._retryCache, a === null && (a = n._retryCache = new r_()), a;
      default:
        throw Error(i(435, n.tag));
    }
  }
  function ed(n, a) {
    var l = $4(n);
    a.forEach(function(o) {
      if (!l.has(o)) {
        l.add(o);
        var s = eD.bind(null, n, o);
        o.then(s, s);
      }
    });
  }
  function Mn(n, a, l) {
    var o = a.deletions;
    if (o !== null)
      for (var s = 0; s < o.length; s++) {
        var h = o[s], b = n, O = a, T = O;
        e: for (; T !== null; ) {
          switch (T.tag) {
            case 27:
              if (zi(T.type)) {
                gt = T.stateNode, Ln = !1;
                break e;
              }
              break;
            case 5:
              gt = T.stateNode, Ln = !1;
              break e;
            case 3:
            case 4:
              gt = T.stateNode.containerInfo, Ln = !0;
              break e;
          }
          T = T.return;
        }
        if (gt === null) throw Error(i(160));
        u_(b, O, h), gt = null, Ln = !1, b = h.alternate, b !== null && (b.return = null), h.return = null;
      }
    if (a.subtreeFlags & 13886)
      for (a = a.child; a !== null; )
        s_(a, n, l), a = a.sibling;
  }
  var Hr = null;
  function s_(n, a, l) {
    var o = n.alternate, s = n.flags;
    switch (n.tag) {
      case 0:
      case 11:
      case 14:
      case 15:
        if (s & 4 && (o = n.updateQueue, o = o !== null ? o.events : null, o !== null))
          for (var h = 0; h < o.length; h++) {
            var b = o[h];
            b.ref.impl = b.nextImpl;
          }
        Mn(a, n, l), Nn(n), s & 4 && (Ai(3, n, n.return), Pc(3, n), Ai(5, n, n.return));
        break;
      case 1:
        Mn(a, n, l), Nn(n), s & 512 && (Ze || o === null || fn(o, o.return)), s & 64 && Ft && (n = n.updateQueue, n !== null && (a = n.callbacks, a !== null && (l = n.shared.hiddenCallbacks, n.shared.hiddenCallbacks = l === null ? a : l.concat(a))));
        break;
      case 26:
        if (h = Hr, Mn(a, n, l), Nn(n), s & 512 && (Ze || o === null || fn(o, o.return)), s & 4)
          if (s = o !== null ? o.memoizedState : null, l = n.memoizedState, o === null)
            if (l === null)
              if (n.stateNode === null)
                if (Ft)
                  n.stateNode = K_(
                    n.type,
                    n.memoizedProps,
                    a.containerInfo,
                    n
                  );
                else {
                  e: {
                    a = n.type, l = n.memoizedProps, s = h.ownerDocument || h;
                    t: switch (a) {
                      case "title":
                        o = s.getElementsByTagName("title")[0], (!o || o[vl] || o[xt] || o.namespaceURI === "http://www.w3.org/2000/svg" || o.hasAttribute("itemprop")) && (o = s.createElement(a), s.head.insertBefore(
                          o,
                          s.querySelector("head > title")
                        )), dn(o, a, l), o[xt] = n, ne(o), a = o;
                        break e;
                      case "link":
                        if (h = gx(
                          "link",
                          "href",
                          s
                        ).get(a + (l.href || ""))) {
                          for (b = 0; b < h.length; b++)
                            if (o = h[b], o.getAttribute("href") === (l.href == null || l.href === "" ? null : l.href) && o.getAttribute("rel") === (l.rel == null ? null : l.rel) && o.getAttribute("title") === (l.title == null ? null : l.title) && o.getAttribute("crossorigin") === (l.crossOrigin == null ? null : l.crossOrigin)) {
                              h.splice(b, 1);
                              break t;
                            }
                        }
                        o = s.createElement(a), dn(o, a, l), s.head.appendChild(o);
                        break;
                      case "meta":
                        if (h = gx(
                          "meta",
                          "content",
                          s
                        ).get(a + (l.content || ""))) {
                          for (b = 0; b < h.length; b++)
                            if (o = h[b], o.getAttribute("content") === (l.content == null ? null : "" + l.content) && o.getAttribute("name") === (l.name == null ? null : l.name) && o.getAttribute("property") === (l.property == null ? null : l.property) && o.getAttribute("http-equiv") === (l.httpEquiv == null ? null : l.httpEquiv) && o.getAttribute("charset") === (l.charSet == null ? null : l.charSet)) {
                              h.splice(b, 1);
                              break t;
                            }
                        }
                        o = s.createElement(a), dn(o, a, l), s.head.appendChild(o);
                        break;
                      default:
                        throw Error(i(468, a));
                    }
                    o[xt] = n, ne(o), a = o;
                  }
                  n.stateNode = a;
                }
              else
                Ft || Fm(h, n.type, n.stateNode);
            else
              n.stateNode = px(
                h,
                l,
                n.memoizedProps
              );
          else
            s !== l ? (s === null ? (a = o.stateNode, a === null || Ze || a.parentNode.removeChild(a)) : s.count--, l === null ? Ft || Fm(h, n.type, n.stateNode) : px(h, l, n.memoizedProps)) : l === null && n.stateNode !== null && nm(
              n,
              n.memoizedProps,
              o.memoizedProps
            );
        break;
      case 27:
        Mn(a, n, l), Nn(n), s & 512 && (Ze || o === null || fn(o, o.return)), o !== null && s & 4 && nm(
          n,
          n.memoizedProps,
          o.memoizedProps
        );
        break;
      case 5:
        if (h = ia, ia = !1, Mn(a, n, l), ia = h, Nn(n), s & 512 && (Ze || o === null || fn(o, o.return)), n.flags & 32) {
          a = n.stateNode;
          try {
            En(a, ""), xe = !0;
          } catch (V) {
            Je(n, n.return, V);
          }
        }
        s & 4 && n.stateNode != null && (a = n.memoizedProps, nm(
          n,
          a,
          o !== null ? o.memoizedProps : a
        )), s & 1024 && (sm = !0);
        break;
      case 6:
        if (Mn(a, n, l), Nn(n), s & 4) {
          if (n.stateNode === null)
            throw Error(i(162));
          a = n.memoizedProps, l = n.stateNode;
          try {
            l.nodeValue = a, xe = !0;
          } catch (V) {
            Je(n, n.return, V);
          }
        }
        break;
      case 3:
        if (xe = !1, md = null, h = Hr, Hr = Vc(a.containerInfo), Mn(a, n, l), Hr = h, Nn(n), s & 4 && o !== null && o.memoizedState.isDehydrated)
          try {
            po(a.containerInfo);
          } catch (V) {
            Je(n, n.return, V);
          }
        sm && (sm = !1, f_(n)), xe = !1;
        break;
      case 4:
        s = ia, ia = Ft, o = $t(), h = Hr, Hr = Vc(
          n.stateNode.containerInfo
        ), Mn(a, n, l), Nn(n), Hr = h, xe && Ic && (Jf = !0), xe = o, ia = s;
        break;
      case 12:
        Mn(a, n, l), Nn(n);
        break;
      case 31:
        Mn(a, n, l), Nn(n), s & 4 && (a = n.updateQueue, a !== null && (n.updateQueue = null, ed(n, a)));
        break;
      case 13:
        Mn(a, n, l), Nn(n), n.child.flags & 8192 && n.memoizedState !== null != (o !== null && o.memoizedState !== null) && (rd = On()), s & 4 && (a = n.updateQueue, a !== null && (n.updateQueue = null, ed(n, a)));
        break;
      case 22:
        h = n.memoizedState !== null, b = o !== null && o.memoizedState !== null;
        var O = Ft, T = Ze, k = ia;
        Ft = O || h, ia = k || h, Ze = T || b, Mn(a, n, l), Ze = T, ia = k, Ft = O, Nn(n), s & 8192 && (a = n.stateNode, a._visibility = h ? a._visibility & -2 : a._visibility | 1, !h || o === null || b || Ft || Ze || (a = b || Ze, l = Ft, o = Ze, Ft = h || Ft, Ze = a, Ti(n, 2), Ft = l, Ze = o), !h && ia || dm(n, h)), s & 4 && (a = n.updateQueue, a !== null && (l = a.retryQueue, l !== null && (a.retryQueue = null, ed(n, l))));
        break;
      case 19:
        Mn(a, n, l), Nn(n), s & 4 && (a = n.updateQueue, a !== null && (n.updateQueue = null, ed(n, a)));
        break;
      case 30:
        s & 512 && (Ze || o === null || fn(o, o.return)), s = $t(), h = Ic, b = (l & 335544064) === l, O = n.memoizedProps, Ic = b && Ma(
          O.default,
          O.update
        ) !== "none", Mn(a, n, l), Nn(n), b && o !== null && xe && (n.flags |= 4), Ic = h, xe = s;
        break;
      case 21:
        break;
      case 7:
        s & 512 && (Ze || o === null || fn(o, o.return)), o && o.stateNode !== null && (o.stateNode._fragmentFiber = n);
      default:
        Mn(a, n, l), Nn(n);
    }
  }
  function Nn(n) {
    var a = n.flags;
    if (a & 2) {
      try {
        for (var l, o = n.return; o !== null; ) {
          if (Z2(o)) {
            l = o;
            break;
          }
          o = o.return;
        }
        o = null;
        for (var s = n.return; s !== null; ) {
          if (em(s)) {
            var h = s.stateNode;
            o === null ? o = [h] : o.push(h);
          }
          if (Wv(s)) break;
          s = s.return;
        }
        var b = o;
        if (l == null) throw Error(i(160));
        switch (l.tag) {
          case 27:
            var O = l.stateNode, T = rm(n);
            Xf(
              n,
              T,
              O,
              b
            );
            break;
          case 5:
            var k = l.stateNode;
            l.flags & 32 && (En(k, ""), l.flags &= -33);
            var V = rm(n);
            Xf(
              n,
              V,
              k,
              b
            );
            break;
          case 3:
          case 4:
            var Q = l.stateNode.containerInfo, I = rm(n);
            am(
              n,
              I,
              Q,
              b
            );
            break;
          default:
            throw Error(i(161));
        }
      } catch (B) {
        Je(n, n.return, B);
      }
      n.flags &= -3;
    }
    a & 4096 && (n.flags &= -4097);
  }
  function f_(n) {
    if (n.subtreeFlags & 1024)
      for (n = n.child; n !== null; ) {
        var a = n;
        f_(a), a.tag === 5 && a.flags & 1024 && (a = a.stateNode, mo = !0, a.reset(), mo = !1), n = n.sibling;
      }
  }
  function Fu(n, a) {
    if (a.subtreeFlags & 9270)
      for (a = a.child; a !== null; )
        d_(a, n), a = a.sibling;
    else n_(a);
  }
  function d_(n, a) {
    var l = n.alternate;
    if (l === null) im(n, !1);
    else
      switch (n.tag) {
        case 3:
          if (fm = la = !1, J2(), Fu(a, n), !la && !Jf) {
            if (n = ra, n !== null)
              for (var o = 0; o < n.length; o += 3) {
                l = n[o];
                var s = n[o + 1];
                W_(l, n[o + 2]), l = l.ownerDocument.documentElement, l !== null && l.animate(
                  { opacity: [0, 0], pointerEvents: ["none", "none"] },
                  {
                    duration: 0,
                    fill: "forwards",
                    pseudoElement: "::view-transition-group(" + s + ")"
                  }
                );
              }
            n = a.containerInfo, n = n.nodeType === 9 ? n.documentElement : n.ownerDocument.documentElement, n !== null && n.style.viewTransitionName === "" && (n.style.viewTransitionName = "none", n.animate(
              { opacity: [0, 0], pointerEvents: ["none", "none"] },
              {
                duration: 0,
                fill: "forwards",
                pseudoElement: "::view-transition-group(root)"
              }
            ), n.animate(
              { width: [0, 0], height: [0, 0] },
              {
                duration: 0,
                fill: "forwards",
                pseudoElement: "::view-transition"
              }
            )), fm = !0;
          }
          ra = null;
          break;
        case 5:
          Fu(a, n);
          break;
        case 4:
          o = la, la = !1, Fu(a, n), la && (Jf = !0), la = o;
          break;
        case 22:
          n.memoizedState === null && (l.memoizedState !== null ? im(n, !1) : Fu(a, n));
          break;
        case 30:
          o = la, s = J2(), la = !1, Fu(a, n), la && (n.flags |= 4);
          var h = n.memoizedProps, b = n.stateNode;
          a = Ca(h, b), b = Ca(l.memoizedProps, b);
          var O = Ma(h.default, h.update);
          O === "none" ? a = !1 : (h = l.memoizedState, l.memoizedState = null, l = n.child, In = 0, a = cm(
            n,
            l,
            a,
            b,
            O,
            h,
            !0
          ), In !== (h === null ? 0 : h.length) && (n.flags |= 32)), (n.flags & 4) !== 0 && a ? (ao(
            n,
            n.memoizedProps.onUpdate
          ), ra = s) : s !== null && (s.push.apply(s, ra), ra = s), la = (n.flags & 32) !== 0 ? !0 : o;
          break;
        default:
          Fu(a, n);
      }
  }
  function ua(n, a) {
    if (a.subtreeFlags & 8772)
      for (a = a.child; a !== null; )
        a_(n, a.alternate, a), a = a.sibling;
  }
  function Ti(n, a) {
    for (n = n.child; n !== null; ) {
      var l = n, o = a;
      switch (l.tag) {
        case 0:
        case 11:
        case 14:
        case 15:
          Ai(4, l, l.return), Ti(
            l,
            o
          );
          break;
        case 1:
          fn(l, l.return);
          var s = l.stateNode;
          typeof s.componentWillUnmount == "function" && K2(
            l,
            l.return,
            s
          ), Ti(
            l,
            o
          );
          break;
        case 27:
          (o & 2) !== 0 && fx(
            l.stateNode,
            l.type,
            l.memoizedProps
          );
        case 5:
          fn(l, l.return), l.tag !== 5 && l.tag !== 27 || Uc(l), Ti(
            l,
            o
          );
          break;
        case 6:
          Uc(l);
          break;
        case 26:
          fn(l, l.return), s = l.stateNode, l.memoizedState !== null || s === null || Ze || s.parentNode.removeChild(s), Ti(
            l,
            o
          );
          break;
        case 22:
          l.memoizedState === null && Ti(
            l,
            o
          );
          break;
        case 30:
          fn(l, l.return), Ti(
            l,
            o
          );
          break;
        case 7:
          fn(l, l.return);
        default:
          Ti(
            l,
            o
          );
      }
      n = n.sibling;
    }
  }
  function Br(n, a, l) {
    for (l = (a.subtreeFlags & 8772) !== 0 ? l : l & -2, a = a.child; a !== null; ) {
      var o = a.alternate, s = n, h = a, b = h.flags, O = (l & 1) !== 0;
      switch (h.tag) {
        case 0:
        case 11:
        case 15:
          Br(
            s,
            h,
            l
          ), Pc(4, h);
          break;
        case 1:
          if (Br(
            s,
            h,
            l
          ), o = h, s = o.stateNode, typeof s.componentDidMount == "function")
            try {
              s.componentDidMount();
            } catch (V) {
              Je(o, o.return, V);
            }
          if (o = h, s = o.updateQueue, s !== null) {
            var T = o.stateNode;
            try {
              var k = s.shared.hiddenCallbacks;
              if (k !== null)
                for (s.shared.hiddenCallbacks = null, s = 0; s < k.length; s++)
                  Rb(k[s], T);
            } catch (V) {
              Je(o, o.return, V);
            }
          }
          O && b & 64 && V2(h), na(h, h.return);
          break;
        case 27:
          (l & 2) !== 0 && Q2(h);
        case 5:
          h.tag !== 5 && h.tag !== 27 || X2(h), Br(
            s,
            h,
            l
          ), O && o === null && b & 4 && tm(h), na(h, h.return);
          break;
        case 6:
          X2(h);
          break;
        case 26:
          T = h.stateNode, h.memoizedState !== null || T === null || Ft || Fm(
            Vc(T.ownerDocument),
            h.type,
            T
          ), Br(
            s,
            h,
            l
          ), O && o === null && b & 4 && tm(h), na(h, h.return);
          break;
        case 12:
          Br(
            s,
            h,
            l
          );
          break;
        case 31:
          Br(
            s,
            h,
            l
          ), O && b & 4 && o_(s, h);
          break;
        case 13:
          Br(
            s,
            h,
            l
          ), O && b & 4 && c_(s, h);
          break;
        case 22:
          h.memoizedState === null && Br(
            s,
            h,
            l
          ), na(h, h.return);
          break;
        case 30:
          Br(
            s,
            h,
            l
          ), na(h, h.return);
          break;
        case 7:
          na(h, h.return);
        default:
          Br(
            s,
            h,
            l
          );
      }
      a = a.sibling;
    }
  }
  function vm(n, a) {
    var l = null;
    n !== null && n.memoizedState !== null && n.memoizedState.cachePool !== null && (l = n.memoizedState.cachePool.pool), n = null, a.memoizedState !== null && a.memoizedState.cachePool !== null && (n = a.memoizedState.cachePool.pool), n !== l && (n != null && n.refCount++, l != null && Sc(l));
  }
  function mm(n, a) {
    n = null, a.alternate !== null && (n = a.alternate.memoizedState.cache), a = a.memoizedState.cache, a !== n && (a.refCount++, n != null && Sc(n));
  }
  function _r(n, a, l, o) {
    var s = (l & 335544064) === l;
    if (a.subtreeFlags & (s ? 10262 : 10256))
      for (a = a.child; a !== null; )
        h_(
          n,
          a,
          l,
          o
        ), a = a.sibling;
    else s && t_(a);
  }
  function h_(n, a, l, o) {
    var s = (l & 335544064) === l;
    s && a.alternate === null && a.return !== null && a.return.alternate !== null && Ff(a);
    var h = a.flags;
    switch (a.tag) {
      case 0:
      case 11:
      case 15:
        _r(
          n,
          a,
          l,
          o
        ), h & 2048 && Pc(9, a);
        break;
      case 1:
        _r(
          n,
          a,
          l,
          o
        );
        break;
      case 3:
        _r(
          n,
          a,
          l,
          o
        ), s && fm && (n = n.containerInfo, n = n.nodeType === 9 ? n.body : n.nodeName === "HTML" ? n.ownerDocument.body : n, n.style.viewTransitionName === "root" && (n.style.viewTransitionName = ""), n = n.ownerDocument.documentElement, n !== null && n.style.viewTransitionName === "none" && (n.style.viewTransitionName = "")), h & 2048 && (h = null, a.alternate !== null && (h = a.alternate.memoizedState.cache), a = a.memoizedState.cache, a !== h && (a.refCount++, h != null && Sc(h)));
        break;
      case 12:
        if (h & 2048) {
          _r(
            n,
            a,
            l,
            o
          ), h = a.stateNode;
          try {
            var b = a.memoizedProps, O = b.id, T = b.onPostCommit;
            typeof T == "function" && T(
              O,
              a.alternate === null ? "mount" : "update",
              h.passiveEffectDuration,
              -0
            );
          } catch (k) {
            Je(a, a.return, k);
          }
        } else
          _r(
            n,
            a,
            l,
            o
          );
        break;
      case 31:
        _r(
          n,
          a,
          l,
          o
        );
        break;
      case 13:
        _r(
          n,
          a,
          l,
          o
        );
        break;
      case 23:
        break;
      case 22:
        b = a.stateNode, O = a.alternate, a.memoizedState !== null ? (s && O !== null && O.memoizedState === null && Ff(O), b._visibility & 2 ? _r(
          n,
          a,
          l,
          o
        ) : Lc(
          n,
          a
        )) : (s && O !== null && O.memoizedState !== null && Ff(a), b._visibility & 2 ? _r(
          n,
          a,
          l,
          o
        ) : (b._visibility |= 2, Ju(
          n,
          a,
          l,
          o,
          (a.subtreeFlags & 10256) !== 0 || !1
        ))), h & 2048 && vm(O, a);
        break;
      case 24:
        _r(
          n,
          a,
          l,
          o
        ), h & 2048 && mm(a.alternate, a);
        break;
      case 30:
        s && (h = a.alternate, h !== null && (aa(h.child, !0), aa(a.child, !0))), _r(
          n,
          a,
          l,
          o
        );
        break;
      default:
        _r(
          n,
          a,
          l,
          o
        );
    }
  }
  function Ju(n, a, l, o, s) {
    for (s = s && ((a.subtreeFlags & 10256) !== 0 || !1), a = a.child; a !== null; ) {
      var h = n, b = a, O = l, T = o, k = b.flags;
      switch (b.tag) {
        case 0:
        case 11:
        case 15:
          Ju(
            h,
            b,
            O,
            T,
            s
          ), Pc(8, b);
          break;
        case 23:
          break;
        case 22:
          var V = b.stateNode;
          b.memoizedState !== null ? V._visibility & 2 ? Ju(
            h,
            b,
            O,
            T,
            s
          ) : Lc(
            h,
            b
          ) : (V._visibility |= 2, Ju(
            h,
            b,
            O,
            T,
            s
          )), s && k & 2048 && vm(
            b.alternate,
            b
          );
          break;
        case 24:
          Ju(
            h,
            b,
            O,
            T,
            s
          ), s && k & 2048 && mm(b.alternate, b);
          break;
        default:
          Ju(
            h,
            b,
            O,
            T,
            s
          );
      }
      a = a.sibling;
    }
  }
  function Lc(n, a) {
    if (a.subtreeFlags & 10256)
      for (a = a.child; a !== null; ) {
        var l = n, o = a, s = o.flags;
        switch (o.tag) {
          case 22:
            Lc(l, o), s & 2048 && vm(
              o.alternate,
              o
            );
            break;
          case 24:
            Lc(l, o), s & 2048 && mm(o.alternate, o);
            break;
          default:
            Lc(l, o);
        }
        a = a.sibling;
      }
  }
  var Ul = 8192;
  function Il(n, a, l) {
    if (n.subtreeFlags & Ul)
      for (n = n.child; n !== null; )
        v_(
          n,
          a,
          l
        ), n = n.sibling;
  }
  function v_(n, a, l) {
    switch (n.tag) {
      case 26:
        Il(
          n,
          a,
          l
        ), n.flags & Ul && (n.memoizedState !== null ? XD(
          l,
          Hr,
          n.memoizedState,
          n.memoizedProps
        ) : (n = n.stateNode, (a & 335544128) === a && xx(l, n)));
        break;
      case 5:
        Il(
          n,
          a,
          l
        ), n.flags & Ul && (n = n.stateNode, (a & 335544128) === a && xx(l, n));
        break;
      case 3:
      case 4:
        var o = Hr;
        Hr = Vc(n.stateNode.containerInfo), Il(
          n,
          a,
          l
        ), Hr = o;
        break;
      case 22:
        n.memoizedState === null && (o = n.alternate, o !== null && o.memoizedState !== null ? (o = Ul, Ul = 16777216, Il(
          n,
          a,
          l
        ), Ul = o) : Il(
          n,
          a,
          l
        ));
        break;
      case 30:
        if ((n.flags & Ul) !== 0 && (o = n.memoizedProps.name, o != null && o !== "auto")) {
          var s = n.stateNode;
          s.paired = null, Qn === null && (Qn = /* @__PURE__ */ new Map()), Qn.set(o, s);
        }
        Il(
          n,
          a,
          l
        );
        break;
      default:
        Il(
          n,
          a,
          l
        );
    }
  }
  function m_(n) {
    var a = n.alternate;
    if (a !== null && (n = a.child, n !== null)) {
      a.child = null;
      do
        a = n.sibling, n.sibling = null, n = a;
      while (n !== null);
    }
  }
  function kc(n) {
    var a = n.deletions;
    if ((n.flags & 16) !== 0) {
      if (a !== null)
        for (var l = 0; l < a.length; l++) {
          var o = a[l];
          Jt = o, g_(
            o,
            n
          );
        }
      m_(n);
    }
    if (n.subtreeFlags & 10256)
      for (n = n.child; n !== null; )
        p_(n), n = n.sibling;
  }
  function p_(n) {
    switch (n.tag) {
      case 0:
      case 11:
      case 15:
        kc(n), n.flags & 2048 && Ai(9, n, n.return);
        break;
      case 3:
        kc(n);
        break;
      case 12:
        kc(n);
        break;
      case 22:
        var a = n.stateNode;
        n.memoizedState !== null && a._visibility & 2 && (n.return === null || n.return.tag !== 13) ? (a._visibility &= -3, td(n)) : kc(n);
        break;
      default:
        kc(n);
    }
  }
  function td(n) {
    var a = n.deletions;
    if ((n.flags & 16) !== 0) {
      if (a !== null)
        for (var l = 0; l < a.length; l++) {
          var o = a[l];
          Jt = o, g_(
            o,
            n
          );
        }
      m_(n);
    }
    for (n = n.child; n !== null; ) {
      switch (a = n, a.tag) {
        case 0:
        case 11:
        case 15:
          Ai(8, a, a.return), td(a);
          break;
        case 22:
          l = a.stateNode, l._visibility & 2 && (l._visibility &= -3, td(a));
          break;
        default:
          td(a);
      }
      n = n.sibling;
    }
  }
  function g_(n, a) {
    for (; Jt !== null; ) {
      var l = Jt;
      switch (l.tag) {
        case 0:
        case 11:
        case 15:
          Ai(8, l, a);
          break;
        case 23:
        case 22:
          if (l.memoizedState !== null && l.memoizedState.cachePool !== null) {
            var o = l.memoizedState.cachePool.pool;
            o != null && o.refCount++;
          }
          break;
        case 24:
          Sc(l.memoizedState.cache);
      }
      if (o = l.child, o !== null) o.return = l, Jt = o;
      else
        e: for (l = n; Jt !== null; ) {
          o = Jt;
          var s = o.sibling, h = o.return;
          if (l_(o), o === l) {
            Jt = null;
            break e;
          }
          if (s !== null) {
            s.return = h, Jt = s;
            break e;
          }
          Jt = h;
        }
    }
  }
  var q4 = {
    getCacheForType: function(n) {
      var a = on(It), l = a.data.get(n);
      return l === void 0 && (l = n(), a.data.set(n, l)), l;
    },
    cacheSignal: function() {
      return on(It).controller.signal;
    }
  }, G4 = typeof WeakMap == "function" ? WeakMap : Map, Ye = 0, ut = null, Re = null, Ue = 0, Fe = 0, Fn = null, Ci = !1, Wu = !1, pm = !1, La = 0, Tt = 0, Mi = 0, Ll = 0, nd = 0, Jn = 0, eo = 0, Hc = null, kn = null, gm = !1, rd = 0, y_ = 0, ad = 1 / 0, id = null, Ni = null, wt = 0, $r = null, kl = null, oa = 0, ym = 0, bm = null, b_ = null, to = null, no = null, ro = null, Bc = 0, ld = null;
  function Wn() {
    return (Ye & 2) !== 0 && Ue !== 0 ? Ue & -Ue : le.T !== null ? Mm() : hr();
  }
  function __() {
    if (Jn === 0)
      if ((Ue & 536870912) === 0 || ze) {
        var n = Wr;
        Wr <<= 1, (Wr & 3932160) === 0 && (Wr = 262144), Jn = n;
      } else Jn = 536870912;
    return n = cn.current, n !== null && (n.flags |= 32), Jn;
  }
  function ao(n, a) {
    if (a != null) {
      var l = n.stateNode, o = l.ref;
      o === null && (o = l.ref = ex(
        Ca(n.memoizedProps, l)
      )), no === null && (no = []), no.push(a.bind(null, o));
    }
  }
  function Hn(n, a, l) {
    (n === ut && (Fe === 2 || Fe === 9) || n.cancelPendingCommit !== null) && (io(n, 0), Di(
      n,
      Ue,
      Jn,
      !1
    )), Ea(n, l), ((Ye & 2) === 0 || n !== ut) && (n === ut && ((Ye & 2) === 0 && (Ll |= l), Tt === 4 && Di(
      n,
      Ue,
      Jn,
      !1
    )), ca(n));
  }
  function x_(n, a, l) {
    if ((Ye & 6) !== 0) throw Error(i(327));
    var o = !l && (a & 127) === 0 && (a & n.expiredLanes) === 0 || Rr(n, a), s = o ? K4(n, a) : xm(n, a, !0), h = o;
    do {
      if (s === 0) {
        Wu && !o && Di(n, a, 0, !1);
        break;
      } else {
        if (l = n.current.alternate, h && !Y4(l)) {
          s = xm(n, a, !1), h = !1;
          continue;
        }
        if (s === 2) {
          if (h = a, n.errorRecoveryDisabledLanes & h)
            var b = 0;
          else
            b = n.pendingLanes & -536870913, b = b !== 0 ? b : b & 536870912 ? 536870912 : 0;
          if (b !== 0) {
            a = b;
            e: {
              var O = n;
              s = Hc;
              var T = O.current.memoizedState.isDehydrated;
              if (T && (io(O, b).flags |= 256), b = xm(
                O,
                b,
                !1
              ), b !== 2 && b !== 6) {
                if (pm && !T) {
                  O.errorRecoveryDisabledLanes |= h, Ll |= h, s = 4;
                  break e;
                }
                h = kn, kn = s, h !== null && (kn === null ? kn = h : kn.push.apply(
                  kn,
                  h
                ));
              }
              s = b;
            }
            if (h = !1, s !== 2) continue;
          }
        }
        if (s === 1) {
          io(n, 0), Di(n, a, 0, !0);
          break;
        }
        e: {
          switch (o = n, h = s, h) {
            case 0:
            case 1:
              throw Error(i(345));
            case 4:
              if ((a & 4194048) !== a && (a & 62914560) !== a)
                break;
            case 6:
              Di(
                o,
                a,
                Jn,
                !Ci
              );
              break e;
            case 2:
              kn = null;
              break;
            case 3:
            case 5:
              break;
            default:
              throw Error(i(329));
          }
          if ((a & 62914560) === a && (s = rd + 300 - On(), 10 < s)) {
            if (Di(
              o,
              a,
              Jn,
              !Ci
            ), zr(o, 0, !0) !== 0) break e;
            oa = a, o.timeoutHandle = Hm(
              S_.bind(
                null,
                o,
                l,
                kn,
                id,
                gm,
                a,
                Jn,
                Ll,
                eo,
                Ci,
                h,
                "Throttled",
                -0,
                0
              ),
              s
            );
            break e;
          }
          S_(
            o,
            l,
            kn,
            id,
            gm,
            a,
            Jn,
            Ll,
            eo,
            Ci,
            h,
            null,
            -0,
            0
          );
        }
      }
      break;
    } while (!0);
    ca(n);
  }
  function S_(n, a, l, o, s, h, b, O, T, k, V, Q, I, B) {
    n.timeoutHandle = -1;
    var oe = a.subtreeFlags, me = (h & 335544064) === h;
    if (Q = null, (me || oe & 8192 || (oe & 16785408) === 16785408) && (Q = {
      stylesheets: null,
      count: 0,
      imgCount: 0,
      imgBytes: 0,
      suspenseyImages: [],
      waitingForImages: !0,
      waitingForViewTransition: !1,
      unsuspend: An
    }, Qn = null, v_(
      a,
      h,
      Q
    ), me && (oe = Q, me = n.containerInfo, me = (me.nodeType === 9 ? me : me.ownerDocument).__reactViewTransition, me != null && (oe.count++, oe.waitingForViewTransition = !0, oe = Zc.bind(oe), me.finished.then(oe, oe))), oe = (h & 62914560) === h ? rd - On() : (h & 4194048) === h ? y_ - On() : 0, oe = ZD(
      Q,
      oe
    ), oe !== null)) {
      oa = h, n.cancelPendingCommit = oe(
        N_.bind(
          null,
          n,
          a,
          h,
          l,
          o,
          s,
          b,
          O,
          T,
          k,
          V,
          Q,
          null,
          I,
          B
        )
      ), Di(n, h, b, !k);
      return;
    }
    N_(
      n,
      a,
      h,
      l,
      o,
      s,
      b,
      O,
      T,
      k,
      V,
      Q
    );
  }
  function Y4(n) {
    for (var a = n; ; ) {
      var l = a.tag;
      if ((l === 0 || l === 11 || l === 15) && a.flags & 16384 && (l = a.updateQueue, l !== null && (l = l.stores, l !== null)))
        for (var o = 0; o < l.length; o++) {
          var s = l[o], h = s.getSnapshot;
          s = s.value;
          try {
            if (!Xn(h(), s)) return !1;
          } catch {
            return !1;
          }
        }
      if (l = a.child, a.subtreeFlags & 16384 && l !== null)
        l.return = a, a = l;
      else {
        if (a === n) break;
        for (; a.sibling === null; ) {
          if (a.return === null || a.return === n) return !0;
          a = a.return;
        }
        a.sibling.return = a.return, a = a.sibling;
      }
    }
    return !0;
  }
  function Di(n, a, l, o) {
    a = oi(n, a), a &= ~nd, a &= ~Ll, n.suspendedLanes |= a, n.pingedLanes &= ~a, o && (n.warmLanes |= a), o = n.expirationTimes;
    for (var s = a; 0 < s; ) {
      var h = 31 - Xt(s), b = 1 << h;
      o[h] = -1, s &= ~b;
    }
    l !== 0 && Ur(n, l, a);
  }
  function ud() {
    return (Ye & 6) === 0 ? ($c(0), !1) : !0;
  }
  function _m() {
    if (Re !== null) {
      if (Fe === 0)
        var n = Re.return;
      else
        n = Re, ja = Al = null, Cv(n), Yu = null, Ec = 0, n = Re;
      for (; n !== null; )
        Y2(n.alternate, n), n = n.return;
      Re = null;
    }
  }
  function io(n, a) {
    var l = n.timeoutHandle;
    return l !== -1 && (n.timeoutHandle = -1, mD(l)), l = n.cancelPendingCommit, l !== null && (n.cancelPendingCommit = null, l()), oa = 0, _m(), ut = n, Re = l = Na(n.current, null), Ue = a, Fe = 0, Fn = null, Ci = !1, Wu = Rr(n, a), pm = !1, eo = Jn = nd = Ll = Mi = Tt = 0, kn = Hc = null, gm = !1, La = oi(n, a), mf(), l;
  }
  function w_(n, a) {
    Ce = null, le.H = Hf, a === Gu || a === Af ? (a = Nb(), Fe = 3) : a === mv ? (a = Nb(), Fe = 4) : Fe = a === qv ? 8 : a !== null && typeof a == "object" && typeof a.then == "function" ? 6 : 1, Fn = a, Re === null && (Tt = 1, Bf(
      n,
      pr(a, n.current)
    ));
  }
  function O_() {
    var n = cn.current;
    return n === null ? !0 : (Ue & 4194048) === Ue ? _n === null : (Ue & 62914560) === Ue || (Ue & 536870912) !== 0 ? n === _n : !1;
  }
  function E_() {
    var n = le.H;
    return le.H = Hf, n === null ? Hf : n;
  }
  function A_() {
    var n = le.A;
    return le.A = q4, n;
  }
  function od() {
    Tt = 4, Ci || (Ue & 4194048) !== Ue && cn.current !== null || (Wu = !0), (Mi & 134217727) === 0 && (Ll & 134217727) === 0 || ut === null || Di(
      ut,
      Ue,
      Jn,
      !1
    );
  }
  function xm(n, a, l) {
    var o = Ye;
    Ye |= 2;
    var s = E_(), h = A_();
    (ut !== n || Ue !== a) && (id = null, io(n, a)), a = !1;
    var b = Tt;
    e: do
      try {
        if (Fe !== 0 && Re !== null) {
          var O = Re, T = Fn;
          switch (Fe) {
            case 8:
              _m(), b = 6;
              break e;
            case 3:
            case 2:
            case 9:
            case 6:
              cn.current === null && (a = !0);
              var k = Fe;
              if (Fe = 0, Fn = null, lo(n, O, T, k), l && Wu) {
                b = 0;
                break e;
              }
              break;
            default:
              k = Fe, Fe = 0, Fn = null, lo(n, O, T, k);
          }
        }
        V4(), b = Tt;
        break;
      } catch (V) {
        w_(n, V);
      }
    while (!0);
    return a && n.shellSuspendCounter++, ja = Al = null, Ye = o, le.H = s, le.A = h, Re === null && (ut = null, Ue = 0, mf()), b;
  }
  function V4() {
    for (; Re !== null; ) T_(Re);
  }
  function K4(n, a) {
    var l = Ye;
    Ye |= 2;
    var o = E_(), s = A_();
    ut !== n || Ue !== a ? (id = null, ad = On() + 500, io(n, a)) : Wu = Rr(
      n,
      a
    );
    e: do
      try {
        if (Fe !== 0 && Re !== null) {
          a = Re;
          var h = Fn;
          t: switch (Fe) {
            case 1:
              Fe = 0, Fn = null, lo(n, a, h, 1);
              break;
            case 2:
            case 9:
              if (Cb(h)) {
                Fe = 0, Fn = null, C_(a);
                break;
              }
              a = function() {
                Fe !== 2 && Fe !== 9 || ut !== n || (Fe = 7), ca(n);
              }, h.then(a, a);
              break e;
            case 3:
              Fe = 7;
              break e;
            case 4:
              Fe = 5;
              break e;
            case 7:
              Cb(h) ? (Fe = 0, Fn = null, C_(a)) : (Fe = 0, Fn = null, lo(n, a, h, 7));
              break;
            case 5:
              var b = null;
              switch (Re.tag) {
                case 26:
                  b = Re.memoizedState;
                case 5:
                case 27:
                  var O = Re;
                  if (b ? bx(b) : O.stateNode.complete) {
                    Fe = 0, Fn = null;
                    var T = O.sibling;
                    if (T !== null) Re = T;
                    else {
                      var k = O.return;
                      k !== null ? (Re = k, cd(k)) : Re = null;
                    }
                    break t;
                  }
              }
              Fe = 0, Fn = null, lo(n, a, h, 5);
              break;
            case 6:
              Fe = 0, Fn = null, lo(n, a, h, 6);
              break;
            case 8:
              _m(), Tt = 6;
              break e;
            default:
              throw Error(i(462));
          }
        }
        X4();
        break;
      } catch (V) {
        w_(n, V);
      }
    while (!0);
    return ja = Al = null, le.H = o, le.A = s, Ye = l, Re !== null ? 0 : (ut = null, Ue = 0, mf(), Tt);
  }
  function X4() {
    for (; Re !== null && !Su(); )
      T_(Re);
  }
  function T_(n) {
    var a = q2(n.alternate, n, La);
    n.memoizedProps = n.pendingProps, a === null ? cd(n) : Re = a;
  }
  function C_(n) {
    var a = n, l = a.alternate;
    switch (a.tag) {
      case 15:
      case 0:
        a = U2(
          l,
          a,
          a.pendingProps,
          a.type,
          void 0,
          Ue
        );
        break;
      case 11:
        a = U2(
          l,
          a,
          a.pendingProps,
          a.type.render,
          a.ref,
          Ue
        );
        break;
      case 5:
        Cv(a);
        var o = a;
        o === Qt && (ze ? (xf(o), o.tag === 5 && o.stateNode != null && (ct = o.stateNode)) : (xf(o), ze = !0));
      default:
        Y2(l, a), a = Re = gb(a, La), a = q2(l, a, La);
    }
    n.memoizedProps = n.pendingProps, a === null ? cd(n) : Re = a;
  }
  function lo(n, a, l, o) {
    ja = Al = null, Cv(a), Yu = null, Ec = 0;
    var s = a.return;
    try {
      if (P4(
        n,
        s,
        a,
        l,
        Ue
      )) {
        Tt = 1, Bf(
          n,
          pr(l, n.current)
        ), Re = null;
        return;
      }
    } catch (h) {
      if (s !== null) throw Re = s, h;
      Tt = 1, Bf(
        n,
        pr(l, n.current)
      ), Re = null;
      return;
    }
    a.flags & 32768 ? (ze || o === 1 ? n = !0 : Wu || (Ue & 536870912) !== 0 ? n = !1 : (Ci = n = !0, (o === 2 || o === 9 || o === 3 || o === 6) && (o = cn.current, o !== null && o.tag === 13 && (o.flags |= 16384))), M_(a, n)) : cd(a);
  }
  function cd(n) {
    var a = n;
    do {
      if ((a.flags & 32768) !== 0) {
        M_(
          a,
          Ci
        );
        return;
      }
      n = a.return;
      var l = k4(
        a.alternate,
        a,
        La
      );
      if (l !== null) {
        Re = l;
        return;
      }
      if (a = a.sibling, a !== null) {
        Re = a;
        return;
      }
      Re = a = n;
    } while (a !== null);
    Tt === 0 && (Tt = 5);
  }
  function M_(n, a) {
    do {
      var l = H4(n.alternate, n);
      if (l !== null) {
        l.flags &= 32767, Re = l;
        return;
      }
      if (l = n.return, l !== null && (l.flags |= 32768, l.subtreeFlags = 0, l.deletions = null), !a && (n = n.sibling, n !== null)) {
        Re = n;
        return;
      }
      Re = n = l;
    } while (n !== null);
    Tt = 6, Re = null;
  }
  function N_(n, a, l, o, s, h, b, O, T, k, V, Q) {
    n.cancelPendingCommit = null;
    do
      sd();
    while (wt !== 0);
    if ((Ye & 6) !== 0) throw Error(i(327));
    if (a !== null) {
      if (a === n.current) throw Error(i(177));
      n === ut && (Re = ut = null, Ue = 0), kl = a, $r = n, oa = l, bm = s, b_ = o, Z4(
        n,
        a,
        l,
        b,
        O,
        T,
        Q
      );
    }
  }
  function Z4(n, a, l, o, s, h, b) {
    var O = a.lanes | a.childLanes;
    if (ym = O, O |= nv, Eu(
      n,
      l,
      O,
      o,
      s,
      h
    ), no = null, (l & 335544064) === l ? (ro = w4(n), o = 10262) : (ro = null, o = 10256), (a.subtreeFlags & o) !== 0 || (a.flags & o) !== 0 ? (n.callbackNode = null, n.callbackPriority = 0, tD(Rn, function() {
      return Em(), null;
    })) : (n.callbackNode = null, n.callbackPriority = 0), Zf = !1, o = (a.flags & 13878) !== 0, (a.subtreeFlags & 13878) !== 0 || o) {
      o = le.T, le.T = null, s = K.p, K.p = 2, h = Ye, Ye |= 4;
      try {
        B4(n, a, l);
      } finally {
        Ye = h, K.p = s, le.T = o;
      }
    }
    wt = 1, Zf ? to = xD(
      b,
      n.containerInfo,
      ro,
      Sm,
      wm,
      F4,
      Om,
      Em,
      Q4
    ) : (Sm(), wm(), Om());
  }
  function Q4(n) {
    if (wt !== 0) {
      var a = $r.onRecoverableError;
      a(n, { componentStack: null });
    }
  }
  function F4() {
    wt === 3 && (wt = 0, d_(kl, $r), wt = 4);
  }
  function Sm() {
    if (wt === 1) {
      wt = 0;
      var n = $r, a = kl, l = oa, o = (a.flags & 13878) !== 0;
      if ((a.subtreeFlags & 13878) !== 0 || o) {
        o = le.T, le.T = null;
        var s = K.p;
        K.p = 2;
        var h = Ye;
        Ye |= 4;
        try {
          Ic = Jf = !1, s_(a, n, l), l = Im;
          var b = ub(n.containerInfo), O = l.focusedElem, T = l.selectionRange;
          if (b !== O && O && O.ownerDocument && lb(
            O.ownerDocument.documentElement,
            O
          )) {
            if (T !== null && F0(O)) {
              var k = T.start, V = T.end;
              if (V === void 0 && (V = k), "selectionStart" in O)
                O.selectionStart = k, O.selectionEnd = Math.min(
                  V,
                  O.value.length
                );
              else {
                var Q = O.ownerDocument || document, I = Q && Q.defaultView || window;
                if (I.getSelection) {
                  var B = I.getSelection(), oe = O.textContent.length, me = Math.min(T.start, oe), Me = T.end === void 0 ? me : Math.min(T.end, oe);
                  !B.extend && me > Me && (b = Me, Me = me, me = b);
                  var L = ib(
                    O,
                    me
                  ), j = ib(
                    O,
                    Me
                  );
                  if (L && j && (B.rangeCount !== 1 || B.anchorNode !== L.node || B.anchorOffset !== L.offset || B.focusNode !== j.node || B.focusOffset !== j.offset)) {
                    var H = Q.createRange();
                    H.setStart(L.node, L.offset), B.removeAllRanges(), me > Me ? (B.addRange(H), B.extend(j.node, j.offset)) : (H.setEnd(j.node, j.offset), B.addRange(H));
                  }
                }
              }
            }
            for (Q = [], B = O; B = B.parentNode; )
              B.nodeType === 1 && Q.push({
                element: B,
                left: B.scrollLeft,
                top: B.scrollTop
              });
            for (typeof O.focus == "function" && O.focus(), O = 0; O < Q.length; O++) {
              var Z = Q[O];
              Z.element.scrollLeft = Z.left, Z.element.scrollTop = Z.top;
            }
          }
          mo = !!Um, Im = Um = null;
        } finally {
          Ye = h, K.p = s, le.T = o;
        }
      }
      n.current = a, wt = 2;
    }
  }
  function wm() {
    if (wt === 2) {
      wt = 0;
      var n = $r, a = kl, l = (a.flags & 8772) !== 0;
      if ((a.subtreeFlags & 8772) !== 0 || l) {
        l = le.T, le.T = null;
        var o = K.p;
        K.p = 2;
        var s = Ye;
        Ye |= 4;
        try {
          a_(n, a.alternate, a);
        } finally {
          Ye = s, K.p = o, le.T = l;
        }
      }
      wt = 3;
    }
  }
  function Om() {
    if (wt === 4 || wt === 3) {
      wt = 0;
      var n = to;
      to = null, B0();
      var a = $r, l = kl, o = oa, s = b_, h = (o & 335544064) === o ? 10262 : 10256;
      if ((l.subtreeFlags & h) !== 0 || (l.flags & h) !== 0 ? wt = 5 : (wt = 0, kl = $r = null, D_(a, a.pendingLanes)), h = a.pendingLanes, h === 0 && (Ni = null), dr(o), l = l.stateNode, yn && typeof yn.onCommitFiberRoot == "function")
        try {
          yn.onCommitFiberRoot(
            ai,
            l,
            void 0,
            (l.current.flags & 128) === 128
          );
        } catch {
        }
      if (s !== null) {
        l = le.T, h = K.p, K.p = 2, le.T = null;
        try {
          for (var b = a.onRecoverableError, O = 0; O < s.length; O++) {
            var T = s[O];
            b(T.value, {
              componentStack: T.stack
            });
          }
        } finally {
          le.T = l, K.p = h;
        }
      }
      if (s = no, b = ro, ro = null, s !== null && (no = null, b === null && (b = []), n !== null))
        for (T = 0; T < s.length; T++)
          l = (0, s[T])(
            b
          ), l !== void 0 && n.finished.finally(l);
      (oa & 3) !== 0 && sd(), ca(a), h = a.pendingLanes, (o & 261930) !== 0 && (h & 42) !== 0 ? a === ld ? Bc++ : (Bc = 0, ld = a) : (Bc = 0, ld = null), $c(0);
    }
  }
  function D_(n, a) {
    (n.pooledCacheLanes &= a) === 0 && (a = n.pooledCache, a != null && (n.pooledCache = null, Sc(a)));
  }
  function sd() {
    return to !== null && (to.skipTransition(), to = null), Sm(), wm(), Om(), Em();
  }
  function Em() {
    if (wt !== 5) return !1;
    var n = $r, a = ym;
    ym = 0;
    var l = dr(oa), o = le.T, s = K.p;
    try {
      K.p = 32 > l ? 32 : l, le.T = null, l = bm, bm = null;
      var h = $r, b = oa;
      if (wt = 0, kl = $r = null, oa = 0, (Ye & 6) !== 0) throw Error(i(331));
      var O = Ye;
      if (Ye |= 4, p_(h.current), h_(
        h,
        h.current,
        b,
        l
      ), Ye = O, $c(0, !1), yn && typeof yn.onPostCommitFiberRoot == "function")
        try {
          yn.onPostCommitFiberRoot(ai, h);
        } catch {
        }
      return !0;
    } finally {
      K.p = s, le.T = o, D_(n, a);
    }
  }
  function j_(n, a, l) {
    a = pr(l, a), a = $v(n.stateNode, a, 2), n = Si(n, a, 2), n !== null && (Ea(n, 2), ca(n));
  }
  function Je(n, a, l) {
    if (n.tag === 3)
      j_(n, n, l);
    else
      for (; a !== null; ) {
        if (a.tag === 3) {
          j_(
            a,
            n,
            l
          );
          break;
        } else if (a.tag === 1) {
          var o = a.stateNode;
          if (typeof a.type.getDerivedStateFromError == "function" || typeof o.componentDidCatch == "function" && (Ni === null || !Ni.has(o))) {
            n = pr(l, n), l = C2(2), o = Si(a, l, 2), o !== null && (M2(
              l,
              o,
              a,
              n
            ), Ea(o, 2), ca(o));
            break;
          }
        }
        a = a.return;
      }
  }
  function Am(n, a, l) {
    var o = n.pingCache;
    if (o === null) {
      o = n.pingCache = new G4();
      var s = /* @__PURE__ */ new Set();
      o.set(a, s);
    } else
      s = o.get(a), s === void 0 && (s = /* @__PURE__ */ new Set(), o.set(a, s));
    s.has(l) || (pm = !0, s.add(l), n = J4.bind(null, n, a, l), a.then(n, n));
  }
  function J4(n, a, l) {
    var o = n.pingCache;
    o !== null && o.delete(a), n.pingedLanes |= n.suspendedLanes & l, n.warmLanes &= ~l, ut === n && (Ue & l) === l && ((Tt === 4 || Tt === 3 && (Ue & 62914560) === Ue && 300 > On() - rd) && (Ye & 2) === 0 ? io(n, 0) : nd |= l, eo === Ue && (eo = 0)), ca(n);
  }
  function z_(n, a) {
    a === 0 && (a = Pr()), n = wl(n, a), n !== null && (Ea(n, a), ca(n));
  }
  function W4(n) {
    var a = n.memoizedState, l = 0;
    a !== null && (l = a.retryLane), z_(n, l);
  }
  function eD(n, a) {
    var l = 0;
    switch (n.tag) {
      case 31:
      case 13:
        var o = n.stateNode, s = n.memoizedState;
        s !== null && (l = s.retryLane);
        break;
      case 19:
        o = n.stateNode;
        break;
      case 22:
        o = n.stateNode._retryCache;
        break;
      default:
        throw Error(i(314));
    }
    o !== null && o.delete(a), z_(n, l);
  }
  function tD(n, a) {
    return ac(n, a);
  }
  var uo = null, oo = null, Tm = !1, fd = !1, Cm = !1, ji = 0;
  function ca(n) {
    n !== oo && n.next === null && (oo === null ? uo = oo = n : oo = oo.next = n), fd = !0, Tm || (Tm = !0, rD());
  }
  function $c(n, a) {
    if (!Cm && fd) {
      Cm = !0;
      do
        for (var l = !1, o = uo; o !== null; ) {
          if (n !== 0) {
            var s = o.pendingLanes;
            if (s === 0) var h = 0;
            else {
              var b = o.suspendedLanes, O = o.pingedLanes;
              h = (1 << 31 - Xt(42 | n) + 1) - 1, h &= s & ~(b & ~O), h = h & 201326741 ? h & 201326741 | 1 : h ? h | 2 : 0;
            }
            h !== 0 && (l = !0, I_(o, h));
          } else
            h = Ue, h = zr(
              o,
              o === ut ? h : 0,
              o.cancelPendingCommit !== null || o.timeoutHandle !== -1
            ), (h & 3) === 0 || Rr(o, h) || (l = !0, I_(o, h));
          o = o.next;
        }
      while (l);
      Cm = !1;
    }
  }
  function nD() {
    R_();
  }
  function R_() {
    fd = Tm = !1;
    var n = 0;
    ji !== 0 && vD() && (n = ji);
    for (var a = On(), l = null, o = uo; o !== null; ) {
      var s = o.next, h = P_(o, a);
      h === 0 ? (o.next = null, l === null ? uo = s : l.next = s, s === null && (oo = l)) : (l = o, (n !== 0 || (h & 3) !== 0) && (fd = !0)), o = s;
    }
    wt !== 0 && wt !== 5 || $c(n), ji !== 0 && (ji = 0);
  }
  function P_(n, a) {
    for (var l = n.suspendedLanes, o = n.pingedLanes, s = n.expirationTimes, h = n.pendingLanes & -62914561; 0 < h; ) {
      var b = 31 - Xt(h), O = 1 << b, T = s[b];
      T === -1 ? ((O & l) === 0 || (O & o) !== 0) && (s[b] = lc(O, a)) : T <= a && (n.expiredLanes |= O), h &= ~O;
    }
    if (a = ut, l = Ue, l = zr(
      n,
      n === a ? l : 0,
      n.cancelPendingCommit !== null || n.timeoutHandle !== -1
    ), o = n.callbackNode, l === 0 || n === a && (Fe === 2 || Fe === 9) || n.cancelPendingCommit !== null)
      return o !== null && o !== null && xu(o), n.callbackNode = null, n.callbackPriority = 0;
    if ((l & 3) === 0 || Rr(n, l)) {
      if (a = l & -l, a === n.callbackPriority) return a;
      switch (o !== null && xu(o), dr(l)) {
        case 2:
        case 8:
          l = wu;
          break;
        case 32:
          l = Rn;
          break;
        case 268435456:
          l = ic;
          break;
        default:
          l = Rn;
      }
      return o = U_.bind(null, n), l = ac(l, o), n.callbackPriority = a, n.callbackNode = l, a;
    }
    return o !== null && o !== null && xu(o), n.callbackPriority = 2, n.callbackNode = null, 2;
  }
  function U_(n, a) {
    if (wt !== 0 && wt !== 5)
      return n.callbackNode = null, n.callbackPriority = 0, null;
    var l = n.callbackNode;
    if (sd() && n.callbackNode !== l)
      return null;
    var o = Ue;
    return o = zr(
      n,
      n === ut ? o : 0,
      n.cancelPendingCommit !== null || n.timeoutHandle !== -1
    ), o === 0 ? null : (x_(n, o, a), P_(n, On()), n.callbackNode != null && n.callbackNode === l ? U_.bind(null, n) : null);
  }
  function I_(n, a) {
    if (sd()) return null;
    x_(n, a, !0);
  }
  function rD() {
    pD(function() {
      (Ye & 6) !== 0 ? ac(
        ri,
        nD
      ) : R_();
    });
  }
  function Mm() {
    if (ji === 0) {
      var n = Ml;
      n === 0 && (n = wa, wa <<= 1, (wa & 261888) === 0 && (wa = 256)), ji = n;
    }
    return ji;
  }
  function L_(n) {
    return n == null || typeof n == "symbol" || typeof n == "boolean" ? null : typeof n == "function" ? n : ln(n);
  }
  function aD(n, a, l, o, s) {
    if (a === "submit" && l && l.stateNode === s) {
      var h = L_(
        (s[an] || null).action
      ), b = o.submitter;
      b && (a = (a = b[an] || null) ? L_(a.formAction) : b.getAttribute("formAction"), a !== null && (h = a, b = null));
      var O = new ff(
        "action",
        "action",
        null,
        o,
        s
      );
      n.push({
        event: O,
        listeners: [
          {
            instance: null,
            listener: function() {
              if (o.defaultPrevented) {
                if (ji !== 0) {
                  var T = new FormData(s, b);
                  Iv(
                    l,
                    {
                      pending: !0,
                      data: T,
                      method: s.method,
                      action: h
                    },
                    null,
                    T
                  );
                }
              } else
                typeof h == "function" && (O.preventDefault(), T = new FormData(s, b), Iv(
                  l,
                  {
                    pending: !0,
                    data: T,
                    method: s.method,
                    action: h
                  },
                  h,
                  T
                ));
            },
            currentTarget: s
          }
        ]
      });
    }
  }
  for (var Nm = 0; Nm < tv.length; Nm++) {
    var Dm = tv[Nm], iD = Dm.toLowerCase(), lD = Dm[0].toUpperCase() + Dm.slice(1);
    Lr(
      iD,
      "on" + lD
    );
  }
  Lr(sb, "onAnimationEnd"), Lr(fb, "onAnimationIteration"), Lr(db, "onAnimationStart"), Lr("dblclick", "onDoubleClick"), Lr("focusin", "onFocus"), Lr("focusout", "onBlur"), Lr(m4, "onTransitionRun"), Lr(p4, "onTransitionStart"), Lr(g4, "onTransitionCancel"), Lr(hb, "onTransitionEnd"), tt("onMouseEnter", ["mouseout", "mouseover"]), tt("onMouseLeave", ["mouseout", "mouseover"]), tt("onPointerEnter", ["pointerout", "pointerover"]), tt("onPointerLeave", ["pointerout", "pointerover"]), Ne(
    "onChange",
    "change click focusin focusout input keydown keyup selectionchange".split(" ")
  ), Ne(
    "onSelect",
    "focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(
      " "
    )
  ), Ne("onBeforeInput", [
    "compositionend",
    "keypress",
    "textInput",
    "paste"
  ]), Ne(
    "onCompositionEnd",
    "compositionend focusout keydown keypress keyup mousedown".split(" ")
  ), Ne(
    "onCompositionStart",
    "compositionstart focusout keydown keypress keyup mousedown".split(" ")
  ), Ne(
    "onCompositionUpdate",
    "compositionupdate focusout keydown keypress keyup mousedown".split(" ")
  );
  var qc = "abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(
    " "
  ), uD = new Set(
    "beforetoggle cancel close invalid load scroll scrollend toggle".split(" ").concat(qc)
  );
  function k_(n, a) {
    a = (a & 4) !== 0;
    for (var l = 0; l < n.length; l++) {
      var o = n[l], s = o.event;
      o = o.listeners;
      e: {
        var h = void 0;
        if (a)
          for (var b = o.length - 1; 0 <= b; b--) {
            var O = o[b], T = O.instance, k = O.currentTarget;
            if (O = O.listener, T !== h && s.isPropagationStopped())
              break e;
            h = O, s.currentTarget = k;
            try {
              h(s);
            } catch (V) {
              vf(V);
            }
            s.currentTarget = null, h = T;
          }
        else
          for (b = 0; b < o.length; b++) {
            if (O = o[b], T = O.instance, k = O.currentTarget, O = O.listener, T !== h && s.isPropagationStopped())
              break e;
            h = O, s.currentTarget = k;
            try {
              h(s);
            } catch (V) {
              vf(V);
            }
            s.currentTarget = null, h = T;
          }
      }
    }
  }
  function Pe(n, a) {
    var l = a[uc];
    l === void 0 && (l = a[uc] = /* @__PURE__ */ new Set());
    var o = n + "__bubble";
    l.has(o) || (H_(a, n, 2, !1), l.add(o));
  }
  function jm(n, a, l) {
    var o = 0;
    a && (o |= 4), H_(
      l,
      n,
      o,
      a
    );
  }
  var dd = "_reactListening" + Math.random().toString(36).slice(2);
  function zm(n) {
    if (!n[dd]) {
      n[dd] = !0, Ae.forEach(function(l) {
        l !== "selectionchange" && (uD.has(l) || jm(l, !1, n), jm(l, !0, n));
      });
      var a = n.nodeType === 9 ? n : n.ownerDocument;
      a === null || a[dd] || (a[dd] = !0, jm("selectionchange", !1, a));
    }
  }
  function H_(n, a, l, o) {
    switch (Mx(a)) {
      case 2:
        var s = WD;
        break;
      case 8:
        s = ej;
        break;
      default:
        s = Wm;
    }
    l = s.bind(
      null,
      a,
      l,
      n
    ), s = void 0, !_l || a !== "touchstart" && a !== "touchmove" && a !== "wheel" || (s = !0), o ? s !== void 0 ? n.addEventListener(a, l, {
      capture: !0,
      passive: s
    }) : n.addEventListener(a, l, !0) : s !== void 0 ? n.addEventListener(a, l, {
      passive: s
    }) : n.addEventListener(a, l, !1);
  }
  function Rm(n, a, l, o, s) {
    var h = o;
    if ((a & 1) === 0 && (a & 2) === 0 && o !== null)
      e: for (; ; ) {
        if (o === null) return;
        var b = o.tag;
        if (b === 3 || b === 4) {
          var O = o.stateNode.containerInfo;
          if (O === s) break;
          if (b === 4)
            for (b = o.return; b !== null; ) {
              var T = b.tag;
              if ((T === 3 || T === 4) && b.stateNode.containerInfo === s)
                return;
              b = b.return;
            }
          for (; O !== null; ) {
            if (b = Ir(O), b === null) return;
            if (T = b.tag, T === 5 || T === 6 || T === 26 || T === 27) {
              o = h = b;
              continue e;
            }
            O = O.parentNode;
          }
        }
        o = o.return;
      }
    bl(function() {
      var k = h, V = yl(l), Q = [];
      e: {
        var I = vb.get(n);
        if (I !== void 0) {
          var B = ff, oe = n;
          switch (n) {
            case "keypress":
              if (cf(l) === 0) break e;
            case "keydown":
            case "keyup":
              B = Y3;
              break;
            case "focusin":
              oe = "focus", B = Y0;
              break;
            case "focusout":
              oe = "blur", B = Y0;
              break;
            case "beforeblur":
            case "afterblur":
              B = Y0;
              break;
            case "click":
              if (l.button === 2) break e;
            case "auxclick":
            case "dblclick":
            case "mousedown":
            case "mousemove":
            case "mouseup":
            case "mouseout":
            case "mouseover":
            case "contextmenu":
              B = q1;
              break;
            case "drag":
            case "dragend":
            case "dragenter":
            case "dragexit":
            case "dragleave":
            case "dragover":
            case "dragstart":
            case "drop":
              B = z3;
              break;
            case "touchcancel":
            case "touchend":
            case "touchmove":
            case "touchstart":
              B = Q3;
              break;
            case sb:
            case fb:
            case db:
              B = U3;
              break;
            case hb:
              B = J3;
              break;
            case "scroll":
            case "scrollend":
              B = D3;
              break;
            case "wheel":
              B = e4;
              break;
            case "copy":
            case "cut":
            case "paste":
              B = L3;
              break;
            case "gotpointercapture":
            case "lostpointercapture":
            case "pointercancel":
            case "pointerdown":
            case "pointermove":
            case "pointerout":
            case "pointerover":
            case "pointerup":
              B = Y1;
              break;
            case "submit":
              B = X3;
              break;
            case "toggle":
            case "beforetoggle":
              B = n4;
          }
          var me = (a & 4) !== 0, Me = !me && (n === "scroll" || n === "scrollend"), L = me ? I !== null ? I + "Capture" : null : I;
          me = [];
          for (var j = k, H; j !== null; ) {
            var Z = j;
            if (H = Z.stateNode, Z = Z.tag, Z !== 5 && Z !== 26 && Z !== 27 || H === null || L === null || (Z = Ta(j, L), Z != null && me.push(
              Gc(j, Z, H)
            )), Me) break;
            j = j.return;
          }
          0 < me.length && (I = new B(
            I,
            oe,
            null,
            l,
            V
          ), Q.push({ event: I, listeners: me }));
        }
      }
      if ((a & 7) === 0) {
        e: {
          if (B = n === "mouseover" || n === "pointerover", I = n === "mouseout" || n === "pointerout", B && l !== gl && (oe = l.relatedTarget || l.fromElement) && (Ir(oe) || oe[qn]))
            break e;
          (I || B) && (oe = V.window === V ? V : (B = V.ownerDocument) ? B.defaultView || B.parentWindow : window, I ? (B = l.relatedTarget || l.toElement, I = k, B = B ? Ir(B) : null, B !== null && (Me = c(B), me = B.tag, B !== Me || me !== 5 && me !== 27 && me !== 6) && (B = null)) : (I = null, B = k), I !== B && (me = q1, Z = "onMouseLeave", L = "onMouseEnter", j = "mouse", (n === "pointerout" || n === "pointerover") && (me = Y1, Z = "onPointerLeave", L = "onPointerEnter", j = "pointer"), Me = I == null ? oe : Y(I), H = B == null ? oe : Y(B), oe = new me(
            Z,
            j + "leave",
            I,
            l,
            V
          ), oe.target = Me, oe.relatedTarget = H, Z = null, Ir(V) === k && (me = new me(
            L,
            j + "enter",
            B,
            l,
            V
          ), me.target = H, me.relatedTarget = Me, Z = me), Me = Z, me = I && B ? M(
            I,
            B,
            oD
          ) : null, I !== null && B_(
            Q,
            oe,
            I,
            me,
            !1
          ), B !== null && Me !== null && B_(
            Q,
            Me,
            B,
            me,
            !0
          )));
        }
        e: {
          if (I = k ? Y(k) : window, B = I.nodeName && I.nodeName.toLowerCase(), B === "select" || B === "input" && I.type === "file")
            var de = W1;
          else if (F1(I))
            if (eb)
              de = d4;
            else {
              de = s4;
              var Ie = c4;
            }
          else
            B = I.nodeName, !B || B.toLowerCase() !== "input" || I.type !== "checkbox" && I.type !== "radio" ? k && pl(k.elementType) && (de = W1) : de = f4;
          if (de && (de = de(n, k))) {
            J1(
              Q,
              de,
              l,
              V
            );
            break e;
          }
          Ie && Ie(n, I, k);
        }
        switch (Ie = k ? Y(k) : window, n) {
          case "focusin":
            (F1(Ie) || Ie.contentEditable === "true") && (Uu = Ie, J0 = k, bc = null);
            break;
          case "focusout":
            bc = J0 = Uu = null;
            break;
          case "mousedown":
            W0 = !0;
            break;
          case "contextmenu":
          case "mouseup":
          case "dragend":
            W0 = !1, ob(Q, l, V);
            break;
          case "selectionchange":
            if (v4) break;
          case "keydown":
          case "keyup":
            ob(Q, l, V);
        }
        var be;
        if (K0)
          e: {
            switch (n) {
              case "compositionstart":
                var we = "onCompositionStart";
                break e;
              case "compositionend":
                we = "onCompositionEnd";
                break e;
              case "compositionupdate":
                we = "onCompositionUpdate";
                break e;
            }
            we = void 0;
          }
        else
          Pu ? Z1(n, l) && (we = "onCompositionEnd") : n === "keydown" && l.keyCode === 229 && (we = "onCompositionStart");
        we && (V1 && l.locale !== "ko" && (Pu || we !== "onCompositionStart" ? we === "onCompositionEnd" && Pu && (be = B1()) : (hi = V, $0 = "value" in hi ? hi.value : hi.textContent, Pu = !0)), Ie = hd(k, we), 0 < Ie.length && (we = new G1(
          we,
          n,
          null,
          l,
          V
        ), Q.push({ event: we, listeners: Ie }), be ? we.data = be : (be = Q1(l), be !== null && (we.data = be)))), (be = a4 ? i4(n, l) : l4(n, l)) && (we = hd(k, "onBeforeInput"), 0 < we.length && (Ie = new G1(
          "onBeforeInput",
          "beforeinput",
          null,
          l,
          V
        ), Q.push({
          event: Ie,
          listeners: we
        }), Ie.data = be)), aD(
          Q,
          n,
          k,
          l,
          V
        );
      }
      k_(Q, a);
    });
  }
  function Gc(n, a, l) {
    return {
      instance: n,
      listener: a,
      currentTarget: l
    };
  }
  function hd(n, a) {
    for (var l = a + "Capture", o = []; n !== null; ) {
      var s = n, h = s.stateNode;
      if (s = s.tag, s !== 5 && s !== 26 && s !== 27 || h === null || (s = Ta(n, l), s != null && o.unshift(
        Gc(n, s, h)
      ), s = Ta(n, a), s != null && o.push(
        Gc(n, s, h)
      )), n.tag === 3) return o;
      n = n.return;
    }
    return [];
  }
  function oD(n) {
    if (n === null) return null;
    do
      n = n.return;
    while (n && n.tag !== 5 && n.tag !== 27);
    return n || null;
  }
  function B_(n, a, l, o, s) {
    for (var h = a._reactName, b = []; l !== null && l !== o; ) {
      var O = l, T = O.alternate, k = O.stateNode;
      if (O = O.tag, T !== null && T === o) break;
      O !== 5 && O !== 26 && O !== 27 || k === null || (T = k, s ? (k = Ta(l, h), k != null && b.unshift(
        Gc(l, k, T)
      )) : s || (k = Ta(l, h), k != null && b.push(
        Gc(l, k, T)
      ))), l = l.return;
    }
    b.length !== 0 && n.push({ event: a, listeners: b });
  }
  var cD = /\r\n?/g, sD = /\u0000|\uFFFD/g;
  function $_(n) {
    return (typeof n == "string" ? n : "" + n).replace(cD, `
`).replace(sD, "");
  }
  function q_(n, a) {
    return a = $_(a), $_(n) === a;
  }
  function We(n, a, l, o, s, h) {
    switch (l) {
      case "children":
        if (typeof o == "string")
          a === "body" || a === "textarea" && o === "" || En(n, o);
        else if (typeof o == "number" || typeof o == "bigint")
          a !== "body" && En(n, "" + o);
        else return;
        break;
      case "className":
        Gn(n, "class", o);
        break;
      case "tabIndex":
        Gn(n, "tabindex", o);
        break;
      case "dir":
      case "role":
      case "viewBox":
      case "width":
      case "height":
        Gn(n, l, o);
        break;
      case "style":
        Vn(n, o, h);
        return;
      case "data":
        if (a !== "object") {
          Gn(n, "data", o);
          break;
        }
      case "src":
      case "href":
        if (o === "" && (a !== "a" || l !== "href")) {
          n.removeAttribute(l);
          break;
        }
        if (o == null || typeof o == "function" || typeof o == "symbol" || typeof o == "boolean") {
          n.removeAttribute(l);
          break;
        }
        o = ln(o), n.setAttribute(l, o);
        break;
      case "action":
      case "formAction":
        if (typeof o == "function") {
          n.setAttribute(
            l,
            "javascript:throw new Error('A React form was unexpectedly submitted. If you called form.submit() manually, consider using form.requestSubmit() instead. If you\\'re trying to use event.stopPropagation() in a submit event handler, consider also calling event.preventDefault().')"
          );
          break;
        } else
          typeof h == "function" && (l === "formAction" ? (a !== "input" && We(n, a, "name", s.name, s, null), We(
            n,
            a,
            "formEncType",
            s.formEncType,
            s,
            null
          ), We(
            n,
            a,
            "formMethod",
            s.formMethod,
            s,
            null
          ), We(
            n,
            a,
            "formTarget",
            s.formTarget,
            s,
            null
          )) : (We(n, a, "encType", s.encType, s, null), We(n, a, "method", s.method, s, null), We(n, a, "target", s.target, s, null)));
        if (o == null || typeof o == "symbol" || typeof o == "boolean") {
          n.removeAttribute(l);
          break;
        }
        o = ln(o), n.setAttribute(l, o);
        break;
      case "onClick":
        o != null && (n.onclick = An);
        return;
      case "onScroll":
        o != null && Pe("scroll", n);
        return;
      case "onScrollEnd":
        o != null && Pe("scrollend", n);
        return;
      case "dangerouslySetInnerHTML":
        if (o != null) {
          if (typeof o != "object" || !("__html" in o))
            throw Error(i(61));
          if (l = o.__html, l != null) {
            if (s.children != null) throw Error(i(60));
            h?.__html !== l && (n.innerHTML = l);
          }
        }
        break;
      case "multiple":
        n.multiple = o && typeof o != "function" && typeof o != "symbol";
        break;
      case "muted":
        n.muted = o && typeof o != "function" && typeof o != "symbol";
        break;
      case "suppressContentEditableWarning":
      case "suppressHydrationWarning":
      case "defaultValue":
      case "defaultChecked":
      case "innerHTML":
      case "ref":
        break;
      case "autoFocus":
        break;
      case "xlinkHref":
        if (o == null || typeof o == "function" || typeof o == "boolean" || typeof o == "symbol") {
          n.removeAttribute("xlink:href");
          break;
        }
        l = ln(o), n.setAttributeNS(
          "http://www.w3.org/1999/xlink",
          "xlink:href",
          l
        );
        break;
      case "contentEditable":
      case "spellCheck":
      case "draggable":
      case "value":
      case "autoReverse":
      case "externalResourcesRequired":
      case "focusable":
      case "preserveAlpha":
        o != null && typeof o != "function" && typeof o != "symbol" ? n.setAttribute(l, o) : n.removeAttribute(l);
        break;
      case "inert":
      case "allowFullScreen":
      case "async":
      case "autoPlay":
      case "controls":
      case "credentialless":
      case "default":
      case "defer":
      case "disabled":
      case "disablePictureInPicture":
      case "disableRemotePlayback":
      case "formNoValidate":
      case "hidden":
      case "loop":
      case "noModule":
      case "noValidate":
      case "open":
      case "playsInline":
      case "readOnly":
      case "required":
      case "reversed":
      case "scoped":
      case "seamless":
      case "itemScope":
        o && typeof o != "function" && typeof o != "symbol" ? n.setAttribute(l, "") : n.removeAttribute(l);
        break;
      case "capture":
      case "download":
        o === !0 ? n.setAttribute(l, "") : o !== !1 && o != null && typeof o != "function" && typeof o != "symbol" ? n.setAttribute(l, o) : n.removeAttribute(l);
        break;
      case "cols":
      case "rows":
      case "size":
      case "span":
        o != null && typeof o != "function" && typeof o != "symbol" && !isNaN(o) && 1 <= o ? n.setAttribute(l, o) : n.removeAttribute(l);
        break;
      case "rowSpan":
      case "start":
        o == null || typeof o == "function" || typeof o == "symbol" || isNaN(o) ? n.removeAttribute(l) : n.setAttribute(l, o);
        break;
      case "popover":
        Pe("beforetoggle", n), Pe("toggle", n), St(n, "popover", o);
        break;
      case "xlinkActuate":
        Pt(
          n,
          "http://www.w3.org/1999/xlink",
          "xlink:actuate",
          o
        );
        break;
      case "xlinkArcrole":
        Pt(
          n,
          "http://www.w3.org/1999/xlink",
          "xlink:arcrole",
          o
        );
        break;
      case "xlinkRole":
        Pt(
          n,
          "http://www.w3.org/1999/xlink",
          "xlink:role",
          o
        );
        break;
      case "xlinkShow":
        Pt(
          n,
          "http://www.w3.org/1999/xlink",
          "xlink:show",
          o
        );
        break;
      case "xlinkTitle":
        Pt(
          n,
          "http://www.w3.org/1999/xlink",
          "xlink:title",
          o
        );
        break;
      case "xlinkType":
        Pt(
          n,
          "http://www.w3.org/1999/xlink",
          "xlink:type",
          o
        );
        break;
      case "xmlBase":
        Pt(
          n,
          "http://www.w3.org/XML/1998/namespace",
          "xml:base",
          o
        );
        break;
      case "xmlLang":
        Pt(
          n,
          "http://www.w3.org/XML/1998/namespace",
          "xml:lang",
          o
        );
        break;
      case "xmlSpace":
        Pt(
          n,
          "http://www.w3.org/XML/1998/namespace",
          "xml:space",
          o
        );
        break;
      case "is":
        St(n, "is", o);
        break;
      case "innerText":
      case "textContent":
        return;
      default:
        if (!(2 < l.length) || l[0] !== "o" && l[0] !== "O" || l[1] !== "n" && l[1] !== "N")
          l = sc.get(l) || l, St(n, l, o);
        else return;
    }
    xe = !0;
  }
  function Pm(n, a, l, o, s, h) {
    switch (l) {
      case "style":
        Vn(n, o, h);
        return;
      case "dangerouslySetInnerHTML":
        if (o != null) {
          if (typeof o != "object" || !("__html" in o))
            throw Error(i(61));
          if (l = o.__html, l != null) {
            if (s.children != null) throw Error(i(60));
            h?.__html !== l && (n.innerHTML = l);
          }
        }
        break;
      case "children":
        if (typeof o == "string") En(n, o);
        else if (typeof o == "number" || typeof o == "bigint")
          En(n, "" + o);
        else return;
        break;
      case "onScroll":
        o != null && Pe("scroll", n);
        return;
      case "onScrollEnd":
        o != null && Pe("scrollend", n);
        return;
      case "onClick":
        o != null && (n.onclick = An);
        return;
      case "suppressContentEditableWarning":
      case "suppressHydrationWarning":
      case "innerHTML":
      case "ref":
        return;
      case "innerText":
      case "textContent":
        return;
      default:
        if (!Oe.hasOwnProperty(l))
          e: {
            if (l[0] === "o" && l[1] === "n" && (s = l.endsWith("Capture"), h = l.slice(2, s ? l.length - 7 : void 0), a = n[an] || null, a = a != null ? a[l] : null, typeof a == "function" && n.removeEventListener(h, a, s), typeof o == "function")) {
              typeof a != "function" && a !== null && (l in n ? n[l] = null : n.hasAttribute(l) && n.removeAttribute(l)), n.addEventListener(h, o, s);
              break e;
            }
            xe = !0, l in n ? n[l] = o : o === !0 ? n.setAttribute(l, "") : St(n, l, o);
          }
        return;
    }
    xe = !0;
  }
  function dn(n, a, l) {
    switch (a) {
      case "div":
      case "span":
      case "svg":
      case "path":
      case "a":
      case "g":
      case "p":
      case "li":
        break;
      case "img":
        Pe("error", n), Pe("load", n);
        var o = !1, s = !1, h;
        for (h in l)
          if (l.hasOwnProperty(h)) {
            var b = l[h];
            if (b != null)
              switch (h) {
                case "src":
                  o = !0;
                  break;
                case "srcSet":
                  s = !0;
                  break;
                case "children":
                case "dangerouslySetInnerHTML":
                  throw Error(i(137, a));
                default:
                  We(n, a, h, b, l, null);
              }
          }
        s && We(n, a, "srcSet", l.srcSet, l, null), o && We(n, a, "src", l.src, l, null);
        return;
      case "input":
        Pe("invalid", n);
        var O = h = b = s = null, T = null, k = null;
        for (o in l)
          if (l.hasOwnProperty(o)) {
            var V = l[o];
            if (V != null)
              switch (o) {
                case "name":
                  s = V;
                  break;
                case "type":
                  b = V;
                  break;
                case "checked":
                  T = V;
                  break;
                case "defaultChecked":
                  k = V;
                  break;
                case "value":
                  h = V;
                  break;
                case "defaultValue":
                  O = V;
                  break;
                case "children":
                case "dangerouslySetInnerHTML":
                  if (V != null)
                    throw Error(i(137, a));
                  break;
                default:
                  We(n, a, o, V, l, null);
              }
          }
        fi(
          n,
          h,
          O,
          T,
          k,
          b,
          s,
          !1
        );
        return;
      case "select":
        Pe("invalid", n), o = b = h = null;
        for (s in l)
          if (l.hasOwnProperty(s) && (O = l[s], O != null))
            switch (s) {
              case "value":
                h = O;
                break;
              case "defaultValue":
                b = O;
                break;
              case "multiple":
                o = O;
              default:
                We(n, a, s, O, l, null);
            }
        a = h, l = b, n.multiple = !!o, a != null ? Pn(n, !!o, a, !1) : l != null && Pn(n, !!o, l, !0);
        return;
      case "textarea":
        Pe("invalid", n), h = s = o = null;
        for (b in l)
          if (l.hasOwnProperty(b) && (O = l[b], O != null))
            switch (b) {
              case "value":
                o = O;
                break;
              case "defaultValue":
                s = O;
                break;
              case "children":
                h = O;
                break;
              case "dangerouslySetInnerHTML":
                if (O != null) throw Error(i(91));
                break;
              default:
                We(n, a, b, O, l, null);
            }
        Yn(n, o, s, h);
        return;
      case "option":
        for (T in l)
          l.hasOwnProperty(T) && (o = l[T], o != null) && (T === "selected" ? n.selected = o && typeof o != "function" && typeof o != "symbol" : We(n, a, T, o, l, null));
        return;
      case "dialog":
        Pe("beforetoggle", n), Pe("toggle", n), Pe("cancel", n), Pe("close", n);
        break;
      case "iframe":
      case "object":
        Pe("load", n);
        break;
      case "video":
      case "audio":
        for (o = 0; o < qc.length; o++)
          Pe(qc[o], n);
        break;
      case "image":
        Pe("error", n), Pe("load", n);
        break;
      case "details":
        Pe("toggle", n);
        break;
      case "embed":
      case "source":
      case "link":
        Pe("error", n), Pe("load", n);
      case "area":
      case "base":
      case "br":
      case "col":
      case "hr":
      case "keygen":
      case "meta":
      case "param":
      case "track":
      case "wbr":
      case "menuitem":
        for (k in l)
          if (l.hasOwnProperty(k) && (o = l[k], o != null))
            switch (k) {
              case "children":
              case "dangerouslySetInnerHTML":
                throw Error(i(137, a));
              default:
                We(n, a, k, o, l, null);
            }
        return;
      default:
        if (pl(a)) {
          for (V in l)
            l.hasOwnProperty(V) && (o = l[V], o !== void 0 && Pm(
              n,
              a,
              V,
              o,
              l,
              void 0
            ));
          return;
        }
    }
    for (O in l)
      l.hasOwnProperty(O) && (o = l[O], o != null && We(n, a, O, o, l, null));
  }
  var fD = {};
  function dD(n, a, l, o) {
    switch (a) {
      case "div":
      case "span":
      case "svg":
      case "path":
      case "a":
      case "g":
      case "p":
      case "li":
        break;
      case "input":
        var s = null, h = null, b = null, O = null, T = null, k = null, V = null;
        for (B in l) {
          var Q = l[B];
          if (l.hasOwnProperty(B) && Q != null)
            switch (B) {
              case "checked":
                break;
              case "value":
                break;
              case "defaultValue":
                T = Q;
              default:
                o.hasOwnProperty(B) || We(n, a, B, null, o, Q);
            }
        }
        for (var I in o) {
          var B = o[I];
          if (Q = l[I], o.hasOwnProperty(I) && (B != null || Q != null))
            switch (I) {
              case "type":
                B !== Q && (xe = !0), h = B;
                break;
              case "name":
                B !== Q && (xe = !0), s = B;
                break;
              case "checked":
                B !== Q && (xe = !0), k = B;
                break;
              case "defaultChecked":
                B !== Q && (xe = !0), V = B;
                break;
              case "value":
                B !== Q && (xe = !0), b = B;
                break;
              case "defaultValue":
                B !== Q && (xe = !0), O = B;
                break;
              case "children":
              case "dangerouslySetInnerHTML":
                if (B != null)
                  throw Error(i(137, a));
                break;
              default:
                B !== Q && We(
                  n,
                  a,
                  I,
                  B,
                  o,
                  Q
                );
            }
        }
        bn(
          n,
          b,
          O,
          T,
          k,
          V,
          h,
          s
        );
        return;
      case "select":
        B = b = O = I = null;
        for (h in l)
          if (T = l[h], l.hasOwnProperty(h) && T != null)
            switch (h) {
              case "value":
                break;
              case "multiple":
                B = T;
              default:
                o.hasOwnProperty(h) || We(
                  n,
                  a,
                  h,
                  null,
                  o,
                  T
                );
            }
        for (s in o)
          if (h = o[s], T = l[s], o.hasOwnProperty(s) && (h != null || T != null))
            switch (s) {
              case "value":
                h !== T && (xe = !0), I = h;
                break;
              case "defaultValue":
                h !== T && (xe = !0), O = h;
                break;
              case "multiple":
                h !== T && (xe = !0), b = h;
              default:
                h !== T && We(
                  n,
                  a,
                  s,
                  h,
                  o,
                  T
                );
            }
        a = O, l = b, o = B, I != null ? Pn(n, !!l, I, !1) : !!o != !!l && (a != null ? Pn(n, !!l, a, !0) : Pn(n, !!l, l ? [] : "", !1));
        return;
      case "textarea":
        B = I = null;
        for (O in l)
          if (s = l[O], l.hasOwnProperty(O) && s != null && !o.hasOwnProperty(O))
            switch (O) {
              case "value":
                break;
              case "children":
                break;
              default:
                We(n, a, O, null, o, s);
            }
        for (b in o)
          if (s = o[b], h = l[b], o.hasOwnProperty(b) && (s != null || h != null))
            switch (b) {
              case "value":
                s !== h && (xe = !0), I = s;
                break;
              case "defaultValue":
                s !== h && (xe = !0), B = s;
                break;
              case "children":
                break;
              case "dangerouslySetInnerHTML":
                if (s != null) throw Error(i(91));
                break;
              default:
                s !== h && We(n, a, b, s, o, h);
            }
        Ru(n, I, B);
        return;
      case "option":
        for (var oe in l)
          I = l[oe], l.hasOwnProperty(oe) && I != null && !o.hasOwnProperty(oe) && (oe === "selected" ? n.selected = !1 : We(
            n,
            a,
            oe,
            null,
            o,
            I
          ));
        for (T in o)
          I = o[T], B = l[T], o.hasOwnProperty(T) && I !== B && (I != null || B != null) && (T === "selected" ? (I !== B && (xe = !0), n.selected = I && typeof I != "function" && typeof I != "symbol") : We(
            n,
            a,
            T,
            I,
            o,
            B
          ));
        return;
      case "img":
      case "link":
      case "area":
      case "base":
      case "br":
      case "col":
      case "embed":
      case "hr":
      case "keygen":
      case "meta":
      case "param":
      case "source":
      case "track":
      case "wbr":
      case "menuitem":
        for (var me in l)
          I = l[me], l.hasOwnProperty(me) && I != null && !o.hasOwnProperty(me) && We(n, a, me, null, o, I);
        for (k in o)
          if (I = o[k], B = l[k], o.hasOwnProperty(k) && I !== B && (I != null || B != null))
            switch (k) {
              case "children":
              case "dangerouslySetInnerHTML":
                if (I != null)
                  throw Error(i(137, a));
                break;
              default:
                We(
                  n,
                  a,
                  k,
                  I,
                  o,
                  B
                );
            }
        return;
      default:
        if (pl(a)) {
          for (var Me in l)
            I = l[Me], l.hasOwnProperty(Me) && I !== void 0 && !o.hasOwnProperty(Me) && Pm(
              n,
              a,
              Me,
              void 0,
              o,
              I
            );
          for (V in o)
            I = o[V], B = l[V], !o.hasOwnProperty(V) || I === B || I === void 0 && B === void 0 || Pm(
              n,
              a,
              V,
              I,
              o,
              B
            );
          return;
        }
    }
    for (var L in l)
      I = l[L], l.hasOwnProperty(L) && I != null && !o.hasOwnProperty(L) && We(n, a, L, null, o, I);
    for (Q in o)
      I = o[Q], B = l[Q], !o.hasOwnProperty(Q) || I === B || I == null && B == null || We(n, a, Q, I, o, B);
  }
  function G_(n) {
    switch (n) {
      case "css":
      case "script":
      case "font":
      case "img":
      case "image":
      case "input":
      case "link":
        return !0;
      default:
        return !1;
    }
  }
  function hD() {
    if (typeof performance.getEntriesByType == "function") {
      for (var n = 0, a = 0, l = performance.getEntriesByType("resource"), o = 0; o < l.length; o++) {
        var s = l[o], h = s.transferSize, b = s.initiatorType, O = s.duration;
        if (h && O && G_(b)) {
          for (b = 0, O = s.responseEnd, o += 1; o < l.length; o++) {
            var T = l[o], k = T.startTime;
            if (k > O) break;
            var V = T.transferSize, Q = T.initiatorType;
            V && G_(Q) && (T = T.responseEnd, b += V * (T < O ? 1 : (O - k) / (T - k)));
          }
          if (--o, a += 8 * (h + b) / (s.duration / 1e3), n++, 10 < n) break;
        }
      }
      if (0 < n) return a / n / 1e6;
    }
    return navigator.connection && (n = navigator.connection.downlink, typeof n == "number") ? n : 5;
  }
  var Um = null, Im = null;
  function Yc(n) {
    return n.nodeType === 9 ? n : n.ownerDocument;
  }
  function Y_(n) {
    switch (n) {
      case "http://www.w3.org/2000/svg":
        return 1;
      case "http://www.w3.org/1998/Math/MathML":
        return 2;
      default:
        return 0;
    }
  }
  function V_(n, a) {
    if (n === 0)
      switch (a) {
        case "svg":
          return 1;
        case "math":
          return 2;
        default:
          return 0;
      }
    return n === 1 && a === "foreignObject" ? 0 : n;
  }
  function K_(n, a, l, o) {
    return l = Yc(
      l
    ).createElement(n), l[xt] = o, l[an] = a, dn(l, n, a), ne(l), l;
  }
  function Lm(n, a) {
    return n === "textarea" || n === "noscript" || typeof a.children == "string" || typeof a.children == "number" || typeof a.children == "bigint" || typeof a.dangerouslySetInnerHTML == "object" && a.dangerouslySetInnerHTML !== null && a.dangerouslySetInnerHTML.__html != null;
  }
  var km = null;
  function vD() {
    var n = window.event;
    return n && n.type === "popstate" ? n === km ? !1 : (km = n, !0) : (km = null, !1);
  }
  var Hm = typeof setTimeout == "function" ? setTimeout : void 0, mD = typeof clearTimeout == "function" ? clearTimeout : void 0, X_ = typeof Promise == "function" ? Promise : void 0, Z_ = typeof requestAnimationFrame == "function" ? requestAnimationFrame : Hm, pD = typeof queueMicrotask == "function" ? queueMicrotask : typeof X_ < "u" ? function(n) {
    return X_.resolve(null).then(n).catch(gD);
  } : Hm;
  function gD(n) {
    setTimeout(function() {
      throw n;
    });
  }
  function zi(n) {
    return n === "head";
  }
  function Q_(n, a) {
    var l = a, o = 0;
    do {
      var s = l.nextSibling;
      if (n.removeChild(l), s && s.nodeType === 8)
        if (l = s.data, l === "/$" || l === "/&") {
          if (o === 0) {
            n.removeChild(s), po(a);
            return;
          }
          o--;
        } else if (l === "$" || l === "$?" || l === "$~" || l === "$!" || l === "&")
          o++;
        else if (l === "html")
          Xm(
            n.ownerDocument.documentElement
          );
        else if (l === "head") {
          l = n.ownerDocument.head, Xm(l);
          for (var h = l.firstChild; h; ) {
            var b = h.nextSibling, O = h.nodeName;
            h[vl] || O === "SCRIPT" || O === "STYLE" || O === "LINK" && h.rel.toLowerCase() === "stylesheet" || l.removeChild(h), h = b;
          }
        } else
          l === "body" && Xm(n.ownerDocument.body);
      l = s;
    } while (l);
    po(a);
  }
  function F_(n, a) {
    var l = n;
    n = 0;
    do {
      var o = l.nextSibling;
      if (l.nodeType === 1 ? a ? (l._stashedDisplay = l.style.display, l.style.display = "none") : (l.style.display = l._stashedDisplay || "", l.getAttribute("style") === "" && l.removeAttribute("style")) : l.nodeType === 3 && (a ? (l._stashedText = l.nodeValue, l.nodeValue = "") : l.nodeValue = l._stashedText || ""), o && o.nodeType === 8)
        if (l = o.data, l === "/$") {
          if (n === 0) break;
          n--;
        } else
          l !== "$" && l !== "$?" && l !== "$~" && l !== "$!" || n++;
      l = o;
    } while (l);
  }
  function J_(n, a, l) {
    if (a = CSS.escape(a) !== a ? "r-" + btoa(a).replace(/=/g, "") : a, n.style.viewTransitionName = a, l != null && (n.style.viewTransitionClass = l), l = getComputedStyle(n), l.display === "inline") {
      if (a = n.getClientRects(), a.length === 1) var o = 1;
      else
        for (var s = o = 0; s < a.length; s++) {
          var h = a[s];
          0 < h.width && 0 < h.height && o++;
        }
      o === 1 && (n = n.style, n.display = a.length === 1 ? "inline-block" : "block", n.marginTop = "-" + l.paddingTop, n.marginBottom = "-" + l.paddingBottom);
    }
  }
  function W_(n, a) {
    n = n.style, a = a.style;
    var l = a != null ? a.hasOwnProperty("viewTransitionName") ? a.viewTransitionName : a.hasOwnProperty("view-transition-name") ? a["view-transition-name"] : null : null;
    n.viewTransitionName = l == null || typeof l == "boolean" ? "" : ("" + l).trim(), l = a != null ? a.hasOwnProperty("viewTransitionClass") ? a.viewTransitionClass : a.hasOwnProperty("view-transition-class") ? a["view-transition-class"] : null : null, n.viewTransitionClass = l == null || typeof l == "boolean" ? "" : ("" + l).trim(), n.display === "inline-block" && (a == null ? n.display = n.margin = "" : (l = a.display, n.display = l == null || typeof l == "boolean" ? "" : l, l = a.margin, l != null ? n.margin = l : (l = a.hasOwnProperty("marginTop") ? a.marginTop : a["margin-top"], n.marginTop = l == null || typeof l == "boolean" ? "" : l, a = a.hasOwnProperty("marginBottom") ? a.marginBottom : a["margin-bottom"], n.marginBottom = a == null || typeof a == "boolean" ? "" : a)));
  }
  function yD(n, a, l) {
    return l = l.ownerDocument.defaultView, {
      rect: n,
      abs: a.position === "absolute" || a.position === "fixed",
      clip: a.clipPath !== "none" || a.overflow !== "visible" || a.filter !== "none" || a.mask !== "none" || a.mask !== "none" || a.borderRadius !== "0px",
      view: 0 <= n.bottom && 0 <= n.right && n.top <= l.innerHeight && n.left <= l.innerWidth
    };
  }
  function Bm(n) {
    var a = n.getBoundingClientRect(), l = getComputedStyle(n);
    return yD(a, l, n);
  }
  function bD(n) {
    return n.documentElement.clientHeight;
  }
  function _D(n) {
    this.addEventListener("load", n), this.addEventListener("error", n);
  }
  function xD(n, a, l, o, s, h, b, O, T) {
    var k = a.nodeType === 9 ? a : a.ownerDocument;
    try {
      var V = k.startViewTransition({
        update: function() {
          var I = k.defaultView, B = I.navigation && I.navigation.transition, oe = k.fonts.status;
          o();
          var me = [];
          if (oe === "loaded" && (bD(k), k.fonts.status === "loading" && me.push(k.fonts.ready)), oe = me.length, n !== null)
            for (var Me = n.suspenseyImages, L = 0, j = 0; j < Me.length; j++) {
              var H = Me[j];
              if (!H.complete) {
                var Z = H.getBoundingClientRect();
                if (0 < Z.bottom && 0 < Z.right && Z.top < I.innerHeight && Z.left < I.innerWidth) {
                  if (L += _x(H), L > pd) {
                    me.length = oe;
                    break;
                  }
                  H = new Promise(
                    _D.bind(H)
                  ), me.push(H);
                }
              }
            }
          if (0 < me.length)
            return I = Promise.race([
              Promise.all(me),
              new Promise(function(de) {
                return setTimeout(de, 500);
              })
            ]).then(s, s), (B ? Promise.allSettled([B.finished, I]) : I).then(h, h);
          if (s(), B)
            return B.finished.then(
              h,
              h
            );
          h();
        },
        types: l
      });
      k.__reactViewTransition = V;
      var Q = [];
      return V.ready.then(
        function() {
          for (var I = k.documentElement.getAnimations({
            subtree: !0
          }), B = 0; B < I.length; B++) {
            var oe = I[B], me = oe.effect, Me = me.pseudoElement;
            if (Me != null && Me.startsWith("::view-transition")) {
              Q.push(oe), oe = me.getKeyframes();
              for (var L = Me = void 0, j = !0, H = 0; H < oe.length; H++) {
                var Z = oe[H], de = Z.width;
                if (Me === void 0) Me = de;
                else if (Me !== de) {
                  j = !1;
                  break;
                }
                if (de = Z.height, L === void 0) L = de;
                else if (L !== de) {
                  j = !1;
                  break;
                }
                delete Z.width, delete Z.height, Z.transform === "none" && delete Z.transform;
              }
              j && Me !== void 0 && L !== void 0 && (me.setKeyframes(oe), j = getComputedStyle(
                me.target,
                me.pseudoElement
              ), j.width !== Me || j.height !== L) && (j = oe[0], j.width = Me, j.height = L, j = oe[oe.length - 1], j.width = Me, j.height = L, me.setKeyframes(oe));
            }
          }
          b();
        },
        function(I) {
          k.__reactViewTransition === V && (k.__reactViewTransition = null);
          try {
            typeof I == "object" && I !== null && I.name === "InvalidStateError" && (I.message === "View transition was skipped because document visibility state is hidden." || I.message === "Skipping view transition because document visibility state has become hidden." || I.message === "Skipping view transition because viewport size changed." || I.message === "Transition was aborted because of invalid state") && (I = null), I !== null && T(I);
          } finally {
            o(), s(), b();
          }
        }
      ), V.finished.finally(function() {
        for (var I = 0; I < Q.length; I++)
          Q[I].cancel();
        k.__reactViewTransition === V && (k.__reactViewTransition = null), O();
      }), V;
    } catch {
      return o(), s(), b(), null;
    }
  }
  function Hl(n, a) {
    this._scope = document.documentElement, this._selector = "::view-transition-" + n + "(" + a + ")";
  }
  Hl.prototype.animate = function(n, a) {
    return a = typeof a == "number" ? { duration: a } : P({}, a), a.pseudoElement = this._selector, this._scope.animate(n, a);
  }, Hl.prototype.getAnimations = function() {
    for (var n = this._scope, a = this._selector, l = n.getAnimations({ subtree: !0 }), o = [], s = 0; s < l.length; s++) {
      var h = l[s].effect;
      h !== null && h.target === n && h.pseudoElement === a && o.push(l[s]);
    }
    return o;
  }, Hl.prototype.getComputedStyle = function() {
    return getComputedStyle(this._scope, this._selector);
  };
  function ex(n) {
    return {
      name: n,
      group: new Hl("group", n),
      imagePair: new Hl("image-pair", n),
      old: new Hl("old", n),
      new: new Hl("new", n)
    };
  }
  function er(n) {
    this._fragmentFiber = n, this._observers = this._eventListeners = null;
  }
  er.prototype.addEventListener = function(n, a, l) {
    var o = null, s = null;
    if (!(l != null && typeof l != "boolean" && (o = l.signal || null, o !== null && o.aborted))) {
      this._eventListeners === null && (this._eventListeners = []);
      var h = this._eventListeners;
      if (nx(h, n, a, l) === -1) {
        var b = this, O = a;
        l != null && typeof l != "boolean" && l.once === !0 && (O = function(T) {
          b.removeEventListener(
            n,
            a,
            l
          ), typeof a == "function" ? a.call(this, T) : a.handleEvent(T);
        }), o !== null && (s = b.removeEventListener.bind(
          b,
          n,
          a,
          l
        ), o.addEventListener("abort", s, { once: !0 }), s = o.removeEventListener.bind(o, "abort", s)), o = co(l), h.push({
          type: n,
          listener: a,
          optionsOrUseCapture: l,
          attachedListener: O,
          cleanup: s
        }), p(
          this._fragmentFiber.child,
          !1,
          SD,
          n,
          O,
          o
        );
      }
      this._eventListeners = h;
    }
  };
  function SD(n, a, l, o) {
    return E(n).addEventListener(
      a,
      l,
      o
    ), !1;
  }
  er.prototype.removeEventListener = function(n, a, l) {
    var o = this._eventListeners;
    if (o !== null && (a = nx(
      o,
      n,
      a,
      l
    ), a !== -1)) {
      var s = o[a];
      l = s.attachedListener;
      var h = s.cleanup;
      s = co(s.optionsOrUseCapture), p(
        this._fragmentFiber.child,
        !1,
        wD,
        n,
        l,
        s
      ), o.splice(a, 1), h !== null && h();
    }
  };
  function wD(n, a, l, o) {
    return E(n).removeEventListener(
      a,
      l,
      o
    ), !1;
  }
  function co(n) {
    return n != null && typeof n != "boolean" && (n.once === !0 || n.signal instanceof AbortSignal) ? { capture: n.capture, passive: n.passive } : n;
  }
  function tx(n) {
    return n == null ? "c=0" : typeof n == "boolean" ? "c=" + (n ? "1" : "0") : "c=" + (n.capture ? "1" : "0");
  }
  function nx(n, a, l, o) {
    if (n.length === 0) return -1;
    o = tx(o);
    for (var s = 0; s < n.length; s++) {
      var h = n[s];
      if (h.type === a && h.listener === l && tx(h.optionsOrUseCapture) === o)
        return s;
    }
    return -1;
  }
  er.prototype.dispatchEvent = function(n) {
    var a = y(
      this._fragmentFiber
    );
    if (a === null) return !0;
    a = E(a);
    var l = this._eventListeners;
    if (l !== null && 0 < l.length || !n.bubbles) {
      var o = a.nodeType === 9 ? a.createComment("") : document.createTextNode("");
      if (l)
        for (var s = 0; s < l.length; s++) {
          var h = l[s];
          o.addEventListener(
            h.type,
            h.attachedListener,
            co(h.optionsOrUseCapture)
          );
        }
      if (a.appendChild(o), n = o.dispatchEvent(n), l)
        for (s = 0; s < l.length; s++)
          h = l[s], o.removeEventListener(
            h.type,
            h.attachedListener,
            co(h.optionsOrUseCapture)
          );
      return a.removeChild(o), n;
    }
    return a.dispatchEvent(n);
  }, er.prototype.focus = function(n) {
    p(
      this._fragmentFiber.child,
      !0,
      rx,
      n,
      void 0,
      void 0
    );
  };
  function rx(n, a) {
    return n.tag === 6 ? !1 : (n = E(n), PD(n, a));
  }
  er.prototype.focusLast = function(n) {
    var a = [];
    p(
      this._fragmentFiber.child,
      !0,
      $m,
      a,
      void 0,
      void 0
    );
    for (var l = a.length - 1; 0 <= l && !rx(a[l], n); l--) ;
  };
  function $m(n, a) {
    return a.push(n), !1;
  }
  er.prototype.blur = function() {
    var n = y(
      this._fragmentFiber
    );
    n !== null && (n = E(n), n = Yc(n).activeElement, n !== null && p(
      this._fragmentFiber.child,
      !1,
      OD,
      n,
      void 0,
      void 0
    ));
  };
  function OD(n, a) {
    return n.tag === 6 ? !1 : (n = E(n), n === a || n.contains(a) ? (a.blur(), !0) : !1);
  }
  er.prototype.observeUsing = function(n) {
    this._observers === null && (this._observers = /* @__PURE__ */ new Set()), this._observers.add(n), p(
      this._fragmentFiber.child,
      !1,
      ED,
      n,
      void 0,
      void 0
    );
  };
  function ED(n, a) {
    return n.tag === 6 || (n = E(n), a.observe(n)), !1;
  }
  er.prototype.unobserveUsing = function(n) {
    var a = this._observers;
    if (a !== null && a.has(n)) {
      a.delete(n), p(
        this._fragmentFiber.child,
        !1,
        AD,
        n,
        void 0,
        void 0
      );
      for (var l = a = 0; l < qr.length; l++) {
        var o = qr[l];
        o.fragmentInstance === this && o.observer === n ? n.unobserve(o.instance) : qr[a++] = o;
      }
      qr.length = a;
    }
  };
  function AD(n, a) {
    return n.tag === 6 || (n = E(n), a.unobserve(n)), !1;
  }
  var qr = [], qm = !1;
  function TD(n, a, l) {
    qr.push({
      fragmentInstance: n,
      observer: a,
      instance: l
    }), qm || (qm = !0, UD(function() {
      qm = !1;
      var o = qr;
      qr = [];
      for (var s = 0; s < o.length; s++) {
        var h = o[s];
        h.observer.unobserve(h.instance);
      }
    }));
  }
  er.prototype.getClientRects = function() {
    var n = [];
    return p(
      this._fragmentFiber.child,
      !1,
      CD,
      n,
      void 0,
      void 0
    ), n;
  };
  function CD(n, a) {
    if (n.tag === 6) {
      n = n.stateNode;
      var l = n.ownerDocument.createRange();
      l.selectNodeContents(n), a.push.apply(a, l.getClientRects());
    } else
      n = E(n), a.push.apply(a, n.getClientRects());
    return !1;
  }
  er.prototype.getRootNode = function(n) {
    var a = y(
      this._fragmentFiber
    );
    return a === null ? this : E(a).getRootNode(n);
  }, er.prototype.compareDocumentPosition = function(n) {
    var a = y(
      this._fragmentFiber
    );
    if (a === null) return Node.DOCUMENT_POSITION_DISCONNECTED;
    var l = [];
    p(
      this._fragmentFiber.child,
      !1,
      $m,
      l,
      void 0,
      void 0
    );
    var o = E(a);
    if (l.length === 0) {
      if (l = o, _(this._fragmentFiber)) {
        e: {
          for (a = this._fragmentFiber.return; a !== null; ) {
            if (a.tag === 4) {
              a = a.stateNode.containerInfo;
              break e;
            }
            if (a.tag === 3 || a.tag === 5 || a.tag === 27)
              break;
            a = a.return;
          }
          a = null;
        }
        a != null && (l = a);
      }
      a = this._fragmentFiber;
      var s = o = l.compareDocumentPosition(n);
      return l === n ? s = Node.DOCUMENT_POSITION_CONTAINS : o & Node.DOCUMENT_POSITION_CONTAINED_BY && (l = S(a)[1], l === null ? s = Node.DOCUMENT_POSITION_PRECEDING : (n = E(l).compareDocumentPosition(
        n
      ), s = n === 0 || n & Node.DOCUMENT_POSITION_FOLLOWING ? Node.DOCUMENT_POSITION_FOLLOWING : Node.DOCUMENT_POSITION_PRECEDING)), s |= Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC;
    }
    a = E(l[0]), s = E(l[l.length - 1]);
    var h = _(this._fragmentFiber) ? a.parentElement : o;
    if (h == null)
      return Node.DOCUMENT_POSITION_DISCONNECTED;
    o = h.compareDocumentPosition(a) & Node.DOCUMENT_POSITION_CONTAINED_BY, h = h.compareDocumentPosition(s) & Node.DOCUMENT_POSITION_CONTAINED_BY;
    var b = a.compareDocumentPosition(n), O = s.compareDocumentPosition(n), T = b & Node.DOCUMENT_POSITION_CONTAINED_BY || O & Node.DOCUMENT_POSITION_CONTAINED_BY;
    return O = o && h && b & Node.DOCUMENT_POSITION_FOLLOWING && O & Node.DOCUMENT_POSITION_PRECEDING, a = o && a === n || h && s === n || T || O ? Node.DOCUMENT_POSITION_CONTAINED_BY : !o && a === n || !h && s === n ? Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC : b, a & Node.DOCUMENT_POSITION_DISCONNECTED || a & Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC || MD(
      a,
      this._fragmentFiber,
      l[0],
      l[l.length - 1],
      n
    ) ? a : Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC;
  };
  function MD(n, a, l, o, s) {
    var h = Ir(s);
    if (n & Node.DOCUMENT_POSITION_CONTAINED_BY) {
      if (l = !!h)
        e: {
          for (; h !== null; ) {
            if (h.tag === 7 && (h === a || h.alternate === a)) {
              l = !0;
              break e;
            }
            h = h.return;
          }
          l = !1;
        }
      return l;
    }
    if (n & Node.DOCUMENT_POSITION_CONTAINS) {
      if (h === null)
        return h = s.ownerDocument, s === h || s === h.documentElement || s === h.body;
      e: {
        for (h = a, a = y(a); h !== null; ) {
          if (!(h.tag !== 5 && h.tag !== 3 && h.tag !== 27 || h !== a && h.alternate !== a)) {
            h = !0;
            break e;
          }
          h = h.return;
        }
        h = !1;
      }
      return h;
    }
    return n & Node.DOCUMENT_POSITION_PRECEDING ? ((a = !!h) && !(a = h === l) && (a = M(
      l,
      h,
      D
    ), a === null ? a = !1 : (p(
      a,
      !0,
      N,
      h,
      l
    ), h = A, A = null, a = h !== null)), a) : n & Node.DOCUMENT_POSITION_FOLLOWING ? ((a = !!h) && !(a = h === o) && (a = M(
      o,
      h,
      D
    ), a === null ? a = !1 : (p(
      a,
      !0,
      R,
      h,
      o
    ), h = A, C = A = null, a = h !== null)), a) : !1;
  }
  function ax(n, a) {
    var l = n.ownerDocument.createRange();
    l.selectNodeContents(n), n = l.getBoundingClientRect(), window.scrollTo(
      window.scrollX + n.left,
      a ? window.scrollY + n.top : window.scrollY + n.bottom - window.innerHeight
    );
  }
  er.prototype.scrollIntoView = function(n) {
    if (typeof n == "object") throw Error(i(566));
    var a = [];
    p(
      this._fragmentFiber.child,
      !1,
      $m,
      a,
      void 0,
      void 0
    );
    var l = n !== !1;
    if (a.length === 0) {
      var o = S(
        this._fragmentFiber
      );
      if (o = l ? o[1] || o[0] || y(this._fragmentFiber) : o[0] || o[1], o === null) return;
      if (o.tag === 6) {
        n = E(o), ax(n, l);
        return;
      }
      if (o = E(o), o.nodeType !== 9) {
        if (o.nodeType === 11) {
          l = "host" in o ? o.host : null, l !== null && l.scrollIntoView(n);
          return;
        }
        o.scrollIntoView(n);
      }
    }
    for (o = l ? a.length - 1 : 0; o !== (l ? -1 : a.length); ) {
      var s = a[o];
      s.tag === 6 ? (s = E(s), ax(s, l)) : E(s).scrollIntoView(n), o += l ? -1 : 1;
    }
  };
  function ND(n, a) {
    return n = E(n), ix(n, a), !1;
  }
  function ix(n, a) {
    n.reactFragments == null && (n.reactFragments = /* @__PURE__ */ new Set()), n.reactFragments.add(a);
  }
  function lx(n, a) {
    var l = a._eventListeners;
    if (l !== null)
      for (var o = 0; o < l.length; o++) {
        var s = l[o];
        n.addEventListener(
          s.type,
          s.attachedListener,
          co(s.optionsOrUseCapture)
        );
      }
    n.nodeType !== 3 && (l = a._observers, l !== null && l.forEach(function(h) {
      for (var b = 0, O = 0; O < qr.length; O++) {
        var T = qr[O];
        (T.fragmentInstance !== a || T.observer !== h || T.instance !== n) && (qr[b++] = T);
      }
      qr.length = b, h.observe(n);
    }), ix(n, a));
  }
  function DD(n, a) {
    var l = a._eventListeners;
    if (l !== null)
      for (var o = 0; o < l.length; o++) {
        var s = l[o];
        n.removeEventListener(
          s.type,
          s.attachedListener,
          co(s.optionsOrUseCapture)
        );
      }
    n.nodeType !== 3 && (l = a._observers, l !== null && l.forEach(function(h) {
      typeof h.rootMargin == "string" ? TD(
        a,
        h,
        n
      ) : h.unobserve(n);
    }), n.reactFragments != null && n.reactFragments.delete(a));
  }
  function Gm(n) {
    var a = n.firstChild;
    for (a && a.nodeType === 10 && (a = a.nextSibling); a; ) {
      var l = a;
      switch (a = a.nextSibling, l.nodeName) {
        case "HTML":
        case "HEAD":
        case "BODY":
          Gm(l), Nu(l);
          continue;
        case "SCRIPT":
        case "STYLE":
          continue;
        case "LINK":
          if (l.rel.toLowerCase() === "stylesheet") continue;
      }
      n.removeChild(l);
    }
  }
  function jD(n, a, l, o) {
    for (; n.nodeType === 1; ) {
      var s = l;
      if (n.nodeName.toLowerCase() !== a.toLowerCase()) {
        if (!o && (n.nodeName !== "INPUT" || n.type !== "hidden"))
          break;
      } else if (o) {
        if (!n[vl])
          switch (a) {
            case "meta":
              if (!n.hasAttribute("itemprop")) break;
              return n;
            case "link":
              if (h = n.getAttribute("rel"), h === "stylesheet" && n.hasAttribute("data-precedence"))
                break;
              if (h !== s.rel || n.getAttribute("href") !== (s.href == null || s.href === "" ? null : s.href) || n.getAttribute("crossorigin") !== (s.crossOrigin == null ? null : s.crossOrigin) || n.getAttribute("title") !== (s.title == null ? null : s.title))
                break;
              return n;
            case "style":
              if (n.hasAttribute("data-precedence")) break;
              return n;
            case "script":
              if (h = n.getAttribute("src"), (h !== (s.src == null ? null : s.src) || n.getAttribute("type") !== (s.type == null ? null : s.type) || n.getAttribute("crossorigin") !== (s.crossOrigin == null ? null : s.crossOrigin)) && h && n.hasAttribute("async") && !n.hasAttribute("itemprop"))
                break;
              return n;
            default:
              return n;
          }
      } else if (a === "input" && n.type === "hidden") {
        var h = s.name == null ? null : "" + s.name;
        if (s.type === "hidden" && n.getAttribute("name") === h)
          return n;
      } else return n;
      if (n = xr(n.nextSibling), n === null) break;
    }
    return null;
  }
  function zD(n, a, l) {
    if (a === "") return null;
    for (; n.nodeType !== 3; )
      if ((n.nodeType !== 1 || n.nodeName !== "INPUT" || n.type !== "hidden") && !l || (n = xr(n.nextSibling), n === null)) return null;
    return n;
  }
  function ux(n, a) {
    for (; n.nodeType !== 8; )
      if ((n.nodeType !== 1 || n.nodeName !== "INPUT" || n.type !== "hidden") && !a || (n = xr(n.nextSibling), n === null)) return null;
    return n;
  }
  function Ym(n) {
    return n.data === "$?" || n.data === "$~";
  }
  function Vm(n) {
    return n.data === "$!" || n.data === "$?" && n.ownerDocument.readyState !== "loading";
  }
  function RD(n, a) {
    var l = n.ownerDocument;
    if (n.data === "$~") n._reactRetry = a;
    else if (n.data !== "$?" || l.readyState !== "loading")
      a();
    else {
      var o = function() {
        a(), l.removeEventListener("DOMContentLoaded", o);
      };
      l.addEventListener("DOMContentLoaded", o), n._reactRetry = o;
    }
  }
  function xr(n) {
    for (; n != null; n = n.nextSibling) {
      var a = n.nodeType;
      if (a === 1 || a === 3) break;
      if (a === 8) {
        if (a = n.data, a === "$" || a === "$!" || a === "$?" || a === "$~" || a === "&" || a === "F!" || a === "F")
          break;
        if (a === "/$" || a === "/&") return null;
      }
    }
    return n;
  }
  var Km = null;
  function ox(n) {
    n = n.nextSibling;
    for (var a = 0; n; ) {
      if (n.nodeType === 8) {
        var l = n.data;
        if (l === "/$" || l === "/&") {
          if (a === 0)
            return xr(n.nextSibling);
          a--;
        } else
          l !== "$" && l !== "$!" && l !== "$?" && l !== "$~" && l !== "&" || a++;
      }
      n = n.nextSibling;
    }
    return null;
  }
  function cx(n) {
    n = n.previousSibling;
    for (var a = 0; n; ) {
      if (n.nodeType === 8) {
        var l = n.data;
        if (l === "$" || l === "$!" || l === "$?" || l === "$~" || l === "&") {
          if (a === 0) return n;
          a--;
        } else l !== "/$" && l !== "/&" || a++;
      }
      n = n.previousSibling;
    }
    return null;
  }
  function PD(n, a) {
    function l() {
      o = !0;
    }
    if (n.ownerDocument.activeElement === n) return !0;
    var o = !1;
    try {
      n.ownerDocument.addEventListener("focus", l, !0), (n.focus || HTMLElement.prototype.focus).call(n, a);
    } finally {
      n.ownerDocument.removeEventListener("focus", l, !0);
    }
    return o;
  }
  function UD(n) {
    Z_(function() {
      Z_(function(a) {
        return n(a);
      });
    });
  }
  function sx(n, a, l) {
    switch (a = Yc(l), n) {
      case "html":
        if (n = a.documentElement, !n) throw Error(i(452));
        return n;
      case "head":
        if (n = a.head, !n) throw Error(i(453));
        return n;
      case "body":
        if (n = a.body, !n) throw Error(i(454));
        return n;
      default:
        throw Error(i(451));
    }
  }
  function fx(n, a, l) {
    for (var o in l) {
      var s = l[o];
      l.hasOwnProperty(o) && s != null && We(n, a, o, null, fD, s);
    }
    l.dangerouslySetInnerHTML != null && (n.textContent = ""), n.onclick === An && (n.onclick = null), Nu(n);
  }
  function Xm(n) {
    for (var a = n.attributes; a.length; )
      n.removeAttributeNode(a[0]);
    Nu(n);
  }
  var Sr = /* @__PURE__ */ new Map(), dx = /* @__PURE__ */ new Set();
  function Vc(n) {
    if (typeof n.getRootNode == "function") {
      var a = n.getRootNode();
      if (a.nodeType === 9 || a.nodeType === 11) return a;
    }
    return n.nodeType === 9 ? n : n.ownerDocument;
  }
  var ka = K.d;
  K.d = {
    f: ID,
    r: LD,
    D: kD,
    C: HD,
    L: BD,
    m: $D,
    X: GD,
    S: qD,
    M: YD
  };
  function ID() {
    var n = ka.f(), a = ud();
    return n || a;
  }
  function LD(n) {
    var a = ml(n);
    a !== null && a.tag === 5 && a.type === "form" ? v2(a) : ka.r(n);
  }
  var so = typeof document > "u" ? null : document;
  function hx(n, a, l) {
    var o = so;
    if (o && typeof a == "string" && a) {
      var s = vt(a);
      s = 'link[rel="' + n + '"][href="' + s + '"]', typeof l == "string" && (s += '[crossorigin="' + l + '"]'), dx.has(s) || (dx.add(s), n = { rel: n, crossOrigin: l, href: a }, o.querySelector(s) === null && (a = o.createElement("link"), dn(a, "link", n), ne(a), o.head.appendChild(a)));
    }
  }
  function kD(n) {
    ka.D(n), hx("dns-prefetch", n, null);
  }
  function HD(n, a) {
    ka.C(n, a), hx("preconnect", n, a);
  }
  function BD(n, a, l) {
    ka.L(n, a, l);
    var o = so;
    if (o && n && a) {
      var s = 'link[rel="preload"][as="' + vt(a) + '"]';
      a === "image" && l && l.imageSrcSet ? (s += '[imagesrcset="' + vt(
        l.imageSrcSet
      ) + '"]', typeof l.imageSizes == "string" && (s += '[imagesizes="' + vt(
        l.imageSizes
      ) + '"]')) : s += '[href="' + vt(n) + '"]';
      var h = s;
      switch (a) {
        case "style":
          h = fo(n);
          break;
        case "script":
          h = ho(n);
      }
      if (!(Sr.has(h) || (n = P(
        {
          rel: "preload",
          href: a === "image" && l && l.imageSrcSet ? void 0 : n,
          as: a
        },
        l
      ), Sr.set(h, n), o.querySelector(s) !== null || a === "style" && o.querySelector(Kc(h)) || a === "script" && o.querySelector(Xc(h))))) {
        var b = o.createElement("link");
        dn(b, "link", n), a === "style" && (b[Mu] = !0, b.onload = b.onerror = function() {
          ye(b);
        }), ne(b), o.head.appendChild(b);
      }
    }
  }
  function $D(n, a) {
    ka.m(n, a);
    var l = so;
    if (l && n) {
      var o = a && typeof a.as == "string" ? a.as : "script", s = 'link[rel="modulepreload"][as="' + vt(o) + '"][href="' + vt(n) + '"]', h = s;
      switch (o) {
        case "audioworklet":
        case "paintworklet":
        case "serviceworker":
        case "sharedworker":
        case "worker":
        case "script":
          h = ho(n);
      }
      if (!Sr.has(h) && (n = P({ rel: "modulepreload", href: n }, a), Sr.set(h, n), l.querySelector(s) === null)) {
        switch (o) {
          case "audioworklet":
          case "paintworklet":
          case "serviceworker":
          case "sharedworker":
          case "worker":
          case "script":
            if (l.querySelector(Xc(h)))
              return;
        }
        o = l.createElement("link"), dn(o, "link", n), ne(o), l.head.appendChild(o);
      }
    }
  }
  function qD(n, a, l) {
    ka.S(n, a, l);
    var o = so;
    if (o && n) {
      var s = ee(o).hoistableStyles, h = fo(n);
      a = a || "default";
      var b = s.get(h);
      if (!b) {
        var O = { loading: 0, preload: null };
        if (b = o.querySelector(
          Kc(h)
        ))
          O.loading = 5;
        else {
          n = P(
            { rel: "stylesheet", href: n, "data-precedence": a },
            l
          ), (l = Sr.get(h)) && Zm(n, l);
          var T = b = o.createElement("link");
          ne(T), dn(T, "link", n), T._p = new Promise(function(k, V) {
            T.onload = k, T.onerror = V;
          }), T.addEventListener("load", function() {
            O.loading |= 1;
          }), T.addEventListener("error", function() {
            O.loading |= 2;
          }), O.loading |= 4, vd(b, a, o);
        }
        b = {
          type: "stylesheet",
          instance: b,
          count: 1,
          state: O
        }, s.set(h, b);
      }
    }
  }
  function GD(n, a) {
    ka.X(n, a);
    var l = so;
    if (l && n) {
      var o = ee(l).hoistableScripts, s = ho(n), h = o.get(s);
      h || (h = l.querySelector(Xc(s)), h || (n = P({ src: n, async: !0 }, a), (a = Sr.get(s)) && Qm(n, a), h = l.createElement("script"), ne(h), dn(h, "link", n), l.head.appendChild(h)), h = {
        type: "script",
        instance: h,
        count: 1,
        state: null
      }, o.set(s, h));
    }
  }
  function YD(n, a) {
    ka.M(n, a);
    var l = so;
    if (l && n) {
      var o = ee(l).hoistableScripts, s = ho(n), h = o.get(s);
      h || (h = l.querySelector(Xc(s)), h || (n = P({ src: n, async: !0, type: "module" }, a), (a = Sr.get(s)) && Qm(n, a), h = l.createElement("script"), ne(h), dn(h, "link", n), l.head.appendChild(h)), h = {
        type: "script",
        instance: h,
        count: 1,
        state: null
      }, o.set(s, h));
    }
  }
  function vx(n, a, l, o) {
    var s = (s = Fr.current) ? Vc(s) : null;
    if (!s) throw Error(i(446));
    switch (n) {
      case "meta":
      case "title":
        return null;
      case "style":
        return typeof l.precedence == "string" && typeof l.href == "string" ? (l = fo(l.href), a = ee(
          s
        ).hoistableStyles, o = a.get(l), o || (o = {
          type: "style",
          instance: null,
          count: 0,
          state: null
        }, a.set(l, o)), o) : { type: "void", instance: null, count: 0, state: null };
      case "link":
        if (l.rel === "stylesheet" && typeof l.href == "string" && typeof l.precedence == "string") {
          n = fo(l.href);
          var h = ee(
            s
          ).hoistableStyles, b = h.get(n);
          if (b || (s = s.ownerDocument || s, b = {
            type: "stylesheet",
            instance: null,
            count: 0,
            state: { loading: 0, preload: null }
          }, h.set(n, b), (h = s.querySelector(
            Kc(n)
          )) ? h._p || (b.instance = h, b.state.loading = 5) : (h = Sr.get(n), h || (h = {
            rel: "preload",
            as: "style",
            href: l.href,
            crossOrigin: l.crossOrigin,
            integrity: l.integrity,
            media: l.media,
            hrefLang: l.hrefLang,
            referrerPolicy: l.referrerPolicy
          }, Sr.set(n, h)), VD(
            s,
            n,
            h,
            b.state
          ))), a && o === null)
            throw Error(i(528, ""));
          return b;
        }
        if (a && o !== null)
          throw Error(i(529, ""));
        return null;
      case "script":
        return a = l.async, l = l.src, typeof l == "string" && a && typeof a != "function" && typeof a != "symbol" ? (l = ho(l), a = ee(
          s
        ).hoistableScripts, o = a.get(l), o || (o = {
          type: "script",
          instance: null,
          count: 0,
          state: null
        }, a.set(l, o)), o) : { type: "void", instance: null, count: 0, state: null };
      default:
        throw Error(i(444, n));
    }
  }
  function fo(n) {
    return 'href="' + vt(n) + '"';
  }
  function Kc(n) {
    return 'link[rel="stylesheet"][' + n + "]";
  }
  function mx(n) {
    return P({}, n, {
      "data-precedence": n.precedence,
      precedence: null
    });
  }
  function VD(n, a, l, o) {
    if (a = n.querySelector(
      'link[rel="preload"][as="style"][' + a + "]"
    )) {
      if (a[Mu] !== !0) {
        o.loading = 1;
        return;
      }
    } else
      a = n.createElement("link"), a[Mu] = !0, a.onload = a.onerror = ye.bind(null, a), dn(a, "link", l), ne(a), n.head.appendChild(a);
    o.preload = a, a.addEventListener("load", function() {
      return o.loading |= 1;
    }), a.addEventListener("error", function() {
      return o.loading |= 2;
    });
  }
  function ho(n) {
    return '[src="' + vt(n) + '"]';
  }
  function Xc(n) {
    return "script[async]" + n;
  }
  function px(n, a, l) {
    if (a.count++, a.instance === null)
      switch (a.type) {
        case "style":
          var o = n.querySelector(
            'style[data-href~="' + vt(l.href) + '"]'
          );
          if (o)
            return a.instance = o, ne(o), o;
          var s = P({}, l, {
            "data-href": l.href,
            "data-precedence": l.precedence,
            href: null,
            precedence: null
          });
          return o = (n.ownerDocument || n).createElement(
            "style"
          ), ne(o), dn(o, "style", s), vd(o, l.precedence, n), a.instance = o;
        case "stylesheet":
          s = fo(l.href);
          var h = n.querySelector(
            Kc(s)
          );
          if (h)
            return a.state.loading |= 4, a.instance = h, ne(h), h;
          o = mx(l), (s = Sr.get(s)) && Zm(o, s), h = (n.ownerDocument || n).createElement("link"), ne(h);
          var b = h;
          return b._p = new Promise(function(O, T) {
            b.onload = O, b.onerror = T;
          }), dn(h, "link", o), a.state.loading |= 4, vd(h, l.precedence, n), a.instance = h;
        case "script":
          return h = ho(l.src), (s = n.querySelector(
            Xc(h)
          )) ? (a.instance = s, ne(s), s) : (o = l, (s = Sr.get(h)) && (o = P({}, l), Qm(o, s)), n = n.ownerDocument || n, s = n.createElement("script"), ne(s), dn(s, "link", o), n.head.appendChild(s), a.instance = s);
        case "void":
          return null;
        default:
          throw Error(i(443, a.type));
      }
    else
      a.type === "stylesheet" && (a.state.loading & 4) === 0 && (o = a.instance, a.state.loading |= 4, vd(o, l.precedence, n));
    return a.instance;
  }
  function vd(n, a, l) {
    for (var o = l.querySelectorAll(
      'link[rel="stylesheet"][data-precedence],style[data-precedence]'
    ), s = o.length ? o[o.length - 1] : null, h = s, b = 0; b < o.length; b++) {
      var O = o[b];
      if (O.dataset.precedence === a) h = O;
      else if (h !== s) break;
    }
    h ? h.parentNode.insertBefore(n, h.nextSibling) : (a = l.nodeType === 9 ? l.head : l, a.insertBefore(n, a.firstChild));
  }
  function Zm(n, a) {
    n.crossOrigin == null && (n.crossOrigin = a.crossOrigin), n.referrerPolicy == null && (n.referrerPolicy = a.referrerPolicy), n.title == null && (n.title = a.title);
  }
  function Qm(n, a) {
    n.crossOrigin == null && (n.crossOrigin = a.crossOrigin), n.referrerPolicy == null && (n.referrerPolicy = a.referrerPolicy), n.integrity == null && (n.integrity = a.integrity);
  }
  var md = null;
  function gx(n, a, l) {
    if (md === null) {
      var o = /* @__PURE__ */ new Map(), s = md = /* @__PURE__ */ new Map();
      s.set(l, o);
    } else
      s = md, o = s.get(l), o || (o = /* @__PURE__ */ new Map(), s.set(l, o));
    if (o.has(n)) return o;
    for (o.set(n, null), l = l.getElementsByTagName(n), s = 0; s < l.length; s++) {
      var h = l[s];
      if (!(h[vl] || h[xt] || n === "link" && h.getAttribute("rel") === "stylesheet") && h.namespaceURI !== "http://www.w3.org/2000/svg") {
        var b = h.getAttribute(a) || "";
        b = n + b;
        var O = o.get(b);
        O ? O.push(h) : o.set(b, [h]);
      }
    }
    return o;
  }
  function Fm(n, a, l) {
    n = n.ownerDocument || n, n.head.insertBefore(
      l,
      a === "title" ? n.querySelector("head > title") : null
    );
  }
  function KD(n, a, l) {
    if (l === 1 || a.itemProp != null) return !1;
    switch (n) {
      case "meta":
      case "title":
        return !0;
      case "style":
        if (typeof a.precedence != "string" || typeof a.href != "string" || a.href === "")
          break;
        return !0;
      case "link":
        if (typeof a.rel != "string" || typeof a.href != "string" || a.href === "" || a.onLoad || a.onError)
          break;
        return a.rel === "stylesheet" ? (n = a.disabled, typeof a.precedence == "string" && n == null) : !0;
      case "script":
        if (a.async && typeof a.async != "function" && typeof a.async != "symbol" && !a.onLoad && !a.onError && a.src && typeof a.src == "string")
          return !0;
    }
    return !1;
  }
  function yx(n, a) {
    return n === "img" && a.src != null && a.src !== "" && a.onLoad == null && a.loading !== "lazy";
  }
  function bx(n) {
    return !(n.type === "stylesheet" && (n.state.loading & 3) === 0);
  }
  function _x(n) {
    return (n.width || 100) * (n.height || 100) * (typeof devicePixelRatio == "number" ? devicePixelRatio : 1) * 0.25;
  }
  function xx(n, a) {
    typeof a.decode == "function" && (n.imgCount++, a.complete || (n.imgBytes += _x(a), n.suspenseyImages.push(a)), n = QD.bind(n), a.decode().then(n, n));
  }
  function XD(n, a, l, o) {
    if (l.type === "stylesheet" && (typeof o.media != "string" || matchMedia(o.media).matches !== !1) && (l.state.loading & 4) === 0) {
      if (l.instance === null) {
        var s = fo(o.href), h = a.querySelector(
          Kc(s)
        );
        if (h) {
          a = h._p, a !== null && typeof a == "object" && typeof a.then == "function" && (n.count++, n = Zc.bind(n), a.then(n, n)), l.state.loading |= 4, l.instance = h, ne(h);
          return;
        }
        h = a.ownerDocument || a, o = mx(o), (s = Sr.get(s)) && Zm(o, s), h = h.createElement("link"), ne(h);
        var b = h;
        b._p = new Promise(function(O, T) {
          b.onload = O, b.onerror = T;
        }), dn(h, "link", o), l.instance = h;
      }
      n.stylesheets === null && (n.stylesheets = /* @__PURE__ */ new Map()), n.stylesheets.set(l, a), (a = l.state.preload) && (l.state.loading & 3) === 0 && (n.count++, l = Zc.bind(n), a.addEventListener("load", l), a.addEventListener("error", l));
    }
  }
  var pd = 0;
  function ZD(n, a) {
    return n.stylesheets && n.count === 0 && yd(n, n.stylesheets), 0 < n.count || 0 < n.imgCount ? function(l) {
      var o = setTimeout(function() {
        if (n.stylesheets && yd(n, n.stylesheets), n.unsuspend) {
          var h = n.unsuspend;
          n.unsuspend = null, h();
        }
      }, 6e4 + a);
      0 < n.imgBytes && pd === 0 && (pd = 62500 * hD());
      var s = setTimeout(
        function() {
          if (n.waitingForImages = !1, n.count === 0 && (n.stylesheets && yd(n, n.stylesheets), n.unsuspend)) {
            var h = n.unsuspend;
            n.unsuspend = null, h();
          }
        },
        (n.imgBytes > pd ? 50 : 800) + a
      );
      return n.unsuspend = l, function() {
        n.unsuspend = null, clearTimeout(o), clearTimeout(s);
      };
    } : null;
  }
  function Sx(n) {
    if (n.count === 0 && (n.imgCount === 0 || !n.waitingForImages)) {
      if (n.stylesheets) yd(n, n.stylesheets);
      else if (n.unsuspend) {
        var a = n.unsuspend;
        n.unsuspend = null, a();
      }
    }
  }
  function Zc() {
    this.count--, Sx(this);
  }
  function QD() {
    this.imgCount--, Sx(this);
  }
  var gd = null;
  function yd(n, a) {
    n.stylesheets = null, n.unsuspend !== null && (n.count++, gd = /* @__PURE__ */ new Map(), a.forEach(FD, n), gd = null, Zc.call(n));
  }
  function FD(n, a) {
    if (!(a.state.loading & 4)) {
      var l = gd.get(n);
      if (l) var o = l.get(null);
      else {
        l = /* @__PURE__ */ new Map(), gd.set(n, l);
        for (var s = n.querySelectorAll(
          "link[data-precedence],style[data-precedence]"
        ), h = 0; h < s.length; h++) {
          var b = s[h];
          (b.nodeName === "LINK" || b.getAttribute("media") !== "not all") && (l.set(b.dataset.precedence, b), o = b);
        }
        o && l.set(null, o);
      }
      s = a.instance, b = s.getAttribute("data-precedence"), h = l.get(b) || o, h === o && l.set(null, s), l.set(b, s), this.count++, o = Zc.bind(this), s.addEventListener("load", o), s.addEventListener("error", o), h ? h.parentNode.insertBefore(s, h.nextSibling) : (n = n.nodeType === 9 ? n.head : n, n.insertBefore(s, n.firstChild)), a.state.loading |= 4;
    }
  }
  var vo = {
    $$typeof: ve,
    Provider: null,
    Consumer: null,
    _currentValue: Qe,
    _currentValue2: Qe,
    _threadCount: 0
  };
  function JD(n, a, l, o, s, h, b, O, T) {
    this.tag = 1, this.containerInfo = n, this.pingCache = this.current = this.pendingChildren = null, this.timeoutHandle = -1, this.callbackNode = this.next = this.pendingContext = this.context = this.cancelPendingCommit = null, this.callbackPriority = 0, this.expirationTimes = Ou(-1), this.entangledLanes = this.shellSuspendCounter = this.errorRecoveryDisabledLanes = this.expiredLanes = this.warmLanes = this.pingedLanes = this.suspendedLanes = this.pendingLanes = 0, this.entanglements = Ou(0), this.hiddenUpdates = Ou(null), this.identifierPrefix = o, this.onUncaughtError = s, this.onCaughtError = h, this.onRecoverableError = b, this.pooledCache = null, this.pooledCacheLanes = 0, this.formState = T, this.transitionTypes = null, this.incompleteTransitions = /* @__PURE__ */ new Map();
  }
  function wx(n, a, l, o, s, h, b, O, T, k, V, Q) {
    return n = new JD(
      n,
      a,
      l,
      b,
      T,
      k,
      V,
      Q,
      O
    ), a = 1, h === !0 && (a |= 24), h = Un(3, null, null, a), n.current = h, h.stateNode = n, a = dv(), a.refCount++, n.pooledCache = a, a.refCount++, h.memoizedState = {
      element: o,
      isDehydrated: l,
      cache: a
    }, pv(h), n;
  }
  function Ox(n) {
    return n ? (n = ku, n) : ku;
  }
  function Ex(n, a, l, o, s, h) {
    s = Ox(s), o.context === null ? o.context = s : o.pendingContext = s, o = xi(a), o.payload = { element: l }, h = h === void 0 ? null : h, h !== null && (o.callback = h), l = Si(n, o, a), l !== null && (Hn(l, n, a), Ac(l, n, a));
  }
  function Ax(n, a) {
    if (n = n.memoizedState, n !== null && n.dehydrated !== null) {
      var l = n.retryLane;
      n.retryLane = l !== 0 && l < a ? l : a;
    }
  }
  function Jm(n, a) {
    Ax(n, a), (n = n.alternate) && Ax(n, a);
  }
  function Tx(n) {
    if (n.tag === 13 || n.tag === 31) {
      var a = wl(n, 67108864);
      a !== null && Hn(a, n, 67108864), Jm(n, 67108864);
    }
  }
  function Cx(n) {
    if (n.tag === 13 || n.tag === 31) {
      var a = Wn();
      a = ci(a);
      var l = wl(n, a);
      l !== null && Hn(l, n, a), Jm(n, a);
    }
  }
  var mo = !0;
  function WD(n, a, l, o) {
    var s = le.T;
    le.T = null;
    var h = K.p;
    try {
      K.p = 2, Wm(n, a, l, o);
    } finally {
      K.p = h, le.T = s;
    }
  }
  function ej(n, a, l, o) {
    var s = le.T;
    le.T = null;
    var h = K.p;
    try {
      K.p = 8, Wm(n, a, l, o);
    } finally {
      K.p = h, le.T = s;
    }
  }
  function Wm(n, a, l, o) {
    if (mo) {
      var s = ep(o);
      if (s === null)
        Rm(
          n,
          a,
          o,
          bd,
          l
        ), Nx(n, o);
      else if (nj(
        s,
        n,
        a,
        l,
        o
      ))
        o.stopPropagation();
      else if (Nx(n, o), a & 4 && -1 < tj.indexOf(n)) {
        for (; s !== null; ) {
          var h = ml(s);
          if (h !== null)
            switch (h.tag) {
              case 3:
                if (h = h.stateNode, h.current.memoizedState.isDehydrated) {
                  var b = Oa(h.pendingLanes);
                  if (b !== 0) {
                    var O = h;
                    for (O.pendingLanes |= 2, O.entangledLanes |= 2; b; ) {
                      var T = 1 << 31 - Xt(b);
                      O.entanglements[1] |= T, b &= ~T;
                    }
                    ca(h), (Ye & 6) === 0 && (ad = On() + 500, $c(0));
                  }
                }
                break;
              case 31:
              case 13:
                O = wl(h, 2), O !== null && Hn(O, h, 2), ud(), Jm(h, 2);
            }
          if (h = ep(o), h === null && Rm(
            n,
            a,
            o,
            bd,
            l
          ), h === s) break;
          s = h;
        }
        s !== null && o.stopPropagation();
      } else
        Rm(
          n,
          a,
          o,
          null,
          l
        );
    }
  }
  function ep(n) {
    return n = yl(n), tp(n);
  }
  var bd = null;
  function tp(n) {
    if (bd = null, n = Ir(n), n !== null) {
      var a = c(n);
      if (a === null) n = null;
      else {
        var l = a.tag;
        if (l === 13) {
          if (n = f(a), n !== null) return n;
          n = null;
        } else if (l === 31) {
          if (n = d(a), n !== null) return n;
          n = null;
        } else if (l === 3) {
          if (a.stateNode.current.memoizedState.isDehydrated)
            return a.tag === 3 ? a.stateNode.containerInfo : null;
          n = null;
        } else a !== n && (n = null);
      }
    }
    return bd = n, null;
  }
  function Mx(n) {
    switch (n) {
      case "beforetoggle":
      case "cancel":
      case "click":
      case "close":
      case "contextmenu":
      case "copy":
      case "cut":
      case "auxclick":
      case "dblclick":
      case "dragend":
      case "dragstart":
      case "drop":
      case "focusin":
      case "focusout":
      case "input":
      case "invalid":
      case "keydown":
      case "keypress":
      case "keyup":
      case "mousedown":
      case "mouseup":
      case "paste":
      case "pause":
      case "play":
      case "pointercancel":
      case "pointerdown":
      case "pointerup":
      case "ratechange":
      case "reset":
      case "seeked":
      case "submit":
      case "toggle":
      case "touchcancel":
      case "touchend":
      case "touchstart":
      case "volumechange":
      case "change":
      case "selectionchange":
      case "textInput":
      case "compositionstart":
      case "compositionend":
      case "compositionupdate":
      case "beforeblur":
      case "afterblur":
      case "beforeinput":
      case "blur":
      case "fullscreenchange":
      case "fullscreenerror":
      case "focus":
      case "hashchange":
      case "popstate":
      case "select":
      case "selectstart":
        return 2;
      case "drag":
      case "dragenter":
      case "dragexit":
      case "dragleave":
      case "dragover":
      case "mousemove":
      case "mouseout":
      case "mouseover":
      case "pointermove":
      case "pointerout":
      case "pointerover":
      case "resize":
      case "scroll":
      case "touchmove":
      case "wheel":
      case "mouseenter":
      case "mouseleave":
      case "pointerenter":
      case "pointerleave":
        return 8;
      case "message":
        switch (nf()) {
          case ri:
            return 2;
          case wu:
            return 8;
          case Rn:
          case rf:
            return 32;
          case ic:
            return 268435456;
          default:
            return 32;
        }
      default:
        return 32;
    }
  }
  var np = !1, Ri = null, Pi = null, Ui = null, Qc = /* @__PURE__ */ new Map(), Fc = /* @__PURE__ */ new Map(), Ii = [], tj = "mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset".split(
    " "
  );
  function Nx(n, a) {
    switch (n) {
      case "focusin":
      case "focusout":
        Ri = null;
        break;
      case "dragenter":
      case "dragleave":
        Pi = null;
        break;
      case "mouseover":
      case "mouseout":
        Ui = null;
        break;
      case "pointerover":
      case "pointerout":
        Qc.delete(a.pointerId);
        break;
      case "gotpointercapture":
      case "lostpointercapture":
        Fc.delete(a.pointerId);
    }
  }
  function Jc(n, a, l, o, s, h) {
    return n === null || n.nativeEvent !== h ? (n = {
      blockedOn: a,
      domEventName: l,
      eventSystemFlags: o,
      nativeEvent: h,
      targetContainers: [s]
    }, a !== null && (a = ml(a), a !== null && Tx(a)), n) : (n.eventSystemFlags |= o, a = n.targetContainers, s !== null && a.indexOf(s) === -1 && a.push(s), n);
  }
  function nj(n, a, l, o, s) {
    switch (a) {
      case "focusin":
        return Ri = Jc(
          Ri,
          n,
          a,
          l,
          o,
          s
        ), !0;
      case "dragenter":
        return Pi = Jc(
          Pi,
          n,
          a,
          l,
          o,
          s
        ), !0;
      case "mouseover":
        return Ui = Jc(
          Ui,
          n,
          a,
          l,
          o,
          s
        ), !0;
      case "pointerover":
        var h = s.pointerId;
        return Qc.set(
          h,
          Jc(
            Qc.get(h) || null,
            n,
            a,
            l,
            o,
            s
          )
        ), !0;
      case "gotpointercapture":
        return h = s.pointerId, Fc.set(
          h,
          Jc(
            Fc.get(h) || null,
            n,
            a,
            l,
            o,
            s
          )
        ), !0;
    }
    return !1;
  }
  function Dx(n) {
    var a = Ir(n.target);
    if (a !== null) {
      var l = c(a);
      if (l !== null) {
        if (a = l.tag, a === 13) {
          if (a = f(l), a !== null) {
            n.blockedOn = a, hl(n.priority, function() {
              Cx(l);
            });
            return;
          }
        } else if (a === 31) {
          if (a = d(l), a !== null) {
            n.blockedOn = a, hl(n.priority, function() {
              Cx(l);
            });
            return;
          }
        } else if (a === 3 && l.stateNode.current.memoizedState.isDehydrated) {
          n.blockedOn = l.tag === 3 ? l.stateNode.containerInfo : null;
          return;
        }
      }
    }
    n.blockedOn = null;
  }
  function _d(n) {
    if (n.blockedOn !== null) return !1;
    for (var a = n.targetContainers; 0 < a.length; ) {
      var l = ep(n.nativeEvent);
      if (l === null) {
        l = n.nativeEvent;
        var o = new l.constructor(
          l.type,
          l
        );
        gl = o, l.target.dispatchEvent(o), gl = null;
      } else
        return a = ml(l), a !== null && Tx(a), n.blockedOn = l, !1;
      a.shift();
    }
    return !0;
  }
  function jx(n, a, l) {
    _d(n) && l.delete(a);
  }
  function rj() {
    np = !1, Ri !== null && _d(Ri) && (Ri = null), Pi !== null && _d(Pi) && (Pi = null), Ui !== null && _d(Ui) && (Ui = null), Qc.forEach(jx), Fc.forEach(jx);
  }
  function xd(n, a) {
    n.blockedOn === a && (n.blockedOn = null, np || (np = !0, e.unstable_scheduleCallback(
      e.unstable_NormalPriority,
      rj
    )));
  }
  var Sd = null;
  function zx(n) {
    Sd !== n && (Sd = n, e.unstable_scheduleCallback(
      e.unstable_NormalPriority,
      function() {
        Sd === n && (Sd = null);
        for (var a = 0; a < n.length; a += 3) {
          var l = n[a], o = n[a + 1], s = n[a + 2];
          if (typeof o != "function") {
            if (tp(o || l) === null)
              continue;
            break;
          }
          var h = ml(l);
          h !== null && (n.splice(a, 3), a -= 3, Iv(
            h,
            {
              pending: !0,
              data: s,
              method: l.method,
              action: o
            },
            o,
            s
          ));
        }
      }
    ));
  }
  function po(n) {
    function a(T) {
      return xd(T, n);
    }
    Ri !== null && xd(Ri, n), Pi !== null && xd(Pi, n), Ui !== null && xd(Ui, n), Qc.forEach(a), Fc.forEach(a);
    for (var l = 0; l < Ii.length; l++) {
      var o = Ii[l];
      o.blockedOn === n && (o.blockedOn = null);
    }
    for (; 0 < Ii.length && (l = Ii[0], l.blockedOn === null); )
      Dx(l), l.blockedOn === null && Ii.shift();
    if (l = (n.ownerDocument || n).$$reactFormReplay, l != null)
      for (o = 0; o < l.length; o += 3) {
        var s = l[o], h = l[o + 1], b = s[an] || null;
        if (typeof h == "function")
          b || zx(l);
        else if (b) {
          var O = null;
          if (h && h.hasAttribute("formAction")) {
            if (s = h, b = h[an] || null)
              O = b.formAction;
            else if (tp(s) !== null) continue;
          } else O = b.action;
          typeof O == "function" ? l[o + 1] = O : (l.splice(o, 3), o -= 3), zx(l);
        }
      }
  }
  function Rx() {
    function n(h) {
      h.canIntercept && h.info === "react-transition" && h.intercept({
        handler: function() {
          return new Promise(function(b) {
            return s = b;
          });
        },
        focusReset: "manual",
        scroll: "manual"
      });
    }
    function a() {
      s !== null && (s(), s = null), o || setTimeout(l, 20);
    }
    function l() {
      if (!o && !navigation.transition) {
        var h = navigation.currentEntry;
        h && h.url != null && navigation.navigate(h.url, {
          state: h.getState(),
          info: "react-transition",
          history: "replace"
        });
      }
    }
    if (typeof navigation == "object") {
      var o = !1, s = null;
      return navigation.addEventListener("navigate", n), navigation.addEventListener("navigatesuccess", a), navigation.addEventListener("navigateerror", a), setTimeout(l, 100), function() {
        o = !0, navigation.removeEventListener("navigate", n), navigation.removeEventListener("navigatesuccess", a), navigation.removeEventListener("navigateerror", a), s !== null && (s(), s = null);
      };
    }
  }
  function rp(n) {
    this._internalRoot = n;
  }
  wd.prototype.render = rp.prototype.render = function(n) {
    var a = this._internalRoot;
    if (a === null) throw Error(i(409));
    var l = a.current, o = Wn();
    Ex(l, o, n, a, null, null);
  }, wd.prototype.unmount = rp.prototype.unmount = function() {
    var n = this._internalRoot;
    if (n !== null) {
      this._internalRoot = null;
      var a = n.containerInfo;
      Ex(n.current, 2, null, n, null, null), ud(), a[qn] = null;
    }
  };
  function wd(n) {
    this._internalRoot = n;
  }
  wd.prototype.unstable_scheduleHydration = function(n) {
    if (n) {
      var a = hr();
      n = { blockedOn: null, target: n, priority: a };
      for (var l = 0; l < Ii.length && a !== 0 && a < Ii[l].priority; l++) ;
      Ii.splice(l, 0, n), l === 0 && Dx(n);
    }
  };
  var Px = t.version;
  if (Px !== "19.3.1")
    throw Error(
      i(
        527,
        Px,
        "19.3.1"
      )
    );
  K.findDOMNode = function(n) {
    var a = n._reactInternals;
    if (a === void 0)
      throw typeof n.render == "function" ? Error(i(188)) : (n = Object.keys(n).join(","), Error(i(268, n)));
    return n = m(a), n = n !== null ? g(n) : null, n = n === null ? null : n.stateNode, n;
  };
  var aj = {
    bundleType: 0,
    version: "19.3.1",
    rendererPackageName: "react-dom",
    currentDispatcherRef: le,
    reconcilerVersion: "19.3.1"
  };
  if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ < "u") {
    var Od = __REACT_DEVTOOLS_GLOBAL_HOOK__;
    if (!Od.isDisabled && Od.supportsFiber)
      try {
        ai = Od.inject(
          aj
        ), yn = Od;
      } catch {
      }
  }
  return es.createRoot = function(n, a) {
    if (!u(n)) throw Error(i(299));
    var l = !1, o = "", s = O2, h = E2, b = A2;
    return a != null && (a.unstable_strictMode === !0 && (l = !0), a.identifierPrefix !== void 0 && (o = a.identifierPrefix), a.onUncaughtError !== void 0 && (s = a.onUncaughtError), a.onCaughtError !== void 0 && (h = a.onCaughtError), a.onRecoverableError !== void 0 && (b = a.onRecoverableError)), a = wx(
      n,
      1,
      !1,
      null,
      null,
      l,
      o,
      null,
      s,
      h,
      b,
      Rx
    ), n[qn] = a.current, zm(n), new rp(a);
  }, es.hydrateRoot = function(n, a, l) {
    if (!u(n)) throw Error(i(299));
    var o = !1, s = "", h = O2, b = E2, O = A2, T = null;
    return l != null && (l.unstable_strictMode === !0 && (o = !0), l.identifierPrefix !== void 0 && (s = l.identifierPrefix), l.onUncaughtError !== void 0 && (h = l.onUncaughtError), l.onCaughtError !== void 0 && (b = l.onCaughtError), l.onRecoverableError !== void 0 && (O = l.onRecoverableError), l.formState !== void 0 && (T = l.formState)), a = wx(
      n,
      1,
      !0,
      a,
      l ?? null,
      o,
      s,
      T,
      h,
      b,
      O,
      Rx
    ), a.context = Ox(null), l = a.current, o = Wn(), o = ci(o), s = xi(o), s.callback = null, Si(l, s, o), l = o, a.current.lanes = l, Ea(a, l), ca(a), n[qn] = a.current, zm(n), new wd(a);
  }, es.version = "19.3.1", es;
}
var Xx;
function mj() {
  if (Xx) return op.exports;
  Xx = 1;
  function e() {
    if (!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ > "u" || typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE != "function"))
      try {
        __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(e);
      } catch (t) {
        console.error(t);
      }
  }
  return e(), op.exports = vj(), op.exports;
}
var pj = mj();
const gj = (e) => (e.match(/\d+[xX]\d+|[A-Z]?[a-z]+|[A-Z]|\d+/g) ?? []).join("-").toLowerCase();
function yj(e, t, r = []) {
  if (t == null)
    throw new Error("[lucide]: iconNode is required when icon name is used");
  return {
    name: gj(e),
    size: 24,
    node: t,
    ...r.length > 0 ? { aliases: r } : {}
  };
}
const bj = (e) => {
  let t = "", r = !1;
  for (const i of e) {
    if (i === "-" || i === "_" || i <= " ") {
      r = t.length > 0;
      continue;
    }
    t.length === 0 ? t += i.toLowerCase() : t += r ? i.toUpperCase() : i, r = !1;
  }
  return t;
}, _j = (e) => {
  const t = bj(e);
  return t.charAt(0).toUpperCase() + t.slice(1);
}, Wp = (...e) => {
  const t = /* @__PURE__ */ new Set();
  for (const r of e)
    if (typeof r == "string")
      for (const i of r.split(/\s+/))
        i && t.add(i);
  return [...t].join(" ");
}, go = {
  xmlns: "http://www.w3.org/2000/svg",
  width: 24,
  height: 24,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  "stroke-width": 2,
  "stroke-linecap": "round",
  "stroke-linejoin": "round"
};
function fp(e) {
  return e != null;
}
function xj(e, t = {}) {
  const r = t.attributeNames ?? {}, i = (y) => r[y] ?? y, u = e.size ?? e.width ?? go.width, c = e.size ?? e.height ?? go.height, f = e.aliases?.filter((y) => typeof y == "string" && y.trim() !== "").map((y) => `lucide-${y}`) ?? [], d = [...e.name ? [`lucide-${e.name}`] : [], ...f], v = t.className?.split(" ").filter(Boolean) ?? [], m = t.includeDefaultClasses === !1 ? Wp(...v) : Wp("lucide", ...d, ...v);
  let g = t.strokeWidth ?? go["stroke-width"];
  if (t.absoluteStrokeWidth) {
    const y = Number(g) * Number(e.size ?? e.width ?? go.width) / Number(t.size ?? t.width ?? go.width);
    Number.isFinite(y) && (g = y);
  }
  return [
    "svg",
    {
      ...Object.entries(go).reduce((y, [_, S]) => (y[i(_)] = S, y), {}),
      ..."color" in t && t.color && {
        [i("stroke")]: t.color
      },
      ..."size" in t && fp(t.size) && {
        [i("width")]: t.size,
        [i("height")]: t.size
      },
      ..."width" in t && fp(t.width) && {
        [i("width")]: t.width
      },
      ..."height" in t && fp(t.height) && {
        [i("height")]: t.height
      },
      [i("stroke-width")]: g,
      ...m && {
        [i("class")]: m
      },
      [i("viewBox")]: `0 0 ${u} ${c}`,
      ...t.hasA11yProp === !1 ? {
        [i("aria-hidden")]: "true"
      } : {},
      ..."attributes" in t && t.attributes
    },
    e.node.map((y) => {
      const [_, S, x] = y, E = t.nonScalingStroke ? { [i("vector-effect")]: "non-scaling-stroke", ...S } : S;
      return x ? [_, E, x] : [_, E];
    })
  ];
}
function Sj(e, t = {}) {
  return xj(e, {
    ...t,
    attributeNames: {
      ...t.attributeNames,
      class: "className",
      "stroke-width": "strokeWidth",
      "stroke-linecap": "strokeLinecap",
      "stroke-linejoin": "strokeLinejoin",
      "vector-effect": "vectorEffect"
    }
  });
}
const wj = (e) => {
  if (e == null || typeof e != "object")
    return !1;
  for (const t in e)
    if (Object.prototype.hasOwnProperty.call(e, t) && (t.startsWith("aria-") || t === "role" || t === "title") && e[t] != null)
      return !0;
  return !1;
}, Oj = w.createContext({}), Ej = () => w.useContext(Oj), Aj = w.forwardRef(
  ({
    color: e,
    size: t,
    width: r,
    height: i,
    strokeWidth: u,
    absoluteStrokeWidth: c,
    nonScalingStroke: f,
    className: d = "",
    children: v,
    iconNode: m = [],
    icon: g = {
      node: m,
      aliases: [],
      size: 24
    },
    ...p
  }, y) => {
    const {
      size: _ = 24,
      strokeWidth: S = 2,
      absoluteStrokeWidth: x = !1,
      nonScalingStroke: E = !1,
      color: A = "currentColor",
      className: C = ""
    } = Ej() ?? {}, N = wj(p), [R, D, M = []] = Sj(g, {
      color: e ?? A,
      width: r ?? t ?? _,
      height: i ?? t ?? _,
      strokeWidth: u ?? S,
      absoluteStrokeWidth: c ?? x,
      nonScalingStroke: f ?? E,
      className: Wp(C, d),
      hasA11yProp: N,
      attributes: p
    });
    return w.createElement(
      R,
      {
        ref: y,
        ...D
      },
      [
        ...M.map(([P, $]) => w.createElement(P, $)),
        ...Array.isArray(v) ? v : [v]
      ]
    );
  }
);
function or(e, t = [], r = []) {
  const i = typeof e == "string" ? yj(e, t, r) : e, u = w.forwardRef(
    ({ className: c, ...f }, d) => w.createElement(Aj, {
      ref: d,
      icon: i,
      className: c,
      ...f
    })
  );
  return i.name && (u.displayName = _j(i.name)), u;
}
const GE = {
  name: "arrow-right",
  size: 24,
  node: [
    ["path", { d: "M5 12h14", key: "1ays0h" }],
    ["path", { d: "m12 5 7 7-7 7", key: "xquz4c" }]
  ]
};
GE.node;
const Tj = or(GE), YE = {
  name: "arrow-up-right",
  size: 24,
  node: [
    ["path", { d: "M7 7h10v10", key: "1tivn9" }],
    ["path", { d: "M7 17 17 7", key: "1vkiza" }]
  ]
};
YE.node;
const Cj = or(YE), VE = {
  name: "calendar-clock",
  size: 24,
  node: [
    ["path", { d: "M16 2v3", key: "otl347" }],
    ["path", { d: "M17 15.5v1.7l1 .625", key: "100ewj" }],
    [
      "path",
      { d: "M21 8.936V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h3.935", key: "bb81qd" }
    ],
    ["path", { d: "M3 9h9.873", key: "7y8bi6" }],
    ["path", { d: "M8 2v3", key: "1ioesn" }],
    ["circle", { cx: "17", cy: "17", r: "5", key: "1op1d2" }]
  ]
};
VE.node;
const Mj = or(VE), KE = {
  name: "calendar-days",
  size: 24,
  node: [
    ["path", { d: "M8 2v3", key: "1ioesn" }],
    ["path", { d: "M16 2v3", key: "otl347" }],
    ["rect", { x: "3", y: "3", width: "18", height: "18", rx: "2", key: "h1oib" }],
    ["path", { d: "M3 9h18", key: "1pudct" }],
    ["path", { d: "M8 13h.01", key: "1sbv64" }],
    ["path", { d: "M12 13h.01", key: "y0uutt" }],
    ["path", { d: "M16 13h.01", key: "wip0gl" }],
    ["path", { d: "M8 17h.01", key: "p3bg7i" }],
    ["path", { d: "M12 17h.01", key: "p32p05" }],
    ["path", { d: "M16 17h.01", key: "ql8jdd" }]
  ]
};
KE.node;
const Nj = or(KE), XE = {
  name: "calendar-plus",
  size: 24,
  node: [
    ["path", { d: "M16 18h6", key: "987eiv" }],
    ["path", { d: "M16 2v3", key: "otl347" }],
    ["path", { d: "M19 15v6", key: "10aioa" }],
    ["path", { d: "M21 11.5V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h8.3", key: "19px6g" }],
    ["path", { d: "M3 9h18", key: "1pudct" }],
    ["path", { d: "M8 2v3", key: "1ioesn" }]
  ]
};
XE.node;
const Dj = or(XE), ZE = {
  name: "circle-check",
  size: 24,
  node: [
    ["circle", { cx: "12", cy: "12", r: "10", key: "1mglay" }],
    ["path", { d: "m16 9-5.5 5.5L8 12", key: "xofnsj" }]
  ],
  aliases: ["check-circle-2"]
};
ZE.node;
const jj = or(ZE), QE = {
  name: "clipboard-check",
  size: 24,
  node: [
    ["rect", { width: "8", height: "4", x: "8", y: "2", rx: "1", ry: "1", key: "tgr4d6" }],
    [
      "path",
      {
        d: "M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2",
        key: "116196"
      }
    ],
    ["path", { d: "m9 14 2 2 4-4", key: "df797q" }]
  ]
};
QE.node;
const zj = or(QE), FE = {
  name: "clock-3",
  size: 24,
  node: [
    ["circle", { cx: "12", cy: "12", r: "10", key: "1mglay" }],
    ["path", { d: "M12 6v6h4", key: "135r8i" }]
  ]
};
FE.node;
const Rj = or(FE), JE = {
  name: "plus",
  size: 24,
  node: [
    ["path", { d: "M5 12h14", key: "1ays0h" }],
    ["path", { d: "M12 5v14", key: "s699le" }]
  ]
};
JE.node;
const Pj = or(JE), WE = {
  name: "shield-check",
  size: 24,
  node: [
    [
      "path",
      {
        d: "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z",
        key: "oel41y"
      }
    ],
    ["path", { d: "m9 12 2 2 4-4", key: "dzmm74" }]
  ]
};
WE.node;
const Uj = or(WE), eA = {
  name: "user-round-check",
  size: 24,
  node: [
    ["path", { d: "M2 21a8 8 0 0 1 13.292-6", key: "bjp14o" }],
    ["circle", { cx: "10", cy: "8", r: "5", key: "o932ke" }],
    ["path", { d: "m16 19 2 2 4-4", key: "1b14m6" }]
  ],
  aliases: ["user-check-2"]
};
eA.node;
const Ij = or(eA), tA = {
  name: "users-round",
  size: 24,
  node: [
    ["path", { d: "M18 21a8 8 0 0 0-16 0", key: "3ypg7q" }],
    ["circle", { cx: "10", cy: "8", r: "5", key: "o932ke" }],
    ["path", { d: "M22 20c0-3.37-2-6.5-4-8a5 5 0 0 0-.45-8.3", key: "10s06x" }]
  ],
  aliases: ["users-2"]
};
tA.node;
const Lj = or(tA), nA = {
  name: "wallet",
  size: 24,
  node: [
    [
      "path",
      {
        d: "M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1",
        key: "18etb6"
      }
    ],
    ["path", { d: "M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4", key: "xoc0q4" }]
  ]
};
nA.node;
const kj = or(nA);
function rA(e) {
  var t, r, i = "";
  if (typeof e == "string" || typeof e == "number") i += e;
  else if (typeof e == "object") if (Array.isArray(e)) {
    var u = e.length;
    for (t = 0; t < u; t++) e[t] && (r = rA(e[t])) && (i && (i += " "), i += r);
  } else for (r in e) e[r] && (i && (i += " "), i += r);
  return i;
}
function Sn() {
  for (var e, t, r = 0, i = "", u = arguments.length; r < u; r++) (e = arguments[r]) && (t = rA(e)) && (i && (i += " "), i += t);
  return i;
}
var Hj = ["dangerouslySetInnerHTML", "onCopy", "onCopyCapture", "onCut", "onCutCapture", "onPaste", "onPasteCapture", "onCompositionEnd", "onCompositionEndCapture", "onCompositionStart", "onCompositionStartCapture", "onCompositionUpdate", "onCompositionUpdateCapture", "onFocus", "onFocusCapture", "onBlur", "onBlurCapture", "onChange", "onChangeCapture", "onBeforeInput", "onBeforeInputCapture", "onInput", "onInputCapture", "onReset", "onResetCapture", "onSubmit", "onSubmitCapture", "onInvalid", "onInvalidCapture", "onLoad", "onLoadCapture", "onError", "onErrorCapture", "onKeyDown", "onKeyDownCapture", "onKeyPress", "onKeyPressCapture", "onKeyUp", "onKeyUpCapture", "onAbort", "onAbortCapture", "onCanPlay", "onCanPlayCapture", "onCanPlayThrough", "onCanPlayThroughCapture", "onDurationChange", "onDurationChangeCapture", "onEmptied", "onEmptiedCapture", "onEncrypted", "onEncryptedCapture", "onEnded", "onEndedCapture", "onLoadedData", "onLoadedDataCapture", "onLoadedMetadata", "onLoadedMetadataCapture", "onLoadStart", "onLoadStartCapture", "onPause", "onPauseCapture", "onPlay", "onPlayCapture", "onPlaying", "onPlayingCapture", "onProgress", "onProgressCapture", "onRateChange", "onRateChangeCapture", "onSeeked", "onSeekedCapture", "onSeeking", "onSeekingCapture", "onStalled", "onStalledCapture", "onSuspend", "onSuspendCapture", "onTimeUpdate", "onTimeUpdateCapture", "onVolumeChange", "onVolumeChangeCapture", "onWaiting", "onWaitingCapture", "onAuxClick", "onAuxClickCapture", "onClick", "onClickCapture", "onContextMenu", "onContextMenuCapture", "onDoubleClick", "onDoubleClickCapture", "onDrag", "onDragCapture", "onDragEnd", "onDragEndCapture", "onDragEnter", "onDragEnterCapture", "onDragExit", "onDragExitCapture", "onDragLeave", "onDragLeaveCapture", "onDragOver", "onDragOverCapture", "onDragStart", "onDragStartCapture", "onDrop", "onDropCapture", "onMouseDown", "onMouseDownCapture", "onMouseEnter", "onMouseLeave", "onMouseMove", "onMouseMoveCapture", "onMouseOut", "onMouseOutCapture", "onMouseOver", "onMouseOverCapture", "onMouseUp", "onMouseUpCapture", "onSelect", "onSelectCapture", "onTouchCancel", "onTouchCancelCapture", "onTouchEnd", "onTouchEndCapture", "onTouchMove", "onTouchMoveCapture", "onTouchStart", "onTouchStartCapture", "onPointerDown", "onPointerDownCapture", "onPointerMove", "onPointerMoveCapture", "onPointerUp", "onPointerUpCapture", "onPointerCancel", "onPointerCancelCapture", "onPointerEnter", "onPointerEnterCapture", "onPointerLeave", "onPointerLeaveCapture", "onPointerOver", "onPointerOverCapture", "onPointerOut", "onPointerOutCapture", "onGotPointerCapture", "onGotPointerCaptureCapture", "onLostPointerCapture", "onLostPointerCaptureCapture", "onScroll", "onScrollCapture", "onWheel", "onWheelCapture", "onAnimationStart", "onAnimationStartCapture", "onAnimationEnd", "onAnimationEndCapture", "onAnimationIteration", "onAnimationIterationCapture", "onTransitionEnd", "onTransitionEndCapture"];
function Vg(e) {
  if (typeof e != "string")
    return !1;
  var t = Hj;
  return t.includes(e);
}
var Bj = [
  "aria-activedescendant",
  "aria-atomic",
  "aria-autocomplete",
  "aria-busy",
  "aria-checked",
  "aria-colcount",
  "aria-colindex",
  "aria-colspan",
  "aria-controls",
  "aria-current",
  "aria-describedby",
  "aria-details",
  "aria-disabled",
  "aria-errormessage",
  "aria-expanded",
  "aria-flowto",
  "aria-haspopup",
  "aria-hidden",
  "aria-invalid",
  "aria-keyshortcuts",
  "aria-label",
  "aria-labelledby",
  "aria-level",
  "aria-live",
  "aria-modal",
  "aria-multiline",
  "aria-multiselectable",
  "aria-orientation",
  "aria-owns",
  "aria-placeholder",
  "aria-posinset",
  "aria-pressed",
  "aria-readonly",
  "aria-relevant",
  "aria-required",
  "aria-roledescription",
  "aria-rowcount",
  "aria-rowindex",
  "aria-rowspan",
  "aria-selected",
  "aria-setsize",
  "aria-sort",
  "aria-valuemax",
  "aria-valuemin",
  "aria-valuenow",
  "aria-valuetext",
  "className",
  "color",
  "height",
  "id",
  "lang",
  "max",
  "media",
  "method",
  "min",
  "name",
  "style",
  /*
   * removed 'type' SVGElementPropKey because we do not currently use any SVG elements
   * that can use it, and it conflicts with the recharts prop 'type'
   * https://github.com/recharts/recharts/pull/3327
   * https://developer.mozilla.org/en-US/docs/Web/SVG/Attribute/type
   */
  // 'type',
  "target",
  "width",
  "role",
  "tabIndex",
  "accentHeight",
  "accumulate",
  "additive",
  "alignmentBaseline",
  "allowReorder",
  "alphabetic",
  "amplitude",
  "arabicForm",
  "ascent",
  "attributeName",
  "attributeType",
  "autoReverse",
  "azimuth",
  "baseFrequency",
  "baselineShift",
  "baseProfile",
  "bbox",
  "begin",
  "bias",
  "by",
  "calcMode",
  "capHeight",
  "clip",
  "clipPath",
  "clipPathUnits",
  "clipRule",
  "colorInterpolation",
  "colorInterpolationFilters",
  "colorProfile",
  "colorRendering",
  "contentScriptType",
  "contentStyleType",
  "cursor",
  "cx",
  "cy",
  "d",
  "decelerate",
  "descent",
  "diffuseConstant",
  "direction",
  "display",
  "divisor",
  "dominantBaseline",
  "dur",
  "dx",
  "dy",
  "edgeMode",
  "elevation",
  "enableBackground",
  "end",
  "exponent",
  "externalResourcesRequired",
  "fill",
  "fillOpacity",
  "fillRule",
  "filter",
  "filterRes",
  "filterUnits",
  "floodColor",
  "floodOpacity",
  "focusable",
  "fontFamily",
  "fontSize",
  "fontSizeAdjust",
  "fontStretch",
  "fontStyle",
  "fontVariant",
  "fontWeight",
  "format",
  "from",
  "fx",
  "fy",
  "g1",
  "g2",
  "glyphName",
  "glyphOrientationHorizontal",
  "glyphOrientationVertical",
  "glyphRef",
  "gradientTransform",
  "gradientUnits",
  "hanging",
  "horizAdvX",
  "horizOriginX",
  "href",
  "ideographic",
  "imageRendering",
  "in2",
  "in",
  "intercept",
  "k1",
  "k2",
  "k3",
  "k4",
  "k",
  "kernelMatrix",
  "kernelUnitLength",
  "kerning",
  "keyPoints",
  "keySplines",
  "keyTimes",
  "lengthAdjust",
  "letterSpacing",
  "lightingColor",
  "limitingConeAngle",
  "local",
  "markerEnd",
  "markerHeight",
  "markerMid",
  "markerStart",
  "markerUnits",
  "markerWidth",
  "mask",
  "maskContentUnits",
  "maskUnits",
  "mathematical",
  "mode",
  "numOctaves",
  "offset",
  "opacity",
  "operator",
  "order",
  "orient",
  "orientation",
  "origin",
  "overflow",
  "overlinePosition",
  "overlineThickness",
  "paintOrder",
  "panose1",
  "pathLength",
  "patternContentUnits",
  "patternTransform",
  "patternUnits",
  "pointerEvents",
  "pointsAtX",
  "pointsAtY",
  "pointsAtZ",
  "preserveAlpha",
  "preserveAspectRatio",
  "primitiveUnits",
  "r",
  "radius",
  "refX",
  "refY",
  "renderingIntent",
  "repeatCount",
  "repeatDur",
  "requiredExtensions",
  "requiredFeatures",
  "restart",
  "result",
  "rotate",
  "rx",
  "ry",
  "seed",
  "shapeRendering",
  "slope",
  "spacing",
  "specularConstant",
  "specularExponent",
  "speed",
  "spreadMethod",
  "startOffset",
  "stdDeviation",
  "stemh",
  "stemv",
  "stitchTiles",
  "stopColor",
  "stopOpacity",
  "strikethroughPosition",
  "strikethroughThickness",
  "string",
  "stroke",
  "strokeDasharray",
  "strokeDashoffset",
  "strokeLinecap",
  "strokeLinejoin",
  "strokeMiterlimit",
  "strokeOpacity",
  "strokeWidth",
  "surfaceScale",
  "systemLanguage",
  "tableValues",
  "targetX",
  "targetY",
  "textAnchor",
  "textDecoration",
  "textLength",
  "textRendering",
  "to",
  "transform",
  "u1",
  "u2",
  "underlinePosition",
  "underlineThickness",
  "unicode",
  "unicodeBidi",
  "unicodeRange",
  "unitsPerEm",
  "vAlphabetic",
  "values",
  "vectorEffect",
  "version",
  "vertAdvY",
  "vertOriginX",
  "vertOriginY",
  "vHanging",
  "vIdeographic",
  "viewTarget",
  "visibility",
  "vMathematical",
  "widths",
  "wordSpacing",
  "writingMode",
  "x1",
  "x2",
  "x",
  "xChannelSelector",
  "xHeight",
  "xlinkActuate",
  "xlinkArcrole",
  "xlinkHref",
  "xlinkRole",
  "xlinkShow",
  "xlinkTitle",
  "xlinkType",
  "xmlBase",
  "xmlLang",
  "xmlns",
  "xmlnsXlink",
  "xmlSpace",
  "y1",
  "y2",
  "y",
  "yChannelSelector",
  "z",
  "zoomAndPan",
  "ref",
  "key",
  "angle"
], $j = new Set(Bj);
function aA(e) {
  return typeof e != "string" ? !1 : $j.has(e);
}
function iA(e) {
  return typeof e == "string" && e.startsWith("data-");
}
function Do(e) {
  if (typeof e != "object" || e === null)
    return {};
  var t = {};
  for (var r in e)
    Object.prototype.hasOwnProperty.call(e, r) && (aA(r) || iA(r)) && (t[r] = e[r]);
  return t;
}
function Zx(e) {
  if (e == null)
    return null;
  if (/* @__PURE__ */ w.isValidElement(e) && typeof e.props == "object" && e.props !== null) {
    var t = e.props;
    return Do(t);
  }
  return typeof e == "object" && !Array.isArray(e) ? Do(e) : null;
}
function Xr(e) {
  var t = {};
  for (var r in e)
    Object.prototype.hasOwnProperty.call(e, r) && (aA(r) || iA(r) || Vg(r)) && (t[r] = e[r]);
  return t;
}
var qj = ["children", "width", "height", "viewBox", "className", "style", "title", "desc"];
function eg() {
  return eg = Object.assign ? Object.assign.bind() : function(e) {
    for (var t = 1; t < arguments.length; t++) {
      var r = arguments[t];
      for (var i in r) ({}).hasOwnProperty.call(r, i) && (e[i] = r[i]);
    }
    return e;
  }, eg.apply(null, arguments);
}
function Gj(e, t) {
  if (e == null) return {};
  var r, i, u = Yj(e, t);
  if (Object.getOwnPropertySymbols) {
    var c = Object.getOwnPropertySymbols(e);
    for (i = 0; i < c.length; i++) r = c[i], t.indexOf(r) === -1 && {}.propertyIsEnumerable.call(e, r) && (u[r] = e[r]);
  }
  return u;
}
function Yj(e, t) {
  if (e == null) return {};
  var r = {};
  for (var i in e) if ({}.hasOwnProperty.call(e, i)) {
    if (t.indexOf(i) !== -1) continue;
    r[i] = e[i];
  }
  return r;
}
var lA = /* @__PURE__ */ w.forwardRef((e, t) => {
  var {
    children: r,
    width: i,
    height: u,
    viewBox: c,
    className: f,
    style: d,
    title: v,
    desc: m
  } = e, g = Gj(e, qj), p = c || {
    width: i,
    height: u,
    x: 0,
    y: 0
  }, y = Sn("recharts-surface", f);
  return /* @__PURE__ */ w.createElement("svg", eg({}, Xr(g), {
    className: y,
    width: i,
    height: u,
    style: d,
    viewBox: "".concat(p.x, " ").concat(p.y, " ").concat(p.width, " ").concat(p.height),
    ref: t
  }), /* @__PURE__ */ w.createElement("title", null, v), /* @__PURE__ */ w.createElement("desc", null, m), r);
}), Vj = ["children", "className"];
function tg() {
  return tg = Object.assign ? Object.assign.bind() : function(e) {
    for (var t = 1; t < arguments.length; t++) {
      var r = arguments[t];
      for (var i in r) ({}).hasOwnProperty.call(r, i) && (e[i] = r[i]);
    }
    return e;
  }, tg.apply(null, arguments);
}
function Kj(e, t) {
  if (e == null) return {};
  var r, i, u = Xj(e, t);
  if (Object.getOwnPropertySymbols) {
    var c = Object.getOwnPropertySymbols(e);
    for (i = 0; i < c.length; i++) r = c[i], t.indexOf(r) === -1 && {}.propertyIsEnumerable.call(e, r) && (u[r] = e[r]);
  }
  return u;
}
function Xj(e, t) {
  if (e == null) return {};
  var r = {};
  for (var i in e) if ({}.hasOwnProperty.call(e, i)) {
    if (t.indexOf(i) !== -1) continue;
    r[i] = e[i];
  }
  return r;
}
var Ga = /* @__PURE__ */ w.forwardRef((e, t) => {
  var {
    children: r,
    className: i
  } = e, u = Kj(e, Vj), c = Sn("recharts-layer", i);
  return /* @__PURE__ */ w.createElement("g", tg({
    className: c
  }, Xr(u), {
    ref: t
  }), r);
}), Zj = /* @__PURE__ */ w.createContext(null);
const fs = Math.PI, ng = 2 * fs, Vl = 1e-6, Qj = ng - Vl;
function uA(e) {
  this._ += e[0];
  for (let t = 1, r = e.length; t < r; ++t)
    this._ += arguments[t] + e[t];
}
function Fj(e) {
  let t = Math.floor(e);
  if (!(t >= 0)) throw new Error(`invalid digits: ${e}`);
  if (t > 15) return uA;
  const r = 10 ** t;
  return function(i) {
    this._ += i[0];
    for (let u = 1, c = i.length; u < c; ++u)
      this._ += Math.round(arguments[u] * r) / r + i[u];
  };
}
function oA(e, t, r, i) {
  return e === r && t === i;
}
function Jj(e) {
  const t = Math.floor(e);
  if (!(t <= 15)) return oA;
  const r = 10 ** t, i = function(u) {
    return Math.round(u * r);
  };
  return function(u, c, f, d) {
    return i(u) === i(f) && i(c) === i(d);
  };
}
class Wj {
  constructor(t) {
    this._x0 = this._y0 = // start of current subpath
    this._x1 = this._y1 = null, this._ = "", this._append = t == null ? uA : Fj(t), this._equal = t == null ? oA : Jj(t);
  }
  moveTo(t, r) {
    this._append`M${this._x0 = this._x1 = +t},${this._y0 = this._y1 = +r}`;
  }
  closePath() {
    this._x1 !== null && (this._x1 = this._x0, this._y1 = this._y0, this._append`Z`);
  }
  lineTo(t, r) {
    this._append`L${this._x1 = +t},${this._y1 = +r}`;
  }
  quadraticCurveTo(t, r, i, u) {
    this._append`Q${+t},${+r},${this._x1 = +i},${this._y1 = +u}`;
  }
  bezierCurveTo(t, r, i, u, c, f) {
    this._append`C${+t},${+r},${+i},${+u},${this._x1 = +c},${this._y1 = +f}`;
  }
  arcTo(t, r, i, u, c) {
    if (t = +t, r = +r, i = +i, u = +u, c = +c, c < 0) throw new Error(`negative radius: ${c}`);
    let f = this._x1, d = this._y1, v = i - t, m = u - r, g = f - t, p = d - r, y = g * g + p * p;
    if (this._x1 === null)
      this._append`M${this._x1 = t},${this._y1 = r}`;
    else if (y > Vl) if (!(Math.abs(p * v - m * g) > Vl) || !c)
      this._append`L${this._x1 = t},${this._y1 = r}`;
    else {
      let _ = i - f, S = u - d, x = v * v + m * m, E = _ * _ + S * S, A = Math.sqrt(x), C = Math.sqrt(y), N = c * Math.tan((fs - Math.acos((x + y - E) / (2 * A * C))) / 2), R = N / C, D = N / A;
      Math.abs(R - 1) > Vl && this._append`L${t + R * g},${r + R * p}`, this._append`A${c},${c},0,0,${+(p * _ > g * S)},${this._x1 = t + D * v},${this._y1 = r + D * m}`;
    }
  }
  arc(t, r, i, u, c, f) {
    if (t = +t, r = +r, i = +i, f = !!f, i < 0) throw new Error(`negative radius: ${i}`);
    let d = i * Math.cos(u), v = i * Math.sin(u), m = t + d, g = r + v, p = 1 ^ f, y = f ? u - c : c - u;
    if (this._x1 === null ? this._append`M${m},${g}` : (Math.abs(this._x1 - m) > Vl || Math.abs(this._y1 - g) > Vl) && this._append`L${m},${g}`, !!i) {
      if (y < 0 && (y = y % ng + ng), y > Qj)
        this._append`A${i},${i},0,1,${p},${t - d},${r - v}A${i},${i},0,1,${p},${this._x1 = m},${this._y1 = g}`;
      else if (y > Vl) {
        const _ = t + i * Math.cos(c), S = r + i * Math.sin(c);
        if (y >= fs && this._equal(m, g, _, S)) {
          y /= 2;
          let x = u + y;
          this._append`A${i},${i},0,${+(y >= fs)},${p},${t + i * Math.cos(x)},${r + i * Math.sin(x)}`;
        }
        this._append`A${i},${i},0,${+(y >= fs)},${p},${this._x1 = _},${this._y1 = S}`;
      }
    }
  }
  rect(t, r, i, u) {
    this._append`M${this._x0 = this._x1 = +t},${this._y0 = this._y1 = +r}h${i = +i}v${+u}h${-i}Z`;
  }
  toString() {
    return this._;
  }
}
function ft(e) {
  return function() {
    return e;
  };
}
const cA = Math.cos, eh = Math.sin, Zr = Math.sqrt, Qx = 1e-12, th = Math.PI, Zh = 2 * th;
function Kg(e) {
  let t = 3;
  return e.digits = function(r) {
    if (!arguments.length) return t;
    if (r == null)
      t = null;
    else {
      const i = Math.floor(r);
      if (!(i >= 0)) throw new RangeError(`invalid digits: ${r}`);
      t = i;
    }
    return e;
  }, () => new Wj(t);
}
function Xg(e) {
  return typeof e == "object" && "length" in e ? e : Array.from(e);
}
function sA(e) {
  this._context = e;
}
sA.prototype = {
  areaStart: function() {
    this._line = 0;
  },
  areaEnd: function() {
    this._line = NaN;
  },
  lineStart: function() {
    this._point = 0;
  },
  lineEnd: function() {
    (this._line || this._line !== 0 && this._point === 1) && this._context.closePath(), this._line = 1 - this._line;
  },
  point: function(e, t) {
    switch (e = +e, t = +t, this._point) {
      case 0:
        this._point = 1, this._line ? this._context.lineTo(e, t) : this._context.moveTo(e, t);
        break;
      case 1:
        this._point = 2;
      // falls through
      default:
        this._context.lineTo(e, t);
        break;
    }
  }
};
function Qh(e) {
  return new sA(e);
}
function fA(e) {
  return e[0];
}
function dA(e) {
  return e[1];
}
function hA(e, t) {
  var r = ft(!0), i = null, u = Qh, c = null, f = Kg(d);
  e = typeof e == "function" ? e : e === void 0 ? fA : ft(e), t = typeof t == "function" ? t : t === void 0 ? dA : ft(t);
  function d(v) {
    var m, g = (v = Xg(v)).length, p, y = !1, _;
    for (i == null && (c = u(_ = f())), m = 0; m <= g; ++m)
      !(m < g && r(p = v[m], m, v)) === y && ((y = !y) ? c.lineStart() : c.lineEnd()), y && c.point(+e(p, m, v), +t(p, m, v));
    if (_) return c = null, _ + "" || null;
  }
  return d.x = function(v) {
    return arguments.length ? (e = typeof v == "function" ? v : ft(+v), d) : e;
  }, d.y = function(v) {
    return arguments.length ? (t = typeof v == "function" ? v : ft(+v), d) : t;
  }, d.defined = function(v) {
    return arguments.length ? (r = typeof v == "function" ? v : ft(!!v), d) : r;
  }, d.curve = function(v) {
    return arguments.length ? (u = v, i != null && (c = u(i)), d) : u;
  }, d.context = function(v) {
    return arguments.length ? (v == null ? i = c = null : c = u(i = v), d) : i;
  }, d;
}
function Ed(e, t, r) {
  var i = null, u = ft(!0), c = null, f = Qh, d = null, v = Kg(m);
  e = typeof e == "function" ? e : e === void 0 ? fA : ft(+e), t = typeof t == "function" ? t : ft(t === void 0 ? 0 : +t), r = typeof r == "function" ? r : r === void 0 ? dA : ft(+r);
  function m(p) {
    var y, _, S, x = (p = Xg(p)).length, E, A = !1, C, N = new Array(x), R = new Array(x);
    for (c == null && (d = f(C = v())), y = 0; y <= x; ++y) {
      if (!(y < x && u(E = p[y], y, p)) === A)
        if (A = !A)
          _ = y, d.areaStart(), d.lineStart();
        else {
          for (d.lineEnd(), d.lineStart(), S = y - 1; S >= _; --S)
            d.point(N[S], R[S]);
          d.lineEnd(), d.areaEnd();
        }
      A && (N[y] = +e(E, y, p), R[y] = +t(E, y, p), d.point(i ? +i(E, y, p) : N[y], r ? +r(E, y, p) : R[y]));
    }
    if (C) return d = null, C + "" || null;
  }
  function g() {
    return hA().defined(u).curve(f).context(c);
  }
  return m.x = function(p) {
    return arguments.length ? (e = typeof p == "function" ? p : ft(+p), i = null, m) : e;
  }, m.x0 = function(p) {
    return arguments.length ? (e = typeof p == "function" ? p : ft(+p), m) : e;
  }, m.x1 = function(p) {
    return arguments.length ? (i = p == null ? null : typeof p == "function" ? p : ft(+p), m) : i;
  }, m.y = function(p) {
    return arguments.length ? (t = typeof p == "function" ? p : ft(+p), r = null, m) : t;
  }, m.y0 = function(p) {
    return arguments.length ? (t = typeof p == "function" ? p : ft(+p), m) : t;
  }, m.y1 = function(p) {
    return arguments.length ? (r = p == null ? null : typeof p == "function" ? p : ft(+p), m) : r;
  }, m.lineX0 = m.lineY0 = function() {
    return g().x(e).y(t);
  }, m.lineY1 = function() {
    return g().x(e).y(r);
  }, m.lineX1 = function() {
    return g().x(i).y(t);
  }, m.defined = function(p) {
    return arguments.length ? (u = typeof p == "function" ? p : ft(!!p), m) : u;
  }, m.curve = function(p) {
    return arguments.length ? (f = p, c != null && (d = f(c)), m) : f;
  }, m.context = function(p) {
    return arguments.length ? (p == null ? c = d = null : d = f(c = p), m) : c;
  }, m;
}
class vA {
  constructor(t, r) {
    this._context = t, this._x = r;
  }
  areaStart() {
    this._line = 0;
  }
  areaEnd() {
    this._line = NaN;
  }
  lineStart() {
    this._point = 0;
  }
  lineEnd() {
    (this._line || this._line !== 0 && this._point === 1) && this._context.closePath(), this._line = 1 - this._line;
  }
  point(t, r) {
    switch (t = +t, r = +r, this._point) {
      case 0: {
        this._point = 1, this._line ? this._context.lineTo(t, r) : this._context.moveTo(t, r);
        break;
      }
      case 1:
        this._point = 2;
      // falls through
      default: {
        this._x ? this._context.bezierCurveTo(this._x0 = (this._x0 + t) / 2, this._y0, this._x0, r, t, r) : this._context.bezierCurveTo(this._x0, this._y0 = (this._y0 + r) / 2, t, this._y0, t, r);
        break;
      }
    }
    this._x0 = t, this._y0 = r;
  }
}
function ez(e) {
  return new vA(e, !0);
}
function tz(e) {
  return new vA(e, !1);
}
var Zg = {
  draw(e, t) {
    const r = Zr(t / th);
    e.moveTo(r, 0), e.arc(0, 0, r, 0, Zh);
  }
}, nz = {
  draw(e, t) {
    const r = Zr(t / 5) / 2;
    e.moveTo(-3 * r, -r), e.lineTo(-r, -r), e.lineTo(-r, -3 * r), e.lineTo(r, -3 * r), e.lineTo(r, -r), e.lineTo(3 * r, -r), e.lineTo(3 * r, r), e.lineTo(r, r), e.lineTo(r, 3 * r), e.lineTo(-r, 3 * r), e.lineTo(-r, r), e.lineTo(-3 * r, r), e.closePath();
  }
};
const mA = Zr(1 / 3), rz = mA * 2;
var az = {
  draw(e, t) {
    const r = Zr(t / rz), i = r * mA;
    e.moveTo(0, -r), e.lineTo(i, 0), e.lineTo(0, r), e.lineTo(-i, 0), e.closePath();
  }
}, iz = {
  draw(e, t) {
    const r = Zr(t), i = -r / 2;
    e.rect(i, i, r, r);
  }
};
const lz = 0.8908130915292852, pA = eh(th / 10) / eh(7 * th / 10), uz = eh(Zh / 10) * pA, oz = -cA(Zh / 10) * pA;
var cz = {
  draw(e, t) {
    const r = Zr(t * lz), i = uz * r, u = oz * r;
    e.moveTo(0, -r), e.lineTo(i, u);
    for (let c = 1; c < 5; ++c) {
      const f = Zh * c / 5, d = cA(f), v = eh(f);
      e.lineTo(v * r, -d * r), e.lineTo(d * i - v * u, v * i + d * u);
    }
    e.closePath();
  }
};
const dp = Zr(3);
var sz = {
  draw(e, t) {
    const r = -Zr(t / (dp * 3));
    e.moveTo(0, r * 2), e.lineTo(-dp * r, -r), e.lineTo(dp * r, -r), e.closePath();
  }
};
const wr = -0.5, Or = Zr(3) / 2, rg = 1 / Zr(12), fz = (rg / 2 + 1) * 3;
var dz = {
  draw(e, t) {
    const r = Zr(t / fz), i = r / 2, u = r * rg, c = i, f = r * rg + r, d = -c, v = f;
    e.moveTo(i, u), e.lineTo(c, f), e.lineTo(d, v), e.lineTo(wr * i - Or * u, Or * i + wr * u), e.lineTo(wr * c - Or * f, Or * c + wr * f), e.lineTo(wr * d - Or * v, Or * d + wr * v), e.lineTo(wr * i + Or * u, wr * u - Or * i), e.lineTo(wr * c + Or * f, wr * f - Or * c), e.lineTo(wr * d + Or * v, wr * v - Or * d), e.closePath();
  }
};
function hz(e, t) {
  let r = null, i = Kg(u);
  e = typeof e == "function" ? e : ft(e || Zg), t = typeof t == "function" ? t : ft(t === void 0 ? 64 : +t);
  function u() {
    let c;
    if (r || (r = c = i()), e.apply(this, arguments).draw(r, +t.apply(this, arguments)), c) return r = null, c + "" || null;
  }
  return u.type = function(c) {
    return arguments.length ? (e = typeof c == "function" ? c : ft(c), u) : e;
  }, u.size = function(c) {
    return arguments.length ? (t = typeof c == "function" ? c : ft(+c), u) : t;
  }, u.context = function(c) {
    return arguments.length ? (r = c ?? null, u) : r;
  }, u;
}
function Xi() {
}
function nh(e, t, r) {
  e._context.bezierCurveTo(
    (2 * e._x0 + e._x1) / 3,
    (2 * e._y0 + e._y1) / 3,
    (e._x0 + 2 * e._x1) / 3,
    (e._y0 + 2 * e._y1) / 3,
    (e._x0 + 4 * e._x1 + t) / 6,
    (e._y0 + 4 * e._y1 + r) / 6
  );
}
function Fh(e) {
  this._context = e;
}
Fh.prototype = {
  areaStart: function() {
    this._line = 0;
  },
  areaEnd: function() {
    this._line = NaN;
  },
  lineStart: function() {
    this._x0 = this._x1 = this._y0 = this._y1 = NaN, this._point = 0;
  },
  lineEnd: function() {
    switch (this._point) {
      case 3:
        nh(this, this._x1, this._y1);
      // falls through
      case 2:
        this._context.lineTo(this._x1, this._y1);
        break;
    }
    (this._line || this._line !== 0 && this._point === 1) && this._context.closePath(), this._line = 1 - this._line;
  },
  point: function(e, t) {
    switch (e = +e, t = +t, this._point) {
      case 0:
        this._point = 1, this._line ? this._context.lineTo(e, t) : this._context.moveTo(e, t);
        break;
      case 1:
        this._point = 2;
        break;
      case 2:
        this._point = 3, this._context.lineTo((5 * this._x0 + this._x1) / 6, (5 * this._y0 + this._y1) / 6);
      // falls through
      default:
        nh(this, e, t);
        break;
    }
    this._x0 = this._x1, this._x1 = e, this._y0 = this._y1, this._y1 = t;
  }
};
function vz(e) {
  return new Fh(e);
}
function gA(e) {
  this._context = e;
}
gA.prototype = {
  areaStart: Xi,
  areaEnd: Xi,
  lineStart: function() {
    this._x0 = this._x1 = this._x2 = this._x3 = this._x4 = this._y0 = this._y1 = this._y2 = this._y3 = this._y4 = NaN, this._point = 0;
  },
  lineEnd: function() {
    switch (this._point) {
      case 1: {
        this._context.moveTo(this._x2, this._y2), this._context.closePath();
        break;
      }
      case 2: {
        this._context.moveTo((this._x2 + 2 * this._x3) / 3, (this._y2 + 2 * this._y3) / 3), this._context.lineTo((this._x3 + 2 * this._x2) / 3, (this._y3 + 2 * this._y2) / 3), this._context.closePath();
        break;
      }
      case 3: {
        this.point(this._x2, this._y2), this.point(this._x3, this._y3), this.point(this._x4, this._y4);
        break;
      }
    }
  },
  point: function(e, t) {
    switch (e = +e, t = +t, this._point) {
      case 0:
        this._point = 1, this._x2 = e, this._y2 = t;
        break;
      case 1:
        this._point = 2, this._x3 = e, this._y3 = t;
        break;
      case 2:
        this._point = 3, this._x4 = e, this._y4 = t, this._context.moveTo((this._x0 + 4 * this._x1 + e) / 6, (this._y0 + 4 * this._y1 + t) / 6);
        break;
      default:
        nh(this, e, t);
        break;
    }
    this._x0 = this._x1, this._x1 = e, this._y0 = this._y1, this._y1 = t;
  }
};
function mz(e) {
  return new gA(e);
}
function yA(e) {
  this._context = e;
}
yA.prototype = {
  areaStart: function() {
    this._line = 0;
  },
  areaEnd: function() {
    this._line = NaN;
  },
  lineStart: function() {
    this._x0 = this._x1 = this._y0 = this._y1 = NaN, this._point = 0;
  },
  lineEnd: function() {
    (this._line || this._line !== 0 && this._point === 3) && this._context.closePath(), this._line = 1 - this._line;
  },
  point: function(e, t) {
    switch (e = +e, t = +t, this._point) {
      case 0:
        this._point = 1;
        break;
      case 1:
        this._point = 2;
        break;
      case 2:
        this._point = 3;
        var r = (this._x0 + 4 * this._x1 + e) / 6, i = (this._y0 + 4 * this._y1 + t) / 6;
        this._line ? this._context.lineTo(r, i) : this._context.moveTo(r, i);
        break;
      case 3:
        this._point = 4;
      // falls through
      default:
        nh(this, e, t);
        break;
    }
    this._x0 = this._x1, this._x1 = e, this._y0 = this._y1, this._y1 = t;
  }
};
function pz(e) {
  return new yA(e);
}
function bA(e, t) {
  this._basis = new Fh(e), this._beta = t;
}
bA.prototype = {
  lineStart: function() {
    this._x = [], this._y = [], this._basis.lineStart();
  },
  lineEnd: function() {
    var e = this._x, t = this._y, r = e.length - 1;
    if (r > 0)
      for (var i = e[0], u = t[0], c = e[r] - i, f = t[r] - u, d = -1, v; ++d <= r; )
        v = d / r, this._basis.point(
          this._beta * e[d] + (1 - this._beta) * (i + v * c),
          this._beta * t[d] + (1 - this._beta) * (u + v * f)
        );
    this._x = this._y = null, this._basis.lineEnd();
  },
  point: function(e, t) {
    this._x.push(+e), this._y.push(+t);
  }
};
(function e(t) {
  function r(i) {
    return t === 1 ? new Fh(i) : new bA(i, t);
  }
  return r.beta = function(i) {
    return e(+i);
  }, r;
})(0.85);
function rh(e, t, r) {
  e._context.bezierCurveTo(
    e._x1 + e._k * (e._x2 - e._x0),
    e._y1 + e._k * (e._y2 - e._y0),
    e._x2 + e._k * (e._x1 - t),
    e._y2 + e._k * (e._y1 - r),
    e._x2,
    e._y2
  );
}
function Qg(e, t) {
  this._context = e, this._k = (1 - t) / 6;
}
Qg.prototype = {
  areaStart: function() {
    this._line = 0;
  },
  areaEnd: function() {
    this._line = NaN;
  },
  lineStart: function() {
    this._x0 = this._x1 = this._x2 = this._y0 = this._y1 = this._y2 = NaN, this._point = 0;
  },
  lineEnd: function() {
    switch (this._point) {
      case 2:
        this._context.lineTo(this._x2, this._y2);
        break;
      case 3:
        rh(this, this._x1, this._y1);
        break;
    }
    (this._line || this._line !== 0 && this._point === 1) && this._context.closePath(), this._line = 1 - this._line;
  },
  point: function(e, t) {
    switch (e = +e, t = +t, this._point) {
      case 0:
        this._point = 1, this._line ? this._context.lineTo(e, t) : this._context.moveTo(e, t);
        break;
      case 1:
        this._point = 2, this._x1 = e, this._y1 = t;
        break;
      case 2:
        this._point = 3;
      // falls through
      default:
        rh(this, e, t);
        break;
    }
    this._x0 = this._x1, this._x1 = this._x2, this._x2 = e, this._y0 = this._y1, this._y1 = this._y2, this._y2 = t;
  }
};
(function e(t) {
  function r(i) {
    return new Qg(i, t);
  }
  return r.tension = function(i) {
    return e(+i);
  }, r;
})(0);
function Fg(e, t) {
  this._context = e, this._k = (1 - t) / 6;
}
Fg.prototype = {
  areaStart: Xi,
  areaEnd: Xi,
  lineStart: function() {
    this._x0 = this._x1 = this._x2 = this._x3 = this._x4 = this._x5 = this._y0 = this._y1 = this._y2 = this._y3 = this._y4 = this._y5 = NaN, this._point = 0;
  },
  lineEnd: function() {
    switch (this._point) {
      case 1: {
        this._context.moveTo(this._x3, this._y3), this._context.closePath();
        break;
      }
      case 2: {
        this._context.lineTo(this._x3, this._y3), this._context.closePath();
        break;
      }
      case 3: {
        this.point(this._x3, this._y3), this.point(this._x4, this._y4), this.point(this._x5, this._y5);
        break;
      }
    }
  },
  point: function(e, t) {
    switch (e = +e, t = +t, this._point) {
      case 0:
        this._point = 1, this._x3 = e, this._y3 = t;
        break;
      case 1:
        this._point = 2, this._context.moveTo(this._x4 = e, this._y4 = t);
        break;
      case 2:
        this._point = 3, this._x5 = e, this._y5 = t;
        break;
      default:
        rh(this, e, t);
        break;
    }
    this._x0 = this._x1, this._x1 = this._x2, this._x2 = e, this._y0 = this._y1, this._y1 = this._y2, this._y2 = t;
  }
};
(function e(t) {
  function r(i) {
    return new Fg(i, t);
  }
  return r.tension = function(i) {
    return e(+i);
  }, r;
})(0);
function Jg(e, t) {
  this._context = e, this._k = (1 - t) / 6;
}
Jg.prototype = {
  areaStart: function() {
    this._line = 0;
  },
  areaEnd: function() {
    this._line = NaN;
  },
  lineStart: function() {
    this._x0 = this._x1 = this._x2 = this._y0 = this._y1 = this._y2 = NaN, this._point = 0;
  },
  lineEnd: function() {
    (this._line || this._line !== 0 && this._point === 3) && this._context.closePath(), this._line = 1 - this._line;
  },
  point: function(e, t) {
    switch (e = +e, t = +t, this._point) {
      case 0:
        this._point = 1;
        break;
      case 1:
        this._point = 2;
        break;
      case 2:
        this._point = 3, this._line ? this._context.lineTo(this._x2, this._y2) : this._context.moveTo(this._x2, this._y2);
        break;
      case 3:
        this._point = 4;
      // falls through
      default:
        rh(this, e, t);
        break;
    }
    this._x0 = this._x1, this._x1 = this._x2, this._x2 = e, this._y0 = this._y1, this._y1 = this._y2, this._y2 = t;
  }
};
(function e(t) {
  function r(i) {
    return new Jg(i, t);
  }
  return r.tension = function(i) {
    return e(+i);
  }, r;
})(0);
function Wg(e, t, r) {
  var i = e._x1, u = e._y1, c = e._x2, f = e._y2;
  if (e._l01_a > Qx) {
    var d = 2 * e._l01_2a + 3 * e._l01_a * e._l12_a + e._l12_2a, v = 3 * e._l01_a * (e._l01_a + e._l12_a);
    i = (i * d - e._x0 * e._l12_2a + e._x2 * e._l01_2a) / v, u = (u * d - e._y0 * e._l12_2a + e._y2 * e._l01_2a) / v;
  }
  if (e._l23_a > Qx) {
    var m = 2 * e._l23_2a + 3 * e._l23_a * e._l12_a + e._l12_2a, g = 3 * e._l23_a * (e._l23_a + e._l12_a);
    c = (c * m + e._x1 * e._l23_2a - t * e._l12_2a) / g, f = (f * m + e._y1 * e._l23_2a - r * e._l12_2a) / g;
  }
  e._context.bezierCurveTo(i, u, c, f, e._x2, e._y2);
}
function _A(e, t) {
  this._context = e, this._alpha = t;
}
_A.prototype = {
  areaStart: function() {
    this._line = 0;
  },
  areaEnd: function() {
    this._line = NaN;
  },
  lineStart: function() {
    this._x0 = this._x1 = this._x2 = this._y0 = this._y1 = this._y2 = NaN, this._l01_a = this._l12_a = this._l23_a = this._l01_2a = this._l12_2a = this._l23_2a = this._point = 0;
  },
  lineEnd: function() {
    switch (this._point) {
      case 2:
        this._context.lineTo(this._x2, this._y2);
        break;
      case 3:
        this.point(this._x2, this._y2);
        break;
    }
    (this._line || this._line !== 0 && this._point === 1) && this._context.closePath(), this._line = 1 - this._line;
  },
  point: function(e, t) {
    if (e = +e, t = +t, this._point) {
      var r = this._x2 - e, i = this._y2 - t;
      this._l23_a = Math.sqrt(this._l23_2a = Math.pow(r * r + i * i, this._alpha));
    }
    switch (this._point) {
      case 0:
        this._point = 1, this._line ? this._context.lineTo(e, t) : this._context.moveTo(e, t);
        break;
      case 1:
        this._point = 2;
        break;
      case 2:
        this._point = 3;
      // falls through
      default:
        Wg(this, e, t);
        break;
    }
    this._l01_a = this._l12_a, this._l12_a = this._l23_a, this._l01_2a = this._l12_2a, this._l12_2a = this._l23_2a, this._x0 = this._x1, this._x1 = this._x2, this._x2 = e, this._y0 = this._y1, this._y1 = this._y2, this._y2 = t;
  }
};
(function e(t) {
  function r(i) {
    return t ? new _A(i, t) : new Qg(i, 0);
  }
  return r.alpha = function(i) {
    return e(+i);
  }, r;
})(0.5);
function xA(e, t) {
  this._context = e, this._alpha = t;
}
xA.prototype = {
  areaStart: Xi,
  areaEnd: Xi,
  lineStart: function() {
    this._x0 = this._x1 = this._x2 = this._x3 = this._x4 = this._x5 = this._y0 = this._y1 = this._y2 = this._y3 = this._y4 = this._y5 = NaN, this._l01_a = this._l12_a = this._l23_a = this._l01_2a = this._l12_2a = this._l23_2a = this._point = 0;
  },
  lineEnd: function() {
    switch (this._point) {
      case 1: {
        this._context.moveTo(this._x3, this._y3), this._context.closePath();
        break;
      }
      case 2: {
        this._context.lineTo(this._x3, this._y3), this._context.closePath();
        break;
      }
      case 3: {
        this.point(this._x3, this._y3), this.point(this._x4, this._y4), this.point(this._x5, this._y5);
        break;
      }
    }
  },
  point: function(e, t) {
    if (e = +e, t = +t, this._point) {
      var r = this._x2 - e, i = this._y2 - t;
      this._l23_a = Math.sqrt(this._l23_2a = Math.pow(r * r + i * i, this._alpha));
    }
    switch (this._point) {
      case 0:
        this._point = 1, this._x3 = e, this._y3 = t;
        break;
      case 1:
        this._point = 2, this._context.moveTo(this._x4 = e, this._y4 = t);
        break;
      case 2:
        this._point = 3, this._x5 = e, this._y5 = t;
        break;
      default:
        Wg(this, e, t);
        break;
    }
    this._l01_a = this._l12_a, this._l12_a = this._l23_a, this._l01_2a = this._l12_2a, this._l12_2a = this._l23_2a, this._x0 = this._x1, this._x1 = this._x2, this._x2 = e, this._y0 = this._y1, this._y1 = this._y2, this._y2 = t;
  }
};
(function e(t) {
  function r(i) {
    return t ? new xA(i, t) : new Fg(i, 0);
  }
  return r.alpha = function(i) {
    return e(+i);
  }, r;
})(0.5);
function SA(e, t) {
  this._context = e, this._alpha = t;
}
SA.prototype = {
  areaStart: function() {
    this._line = 0;
  },
  areaEnd: function() {
    this._line = NaN;
  },
  lineStart: function() {
    this._x0 = this._x1 = this._x2 = this._y0 = this._y1 = this._y2 = NaN, this._l01_a = this._l12_a = this._l23_a = this._l01_2a = this._l12_2a = this._l23_2a = this._point = 0;
  },
  lineEnd: function() {
    (this._line || this._line !== 0 && this._point === 3) && this._context.closePath(), this._line = 1 - this._line;
  },
  point: function(e, t) {
    if (e = +e, t = +t, this._point) {
      var r = this._x2 - e, i = this._y2 - t;
      this._l23_a = Math.sqrt(this._l23_2a = Math.pow(r * r + i * i, this._alpha));
    }
    switch (this._point) {
      case 0:
        this._point = 1;
        break;
      case 1:
        this._point = 2;
        break;
      case 2:
        this._point = 3, this._line ? this._context.lineTo(this._x2, this._y2) : this._context.moveTo(this._x2, this._y2);
        break;
      case 3:
        this._point = 4;
      // falls through
      default:
        Wg(this, e, t);
        break;
    }
    this._l01_a = this._l12_a, this._l12_a = this._l23_a, this._l01_2a = this._l12_2a, this._l12_2a = this._l23_2a, this._x0 = this._x1, this._x1 = this._x2, this._x2 = e, this._y0 = this._y1, this._y1 = this._y2, this._y2 = t;
  }
};
(function e(t) {
  function r(i) {
    return t ? new SA(i, t) : new Jg(i, 0);
  }
  return r.alpha = function(i) {
    return e(+i);
  }, r;
})(0.5);
function wA(e) {
  this._context = e;
}
wA.prototype = {
  areaStart: Xi,
  areaEnd: Xi,
  lineStart: function() {
    this._point = 0;
  },
  lineEnd: function() {
    this._point && this._context.closePath();
  },
  point: function(e, t) {
    e = +e, t = +t, this._point ? this._context.lineTo(e, t) : (this._point = 1, this._context.moveTo(e, t));
  }
};
function gz(e) {
  return new wA(e);
}
function Fx(e) {
  return e < 0 ? -1 : 1;
}
function Jx(e, t, r) {
  var i = e._x1 - e._x0, u = t - e._x1, c = (e._y1 - e._y0) / (i || u < 0 && -0), f = (r - e._y1) / (u || i < 0 && -0), d = (c * u + f * i) / (i + u);
  return (Fx(c) + Fx(f)) * Math.min(Math.abs(c), Math.abs(f), 0.5 * Math.abs(d)) || 0;
}
function Wx(e, t) {
  var r = e._x1 - e._x0;
  return r ? (3 * (e._y1 - e._y0) / r - t) / 2 : t;
}
function hp(e, t, r) {
  var i = e._x0, u = e._y0, c = e._x1, f = e._y1, d = (c - i) / 3;
  e._context.bezierCurveTo(i + d, u + d * t, c - d, f - d * r, c, f);
}
function ah(e) {
  this._context = e;
}
ah.prototype = {
  areaStart: function() {
    this._line = 0;
  },
  areaEnd: function() {
    this._line = NaN;
  },
  lineStart: function() {
    this._x0 = this._x1 = this._y0 = this._y1 = this._t0 = NaN, this._point = 0;
  },
  lineEnd: function() {
    switch (this._point) {
      case 2:
        this._context.lineTo(this._x1, this._y1);
        break;
      case 3:
        hp(this, this._t0, Wx(this, this._t0));
        break;
    }
    (this._line || this._line !== 0 && this._point === 1) && this._context.closePath(), this._line = 1 - this._line;
  },
  point: function(e, t) {
    var r = NaN;
    if (e = +e, t = +t, !(e === this._x1 && t === this._y1)) {
      switch (this._point) {
        case 0:
          this._point = 1, this._line ? this._context.lineTo(e, t) : this._context.moveTo(e, t);
          break;
        case 1:
          this._point = 2;
          break;
        case 2:
          this._point = 3, hp(this, Wx(this, r = Jx(this, e, t)), r);
          break;
        default:
          hp(this, this._t0, r = Jx(this, e, t));
          break;
      }
      this._x0 = this._x1, this._x1 = e, this._y0 = this._y1, this._y1 = t, this._t0 = r;
    }
  }
};
function OA(e) {
  this._context = new EA(e);
}
(OA.prototype = Object.create(ah.prototype)).point = function(e, t) {
  ah.prototype.point.call(this, t, e);
};
function EA(e) {
  this._context = e;
}
EA.prototype = {
  moveTo: function(e, t) {
    this._context.moveTo(t, e);
  },
  closePath: function() {
    this._context.closePath();
  },
  lineTo: function(e, t) {
    this._context.lineTo(t, e);
  },
  bezierCurveTo: function(e, t, r, i, u, c) {
    this._context.bezierCurveTo(t, e, i, r, c, u);
  }
};
function yz(e) {
  return new ah(e);
}
function bz(e) {
  return new OA(e);
}
function AA(e) {
  this._context = e;
}
AA.prototype = {
  areaStart: function() {
    this._line = 0;
  },
  areaEnd: function() {
    this._line = NaN;
  },
  lineStart: function() {
    this._x = [], this._y = [];
  },
  lineEnd: function() {
    var e = this._x, t = this._y, r = e.length;
    if (r)
      if (this._line ? this._context.lineTo(e[0], t[0]) : this._context.moveTo(e[0], t[0]), r === 2)
        this._context.lineTo(e[1], t[1]);
      else
        for (var i = eS(e), u = eS(t), c = 0, f = 1; f < r; ++c, ++f)
          this._context.bezierCurveTo(i[0][c], u[0][c], i[1][c], u[1][c], e[f], t[f]);
    (this._line || this._line !== 0 && r === 1) && this._context.closePath(), this._line = 1 - this._line, this._x = this._y = null;
  },
  point: function(e, t) {
    this._x.push(+e), this._y.push(+t);
  }
};
function eS(e) {
  var t, r = e.length - 1, i, u = new Array(r), c = new Array(r), f = new Array(r);
  for (u[0] = 0, c[0] = 2, f[0] = e[0] + 2 * e[1], t = 1; t < r - 1; ++t) u[t] = 1, c[t] = 4, f[t] = 4 * e[t] + 2 * e[t + 1];
  for (u[r - 1] = 2, c[r - 1] = 7, f[r - 1] = 8 * e[r - 1] + e[r], t = 1; t < r; ++t) i = u[t] / c[t - 1], c[t] -= i, f[t] -= i * f[t - 1];
  for (u[r - 1] = f[r - 1] / c[r - 1], t = r - 2; t >= 0; --t) u[t] = (f[t] - u[t + 1]) / c[t];
  for (c[r - 1] = (e[r] + u[r - 1]) / 2, t = 0; t < r - 1; ++t) c[t] = 2 * e[t + 1] - u[t + 1];
  return [u, c];
}
function _z(e) {
  return new AA(e);
}
function Jh(e, t) {
  this._context = e, this._t = t;
}
Jh.prototype = {
  areaStart: function() {
    this._line = 0;
  },
  areaEnd: function() {
    this._line = NaN;
  },
  lineStart: function() {
    this._x = this._y = NaN, this._point = 0;
  },
  lineEnd: function() {
    0 < this._t && this._t < 1 && this._point === 2 && this._context.lineTo(this._x, this._y), (this._line || this._line !== 0 && this._point === 1) && this._context.closePath(), this._line >= 0 && (this._t = 1 - this._t, this._line = 1 - this._line);
  },
  point: function(e, t) {
    switch (e = +e, t = +t, this._point) {
      case 0:
        this._point = 1, this._line ? this._context.lineTo(e, t) : this._context.moveTo(e, t);
        break;
      case 1:
        this._point = 2;
      // falls through
      default: {
        if (this._t <= 0)
          this._context.lineTo(this._x, t), this._context.lineTo(e, t);
        else {
          var r = this._x * (1 - this._t) + e * this._t;
          this._context.lineTo(r, this._y), this._context.lineTo(r, t);
        }
        break;
      }
    }
    this._x = e, this._y = t;
  }
};
function xz(e) {
  return new Jh(e, 0.5);
}
function Sz(e) {
  return new Jh(e, 0);
}
function wz(e) {
  return new Jh(e, 1);
}
function au(e, t) {
  if ((f = e.length) > 1)
    for (var r = 1, i, u, c = e[t[0]], f, d = c.length; r < f; ++r)
      for (u = c, c = e[t[r]], i = 0; i < d; ++i)
        c[i][1] += c[i][0] = isNaN(u[i][1]) ? u[i][0] : u[i][1];
}
function ag(e) {
  for (var t = e.length, r = new Array(t); --t >= 0; ) r[t] = t;
  return r;
}
function Oz(e, t) {
  return e[t];
}
function Ez(e) {
  const t = [];
  return t.key = e, t;
}
function Az() {
  var e = ft([]), t = ag, r = au, i = Oz;
  function u(c) {
    var f = Array.from(e.apply(this, arguments), Ez), d, v = f.length, m = -1, g;
    for (const p of c)
      for (d = 0, ++m; d < v; ++d)
        (f[d][m] = [0, +i(p, f[d].key, m, c)]).data = p;
    for (d = 0, g = Xg(t(f)); d < v; ++d)
      f[g[d]].index = d;
    return r(f, g), f;
  }
  return u.keys = function(c) {
    return arguments.length ? (e = typeof c == "function" ? c : ft(Array.from(c)), u) : e;
  }, u.value = function(c) {
    return arguments.length ? (i = typeof c == "function" ? c : ft(+c), u) : i;
  }, u.order = function(c) {
    return arguments.length ? (t = c == null ? ag : typeof c == "function" ? c : ft(Array.from(c)), u) : t;
  }, u.offset = function(c) {
    return arguments.length ? (r = c ?? au, u) : r;
  }, u;
}
function Tz(e, t) {
  if ((i = e.length) > 0) {
    for (var r, i, u = 0, c = e[0].length, f; u < c; ++u) {
      for (f = r = 0; r < i; ++r) f += e[r][u][1] || 0;
      if (f) for (r = 0; r < i; ++r) e[r][u][1] /= f;
    }
    au(e, t);
  }
}
function Cz(e, t) {
  if ((u = e.length) > 0) {
    for (var r = 0, i = e[t[0]], u, c = i.length; r < c; ++r) {
      for (var f = 0, d = 0; f < u; ++f) d += e[f][r][1] || 0;
      i[r][1] += i[r][0] = -d / 2;
    }
    au(e, t);
  }
}
function Mz(e, t) {
  if (!(!((f = e.length) > 0) || !((c = (u = e[t[0]]).length) > 0))) {
    for (var r = 0, i = 1, u, c, f; i < c; ++i) {
      for (var d = 0, v = 0, m = 0; d < f; ++d) {
        for (var g = e[t[d]], p = g[i][1] || 0, y = g[i - 1][1] || 0, _ = (p - y) / 2, S = 0; S < d; ++S) {
          var x = e[t[S]], E = x[i][1] || 0, A = x[i - 1][1] || 0;
          _ += E - A;
        }
        v += p, m += _ * p;
      }
      u[i - 1][1] += u[i - 1][0] = r, v && (r -= m / v);
    }
    u[i - 1][1] += u[i - 1][0] = r, au(e, t);
  }
}
function ig(e) {
  return e === "__proto__";
}
const Nz = Object.prototype.hasOwnProperty;
function TA(e, t) {
  return Nz.call(e, t);
}
const Dz = /\.|(\[(?:[^[\]]*|(["'])(?:(?!\2)[^\\]|\\.)*?\2)\])/;
function jz(e) {
  switch (typeof e) {
    case "number":
    case "symbol":
      return !1;
    case "string":
      return e === "" || e.startsWith(".") || e.endsWith(".") ? !1 : Dz.test(e);
    default:
      return !1;
  }
}
function CA(e) {
  var t;
  return typeof e == "string" || typeof e == "symbol" ? e : Object.is(e == null || (t = e.valueOf) === null || t === void 0 ? void 0 : t.call(e), -0) ? "-0" : String(e);
}
function ey(e) {
  return typeof e == "symbol" || e instanceof Symbol;
}
function MA(e) {
  if (typeof e == "string") return e;
  if (Array.isArray(e)) {
    let r = "";
    for (let i = 0; i < e.length; i++)
      i > 0 && (r += ","), r += MA(e[i]);
    return r;
  }
  if (ey(e)) return e.toString();
  const t = e + "";
  return t === "0" && Object.is(Number(e), -0) ? "-0" : t;
}
function zz(e) {
  return e == null ? "" : MA(e);
}
function NA(e) {
  if (Array.isArray(e)) return e.map(CA);
  if (typeof e == "symbol") return [e];
  e = zz(e);
  const t = [], r = e.length;
  if (r === 0) return t;
  let i = 0, u = "", c = "", f = !1, d = !1;
  const v = /^-?\d+(?:\.\d+)?$/;
  for (e.charCodeAt(0) === 46 && t.push(""); i < r; ) {
    const m = e[i];
    if (c)
      m === "\\" && i + 1 < r ? (i++, u += e[i]) : m === c ? c = "" : u += m;
    else if (f)
      if (m === '"' || m === "'")
        c = m, d = !0;
      else if (m === "]") {
        if (f = !1, !d && u.includes(".") && !v.test(u)) {
          const g = u.split(".");
          for (let p = 0; p < g.length; p++) g[p] !== "" && t.push(g[p]);
        } else t.push(u);
        u = "";
      } else u += m;
    else if (m === "[")
      f = !0, d = !1, u && (t.push(u), u = "");
    else if (m === ".") {
      u && (t.push(u), u = "");
      const g = e[i + 1];
      (g === void 0 || g === ".") && t.push("");
    } else u += m;
    i++;
  }
  return u && t.push(u), t;
}
function jo(e, t, r) {
  if (e == null) return r;
  switch (typeof t) {
    case "string": {
      if (ig(t)) return r;
      const i = e[t];
      return i === void 0 ? jz(t) && !TA(e, t) ? jo(e, NA(t), r) : r : i;
    }
    case "number":
    case "symbol": {
      typeof t == "number" && (t = CA(t));
      const i = e[t];
      return i === void 0 ? r : i;
    }
    default: {
      if (Array.isArray(t)) return Rz(e, t, r);
      if (Object.is(t?.valueOf(), -0) ? t = "-0" : t = String(t), ig(t)) return r;
      const i = e[t];
      return i === void 0 ? r : i;
    }
  }
}
function Rz(e, t, r) {
  if (t.length === 0) return r;
  let i = e;
  for (let u = 0; u < t.length; u++) {
    if (i == null || ig(t[u])) return r;
    i = i[t[u]];
  }
  return i === void 0 ? r : i;
}
var Pz = 4;
function qi(e) {
  var t = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : Pz, r = 10 ** t, i = Math.round(e * r) / r;
  return Object.is(i, -0) ? 0 : i;
}
function Ct(e) {
  for (var t = arguments.length, r = new Array(t > 1 ? t - 1 : 0), i = 1; i < t; i++)
    r[i - 1] = arguments[i];
  return e.reduce((u, c, f) => {
    var d = r[f - 1];
    return typeof d == "string" ? u + d + c : d !== void 0 ? u + qi(d) + c : u + c;
  }, "");
}
var Bn = (e) => e === 0 ? 0 : e > 0 ? 1 : -1, Ya = (e) => typeof e == "number" && e != +e, iu = (e) => typeof e == "string" && e.indexOf("%") === e.length - 1, Ve = (e) => (typeof e == "number" || e instanceof Number) && !Ya(e), vs = (e) => Ve(e) || typeof e == "string", Uz = 0, ms = (e) => {
  var t = ++Uz;
  return "".concat(e || "").concat(t);
}, ar = function(t, r) {
  var i = arguments.length > 2 && arguments[2] !== void 0 ? arguments[2] : 0, u = arguments.length > 3 && arguments[3] !== void 0 ? arguments[3] : !1;
  if (!Ve(t) && typeof t != "string")
    return i;
  var c;
  if (iu(t)) {
    if (r == null)
      return i;
    var f = t.indexOf("%");
    c = r * parseFloat(t.slice(0, f)) / 100;
  } else
    c = +t;
  return Ya(c) && (c = i), u && r != null && c > r && (c = r), c;
}, DA = (e) => {
  if (!Array.isArray(e))
    return !1;
  for (var t = e.length, r = {}, i = 0; i < t; i++)
    if (!r[String(e[i])])
      r[String(e[i])] = !0;
    else
      return !0;
  return !1;
};
function Yr(e, t, r) {
  return Ve(e) && Ve(t) ? qi(e + r * (t - e)) : t;
}
function Iz(e, t, r) {
  if (!(!e || !e.length))
    return e.find((i) => i && (typeof t == "function" ? t(i) : jo(i, t)) === r);
}
var ir = (e) => e === null || typeof e > "u", Ns = (e) => ir(e) ? e : "".concat(e.charAt(0).toUpperCase()).concat(e.slice(1));
function va(e) {
  return e != null;
}
function Ds() {
}
var Lz = ["type", "size", "sizeType"];
function lg() {
  return lg = Object.assign ? Object.assign.bind() : function(e) {
    for (var t = 1; t < arguments.length; t++) {
      var r = arguments[t];
      for (var i in r) ({}).hasOwnProperty.call(r, i) && (e[i] = r[i]);
    }
    return e;
  }, lg.apply(null, arguments);
}
function tS(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var i = Object.getOwnPropertySymbols(e);
    t && (i = i.filter(function(u) {
      return Object.getOwnPropertyDescriptor(e, u).enumerable;
    })), r.push.apply(r, i);
  }
  return r;
}
function nS(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? tS(Object(r), !0).forEach(function(i) {
      kz(e, i, r[i]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : tS(Object(r)).forEach(function(i) {
      Object.defineProperty(e, i, Object.getOwnPropertyDescriptor(r, i));
    });
  }
  return e;
}
function kz(e, t, r) {
  return (t = Hz(t)) in e ? Object.defineProperty(e, t, { value: r, enumerable: !0, configurable: !0, writable: !0 }) : e[t] = r, e;
}
function Hz(e) {
  var t = Bz(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function Bz(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var i = r.call(e, t);
    if (typeof i != "object") return i;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
function $z(e, t) {
  if (e == null) return {};
  var r, i, u = qz(e, t);
  if (Object.getOwnPropertySymbols) {
    var c = Object.getOwnPropertySymbols(e);
    for (i = 0; i < c.length; i++) r = c[i], t.indexOf(r) === -1 && {}.propertyIsEnumerable.call(e, r) && (u[r] = e[r]);
  }
  return u;
}
function qz(e, t) {
  if (e == null) return {};
  var r = {};
  for (var i in e) if ({}.hasOwnProperty.call(e, i)) {
    if (t.indexOf(i) !== -1) continue;
    r[i] = e[i];
  }
  return r;
}
var jA = {
  symbolCircle: Zg,
  symbolCross: nz,
  symbolDiamond: az,
  symbolSquare: iz,
  symbolStar: cz,
  symbolTriangle: sz,
  symbolWye: dz
}, Gz = Math.PI / 180, Yz = (e) => {
  var t = "symbol".concat(Ns(e));
  return jA[t] || Zg;
}, Vz = (e, t, r) => {
  if (t === "area")
    return e;
  switch (r) {
    case "cross":
      return 5 * e * e / 9;
    case "diamond":
      return 0.5 * e * e / Math.sqrt(3);
    case "square":
      return e * e;
    case "star": {
      var i = 18 * Gz;
      return 1.25 * e * e * (Math.tan(i) - Math.tan(i * 2) * Math.tan(i) ** 2);
    }
    case "triangle":
      return Math.sqrt(3) * e * e / 4;
    case "wye":
      return (21 - 10 * Math.sqrt(3)) * e * e / 8;
    default:
      return Math.PI * e * e / 4;
  }
}, Kz = (e, t) => {
  jA["symbol".concat(Ns(e))] = t;
}, zA = (e) => {
  var {
    type: t = "circle",
    size: r = 64,
    sizeType: i = "area"
  } = e, u = $z(e, Lz), c = nS(nS({}, u), {}, {
    type: t,
    size: r,
    sizeType: i
  }), f = "circle";
  typeof t == "string" && (f = t);
  var d = () => {
    var y = Yz(f), _ = hz().type(y).size(Vz(r, i, f)), S = _();
    if (S !== null)
      return S;
  }, {
    className: v,
    cx: m,
    cy: g
  } = c, p = Xr(c);
  return Ve(m) && Ve(g) && Ve(r) ? /* @__PURE__ */ w.createElement("path", lg({}, p, {
    className: Sn("recharts-symbols", v),
    transform: "translate(".concat(m, ", ").concat(g, ")"),
    d: d()
  })) : null;
};
zA.registerSymbol = Kz;
var Xz = (e, t) => {
  if (!e || typeof e == "function" || typeof e == "boolean")
    return null;
  var r = e;
  if (/* @__PURE__ */ w.isValidElement(e) && (r = e.props), typeof r != "object" && typeof r != "function")
    return null;
  var i = {};
  return Object.keys(r).forEach((u) => {
    Vg(u) && typeof r[u] == "function" && (i[u] = ((c) => r[u](r, c)));
  }), i;
}, Zz = (e, t, r) => (i) => (e(t, r, i), null), Qz = (e, t, r) => {
  if (e === null || typeof e != "object" && typeof e != "function")
    return null;
  var i = null;
  return Object.keys(e).forEach((u) => {
    var c = e[u];
    Vg(u) && typeof c == "function" && (i || (i = {}), i[u] = Zz(c, t, r));
  }), i;
};
function rS(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var i = Object.getOwnPropertySymbols(e);
    t && (i = i.filter(function(u) {
      return Object.getOwnPropertyDescriptor(e, u).enumerable;
    })), r.push.apply(r, i);
  }
  return r;
}
function Fz(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? rS(Object(r), !0).forEach(function(i) {
      Jz(e, i, r[i]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : rS(Object(r)).forEach(function(i) {
      Object.defineProperty(e, i, Object.getOwnPropertyDescriptor(r, i));
    });
  }
  return e;
}
function Jz(e, t, r) {
  return (t = Wz(t)) in e ? Object.defineProperty(e, t, { value: r, enumerable: !0, configurable: !0, writable: !0 }) : e[t] = r, e;
}
function Wz(e) {
  var t = eR(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function eR(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var i = r.call(e, t);
    if (typeof i != "object") return i;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
function Fa(e, t) {
  var r = Fz({}, e), i = t, u = Object.keys(t), c = u.reduce((f, d) => (f[d] === void 0 && i[d] !== void 0 && (f[d] = i[d]), f), r);
  return c;
}
function tR(e) {
  return Number.isSafeInteger(e) && e >= 0;
}
function RA(e) {
  return e != null && typeof e != "function" && tR(e.length);
}
function nR(e, t) {
  return e === t || Number.isNaN(e) && Number.isNaN(t);
}
function rR(e) {
  return e !== null && (typeof e == "object" || typeof e == "function");
}
const aR = /^(?:0|[1-9]\d*)$/;
function iR(e, t = Number.MAX_SAFE_INTEGER) {
  switch (typeof e) {
    case "number":
      return Number.isInteger(e) && e >= 0 && e < t;
    case "symbol":
      return !1;
    case "string":
      return aR.test(e);
  }
}
var vp = { exports: {} }, mp = {}, pp = { exports: {} }, gp = {};
var aS;
function lR() {
  if (aS) return gp;
  aS = 1;
  var e = $o();
  function t(p, y) {
    return p === y && (p !== 0 || 1 / p === 1 / y) || p !== p && y !== y;
  }
  var r = typeof Object.is == "function" ? Object.is : t, i = e.useState, u = e.useEffect, c = e.useLayoutEffect, f = e.useDebugValue;
  function d(p, y) {
    var _ = y(), S = i({ inst: { value: _, getSnapshot: y } }), x = S[0].inst, E = S[1];
    return c(
      function() {
        x.value = _, x.getSnapshot = y, v(x) && E({ inst: x });
      },
      [p, _, y]
    ), u(
      function() {
        return v(x) && E({ inst: x }), p(function() {
          v(x) && E({ inst: x });
        });
      },
      [p]
    ), f(_), _;
  }
  function v(p) {
    var y = p.getSnapshot;
    p = p.value;
    try {
      var _ = y();
      return !r(p, _);
    } catch {
      return !0;
    }
  }
  function m(p, y) {
    return y();
  }
  var g = typeof window > "u" || typeof window.document > "u" || typeof window.document.createElement > "u" ? m : d;
  return gp.useSyncExternalStore = e.useSyncExternalStore !== void 0 ? e.useSyncExternalStore : g, gp;
}
var iS;
function uR() {
  return iS || (iS = 1, pp.exports = lR()), pp.exports;
}
var lS;
function oR() {
  if (lS) return mp;
  lS = 1;
  var e = $o(), t = uR();
  function r(m, g) {
    return m === g && (m !== 0 || 1 / m === 1 / g) || m !== m && g !== g;
  }
  var i = typeof Object.is == "function" ? Object.is : r, u = t.useSyncExternalStore, c = e.useRef, f = e.useEffect, d = e.useMemo, v = e.useDebugValue;
  return mp.useSyncExternalStoreWithSelector = function(m, g, p, y, _) {
    var S = c(null);
    if (S.current === null) {
      var x = { hasValue: !1, value: null };
      S.current = x;
    } else x = S.current;
    S = d(
      function() {
        function A(M) {
          if (!C) {
            if (C = !0, N = M, M = y(M), _ !== void 0 && x.hasValue) {
              var P = x.value;
              if (_(P, M))
                return R = P;
            }
            return R = M;
          }
          if (P = R, i(N, M)) return P;
          var $ = y(M);
          return _ !== void 0 && _(P, $) ? (N = M, P) : (N = M, R = $);
        }
        var C = !1, N, R, D = p === void 0 ? null : p;
        return [
          function() {
            return A(g());
          },
          D === null ? void 0 : function() {
            return A(D());
          }
        ];
      },
      [g, p, y, _]
    );
    var E = u(m, S[0], S[1]);
    return f(
      function() {
        x.hasValue = !0, x.value = E;
      },
      [E]
    ), v(E), E;
  }, mp;
}
var uS;
function cR() {
  return uS || (uS = 1, vp.exports = oR()), vp.exports;
}
var sR = cR(), ty = /* @__PURE__ */ w.createContext(null), fR = (e) => e, Vt = () => {
  var e = w.useContext(ty);
  return e ? e.store.dispatch : fR;
}, Yd = () => {
}, dR = () => Yd, hR = (e, t) => e === t;
function dt(e) {
  var t = w.useContext(ty), r = w.useMemo(() => t ? (i) => {
    if (i != null)
      return e(i);
  } : Yd, [t, e]);
  return sR.useSyncExternalStoreWithSelector(t ? t.subscription.addNestedSub : dR, t ? t.store.getState : Yd, t ? t.store.getState : Yd, r, hR);
}
function vR(e, t = `expected a function, instead received ${typeof e}`) {
  if (typeof e != "function")
    throw new TypeError(t);
}
function mR(e, t = `expected an object, instead received ${typeof e}`) {
  if (typeof e != "object")
    throw new TypeError(t);
}
function pR(e, t = "expected all items to be functions, instead received the following types: ") {
  if (!e.every((r) => typeof r == "function")) {
    const r = e.map(
      (i) => typeof i == "function" ? `function ${i.name || "unnamed"}()` : typeof i
    ).join(", ");
    throw new TypeError(`${t}[${r}]`);
  }
}
var oS = (e) => Array.isArray(e) ? e : [e];
function gR(e) {
  const t = Array.isArray(e[0]) ? e[0] : e;
  return pR(
    t,
    "createSelector expects all input-selectors to be functions, but received the following types: "
  ), t;
}
function yR(e, t) {
  const r = [], { length: i } = e;
  for (let u = 0; u < i; u++)
    r.push(e[u].apply(null, t));
  return r;
}
var bR = class {
  constructor(e) {
    this.value = e;
  }
  deref() {
    return this.value;
  }
}, _R = typeof WeakRef < "u" ? WeakRef : bR, xR = 0, cS = 1;
function Ad() {
  return {
    s: xR,
    v: void 0,
    o: null,
    p: null
  };
}
function PA(e, t = {}) {
  let r = Ad();
  const { resultEqualityCheck: i } = t;
  let u, c = 0;
  function f() {
    let d = r;
    const { length: v } = arguments;
    for (let p = 0, y = v; p < y; p++) {
      const _ = arguments[p];
      if (typeof _ == "function" || typeof _ == "object" && _ !== null) {
        let S = d.o;
        S === null && (d.o = S = /* @__PURE__ */ new WeakMap());
        const x = S.get(_);
        x === void 0 ? (d = Ad(), S.set(_, d)) : d = x;
      } else {
        let S = d.p;
        S === null && (d.p = S = /* @__PURE__ */ new Map());
        const x = S.get(_);
        x === void 0 ? (d = Ad(), S.set(_, d)) : d = x;
      }
    }
    const m = d;
    let g;
    if (d.s === cS)
      g = d.v;
    else if (g = e.apply(null, arguments), c++, i) {
      const p = u?.deref?.() ?? u;
      p != null && i(p, g) && (g = p, c !== 0 && c--), u = typeof g == "object" && g !== null || typeof g == "function" ? new _R(g) : g;
    }
    return m.s = cS, m.v = g, g;
  }
  return f.clearCache = () => {
    r = Ad(), f.resetResultsCount();
  }, f.resultsCount = () => c, f.resetResultsCount = () => {
    c = 0;
  }, f;
}
function SR(e, ...t) {
  const r = typeof e == "function" ? {
    memoize: e,
    memoizeOptions: t
  } : e, i = (...u) => {
    let c = 0, f = 0, d, v = {}, m = u.pop();
    typeof m == "object" && (v = m, m = u.pop()), vR(
      m,
      `createSelector expects an output function after the inputs, but received: [${typeof m}]`
    );
    const g = {
      ...r,
      ...v
    }, {
      memoize: p,
      memoizeOptions: y = [],
      argsMemoize: _ = PA,
      argsMemoizeOptions: S = []
    } = g, x = oS(y), E = oS(S), A = gR(u), C = p(function() {
      return c++, m.apply(
        null,
        arguments
      );
    }, ...x), N = _(function() {
      f++;
      const D = yR(
        A,
        arguments
      );
      return d = C.apply(null, D), d;
    }, ...E);
    return Object.assign(N, {
      resultFunc: m,
      memoizedResultFunc: C,
      dependencies: A,
      dependencyRecomputations: () => f,
      resetDependencyRecomputations: () => {
        f = 0;
      },
      lastResult: () => d,
      recomputations: () => c,
      resetRecomputations: () => {
        c = 0;
      },
      memoize: p,
      argsMemoize: _
    });
  };
  return Object.assign(i, {
    withTypes: () => i
  }), i;
}
var q = /* @__PURE__ */ SR(PA), wR = Object.assign(
  (e, t = q) => {
    mR(
      e,
      `createStructuredSelector expects first argument to be an object where each property is a selector, instead received a ${typeof e}`
    );
    const r = Object.keys(e), i = r.map(
      (c) => e[c]
    );
    return t(
      i,
      (...c) => c.reduce((f, d, v) => (f[r[v]] = d, f), {})
    );
  },
  { withTypes: () => wR }
);
function OR(e, t = 1) {
  const r = [], i = Math.floor(t), u = (c, f) => {
    for (let d = 0; d < c.length; d++) {
      const v = c[d];
      Array.isArray(v) && f < i ? u(v, f + 1) : r.push(v);
    }
  };
  return u(e, 0), r;
}
function ug(e, t, r) {
  return rR(r) && (typeof t == "number" && RA(r) && iR(t) && t < r.length || typeof t == "string" && t in r) ? nR(r[t], e) : !1;
}
function ER(e) {
  const t = Object.keys(e), r = new Array(t.length);
  for (let i = 0; i < t.length; i++) r[i] = e[t[i]];
  return r;
}
function sS(e) {
  return typeof e == "symbol" ? 1 : e === null ? 2 : e === void 0 ? 3 : e !== e ? 4 : 0;
}
const AR = (e, t, r) => {
  if (e !== t) {
    const i = sS(e), u = sS(t);
    if (i === u && i === 0) {
      if (e < t) return r === "desc" ? 1 : -1;
      if (e > t) return r === "desc" ? -1 : 1;
    }
    return r === "desc" ? u - i : i - u;
  }
  return 0;
}, TR = /\.|\[(?:[^[\]]*|(["'])(?:(?!\1)[^\\]|\\.)*?\1)\]/, CR = /^\w*$/;
function MR(e, t) {
  return Array.isArray(e) ? !1 : typeof e == "number" || typeof e == "boolean" || e == null || ey(e) ? !0 : typeof e == "string" && (CR.test(e) || !TR.test(e)) || t != null;
}
function NR(e, t, r, i) {
  if (e == null) return [];
  r = r, Array.isArray(e) || (e = RA(e) ? Array.from(e) : ER(e)), Array.isArray(t) || (t = t == null ? [null] : [t]), t.length === 0 && (t = [null]), Array.isArray(r) || (r = r == null ? [] : [r]), r = r.map((d) => String(d));
  const u = (d, v) => {
    let m = d, g = 0;
    for (; g < v.length && m != null; ++g) m = m[v[g]];
    return g > 0 && g === v.length ? m : void 0;
  }, c = (d, v) => {
    if (d == null) return v;
    if (v != null)
      return typeof d == "object" && "key" in d ? TA(v, d.key) ? v[d.key] : u(v, d.path) : typeof d == "function" ? d(v) : Array.isArray(d) ? u(v, d) : v[d];
  }, f = t.map((d) => (Array.isArray(d) && d.length === 1 && (d = d[0]), d == null || typeof d == "function" || Array.isArray(d) || MR(d) ? d : {
    key: d,
    path: NA(d)
  }));
  return e.map((d) => ({
    original: d,
    criteria: f.map((v) => c(v, d))
  })).slice().sort((d, v) => {
    for (let m = 0; m < f.length; m++) {
      const g = AR(d.criteria[m], v.criteria[m], r[m]);
      if (g !== 0) return g;
    }
    return 0;
  }).map((d) => d.original);
}
function UA(e, ...t) {
  const r = t.length;
  return r > 1 && ug(e, t[0], t[1]) ? t = [] : r > 2 && ug(t[0], t[1], t[2]) && (t = [t[0]]), NR(e, OR(t), ["asc"]);
}
var IA = (e) => e.legend.settings, DR = (e) => e.legend.size, jR = (e) => e.legend.payload;
q([jR, IA], (e, t) => {
  var {
    itemSorter: r
  } = t, i = e.flat(1);
  return r ? UA(i, r) : i;
});
function mn(e) {
  return `Minified Redux error #${e}; visit https://redux.js.org/Errors?code=${e} for the full message or use the non-minified dev environment for full errors. `;
}
var zR = typeof Symbol == "function" && Symbol.observable || "@@observable", fS = zR, yp = () => Math.random().toString(36).substring(7).split("").join("."), RR = {
  INIT: `@@redux/INIT${/* @__PURE__ */ yp()}`,
  REPLACE: `@@redux/REPLACE${/* @__PURE__ */ yp()}`,
  PROBE_UNKNOWN_ACTION: () => `@@redux/PROBE_UNKNOWN_ACTION${yp()}`
}, ih = RR;
function ny(e) {
  if (typeof e != "object" || e === null)
    return !1;
  let t = e;
  for (; Object.getPrototypeOf(t) !== null; )
    t = Object.getPrototypeOf(t);
  return Object.getPrototypeOf(e) === t || Object.getPrototypeOf(e) === null;
}
function LA(e, t, r) {
  if (typeof e != "function")
    throw new Error(mn(2));
  if (typeof t == "function" && typeof r == "function" || typeof r == "function" && typeof arguments[3] == "function")
    throw new Error(mn(0));
  if (typeof t == "function" && typeof r > "u" && (r = t, t = void 0), typeof r < "u") {
    if (typeof r != "function")
      throw new Error(mn(1));
    return r(LA)(e, t);
  }
  let i = e, u = t, c = /* @__PURE__ */ new Map(), f = c, d = 0, v = !1;
  function m() {
    f === c && (f = /* @__PURE__ */ new Map(), c.forEach((E, A) => {
      f.set(A, E);
    }));
  }
  function g() {
    if (v)
      throw new Error(mn(3));
    return u;
  }
  function p(E) {
    if (typeof E != "function")
      throw new Error(mn(4));
    if (v)
      throw new Error(mn(5));
    let A = !0;
    m();
    const C = d++;
    return f.set(C, E), function() {
      if (A) {
        if (v)
          throw new Error(mn(6));
        A = !1, m(), f.delete(C), c = null;
      }
    };
  }
  function y(E) {
    if (!ny(E))
      throw new Error(mn(7));
    if (typeof E.type > "u")
      throw new Error(mn(8));
    if (typeof E.type != "string")
      throw new Error(mn(17));
    if (v)
      throw new Error(mn(9));
    try {
      v = !0, u = i(u, E);
    } finally {
      v = !1;
    }
    return (c = f).forEach((C) => {
      C();
    }), E;
  }
  function _(E) {
    if (typeof E != "function")
      throw new Error(mn(10));
    i = E, y({
      type: ih.REPLACE
    });
  }
  function S() {
    const E = p;
    return {
      /**
       * The minimal observable subscription method.
       * @param observer Any object that can be used as an observer.
       * The observer object should have a `next` method.
       * @returns An object with an `unsubscribe` method that can
       * be used to unsubscribe the observable from the store, and prevent further
       * emission of values from the observable.
       */
      subscribe(A) {
        if (typeof A != "object" || A === null)
          throw new Error(mn(11));
        function C() {
          const R = A;
          R.next && R.next(g());
        }
        return C(), {
          unsubscribe: E(C)
        };
      },
      [fS]() {
        return this;
      }
    };
  }
  return y({
    type: ih.INIT
  }), {
    dispatch: y,
    subscribe: p,
    getState: g,
    replaceReducer: _,
    [fS]: S
  };
}
function PR(e) {
  Object.keys(e).forEach((t) => {
    const r = e[t];
    if (typeof r(void 0, {
      type: ih.INIT
    }) > "u")
      throw new Error(mn(12));
    if (typeof r(void 0, {
      type: ih.PROBE_UNKNOWN_ACTION()
    }) > "u")
      throw new Error(mn(13));
  });
}
function kA(e) {
  const t = Object.keys(e), r = {};
  for (let c = 0; c < t.length; c++) {
    const f = t[c];
    typeof e[f] == "function" && (r[f] = e[f]);
  }
  const i = Object.keys(r);
  let u;
  try {
    PR(r);
  } catch (c) {
    u = c;
  }
  return function(f = {}, d) {
    if (u)
      throw u;
    let v = !1;
    const m = {};
    for (let g = 0; g < i.length; g++) {
      const p = i[g], y = r[p], _ = f[p], S = y(_, d);
      if (typeof S > "u")
        throw d && d.type, new Error(mn(14));
      m[p] = S, v = v || S !== _;
    }
    return v = v || i.length !== Object.keys(f).length, v ? m : f;
  };
}
function lh(...e) {
  return e.length === 0 ? (t) => t : e.length === 1 ? e[0] : e.reduce((t, r) => (...i) => t(r(...i)));
}
function UR(...e) {
  return (t) => (r, i) => {
    const u = t(r, i);
    let c = () => {
      throw new Error(mn(15));
    };
    const f = {
      getState: u.getState,
      dispatch: (v, ...m) => c(v, ...m)
    }, d = e.map((v) => v(f));
    return c = lh(...d)(u.dispatch), {
      ...u,
      dispatch: c
    };
  };
}
function HA(e) {
  return ny(e) && "type" in e && typeof e.type == "string";
}
var BA = /* @__PURE__ */ Symbol.for("immer-nothing"), dS = /* @__PURE__ */ Symbol.for("immer-draftable"), zn = /* @__PURE__ */ Symbol.for("immer-state");
function nr(e, ...t) {
  throw new Error(
    `[Immer] minified error nr: ${e}. Full error at: https://bit.ly/3cXEKWf`
  );
}
var Dn = Object, lu = Dn.getPrototypeOf, uh = "constructor", zo = "prototype", og = "configurable", oh = "enumerable", Vd = "writable", ps = "value", Va = (e) => !!e && !!e[zn];
function Mr(e) {
  return !e || typeof e != "object" && typeof e != "function" ? !1 : $A(e) || e0(e) || !!e[dS] || !!e[uh]?.[dS] || t0(e) || js(e);
}
var IR = Dn[zo][uh].toString(), hS = /* @__PURE__ */ new WeakMap();
function $A(e) {
  if (!e || !ry(e))
    return !1;
  const t = lu(e);
  if (t === null || t === Dn[zo])
    return !0;
  const r = Dn.hasOwnProperty.call(t, uh) && t[uh];
  if (r === Object)
    return !0;
  if (!wo(r))
    return !1;
  let i = hS.get(r);
  return i === void 0 && (i = Function.toString.call(r), hS.set(r, i)), i === IR;
}
function Wh(e, t, r = !0) {
  const i = qo(e);
  if (i === 0) {
    const u = r ? Reflect.ownKeys(e) : Dn.keys(e);
    for (let c = 0; c < u.length; c++) {
      const f = u[c];
      t(f, e[f], e);
    }
  } else if (i === 1)
    for (let u = 0; u < e.length; u++)
      t(u, e[u], e);
  else
    e.forEach((u, c) => t(c, u, e));
}
function qo(e) {
  const t = e[zn];
  return t ? t.type_ : e0(e) ? 1 : t0(e) ? 2 : js(e) ? 3 : 0;
}
var vS = (e, t, r = qo(e)) => r === 2 ? e.has(t) : Dn[zo].hasOwnProperty.call(e, t), gs = (e, t, r = qo(e)) => (
  // @ts-ignore
  r === 2 ? e.get(t) : e[t]
), ch = (e, t, r, i = qo(e)) => {
  i === 2 ? e.set(t, r) : i === 3 ? e.add(r) : e[t] = r;
};
function LR(e, t) {
  return e === t ? e !== 0 || 1 / e === 1 / t : e !== e && t !== t;
}
var e0 = Array.isArray, t0 = (e) => e instanceof Map, js = (e) => e instanceof Set, ry = (e) => typeof e == "object", wo = (e) => typeof e == "function", bp = (e) => typeof e == "boolean";
function kR(e) {
  const t = +e;
  return Number.isInteger(t) && String(t) === e;
}
var Gr = (e) => e.copy_ || e.base_, ay = (e) => e.modified_ ? e.copy_ : e.base_, HR = Array[zo][Symbol.iterator];
function cg(e, t) {
  if (t0(e))
    return new Map(e);
  if (js(e))
    return new Set(e);
  if (e0(e))
    return Dn.isFrozen(e) && Dn.getPrototypeOf(e) === Array[zo] && e[Symbol.iterator] === HR && (t !== !0 || !e.includes(void 0)) ? [...e] : Array[zo].slice.call(e);
  const r = $A(e);
  if (t === !0 || t === "class_only" && !r) {
    const i = Dn.getOwnPropertyDescriptors(e);
    delete i[zn];
    let u = Reflect.ownKeys(i);
    for (let c = 0; c < u.length; c++) {
      const f = u[c], d = i[f];
      d[Vd] === !1 && (d[Vd] = !0, d[og] = !0), (d.get || d.set) && (i[f] = {
        [og]: !0,
        [Vd]: !0,
        // could live with !!desc.set as well here...
        [oh]: d[oh],
        [ps]: e[f]
      });
    }
    return Dn.create(lu(e), i);
  } else {
    const i = lu(e);
    if (i !== null && r)
      return { ...e };
    const u = Dn.create(i);
    return Dn.assign(u, e);
  }
}
function Ql(e, t = !1) {
  return Ro(e) || Va(e) || !Mr(e) || (qo(e) > 1 && Dn.defineProperties(e, {
    set: Td,
    add: Td,
    clear: Td,
    delete: Td
  }), Dn.freeze(e), t && Wh(e, BR, !1)), e;
}
function BR(e, t) {
  t !== null && (typeof t == "object" || typeof t == "function") && Ql(t, !0);
}
function $R() {
  nr(2);
}
var Td = {
  [ps]: $R
};
function Ro(e) {
  return e === null || !ry(e) ? !0 : Dn.isFrozen(e);
}
var sh = "MapSet", sg = "Patches", mS = "ArrayMethods", qA = {};
function uu(e) {
  const t = qA[e];
  return t || nr(0, e), t;
}
var pS = (e) => !!qA[e], ys, GA = () => ys, qR = (e, t) => ({
  drafts_: [],
  parent_: e,
  immer_: t,
  // Whenever the modified draft contains a draft from another scope, we
  // need to prevent auto-freezing so the unowned draft can be finalized.
  canAutoFreeze_: !0,
  unfinalizedDrafts_: 0,
  handledSet_: void 0,
  processedForPatches_: void 0,
  mapSetPlugin_: pS(sh) ? uu(sh) : void 0,
  arrayMethodsPlugin_: pS(mS) ? uu(mS) : void 0
});
function gS(e, t) {
  t && (e.patchPlugin_ = uu(sg), e.patches_ = [], e.inversePatches_ = [], e.patchListener_ = t);
}
function fg(e) {
  dg(e), e.drafts_.forEach(GR), e.drafts_ = null;
}
function dg(e) {
  e === ys && (ys = e.parent_);
}
var yS = (e) => ys = qR(ys, e);
function GR(e) {
  e.type_ === 0 || e.type_ === 1 ? e.revoke_() : e.revoked_ = !0;
}
function bS(e, t) {
  t.unfinalizedDrafts_ = t.drafts_.length;
  const r = t.drafts_[0].draft_;
  if (e !== void 0 && e !== r) {
    r[zn].modified_ && (fg(t), nr(4)), Mr(e) && (e = _S(t, e));
    const { patchPlugin_: u } = t;
    u && u.generateReplacementPatches_(
      r[zn].base_,
      e,
      t
    );
  } else
    e = _S(t, r);
  return YR(t) && (VR(t), Ql(e, !0)), fg(t), t.patches_ && t.patchListener_(t.patches_, t.inversePatches_), e !== BA ? e : void 0;
}
function _S(e, t) {
  if (Ro(t))
    return t;
  const r = t[zn];
  if (!r)
    return fh(t, e);
  if (!n0(r, e))
    return t;
  if (!r.modified_)
    return r.base_;
  if (!r.finalized_) {
    const { callbacks_: i } = r;
    if (i)
      for (; i.length > 0; )
        i.pop()(e);
    KA(r, e);
  }
  return r.copy_;
}
var YR = (e) => !e.parent_ && e.immer_.autoFreeze_ && e.canAutoFreeze_;
function VR(e) {
  const t = e.drafts_;
  for (let r = t.length - 1; r >= 0; r--) {
    const i = t[r], { copy_: u } = i;
    if (!i.modified_ || !u || Ro(u))
      continue;
    if (!Ro(i.base_) || i.type_ === 3) {
      Ql(u, !0);
      continue;
    }
    const { assigned_: c } = i;
    if (i.type_ === 1 && i.allIndicesReassigned_) {
      if (KR(c)) {
        Ql(u, !0);
        continue;
      }
    } else c && c.forEach((f, d) => {
      f && XR(i, u, d) && Ql(gs(u, d, i.type_), !0);
    });
    Ql(u);
  }
}
function KR(e) {
  for (const [t, r] of e)
    if (r && t !== "length")
      return !0;
  return !1;
}
function XR(e, t, r) {
  switch (e.type_) {
    case 2:
      return !0;
    case 1:
      return ZR(r);
    default:
      return typeof r == "string" && Object.prototype.propertyIsEnumerable.call(t, r);
  }
}
function ZR(e) {
  const t = +e;
  return t >>> 0 === t && "" + t == "" + e;
}
function YA(e) {
  e.finalized_ = !0, e.scope_.unfinalizedDrafts_--;
}
var n0 = (e, t) => e.scope_ === t, QR = [];
function VA(e, t, r, i) {
  const u = Gr(e), c = e.type_;
  if (i !== void 0 && gs(u, i, c) === t) {
    ch(u, i, r, c);
    return;
  }
  if (!e.draftLocations_) {
    const d = e.draftLocations_ = /* @__PURE__ */ new Map();
    Wh(u, (v, m) => {
      if (Va(m)) {
        const g = d.get(m) || [];
        g.push(v), d.set(m, g);
      }
    });
  }
  const f = e.draftLocations_.get(t) ?? QR;
  for (const d of f)
    ch(u, d, r, c);
}
function FR(e, t, r) {
  e.callbacks_.push(function(u) {
    const c = t;
    if (!c || !n0(c, u))
      return;
    u.mapSetPlugin_?.fixSetContents(c);
    const f = ay(c);
    VA(e, c.draft_ ?? c, f, r), KA(c, u);
  });
}
function KA(e, t) {
  if (e.modified_ && !e.finalized_ && (e.type_ === 3 || e.type_ === 1 && e.allIndicesReassigned_ || (e.assigned_?.size ?? 0) > 0)) {
    const { patchPlugin_: i } = t;
    if (i) {
      const u = i.getPath(e);
      u && i.generatePatches_(e, u, t);
    }
    YA(e);
  }
}
function JR(e, t, r) {
  const { scope_: i } = e;
  if (Va(r)) {
    const u = r[zn];
    n0(u, i) && u.callbacks_.push(function() {
      Kd(e);
      const f = ay(u);
      VA(e, r, f, t);
    });
  } else Mr(r) && e.callbacks_.push(function() {
    const c = Gr(e);
    e.type_ === 3 ? c.has(r) && fh(r, i) : gs(c, t, e.type_) === r && i.drafts_.length > 1 && (e.assigned_.get(t) ?? !1) === !0 && e.copy_ && fh(gs(e.copy_, t, e.type_), i);
  });
}
function fh(e, t) {
  if (!t.immer_.autoFreeze_ && t.unfinalizedDrafts_ < 1)
    return e;
  const r = t.handledSet_ ?? (t.handledSet_ = /* @__PURE__ */ new Set());
  if (Va(e) || r.has(e) || !Mr(e) || Ro(e))
    return e;
  r.add(e);
  const i = qo(e), u = i === 3 ? new Set(e) : e;
  return i === 3 && e.clear(), Wh(
    u,
    (c, f) => {
      if (f === null || typeof f != "object" && typeof f != "function")
        i === 3 && e.add(f);
      else if (Va(f)) {
        const d = f[zn];
        if (n0(d, t)) {
          const v = ay(d);
          ch(e, c, v, i), YA(d);
        } else i === 3 && e.add(f);
      } else
        Mr(f) && fh(f, t), i === 3 && e.add(f);
    },
    t.immer_.shouldUseStrictIteration()
  ), e;
}
function WR(e, t) {
  const r = e0(e), i = {
    type_: r ? 1 : 0,
    // Track which produce call this is associated with.
    scope_: t ? t.scope_ : GA(),
    // True for both shallow and deep changes.
    modified_: !1,
    // Used during finalization.
    finalized_: !1,
    // Track which properties have been assigned (true) or deleted (false).
    // actually instantiated in `prepareCopy()`
    assigned_: void 0,
    // The parent draft state.
    parent_: t,
    // The base state.
    base_: e,
    // The base proxy.
    draft_: null,
    // set below
    // The base copy with any updated values.
    copy_: null,
    // Called by the `produce` function.
    revoke_: null,
    isManual_: !1,
    // `callbacks` actually gets assigned in `createProxy`
    callbacks_: void 0
  };
  let u = i, c = dh;
  r && (u = [i], c = hh);
  const { revoke: f, proxy: d } = Proxy.revocable(u, c);
  return i.draft_ = d, i.revoke_ = f, [d, i];
}
var xS = Object.prototype.hasOwnProperty, dh = {
  get(e, t) {
    if (t === zn)
      return e;
    let r = e.scope_.arrayMethodsPlugin_;
    const i = e.type_ === 1 && typeof t == "string";
    if (i && r?.isArrayOperationMethod(t))
      return r.createMethodInterceptor(e, t);
    const u = Gr(e);
    if (!xS.call(u, t))
      return t5(e, u, t);
    const c = u[t];
    if (e.finalized_ || c === null || typeof c != "object" && typeof c != "function" || !Mr(c) || i && e.operationMethod && r?.isMutatingArrayMethod(
      e.operationMethod
    ) && kR(t))
      return c;
    if (c === _p(e.base_, t) || e5(e, t, c)) {
      Kd(e);
      const f = e.type_ === 1 ? +t : t, d = vg(e.scope_, c, e, f);
      return e.copy_[f] = d;
    }
    return c;
  },
  has(e, t) {
    return t in Gr(e);
  },
  ownKeys(e) {
    return Reflect.ownKeys(Gr(e));
  },
  set(e, t, r) {
    const i = Gr(e), u = xS.call(i, t) ? void 0 : XA(i, t);
    if (u?.set)
      return u.set.call(e.draft_, r), !0;
    if (!e.modified_) {
      const c = _p(Gr(e), t), f = c?.[zn];
      if (f && f.base_ === r)
        return e.copy_[t] = r, e.assigned_.delete(t), !0;
      if (LR(r, c) && (r !== void 0 || vS(e.base_, t, e.type_)))
        return !0;
      Kd(e), hg(e);
    }
    return e.copy_[t] === r && // special case: handle new props with value 'undefined'
    (r !== void 0 || vS(e.copy_, t, e.type_)) || // special case: NaN
    Number.isNaN(r) && Number.isNaN(e.copy_[t]) || (e.copy_[t] = r, e.assigned_.set(t, !0), JR(e, t, r)), !0;
  },
  deleteProperty(e, t) {
    return Kd(e), _p(e.base_, t) !== void 0 || t in e.base_ ? (e.assigned_.set(t, !1), hg(e)) : e.assigned_.delete(t), e.copy_ && delete e.copy_[t], !0;
  },
  // Note: We never coerce `desc.value` into an Immer draft, because we can't make
  // the same guarantee in ES5 mode.
  getOwnPropertyDescriptor(e, t) {
    const r = Gr(e), i = Reflect.getOwnPropertyDescriptor(r, t);
    return i && {
      [Vd]: !0,
      [og]: e.type_ !== 1 || t !== "length",
      [oh]: i[oh],
      [ps]: r[t]
    };
  },
  defineProperty() {
    nr(11);
  },
  getPrototypeOf(e) {
    return lu(e.base_);
  },
  setPrototypeOf() {
    nr(12);
  }
}, hh = {
  get(e, t, r) {
    return dh.get(e[0], t, r);
  },
  has(e, t) {
    return t in Gr(e[0]);
  },
  ownKeys(e) {
    return Reflect.ownKeys(Gr(e[0]));
  },
  getOwnPropertyDescriptor(e, t) {
    return dh.getOwnPropertyDescriptor(e[0], t);
  },
  defineProperty() {
    nr(11);
  },
  getPrototypeOf(e) {
    return lu(e[0].base_);
  },
  setPrototypeOf() {
    nr(12);
  }
};
hh.deleteProperty = function(e, t) {
  return hh.set.call(this, e, t, void 0);
};
hh.set = function(e, t, r) {
  return dh.set.call(this, e[0], t, r, e[0]);
};
function _p(e, t) {
  const r = e[zn];
  return (r ? Gr(r) : e)[t];
}
function e5(e, t, r) {
  if (e.type_ !== 1 || !e.allIndicesReassigned_ || !Mr(r) || r[zn])
    return !1;
  const i = e;
  return (i.baseRefs_ ?? (i.baseRefs_ = new Set(i.base_))).has(r);
}
function t5(e, t, r) {
  const i = XA(t, r);
  return i ? ps in i ? i[ps] : (
    // This is a very special case, if the prop is a getter defined by the
    // prototype, we should invoke it with the draft as context!
    i.get?.call(e.draft_)
  ) : void 0;
}
function XA(e, t) {
  if (!(t in e))
    return;
  let r = lu(e);
  for (; r; ) {
    const i = Object.getOwnPropertyDescriptor(r, t);
    if (i)
      return i;
    r = lu(r);
  }
}
function hg(e) {
  e.modified_ || (e.modified_ = !0, e.parent_ && hg(e.parent_));
}
function Kd(e) {
  e.copy_ || (e.assigned_ = /* @__PURE__ */ new Map(), e.copy_ = cg(
    e.base_,
    e.scope_.immer_.useStrictShallowCopy_
  ));
}
var n5 = class {
  constructor(t) {
    this.autoFreeze_ = !0, this.useStrictShallowCopy_ = !1, this.useStrictIteration_ = !1, this.produce = (i, u, c) => {
      if (wo(i) && !wo(u)) {
        const d = u;
        u = i;
        const v = this;
        return function(g = d, ...p) {
          return v.produce(g, (y) => u.call(this, y, ...p));
        };
      }
      wo(u) || nr(6), c !== void 0 && !wo(c) && nr(7);
      let f;
      if (Mr(i)) {
        const d = yS(this), v = vg(d, i, void 0);
        let m = !0;
        try {
          f = u(v), m = !1;
        } finally {
          m ? fg(d) : dg(d);
        }
        return gS(d, c), bS(f, d);
      } else if (!i || !ry(i)) {
        if (f = u(i), f === void 0 && (f = i), f === BA && (f = void 0), this.autoFreeze_ && Ql(f, !0), c) {
          const d = [], v = [];
          uu(sg).generateReplacementPatches_(i, f, {
            patches_: d,
            inversePatches_: v
          }), c(d, v);
        }
        return f;
      } else
        nr(1, i);
    }, this.produceWithPatches = (i, u) => {
      if (wo(i))
        return (v, ...m) => this.produceWithPatches(v, (g) => i(g, ...m));
      let c, f;
      return [this.produce(i, u, (v, m) => {
        c = v, f = m;
      }), c, f];
    }, bp(t?.autoFreeze) && this.setAutoFreeze(t.autoFreeze);
    const r = t?.useStrictShallowCopy;
    (bp(r) || r === "class_only") && this.setUseStrictShallowCopy(r), bp(t?.useStrictIteration) && this.setUseStrictIteration(t.useStrictIteration);
  }
  createDraft(t) {
    Mr(t) || nr(8), Va(t) && (t = Tr(t));
    const r = yS(this), i = vg(r, t, void 0);
    return i[zn].isManual_ = !0, dg(r), i;
  }
  finishDraft(t, r) {
    const i = t && t[zn];
    (!i || !i.isManual_) && nr(9);
    const { scope_: u } = i;
    return gS(u, r), bS(void 0, u);
  }
  /**
   * Pass true to automatically freeze all copies created by Immer.
   *
   * By default, auto-freezing is enabled.
   */
  setAutoFreeze(t) {
    this.autoFreeze_ = t;
  }
  /**
   * Pass true to enable strict shallow copy.
   *
   * By default, immer does not copy the object descriptors such as getter, setter and non-enumrable properties.
   */
  setUseStrictShallowCopy(t) {
    this.useStrictShallowCopy_ = t;
  }
  /**
   * Pass false to use faster iteration that skips symbols and non-enumerable
   * properties.
   *
   * By default, strict iteration is disabled (only enumerable string properties).
   */
  setUseStrictIteration(t) {
    this.useStrictIteration_ = t;
  }
  shouldUseStrictIteration() {
    return this.useStrictIteration_;
  }
  applyPatches(t, r) {
    let i;
    for (i = r.length - 1; i >= 0; i--) {
      const c = r[i];
      if (c.path.length === 0 && c.op === "replace") {
        t = c.value;
        break;
      }
    }
    i > -1 && (r = r.slice(i + 1));
    const u = uu(sg).applyPatches_;
    return Va(t) ? u(t, r) : this.produce(
      t,
      (c) => u(c, r)
    );
  }
};
function vg(e, t, r, i) {
  const [u, c] = t0(t) ? uu(sh).proxyMap_(t, r) : js(t) ? uu(sh).proxySet_(t, r) : WR(t, r);
  return (r?.scope_ ?? GA()).drafts_.push(c), c.callbacks_ = r?.callbacks_ ?? [], c.key_ = i, r && i !== void 0 ? FR(r, c, i) : c.callbacks_.push(function(v) {
    v.mapSetPlugin_?.fixSetContents(c);
    const { patchPlugin_: m } = v;
    c.modified_ && m && m.generatePatches_(c, [], v);
  }), u;
}
function Tr(e) {
  return Va(e) || nr(10, e), ZA(e);
}
function ZA(e) {
  if (!Mr(e) || Ro(e))
    return e;
  const t = e[zn];
  let r, i = !0;
  if (t) {
    if (!t.modified_)
      return t.base_;
    t.finalized_ = !0, r = cg(e, t.scope_.immer_.useStrictShallowCopy_), i = t.scope_.immer_.shouldUseStrictIteration();
  } else
    r = cg(e, !0);
  const u = r, c = js(r);
  c && (r = /* @__PURE__ */ new Set());
  const f = t && !c ? t.base_ : void 0;
  return Wh(
    u,
    (d, v) => {
      f !== void 0 && v === gs(f, d, t.type_) || ch(r, d, ZA(v));
    },
    i
  ), t && (t.finalized_ = !1), r;
}
var r5 = globalThis.Iterator;
r5?.from;
var a5 = new n5(), QA = a5.produce;
function FA(e) {
  return ({ dispatch: r, getState: i }) => (u) => (c) => typeof c == "function" ? c(r, i, e) : u(c);
}
var i5 = FA(), l5 = FA;
const u5 = typeof window < "u" && window.__REDUX_DEVTOOLS_EXTENSION_COMPOSE__ ? window.__REDUX_DEVTOOLS_EXTENSION_COMPOSE__ : function() {
  if (arguments.length !== 0)
    return typeof arguments[0] == "object" ? lh : lh.apply(null, arguments);
};
function lr(e, t) {
  function r(...i) {
    if (t) {
      let u = t(...i);
      if (!u) throw new Error($n(0));
      return {
        type: e,
        payload: u.payload,
        ..."meta" in u && { meta: u.meta },
        ..."error" in u && { error: u.error }
      };
    }
    return {
      type: e,
      payload: i[0]
    };
  }
  return r.toString = () => `${e}`, r.type = e, r.match = (i) => i != null && i.type === e && HA(i), r;
}
var JA = class ds extends Array {
  constructor(...t) {
    super(...t), Object.setPrototypeOf(this, ds.prototype);
  }
  static get [Symbol.species]() {
    return ds;
  }
  concat(...t) {
    return super.concat.apply(this, t);
  }
  prepend(...t) {
    return t.length === 1 && Array.isArray(t[0]) ? new ds(...t[0].concat(this)) : new ds(...t.concat(this));
  }
};
function SS(e) {
  return Mr(e) ? QA(e, () => {
  }) : e;
}
function Cd(e, t, r) {
  return e.has(t) ? e.get(t) : e.set(t, r(t)).get(t);
}
function o5(e) {
  return typeof e == "boolean";
}
const c5 = () => function(t) {
  const { thunk: r = !0, immutableCheck: i = !0, serializableCheck: u = !0, actionCreatorCheck: c = !0 } = t ?? {};
  let f = new JA();
  return r && (o5(r) ? f.push(i5) : f.push(l5(r.extraArgument))), f;
}, WA = "RTK_autoBatch", mt = () => (e) => ({
  payload: e,
  meta: { [WA]: !0 }
}), wS = (e) => (t) => {
  setTimeout(t, e);
}, s5 = (e, t, r) => (i) => {
  let u = !1, c, f;
  const d = () => {
    u || (u = !0, t?.(c), clearTimeout(f), i());
  };
  c = e(d), f = setTimeout(d, r);
}, eT = (e = { type: "raf" }) => (t) => (...r) => {
  const i = t(...r);
  let u = !0, c = !1, f = !1;
  const d = /* @__PURE__ */ new Map();
  let v;
  const m = e.type === "tick" ? queueMicrotask : e.type === "raf" ? typeof window < "u" && window.requestAnimationFrame ? s5(window.requestAnimationFrame, window.cancelAnimationFrame, 100) : wS(10) : e.type === "callback" ? e.queueNotification : wS(e.timeout), g = () => {
    f = !1, c && (c = !1, v ??= Array.from(d.values()), v.forEach((p) => p()));
  };
  return Object.assign({}, i, {
    subscribe(p) {
      const y = () => u && p(), _ = i.subscribe(y);
      return d.set(y, p), v = void 0, () => {
        _(), d.delete(y), v = void 0;
      };
    },
    dispatch(p) {
      try {
        return u = !p?.meta?.[WA], c = !u, c && (f || (f = !0, m(g))), i.dispatch(p);
      } finally {
        u = !0;
      }
    }
  });
}, f5 = (e) => function(r) {
  const { autoBatch: i = !0 } = r ?? {};
  let u = new JA(e);
  return i && u.push(eT(typeof i == "object" ? i : void 0)), u;
};
function d5(e) {
  const t = c5(), { reducer: r = void 0, middleware: i, devTools: u = !0, preloadedState: c = void 0, enhancers: f = void 0 } = e || {};
  let d;
  if (typeof r == "function") d = r;
  else if (ny(r)) d = kA(r);
  else throw new Error($n(1));
  let v;
  typeof i == "function" ? v = i(t) : v = t();
  let m = lh;
  u && (m = u5({
    trace: !1,
    ...typeof u == "object" && u
  }));
  const g = UR(...v), p = f5(g);
  let y = typeof f == "function" ? f(p) : p();
  const _ = m(...y);
  return LA(d, c, _);
}
function tT(e) {
  const t = {}, r = [];
  let i;
  const u = {
    addCase(c, f) {
      const d = typeof c == "string" ? c : c.type;
      if (!d) throw new Error($n(28));
      if (d in t) throw new Error($n(29));
      return t[d] = f, u;
    },
    addAsyncThunk(c, f) {
      return f.pending && (t[c.pending.type] = f.pending), f.rejected && (t[c.rejected.type] = f.rejected), f.fulfilled && (t[c.fulfilled.type] = f.fulfilled), f.settled && r.push({
        matcher: c.settled,
        reducer: f.settled
      }), u;
    },
    addMatcher(c, f) {
      return r.push({
        matcher: c,
        reducer: f
      }), u;
    },
    addDefaultCase(c) {
      return i = c, u;
    }
  };
  return e(u), [
    t,
    r,
    i
  ];
}
function h5(e) {
  return typeof e == "function";
}
function v5(e, t) {
  let [r, i, u] = tT(t), c;
  if (h5(e)) c = () => SS(e());
  else {
    const v = SS(e);
    c = () => v;
  }
  function f(v, m, g) {
    if (Va(v)) {
      const p = m(v, g);
      return p === void 0 ? v : p;
    } else {
      if (Mr(v))
        return QA(v, (p) => m(p, g));
      {
        const p = m(v, g);
        if (p === void 0) {
          if (v === null) return v;
          throw new Error($n(9));
        }
        return p;
      }
    }
  }
  function d(v = c(), m) {
    const g = r[m.type];
    let p;
    for (const { matcher: y, reducer: _ } of i) y(m) && _ && (p ??= []).push(_);
    if (!g && !p) return u ? f(v, u, m) : v;
    if (g && (v = f(v, g, m)), p) for (const y of p) v = f(v, y, m);
    return v;
  }
  return d.getInitialState = c, d;
}
let m5 = "ModuleSymbhasOwnPr-0123456789ABCDEFGHNRVfgctiUvz_KqYTJkLxpZXIjQW", p5 = (e = 21) => {
  let t = "", r = e;
  for (; r--; ) t += m5[Math.random() * 64 | 0];
  return t;
};
const g5 = /* @__PURE__ */ Symbol.for("rtk-slice-createasyncthunk");
function y5(e, t) {
  return `${e}/${t}`;
}
function b5({ creators: e } = {}) {
  const t = e?.asyncThunk?.[g5];
  return function(i) {
    const { name: u, reducerPath: c = u } = i;
    if (!u) throw new Error($n(11));
    const f = (typeof i.reducers == "function" ? i.reducers(x5()) : i.reducers) || {}, d = Object.keys(f), v = {
      sliceCaseReducersByName: {},
      sliceCaseReducersByType: {},
      actionCreators: {},
      sliceMatchers: []
    }, m = {
      addCase(N, R) {
        const D = typeof N == "string" ? N : N.type;
        if (!D) throw new Error($n(12));
        if (D in v.sliceCaseReducersByType) throw new Error($n(13));
        return v.sliceCaseReducersByType[D] = R, m;
      },
      addMatcher(N, R) {
        return v.sliceMatchers.push({
          matcher: N,
          reducer: R
        }), m;
      },
      exposeAction(N, R) {
        return v.actionCreators[N] = R, m;
      },
      exposeCaseReducer(N, R) {
        return v.sliceCaseReducersByName[N] = R, m;
      }
    };
    d.forEach((N) => {
      const R = f[N], D = {
        reducerName: N,
        type: y5(u, N),
        createNotation: typeof i.reducers == "function"
      };
      w5(R) ? E5(D, R, m, t) : S5(D, R, m);
    });
    function g() {
      const [N = {}, R = [], D = void 0] = typeof i.extraReducers == "function" ? tT(i.extraReducers) : [i.extraReducers], M = {
        ...N,
        ...v.sliceCaseReducersByType
      };
      return v5(i.initialState, (P) => {
        for (let $ in M) P.addCase($, M[$]);
        for (let $ of v.sliceMatchers) P.addMatcher($.matcher, $.reducer);
        for (let $ of R) P.addMatcher($.matcher, $.reducer);
        D && P.addDefaultCase(D);
      });
    }
    const p = (N) => N, y = /* @__PURE__ */ new Map(), _ = /* @__PURE__ */ new WeakMap();
    let S;
    function x(N, R) {
      return S || (S = g()), S(N, R);
    }
    function E() {
      return S || (S = g()), S.getInitialState();
    }
    function A(N, R = !1) {
      function D(P) {
        let $ = P[N];
        return typeof $ > "u" && R && ($ = Cd(_, D, E)), $;
      }
      function M(P = p) {
        return Cd(Cd(y, R, () => /* @__PURE__ */ new WeakMap()), P, () => {
          const $ = {};
          for (const [X, F] of Object.entries(i.selectors ?? {})) $[X] = _5(F, P, () => Cd(_, P, E), R);
          return $;
        });
      }
      return {
        reducerPath: N,
        getSelectors: M,
        get selectors() {
          return M(D);
        },
        selectSlice: D
      };
    }
    const C = {
      name: u,
      reducer: x,
      actions: v.actionCreators,
      caseReducers: v.sliceCaseReducersByName,
      getInitialState: E,
      ...A(c),
      injectInto(N, { reducerPath: R, ...D } = {}) {
        const M = R ?? c;
        return N.inject({
          reducerPath: M,
          reducer: x
        }, D), {
          ...C,
          ...A(M, !0)
        };
      }
    };
    return C;
  };
}
function _5(e, t, r, i) {
  function u(c, ...f) {
    let d = t(c);
    return typeof d > "u" && i && (d = r()), e(d, ...f);
  }
  return u.unwrapped = e, u;
}
const wn = /* @__PURE__ */ b5();
function x5() {
  function e(t, r) {
    return {
      _reducerDefinitionType: "asyncThunk",
      payloadCreator: t,
      ...r
    };
  }
  return e.withTypes = () => e, {
    reducer(t) {
      return Object.assign({ [t.name](...r) {
        return t(...r);
      } }[t.name], { _reducerDefinitionType: "reducer" });
    },
    preparedReducer(t, r) {
      return {
        _reducerDefinitionType: "reducerWithPrepare",
        prepare: t,
        reducer: r
      };
    },
    asyncThunk: e
  };
}
function S5({ type: e, reducerName: t, createNotation: r }, i, u) {
  let c, f;
  if ("reducer" in i) {
    if (r && !O5(i)) throw new Error($n(17));
    c = i.reducer, f = i.prepare;
  } else c = i;
  u.addCase(e, c).exposeCaseReducer(t, c).exposeAction(t, f ? lr(e, f) : lr(e));
}
function w5(e) {
  return e._reducerDefinitionType === "asyncThunk";
}
function O5(e) {
  return e._reducerDefinitionType === "reducerWithPrepare";
}
function E5({ type: e, reducerName: t }, r, i, u) {
  if (!u) throw new Error($n(18));
  const { payloadCreator: c, fulfilled: f, pending: d, rejected: v, settled: m, options: g } = r, p = u(e, c, g);
  i.exposeAction(t, p), f && i.addCase(p.fulfilled, f), d && i.addCase(p.pending, d), v && i.addCase(p.rejected, v), m && i.addMatcher(p.settled, m), i.exposeCaseReducer(t, {
    fulfilled: f || Md,
    pending: d || Md,
    rejected: v || Md,
    settled: m || Md
  });
}
function Md() {
}
const A5 = "task", nT = "listener", rT = "completed", iy = "cancelled", T5 = `task-${iy}`, C5 = `task-${rT}`, Xd = `${nT}-${iy}`, M5 = `${nT}-${rT}`;
var zs = class {
  code;
  name = "TaskAbortError";
  message;
  constructor(e) {
    this.code = e, this.message = `${A5} ${iy} (reason: ${e})`;
  }
};
const ly = (e, t) => {
  if (typeof e != "function") throw new TypeError($n(32));
}, Po = () => {
}, Rs = (e, t = Po) => (e.catch(t), e), mg = (e, t) => (e.addEventListener("abort", t, { once: !0 }), () => e.removeEventListener("abort", t)), eu = (e) => {
  if (e.aborted) throw new zs(e.reason);
};
function aT(e, t) {
  let r = Po;
  return new Promise((i, u) => {
    const c = () => u(new zs(e.reason));
    if (e.aborted) {
      Rs(t), c();
      return;
    }
    r = mg(e, c), t.finally(() => r()).then(i, u);
  }).finally(() => {
    r = Po;
  });
}
const N5 = async (e, t) => {
  try {
    return await Promise.resolve(), {
      status: "ok",
      value: await e()
    };
  } catch (r) {
    return {
      status: r instanceof zs ? "cancelled" : "rejected",
      error: r
    };
  } finally {
    t?.();
  }
}, uy = (e) => (t) => Rs(aT(e, t).then((r) => (eu(e), r))), iT = (e) => {
  const t = uy(e);
  return (r) => {
    let i;
    return Rs(t(new Promise((u) => {
      i = setTimeout(u, r);
    })).finally(() => clearTimeout(i)));
  };
}, { assign: Ao } = Object, OS = {}, r0 = "listenerMiddleware", lT = async (e) => {
  for (; e.size; ) await Promise.all(e);
}, uT = (e, t, r, i) => (u, c) => {
  ly(u);
  const f = new AbortController(), { signal: d } = f, v = mg(e, () => f.abort(e.reason)), m = N5(async () => {
    eu(e), eu(d);
    const y = /* @__PURE__ */ new Set();
    let _;
    try {
      _ = await u({
        getState: r.getState,
        dispatch: r.dispatch,
        pause: uy(d),
        delay: iT(d),
        signal: d,
        fork: uT(d, y, r, i)
      });
    } finally {
      await lT(y);
    }
    return eu(d), _;
  }, () => {
    v(), f.abort(C5);
  });
  let g = Po;
  const p = Rs(new Promise((y, _) => {
    const S = () => _(new zs(e.reason));
    if (e.aborted) {
      S();
      return;
    }
    g = mg(e, S), m.then(y);
  }).finally(() => {
    g(), g = Po;
  }));
  if (c?.autoJoin) {
    const y = m.then((_) => {
      t.delete(y), _.status === "rejected" && pg(i, _.error, { raisedBy: "fork" });
    });
    t.add(y);
  }
  return {
    result: p,
    cancel() {
      f.abort(T5);
    }
  };
}, D5 = (e, t, r, i) => {
  const u = async (c, f) => {
    eu(t);
    const { timeout: d, checkCurrent: v = !1 } = typeof f == "number" ? { timeout: f } : f ?? {};
    let m = Po;
    const g = [new Promise((y, _) => {
      if (v) {
        const x = i();
        if (c(r, x, x)) {
          y([
            r,
            x,
            x
          ]);
          return;
        }
      }
      let S = e({
        predicate: c,
        effect: (x, E) => {
          E.unsubscribe(), y([
            x,
            E.getState(),
            E.getOriginalState()
          ]);
        }
      });
      m = () => {
        S(), _();
      };
    })];
    let p;
    d != null && g.push(new Promise((y) => {
      p = setTimeout(y, d, null);
    }));
    try {
      const y = await aT(t, Promise.race(g));
      return eu(t), y;
    } finally {
      clearTimeout(p), m();
    }
  };
  return ((c, f) => Rs(u(c, f)));
}, oT = (e) => {
  let { type: t, actionCreator: r, matcher: i, predicate: u, effect: c } = e;
  if (t) u = lr(t).match;
  else if (r)
    t = r.type, u = r.match;
  else if (i) u = i;
  else if (!u) throw new Error($n(21));
  return ly(c), {
    predicate: u,
    type: t,
    effect: c
  };
}, cT = /* @__PURE__ */ Ao((e) => {
  const { type: t, predicate: r, effect: i } = oT(e);
  return {
    id: p5(),
    effect: i,
    type: t,
    predicate: r,
    pending: /* @__PURE__ */ new Set(),
    unsubscribe: () => {
      throw new Error($n(22));
    }
  };
}, { withTypes: () => cT }), ES = (e, t) => {
  const { type: r, effect: i, predicate: u } = oT(t);
  return Array.from(e.values()).find((c) => (typeof r == "string" ? c.type === r : c.predicate === u) && c.effect === i);
}, AS = (e, t) => {
  e.unsubscribe(), t?.cancelActive && e.pending.forEach((r) => {
    r.abort(Xd);
  });
};
function pg(e, t, r) {
  try {
    e(t, r);
  } catch (i) {
    setTimeout(() => {
      throw i;
    }, 0);
  }
}
const sT = /* @__PURE__ */ Ao(/* @__PURE__ */ lr(`${r0}/add`), { withTypes: () => sT }), j5 = /* @__PURE__ */ lr(`${r0}/removeAll`), fT = /* @__PURE__ */ Ao(/* @__PURE__ */ lr(`${r0}/remove`), { withTypes: () => fT }), z5 = (...e) => {
  console.error(`${r0}/error`, ...e);
}, Ps = (e = {}) => {
  const t = /* @__PURE__ */ new Map(), r = /* @__PURE__ */ new Set(), { extra: i, onError: u = z5 } = e;
  ly(u);
  let c;
  const f = () => {
    if (!c) {
      const S = Array.from(t.values()), x = /* @__PURE__ */ new Set();
      let E = !1;
      for (const A of S) typeof A.type == "string" ? x.add(A.type) : E = !0;
      c = {
        entries: S,
        types: x,
        anyType: E
      };
    }
    return c;
  }, d = (S) => {
    t.has(S.id) || (t.set(S.id, S), c = void 0);
  }, v = (S) => (S.unsubscribe = () => {
    t.delete(S.id) && (c = void 0);
  }, d(S), (x) => AS(S, x)), m = ((S) => {
    const x = ES(t, S) ?? cT(S);
    return v(x);
  });
  Ao(m, { withTypes: () => m });
  const g = (S) => {
    const x = ES(t, S);
    return x && AS(x, S), !!x;
  };
  Ao(g, { withTypes: () => g });
  const p = async (S, x, E, A) => {
    const C = new AbortController(), { signal: N } = C, R = D5(m, N, x, E.getState), D = /* @__PURE__ */ new Set();
    try {
      S.pending.add(C), r.add(C), await S.effect(x, Ao({}, E, {
        getOriginalState: A,
        condition: (M, P) => R(M, P).then(Boolean),
        take: R,
        delay: iT(N),
        pause: uy(N),
        extra: i,
        signal: N,
        fork: uT(N, D, E, u),
        unsubscribe: S.unsubscribe,
        subscribe: () => {
          d(S);
        },
        cancelActiveListeners: () => {
          S.pending.forEach((M, P, $) => {
            M !== C && (M.abort(Xd), $.delete(M));
          });
        },
        cancel: () => {
          C.abort(Xd), S.pending.delete(C);
        },
        throwIfCancelled: () => {
          eu(N);
        }
      }));
    } catch (M) {
      M instanceof zs || pg(u, M, { raisedBy: "effect" });
    } finally {
      await lT(D), C.abort(M5), r.delete(C), S.pending.delete(C);
    }
  }, y = () => {
    r.forEach((S) => {
      S.abort(Xd);
    }), t.clear(), c = void 0;
  };
  return {
    middleware: (S) => (x) => (E) => {
      if (!HA(E)) return x(E);
      if (sT.match(E)) return m(E.payload);
      if (j5.match(E)) {
        y();
        return;
      }
      if (fT.match(E)) return g(E.payload);
      let A = S.getState();
      const C = () => {
        if (A === OS) throw new Error($n(23));
        return A;
      };
      let N;
      try {
        N = x(E);
        const { entries: R, types: D, anyType: M } = f();
        if (M || D.has(E.type)) {
          const P = S.getState();
          for (const $ of R) {
            if (typeof $.type == "string" && $.type !== E.type) continue;
            let X = !1;
            try {
              X = $.predicate(E, P, A);
            } catch (F) {
              pg(u, F, { raisedBy: "predicate" });
            }
            X && p($, E, S, C);
          }
        }
      } finally {
        A = OS;
      }
      return N;
    },
    startListening: m,
    stopListening: g,
    clearListeners: y
  };
};
function $n(e) {
  return `Minified Redux Toolkit error #${e}; visit https://redux-toolkit.js.org/Errors?code=${e} for the full message or use the non-minified dev environment for full errors. `;
}
var R5 = {
  layoutType: "horizontal",
  width: 0,
  height: 0,
  margin: {
    top: 5,
    right: 5,
    bottom: 5,
    left: 5
  },
  scale: 1
}, dT = wn({
  name: "chartLayout",
  initialState: R5,
  reducers: {
    setLayout(e, t) {
      e.layoutType = t.payload;
    },
    setChartSize(e, t) {
      e.width = t.payload.width, e.height = t.payload.height;
    },
    setMargin(e, t) {
      var r, i, u, c;
      e.margin.top = (r = t.payload.top) !== null && r !== void 0 ? r : 0, e.margin.right = (i = t.payload.right) !== null && i !== void 0 ? i : 0, e.margin.bottom = (u = t.payload.bottom) !== null && u !== void 0 ? u : 0, e.margin.left = (c = t.payload.left) !== null && c !== void 0 ? c : 0;
    },
    setScale(e, t) {
      e.scale = t.payload;
    }
  }
}), {
  setMargin: P5,
  setLayout: U5,
  setChartSize: I5,
  setScale: L5
} = dT.actions, k5 = dT.reducer;
function hT(e, t, r) {
  return Array.isArray(e) && e && t + r !== 0 ? e.slice(t, r + 1) : e;
}
function at(e) {
  return Number.isFinite(e);
}
function Zi(e) {
  return typeof e == "number" && e > 0 && Number.isFinite(e);
}
function TS(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var i = Object.getOwnPropertySymbols(e);
    t && (i = i.filter(function(u) {
      return Object.getOwnPropertyDescriptor(e, u).enumerable;
    })), r.push.apply(r, i);
  }
  return r;
}
function Oo(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? TS(Object(r), !0).forEach(function(i) {
      H5(e, i, r[i]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : TS(Object(r)).forEach(function(i) {
      Object.defineProperty(e, i, Object.getOwnPropertyDescriptor(r, i));
    });
  }
  return e;
}
function H5(e, t, r) {
  return (t = B5(t)) in e ? Object.defineProperty(e, t, { value: r, enumerable: !0, configurable: !0, writable: !0 }) : e[t] = r, e;
}
function B5(e) {
  var t = $5(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function $5(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var i = r.call(e, t);
    if (typeof i != "object") return i;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
function Mt(e, t, r) {
  return ir(e) || ir(t) ? r : vs(t) ? jo(e, t, r) : typeof t == "function" ? t(e) : r;
}
var q5 = (e, t, r) => {
  if (t && r) {
    var {
      width: i,
      height: u
    } = r, {
      align: c,
      verticalAlign: f,
      layout: d
    } = t;
    if ((d === "vertical" || d === "horizontal" && f === "middle") && c !== "center" && Ve(e[c]))
      return Oo(Oo({}, e), {}, {
        [c]: e[c] + (i || 0)
      });
    if ((d === "horizontal" || d === "vertical" && c === "center") && f !== "middle" && Ve(e[f]))
      return Oo(Oo({}, e), {}, {
        [f]: e[f] + (u || 0)
      });
  }
  return e;
}, el = (e, t) => e === "horizontal" && t === "xAxis" || e === "vertical" && t === "yAxis" || e === "centric" && t === "angleAxis" || e === "radial" && t === "radiusAxis", G5 = (e) => {
  var t, r = e.length;
  if (!(r <= 0)) {
    var i = (t = e[0]) === null || t === void 0 ? void 0 : t.length;
    if (!(i == null || i <= 0))
      for (var u = 0; u < i; ++u)
        for (var c = 0, f = 0, d = 0; d < r; ++d) {
          var v = e[d], m = v?.[u];
          if (m != null) {
            var g = m[1], p = m[0], y = Ya(g) ? p : g;
            y >= 0 ? (m[0] = c, c += y, m[1] = c) : (m[0] = f, f += y, m[1] = f);
          }
        }
  }
}, Y5 = (e) => {
  var t, r = e.length;
  if (!(r <= 0)) {
    var i = (t = e[0]) === null || t === void 0 ? void 0 : t.length;
    if (!(i == null || i <= 0))
      for (var u = 0; u < i; ++u)
        for (var c = 0, f = 0; f < r; ++f) {
          var d = e[f], v = d?.[u];
          if (v != null) {
            var m = Ya(v[1]) ? v[0] : v[1];
            m >= 0 ? (v[0] = c, c += m, v[1] = c) : (v[0] = 0, v[1] = 0);
          }
        }
  }
}, V5 = {
  sign: G5,
  // @ts-expect-error definitelytyped types are incorrect
  expand: Tz,
  // @ts-expect-error definitelytyped types are incorrect
  none: au,
  // @ts-expect-error definitelytyped types are incorrect
  silhouette: Cz,
  // @ts-expect-error definitelytyped types are incorrect
  wiggle: Mz,
  positive: Y5
}, K5 = (e, t, r) => {
  var i, u = (i = V5[r]) !== null && i !== void 0 ? i : au, c = Az().keys(t).value((d, v) => Number(Mt(d, v, 0))).order(ag).offset(u), f = c(e);
  return f.forEach((d, v) => {
    d.forEach((m, g) => {
      var p = Mt(e[g], t[v], 0);
      Array.isArray(p) && p.length === 2 && Ve(p[0]) && Ve(p[1]) && (m[0] = p[0], m[1] = p[1]);
    });
  }), f;
}, X5 = (e) => {
  var t = e.flat(2).filter(Ve);
  return [Math.min(...t), Math.max(...t)];
}, Z5 = (e) => [e[0] === 1 / 0 ? 0 : e[0], e[1] === -1 / 0 ? 0 : e[1]], Q5 = (e, t, r) => {
  if (e != null)
    return Z5(Object.keys(e).reduce((i, u) => {
      var c = e[u];
      if (!c)
        return i;
      var {
        stackedData: f
      } = c, d = f.reduce((v, m) => {
        var g = hT(m, t, r), p = X5(g);
        return !at(p[0]) || !at(p[1]) ? v : [Math.min(v[0], p[0]), Math.max(v[1], p[1])];
      }, [1 / 0, -1 / 0]);
      return [Math.min(d[0], i[0]), Math.max(d[1], i[1])];
    }, [1 / 0, -1 / 0]));
}, CS = /^dataMin[\s]*-[\s]*([0-9]+([.]{1}[0-9]+){0,1})$/, MS = /^dataMax[\s]*\+[\s]*([0-9]+([.]{1}[0-9]+){0,1})$/;
function NS(e) {
  var {
    tooltipEntrySettings: t,
    dataKey: r,
    payload: i,
    value: u,
    name: c
  } = e;
  return Oo(Oo({}, t), {}, {
    dataKey: r,
    payload: i,
    value: u,
    name: c
  });
}
function vT(e, t) {
  if (e)
    return String(e);
  if (typeof t == "string")
    return t;
}
var F5 = (e, t) => {
  if (t === "horizontal")
    return e.relativeX;
  if (t === "vertical")
    return e.relativeY;
}, J5 = (e, t) => t === "centric" ? e.angle : e.radius, Ja = (e) => e.layout.width, Wa = (e) => e.layout.height, W5 = (e) => e.layout.scale, mT = (e) => e.layout.margin, a0 = q((e) => e.cartesianAxis.xAxis, (e) => Object.values(e)), i0 = q((e) => e.cartesianAxis.yAxis, (e) => Object.values(e)), pT = "data-recharts-item-index", gT = "data-recharts-item-id", Us = 60;
function DS(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var i = Object.getOwnPropertySymbols(e);
    t && (i = i.filter(function(u) {
      return Object.getOwnPropertyDescriptor(e, u).enumerable;
    })), r.push.apply(r, i);
  }
  return r;
}
function Nd(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? DS(Object(r), !0).forEach(function(i) {
      e6(e, i, r[i]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : DS(Object(r)).forEach(function(i) {
      Object.defineProperty(e, i, Object.getOwnPropertyDescriptor(r, i));
    });
  }
  return e;
}
function e6(e, t, r) {
  return (t = t6(t)) in e ? Object.defineProperty(e, t, { value: r, enumerable: !0, configurable: !0, writable: !0 }) : e[t] = r, e;
}
function t6(e) {
  var t = n6(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function n6(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var i = r.call(e, t);
    if (typeof i != "object") return i;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
var r6 = (e) => e.brush.height;
function a6(e) {
  var t = i0(e);
  return t.reduce((r, i) => {
    if (i.orientation === "left" && !i.mirror && !i.hide) {
      var u = typeof i.width == "number" ? i.width : Us;
      return r + u;
    }
    return r;
  }, 0);
}
function i6(e) {
  var t = i0(e);
  return t.reduce((r, i) => {
    if (i.orientation === "right" && !i.mirror && !i.hide) {
      var u = typeof i.width == "number" ? i.width : Us;
      return r + u;
    }
    return r;
  }, 0);
}
function l6(e) {
  var t = a0(e);
  return t.reduce((r, i) => i.orientation === "top" && !i.mirror && !i.hide ? r + i.height : r, 0);
}
function u6(e) {
  var t = a0(e);
  return t.reduce((r, i) => i.orientation === "bottom" && !i.mirror && !i.hide ? r + i.height : r, 0);
}
var gn = q([Ja, Wa, mT, r6, a6, i6, l6, u6, IA, DR], (e, t, r, i, u, c, f, d, v, m) => {
  var g = {
    left: (r.left || 0) + u,
    right: (r.right || 0) + c
  }, p = {
    top: (r.top || 0) + f,
    bottom: (r.bottom || 0) + d
  }, y = Nd(Nd({}, p), g), _ = y.bottom;
  y.bottom += i, y = q5(y, v, m);
  var S = e - y.left - y.right, x = t - y.top - y.bottom;
  return Nd(Nd({
    brushBottom: _
  }, y), {}, {
    // never return negative values for height and width
    width: Math.max(S, 0),
    height: Math.max(x, 0)
  });
}), o6 = q(gn, (e) => ({
  x: e.left,
  y: e.top,
  width: e.width,
  height: e.height
}));
q(Ja, Wa, (e, t) => ({
  x: 0,
  y: 0,
  width: e,
  height: t
}));
var c6 = /* @__PURE__ */ w.createContext(null), tl = () => w.useContext(c6) != null, l0 = (e) => e.brush, u0 = q([l0, gn, mT], (e, t, r) => ({
  height: e.height,
  x: Ve(e.x) ? e.x : t.left,
  y: Ve(e.y) ? e.y : t.top + t.height + t.brushBottom - (r?.bottom || 0),
  width: Ve(e.width) ? e.width : t.width
}));
function s6(e, t, { signal: r, edges: i } = {}) {
  let u, c = null;
  const f = i != null && i.includes("leading"), d = i == null || i.includes("trailing"), v = () => {
    c !== null && (e.apply(u, c), u = void 0, c = null);
  }, m = () => {
    d && v(), _();
  };
  let g = null;
  const p = () => {
    g != null && clearTimeout(g), g = setTimeout(() => {
      g = null, m();
    }, t);
  }, y = () => {
    g !== null && (clearTimeout(g), g = null);
  }, _ = () => {
    y(), u = void 0, c = null;
  }, S = () => {
    v();
  }, x = function(...E) {
    if (r?.aborted) return;
    u = this, c = E;
    const A = g == null;
    p(), f && A && v();
  };
  return x.schedule = p, x.cancel = _, x.flush = S, r?.addEventListener("abort", _, { once: !0 }), x;
}
function f6(e, t = 0, r = {}) {
  typeof r != "object" && (r = {});
  const { leading: i = !1, trailing: u = !0, maxWait: c } = r, f = Array(2);
  i && (f[0] = "leading"), u && (f[1] = "trailing");
  let d, v = null;
  const m = s6(function(...y) {
    d = e.apply(this, y), v = null;
  }, t, { edges: f }), g = function(...y) {
    return c != null && (v === null && (v = Date.now()), Date.now() - v >= c) ? ((i || u) && (d = e.apply(this, y)), v = Date.now(), m.cancel(), m.schedule(), d) : (m.apply(this, y), d);
  }, p = () => (m.flush(), d);
  return g.cancel = m.cancel, g.flush = p, g;
}
function d6(e, t = 0, r = {}) {
  const { leading: i = !0, trailing: u = !0 } = r;
  return f6(e, t, {
    leading: i,
    maxWait: t,
    trailing: u
  });
}
var jS = function(t, r) {
  for (var i = arguments.length, u = new Array(i > 2 ? i - 2 : 0), c = 2; c < i; c++)
    u[c - 2] = arguments[c];
  if (typeof console < "u" && console.warn && (r === void 0 && console.warn("LogUtils requires an error message argument"), !t))
    if (r === void 0)
      console.warn("Minified exception occurred; use the non-minified dev environment for the full error message and additional helpful warnings.");
    else {
      var f = 0;
      console.warn(r.replace(/%s/g, () => u[f++]));
    }
}, ma = {
  width: "100%",
  height: "100%",
  debounce: 0,
  minWidth: 0,
  initialDimension: {
    width: -1,
    height: -1
  }
}, yT = (e, t, r) => {
  var {
    width: i = ma.width,
    height: u = ma.height,
    aspect: c,
    maxHeight: f
  } = r, d = iu(i) ? e : Number(i), v = iu(u) ? t : Number(u);
  return c && c > 0 && (d ? v = d / c : v && (d = v * c), f && v != null && v > f && (v = f)), {
    calculatedWidth: d,
    calculatedHeight: v
  };
}, h6 = {
  width: 0,
  height: 0,
  overflow: "visible"
}, v6 = {
  width: 0,
  overflowX: "visible"
}, m6 = {
  height: 0,
  overflowY: "visible"
}, p6 = {}, g6 = (e) => {
  var {
    width: t,
    height: r
  } = e, i = iu(t), u = iu(r);
  return i && u ? h6 : i ? v6 : u ? m6 : p6;
};
function y6(e) {
  var {
    width: t,
    height: r,
    aspect: i
  } = e, u = t, c = r;
  return u === void 0 && c === void 0 ? (u = ma.width, c = ma.height) : u === void 0 ? u = i && i > 0 ? void 0 : ma.width : c === void 0 && (c = i && i > 0 ? void 0 : ma.height), {
    width: u,
    height: c
  };
}
function gg() {
  return gg = Object.assign ? Object.assign.bind() : function(e) {
    for (var t = 1; t < arguments.length; t++) {
      var r = arguments[t];
      for (var i in r) ({}).hasOwnProperty.call(r, i) && (e[i] = r[i]);
    }
    return e;
  }, gg.apply(null, arguments);
}
function zS(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var i = Object.getOwnPropertySymbols(e);
    t && (i = i.filter(function(u) {
      return Object.getOwnPropertyDescriptor(e, u).enumerable;
    })), r.push.apply(r, i);
  }
  return r;
}
function RS(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? zS(Object(r), !0).forEach(function(i) {
      b6(e, i, r[i]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : zS(Object(r)).forEach(function(i) {
      Object.defineProperty(e, i, Object.getOwnPropertyDescriptor(r, i));
    });
  }
  return e;
}
function b6(e, t, r) {
  return (t = _6(t)) in e ? Object.defineProperty(e, t, { value: r, enumerable: !0, configurable: !0, writable: !0 }) : e[t] = r, e;
}
function _6(e) {
  var t = x6(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function x6(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var i = r.call(e, t);
    if (typeof i != "object") return i;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
var bT = /* @__PURE__ */ w.createContext(ma.initialDimension);
function S6(e) {
  return Zi(e.width) && Zi(e.height);
}
function _T(e) {
  var {
    children: t,
    width: r,
    height: i
  } = e, u = w.useMemo(() => ({
    width: r,
    height: i
  }), [r, i]);
  return S6(u) ? /* @__PURE__ */ w.createElement(bT.Provider, {
    value: u
  }, t) : null;
}
var oy = () => w.useContext(bT), w6 = /* @__PURE__ */ w.forwardRef((e, t) => {
  var {
    aspect: r,
    initialDimension: i = ma.initialDimension,
    width: u,
    height: c,
    /*
     * default min-width to 0 if not specified - 'auto' causes issues with flexbox
     * https://github.com/recharts/recharts/issues/172
     */
    minWidth: f = ma.minWidth,
    minHeight: d,
    maxHeight: v,
    children: m,
    debounce: g = ma.debounce,
    id: p,
    className: y,
    onResize: _,
    style: S = {}
  } = e, x = w.useRef(null), E = w.useRef();
  E.current = _, w.useImperativeHandle(t, () => x.current);
  var [A, C] = w.useState({
    containerWidth: i.width,
    containerHeight: i.height
  }), N = w.useCallback(($, X) => {
    C((F) => {
      var J = Math.round($), G = Math.round(X);
      return F.containerWidth === J && F.containerHeight === G ? F : {
        containerWidth: J,
        containerHeight: G
      };
    });
  }, []);
  w.useEffect(() => {
    if (x.current == null || typeof ResizeObserver > "u")
      return Ds;
    var $ = (G) => {
      var se, fe = G[0];
      if (fe != null) {
        var {
          width: ve,
          height: W
        } = fe.contentRect;
        N(ve, W), (se = E.current) === null || se === void 0 || se.call(E, ve, W);
      }
    };
    g > 0 && ($ = d6($, g, {
      trailing: !0,
      leading: !1
    }));
    var X = new ResizeObserver($), {
      width: F,
      height: J
    } = x.current.getBoundingClientRect();
    return N(F, J), X.observe(x.current), () => {
      X.disconnect();
    };
  }, [N, g]);
  var {
    containerWidth: R,
    containerHeight: D
  } = A;
  jS(!r || r > 0, "The aspect(%s) must be greater than zero.", r);
  var {
    calculatedWidth: M,
    calculatedHeight: P
  } = yT(R, D, {
    width: u,
    height: c,
    aspect: r,
    maxHeight: v
  });
  return jS(M != null && M > 0 || P != null && P > 0, `The width(%s) and height(%s) of chart should be greater than 0,
       please check the style of container, or the props width(%s) and height(%s),
       or add a minWidth(%s) or minHeight(%s) or use aspect(%s) to control the
       height and width.`, M, P, u, c, f, d, r), /* @__PURE__ */ w.createElement("div", {
    id: p ? "".concat(p) : void 0,
    className: Sn("recharts-responsive-container", y),
    style: RS(RS({}, S), {}, {
      width: u,
      height: c,
      minWidth: f,
      minHeight: d,
      maxHeight: v
    }),
    ref: x
  }, /* @__PURE__ */ w.createElement("div", {
    style: g6({
      width: u,
      height: c
    })
  }, /* @__PURE__ */ w.createElement(_T, {
    width: M,
    height: P
  }, m)));
}), O6 = /* @__PURE__ */ w.forwardRef((e, t) => {
  var r = oy();
  if (Zi(r.width) && Zi(r.height))
    return e.children;
  var {
    width: i,
    height: u
  } = y6({
    width: e.width,
    height: e.height,
    aspect: e.aspect
  }), {
    calculatedWidth: c,
    calculatedHeight: f
  } = yT(void 0, void 0, {
    width: i,
    height: u,
    aspect: e.aspect,
    maxHeight: e.maxHeight
  });
  return Ve(c) && Ve(f) ? /* @__PURE__ */ w.createElement(_T, {
    width: c,
    height: f
  }, e.children) : /* @__PURE__ */ w.createElement(w6, gg({}, e, {
    width: i,
    height: u,
    ref: t
  }));
});
function cy(e) {
  if (e)
    return {
      x: e.x,
      y: e.y,
      upperWidth: "upperWidth" in e ? e.upperWidth : e.width,
      lowerWidth: "lowerWidth" in e ? e.lowerWidth : e.width,
      width: e.width,
      height: e.height
    };
}
var xT = () => {
  var e, t = tl(), r = dt(o6), i = dt(u0), u = (e = dt(l0)) === null || e === void 0 ? void 0 : e.padding;
  return !t || !i || !u ? r : {
    width: i.width - u.left - u.right,
    height: i.height - u.top - u.bottom,
    x: u.left,
    y: u.top
  };
}, E6 = () => dt(Ja), A6 = () => dt(Wa), _t = (e) => e.layout.layoutType, sy = () => dt(_t), ST = (e) => {
  var t = e.layout.layoutType;
  if (t === "centric" || t === "radial")
    return t;
}, T6 = () => {
  var e = sy();
  return e !== void 0;
}, Is = (e) => {
  var t = Vt(), r = tl(), {
    width: i,
    height: u
  } = e, c = oy(), f = i, d = u;
  return c && (f = c.width > 0 ? c.width : i, d = c.height > 0 ? c.height : u), w.useEffect(() => {
    !r && Zi(f) && Zi(d) && t(I5({
      width: f,
      height: d
    }));
  }, [t, r, f, d]), null;
}, wT = /* @__PURE__ */ Symbol.for("immer-nothing"), PS = /* @__PURE__ */ Symbol.for("immer-draftable"), ur = /* @__PURE__ */ Symbol.for("immer-state");
function Vr(e, ...t) {
  throw new Error(
    `[Immer] minified error nr: ${e}. Full error at: https://bit.ly/3cXEKWf`
  );
}
var bs = Object.getPrototypeOf;
function Uo(e) {
  return !!e && !!e[ur];
}
function ou(e) {
  return e ? OT(e) || Array.isArray(e) || !!e[PS] || !!e.constructor?.[PS] || Ls(e) || c0(e) : !1;
}
var C6 = Object.prototype.constructor.toString(), US = /* @__PURE__ */ new WeakMap();
function OT(e) {
  if (!e || typeof e != "object")
    return !1;
  const t = Object.getPrototypeOf(e);
  if (t === null || t === Object.prototype)
    return !0;
  const r = Object.hasOwnProperty.call(t, "constructor") && t.constructor;
  if (r === Object)
    return !0;
  if (typeof r != "function")
    return !1;
  let i = US.get(r);
  return i === void 0 && (i = Function.toString.call(r), US.set(r, i)), i === C6;
}
function vh(e, t, r = !0) {
  o0(e) === 0 ? (r ? Reflect.ownKeys(e) : Object.keys(e)).forEach((u) => {
    t(u, e[u], e);
  }) : e.forEach((i, u) => t(u, i, e));
}
function o0(e) {
  const t = e[ur];
  return t ? t.type_ : Array.isArray(e) ? 1 : Ls(e) ? 2 : c0(e) ? 3 : 0;
}
function yg(e, t) {
  return o0(e) === 2 ? e.has(t) : Object.prototype.hasOwnProperty.call(e, t);
}
function ET(e, t, r) {
  const i = o0(e);
  i === 2 ? e.set(t, r) : i === 3 ? e.add(r) : e[t] = r;
}
function M6(e, t) {
  return e === t ? e !== 0 || 1 / e === 1 / t : e !== e && t !== t;
}
function Ls(e) {
  return e instanceof Map;
}
function c0(e) {
  return e instanceof Set;
}
function Kl(e) {
  return e.copy_ || e.base_;
}
function bg(e, t) {
  if (Ls(e))
    return new Map(e);
  if (c0(e))
    return new Set(e);
  if (Array.isArray(e))
    return Array.prototype.slice.call(e);
  const r = OT(e);
  if (t === !0 || t === "class_only" && !r) {
    const i = Object.getOwnPropertyDescriptors(e);
    delete i[ur];
    let u = Reflect.ownKeys(i);
    for (let c = 0; c < u.length; c++) {
      const f = u[c], d = i[f];
      d.writable === !1 && (d.writable = !0, d.configurable = !0), (d.get || d.set) && (i[f] = {
        configurable: !0,
        writable: !0,
        // could live with !!desc.set as well here...
        enumerable: d.enumerable,
        value: e[f]
      });
    }
    return Object.create(bs(e), i);
  } else {
    const i = bs(e);
    if (i !== null && r)
      return { ...e };
    const u = Object.create(i);
    return Object.assign(u, e);
  }
}
function fy(e, t = !1) {
  return s0(e) || Uo(e) || !ou(e) || (o0(e) > 1 && Object.defineProperties(e, {
    set: Dd,
    add: Dd,
    clear: Dd,
    delete: Dd
  }), Object.freeze(e), t && Object.values(e).forEach((r) => fy(r, !0))), e;
}
function N6() {
  Vr(2);
}
var Dd = {
  value: N6
};
function s0(e) {
  return e === null || typeof e != "object" ? !0 : Object.isFrozen(e);
}
var D6 = {};
function cu(e) {
  const t = D6[e];
  return t || Vr(0, e), t;
}
var _s;
function AT() {
  return _s;
}
function j6(e, t) {
  return {
    drafts_: [],
    parent_: e,
    immer_: t,
    // Whenever the modified draft contains a draft from another scope, we
    // need to prevent auto-freezing so the unowned draft can be finalized.
    canAutoFreeze_: !0,
    unfinalizedDrafts_: 0
  };
}
function IS(e, t) {
  t && (cu("Patches"), e.patches_ = [], e.inversePatches_ = [], e.patchListener_ = t);
}
function _g(e) {
  xg(e), e.drafts_.forEach(z6), e.drafts_ = null;
}
function xg(e) {
  e === _s && (_s = e.parent_);
}
function LS(e) {
  return _s = j6(_s, e);
}
function z6(e) {
  const t = e[ur];
  t.type_ === 0 || t.type_ === 1 ? t.revoke_() : t.revoked_ = !0;
}
function kS(e, t) {
  t.unfinalizedDrafts_ = t.drafts_.length;
  const r = t.drafts_[0];
  return e !== void 0 && e !== r ? (r[ur].modified_ && (_g(t), Vr(4)), ou(e) && (e = mh(t, e), t.parent_ || ph(t, e)), t.patches_ && cu("Patches").generateReplacementPatches_(
    r[ur].base_,
    e,
    t.patches_,
    t.inversePatches_
  )) : e = mh(t, r, []), _g(t), t.patches_ && t.patchListener_(t.patches_, t.inversePatches_), e !== wT ? e : void 0;
}
function mh(e, t, r) {
  if (s0(t))
    return t;
  const i = e.immer_.shouldUseStrictIteration(), u = t[ur];
  if (!u)
    return vh(
      t,
      (c, f) => HS(e, u, t, c, f, r),
      i
    ), t;
  if (u.scope_ !== e)
    return t;
  if (!u.modified_)
    return ph(e, u.base_, !0), u.base_;
  if (!u.finalized_) {
    u.finalized_ = !0, u.scope_.unfinalizedDrafts_--;
    const c = u.copy_;
    let f = c, d = !1;
    u.type_ === 3 && (f = new Set(c), c.clear(), d = !0), vh(
      f,
      (v, m) => HS(
        e,
        u,
        c,
        v,
        m,
        r,
        d
      ),
      i
    ), ph(e, c, !1), r && e.patches_ && cu("Patches").generatePatches_(
      u,
      r,
      e.patches_,
      e.inversePatches_
    );
  }
  return u.copy_;
}
function HS(e, t, r, i, u, c, f) {
  if (u == null || typeof u != "object" && !f)
    return;
  const d = s0(u);
  if (!(d && !f)) {
    if (Uo(u)) {
      const v = c && t && t.type_ !== 3 && // Set objects are atomic since they have no keys.
      !yg(t.assigned_, i) ? c.concat(i) : void 0, m = mh(e, u, v);
      if (ET(r, i, m), Uo(m))
        e.canAutoFreeze_ = !1;
      else
        return;
    } else f && r.add(u);
    if (ou(u) && !d) {
      if (!e.immer_.autoFreeze_ && e.unfinalizedDrafts_ < 1 || t && t.base_ && t.base_[i] === u && d)
        return;
      mh(e, u), (!t || !t.scope_.parent_) && typeof i != "symbol" && (Ls(r) ? r.has(i) : Object.prototype.propertyIsEnumerable.call(r, i)) && ph(e, u);
    }
  }
}
function ph(e, t, r = !1) {
  !e.parent_ && e.immer_.autoFreeze_ && e.canAutoFreeze_ && fy(t, r);
}
function R6(e, t) {
  const r = Array.isArray(e), i = {
    type_: r ? 1 : 0,
    // Track which produce call this is associated with.
    scope_: t ? t.scope_ : AT(),
    // True for both shallow and deep changes.
    modified_: !1,
    // Used during finalization.
    finalized_: !1,
    // Track which properties have been assigned (true) or deleted (false).
    assigned_: {},
    // The parent draft state.
    parent_: t,
    // The base state.
    base_: e,
    // The base proxy.
    draft_: null,
    // set below
    // The base copy with any updated values.
    copy_: null,
    // Called by the `produce` function.
    revoke_: null,
    isManual_: !1
  };
  let u = i, c = dy;
  r && (u = [i], c = xs);
  const { revoke: f, proxy: d } = Proxy.revocable(u, c);
  return i.draft_ = d, i.revoke_ = f, d;
}
var dy = {
  get(e, t) {
    if (t === ur)
      return e;
    const r = Kl(e);
    if (!yg(r, t))
      return P6(e, r, t);
    const i = r[t];
    return e.finalized_ || !ou(i) ? i : i === xp(e.base_, t) ? (Sp(e), e.copy_[t] = wg(i, e)) : i;
  },
  has(e, t) {
    return t in Kl(e);
  },
  ownKeys(e) {
    return Reflect.ownKeys(Kl(e));
  },
  set(e, t, r) {
    const i = TT(Kl(e), t);
    if (i?.set)
      return i.set.call(e.draft_, r), !0;
    if (!e.modified_) {
      const u = xp(Kl(e), t), c = u?.[ur];
      if (c && c.base_ === r)
        return e.copy_[t] = r, e.assigned_[t] = !1, !0;
      if (M6(r, u) && (r !== void 0 || yg(e.base_, t)))
        return !0;
      Sp(e), Sg(e);
    }
    return e.copy_[t] === r && // special case: handle new props with value 'undefined'
    (r !== void 0 || t in e.copy_) || // special case: NaN
    Number.isNaN(r) && Number.isNaN(e.copy_[t]) || (e.copy_[t] = r, e.assigned_[t] = !0), !0;
  },
  deleteProperty(e, t) {
    return xp(e.base_, t) !== void 0 || t in e.base_ ? (e.assigned_[t] = !1, Sp(e), Sg(e)) : delete e.assigned_[t], e.copy_ && delete e.copy_[t], !0;
  },
  // Note: We never coerce `desc.value` into an Immer draft, because we can't make
  // the same guarantee in ES5 mode.
  getOwnPropertyDescriptor(e, t) {
    const r = Kl(e), i = Reflect.getOwnPropertyDescriptor(r, t);
    return i && {
      writable: !0,
      configurable: e.type_ !== 1 || t !== "length",
      enumerable: i.enumerable,
      value: r[t]
    };
  },
  defineProperty() {
    Vr(11);
  },
  getPrototypeOf(e) {
    return bs(e.base_);
  },
  setPrototypeOf() {
    Vr(12);
  }
}, xs = {};
vh(dy, (e, t) => {
  xs[e] = function() {
    return arguments[0] = arguments[0][0], t.apply(this, arguments);
  };
});
xs.deleteProperty = function(e, t) {
  return xs.set.call(this, e, t, void 0);
};
xs.set = function(e, t, r) {
  return dy.set.call(this, e[0], t, r, e[0]);
};
function xp(e, t) {
  const r = e[ur];
  return (r ? Kl(r) : e)[t];
}
function P6(e, t, r) {
  const i = TT(t, r);
  return i ? "value" in i ? i.value : (
    // This is a very special case, if the prop is a getter defined by the
    // prototype, we should invoke it with the draft as context!
    i.get?.call(e.draft_)
  ) : void 0;
}
function TT(e, t) {
  if (!(t in e))
    return;
  let r = bs(e);
  for (; r; ) {
    const i = Object.getOwnPropertyDescriptor(r, t);
    if (i)
      return i;
    r = bs(r);
  }
}
function Sg(e) {
  e.modified_ || (e.modified_ = !0, e.parent_ && Sg(e.parent_));
}
function Sp(e) {
  e.copy_ || (e.copy_ = bg(
    e.base_,
    e.scope_.immer_.useStrictShallowCopy_
  ));
}
var U6 = class {
  constructor(e) {
    this.autoFreeze_ = !0, this.useStrictShallowCopy_ = !1, this.useStrictIteration_ = !0, this.produce = (t, r, i) => {
      if (typeof t == "function" && typeof r != "function") {
        const c = r;
        r = t;
        const f = this;
        return function(v = c, ...m) {
          return f.produce(v, (g) => r.call(this, g, ...m));
        };
      }
      typeof r != "function" && Vr(6), i !== void 0 && typeof i != "function" && Vr(7);
      let u;
      if (ou(t)) {
        const c = LS(this), f = wg(t, void 0);
        let d = !0;
        try {
          u = r(f), d = !1;
        } finally {
          d ? _g(c) : xg(c);
        }
        return IS(c, i), kS(u, c);
      } else if (!t || typeof t != "object") {
        if (u = r(t), u === void 0 && (u = t), u === wT && (u = void 0), this.autoFreeze_ && fy(u, !0), i) {
          const c = [], f = [];
          cu("Patches").generateReplacementPatches_(t, u, c, f), i(c, f);
        }
        return u;
      } else
        Vr(1, t);
    }, this.produceWithPatches = (t, r) => {
      if (typeof t == "function")
        return (f, ...d) => this.produceWithPatches(f, (v) => t(v, ...d));
      let i, u;
      return [this.produce(t, r, (f, d) => {
        i = f, u = d;
      }), i, u];
    }, typeof e?.autoFreeze == "boolean" && this.setAutoFreeze(e.autoFreeze), typeof e?.useStrictShallowCopy == "boolean" && this.setUseStrictShallowCopy(e.useStrictShallowCopy), typeof e?.useStrictIteration == "boolean" && this.setUseStrictIteration(e.useStrictIteration);
  }
  createDraft(e) {
    ou(e) || Vr(8), Uo(e) && (e = I6(e));
    const t = LS(this), r = wg(e, void 0);
    return r[ur].isManual_ = !0, xg(t), r;
  }
  finishDraft(e, t) {
    const r = e && e[ur];
    (!r || !r.isManual_) && Vr(9);
    const { scope_: i } = r;
    return IS(i, t), kS(void 0, i);
  }
  /**
   * Pass true to automatically freeze all copies created by Immer.
   *
   * By default, auto-freezing is enabled.
   */
  setAutoFreeze(e) {
    this.autoFreeze_ = e;
  }
  /**
   * Pass true to enable strict shallow copy.
   *
   * By default, immer does not copy the object descriptors such as getter, setter and non-enumrable properties.
   */
  setUseStrictShallowCopy(e) {
    this.useStrictShallowCopy_ = e;
  }
  /**
   * Pass false to use faster iteration that skips non-enumerable properties
   * but still handles symbols for compatibility.
   *
   * By default, strict iteration is enabled (includes all own properties).
   */
  setUseStrictIteration(e) {
    this.useStrictIteration_ = e;
  }
  shouldUseStrictIteration() {
    return this.useStrictIteration_;
  }
  applyPatches(e, t) {
    let r;
    for (r = t.length - 1; r >= 0; r--) {
      const u = t[r];
      if (u.path.length === 0 && u.op === "replace") {
        e = u.value;
        break;
      }
    }
    r > -1 && (t = t.slice(r + 1));
    const i = cu("Patches").applyPatches_;
    return Uo(e) ? i(e, t) : this.produce(
      e,
      (u) => i(u, t)
    );
  }
};
function wg(e, t) {
  const r = Ls(e) ? cu("MapSet").proxyMap_(e, t) : c0(e) ? cu("MapSet").proxySet_(e, t) : R6(e, t);
  return (t ? t.scope_ : AT()).drafts_.push(r), r;
}
function I6(e) {
  return Uo(e) || Vr(10, e), CT(e);
}
function CT(e) {
  if (!ou(e) || s0(e))
    return e;
  const t = e[ur];
  let r, i = !0;
  if (t) {
    if (!t.modified_)
      return t.base_;
    t.finalized_ = !0, r = bg(e, t.scope_.immer_.useStrictShallowCopy_), i = t.scope_.immer_.shouldUseStrictIteration();
  } else
    r = bg(e, !0);
  return vh(
    r,
    (u, c) => {
      ET(r, u, CT(c));
    },
    i
  ), t && (t.finalized_ = !1), r;
}
var L6 = new U6();
L6.produce;
var k6 = {
  settings: {
    layout: "horizontal",
    align: "center",
    verticalAlign: "middle",
    itemSorter: "value"
  },
  size: {
    width: 0,
    height: 0
  },
  payload: []
}, MT = wn({
  name: "legend",
  initialState: k6,
  reducers: {
    setLegendSize(e, t) {
      e.size.width = t.payload.width, e.size.height = t.payload.height;
    },
    setLegendSettings(e, t) {
      e.settings.align = t.payload.align, e.settings.layout = t.payload.layout, e.settings.verticalAlign = t.payload.verticalAlign, e.settings.itemSorter = t.payload.itemSorter;
    },
    addLegendPayload: {
      reducer(e, t) {
        e.payload.push(t.payload);
      },
      prepare: mt()
    },
    replaceLegendPayload: {
      reducer(e, t) {
        var {
          prev: r,
          next: i
        } = t.payload, u = Tr(e).payload.indexOf(r);
        u > -1 && (e.payload[u] = i);
      },
      prepare: mt()
    },
    removeLegendPayload: {
      reducer(e, t) {
        var r = Tr(e).payload.indexOf(t.payload);
        r > -1 && e.payload.splice(r, 1);
      },
      prepare: mt()
    }
  }
}), {
  setLegendSize: _Y,
  setLegendSettings: xY,
  addLegendPayload: H6,
  replaceLegendPayload: B6,
  removeLegendPayload: $6
} = MT.actions, q6 = MT.reducer, wp = { exports: {} }, Op = {};
var BS;
function G6() {
  if (BS) return Op;
  BS = 1;
  var e = $o();
  function t(v, m) {
    return v === m && (v !== 0 || 1 / v === 1 / m) || v !== v && m !== m;
  }
  var r = typeof Object.is == "function" ? Object.is : t, i = e.useSyncExternalStore, u = e.useRef, c = e.useEffect, f = e.useMemo, d = e.useDebugValue;
  return Op.useSyncExternalStoreWithSelector = function(v, m, g, p, y) {
    var _ = u(null);
    if (_.current === null) {
      var S = { hasValue: !1, value: null };
      _.current = S;
    } else S = _.current;
    _ = f(
      function() {
        function E(D) {
          if (!A) {
            if (A = !0, C = D, D = p(D), y !== void 0 && S.hasValue) {
              var M = S.value;
              if (y(M, D))
                return N = M;
            }
            return N = D;
          }
          if (M = N, r(C, D)) return M;
          var P = p(D);
          return y !== void 0 && y(M, P) ? (C = D, M) : (C = D, N = P);
        }
        var A = !1, C, N, R = g === void 0 ? null : g;
        return [
          function() {
            return E(m());
          },
          R === null ? void 0 : function() {
            return E(R());
          }
        ];
      },
      [m, g, p, y]
    );
    var x = i(v, _[0], _[1]);
    return c(
      function() {
        S.hasValue = !0, S.value = x;
      },
      [x]
    ), d(x), x;
  }, Op;
}
var $S;
function Y6() {
  return $S || ($S = 1, wp.exports = G6()), wp.exports;
}
Y6();
function V6(e) {
  e();
}
function K6() {
  let e = null, t = null;
  return {
    clear() {
      e = null, t = null;
    },
    notify() {
      V6(() => {
        let r = e;
        for (; r; )
          r.callback(), r = r.next;
      });
    },
    get() {
      const r = [];
      let i = e;
      for (; i; )
        r.push(i), i = i.next;
      return r;
    },
    subscribe(r) {
      let i = !0;
      const u = t = {
        callback: r,
        next: null,
        prev: t
      };
      return u.prev ? u.prev.next = u : e = u, function() {
        !i || e === null || (i = !1, u.next ? u.next.prev = u.prev : t = u.prev, u.prev ? u.prev.next = u.next : e = u.next);
      };
    }
  };
}
const qS = {
  notify() {
  },
  get: () => []
};
function X6(e, t) {
  let r, i = qS, u = 0, c = !1;
  function f(x) {
    g();
    const E = i.subscribe(x);
    let A = !1;
    return () => {
      A || (A = !0, E(), p());
    };
  }
  function d() {
    i.notify();
  }
  function v() {
    S.onStateChange && S.onStateChange();
  }
  function m() {
    return c;
  }
  function g() {
    u++, r || (r = e.subscribe(v), i = K6());
  }
  function p() {
    u--, r && u === 0 && (r(), r = void 0, i.clear(), i = qS);
  }
  function y() {
    c || (c = !0, g());
  }
  function _() {
    c && (c = !1, p());
  }
  const S = {
    addNestedSub: f,
    notifyNestedSubs: d,
    handleChangeWrapper: v,
    isSubscribed: m,
    trySubscribe: y,
    tryUnsubscribe: _,
    getListeners: () => i
  };
  return S;
}
const Z6 = () => typeof window < "u" && typeof window.document < "u" && typeof window.document.createElement < "u", Q6 = /* @__PURE__ */ Z6(), F6 = () => typeof navigator < "u" && navigator.product === "ReactNative", J6 = /* @__PURE__ */ F6(), W6 = () => Q6 || J6 ? w.useLayoutEffect : w.useEffect, eP = /* @__PURE__ */ W6();
function GS(e, t) {
  return e === t ? e !== 0 || t !== 0 || 1 / e === 1 / t : e !== e && t !== t;
}
function tP(e, t) {
  if (GS(e, t)) return !0;
  if (typeof e != "object" || e === null || typeof t != "object" || t === null) return !1;
  const r = Object.keys(e), i = Object.keys(t);
  if (r.length !== i.length) return !1;
  for (let u = 0; u < r.length; u++) if (!Object.prototype.hasOwnProperty.call(t, r[u]) || !GS(e[r[u]], t[r[u]])) return !1;
  return !0;
}
const nP = /* @__PURE__ */ Symbol.for("react-redux-context"), rP = typeof globalThis < "u" ? globalThis : {};
function aP() {
  if (!w.createContext) return {};
  const e = rP[nP] ??= /* @__PURE__ */ new Map();
  let t = e.get(w.createContext);
  return t || (t = w.createContext(null), e.set(w.createContext, t)), t;
}
const iP = /* @__PURE__ */ aP();
function lP(e) {
  const { children: t, context: r, serverState: i, store: u } = e, c = w.useMemo(() => {
    const v = X6(u);
    return {
      store: u,
      subscription: v,
      getServerState: i != null ? () => i : void 0
    };
  }, [u, i]), f = w.useMemo(() => u.getState(), [u]);
  eP(() => {
    const { subscription: v } = c;
    return v.onStateChange = v.notifyNestedSubs, v.trySubscribe(), f !== u.getState() && v.notifyNestedSubs(), () => {
      v.tryUnsubscribe(), v.onStateChange = void 0;
    };
  }, [c, f]);
  const d = r || iP;
  return /* @__PURE__ */ w.createElement(d.Provider, { value: c }, t);
}
var uP = /* @__PURE__ */ new Set([
  "axisLine",
  "tickLine",
  "activeBar",
  "activeDot",
  "activeLabel",
  "activeShape",
  "allowEscapeViewBox",
  "background",
  "cursor",
  "dot",
  "label",
  "line",
  "margin",
  "padding",
  "position",
  "shape",
  "style",
  "tick",
  "wrapperStyle",
  // radius can be an array of 4 numbers, easy to compare shallowly
  "radius",
  "throttledEvents"
]);
function oP(e, t) {
  return e == null && t == null ? !0 : typeof e == "number" && typeof t == "number" ? e === t || e !== e && t !== t : e === t;
}
function NT(e, t) {
  var r = /* @__PURE__ */ new Set([...Object.keys(e), ...Object.keys(t)]);
  for (var i of r)
    if (uP.has(i)) {
      if (e[i] == null && t[i] == null)
        continue;
      if (!tP(e[i], t[i]))
        return !1;
    } else if (!oP(e[i], t[i]))
      return !1;
  return !0;
}
var cP = () => !(typeof window < "u" && window.document && window.document.createElement && window.setTimeout), f0 = {
  isSsr: cP()
};
function sP() {
  var [e, t] = w.useState(() => f0.isSsr || !window.matchMedia ? !1 : window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  return w.useEffect(() => {
    if (window.matchMedia) {
      var r = window.matchMedia("(prefers-reduced-motion: reduce)"), i = () => {
        t(r.matches);
      };
      return r.addEventListener("change", i), () => {
        r.removeEventListener("change", i);
      };
    }
  }, []), e;
}
var fP = () => {
  var e;
  return (e = dt((t) => t.rootProps.accessibilityLayer)) !== null && e !== void 0 ? e : !0;
};
function Og() {
  return Og = Object.assign ? Object.assign.bind() : function(e) {
    for (var t = 1; t < arguments.length; t++) {
      var r = arguments[t];
      for (var i in r) ({}).hasOwnProperty.call(r, i) && (e[i] = r[i]);
    }
    return e;
  }, Og.apply(null, arguments);
}
function YS(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var i = Object.getOwnPropertySymbols(e);
    t && (i = i.filter(function(u) {
      return Object.getOwnPropertyDescriptor(e, u).enumerable;
    })), r.push.apply(r, i);
  }
  return r;
}
function VS(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? YS(Object(r), !0).forEach(function(i) {
      dP(e, i, r[i]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : YS(Object(r)).forEach(function(i) {
      Object.defineProperty(e, i, Object.getOwnPropertyDescriptor(r, i));
    });
  }
  return e;
}
function dP(e, t, r) {
  return (t = hP(t)) in e ? Object.defineProperty(e, t, { value: r, enumerable: !0, configurable: !0, writable: !0 }) : e[t] = r, e;
}
function hP(e) {
  var t = vP(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function vP(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var i = r.call(e, t);
    if (typeof i != "object") return i;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
var KS = {
  curveBasisClosed: mz,
  curveBasisOpen: pz,
  curveBasis: vz,
  curveBumpX: ez,
  curveBumpY: tz,
  curveLinearClosed: gz,
  curveLinear: Qh,
  curveMonotoneX: yz,
  curveMonotoneY: bz,
  curveNatural: _z,
  curveStep: xz,
  curveStepAfter: wz,
  curveStepBefore: Sz
}, gh = (e) => at(e.x) && at(e.y), XS = (e) => e.base != null && gh(e.base) && gh(e), ts = (e) => e.x, ns = (e) => e.y, mP = (e, t) => {
  if (typeof e == "function")
    return e;
  var r = "curve".concat(Ns(e));
  if ((r === "curveMonotone" || r === "curveBump") && t) {
    var i = KS["".concat(r).concat(t === "vertical" ? "Y" : "X")];
    if (i)
      return i;
  }
  return KS[r] || Qh;
}, ZS = {
  connectNulls: !1,
  type: "linear"
}, pP = (e) => {
  var {
    type: t = ZS.type,
    points: r = [],
    baseLine: i,
    layout: u,
    connectNulls: c = ZS.connectNulls
  } = e, f = mP(t, u), d = c ? r.filter(gh) : r;
  if (Array.isArray(i)) {
    var v, m = r.map((S, x) => VS(VS({}, S), {}, {
      base: i[x]
    }));
    u === "vertical" ? v = Ed().y(ns).x1(ts).x0((S) => S.base.x) : v = Ed().x(ts).y1(ns).y0((S) => S.base.y);
    var g = v.defined(XS).curve(f), p = c ? m.filter(XS) : m;
    return g(p);
  }
  var y;
  u === "vertical" && Ve(i) ? y = Ed().y(ns).x1(ts).x0(i) : Ve(i) ? y = Ed().x(ts).y1(ns).y0(i) : y = hA().x(ts).y(ns);
  var _ = y.defined(gh).curve(f);
  return _(d);
}, DT = (e) => {
  var {
    className: t,
    points: r,
    path: i,
    pathRef: u
  } = e, c = sy();
  if ((!r || !r.length) && !i)
    return null;
  var f = {
    type: e.type,
    points: e.points,
    baseLine: e.baseLine,
    layout: e.layout || c,
    connectNulls: e.connectNulls
  }, d = r && r.length ? pP(f) : i;
  return /* @__PURE__ */ w.createElement("path", Og({}, Do(e), Xz(e), {
    className: Sn("recharts-curve", t),
    d: d === null ? void 0 : d,
    ref: u
  }));
};
function QS(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var i = Object.getOwnPropertySymbols(e);
    t && (i = i.filter(function(u) {
      return Object.getOwnPropertyDescriptor(e, u).enumerable;
    })), r.push.apply(r, i);
  }
  return r;
}
function FS(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? QS(Object(r), !0).forEach(function(i) {
      gP(e, i, r[i]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : QS(Object(r)).forEach(function(i) {
      Object.defineProperty(e, i, Object.getOwnPropertyDescriptor(r, i));
    });
  }
  return e;
}
function gP(e, t, r) {
  return (t = yP(t)) in e ? Object.defineProperty(e, t, { value: r, enumerable: !0, configurable: !0, writable: !0 }) : e[t] = r, e;
}
function yP(e) {
  var t = bP(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function bP(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var i = r.call(e, t);
    if (typeof i != "object") return i;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
var _P = (e) => e.replace(/([A-Z])/g, (t) => "-".concat(t.toLowerCase())), jT = (e, t, r) => e.map((i) => "".concat(_P(i), " ").concat(t, "ms ").concat(r)).join(","), xP = (e, t) => [Object.keys(e), Object.keys(t)].reduce((r, i) => r.filter((u) => i.includes(u))), Ss = (e, t) => Object.keys(t).reduce((r, i) => FS(FS({}, r), {}, {
  [i]: e(i, t[i])
}), {});
function JS(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var i = Object.getOwnPropertySymbols(e);
    t && (i = i.filter(function(u) {
      return Object.getOwnPropertyDescriptor(e, u).enumerable;
    })), r.push.apply(r, i);
  }
  return r;
}
function Gt(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? JS(Object(r), !0).forEach(function(i) {
      SP(e, i, r[i]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : JS(Object(r)).forEach(function(i) {
      Object.defineProperty(e, i, Object.getOwnPropertyDescriptor(r, i));
    });
  }
  return e;
}
function SP(e, t, r) {
  return (t = wP(t)) in e ? Object.defineProperty(e, t, { value: r, enumerable: !0, configurable: !0, writable: !0 }) : e[t] = r, e;
}
function wP(e) {
  var t = OP(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function OP(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var i = r.call(e, t);
    if (typeof i != "object") return i;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
var yh = (e, t, r) => e + (t - e) * r, Eg = (e) => {
  var {
    from: t,
    to: r
  } = e;
  return t !== r;
}, zT = (e, t, r) => {
  var i = Ss((u, c) => {
    if (Eg(c)) {
      var [f, d] = e(c.from, c.to, c.velocity);
      return Gt(Gt({}, c), {}, {
        from: f,
        velocity: d
      });
    }
    return c;
  }, t);
  return r < 1 ? Ss((u, c) => Eg(c) && i[u] != null ? Gt(Gt({}, c), {}, {
    velocity: yh(c.velocity, i[u].velocity, r),
    from: yh(c.from, i[u].from, r)
  }) : c, t) : zT(e, i, r - 1);
};
function EP(e, t, r, i, u, c) {
  var f, d = i.reduce((y, _) => Gt(Gt({}, y), {}, {
    [_]: {
      from: e[_],
      velocity: 0,
      to: t[_]
    }
  }), {}), v = () => Ss((y, _) => _.from, d), m = () => !Object.values(d).filter(Eg).length, g = null, p = (y) => {
    f || (f = y);
    var _ = y - f, S = _ / r.dt;
    d = zT(r, d, S), u(Gt(Gt(Gt({}, e), t), v())), f = y, m() || (g = c.setTimeout(p));
  };
  return () => (g = c.setTimeout(p), () => {
    var y;
    (y = g) === null || y === void 0 || y();
  });
}
function AP(e, t, r, i, u, c, f) {
  var d = null, v = u.reduce((p, y) => {
    var _ = e[y], S = t[y];
    return _ == null || S == null ? p : Gt(Gt({}, p), {}, {
      [y]: [_, S]
    });
  }, {}), m, g = (p) => {
    m || (m = p);
    var y = (p - m) / i, _ = Ss((x, E) => yh(...E, r(y)), v);
    if (c(Gt(Gt(Gt({}, e), t), _)), y < 1)
      d = f.setTimeout(g);
    else {
      var S = Ss((x, E) => yh(...E, r(1)), v);
      c(Gt(Gt(Gt({}, e), t), S));
    }
  };
  return () => (d = f.setTimeout(g), () => {
    var p;
    (p = d) === null || p === void 0 || p();
  });
}
const TP = (e, t, r, i, u, c) => {
  var f = xP(e, t);
  return r == null ? () => (u(Gt(Gt({}, e), t)), () => {
  }) : r.isStepper === !0 ? EP(e, t, r, f, u, c) : AP(e, t, r, i, f, u, c);
};
var bh = 1e-4, RT = (e, t) => [0, 3 * e, 3 * t - 6 * e, 3 * e - 3 * t + 1], PT = (e, t) => e.map((r, i) => r * t ** i).reduce((r, i) => r + i), WS = (e, t) => (r) => {
  var i = RT(e, t);
  return PT(i, r);
}, CP = (e, t) => (r) => {
  var i = RT(e, t), u = [...i.map((c, f) => c * f).slice(1), 0];
  return PT(u, r);
}, MP = (e) => {
  var t, r = e.split("(");
  if (r.length !== 2 || r[0] !== "cubic-bezier")
    return null;
  var i = (t = r[1]) === null || t === void 0 || (t = t.split(")")[0]) === null || t === void 0 ? void 0 : t.split(",");
  if (i == null || i.length !== 4)
    return null;
  var u = i.map((c) => parseFloat(c));
  return [u[0], u[1], u[2], u[3]];
}, NP = function() {
  for (var t = arguments.length, r = new Array(t), i = 0; i < t; i++)
    r[i] = arguments[i];
  if (r.length === 1)
    switch (r[0]) {
      case "linear":
        return [0, 0, 1, 1];
      case "ease":
        return [0.25, 0.1, 0.25, 1];
      case "ease-in":
        return [0.42, 0, 1, 1];
      case "ease-out":
        return [0.42, 0, 0.58, 1];
      case "ease-in-out":
        return [0, 0, 0.58, 1];
      default: {
        var u = MP(r[0]);
        if (u)
          return u;
      }
    }
  return r.length === 4 ? r : [0, 0, 1, 1];
}, DP = (e, t, r, i) => {
  var u = WS(e, r), c = WS(t, i), f = CP(e, r), d = (m) => m > 1 ? 1 : m < 0 ? 0 : m, v = (m) => {
    for (var g = m > 1 ? 1 : m, p = g, y = 0; y < 8; ++y) {
      var _ = u(p) - g, S = f(p);
      if (Math.abs(_ - g) < bh || S < bh)
        return c(p);
      p = d(p - _ / S);
    }
    return c(p);
  };
  return v.isStepper = !1, v;
}, ew = function() {
  return DP(...NP(...arguments));
}, jP = function() {
  var t = arguments.length > 0 && arguments[0] !== void 0 ? arguments[0] : {}, {
    stiff: r = 100,
    damping: i = 8,
    dt: u = 17
  } = t, c = (f, d, v) => {
    var m = -(f - d) * r, g = v * i, p = v + (m - g) * u / 1e3, y = v * u / 1e3 + f;
    return Math.abs(y - d) < bh && Math.abs(p) < bh ? [d, 0] : [y, p];
  };
  return c.isStepper = !0, c.dt = u, c;
}, zP = (e) => {
  if (typeof e == "string")
    switch (e) {
      case "ease":
      case "ease-in-out":
      case "ease-out":
      case "ease-in":
      case "linear":
        return ew(e);
      case "spring":
        return jP();
      default:
        if (e.split("(")[0] === "cubic-bezier")
          return ew(e);
    }
  return typeof e == "function" ? e : null;
};
function RP(e) {
  var t, r = () => null, i = !1, u = null, c = (f) => {
    if (!i) {
      if (Array.isArray(f)) {
        if (!f.length)
          return;
        var d = f, [v, ...m] = d;
        if (typeof v == "number") {
          u = e.setTimeout(c.bind(null, m), v);
          return;
        }
        c(v), u = e.setTimeout(c.bind(null, m));
        return;
      }
      typeof f == "string" && (t = f, r(t)), typeof f == "object" && (t = f, r(t)), typeof f == "function" && f();
    }
  };
  return {
    stop: () => {
      i = !0;
    },
    start: (f) => {
      i = !1, u && (u(), u = null), c(f);
    },
    subscribe: (f) => (r = f, () => {
      r = () => null;
    }),
    getTimeoutController: () => e
  };
}
class PP {
  setTimeout(t) {
    var r = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : 0, i = performance.now(), u = null, c = (f) => {
      f - i >= r ? t(f) : typeof requestAnimationFrame == "function" && (u = requestAnimationFrame(c));
    };
    return u = requestAnimationFrame(c), () => {
      u != null && cancelAnimationFrame(u);
    };
  }
}
function UP() {
  return RP(new PP());
}
var IP = /* @__PURE__ */ w.createContext(UP);
function LP(e, t) {
  var r = w.useContext(IP);
  return w.useMemo(() => t ?? r(e), [e, t, r]);
}
var kP = {
  begin: 0,
  duration: 1e3,
  easing: "ease",
  isActive: !0,
  canBegin: !0,
  onAnimationEnd: () => {
  },
  onAnimationStart: () => {
  }
}, tw = {
  t: 0
}, Ep = {
  t: 1
};
function hy(e) {
  var t = Fa(e, kP), {
    isActive: r,
    canBegin: i,
    duration: u,
    easing: c,
    begin: f,
    onAnimationEnd: d,
    onAnimationStart: v,
    children: m
  } = t, g = sP(), p = r === "auto" ? !f0.isSsr && !g : r, y = LP(t.animationId, t.animationManager), [_, S] = w.useState(p ? tw : Ep), x = w.useRef(null);
  return w.useEffect(() => {
    p || S(Ep);
  }, [p]), w.useEffect(() => {
    if (!p || !i)
      return Ds;
    var E = TP(tw, Ep, zP(c), u, S, y.getTimeoutController()), A = () => {
      x.current = E();
    };
    return y.start([v, f, A, u, d]), () => {
      y.stop(), x.current && x.current(), d();
    };
  }, [p, i, u, c, f, v, d, y]), m(_.t);
}
function vy(e) {
  var t = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : "animation-", r = w.useRef(ms(t)), i = w.useRef(e);
  return i.current !== e && (r.current = ms(t), i.current = e), r.current;
}
var HP = ["radius"], BP = ["radius"], nw, rw, aw, iw, lw, uw, ow, cw, sw, fw;
function dw(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var i = Object.getOwnPropertySymbols(e);
    t && (i = i.filter(function(u) {
      return Object.getOwnPropertyDescriptor(e, u).enumerable;
    })), r.push.apply(r, i);
  }
  return r;
}
function hw(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? dw(Object(r), !0).forEach(function(i) {
      $P(e, i, r[i]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : dw(Object(r)).forEach(function(i) {
      Object.defineProperty(e, i, Object.getOwnPropertyDescriptor(r, i));
    });
  }
  return e;
}
function $P(e, t, r) {
  return (t = qP(t)) in e ? Object.defineProperty(e, t, { value: r, enumerable: !0, configurable: !0, writable: !0 }) : e[t] = r, e;
}
function qP(e) {
  var t = GP(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function GP(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var i = r.call(e, t);
    if (typeof i != "object") return i;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
function _h() {
  return _h = Object.assign ? Object.assign.bind() : function(e) {
    for (var t = 1; t < arguments.length; t++) {
      var r = arguments[t];
      for (var i in r) ({}).hasOwnProperty.call(r, i) && (e[i] = r[i]);
    }
    return e;
  }, _h.apply(null, arguments);
}
function vw(e, t) {
  if (e == null) return {};
  var r, i, u = YP(e, t);
  if (Object.getOwnPropertySymbols) {
    var c = Object.getOwnPropertySymbols(e);
    for (i = 0; i < c.length; i++) r = c[i], t.indexOf(r) === -1 && {}.propertyIsEnumerable.call(e, r) && (u[r] = e[r]);
  }
  return u;
}
function YP(e, t) {
  if (e == null) return {};
  var r = {};
  for (var i in e) if ({}.hasOwnProperty.call(e, i)) {
    if (t.indexOf(i) !== -1) continue;
    r[i] = e[i];
  }
  return r;
}
function sa(e, t) {
  return t || (t = e.slice(0)), Object.freeze(Object.defineProperties(e, { raw: { value: Object.freeze(t) } }));
}
var mw = (e, t, r, i, u) => {
  var c = qi(r), f = qi(i), d = Math.min(Math.abs(c) / 2, Math.abs(f) / 2), v = f >= 0 ? 1 : -1, m = c >= 0 ? 1 : -1, g = f >= 0 && c >= 0 || f < 0 && c < 0 ? 1 : 0, p;
  if (d > 0 && Array.isArray(u)) {
    for (var y = [0, 0, 0, 0], _ = 0, S = 4; _ < S; _++) {
      var x, E = (x = u[_]) !== null && x !== void 0 ? x : 0;
      y[_] = E > d ? d : E;
    }
    p = Ct(nw || (nw = sa(["M", ",", ""])), e, t + v * y[0]), y[0] > 0 && (p += Ct(rw || (rw = sa(["A ", ",", ",0,0,", ",", ",", ""])), y[0], y[0], g, e + m * y[0], t)), p += Ct(aw || (aw = sa(["L ", ",", ""])), e + r - m * y[1], t), y[1] > 0 && (p += Ct(iw || (iw = sa(["A ", ",", ",0,0,", `,
        `, ",", ""])), y[1], y[1], g, e + r, t + v * y[1])), p += Ct(lw || (lw = sa(["L ", ",", ""])), e + r, t + i - v * y[2]), y[2] > 0 && (p += Ct(uw || (uw = sa(["A ", ",", ",0,0,", `,
        `, ",", ""])), y[2], y[2], g, e + r - m * y[2], t + i)), p += Ct(ow || (ow = sa(["L ", ",", ""])), e + m * y[3], t + i), y[3] > 0 && (p += Ct(cw || (cw = sa(["A ", ",", ",0,0,", `,
        `, ",", ""])), y[3], y[3], g, e, t + i - v * y[3])), p += "Z";
  } else if (d > 0 && u === +u && u > 0) {
    var A = Math.min(d, u);
    p = Ct(sw || (sw = sa(["M ", ",", `
            A `, ",", ",0,0,", ",", ",", `
            L `, ",", `
            A `, ",", ",0,0,", ",", ",", `
            L `, ",", `
            A `, ",", ",0,0,", ",", ",", `
            L `, ",", `
            A `, ",", ",0,0,", ",", ",", " Z"])), e, t + v * A, A, A, g, e + m * A, t, e + r - m * A, t, A, A, g, e + r, t + v * A, e + r, t + i - v * A, A, A, g, e + r - m * A, t + i, e + m * A, t + i, A, A, g, e, t + i - v * A);
  } else
    p = Ct(fw || (fw = sa(["M ", ",", " h ", " v ", " h ", " Z"])), e, t, r, i, -r);
  return p;
}, pw = {
  x: 0,
  y: 0,
  width: 0,
  height: 0,
  radius: 0,
  isAnimationActive: !1,
  isUpdateAnimationActive: !1,
  animationBegin: 0,
  animationDuration: 1500,
  animationEasing: "ease"
}, VP = (e) => {
  var t = Fa(e, pw), r = w.useRef(null), [i, u] = w.useState(-1);
  w.useEffect(() => {
    if (r.current && r.current.getTotalLength)
      try {
        var ie = r.current.getTotalLength();
        ie && u(ie);
      } catch {
      }
  }, []);
  var {
    x: c,
    y: f,
    width: d,
    height: v,
    radius: m,
    className: g
  } = t, {
    animationEasing: p,
    animationDuration: y,
    animationBegin: _,
    isAnimationActive: S,
    isUpdateAnimationActive: x
  } = t, E = w.useRef(d), A = w.useRef(v), C = w.useRef(c), N = w.useRef(f), R = w.useMemo(() => ({
    x: c,
    y: f,
    width: d,
    height: v,
    radius: m
  }), [c, f, d, v, m]), D = vy(R, "rectangle-");
  if (c !== +c || f !== +f || d !== +d || v !== +v || d === 0 || v === 0)
    return null;
  var M = Sn("recharts-rectangle", g);
  if (!x) {
    var P = Xr(t), {
      radius: $
    } = P, X = vw(P, HP);
    return /* @__PURE__ */ w.createElement("path", _h({}, X, {
      x: qi(c),
      y: qi(f),
      width: qi(d),
      height: qi(v),
      radius: typeof m == "number" ? m : void 0,
      className: M,
      d: mw(c, f, d, v, m)
    }));
  }
  var F = E.current, J = A.current, G = C.current, se = N.current, fe = "0px ".concat(i === -1 ? 1 : i, "px"), ve = "".concat(i, "px ").concat(i, "px"), W = jT(["strokeDasharray"], y, typeof p == "string" ? p : pw.animationEasing);
  return /* @__PURE__ */ w.createElement(hy, {
    animationId: D,
    key: D,
    canBegin: i > 0,
    duration: y,
    easing: p,
    isActive: x,
    begin: _
  }, (ie) => {
    var ce = Yr(F, d, ie), _e = Yr(J, v, ie), ue = Yr(G, c, ie), De = Yr(se, f, ie);
    r.current && (E.current = ce, A.current = _e, C.current = ue, N.current = De);
    var it;
    S ? ie > 0 ? it = {
      transition: W,
      strokeDasharray: ve
    } : it = {
      strokeDasharray: fe
    } : it = {
      strokeDasharray: ve
    };
    var ht = Xr(t), {
      radius: z
    } = ht, te = vw(ht, BP);
    return /* @__PURE__ */ w.createElement("path", _h({}, te, {
      radius: typeof m == "number" ? m : void 0,
      className: M,
      d: mw(ue, De, ce, _e, m),
      ref: r,
      style: hw(hw({}, it), t.style)
    }));
  });
};
function gw(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var i = Object.getOwnPropertySymbols(e);
    t && (i = i.filter(function(u) {
      return Object.getOwnPropertyDescriptor(e, u).enumerable;
    })), r.push.apply(r, i);
  }
  return r;
}
function yw(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? gw(Object(r), !0).forEach(function(i) {
      KP(e, i, r[i]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : gw(Object(r)).forEach(function(i) {
      Object.defineProperty(e, i, Object.getOwnPropertyDescriptor(r, i));
    });
  }
  return e;
}
function KP(e, t, r) {
  return (t = XP(t)) in e ? Object.defineProperty(e, t, { value: r, enumerable: !0, configurable: !0, writable: !0 }) : e[t] = r, e;
}
function XP(e) {
  var t = ZP(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function ZP(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var i = r.call(e, t);
    if (typeof i != "object") return i;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
var xh = Math.PI / 180, QP = (e) => e * 180 / Math.PI, xn = (e, t, r, i) => ({
  x: e + Math.cos(-xh * i) * r,
  y: t + Math.sin(-xh * i) * r
}), UT = function(t, r) {
  var i = arguments.length > 2 && arguments[2] !== void 0 ? arguments[2] : {
    top: 0,
    right: 0,
    bottom: 0,
    left: 0
  };
  return Math.min(Math.abs(t - (i.left || 0) - (i.right || 0)), Math.abs(r - (i.top || 0) - (i.bottom || 0))) / 2;
}, FP = (e, t) => {
  var {
    x: r,
    y: i
  } = e, {
    x: u,
    y: c
  } = t;
  return Math.sqrt((r - u) ** 2 + (i - c) ** 2);
}, JP = (e, t) => {
  var {
    x: r,
    y: i
  } = e, {
    cx: u,
    cy: c
  } = t, f = FP({
    x: r,
    y: i
  }, {
    x: u,
    y: c
  });
  if (f <= 0)
    return {
      radius: f,
      angle: 0
    };
  var d = (r - u) / f, v = Math.acos(d);
  return i > c && (v = 2 * Math.PI - v), {
    radius: f,
    angle: QP(v),
    angleInRadian: v
  };
}, WP = (e) => {
  var {
    startAngle: t,
    endAngle: r
  } = e, i = Math.floor(t / 360), u = Math.floor(r / 360), c = Math.min(i, u);
  return {
    startAngle: t - c * 360,
    endAngle: r - c * 360
  };
}, e8 = (e, t) => {
  var {
    startAngle: r,
    endAngle: i
  } = t, u = Math.floor(r / 360), c = Math.floor(i / 360), f = Math.min(u, c);
  return e + f * 360;
}, t8 = (e, t) => {
  var {
    relativeX: r,
    relativeY: i
  } = e, {
    radius: u,
    angle: c
  } = JP({
    x: r,
    y: i
  }, t), {
    innerRadius: f,
    outerRadius: d
  } = t;
  if (u < f || u > d || u === 0)
    return null;
  var {
    startAngle: v,
    endAngle: m
  } = WP(t), g = c, p;
  if (v <= m) {
    for (; g > m; )
      g -= 360;
    for (; g < v; )
      g += 360;
    p = g >= v && g <= m;
  } else {
    for (; g > v; )
      g -= 360;
    for (; g < m; )
      g += 360;
    p = g >= m && g <= v;
  }
  return p ? yw(yw({}, t), {}, {
    radius: u,
    angle: e8(g, t)
  }) : null;
}, bw, _w, xw, Sw, ww, Ow, Ew;
function Ag() {
  return Ag = Object.assign ? Object.assign.bind() : function(e) {
    for (var t = 1; t < arguments.length; t++) {
      var r = arguments[t];
      for (var i in r) ({}).hasOwnProperty.call(r, i) && (e[i] = r[i]);
    }
    return e;
  }, Ag.apply(null, arguments);
}
function Fl(e, t) {
  return t || (t = e.slice(0)), Object.freeze(Object.defineProperties(e, { raw: { value: Object.freeze(t) } }));
}
var n8 = (e, t) => {
  var r = Bn(t - e), i = Math.min(Math.abs(t - e), 359.999);
  return r * i;
}, jd = (e) => {
  var {
    cx: t,
    cy: r,
    radius: i,
    angle: u,
    sign: c,
    isExternal: f,
    cornerRadius: d,
    cornerIsExternal: v
  } = e, m = d * (f ? 1 : -1) + i, g = Math.asin(d / m) / xh, p = v ? u : u + c * g, y = xn(t, r, m, p), _ = xn(t, r, i, p), S = v ? u - c * g : u, x = xn(t, r, m * Math.cos(g * xh), S);
  return {
    center: y,
    circleTangency: _,
    lineTangency: x,
    theta: g
  };
}, IT = (e) => {
  var {
    cx: t,
    cy: r,
    innerRadius: i,
    outerRadius: u,
    startAngle: c,
    endAngle: f
  } = e, d = n8(c, f), v = c + d, m = xn(t, r, u, c), g = xn(t, r, u, v), p = Ct(bw || (bw = Fl(["M ", ",", `
    A `, ",", `,0,
    `, ",", `,
    `, ",", `
  `])), m.x, m.y, u, u, +(Math.abs(d) > 180), +(c > v), g.x, g.y);
  if (i > 0) {
    var y = xn(t, r, i, c), _ = xn(t, r, i, v);
    p += Ct(_w || (_w = Fl(["L ", ",", `
            A `, ",", `,0,
            `, ",", `,
            `, ",", " Z"])), _.x, _.y, i, i, +(Math.abs(d) > 180), +(c <= v), y.x, y.y);
  } else
    p += Ct(xw || (xw = Fl(["L ", ",", " Z"])), t, r);
  return p;
}, r8 = (e) => {
  var {
    cx: t,
    cy: r,
    innerRadius: i,
    outerRadius: u,
    cornerRadius: c,
    forceCornerRadius: f,
    cornerIsExternal: d,
    startAngle: v,
    endAngle: m
  } = e, g = Bn(m - v), {
    circleTangency: p,
    lineTangency: y,
    theta: _
  } = jd({
    cx: t,
    cy: r,
    radius: u,
    angle: v,
    sign: g,
    cornerRadius: c,
    cornerIsExternal: d
  }), {
    circleTangency: S,
    lineTangency: x,
    theta: E
  } = jd({
    cx: t,
    cy: r,
    radius: u,
    angle: m,
    sign: -g,
    cornerRadius: c,
    cornerIsExternal: d
  }), A = d ? Math.abs(v - m) : Math.abs(v - m) - _ - E;
  if (A < 0)
    return f ? Ct(Sw || (Sw = Fl(["M ", ",", `
        a`, ",", ",0,0,1,", `,0
        a`, ",", ",0,0,1,", `,0
      `])), y.x, y.y, c, c, c * 2, c, c, -c * 2) : IT({
      cx: t,
      cy: r,
      innerRadius: i,
      outerRadius: u,
      startAngle: v,
      endAngle: m
    });
  var C = Ct(ww || (ww = Fl(["M ", ",", `
    A`, ",", ",0,0,", ",", ",", `
    A`, ",", ",0,", ",", ",", ",", `
    A`, ",", ",0,0,", ",", ",", `
  `])), y.x, y.y, c, c, +(g < 0), p.x, p.y, u, u, +(A > 180), +(g < 0), S.x, S.y, c, c, +(g < 0), x.x, x.y);
  if (i > 0) {
    var {
      circleTangency: N,
      lineTangency: R,
      theta: D
    } = jd({
      cx: t,
      cy: r,
      radius: i,
      angle: v,
      sign: g,
      isExternal: !0,
      cornerRadius: c,
      cornerIsExternal: d
    }), {
      circleTangency: M,
      lineTangency: P,
      theta: $
    } = jd({
      cx: t,
      cy: r,
      radius: i,
      angle: m,
      sign: -g,
      isExternal: !0,
      cornerRadius: c,
      cornerIsExternal: d
    }), X = d ? Math.abs(v - m) : Math.abs(v - m) - D - $;
    if (X < 0 && c === 0)
      return "".concat(C, "L").concat(t, ",").concat(r, "Z");
    C += Ct(Ow || (Ow = Fl(["L", ",", `
      A`, ",", ",0,0,", ",", ",", `
      A`, ",", ",0,", ",", ",", ",", `
      A`, ",", ",0,0,", ",", ",", "Z"])), P.x, P.y, c, c, +(g < 0), M.x, M.y, i, i, +(X > 180), +(g > 0), N.x, N.y, c, c, +(g < 0), R.x, R.y);
  } else
    C += Ct(Ew || (Ew = Fl(["L", ",", "Z"])), t, r);
  return C;
}, a8 = {
  cx: 0,
  cy: 0,
  innerRadius: 0,
  outerRadius: 0,
  startAngle: 0,
  endAngle: 0,
  cornerRadius: 0,
  forceCornerRadius: !1,
  cornerIsExternal: !1
}, i8 = (e) => {
  var t = Fa(e, a8), {
    cx: r,
    cy: i,
    innerRadius: u,
    outerRadius: c,
    cornerRadius: f,
    forceCornerRadius: d,
    cornerIsExternal: v,
    startAngle: m,
    endAngle: g,
    className: p
  } = t;
  if (c < u || m === g)
    return null;
  var y = Sn("recharts-sector", p), _ = c - u, S = ar(f, _, 0, !0), x;
  return S > 0 && Math.abs(m - g) < 360 ? x = r8({
    cx: r,
    cy: i,
    innerRadius: u,
    outerRadius: c,
    cornerRadius: Math.min(S, _ / 2),
    forceCornerRadius: d,
    cornerIsExternal: v,
    startAngle: m,
    endAngle: g
  }) : x = IT({
    cx: r,
    cy: i,
    innerRadius: u,
    outerRadius: c,
    startAngle: m,
    endAngle: g
  }), /* @__PURE__ */ w.createElement("path", Ag({}, Xr(t), {
    className: y,
    d: x
  }));
};
function l8(e) {
  return ey(e) ? NaN : Number(e);
}
function Ap(e) {
  return e ? (e = l8(e), e === 1 / 0 || e === -1 / 0 ? (e < 0 ? -1 : 1) * Number.MAX_VALUE : e === e ? e : 0) : e === 0 ? e : 0;
}
function LT(e, t, r) {
  r && typeof r != "number" && ug(e, t, r) && (t = r = void 0), e = Ap(e), t === void 0 ? (t = e, e = 0) : t = Ap(t), r = r === void 0 ? e < t ? 1 : -1 : Ap(r);
  const i = Math.max(Math.ceil((t - e) / (r || 1)), 0), u = new Array(i);
  for (let c = 0; c < i; c++)
    u[c] = e, e += r;
  return u;
}
var nl = (e) => e.chartData, my = q([nl], (e) => {
  var t = e.chartData != null ? e.chartData.length - 1 : 0;
  return {
    chartData: e.chartData,
    computedData: e.computedData,
    dataEndIndex: t,
    dataStartIndex: 0
  };
}), kT = (e, t, r, i) => i ? my(e) : nl(e);
function ga(e) {
  if (Array.isArray(e) && e.length === 2) {
    var [t, r] = e;
    if (at(t) && at(r))
      return !0;
  }
  return !1;
}
function Aw(e, t, r) {
  return r ? e : [Math.min(e[0], t[0]), Math.max(e[1], t[1])];
}
function HT(e, t) {
  if (t && typeof e != "function" && Array.isArray(e) && e.length === 2) {
    var [r, i] = e, u, c;
    if (at(r))
      u = r;
    else if (typeof r == "function")
      return;
    if (at(i))
      c = i;
    else if (typeof i == "function")
      return;
    var f = [u, c];
    if (ga(f))
      return f;
  }
}
function u8(e, t, r) {
  if (!(!r && t == null)) {
    if (typeof e == "function" && t != null)
      try {
        var i = e(t, r);
        if (ga(i))
          return Aw(i, t, r);
      } catch {
      }
    if (Array.isArray(e) && e.length === 2) {
      var [u, c] = e, f, d;
      if (u === "auto")
        t != null && (f = Math.min(...t));
      else if (Ve(u))
        f = u;
      else if (typeof u == "function")
        try {
          t != null && (f = u(t?.[0]));
        } catch {
        }
      else if (typeof u == "string" && CS.test(u)) {
        var v = CS.exec(u);
        if (v == null || v[1] == null || t == null)
          f = void 0;
        else {
          var m = +v[1];
          f = t[0] - m;
        }
      } else
        f = t?.[0];
      if (c === "auto")
        t != null && (d = Math.max(...t));
      else if (Ve(c))
        d = c;
      else if (typeof c == "function")
        try {
          t != null && (d = c(t?.[1]));
        } catch {
        }
      else if (typeof c == "string" && MS.test(c)) {
        var g = MS.exec(c);
        if (g == null || g[1] == null || t == null)
          d = void 0;
        else {
          var p = +g[1];
          d = t[1] + p;
        }
      } else
        d = t?.[1];
      var y = [f, d];
      if (ga(y))
        return t == null ? y : Aw(y, t, r);
    }
  }
}
var Go = 1e9, o8 = {
  // These values must be integers within the stated ranges (inclusive).
  // Most of these values can be changed during run-time using `Decimal.config`.
  // The maximum number of significant digits of the result of a calculation or base conversion.
  // E.g. `Decimal.config({ precision: 20 });`
  precision: 20,
  // 1 to MAX_DIGITS
  // The rounding mode used by default by `toInteger`, `toDecimalPlaces`, `toExponential`,
  // `toFixed`, `toPrecision` and `toSignificantDigits`.
  //
  // ROUND_UP         0 Away from zero.
  // ROUND_DOWN       1 Towards zero.
  // ROUND_CEIL       2 Towards +Infinity.
  // ROUND_FLOOR      3 Towards -Infinity.
  // ROUND_HALF_UP    4 Towards nearest neighbour. If equidistant, up.
  // ROUND_HALF_DOWN  5 Towards nearest neighbour. If equidistant, down.
  // ROUND_HALF_EVEN  6 Towards nearest neighbour. If equidistant, towards even neighbour.
  // ROUND_HALF_CEIL  7 Towards nearest neighbour. If equidistant, towards +Infinity.
  // ROUND_HALF_FLOOR 8 Towards nearest neighbour. If equidistant, towards -Infinity.
  //
  // E.g.
  // `Decimal.rounding = 4;`
  // `Decimal.rounding = Decimal.ROUND_HALF_UP;`
  rounding: 4,
  // 0 to 8
  // The exponent value at and beneath which `toString` returns exponential notation.
  // JavaScript numbers: -7
  toExpNeg: -7,
  // 0 to -MAX_E
  // The exponent value at and above which `toString` returns exponential notation.
  // JavaScript numbers: 21
  toExpPos: 21,
  // 0 to MAX_E
  // The natural logarithm of 10.
  // 115 digits
  LN10: "2.302585092994045684017991454684364207601101488628772976033327900967572609677352480235997205089598298341967784042286"
}, gy, bt = !0, Nr = "[DecimalError] ", tu = Nr + "Invalid argument: ", py = Nr + "Exponent out of range: ", Yo = Math.floor, Xl = Math.pow, c8 = /^(\d+(\.\d*)?|\.\d+)(e[+-]?\d+)?$/i, rr, Wt = 1e7, pt = 7, BT = 9007199254740991, Sh = Yo(BT / pt), he = {};
he.absoluteValue = he.abs = function() {
  var e = new this.constructor(this);
  return e.s && (e.s = 1), e;
};
he.comparedTo = he.cmp = function(e) {
  var t, r, i, u, c = this;
  if (e = new c.constructor(e), c.s !== e.s) return c.s || -e.s;
  if (c.e !== e.e) return c.e > e.e ^ c.s < 0 ? 1 : -1;
  for (i = c.d.length, u = e.d.length, t = 0, r = i < u ? i : u; t < r; ++t)
    if (c.d[t] !== e.d[t]) return c.d[t] > e.d[t] ^ c.s < 0 ? 1 : -1;
  return i === u ? 0 : i > u ^ c.s < 0 ? 1 : -1;
};
he.decimalPlaces = he.dp = function() {
  var e = this, t = e.d.length - 1, r = (t - e.e) * pt;
  if (t = e.d[t], t) for (; t % 10 == 0; t /= 10) r--;
  return r < 0 ? 0 : r;
};
he.dividedBy = he.div = function(e) {
  return qa(this, new this.constructor(e));
};
he.dividedToIntegerBy = he.idiv = function(e) {
  var t = this, r = t.constructor;
  return ot(qa(t, new r(e), 0, 1), r.precision);
};
he.equals = he.eq = function(e) {
  return !this.cmp(e);
};
he.exponent = function() {
  return Bt(this);
};
he.greaterThan = he.gt = function(e) {
  return this.cmp(e) > 0;
};
he.greaterThanOrEqualTo = he.gte = function(e) {
  return this.cmp(e) >= 0;
};
he.isInteger = he.isint = function() {
  return this.e > this.d.length - 2;
};
he.isNegative = he.isneg = function() {
  return this.s < 0;
};
he.isPositive = he.ispos = function() {
  return this.s > 0;
};
he.isZero = function() {
  return this.s === 0;
};
he.lessThan = he.lt = function(e) {
  return this.cmp(e) < 0;
};
he.lessThanOrEqualTo = he.lte = function(e) {
  return this.cmp(e) < 1;
};
he.logarithm = he.log = function(e) {
  var t, r = this, i = r.constructor, u = i.precision, c = u + 5;
  if (e === void 0)
    e = new i(10);
  else if (e = new i(e), e.s < 1 || e.eq(rr)) throw Error(Nr + "NaN");
  if (r.s < 1) throw Error(Nr + (r.s ? "NaN" : "-Infinity"));
  return r.eq(rr) ? new i(0) : (bt = !1, t = qa(ws(r, c), ws(e, c), c), bt = !0, ot(t, u));
};
he.minus = he.sub = function(e) {
  var t = this;
  return e = new t.constructor(e), t.s == e.s ? GT(t, e) : $T(t, (e.s = -e.s, e));
};
he.modulo = he.mod = function(e) {
  var t, r = this, i = r.constructor, u = i.precision;
  if (e = new i(e), !e.s) throw Error(Nr + "NaN");
  return r.s ? (bt = !1, t = qa(r, e, 0, 1).times(e), bt = !0, r.minus(t)) : ot(new i(r), u);
};
he.naturalExponential = he.exp = function() {
  return qT(this);
};
he.naturalLogarithm = he.ln = function() {
  return ws(this);
};
he.negated = he.neg = function() {
  var e = new this.constructor(this);
  return e.s = -e.s || 0, e;
};
he.plus = he.add = function(e) {
  var t = this;
  return e = new t.constructor(e), t.s == e.s ? $T(t, e) : GT(t, (e.s = -e.s, e));
};
he.precision = he.sd = function(e) {
  var t, r, i, u = this;
  if (e !== void 0 && e !== !!e && e !== 1 && e !== 0) throw Error(tu + e);
  if (t = Bt(u) + 1, i = u.d.length - 1, r = i * pt + 1, i = u.d[i], i) {
    for (; i % 10 == 0; i /= 10) r--;
    for (i = u.d[0]; i >= 10; i /= 10) r++;
  }
  return e && t > r ? t : r;
};
he.squareRoot = he.sqrt = function() {
  var e, t, r, i, u, c, f, d = this, v = d.constructor;
  if (d.s < 1) {
    if (!d.s) return new v(0);
    throw Error(Nr + "NaN");
  }
  for (e = Bt(d), bt = !1, u = Math.sqrt(+d), u == 0 || u == 1 / 0 ? (t = pa(d.d), (t.length + e) % 2 == 0 && (t += "0"), u = Math.sqrt(t), e = Yo((e + 1) / 2) - (e < 0 || e % 2), u == 1 / 0 ? t = "5e" + e : (t = u.toExponential(), t = t.slice(0, t.indexOf("e") + 1) + e), i = new v(t)) : i = new v(u.toString()), r = v.precision, u = f = r + 3; ; )
    if (c = i, i = c.plus(qa(d, c, f + 2)).times(0.5), pa(c.d).slice(0, f) === (t = pa(i.d)).slice(0, f)) {
      if (t = t.slice(f - 3, f + 1), u == f && t == "4999") {
        if (ot(c, r + 1, 0), c.times(c).eq(d)) {
          i = c;
          break;
        }
      } else if (t != "9999")
        break;
      f += 4;
    }
  return bt = !0, ot(i, r);
};
he.times = he.mul = function(e) {
  var t, r, i, u, c, f, d, v, m, g = this, p = g.constructor, y = g.d, _ = (e = new p(e)).d;
  if (!g.s || !e.s) return new p(0);
  for (e.s *= g.s, r = g.e + e.e, v = y.length, m = _.length, v < m && (c = y, y = _, _ = c, f = v, v = m, m = f), c = [], f = v + m, i = f; i--; ) c.push(0);
  for (i = m; --i >= 0; ) {
    for (t = 0, u = v + i; u > i; )
      d = c[u] + _[i] * y[u - i - 1] + t, c[u--] = d % Wt | 0, t = d / Wt | 0;
    c[u] = (c[u] + t) % Wt | 0;
  }
  for (; !c[--f]; ) c.pop();
  return t ? ++r : c.shift(), e.d = c, e.e = r, bt ? ot(e, p.precision) : e;
};
he.toDecimalPlaces = he.todp = function(e, t) {
  var r = this, i = r.constructor;
  return r = new i(r), e === void 0 ? r : (xa(e, 0, Go), t === void 0 ? t = i.rounding : xa(t, 0, 8), ot(r, e + Bt(r) + 1, t));
};
he.toExponential = function(e, t) {
  var r, i = this, u = i.constructor;
  return e === void 0 ? r = su(i, !0) : (xa(e, 0, Go), t === void 0 ? t = u.rounding : xa(t, 0, 8), i = ot(new u(i), e + 1, t), r = su(i, !0, e + 1)), r;
};
he.toFixed = function(e, t) {
  var r, i, u = this, c = u.constructor;
  return e === void 0 ? su(u) : (xa(e, 0, Go), t === void 0 ? t = c.rounding : xa(t, 0, 8), i = ot(new c(u), e + Bt(u) + 1, t), r = su(i.abs(), !1, e + Bt(i) + 1), u.isneg() && !u.isZero() ? "-" + r : r);
};
he.toInteger = he.toint = function() {
  var e = this, t = e.constructor;
  return ot(new t(e), Bt(e) + 1, t.rounding);
};
he.toNumber = function() {
  return +this;
};
he.toPower = he.pow = function(e) {
  var t, r, i, u, c, f, d = this, v = d.constructor, m = 12, g = +(e = new v(e));
  if (!e.s) return new v(rr);
  if (d = new v(d), !d.s) {
    if (e.s < 1) throw Error(Nr + "Infinity");
    return d;
  }
  if (d.eq(rr)) return d;
  if (i = v.precision, e.eq(rr)) return ot(d, i);
  if (t = e.e, r = e.d.length - 1, f = t >= r, c = d.s, f) {
    if ((r = g < 0 ? -g : g) <= BT) {
      for (u = new v(rr), t = Math.ceil(i / pt + 4), bt = !1; r % 2 && (u = u.times(d), Cw(u.d, t)), r = Yo(r / 2), r !== 0; )
        d = d.times(d), Cw(d.d, t);
      return bt = !0, e.s < 0 ? new v(rr).div(u) : ot(u, i);
    }
  } else if (c < 0) throw Error(Nr + "NaN");
  return c = c < 0 && e.d[Math.max(t, r)] & 1 ? -1 : 1, d.s = 1, bt = !1, u = e.times(ws(d, i + m)), bt = !0, u = qT(u), u.s = c, u;
};
he.toPrecision = function(e, t) {
  var r, i, u = this, c = u.constructor;
  return e === void 0 ? (r = Bt(u), i = su(u, r <= c.toExpNeg || r >= c.toExpPos)) : (xa(e, 1, Go), t === void 0 ? t = c.rounding : xa(t, 0, 8), u = ot(new c(u), e, t), r = Bt(u), i = su(u, e <= r || r <= c.toExpNeg, e)), i;
};
he.toSignificantDigits = he.tosd = function(e, t) {
  var r = this, i = r.constructor;
  return e === void 0 ? (e = i.precision, t = i.rounding) : (xa(e, 1, Go), t === void 0 ? t = i.rounding : xa(t, 0, 8)), ot(new i(r), e, t);
};
he.toString = he.valueOf = he.val = he.toJSON = he[/* @__PURE__ */ Symbol.for("nodejs.util.inspect.custom")] = function() {
  var e = this, t = Bt(e), r = e.constructor;
  return su(e, t <= r.toExpNeg || t >= r.toExpPos);
};
function $T(e, t) {
  var r, i, u, c, f, d, v, m, g = e.constructor, p = g.precision;
  if (!e.s || !t.s)
    return t.s || (t = new g(e)), bt ? ot(t, p) : t;
  if (v = e.d, m = t.d, f = e.e, u = t.e, v = v.slice(), c = f - u, c) {
    for (c < 0 ? (i = v, c = -c, d = m.length) : (i = m, u = f, d = v.length), f = Math.ceil(p / pt), d = f > d ? f + 1 : d + 1, c > d && (c = d, i.length = 1), i.reverse(); c--; ) i.push(0);
    i.reverse();
  }
  for (d = v.length, c = m.length, d - c < 0 && (c = d, i = m, m = v, v = i), r = 0; c; )
    r = (v[--c] = v[c] + m[c] + r) / Wt | 0, v[c] %= Wt;
  for (r && (v.unshift(r), ++u), d = v.length; v[--d] == 0; ) v.pop();
  return t.d = v, t.e = u, bt ? ot(t, p) : t;
}
function xa(e, t, r) {
  if (e !== ~~e || e < t || e > r)
    throw Error(tu + e);
}
function pa(e) {
  var t, r, i, u = e.length - 1, c = "", f = e[0];
  if (u > 0) {
    for (c += f, t = 1; t < u; t++)
      i = e[t] + "", r = pt - i.length, r && (c += Hi(r)), c += i;
    f = e[t], i = f + "", r = pt - i.length, r && (c += Hi(r));
  } else if (f === 0)
    return "0";
  for (; f % 10 === 0; ) f /= 10;
  return c + f;
}
var qa = /* @__PURE__ */ (function() {
  function e(i, u) {
    var c, f = 0, d = i.length;
    for (i = i.slice(); d--; )
      c = i[d] * u + f, i[d] = c % Wt | 0, f = c / Wt | 0;
    return f && i.unshift(f), i;
  }
  function t(i, u, c, f) {
    var d, v;
    if (c != f)
      v = c > f ? 1 : -1;
    else
      for (d = v = 0; d < c; d++)
        if (i[d] != u[d]) {
          v = i[d] > u[d] ? 1 : -1;
          break;
        }
    return v;
  }
  function r(i, u, c) {
    for (var f = 0; c--; )
      i[c] -= f, f = i[c] < u[c] ? 1 : 0, i[c] = f * Wt + i[c] - u[c];
    for (; !i[0] && i.length > 1; ) i.shift();
  }
  return function(i, u, c, f) {
    var d, v, m, g, p, y, _, S, x, E, A, C, N, R, D, M, P, $, X = i.constructor, F = i.s == u.s ? 1 : -1, J = i.d, G = u.d;
    if (!i.s) return new X(i);
    if (!u.s) throw Error(Nr + "Division by zero");
    for (v = i.e - u.e, P = G.length, D = J.length, _ = new X(F), S = _.d = [], m = 0; G[m] == (J[m] || 0); ) ++m;
    if (G[m] > (J[m] || 0) && --v, c == null ? C = c = X.precision : f ? C = c + (Bt(i) - Bt(u)) + 1 : C = c, C < 0) return new X(0);
    if (C = C / pt + 2 | 0, m = 0, P == 1)
      for (g = 0, G = G[0], C++; (m < D || g) && C--; m++)
        N = g * Wt + (J[m] || 0), S[m] = N / G | 0, g = N % G | 0;
    else {
      for (g = Wt / (G[0] + 1) | 0, g > 1 && (G = e(G, g), J = e(J, g), P = G.length, D = J.length), R = P, x = J.slice(0, P), E = x.length; E < P; ) x[E++] = 0;
      $ = G.slice(), $.unshift(0), M = G[0], G[1] >= Wt / 2 && ++M;
      do
        g = 0, d = t(G, x, P, E), d < 0 ? (A = x[0], P != E && (A = A * Wt + (x[1] || 0)), g = A / M | 0, g > 1 ? (g >= Wt && (g = Wt - 1), p = e(G, g), y = p.length, E = x.length, d = t(p, x, y, E), d == 1 && (g--, r(p, P < y ? $ : G, y))) : (g == 0 && (d = g = 1), p = G.slice()), y = p.length, y < E && p.unshift(0), r(x, p, E), d == -1 && (E = x.length, d = t(G, x, P, E), d < 1 && (g++, r(x, P < E ? $ : G, E))), E = x.length) : d === 0 && (g++, x = [0]), S[m++] = g, d && x[0] ? x[E++] = J[R] || 0 : (x = [J[R]], E = 1);
      while ((R++ < D || x[0] !== void 0) && C--);
    }
    return S[0] || S.shift(), _.e = v, ot(_, f ? c + Bt(_) + 1 : c);
  };
})();
function qT(e, t) {
  var r, i, u, c, f, d, v = 0, m = 0, g = e.constructor, p = g.precision;
  if (Bt(e) > 16) throw Error(py + Bt(e));
  if (!e.s) return new g(rr);
  for (bt = !1, d = p, f = new g(0.03125); e.abs().gte(0.1); )
    e = e.times(f), m += 5;
  for (i = Math.log(Xl(2, m)) / Math.LN10 * 2 + 5 | 0, d += i, r = u = c = new g(rr), g.precision = d; ; ) {
    if (u = ot(u.times(e), d), r = r.times(++v), f = c.plus(qa(u, r, d)), pa(f.d).slice(0, d) === pa(c.d).slice(0, d)) {
      for (; m--; ) c = ot(c.times(c), d);
      return g.precision = p, t == null ? (bt = !0, ot(c, p)) : c;
    }
    c = f;
  }
}
function Bt(e) {
  for (var t = e.e * pt, r = e.d[0]; r >= 10; r /= 10) t++;
  return t;
}
function Tp(e, t, r) {
  if (t > e.LN10.sd())
    throw bt = !0, r && (e.precision = r), Error(Nr + "LN10 precision limit exceeded");
  return ot(new e(e.LN10), t);
}
function Hi(e) {
  for (var t = ""; e--; ) t += "0";
  return t;
}
function ws(e, t) {
  var r, i, u, c, f, d, v, m, g, p = 1, y = 10, _ = e, S = _.d, x = _.constructor, E = x.precision;
  if (_.s < 1) throw Error(Nr + (_.s ? "NaN" : "-Infinity"));
  if (_.eq(rr)) return new x(0);
  if (t == null ? (bt = !1, m = E) : m = t, _.eq(10))
    return t == null && (bt = !0), Tp(x, m);
  if (m += y, x.precision = m, r = pa(S), i = r.charAt(0), c = Bt(_), Math.abs(c) < 15e14) {
    for (; i < 7 && i != 1 || i == 1 && r.charAt(1) > 3; )
      _ = _.times(e), r = pa(_.d), i = r.charAt(0), p++;
    c = Bt(_), i > 1 ? (_ = new x("0." + r), c++) : _ = new x(i + "." + r.slice(1));
  } else
    return v = Tp(x, m + 2, E).times(c + ""), _ = ws(new x(i + "." + r.slice(1)), m - y).plus(v), x.precision = E, t == null ? (bt = !0, ot(_, E)) : _;
  for (d = f = _ = qa(_.minus(rr), _.plus(rr), m), g = ot(_.times(_), m), u = 3; ; ) {
    if (f = ot(f.times(g), m), v = d.plus(qa(f, new x(u), m)), pa(v.d).slice(0, m) === pa(d.d).slice(0, m))
      return d = d.times(2), c !== 0 && (d = d.plus(Tp(x, m + 2, E).times(c + ""))), d = qa(d, new x(p), m), x.precision = E, t == null ? (bt = !0, ot(d, E)) : d;
    d = v, u += 2;
  }
}
function Tw(e, t) {
  var r, i, u;
  for ((r = t.indexOf(".")) > -1 && (t = t.replace(".", "")), (i = t.search(/e/i)) > 0 ? (r < 0 && (r = i), r += +t.slice(i + 1), t = t.substring(0, i)) : r < 0 && (r = t.length), i = 0; t.charCodeAt(i) === 48; ) ++i;
  for (u = t.length; t.charCodeAt(u - 1) === 48; ) --u;
  if (t = t.slice(i, u), t) {
    if (u -= i, r = r - i - 1, e.e = Yo(r / pt), e.d = [], i = (r + 1) % pt, r < 0 && (i += pt), i < u) {
      for (i && e.d.push(+t.slice(0, i)), u -= pt; i < u; ) e.d.push(+t.slice(i, i += pt));
      t = t.slice(i), i = pt - t.length;
    } else
      i -= u;
    for (; i--; ) t += "0";
    if (e.d.push(+t), bt && (e.e > Sh || e.e < -Sh)) throw Error(py + r);
  } else
    e.s = 0, e.e = 0, e.d = [0];
  return e;
}
function ot(e, t, r) {
  var i, u, c, f, d, v, m, g, p = e.d;
  for (f = 1, c = p[0]; c >= 10; c /= 10) f++;
  if (i = t - f, i < 0)
    i += pt, u = t, m = p[g = 0];
  else {
    if (g = Math.ceil((i + 1) / pt), c = p.length, g >= c) return e;
    for (m = c = p[g], f = 1; c >= 10; c /= 10) f++;
    i %= pt, u = i - pt + f;
  }
  if (r !== void 0 && (c = Xl(10, f - u - 1), d = m / c % 10 | 0, v = t < 0 || p[g + 1] !== void 0 || m % c, v = r < 4 ? (d || v) && (r == 0 || r == (e.s < 0 ? 3 : 2)) : d > 5 || d == 5 && (r == 4 || v || r == 6 && // Check whether the digit to the left of the rounding digit is odd.
  (i > 0 ? u > 0 ? m / Xl(10, f - u) : 0 : p[g - 1]) % 10 & 1 || r == (e.s < 0 ? 8 : 7))), t < 1 || !p[0])
    return v ? (c = Bt(e), p.length = 1, t = t - c - 1, p[0] = Xl(10, (pt - t % pt) % pt), e.e = Yo(-t / pt) || 0) : (p.length = 1, p[0] = e.e = e.s = 0), e;
  if (i == 0 ? (p.length = g, c = 1, g--) : (p.length = g + 1, c = Xl(10, pt - i), p[g] = u > 0 ? (m / Xl(10, f - u) % Xl(10, u) | 0) * c : 0), v)
    for (; ; )
      if (g == 0) {
        (p[0] += c) == Wt && (p[0] = 1, ++e.e);
        break;
      } else {
        if (p[g] += c, p[g] != Wt) break;
        p[g--] = 0, c = 1;
      }
  for (i = p.length; p[--i] === 0; ) p.pop();
  if (bt && (e.e > Sh || e.e < -Sh))
    throw Error(py + Bt(e));
  return e;
}
function GT(e, t) {
  var r, i, u, c, f, d, v, m, g, p, y = e.constructor, _ = y.precision;
  if (!e.s || !t.s)
    return t.s ? t.s = -t.s : t = new y(e), bt ? ot(t, _) : t;
  if (v = e.d, p = t.d, i = t.e, m = e.e, v = v.slice(), f = m - i, f) {
    for (g = f < 0, g ? (r = v, f = -f, d = p.length) : (r = p, i = m, d = v.length), u = Math.max(Math.ceil(_ / pt), d) + 2, f > u && (f = u, r.length = 1), r.reverse(), u = f; u--; ) r.push(0);
    r.reverse();
  } else {
    for (u = v.length, d = p.length, g = u < d, g && (d = u), u = 0; u < d; u++)
      if (v[u] != p[u]) {
        g = v[u] < p[u];
        break;
      }
    f = 0;
  }
  for (g && (r = v, v = p, p = r, t.s = -t.s), d = v.length, u = p.length - d; u > 0; --u) v[d++] = 0;
  for (u = p.length; u > f; ) {
    if (v[--u] < p[u]) {
      for (c = u; c && v[--c] === 0; ) v[c] = Wt - 1;
      --v[c], v[u] += Wt;
    }
    v[u] -= p[u];
  }
  for (; v[--d] === 0; ) v.pop();
  for (; v[0] === 0; v.shift()) --i;
  return v[0] ? (t.d = v, t.e = i, bt ? ot(t, _) : t) : new y(0);
}
function su(e, t, r) {
  var i, u = Bt(e), c = pa(e.d), f = c.length;
  return t ? (r && (i = r - f) > 0 ? c = c.charAt(0) + "." + c.slice(1) + Hi(i) : f > 1 && (c = c.charAt(0) + "." + c.slice(1)), c = c + (u < 0 ? "e" : "e+") + u) : u < 0 ? (c = "0." + Hi(-u - 1) + c, r && (i = r - f) > 0 && (c += Hi(i))) : u >= f ? (c += Hi(u + 1 - f), r && (i = r - u - 1) > 0 && (c = c + "." + Hi(i))) : ((i = u + 1) < f && (c = c.slice(0, i) + "." + c.slice(i)), r && (i = r - f) > 0 && (u + 1 === f && (c += "."), c += Hi(i))), e.s < 0 ? "-" + c : c;
}
function Cw(e, t) {
  if (e.length > t)
    return e.length = t, !0;
}
function YT(e) {
  var t, r, i;
  function u(c) {
    var f = this;
    if (!(f instanceof u)) return new u(c);
    if (f.constructor = u, c instanceof u) {
      f.s = c.s, f.e = c.e, f.d = (c = c.d) ? c.slice() : c;
      return;
    }
    if (typeof c == "number") {
      if (c * 0 !== 0)
        throw Error(tu + c);
      if (c > 0)
        f.s = 1;
      else if (c < 0)
        c = -c, f.s = -1;
      else {
        f.s = 0, f.e = 0, f.d = [0];
        return;
      }
      if (c === ~~c && c < 1e7) {
        f.e = 0, f.d = [c];
        return;
      }
      return Tw(f, c.toString());
    } else if (typeof c != "string")
      throw Error(tu + c);
    if (c.charCodeAt(0) === 45 ? (c = c.slice(1), f.s = -1) : f.s = 1, c8.test(c)) Tw(f, c);
    else throw Error(tu + c);
  }
  if (u.prototype = he, u.ROUND_UP = 0, u.ROUND_DOWN = 1, u.ROUND_CEIL = 2, u.ROUND_FLOOR = 3, u.ROUND_HALF_UP = 4, u.ROUND_HALF_DOWN = 5, u.ROUND_HALF_EVEN = 6, u.ROUND_HALF_CEIL = 7, u.ROUND_HALF_FLOOR = 8, u.clone = YT, u.config = u.set = s8, e === void 0 && (e = {}), e)
    for (i = ["precision", "rounding", "toExpNeg", "toExpPos", "LN10"], t = 0; t < i.length; ) e.hasOwnProperty(r = i[t++]) || (e[r] = this[r]);
  return u.config(e), u;
}
function s8(e) {
  if (!e || typeof e != "object")
    throw Error(Nr + "Object expected");
  var t, r, i, u = [
    "precision",
    1,
    Go,
    "rounding",
    0,
    8,
    "toExpNeg",
    -1 / 0,
    0,
    "toExpPos",
    0,
    1 / 0
  ];
  for (t = 0; t < u.length; t += 3)
    if ((i = e[r = u[t]]) !== void 0)
      if (Yo(i) === i && i >= u[t + 1] && i <= u[t + 2]) this[r] = i;
      else throw Error(tu + r + ": " + i);
  if ((i = e[r = "LN10"]) !== void 0)
    if (i == Math.LN10) this[r] = new this(i);
    else throw Error(tu + r + ": " + i);
  return this;
}
var gy = YT(o8);
rr = new gy(1);
const Le = gy;
function VT(e) {
  var t;
  return e === 0 ? t = 1 : t = Math.floor(new Le(e).abs().log(10).toNumber()) + 1, t;
}
function KT(e, t, r) {
  for (var i = new Le(e), u = 0, c = []; i.lt(t) && u < 1e5; )
    c.push(i.toNumber()), i = i.add(r), u++;
  return c;
}
var XT = (e) => {
  var [t, r] = e, [i, u] = [t, r];
  return t > r && ([i, u] = [r, t]), [i, u];
}, yy = (e, t, r) => {
  if (e.lte(0))
    return new Le(0);
  var i = VT(e.toNumber()), u = new Le(10).pow(i), c = e.div(u), f = i !== 1 ? 0.05 : 0.1, d = new Le(Math.ceil(c.div(f).toNumber())).add(r).mul(f), v = d.mul(u);
  return t ? new Le(v.toNumber()) : new Le(Math.ceil(v.toNumber()));
}, ZT = (e, t, r) => {
  var i;
  if (e.lte(0))
    return new Le(0);
  var u = [1, 2, 2.5, 5], c = e.toNumber(), f = Math.floor(new Le(c).abs().log(10).toNumber()), d = new Le(10).pow(f), v = e.div(d).toNumber(), m = u.findIndex((_) => _ >= v - 1e-10);
  if (m === -1 && (d = d.mul(10), m = 0), m += r, m >= u.length) {
    var g = Math.floor(m / u.length);
    m %= u.length, d = d.mul(new Le(10).pow(g));
  }
  var p = (i = u[m]) !== null && i !== void 0 ? i : 1, y = new Le(p).mul(d);
  return t ? y : new Le(Math.ceil(y.toNumber()));
}, f8 = (e, t, r) => {
  var i = new Le(1), u = new Le(e);
  if (!u.isint() && r) {
    var c = Math.abs(e);
    c < 1 ? (i = new Le(10).pow(VT(e) - 1), u = new Le(Math.floor(u.div(i).toNumber())).mul(i)) : c > 1 && (u = new Le(Math.floor(e)));
  } else e === 0 ? u = new Le(Math.floor((t - 1) / 2)) : r || (u = new Le(Math.floor(e)));
  for (var f = Math.floor((t - 1) / 2), d = [], v = 0; v < t; v++)
    d.push(u.add(new Le(v - f).mul(i)).toNumber());
  return d;
}, QT = function(t, r, i, u) {
  var c = arguments.length > 4 && arguments[4] !== void 0 ? arguments[4] : 0, f = arguments.length > 5 && arguments[5] !== void 0 ? arguments[5] : yy;
  if (!Number.isFinite((r - t) / (i - 1)))
    return {
      step: new Le(0),
      tickMin: new Le(0),
      tickMax: new Le(0)
    };
  var d = f(new Le(r).sub(t).div(i - 1), u, c), v;
  t <= 0 && r >= 0 ? v = new Le(0) : (v = new Le(t).add(r).div(2), v = v.sub(new Le(v).mod(d)));
  var m = Math.ceil(v.sub(t).div(d).toNumber()), g = Math.ceil(new Le(r).sub(v).div(d).toNumber()), p = m + g + 1;
  return p > i ? QT(t, r, i, u, c + 1, f) : (p < i && (g = r > 0 ? g + (i - p) : g, m = r > 0 ? m : m + (i - p)), {
    step: d,
    tickMin: v.sub(new Le(m).mul(d)),
    tickMax: v.add(new Le(g).mul(d))
  });
}, Mw = function(t) {
  var [r, i] = t, u = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : 6, c = arguments.length > 2 && arguments[2] !== void 0 ? arguments[2] : !0, f = arguments.length > 3 && arguments[3] !== void 0 ? arguments[3] : "auto", d = Math.max(u, 2), [v, m] = XT([r, i]);
  if (v === -1 / 0 || m === 1 / 0) {
    var g = m === 1 / 0 ? [v, ...Array(u - 1).fill(1 / 0)] : [...Array(u - 1).fill(-1 / 0), m];
    return r > i ? g.reverse() : g;
  }
  if (v === m)
    return f8(v, u, c);
  var p = f === "snap125" ? ZT : yy, {
    step: y,
    tickMin: _,
    tickMax: S
  } = QT(v, m, d, c, 0, p), x = KT(_, S.add(new Le(0.1).mul(y)), y);
  return r > i ? x.reverse() : x;
}, Nw = function(t, r) {
  var [i, u] = t, c = arguments.length > 2 && arguments[2] !== void 0 ? arguments[2] : !0, f = arguments.length > 3 && arguments[3] !== void 0 ? arguments[3] : "auto", [d, v] = XT([i, u]);
  if (d === -1 / 0 || v === 1 / 0)
    return [i, u];
  if (d === v)
    return [d];
  var m = f === "snap125" ? ZT : yy, g = Math.max(r, 2), p = m(new Le(v).sub(d).div(g - 1), c, 0), y = [...KT(new Le(d), new Le(v), p), v];
  return c === !1 && (y = y.map((_) => Math.round(_))), i > u ? y.reverse() : y;
}, d8 = (e) => e.rootProps.barCategoryGap, ks = (e) => e.rootProps.stackOffset, FT = (e) => e.rootProps.reverseStackOrder, JT = (e) => e.options.chartName, WT = (e) => e.rootProps.syncId, h8 = (e) => e.rootProps.syncMethod, eC = (e) => e.options.eventEmitter, hu = {
  /**
   * CartesianGrid and PolarGrid
   */
  grid: -100,
  /**
   * Background of Bar and RadialBar.
   * This is not visible by default but can be enabled by setting background={true} on Bar or RadialBar.
   */
  barBackground: -50,
  /*
   * other chart elements or custom elements without specific zIndex
   * render in here, at zIndex 0
   */
  /**
   * Area, Pie, Radar, and ReferenceArea
   */
  area: 100,
  /**
   * Cursor is embedded inside Tooltip and controlled by it.
   * The Tooltip itself has a separate portal and is not included in the zIndex system;
   * Cursor is the decoration inside the chart area. CursorRectangle is a rectangle box.
   * It renders below bar so that in a stacked bar chart the cursor rectangle does not hide the other bars.
   */
  cursorRectangle: 200,
  /**
   * Bar and RadialBar
   */
  bar: 300,
  /**
   * Line and ReferenceLine, and ErrorBor
   */
  line: 400,
  /**
   * XAxis and YAxis and PolarAngleAxis and PolarRadiusAxis ticks and lines and children
   */
  axis: 500,
  /**
   * Scatter and ReferenceDot,
   * and Dots of Line and Area and Radar if they have dot=true
   */
  scatter: 600,
  /**
   * Hovering over a Bar or RadialBar renders a highlight rectangle
   */
  activeBar: 1e3,
  /**
   * Cursor is embedded inside Tooltip and controlled by it.
   * The Tooltip itself has a separate portal and is not included in the zIndex system;
   * Cursor is the decoration inside the chart area, usually a cross or a box.
   * CursorLine is a line cursor rendered in Line, Area, Scatter, Radar charts.
   * It renders above the Line and Scatter so that it is always visible.
   * It renders below active dot so that the dot is always visible and shows the current point.
   * We're also assuming that the active dot is small enough that it does not fully cover the cursor line.
   *
   * This also applies to the radial cursor in RadialBarChart.
   */
  cursorLine: 1100,
  /**
   * Hovering over a Point in Line, Area, Scatter, Radar renders a highlight dot
   */
  activeDot: 1200,
  /**
   * LabelList and Label, including Axis labels
   */
  label: 2e3
}, Bl = {
  allowDecimals: !1,
  // if I set this to false then Tooltip synchronisation stops working in Radar, wtf
  allowDataOverflow: !1,
  angleAxisId: 0,
  reversed: !1,
  scale: "auto",
  tick: !0,
  type: "auto"
}, fa = {
  allowDataOverflow: !1,
  allowDecimals: !1,
  allowDuplicatedCategory: !0,
  includeHidden: !1,
  radiusAxisId: 0,
  reversed: !1,
  scale: "auto",
  tick: !0,
  tickCount: 5,
  type: "auto"
}, d0 = (e, t) => {
  if (!(!e || !t))
    return e != null && e.reversed ? [t[1], t[0]] : t;
};
function tC(e, t, r) {
  if (r !== "auto")
    return r;
  if (e != null)
    return el(e, t) ? "category" : "number";
}
function Dw(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var i = Object.getOwnPropertySymbols(e);
    t && (i = i.filter(function(u) {
      return Object.getOwnPropertyDescriptor(e, u).enumerable;
    })), r.push.apply(r, i);
  }
  return r;
}
function wh(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? Dw(Object(r), !0).forEach(function(i) {
      v8(e, i, r[i]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : Dw(Object(r)).forEach(function(i) {
      Object.defineProperty(e, i, Object.getOwnPropertyDescriptor(r, i));
    });
  }
  return e;
}
function v8(e, t, r) {
  return (t = m8(t)) in e ? Object.defineProperty(e, t, { value: r, enumerable: !0, configurable: !0, writable: !0 }) : e[t] = r, e;
}
function m8(e) {
  var t = p8(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function p8(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var i = r.call(e, t);
    if (typeof i != "object") return i;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
var jw = {
  allowDataOverflow: Bl.allowDataOverflow,
  allowDecimals: Bl.allowDecimals,
  allowDuplicatedCategory: !1,
  // defaultPolarAngleAxisProps.allowDuplicatedCategory has it set to true but the actual axis rendering ignores the prop because reasons,
  dataKey: void 0,
  domain: void 0,
  id: Bl.angleAxisId,
  includeHidden: !1,
  name: void 0,
  reversed: Bl.reversed,
  scale: Bl.scale,
  tick: Bl.tick,
  tickCount: void 0,
  ticks: void 0,
  type: Bl.type,
  unit: void 0,
  niceTicks: "auto"
}, zw = {
  allowDataOverflow: fa.allowDataOverflow,
  allowDecimals: fa.allowDecimals,
  allowDuplicatedCategory: fa.allowDuplicatedCategory,
  dataKey: void 0,
  domain: void 0,
  id: fa.radiusAxisId,
  includeHidden: fa.includeHidden,
  name: void 0,
  reversed: fa.reversed,
  scale: fa.scale,
  tick: fa.tick,
  tickCount: fa.tickCount,
  ticks: void 0,
  type: fa.type,
  unit: void 0,
  niceTicks: "auto"
}, g8 = (e, t) => {
  if (t != null)
    return e.polarAxis.angleAxis[t];
}, by = q([g8, ST], (e, t) => {
  var r;
  if (e != null)
    return e;
  var i = (r = tC(t, "angleAxis", jw.type)) !== null && r !== void 0 ? r : "category";
  return wh(wh({}, jw), {}, {
    type: i
  });
}), y8 = (e, t) => e.polarAxis.radiusAxis[t], _y = q([y8, ST], (e, t) => {
  var r;
  if (e != null)
    return e;
  var i = (r = tC(t, "radiusAxis", zw.type)) !== null && r !== void 0 ? r : "category";
  return wh(wh({}, zw), {}, {
    type: i
  });
}), h0 = (e) => e.polarOptions, xy = q([Ja, Wa, gn], UT), nC = q([h0, xy], (e, t) => {
  if (e != null)
    return ar(e.innerRadius, t, 0);
}), rC = q([h0, xy], (e, t) => {
  if (e != null)
    return ar(e.outerRadius, t, t * 0.8);
}), b8 = (e) => {
  if (e == null)
    return [0, 0];
  var {
    startAngle: t,
    endAngle: r
  } = e;
  return [t, r];
}, aC = q([h0], b8);
q([by, aC], d0);
var iC = q([xy, nC, rC], (e, t, r) => {
  if (!(e == null || t == null || r == null))
    return [t, r];
});
q([_y, iC], d0);
var lC = q([_t, h0, nC, rC, Ja, Wa], (e, t, r, i, u, c) => {
  if (!(e !== "centric" && e !== "radial" || t == null || r == null || i == null)) {
    var {
      cx: f,
      cy: d,
      startAngle: v,
      endAngle: m
    } = t;
    return {
      cx: ar(f, u, u / 2),
      cy: ar(d, c, c / 2),
      innerRadius: r,
      outerRadius: i,
      startAngle: v,
      endAngle: m,
      clockWise: !1
      // this property look useful, why not use it?
    };
  }
}), Ot = (e, t) => t, Hs = (e, t, r) => r;
function uC(e) {
  return e?.id;
}
function oC(e, t, r) {
  var {
    chartData: i = []
  } = t, {
    allowDuplicatedCategory: u,
    dataKey: c
  } = r, f = /* @__PURE__ */ new Map();
  return e.forEach((d) => {
    var v, m = (v = d.data) !== null && v !== void 0 ? v : i;
    if (!(m == null || m.length === 0)) {
      var g = uC(d);
      m.forEach((p, y) => {
        var _ = c == null || u ? y : String(Mt(p, c, null)), S = Mt(p, d.dataKey, 0), x;
        f.has(_) ? x = f.get(_) : x = {}, Object.assign(x, {
          [g]: S
        }), f.set(_, x);
      });
    }
  }), Array.from(f.values());
}
function Sy(e) {
  return "stackId" in e && e.stackId != null && e.dataKey != null;
}
var v0 = (e, t) => e === t ? !0 : e == null || t == null ? !1 : e[0] === t[0] && e[1] === t[1];
function m0(e, t) {
  return Array.isArray(e) && Array.isArray(t) && e.length === 0 && t.length === 0 ? !0 : e === t;
}
function _8(e, t) {
  if (e.length === t.length) {
    for (var r = 0; r < e.length; r++)
      if (e[r] !== t[r])
        return !1;
    return !0;
  }
  return !1;
}
var tn = (e) => {
  var t = _t(e);
  return t === "horizontal" ? "xAxis" : t === "vertical" ? "yAxis" : t === "centric" ? "angleAxis" : "radiusAxis";
}, Vo = (e) => e.tooltip.settings.axisId;
function wy(e) {
  if (e != null) {
    var t = e.ticks, r = e.bandwidth, i = e.range(), u = [Math.min(...i), Math.max(...i)];
    return {
      domain: () => e.domain(),
      range: (function(c) {
        function f() {
          return c.apply(this, arguments);
        }
        return f.toString = function() {
          return c.toString();
        }, f;
      })(() => u),
      rangeMin: () => u[0],
      rangeMax: () => u[1],
      isInRange(c) {
        var f = u[0], d = u[1];
        return f <= d ? c >= f && c <= d : c >= d && c <= f;
      },
      bandwidth: r ? () => r.call(e) : void 0,
      ticks: t ? (c) => t.call(e, c) : void 0,
      map: (c, f) => {
        var d = e(c);
        if (d != null) {
          if (e.bandwidth && f !== null && f !== void 0 && f.position) {
            var v = e.bandwidth();
            switch (f.position) {
              case "middle":
                d += v / 2;
                break;
              case "end":
                d += v;
                break;
            }
          }
          return d;
        }
      }
    };
  }
}
var cC = (e, t) => {
  if (t != null)
    switch (e) {
      case "linear": {
        if (!ga(t)) {
          for (var r, i, u = 0; u < t.length; u++) {
            var c = t[u];
            at(c) && ((r === void 0 || c < r) && (r = c), (i === void 0 || c > i) && (i = c));
          }
          return r !== void 0 && i !== void 0 ? [r, i] : void 0;
        }
        return t;
      }
      default:
        return t;
    }
};
function Gi(e, t) {
  return e == null || t == null ? NaN : e < t ? -1 : e > t ? 1 : e >= t ? 0 : NaN;
}
function x8(e, t) {
  return e == null || t == null ? NaN : t < e ? -1 : t > e ? 1 : t >= e ? 0 : NaN;
}
function Oy(e) {
  let t, r, i;
  e.length !== 2 ? (t = Gi, r = (d, v) => Gi(e(d), v), i = (d, v) => e(d) - v) : (t = e === Gi || e === x8 ? e : S8, r = e, i = e);
  function u(d, v, m = 0, g = d.length) {
    if (m < g) {
      if (t(v, v) !== 0) return g;
      do {
        const p = m + g >>> 1;
        r(d[p], v) < 0 ? m = p + 1 : g = p;
      } while (m < g);
    }
    return m;
  }
  function c(d, v, m = 0, g = d.length) {
    if (m < g) {
      if (t(v, v) !== 0) return g;
      do {
        const p = m + g >>> 1;
        r(d[p], v) <= 0 ? m = p + 1 : g = p;
      } while (m < g);
    }
    return m;
  }
  function f(d, v, m = 0, g = d.length) {
    const p = u(d, v, m, g - 1);
    return p > m && i(d[p - 1], v) > -i(d[p], v) ? p - 1 : p;
  }
  return { left: u, center: f, right: c };
}
function S8() {
  return 0;
}
function sC(e) {
  return e === null ? NaN : +e;
}
function* w8(e, t) {
  for (let r of e)
    r != null && (r = +r) >= r && (yield r);
}
const O8 = Oy(Gi), Bs = O8.right;
Oy(sC).center;
class Rw extends Map {
  constructor(t, r = T8) {
    if (super(), Object.defineProperties(this, { _intern: { value: /* @__PURE__ */ new Map() }, _key: { value: r } }), t != null) for (const [i, u] of t) this.set(i, u);
  }
  get(t) {
    return super.get(Pw(this, t));
  }
  has(t) {
    return super.has(Pw(this, t));
  }
  set(t, r) {
    return super.set(E8(this, t), r);
  }
  delete(t) {
    return super.delete(A8(this, t));
  }
}
function Pw({ _intern: e, _key: t }, r) {
  const i = t(r);
  return e.has(i) ? e.get(i) : r;
}
function E8({ _intern: e, _key: t }, r) {
  const i = t(r);
  return e.has(i) ? e.get(i) : (e.set(i, r), r);
}
function A8({ _intern: e, _key: t }, r) {
  const i = t(r);
  return e.has(i) && (r = e.get(i), e.delete(i)), r;
}
function T8(e) {
  return e !== null && typeof e == "object" ? e.valueOf() : e;
}
function C8(e = Gi) {
  if (e === Gi) return fC;
  if (typeof e != "function") throw new TypeError("compare is not a function");
  return (t, r) => {
    const i = e(t, r);
    return i || i === 0 ? i : (e(r, r) === 0) - (e(t, t) === 0);
  };
}
function fC(e, t) {
  return (e == null || !(e >= e)) - (t == null || !(t >= t)) || (e < t ? -1 : e > t ? 1 : 0);
}
const M8 = Math.sqrt(50), N8 = Math.sqrt(10), D8 = Math.sqrt(2);
function Oh(e, t, r) {
  const i = (t - e) / Math.max(0, r), u = Math.floor(Math.log10(i)), c = i / Math.pow(10, u), f = c >= M8 ? 10 : c >= N8 ? 5 : c >= D8 ? 2 : 1;
  let d, v, m;
  return u < 0 ? (m = Math.pow(10, -u) / f, d = Math.round(e * m), v = Math.round(t * m), d / m < e && ++d, v / m > t && --v, m = -m) : (m = Math.pow(10, u) * f, d = Math.round(e / m), v = Math.round(t / m), d * m < e && ++d, v * m > t && --v), v < d && 0.5 <= r && r < 2 ? Oh(e, t, r * 2) : [d, v, m];
}
function Tg(e, t, r) {
  if (t = +t, e = +e, r = +r, !(r > 0)) return [];
  if (e === t) return [e];
  const i = t < e, [u, c, f] = i ? Oh(t, e, r) : Oh(e, t, r);
  if (!(c >= u)) return [];
  const d = c - u + 1, v = new Array(d);
  if (i)
    if (f < 0) for (let m = 0; m < d; ++m) v[m] = (c - m) / -f;
    else for (let m = 0; m < d; ++m) v[m] = (c - m) * f;
  else if (f < 0) for (let m = 0; m < d; ++m) v[m] = (u + m) / -f;
  else for (let m = 0; m < d; ++m) v[m] = (u + m) * f;
  return v;
}
function Cg(e, t, r) {
  return t = +t, e = +e, r = +r, Oh(e, t, r)[2];
}
function Mg(e, t, r) {
  t = +t, e = +e, r = +r;
  const i = t < e, u = i ? Cg(t, e, r) : Cg(e, t, r);
  return (i ? -1 : 1) * (u < 0 ? 1 / -u : u);
}
function Uw(e, t) {
  let r;
  for (const i of e)
    i != null && (r < i || r === void 0 && i >= i) && (r = i);
  return r;
}
function Iw(e, t) {
  let r;
  for (const i of e)
    i != null && (r > i || r === void 0 && i >= i) && (r = i);
  return r;
}
function dC(e, t, r = 0, i = 1 / 0, u) {
  if (t = Math.floor(t), r = Math.floor(Math.max(0, r)), i = Math.floor(Math.min(e.length - 1, i)), !(r <= t && t <= i)) return e;
  for (u = u === void 0 ? fC : C8(u); i > r; ) {
    if (i - r > 600) {
      const v = i - r + 1, m = t - r + 1, g = Math.log(v), p = 0.5 * Math.exp(2 * g / 3), y = 0.5 * Math.sqrt(g * p * (v - p) / v) * (m - v / 2 < 0 ? -1 : 1), _ = Math.max(r, Math.floor(t - m * p / v + y)), S = Math.min(i, Math.floor(t + (v - m) * p / v + y));
      dC(e, t, _, S, u);
    }
    const c = e[t];
    let f = r, d = i;
    for (rs(e, r, t), u(e[i], c) > 0 && rs(e, r, i); f < d; ) {
      for (rs(e, f, d), ++f, --d; u(e[f], c) < 0; ) ++f;
      for (; u(e[d], c) > 0; ) --d;
    }
    u(e[r], c) === 0 ? rs(e, r, d) : (++d, rs(e, d, i)), d <= t && (r = d + 1), t <= d && (i = d - 1);
  }
  return e;
}
function rs(e, t, r) {
  const i = e[t];
  e[t] = e[r], e[r] = i;
}
function j8(e, t, r) {
  if (e = Float64Array.from(w8(e)), !(!(i = e.length) || isNaN(t = +t))) {
    if (t <= 0 || i < 2) return Iw(e);
    if (t >= 1) return Uw(e);
    var i, u = (i - 1) * t, c = Math.floor(u), f = Uw(dC(e, c).subarray(0, c + 1)), d = Iw(e.subarray(c + 1));
    return f + (d - f) * (u - c);
  }
}
function z8(e, t, r = sC) {
  if (!(!(i = e.length) || isNaN(t = +t))) {
    if (t <= 0 || i < 2) return +r(e[0], 0, e);
    if (t >= 1) return +r(e[i - 1], i - 1, e);
    var i, u = (i - 1) * t, c = Math.floor(u), f = +r(e[c], c, e), d = +r(e[c + 1], c + 1, e);
    return f + (d - f) * (u - c);
  }
}
function R8(e, t, r) {
  e = +e, t = +t, r = (u = arguments.length) < 2 ? (t = e, e = 0, 1) : u < 3 ? 1 : +r;
  for (var i = -1, u = Math.max(0, Math.ceil((t - e) / r)) | 0, c = new Array(u); ++i < u; )
    c[i] = e + i * r;
  return c;
}
function Ko(e, t, r) {
  e.prototype = t.prototype = r, r.constructor = e;
}
function $s(e, t) {
  var r = Object.create(e.prototype);
  for (var i in t) r[i] = t[i];
  return r;
}
function rl() {
}
var fu = 0.7, Io = 1 / fu, To = "\\s*([+-]?\\d+)\\s*", Os = "\\s*([+-]?(?:\\d*\\.)?\\d+(?:[eE][+-]?\\d+)?)\\s*", ya = "\\s*([+-]?(?:\\d*\\.)?\\d+(?:[eE][+-]?\\d+)?)%\\s*", P8 = /^#([0-9a-f]{3,8})$/, U8 = new RegExp(`^rgb\\(${To},${To},${To}\\)$`), I8 = new RegExp(`^rgb\\(${ya},${ya},${ya}\\)$`), L8 = new RegExp(`^rgba\\(${To},${To},${To},${Os}\\)$`), k8 = new RegExp(`^rgba\\(${ya},${ya},${ya},${Os}\\)$`), H8 = new RegExp(`^hsl\\(${Os},${ya},${ya}\\)$`), B8 = new RegExp(`^hsla\\(${Os},${ya},${ya},${Os}\\)$`), Lw = {
  aliceblue: 15792383,
  antiquewhite: 16444375,
  aqua: 65535,
  aquamarine: 8388564,
  azure: 15794175,
  beige: 16119260,
  bisque: 16770244,
  black: 0,
  blanchedalmond: 16772045,
  blue: 255,
  blueviolet: 9055202,
  brown: 10824234,
  burlywood: 14596231,
  cadetblue: 6266528,
  chartreuse: 8388352,
  chocolate: 13789470,
  coral: 16744272,
  cornflowerblue: 6591981,
  cornsilk: 16775388,
  crimson: 14423100,
  cyan: 65535,
  darkblue: 139,
  darkcyan: 35723,
  darkgoldenrod: 12092939,
  darkgray: 11119017,
  darkgreen: 25600,
  darkgrey: 11119017,
  darkkhaki: 12433259,
  darkmagenta: 9109643,
  darkolivegreen: 5597999,
  darkorange: 16747520,
  darkorchid: 10040012,
  darkred: 9109504,
  darksalmon: 15308410,
  darkseagreen: 9419919,
  darkslateblue: 4734347,
  darkslategray: 3100495,
  darkslategrey: 3100495,
  darkturquoise: 52945,
  darkviolet: 9699539,
  deeppink: 16716947,
  deepskyblue: 49151,
  dimgray: 6908265,
  dimgrey: 6908265,
  dodgerblue: 2003199,
  firebrick: 11674146,
  floralwhite: 16775920,
  forestgreen: 2263842,
  fuchsia: 16711935,
  gainsboro: 14474460,
  ghostwhite: 16316671,
  gold: 16766720,
  goldenrod: 14329120,
  gray: 8421504,
  green: 32768,
  greenyellow: 11403055,
  grey: 8421504,
  honeydew: 15794160,
  hotpink: 16738740,
  indianred: 13458524,
  indigo: 4915330,
  ivory: 16777200,
  khaki: 15787660,
  lavender: 15132410,
  lavenderblush: 16773365,
  lawngreen: 8190976,
  lemonchiffon: 16775885,
  lightblue: 11393254,
  lightcoral: 15761536,
  lightcyan: 14745599,
  lightgoldenrodyellow: 16448210,
  lightgray: 13882323,
  lightgreen: 9498256,
  lightgrey: 13882323,
  lightpink: 16758465,
  lightsalmon: 16752762,
  lightseagreen: 2142890,
  lightskyblue: 8900346,
  lightslategray: 7833753,
  lightslategrey: 7833753,
  lightsteelblue: 11584734,
  lightyellow: 16777184,
  lime: 65280,
  limegreen: 3329330,
  linen: 16445670,
  magenta: 16711935,
  maroon: 8388608,
  mediumaquamarine: 6737322,
  mediumblue: 205,
  mediumorchid: 12211667,
  mediumpurple: 9662683,
  mediumseagreen: 3978097,
  mediumslateblue: 8087790,
  mediumspringgreen: 64154,
  mediumturquoise: 4772300,
  mediumvioletred: 13047173,
  midnightblue: 1644912,
  mintcream: 16121850,
  mistyrose: 16770273,
  moccasin: 16770229,
  navajowhite: 16768685,
  navy: 128,
  oldlace: 16643558,
  olive: 8421376,
  olivedrab: 7048739,
  orange: 16753920,
  orangered: 16729344,
  orchid: 14315734,
  palegoldenrod: 15657130,
  palegreen: 10025880,
  paleturquoise: 11529966,
  palevioletred: 14381203,
  papayawhip: 16773077,
  peachpuff: 16767673,
  peru: 13468991,
  pink: 16761035,
  plum: 14524637,
  powderblue: 11591910,
  purple: 8388736,
  rebeccapurple: 6697881,
  red: 16711680,
  rosybrown: 12357519,
  royalblue: 4286945,
  saddlebrown: 9127187,
  salmon: 16416882,
  sandybrown: 16032864,
  seagreen: 3050327,
  seashell: 16774638,
  sienna: 10506797,
  silver: 12632256,
  skyblue: 8900331,
  slateblue: 6970061,
  slategray: 7372944,
  slategrey: 7372944,
  snow: 16775930,
  springgreen: 65407,
  steelblue: 4620980,
  tan: 13808780,
  teal: 32896,
  thistle: 14204888,
  tomato: 16737095,
  turquoise: 4251856,
  violet: 15631086,
  wheat: 16113331,
  white: 16777215,
  whitesmoke: 16119285,
  yellow: 16776960,
  yellowgreen: 10145074
};
Ko(rl, Es, {
  copy(e) {
    return Object.assign(new this.constructor(), this, e);
  },
  displayable() {
    return this.rgb().displayable();
  },
  hex: kw,
  // Deprecated! Use color.formatHex.
  formatHex: kw,
  formatHex8: $8,
  formatHsl: q8,
  formatRgb: Hw,
  toString: Hw
});
function kw() {
  return this.rgb().formatHex();
}
function $8() {
  return this.rgb().formatHex8();
}
function q8() {
  return hC(this).formatHsl();
}
function Hw() {
  return this.rgb().formatRgb();
}
function Es(e) {
  var t, r;
  return e = (e + "").trim().toLowerCase(), (t = P8.exec(e)) ? (r = t[1].length, t = parseInt(t[1], 16), r === 6 ? Bw(t) : r === 3 ? new en(t >> 8 & 15 | t >> 4 & 240, t >> 4 & 15 | t & 240, (t & 15) << 4 | t & 15, 1) : r === 8 ? zd(t >> 24 & 255, t >> 16 & 255, t >> 8 & 255, (t & 255) / 255) : r === 4 ? zd(t >> 12 & 15 | t >> 8 & 240, t >> 8 & 15 | t >> 4 & 240, t >> 4 & 15 | t & 240, ((t & 15) << 4 | t & 15) / 255) : null) : (t = U8.exec(e)) ? new en(t[1], t[2], t[3], 1) : (t = I8.exec(e)) ? new en(t[1] * 255 / 100, t[2] * 255 / 100, t[3] * 255 / 100, 1) : (t = L8.exec(e)) ? zd(t[1], t[2], t[3], t[4]) : (t = k8.exec(e)) ? zd(t[1] * 255 / 100, t[2] * 255 / 100, t[3] * 255 / 100, t[4]) : (t = H8.exec(e)) ? Gw(t[1], t[2] / 100, t[3] / 100, 1) : (t = B8.exec(e)) ? Gw(t[1], t[2] / 100, t[3] / 100, t[4]) : Lw.hasOwnProperty(e) ? Bw(Lw[e]) : e === "transparent" ? new en(NaN, NaN, NaN, 0) : null;
}
function Bw(e) {
  return new en(e >> 16 & 255, e >> 8 & 255, e & 255, 1);
}
function zd(e, t, r, i) {
  return i <= 0 && (e = t = r = NaN), new en(e, t, r, i);
}
function Ey(e) {
  return e instanceof rl || (e = Es(e)), e ? (e = e.rgb(), new en(e.r, e.g, e.b, e.opacity)) : new en();
}
function Ng(e, t, r, i) {
  return arguments.length === 1 ? Ey(e) : new en(e, t, r, i ?? 1);
}
function en(e, t, r, i) {
  this.r = +e, this.g = +t, this.b = +r, this.opacity = +i;
}
Ko(en, Ng, $s(rl, {
  brighter(e) {
    return e = e == null ? Io : Math.pow(Io, e), new en(this.r * e, this.g * e, this.b * e, this.opacity);
  },
  darker(e) {
    return e = e == null ? fu : Math.pow(fu, e), new en(this.r * e, this.g * e, this.b * e, this.opacity);
  },
  rgb() {
    return this;
  },
  clamp() {
    return new en(nu(this.r), nu(this.g), nu(this.b), Eh(this.opacity));
  },
  displayable() {
    return -0.5 <= this.r && this.r < 255.5 && -0.5 <= this.g && this.g < 255.5 && -0.5 <= this.b && this.b < 255.5 && 0 <= this.opacity && this.opacity <= 1;
  },
  hex: $w,
  // Deprecated! Use color.formatHex.
  formatHex: $w,
  formatHex8: G8,
  formatRgb: qw,
  toString: qw
}));
function $w() {
  return `#${Jl(this.r)}${Jl(this.g)}${Jl(this.b)}`;
}
function G8() {
  return `#${Jl(this.r)}${Jl(this.g)}${Jl(this.b)}${Jl((isNaN(this.opacity) ? 1 : this.opacity) * 255)}`;
}
function qw() {
  const e = Eh(this.opacity);
  return `${e === 1 ? "rgb(" : "rgba("}${nu(this.r)}, ${nu(this.g)}, ${nu(this.b)}${e === 1 ? ")" : `, ${e})`}`;
}
function Eh(e) {
  return isNaN(e) ? 1 : Math.max(0, Math.min(1, e));
}
function nu(e) {
  return Math.max(0, Math.min(255, Math.round(e) || 0));
}
function Jl(e) {
  return e = nu(e), (e < 16 ? "0" : "") + e.toString(16);
}
function Gw(e, t, r, i) {
  return i <= 0 ? e = t = r = NaN : r <= 0 || r >= 1 ? e = t = NaN : t <= 0 && (e = NaN), new Kr(e, t, r, i);
}
function hC(e) {
  if (e instanceof Kr) return new Kr(e.h, e.s, e.l, e.opacity);
  if (e instanceof rl || (e = Es(e)), !e) return new Kr();
  if (e instanceof Kr) return e;
  e = e.rgb();
  var t = e.r / 255, r = e.g / 255, i = e.b / 255, u = Math.min(t, r, i), c = Math.max(t, r, i), f = NaN, d = c - u, v = (c + u) / 2;
  return d ? (t === c ? f = (r - i) / d + (r < i) * 6 : r === c ? f = (i - t) / d + 2 : f = (t - r) / d + 4, d /= v < 0.5 ? c + u : 2 - c - u, f *= 60) : d = v > 0 && v < 1 ? 0 : f, new Kr(f, d, v, e.opacity);
}
function Y8(e, t, r, i) {
  return arguments.length === 1 ? hC(e) : new Kr(e, t, r, i ?? 1);
}
function Kr(e, t, r, i) {
  this.h = +e, this.s = +t, this.l = +r, this.opacity = +i;
}
Ko(Kr, Y8, $s(rl, {
  brighter(e) {
    return e = e == null ? Io : Math.pow(Io, e), new Kr(this.h, this.s, this.l * e, this.opacity);
  },
  darker(e) {
    return e = e == null ? fu : Math.pow(fu, e), new Kr(this.h, this.s, this.l * e, this.opacity);
  },
  rgb() {
    var e = this.h % 360 + (this.h < 0) * 360, t = isNaN(e) || isNaN(this.s) ? 0 : this.s, r = this.l, i = r + (r < 0.5 ? r : 1 - r) * t, u = 2 * r - i;
    return new en(
      Cp(e >= 240 ? e - 240 : e + 120, u, i),
      Cp(e, u, i),
      Cp(e < 120 ? e + 240 : e - 120, u, i),
      this.opacity
    );
  },
  clamp() {
    return new Kr(Yw(this.h), Rd(this.s), Rd(this.l), Eh(this.opacity));
  },
  displayable() {
    return (0 <= this.s && this.s <= 1 || isNaN(this.s)) && 0 <= this.l && this.l <= 1 && 0 <= this.opacity && this.opacity <= 1;
  },
  formatHsl() {
    const e = Eh(this.opacity);
    return `${e === 1 ? "hsl(" : "hsla("}${Yw(this.h)}, ${Rd(this.s) * 100}%, ${Rd(this.l) * 100}%${e === 1 ? ")" : `, ${e})`}`;
  }
}));
function Yw(e) {
  return e = (e || 0) % 360, e < 0 ? e + 360 : e;
}
function Rd(e) {
  return Math.max(0, Math.min(1, e || 0));
}
function Cp(e, t, r) {
  return (e < 60 ? t + (r - t) * e / 60 : e < 180 ? r : e < 240 ? t + (r - t) * (240 - e) / 60 : t) * 255;
}
const vC = Math.PI / 180, mC = 180 / Math.PI, Ah = 18, pC = 0.96422, gC = 1, yC = 0.82521, bC = 4 / 29, Co = 6 / 29, _C = 3 * Co * Co, V8 = Co * Co * Co;
function xC(e) {
  if (e instanceof ba) return new ba(e.l, e.a, e.b, e.opacity);
  if (e instanceof Ha) return SC(e);
  e instanceof en || (e = Ey(e));
  var t = jp(e.r), r = jp(e.g), i = jp(e.b), u = Mp((0.2225045 * t + 0.7168786 * r + 0.0606169 * i) / gC), c, f;
  return t === r && r === i ? c = f = u : (c = Mp((0.4360747 * t + 0.3850649 * r + 0.1430804 * i) / pC), f = Mp((0.0139322 * t + 0.0971045 * r + 0.7141733 * i) / yC)), new ba(116 * u - 16, 500 * (c - u), 200 * (u - f), e.opacity);
}
function K8(e, t, r, i) {
  return arguments.length === 1 ? xC(e) : new ba(e, t, r, i ?? 1);
}
function ba(e, t, r, i) {
  this.l = +e, this.a = +t, this.b = +r, this.opacity = +i;
}
Ko(ba, K8, $s(rl, {
  brighter(e) {
    return new ba(this.l + Ah * (e ?? 1), this.a, this.b, this.opacity);
  },
  darker(e) {
    return new ba(this.l - Ah * (e ?? 1), this.a, this.b, this.opacity);
  },
  rgb() {
    var e = (this.l + 16) / 116, t = isNaN(this.a) ? e : e + this.a / 500, r = isNaN(this.b) ? e : e - this.b / 200;
    return t = pC * Np(t), e = gC * Np(e), r = yC * Np(r), new en(
      Dp(3.1338561 * t - 1.6168667 * e - 0.4906146 * r),
      Dp(-0.9787684 * t + 1.9161415 * e + 0.033454 * r),
      Dp(0.0719453 * t - 0.2289914 * e + 1.4052427 * r),
      this.opacity
    );
  }
}));
function Mp(e) {
  return e > V8 ? Math.pow(e, 1 / 3) : e / _C + bC;
}
function Np(e) {
  return e > Co ? e * e * e : _C * (e - bC);
}
function Dp(e) {
  return 255 * (e <= 31308e-7 ? 12.92 * e : 1.055 * Math.pow(e, 1 / 2.4) - 0.055);
}
function jp(e) {
  return (e /= 255) <= 0.04045 ? e / 12.92 : Math.pow((e + 0.055) / 1.055, 2.4);
}
function X8(e) {
  if (e instanceof Ha) return new Ha(e.h, e.c, e.l, e.opacity);
  if (e instanceof ba || (e = xC(e)), e.a === 0 && e.b === 0) return new Ha(NaN, 0 < e.l && e.l < 100 ? 0 : NaN, e.l, e.opacity);
  var t = Math.atan2(e.b, e.a) * mC;
  return new Ha(t < 0 ? t + 360 : t, Math.sqrt(e.a * e.a + e.b * e.b), e.l, e.opacity);
}
function Z8(e, t, r, i) {
  return arguments.length === 1 ? X8(e) : new Ha(e, t, r, i ?? 1);
}
function Ha(e, t, r, i) {
  this.h = +e, this.c = +t, this.l = +r, this.opacity = +i;
}
function SC(e) {
  if (isNaN(e.h)) return new ba(e.l, 0, 0, e.opacity);
  var t = e.h * vC;
  return new ba(e.l, Math.cos(t) * e.c, Math.sin(t) * e.c, e.opacity);
}
Ko(Ha, Z8, $s(rl, {
  brighter(e) {
    return new Ha(this.h, this.c, this.l + Ah * (e ?? 1), this.opacity);
  },
  darker(e) {
    return new Ha(this.h, this.c, this.l - Ah * (e ?? 1), this.opacity);
  },
  rgb() {
    return SC(this).rgb();
  }
}));
var wC = -0.14861, Ay = 1.78277, Ty = -0.29227, p0 = -0.90649, As = 1.97294, Vw = As * p0, Kw = As * Ay, Xw = Ay * Ty - p0 * wC;
function Q8(e) {
  if (e instanceof ru) return new ru(e.h, e.s, e.l, e.opacity);
  e instanceof en || (e = Ey(e));
  var t = e.r / 255, r = e.g / 255, i = e.b / 255, u = (Xw * i + Vw * t - Kw * r) / (Xw + Vw - Kw), c = i - u, f = (As * (r - u) - Ty * c) / p0, d = Math.sqrt(f * f + c * c) / (As * u * (1 - u)), v = d ? Math.atan2(f, c) * mC - 120 : NaN;
  return new ru(v < 0 ? v + 360 : v, d, u, e.opacity);
}
function Dg(e, t, r, i) {
  return arguments.length === 1 ? Q8(e) : new ru(e, t, r, i ?? 1);
}
function ru(e, t, r, i) {
  this.h = +e, this.s = +t, this.l = +r, this.opacity = +i;
}
Ko(ru, Dg, $s(rl, {
  brighter(e) {
    return e = e == null ? Io : Math.pow(Io, e), new ru(this.h, this.s, this.l * e, this.opacity);
  },
  darker(e) {
    return e = e == null ? fu : Math.pow(fu, e), new ru(this.h, this.s, this.l * e, this.opacity);
  },
  rgb() {
    var e = isNaN(this.h) ? 0 : (this.h + 120) * vC, t = +this.l, r = isNaN(this.s) ? 0 : this.s * t * (1 - t), i = Math.cos(e), u = Math.sin(e);
    return new en(
      255 * (t + r * (wC * i + Ay * u)),
      255 * (t + r * (Ty * i + p0 * u)),
      255 * (t + r * (As * i)),
      this.opacity
    );
  }
}));
var g0 = (e) => () => e;
function OC(e, t) {
  return function(r) {
    return e + r * t;
  };
}
function F8(e, t, r) {
  return e = Math.pow(e, r), t = Math.pow(t, r) - e, r = 1 / r, function(i) {
    return Math.pow(e + i * t, r);
  };
}
function J8(e, t) {
  var r = t - e;
  return r ? OC(e, r > 180 || r < -180 ? r - 360 * Math.round(r / 360) : r) : g0(isNaN(e) ? t : e);
}
function W8(e) {
  return (e = +e) == 1 ? Mo : function(t, r) {
    return r - t ? F8(t, r, e) : g0(isNaN(t) ? r : t);
  };
}
function Mo(e, t) {
  var r = t - e;
  return r ? OC(e, r) : g0(isNaN(e) ? t : e);
}
var Zw = (function e(t) {
  var r = W8(t);
  function i(u, c) {
    var f = r((u = Ng(u)).r, (c = Ng(c)).r), d = r(u.g, c.g), v = r(u.b, c.b), m = Mo(u.opacity, c.opacity);
    return function(g) {
      return u.r = f(g), u.g = d(g), u.b = v(g), u.opacity = m(g), u + "";
    };
  }
  return i.gamma = e, i;
})(1);
function eU(e, t) {
  t || (t = []);
  var r = e ? Math.min(t.length, e.length) : 0, i = t.slice(), u;
  return function(c) {
    for (u = 0; u < r; ++u) i[u] = e[u] * (1 - c) + t[u] * c;
    return i;
  };
}
function tU(e) {
  return ArrayBuffer.isView(e) && !(e instanceof DataView);
}
function nU(e, t) {
  var r = t ? t.length : 0, i = e ? Math.min(r, e.length) : 0, u = new Array(i), c = new Array(r), f;
  for (f = 0; f < i; ++f) u[f] = Xo(e[f], t[f]);
  for (; f < r; ++f) c[f] = t[f];
  return function(d) {
    for (f = 0; f < i; ++f) c[f] = u[f](d);
    return c;
  };
}
function rU(e, t) {
  var r = /* @__PURE__ */ new Date();
  return e = +e, t = +t, function(i) {
    return r.setTime(e * (1 - i) + t * i), r;
  };
}
function Th(e, t) {
  return e = +e, t = +t, function(r) {
    return e * (1 - r) + t * r;
  };
}
function aU(e, t) {
  var r = {}, i = {}, u;
  (e === null || typeof e != "object") && (e = {}), (t === null || typeof t != "object") && (t = {});
  for (u in t)
    u in e ? r[u] = Xo(e[u], t[u]) : i[u] = t[u];
  return function(c) {
    for (u in r) i[u] = r[u](c);
    return i;
  };
}
var jg = /[-+]?(?:\d+\.?\d*|\.?\d+)(?:[eE][-+]?\d+)?/g, zp = new RegExp(jg.source, "g");
function iU(e) {
  return function() {
    return e;
  };
}
function lU(e) {
  return function(t) {
    return e(t) + "";
  };
}
function uU(e, t) {
  var r = jg.lastIndex = zp.lastIndex = 0, i, u, c, f = -1, d = [], v = [];
  for (e = e + "", t = t + ""; (i = jg.exec(e)) && (u = zp.exec(t)); )
    (c = u.index) > r && (c = t.slice(r, c), d[f] ? d[f] += c : d[++f] = c), (i = i[0]) === (u = u[0]) ? d[f] ? d[f] += u : d[++f] = u : (d[++f] = null, v.push({ i: f, x: Th(i, u) })), r = zp.lastIndex;
  return r < t.length && (c = t.slice(r), d[f] ? d[f] += c : d[++f] = c), d.length < 2 ? v[0] ? lU(v[0].x) : iU(t) : (t = v.length, function(m) {
    for (var g = 0, p; g < t; ++g) d[(p = v[g]).i] = p.x(m);
    return d.join("");
  });
}
function Xo(e, t) {
  var r = typeof t, i;
  return t == null || r === "boolean" ? g0(t) : (r === "number" ? Th : r === "string" ? (i = Es(t)) ? (t = i, Zw) : uU : t instanceof Es ? Zw : t instanceof Date ? rU : tU(t) ? eU : Array.isArray(t) ? nU : typeof t.valueOf != "function" && typeof t.toString != "function" || isNaN(t) ? aU : Th)(e, t);
}
function Cy(e, t) {
  return e = +e, t = +t, function(r) {
    return Math.round(e * (1 - r) + t * r);
  };
}
var oU = 1e-12;
function Qw(e) {
  return ((e = Math.exp(e)) + 1 / e) / 2;
}
function cU(e) {
  return ((e = Math.exp(e)) - 1 / e) / 2;
}
function sU(e) {
  return ((e = Math.exp(2 * e)) - 1) / (e + 1);
}
(function e(t, r, i) {
  function u(c, f) {
    var d = c[0], v = c[1], m = c[2], g = f[0], p = f[1], y = f[2], _ = g - d, S = p - v, x = _ * _ + S * S, E, A;
    if (x < oU)
      A = Math.log(y / m) / t, E = function(P) {
        return [
          d + P * _,
          v + P * S,
          m * Math.exp(t * P * A)
        ];
      };
    else {
      var C = Math.sqrt(x), N = (y * y - m * m + i * x) / (2 * m * r * C), R = (y * y - m * m - i * x) / (2 * y * r * C), D = Math.log(Math.sqrt(N * N + 1) - N), M = Math.log(Math.sqrt(R * R + 1) - R);
      A = (M - D) / t, E = function(P) {
        var $ = P * A, X = Qw(D), F = m / (r * C) * (X * sU(t * $ + D) - cU(D));
        return [
          d + F * _,
          v + F * S,
          m * X / Qw(t * $ + D)
        ];
      };
    }
    return E.duration = Math.abs(A) * 1e3 * t / Math.SQRT2, E;
  }
  return u.rho = function(c) {
    var f = Math.max(1e-3, +c), d = f * f, v = d * d;
    return e(f, d, v);
  }, u;
})(Math.SQRT2, 2, 4);
function EC(e) {
  return (function t(r) {
    r = +r;
    function i(u, c) {
      var f = e((u = Dg(u)).h, (c = Dg(c)).h), d = Mo(u.s, c.s), v = Mo(u.l, c.l), m = Mo(u.opacity, c.opacity);
      return function(g) {
        return u.h = f(g), u.s = d(g), u.l = v(Math.pow(g, r)), u.opacity = m(g), u + "";
      };
    }
    return i.gamma = t, i;
  })(1);
}
EC(J8);
EC(Mo);
function fU(e, t) {
  t === void 0 && (t = e, e = Xo);
  for (var r = 0, i = t.length - 1, u = t[0], c = new Array(i < 0 ? 0 : i); r < i; ) c[r] = e(u, u = t[++r]);
  return function(f) {
    var d = Math.max(0, Math.min(i - 1, Math.floor(f *= i)));
    return c[d](f - d);
  };
}
function dU(e) {
  return Math.abs(e = Math.round(e)) >= 1e21 ? e.toLocaleString("en").replace(/,/g, "") : e.toString(10);
}
function Ch(e, t) {
  if (!isFinite(e) || e === 0) return null;
  var r = (e = t ? e.toExponential(t - 1) : e.toExponential()).indexOf("e"), i = e.slice(0, r);
  return [
    i.length > 1 ? i[0] + i.slice(2) : i,
    +e.slice(r + 1)
  ];
}
function Lo(e) {
  return e = Ch(Math.abs(e)), e ? e[1] : NaN;
}
function hU(e, t) {
  return function(r, i) {
    for (var u = r.length, c = [], f = 0, d = e[0], v = 0; u > 0 && d > 0 && (v + d + 1 > i && (d = Math.max(1, i - v)), c.push(r.substring(u -= d, u + d)), !((v += d + 1) > i)); )
      d = e[f = (f + 1) % e.length];
    return c.reverse().join(t);
  };
}
function vU(e) {
  return function(t) {
    return t.replace(/[0-9]/g, function(r) {
      return e[+r];
    });
  };
}
var mU = /^(?:(.)?([<>=^]))?([+\-( ])?([$#])?(0)?(\d+)?(,)?(\.\d+)?(~)?([a-z%])?$/i;
function Ts(e) {
  if (!(t = mU.exec(e))) throw new Error("invalid format: " + e);
  var t;
  return new My({
    fill: t[1],
    align: t[2],
    sign: t[3],
    symbol: t[4],
    zero: t[5],
    width: t[6],
    comma: t[7],
    precision: t[8] && t[8].slice(1),
    trim: t[9],
    type: t[10]
  });
}
Ts.prototype = My.prototype;
function My(e) {
  this.fill = e.fill === void 0 ? " " : e.fill + "", this.align = e.align === void 0 ? ">" : e.align + "", this.sign = e.sign === void 0 ? "-" : e.sign + "", this.symbol = e.symbol === void 0 ? "" : e.symbol + "", this.zero = !!e.zero, this.width = e.width === void 0 ? void 0 : +e.width, this.comma = !!e.comma, this.precision = e.precision === void 0 ? void 0 : +e.precision, this.trim = !!e.trim, this.type = e.type === void 0 ? "" : e.type + "";
}
My.prototype.toString = function() {
  return this.fill + this.align + this.sign + this.symbol + (this.zero ? "0" : "") + (this.width === void 0 ? "" : Math.max(1, this.width | 0)) + (this.comma ? "," : "") + (this.precision === void 0 ? "" : "." + Math.max(0, this.precision | 0)) + (this.trim ? "~" : "") + this.type;
};
function pU(e) {
  e: for (var t = e.length, r = 1, i = -1, u; r < t; ++r)
    switch (e[r]) {
      case ".":
        i = u = r;
        break;
      case "0":
        i === 0 && (i = r), u = r;
        break;
      default:
        if (!+e[r]) break e;
        i > 0 && (i = 0);
        break;
    }
  return i > 0 ? e.slice(0, i) + e.slice(u + 1) : e;
}
var Mh;
function gU(e, t) {
  var r = Ch(e, t);
  if (!r) return Mh = void 0, e.toPrecision(t);
  var i = r[0], u = r[1], c = u - (Mh = Math.max(-8, Math.min(8, Math.floor(u / 3))) * 3) + 1, f = i.length;
  return c === f ? i : c > f ? i + new Array(c - f + 1).join("0") : c > 0 ? i.slice(0, c) + "." + i.slice(c) : "0." + new Array(1 - c).join("0") + Ch(e, Math.max(0, t + c - 1))[0];
}
function Fw(e, t) {
  var r = Ch(e, t);
  if (!r) return e + "";
  var i = r[0], u = r[1];
  return u < 0 ? "0." + new Array(-u).join("0") + i : i.length > u + 1 ? i.slice(0, u + 1) + "." + i.slice(u + 1) : i + new Array(u - i.length + 2).join("0");
}
var Jw = {
  "%": (e, t) => (e * 100).toFixed(t),
  b: (e) => Math.round(e).toString(2),
  c: (e) => e + "",
  d: dU,
  e: (e, t) => e.toExponential(t),
  f: (e, t) => e.toFixed(t),
  g: (e, t) => e.toPrecision(t),
  o: (e) => Math.round(e).toString(8),
  p: (e, t) => Fw(e * 100, t),
  r: Fw,
  s: gU,
  X: (e) => Math.round(e).toString(16).toUpperCase(),
  x: (e) => Math.round(e).toString(16)
};
function Ww(e) {
  return e;
}
var eO = Array.prototype.map, tO = ["y", "z", "a", "f", "p", "n", "µ", "m", "", "k", "M", "G", "T", "P", "E", "Z", "Y"];
function yU(e) {
  var t = e.grouping === void 0 || e.thousands === void 0 ? Ww : hU(eO.call(e.grouping, Number), e.thousands + ""), r = e.currency === void 0 ? "" : e.currency[0] + "", i = e.currency === void 0 ? "" : e.currency[1] + "", u = e.decimal === void 0 ? "." : e.decimal + "", c = e.numerals === void 0 ? Ww : vU(eO.call(e.numerals, String)), f = e.percent === void 0 ? "%" : e.percent + "", d = e.minus === void 0 ? "−" : e.minus + "", v = e.nan === void 0 ? "NaN" : e.nan + "";
  function m(p, y) {
    p = Ts(p);
    var _ = p.fill, S = p.align, x = p.sign, E = p.symbol, A = p.zero, C = p.width, N = p.comma, R = p.precision, D = p.trim, M = p.type;
    M === "n" ? (N = !0, M = "g") : Jw[M] || (R === void 0 && (R = 12), D = !0, M = "g"), (A || _ === "0" && S === "=") && (A = !0, _ = "0", S = "=");
    var P = (y && y.prefix !== void 0 ? y.prefix : "") + (E === "$" ? r : E === "#" && /[boxX]/.test(M) ? "0" + M.toLowerCase() : ""), $ = (E === "$" ? i : /[%p]/.test(M) ? f : "") + (y && y.suffix !== void 0 ? y.suffix : ""), X = Jw[M], F = /[defgprs%]/.test(M);
    R = R === void 0 ? 6 : /[gprs]/.test(M) ? Math.max(1, Math.min(21, R)) : Math.max(0, Math.min(20, R));
    function J(G) {
      var se = P, fe = $, ve, W, ie;
      if (M === "c")
        fe = X(G) + fe, G = "";
      else {
        G = +G;
        var ce = G < 0 || 1 / G < 0;
        if (G = isNaN(G) ? v : X(Math.abs(G), R), D && (G = pU(G)), ce && +G == 0 && x !== "+" && (ce = !1), se = (ce ? x === "(" ? x : d : x === "-" || x === "(" ? "" : x) + se, fe = (M === "s" && !isNaN(G) && Mh !== void 0 ? tO[8 + Mh / 3] : "") + fe + (ce && x === "(" ? ")" : ""), F) {
          for (ve = -1, W = G.length; ++ve < W; )
            if (ie = G.charCodeAt(ve), 48 > ie || ie > 57) {
              fe = (ie === 46 ? u + G.slice(ve + 1) : G.slice(ve)) + fe, G = G.slice(0, ve);
              break;
            }
        }
      }
      N && !A && (G = t(G, 1 / 0));
      var _e = se.length + G.length + fe.length, ue = _e < C ? new Array(C - _e + 1).join(_) : "";
      switch (N && A && (G = t(ue + G, ue.length ? C - fe.length : 1 / 0), ue = ""), S) {
        case "<":
          G = se + G + fe + ue;
          break;
        case "=":
          G = se + ue + G + fe;
          break;
        case "^":
          G = ue.slice(0, _e = ue.length >> 1) + se + G + fe + ue.slice(_e);
          break;
        default:
          G = ue + se + G + fe;
          break;
      }
      return c(G);
    }
    return J.toString = function() {
      return p + "";
    }, J;
  }
  function g(p, y) {
    var _ = Math.max(-8, Math.min(8, Math.floor(Lo(y) / 3))) * 3, S = Math.pow(10, -_), x = m((p = Ts(p), p.type = "f", p), { suffix: tO[8 + _ / 3] });
    return function(E) {
      return x(S * E);
    };
  }
  return {
    format: m,
    formatPrefix: g
  };
}
var Pd, Ny, AC;
bU({
  thousands: ",",
  grouping: [3],
  currency: ["$", ""]
});
function bU(e) {
  return Pd = yU(e), Ny = Pd.format, AC = Pd.formatPrefix, Pd;
}
function _U(e) {
  return Math.max(0, -Lo(Math.abs(e)));
}
function xU(e, t) {
  return Math.max(0, Math.max(-8, Math.min(8, Math.floor(Lo(t) / 3))) * 3 - Lo(Math.abs(e)));
}
function SU(e, t) {
  return e = Math.abs(e), t = Math.abs(t) - e, Math.max(0, Lo(t) - Lo(e)) + 1;
}
const Rp = /* @__PURE__ */ new Date(), Pp = /* @__PURE__ */ new Date();
function Kt(e, t, r, i) {
  function u(c) {
    return e(c = arguments.length === 0 ? /* @__PURE__ */ new Date() : /* @__PURE__ */ new Date(+c)), c;
  }
  return u.floor = (c) => (e(c = /* @__PURE__ */ new Date(+c)), c), u.ceil = (c) => (e(c = new Date(c - 1)), t(c, 1), e(c), c), u.round = (c) => {
    const f = u(c), d = u.ceil(c);
    return c - f < d - c ? f : d;
  }, u.offset = (c, f) => (t(c = /* @__PURE__ */ new Date(+c), f == null ? 1 : Math.floor(f)), c), u.range = (c, f, d) => {
    const v = [];
    if (c = u.ceil(c), d = d == null ? 1 : Math.floor(d), !(c < f) || !(d > 0)) return v;
    let m;
    do
      v.push(m = /* @__PURE__ */ new Date(+c)), t(c, d), e(c);
    while (m < c && c < f);
    return v;
  }, u.filter = (c) => Kt((f) => {
    if (f >= f) for (; e(f), !c(f); ) f.setTime(f - 1);
  }, (f, d) => {
    if (f >= f)
      if (d < 0) for (; ++d <= 0; )
        for (; t(f, -1), !c(f); )
          ;
      else for (; --d >= 0; )
        for (; t(f, 1), !c(f); )
          ;
  }), r && (u.count = (c, f) => (Rp.setTime(+c), Pp.setTime(+f), e(Rp), e(Pp), Math.floor(r(Rp, Pp))), u.every = (c) => (c = Math.floor(c), !isFinite(c) || !(c > 0) ? null : c > 1 ? u.filter(i ? (f) => i(f) % c === 0 : (f) => u.count(0, f) % c === 0) : u)), u;
}
const Nh = Kt(() => {
}, (e, t) => {
  e.setTime(+e + t);
}, (e, t) => t - e);
Nh.every = (e) => (e = Math.floor(e), !isFinite(e) || !(e > 0) ? null : e > 1 ? Kt((t) => {
  t.setTime(Math.floor(t / e) * e);
}, (t, r) => {
  t.setTime(+t + r * e);
}, (t, r) => (r - t) / e) : Nh);
Nh.range;
const Ba = 1e3, Cr = Ba * 60, $a = Cr * 60, Ka = $a * 24, Dy = Ka * 7, nO = Ka * 30, Up = Ka * 365, Wl = Kt((e) => {
  e.setTime(e - e.getMilliseconds());
}, (e, t) => {
  e.setTime(+e + t * Ba);
}, (e, t) => (t - e) / Ba, (e) => e.getUTCSeconds());
Wl.range;
const jy = Kt((e) => {
  e.setTime(e - e.getMilliseconds() - e.getSeconds() * Ba);
}, (e, t) => {
  e.setTime(+e + t * Cr);
}, (e, t) => (t - e) / Cr, (e) => e.getMinutes());
jy.range;
const zy = Kt((e) => {
  e.setUTCSeconds(0, 0);
}, (e, t) => {
  e.setTime(+e + t * Cr);
}, (e, t) => (t - e) / Cr, (e) => e.getUTCMinutes());
zy.range;
const Ry = Kt((e) => {
  e.setTime(e - e.getMilliseconds() - e.getSeconds() * Ba - e.getMinutes() * Cr);
}, (e, t) => {
  e.setTime(+e + t * $a);
}, (e, t) => (t - e) / $a, (e) => e.getHours());
Ry.range;
const Py = Kt((e) => {
  e.setUTCMinutes(0, 0, 0);
}, (e, t) => {
  e.setTime(+e + t * $a);
}, (e, t) => (t - e) / $a, (e) => e.getUTCHours());
Py.range;
const qs = Kt(
  (e) => e.setHours(0, 0, 0, 0),
  (e, t) => e.setDate(e.getDate() + t),
  (e, t) => (t - e - (t.getTimezoneOffset() - e.getTimezoneOffset()) * Cr) / Ka,
  (e) => e.getDate() - 1
);
qs.range;
const y0 = Kt((e) => {
  e.setUTCHours(0, 0, 0, 0);
}, (e, t) => {
  e.setUTCDate(e.getUTCDate() + t);
}, (e, t) => (t - e) / Ka, (e) => e.getUTCDate() - 1);
y0.range;
const TC = Kt((e) => {
  e.setUTCHours(0, 0, 0, 0);
}, (e, t) => {
  e.setUTCDate(e.getUTCDate() + t);
}, (e, t) => (t - e) / Ka, (e) => Math.floor(e / Ka));
TC.range;
function vu(e) {
  return Kt((t) => {
    t.setDate(t.getDate() - (t.getDay() + 7 - e) % 7), t.setHours(0, 0, 0, 0);
  }, (t, r) => {
    t.setDate(t.getDate() + r * 7);
  }, (t, r) => (r - t - (r.getTimezoneOffset() - t.getTimezoneOffset()) * Cr) / Dy);
}
const b0 = vu(0), Dh = vu(1), wU = vu(2), OU = vu(3), ko = vu(4), EU = vu(5), AU = vu(6);
b0.range;
Dh.range;
wU.range;
OU.range;
ko.range;
EU.range;
AU.range;
function mu(e) {
  return Kt((t) => {
    t.setUTCDate(t.getUTCDate() - (t.getUTCDay() + 7 - e) % 7), t.setUTCHours(0, 0, 0, 0);
  }, (t, r) => {
    t.setUTCDate(t.getUTCDate() + r * 7);
  }, (t, r) => (r - t) / Dy);
}
const _0 = mu(0), jh = mu(1), TU = mu(2), CU = mu(3), Ho = mu(4), MU = mu(5), NU = mu(6);
_0.range;
jh.range;
TU.range;
CU.range;
Ho.range;
MU.range;
NU.range;
const Uy = Kt((e) => {
  e.setDate(1), e.setHours(0, 0, 0, 0);
}, (e, t) => {
  e.setMonth(e.getMonth() + t);
}, (e, t) => t.getMonth() - e.getMonth() + (t.getFullYear() - e.getFullYear()) * 12, (e) => e.getMonth());
Uy.range;
const Iy = Kt((e) => {
  e.setUTCDate(1), e.setUTCHours(0, 0, 0, 0);
}, (e, t) => {
  e.setUTCMonth(e.getUTCMonth() + t);
}, (e, t) => t.getUTCMonth() - e.getUTCMonth() + (t.getUTCFullYear() - e.getUTCFullYear()) * 12, (e) => e.getUTCMonth());
Iy.range;
const Xa = Kt((e) => {
  e.setMonth(0, 1), e.setHours(0, 0, 0, 0);
}, (e, t) => {
  e.setFullYear(e.getFullYear() + t);
}, (e, t) => t.getFullYear() - e.getFullYear(), (e) => e.getFullYear());
Xa.every = (e) => !isFinite(e = Math.floor(e)) || !(e > 0) ? null : Kt((t) => {
  t.setFullYear(Math.floor(t.getFullYear() / e) * e), t.setMonth(0, 1), t.setHours(0, 0, 0, 0);
}, (t, r) => {
  t.setFullYear(t.getFullYear() + r * e);
});
Xa.range;
const Za = Kt((e) => {
  e.setUTCMonth(0, 1), e.setUTCHours(0, 0, 0, 0);
}, (e, t) => {
  e.setUTCFullYear(e.getUTCFullYear() + t);
}, (e, t) => t.getUTCFullYear() - e.getUTCFullYear(), (e) => e.getUTCFullYear());
Za.every = (e) => !isFinite(e = Math.floor(e)) || !(e > 0) ? null : Kt((t) => {
  t.setUTCFullYear(Math.floor(t.getUTCFullYear() / e) * e), t.setUTCMonth(0, 1), t.setUTCHours(0, 0, 0, 0);
}, (t, r) => {
  t.setUTCFullYear(t.getUTCFullYear() + r * e);
});
Za.range;
function CC(e, t, r, i, u, c) {
  const f = [
    [Wl, 1, Ba],
    [Wl, 5, 5 * Ba],
    [Wl, 15, 15 * Ba],
    [Wl, 30, 30 * Ba],
    [c, 1, Cr],
    [c, 5, 5 * Cr],
    [c, 15, 15 * Cr],
    [c, 30, 30 * Cr],
    [u, 1, $a],
    [u, 3, 3 * $a],
    [u, 6, 6 * $a],
    [u, 12, 12 * $a],
    [i, 1, Ka],
    [i, 2, 2 * Ka],
    [r, 1, Dy],
    [t, 1, nO],
    [t, 3, 3 * nO],
    [e, 1, Up]
  ];
  function d(m, g, p) {
    const y = g < m;
    y && ([m, g] = [g, m]);
    const _ = p && typeof p.range == "function" ? p : v(m, g, p), S = _ ? _.range(m, +g + 1) : [];
    return y ? S.reverse() : S;
  }
  function v(m, g, p) {
    const y = Math.abs(g - m) / p, _ = Oy(([, , E]) => E).right(f, y);
    if (_ === f.length) return e.every(Mg(m / Up, g / Up, p));
    if (_ === 0) return Nh.every(Math.max(Mg(m, g, p), 1));
    const [S, x] = f[y / f[_ - 1][2] < f[_][2] / y ? _ - 1 : _];
    return S.every(x);
  }
  return [d, v];
}
const [DU, jU] = CC(Za, Iy, _0, TC, Py, zy), [zU, RU] = CC(Xa, Uy, b0, qs, Ry, jy);
function Ip(e) {
  if (0 <= e.y && e.y < 100) {
    var t = new Date(-1, e.m, e.d, e.H, e.M, e.S, e.L);
    return t.setFullYear(e.y), t;
  }
  return new Date(e.y, e.m, e.d, e.H, e.M, e.S, e.L);
}
function Lp(e) {
  if (0 <= e.y && e.y < 100) {
    var t = new Date(Date.UTC(-1, e.m, e.d, e.H, e.M, e.S, e.L));
    return t.setUTCFullYear(e.y), t;
  }
  return new Date(Date.UTC(e.y, e.m, e.d, e.H, e.M, e.S, e.L));
}
function as(e, t, r) {
  return { y: e, m: t, d: r, H: 0, M: 0, S: 0, L: 0 };
}
function PU(e) {
  var t = e.dateTime, r = e.date, i = e.time, u = e.periods, c = e.days, f = e.shortDays, d = e.months, v = e.shortMonths, m = is(u), g = ls(u), p = is(c), y = ls(c), _ = is(f), S = ls(f), x = is(d), E = ls(d), A = is(v), C = ls(v), N = {
    a: ie,
    A: ce,
    b: _e,
    B: ue,
    c: null,
    d: oO,
    e: oO,
    f: aI,
    g: vI,
    G: pI,
    H: tI,
    I: nI,
    j: rI,
    L: MC,
    m: iI,
    M: lI,
    p: De,
    q: it,
    Q: fO,
    s: dO,
    S: uI,
    u: oI,
    U: cI,
    V: sI,
    w: fI,
    W: dI,
    x: null,
    X: null,
    y: hI,
    Y: mI,
    Z: gI,
    "%": sO
  }, R = {
    a: ht,
    A: z,
    b: te,
    B: pe,
    c: null,
    d: cO,
    e: cO,
    f: xI,
    g: DI,
    G: zI,
    H: yI,
    I: bI,
    j: _I,
    L: DC,
    m: SI,
    M: wI,
    p: ge,
    q: je,
    Q: fO,
    s: dO,
    S: OI,
    u: EI,
    U: AI,
    V: TI,
    w: CI,
    W: MI,
    x: null,
    X: null,
    y: NI,
    Y: jI,
    Z: RI,
    "%": sO
  }, D = {
    a: F,
    A: J,
    b: G,
    B: se,
    c: fe,
    d: lO,
    e: lO,
    f: FU,
    g: iO,
    G: aO,
    H: uO,
    I: uO,
    j: KU,
    L: QU,
    m: VU,
    M: XU,
    p: X,
    q: YU,
    Q: WU,
    s: eI,
    S: ZU,
    u: HU,
    U: BU,
    V: $U,
    w: kU,
    W: qU,
    x: ve,
    X: W,
    y: iO,
    Y: aO,
    Z: GU,
    "%": JU
  };
  N.x = M(r, N), N.X = M(i, N), N.c = M(t, N), R.x = M(r, R), R.X = M(i, R), R.c = M(t, R);
  function M(ae, re) {
    return function(le) {
      var K = [], Qe = -1, Be = 0, lt = ae.length, Ke, et, qe;
      for (le instanceof Date || (le = /* @__PURE__ */ new Date(+le)); ++Qe < lt; )
        ae.charCodeAt(Qe) === 37 && (K.push(ae.slice(Be, Qe)), (et = rO[Ke = ae.charAt(++Qe)]) != null ? Ke = ae.charAt(++Qe) : et = Ke === "e" ? " " : "0", (qe = re[Ke]) && (Ke = qe(le, et)), K.push(Ke), Be = Qe + 1);
      return K.push(ae.slice(Be, Qe)), K.join("");
    };
  }
  function P(ae, re) {
    return function(le) {
      var K = as(1900, void 0, 1), Qe = $(K, ae, le += "", 0), Be, lt;
      if (Qe != le.length) return null;
      if ("Q" in K) return new Date(K.Q);
      if ("s" in K) return new Date(K.s * 1e3 + ("L" in K ? K.L : 0));
      if (re && !("Z" in K) && (K.Z = 0), "p" in K && (K.H = K.H % 12 + K.p * 12), K.m === void 0 && (K.m = "q" in K ? K.q : 0), "V" in K) {
        if (K.V < 1 || K.V > 53) return null;
        "w" in K || (K.w = 1), "Z" in K ? (Be = Lp(as(K.y, 0, 1)), lt = Be.getUTCDay(), Be = lt > 4 || lt === 0 ? jh.ceil(Be) : jh(Be), Be = y0.offset(Be, (K.V - 1) * 7), K.y = Be.getUTCFullYear(), K.m = Be.getUTCMonth(), K.d = Be.getUTCDate() + (K.w + 6) % 7) : (Be = Ip(as(K.y, 0, 1)), lt = Be.getDay(), Be = lt > 4 || lt === 0 ? Dh.ceil(Be) : Dh(Be), Be = qs.offset(Be, (K.V - 1) * 7), K.y = Be.getFullYear(), K.m = Be.getMonth(), K.d = Be.getDate() + (K.w + 6) % 7);
      } else ("W" in K || "U" in K) && ("w" in K || (K.w = "u" in K ? K.u % 7 : "W" in K ? 1 : 0), lt = "Z" in K ? Lp(as(K.y, 0, 1)).getUTCDay() : Ip(as(K.y, 0, 1)).getDay(), K.m = 0, K.d = "W" in K ? (K.w + 6) % 7 + K.W * 7 - (lt + 5) % 7 : K.w + K.U * 7 - (lt + 6) % 7);
      return "Z" in K ? (K.H += K.Z / 100 | 0, K.M += K.Z % 100, Lp(K)) : Ip(K);
    };
  }
  function $(ae, re, le, K) {
    for (var Qe = 0, Be = re.length, lt = le.length, Ke, et; Qe < Be; ) {
      if (K >= lt) return -1;
      if (Ke = re.charCodeAt(Qe++), Ke === 37) {
        if (Ke = re.charAt(Qe++), et = D[Ke in rO ? re.charAt(Qe++) : Ke], !et || (K = et(ae, le, K)) < 0) return -1;
      } else if (Ke != le.charCodeAt(K++))
        return -1;
    }
    return K;
  }
  function X(ae, re, le) {
    var K = m.exec(re.slice(le));
    return K ? (ae.p = g.get(K[0].toLowerCase()), le + K[0].length) : -1;
  }
  function F(ae, re, le) {
    var K = _.exec(re.slice(le));
    return K ? (ae.w = S.get(K[0].toLowerCase()), le + K[0].length) : -1;
  }
  function J(ae, re, le) {
    var K = p.exec(re.slice(le));
    return K ? (ae.w = y.get(K[0].toLowerCase()), le + K[0].length) : -1;
  }
  function G(ae, re, le) {
    var K = A.exec(re.slice(le));
    return K ? (ae.m = C.get(K[0].toLowerCase()), le + K[0].length) : -1;
  }
  function se(ae, re, le) {
    var K = x.exec(re.slice(le));
    return K ? (ae.m = E.get(K[0].toLowerCase()), le + K[0].length) : -1;
  }
  function fe(ae, re, le) {
    return $(ae, t, re, le);
  }
  function ve(ae, re, le) {
    return $(ae, r, re, le);
  }
  function W(ae, re, le) {
    return $(ae, i, re, le);
  }
  function ie(ae) {
    return f[ae.getDay()];
  }
  function ce(ae) {
    return c[ae.getDay()];
  }
  function _e(ae) {
    return v[ae.getMonth()];
  }
  function ue(ae) {
    return d[ae.getMonth()];
  }
  function De(ae) {
    return u[+(ae.getHours() >= 12)];
  }
  function it(ae) {
    return 1 + ~~(ae.getMonth() / 3);
  }
  function ht(ae) {
    return f[ae.getUTCDay()];
  }
  function z(ae) {
    return c[ae.getUTCDay()];
  }
  function te(ae) {
    return v[ae.getUTCMonth()];
  }
  function pe(ae) {
    return d[ae.getUTCMonth()];
  }
  function ge(ae) {
    return u[+(ae.getUTCHours() >= 12)];
  }
  function je(ae) {
    return 1 + ~~(ae.getUTCMonth() / 3);
  }
  return {
    format: function(ae) {
      var re = M(ae += "", N);
      return re.toString = function() {
        return ae;
      }, re;
    },
    parse: function(ae) {
      var re = P(ae += "", !1);
      return re.toString = function() {
        return ae;
      }, re;
    },
    utcFormat: function(ae) {
      var re = M(ae += "", R);
      return re.toString = function() {
        return ae;
      }, re;
    },
    utcParse: function(ae) {
      var re = P(ae += "", !0);
      return re.toString = function() {
        return ae;
      }, re;
    }
  };
}
var rO = { "-": "", _: " ", 0: "0" }, nn = /^\s*\d+/, UU = /^%/, IU = /[\\^$*+?|[\]().{}]/g;
function Ge(e, t, r) {
  var i = e < 0 ? "-" : "", u = (i ? -e : e) + "", c = u.length;
  return i + (c < r ? new Array(r - c + 1).join(t) + u : u);
}
function LU(e) {
  return e.replace(IU, "\\$&");
}
function is(e) {
  return new RegExp("^(?:" + e.map(LU).join("|") + ")", "i");
}
function ls(e) {
  return new Map(e.map((t, r) => [t.toLowerCase(), r]));
}
function kU(e, t, r) {
  var i = nn.exec(t.slice(r, r + 1));
  return i ? (e.w = +i[0], r + i[0].length) : -1;
}
function HU(e, t, r) {
  var i = nn.exec(t.slice(r, r + 1));
  return i ? (e.u = +i[0], r + i[0].length) : -1;
}
function BU(e, t, r) {
  var i = nn.exec(t.slice(r, r + 2));
  return i ? (e.U = +i[0], r + i[0].length) : -1;
}
function $U(e, t, r) {
  var i = nn.exec(t.slice(r, r + 2));
  return i ? (e.V = +i[0], r + i[0].length) : -1;
}
function qU(e, t, r) {
  var i = nn.exec(t.slice(r, r + 2));
  return i ? (e.W = +i[0], r + i[0].length) : -1;
}
function aO(e, t, r) {
  var i = nn.exec(t.slice(r, r + 4));
  return i ? (e.y = +i[0], r + i[0].length) : -1;
}
function iO(e, t, r) {
  var i = nn.exec(t.slice(r, r + 2));
  return i ? (e.y = +i[0] + (+i[0] > 68 ? 1900 : 2e3), r + i[0].length) : -1;
}
function GU(e, t, r) {
  var i = /^(Z)|([+-]\d\d)(?::?(\d\d))?/.exec(t.slice(r, r + 6));
  return i ? (e.Z = i[1] ? 0 : -(i[2] + (i[3] || "00")), r + i[0].length) : -1;
}
function YU(e, t, r) {
  var i = nn.exec(t.slice(r, r + 1));
  return i ? (e.q = i[0] * 3 - 3, r + i[0].length) : -1;
}
function VU(e, t, r) {
  var i = nn.exec(t.slice(r, r + 2));
  return i ? (e.m = i[0] - 1, r + i[0].length) : -1;
}
function lO(e, t, r) {
  var i = nn.exec(t.slice(r, r + 2));
  return i ? (e.d = +i[0], r + i[0].length) : -1;
}
function KU(e, t, r) {
  var i = nn.exec(t.slice(r, r + 3));
  return i ? (e.m = 0, e.d = +i[0], r + i[0].length) : -1;
}
function uO(e, t, r) {
  var i = nn.exec(t.slice(r, r + 2));
  return i ? (e.H = +i[0], r + i[0].length) : -1;
}
function XU(e, t, r) {
  var i = nn.exec(t.slice(r, r + 2));
  return i ? (e.M = +i[0], r + i[0].length) : -1;
}
function ZU(e, t, r) {
  var i = nn.exec(t.slice(r, r + 2));
  return i ? (e.S = +i[0], r + i[0].length) : -1;
}
function QU(e, t, r) {
  var i = nn.exec(t.slice(r, r + 3));
  return i ? (e.L = +i[0], r + i[0].length) : -1;
}
function FU(e, t, r) {
  var i = nn.exec(t.slice(r, r + 6));
  return i ? (e.L = Math.floor(i[0] / 1e3), r + i[0].length) : -1;
}
function JU(e, t, r) {
  var i = UU.exec(t.slice(r, r + 1));
  return i ? r + i[0].length : -1;
}
function WU(e, t, r) {
  var i = nn.exec(t.slice(r));
  return i ? (e.Q = +i[0], r + i[0].length) : -1;
}
function eI(e, t, r) {
  var i = nn.exec(t.slice(r));
  return i ? (e.s = +i[0], r + i[0].length) : -1;
}
function oO(e, t) {
  return Ge(e.getDate(), t, 2);
}
function tI(e, t) {
  return Ge(e.getHours(), t, 2);
}
function nI(e, t) {
  return Ge(e.getHours() % 12 || 12, t, 2);
}
function rI(e, t) {
  return Ge(1 + qs.count(Xa(e), e), t, 3);
}
function MC(e, t) {
  return Ge(e.getMilliseconds(), t, 3);
}
function aI(e, t) {
  return MC(e, t) + "000";
}
function iI(e, t) {
  return Ge(e.getMonth() + 1, t, 2);
}
function lI(e, t) {
  return Ge(e.getMinutes(), t, 2);
}
function uI(e, t) {
  return Ge(e.getSeconds(), t, 2);
}
function oI(e) {
  var t = e.getDay();
  return t === 0 ? 7 : t;
}
function cI(e, t) {
  return Ge(b0.count(Xa(e) - 1, e), t, 2);
}
function NC(e) {
  var t = e.getDay();
  return t >= 4 || t === 0 ? ko(e) : ko.ceil(e);
}
function sI(e, t) {
  return e = NC(e), Ge(ko.count(Xa(e), e) + (Xa(e).getDay() === 4), t, 2);
}
function fI(e) {
  return e.getDay();
}
function dI(e, t) {
  return Ge(Dh.count(Xa(e) - 1, e), t, 2);
}
function hI(e, t) {
  return Ge(e.getFullYear() % 100, t, 2);
}
function vI(e, t) {
  return e = NC(e), Ge(e.getFullYear() % 100, t, 2);
}
function mI(e, t) {
  return Ge(e.getFullYear() % 1e4, t, 4);
}
function pI(e, t) {
  var r = e.getDay();
  return e = r >= 4 || r === 0 ? ko(e) : ko.ceil(e), Ge(e.getFullYear() % 1e4, t, 4);
}
function gI(e) {
  var t = e.getTimezoneOffset();
  return (t > 0 ? "-" : (t *= -1, "+")) + Ge(t / 60 | 0, "0", 2) + Ge(t % 60, "0", 2);
}
function cO(e, t) {
  return Ge(e.getUTCDate(), t, 2);
}
function yI(e, t) {
  return Ge(e.getUTCHours(), t, 2);
}
function bI(e, t) {
  return Ge(e.getUTCHours() % 12 || 12, t, 2);
}
function _I(e, t) {
  return Ge(1 + y0.count(Za(e), e), t, 3);
}
function DC(e, t) {
  return Ge(e.getUTCMilliseconds(), t, 3);
}
function xI(e, t) {
  return DC(e, t) + "000";
}
function SI(e, t) {
  return Ge(e.getUTCMonth() + 1, t, 2);
}
function wI(e, t) {
  return Ge(e.getUTCMinutes(), t, 2);
}
function OI(e, t) {
  return Ge(e.getUTCSeconds(), t, 2);
}
function EI(e) {
  var t = e.getUTCDay();
  return t === 0 ? 7 : t;
}
function AI(e, t) {
  return Ge(_0.count(Za(e) - 1, e), t, 2);
}
function jC(e) {
  var t = e.getUTCDay();
  return t >= 4 || t === 0 ? Ho(e) : Ho.ceil(e);
}
function TI(e, t) {
  return e = jC(e), Ge(Ho.count(Za(e), e) + (Za(e).getUTCDay() === 4), t, 2);
}
function CI(e) {
  return e.getUTCDay();
}
function MI(e, t) {
  return Ge(jh.count(Za(e) - 1, e), t, 2);
}
function NI(e, t) {
  return Ge(e.getUTCFullYear() % 100, t, 2);
}
function DI(e, t) {
  return e = jC(e), Ge(e.getUTCFullYear() % 100, t, 2);
}
function jI(e, t) {
  return Ge(e.getUTCFullYear() % 1e4, t, 4);
}
function zI(e, t) {
  var r = e.getUTCDay();
  return e = r >= 4 || r === 0 ? Ho(e) : Ho.ceil(e), Ge(e.getUTCFullYear() % 1e4, t, 4);
}
function RI() {
  return "+0000";
}
function sO() {
  return "%";
}
function fO(e) {
  return +e;
}
function dO(e) {
  return Math.floor(+e / 1e3);
}
var yo, zC, Ly, RC;
PI({
  dateTime: "%x, %X",
  date: "%-m/%-d/%Y",
  time: "%-I:%M:%S %p",
  periods: ["AM", "PM"],
  days: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
  shortDays: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
  months: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
  shortMonths: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
});
function PI(e) {
  return yo = PU(e), zC = yo.format, yo.parse, Ly = yo.utcFormat, RC = yo.utcParse, yo;
}
var PC = "%Y-%m-%dT%H:%M:%S.%LZ";
function UI(e) {
  return e.toISOString();
}
Date.prototype.toISOString || Ly(PC);
function II(e) {
  var t = new Date(e);
  return isNaN(t) ? null : t;
}
+/* @__PURE__ */ new Date("2000-01-01T00:00:00.000Z") || RC(PC);
function Dr(e, t) {
  switch (arguments.length) {
    case 0:
      break;
    case 1:
      this.range(e);
      break;
    default:
      this.range(t).domain(e);
      break;
  }
  return this;
}
function ei(e, t) {
  switch (arguments.length) {
    case 0:
      break;
    case 1: {
      typeof e == "function" ? this.interpolator(e) : this.range(e);
      break;
    }
    default: {
      this.domain(e), typeof t == "function" ? this.interpolator(t) : this.range(t);
      break;
    }
  }
  return this;
}
const zg = /* @__PURE__ */ Symbol("implicit");
function ky() {
  var e = new Rw(), t = [], r = [], i = zg;
  function u(c) {
    let f = e.get(c);
    if (f === void 0) {
      if (i !== zg) return i;
      e.set(c, f = t.push(c) - 1);
    }
    return r[f % r.length];
  }
  return u.domain = function(c) {
    if (!arguments.length) return t.slice();
    t = [], e = new Rw();
    for (const f of c)
      e.has(f) || e.set(f, t.push(f) - 1);
    return u;
  }, u.range = function(c) {
    return arguments.length ? (r = Array.from(c), u) : r.slice();
  }, u.unknown = function(c) {
    return arguments.length ? (i = c, u) : i;
  }, u.copy = function() {
    return ky(t, r).unknown(i);
  }, Dr.apply(u, arguments), u;
}
function Hy() {
  var e = ky().unknown(void 0), t = e.domain, r = e.range, i = 0, u = 1, c, f, d = !1, v = 0, m = 0, g = 0.5;
  delete e.unknown;
  function p() {
    var y = t().length, _ = u < i, S = _ ? u : i, x = _ ? i : u;
    c = (x - S) / Math.max(1, y - v + m * 2), d && (c = Math.floor(c)), S += (x - S - c * (y - v)) * g, f = c * (1 - v), d && (S = Math.round(S), f = Math.round(f));
    var E = R8(y).map(function(A) {
      return S + c * A;
    });
    return r(_ ? E.reverse() : E);
  }
  return e.domain = function(y) {
    return arguments.length ? (t(y), p()) : t();
  }, e.range = function(y) {
    return arguments.length ? ([i, u] = y, i = +i, u = +u, p()) : [i, u];
  }, e.rangeRound = function(y) {
    return [i, u] = y, i = +i, u = +u, d = !0, p();
  }, e.bandwidth = function() {
    return f;
  }, e.step = function() {
    return c;
  }, e.round = function(y) {
    return arguments.length ? (d = !!y, p()) : d;
  }, e.padding = function(y) {
    return arguments.length ? (v = Math.min(1, m = +y), p()) : v;
  }, e.paddingInner = function(y) {
    return arguments.length ? (v = Math.min(1, y), p()) : v;
  }, e.paddingOuter = function(y) {
    return arguments.length ? (m = +y, p()) : m;
  }, e.align = function(y) {
    return arguments.length ? (g = Math.max(0, Math.min(1, y)), p()) : g;
  }, e.copy = function() {
    return Hy(t(), [i, u]).round(d).paddingInner(v).paddingOuter(m).align(g);
  }, Dr.apply(p(), arguments);
}
function UC(e) {
  var t = e.copy;
  return e.padding = e.paddingOuter, delete e.paddingInner, delete e.paddingOuter, e.copy = function() {
    return UC(t());
  }, e;
}
function LI() {
  return UC(Hy.apply(null, arguments).paddingInner(1));
}
function kI(e) {
  return function() {
    return e;
  };
}
function zh(e) {
  return +e;
}
var hO = [0, 1];
function jn(e) {
  return e;
}
function Rg(e, t) {
  return (t -= e = +e) ? function(r) {
    return (r - e) / t;
  } : kI(isNaN(t) ? NaN : 0.5);
}
function HI(e, t) {
  var r;
  return e > t && (r = e, e = t, t = r), function(i) {
    return Math.max(e, Math.min(t, i));
  };
}
function BI(e, t, r) {
  var i = e[0], u = e[1], c = t[0], f = t[1];
  return u < i ? (i = Rg(u, i), c = r(f, c)) : (i = Rg(i, u), c = r(c, f)), function(d) {
    return c(i(d));
  };
}
function $I(e, t, r) {
  var i = Math.min(e.length, t.length) - 1, u = new Array(i), c = new Array(i), f = -1;
  for (e[i] < e[0] && (e = e.slice().reverse(), t = t.slice().reverse()); ++f < i; )
    u[f] = Rg(e[f], e[f + 1]), c[f] = r(t[f], t[f + 1]);
  return function(d) {
    var v = Bs(e, d, 1, i) - 1;
    return c[v](u[v](d));
  };
}
function Gs(e, t) {
  return t.domain(e.domain()).range(e.range()).interpolate(e.interpolate()).clamp(e.clamp()).unknown(e.unknown());
}
function x0() {
  var e = hO, t = hO, r = Xo, i, u, c, f = jn, d, v, m;
  function g() {
    var y = Math.min(e.length, t.length);
    return f !== jn && (f = HI(e[0], e[y - 1])), d = y > 2 ? $I : BI, v = m = null, p;
  }
  function p(y) {
    return y == null || isNaN(y = +y) ? c : (v || (v = d(e.map(i), t, r)))(i(f(y)));
  }
  return p.invert = function(y) {
    return f(u((m || (m = d(t, e.map(i), Th)))(y)));
  }, p.domain = function(y) {
    return arguments.length ? (e = Array.from(y, zh), g()) : e.slice();
  }, p.range = function(y) {
    return arguments.length ? (t = Array.from(y), g()) : t.slice();
  }, p.rangeRound = function(y) {
    return t = Array.from(y), r = Cy, g();
  }, p.clamp = function(y) {
    return arguments.length ? (f = y ? !0 : jn, g()) : f !== jn;
  }, p.interpolate = function(y) {
    return arguments.length ? (r = y, g()) : r;
  }, p.unknown = function(y) {
    return arguments.length ? (c = y, p) : c;
  }, function(y, _) {
    return i = y, u = _, g();
  };
}
function By() {
  return x0()(jn, jn);
}
function IC(e, t, r, i) {
  var u = Mg(e, t, r), c;
  switch (i = Ts(i ?? ",f"), i.type) {
    case "s": {
      var f = Math.max(Math.abs(e), Math.abs(t));
      return i.precision == null && !isNaN(c = xU(u, f)) && (i.precision = c), AC(i, f);
    }
    case "":
    case "e":
    case "g":
    case "p":
    case "r": {
      i.precision == null && !isNaN(c = SU(u, Math.max(Math.abs(e), Math.abs(t)))) && (i.precision = c - (i.type === "e"));
      break;
    }
    case "f":
    case "%": {
      i.precision == null && !isNaN(c = _U(u)) && (i.precision = c - (i.type === "%") * 2);
      break;
    }
  }
  return Ny(i);
}
function al(e) {
  var t = e.domain;
  return e.ticks = function(r) {
    var i = t();
    return Tg(i[0], i[i.length - 1], r ?? 10);
  }, e.tickFormat = function(r, i) {
    var u = t();
    return IC(u[0], u[u.length - 1], r ?? 10, i);
  }, e.nice = function(r) {
    r == null && (r = 10);
    var i = t(), u = 0, c = i.length - 1, f = i[u], d = i[c], v, m, g = 10;
    for (d < f && (m = f, f = d, d = m, m = u, u = c, c = m); g-- > 0; ) {
      if (m = Cg(f, d, r), m === v)
        return i[u] = f, i[c] = d, t(i);
      if (m > 0)
        f = Math.floor(f / m) * m, d = Math.ceil(d / m) * m;
      else if (m < 0)
        f = Math.ceil(f * m) / m, d = Math.floor(d * m) / m;
      else
        break;
      v = m;
    }
    return e;
  }, e;
}
function LC() {
  var e = By();
  return e.copy = function() {
    return Gs(e, LC());
  }, Dr.apply(e, arguments), al(e);
}
function kC(e) {
  var t;
  function r(i) {
    return i == null || isNaN(i = +i) ? t : i;
  }
  return r.invert = r, r.domain = r.range = function(i) {
    return arguments.length ? (e = Array.from(i, zh), r) : e.slice();
  }, r.unknown = function(i) {
    return arguments.length ? (t = i, r) : t;
  }, r.copy = function() {
    return kC(e).unknown(t);
  }, e = arguments.length ? Array.from(e, zh) : [0, 1], al(r);
}
function HC(e, t) {
  e = e.slice();
  var r = 0, i = e.length - 1, u = e[r], c = e[i], f;
  return c < u && (f = r, r = i, i = f, f = u, u = c, c = f), e[r] = t.floor(u), e[i] = t.ceil(c), e;
}
function vO(e) {
  return Math.log(e);
}
function mO(e) {
  return Math.exp(e);
}
function qI(e) {
  return -Math.log(-e);
}
function GI(e) {
  return -Math.exp(-e);
}
function YI(e) {
  return isFinite(e) ? +("1e" + e) : e < 0 ? 0 : e;
}
function VI(e) {
  return e === 10 ? YI : e === Math.E ? Math.exp : (t) => Math.pow(e, t);
}
function KI(e) {
  return e === Math.E ? Math.log : e === 10 && Math.log10 || e === 2 && Math.log2 || (e = Math.log(e), (t) => Math.log(t) / e);
}
function pO(e) {
  return (t, r) => -e(-t, r);
}
function $y(e) {
  const t = e(vO, mO), r = t.domain;
  let i = 10, u, c;
  function f() {
    return u = KI(i), c = VI(i), r()[0] < 0 ? (u = pO(u), c = pO(c), e(qI, GI)) : e(vO, mO), t;
  }
  return t.base = function(d) {
    return arguments.length ? (i = +d, f()) : i;
  }, t.domain = function(d) {
    return arguments.length ? (r(d), f()) : r();
  }, t.ticks = (d) => {
    const v = r();
    let m = v[0], g = v[v.length - 1];
    const p = g < m;
    p && ([m, g] = [g, m]);
    let y = u(m), _ = u(g), S, x;
    const E = d == null ? 10 : +d;
    let A = [];
    if (!(i % 1) && _ - y < E) {
      if (y = Math.floor(y), _ = Math.ceil(_), m > 0) {
        for (; y <= _; ++y)
          for (S = 1; S < i; ++S)
            if (x = y < 0 ? S / c(-y) : S * c(y), !(x < m)) {
              if (x > g) break;
              A.push(x);
            }
      } else for (; y <= _; ++y)
        for (S = i - 1; S >= 1; --S)
          if (x = y > 0 ? S / c(-y) : S * c(y), !(x < m)) {
            if (x > g) break;
            A.push(x);
          }
      A.length * 2 < E && (A = Tg(m, g, E));
    } else
      A = Tg(y, _, Math.min(_ - y, E)).map(c);
    return p ? A.reverse() : A;
  }, t.tickFormat = (d, v) => {
    if (d == null && (d = 10), v == null && (v = i === 10 ? "s" : ","), typeof v != "function" && (!(i % 1) && (v = Ts(v)).precision == null && (v.trim = !0), v = Ny(v)), d === 1 / 0) return v;
    const m = Math.max(1, i * d / t.ticks().length);
    return (g) => {
      let p = g / c(Math.round(u(g)));
      return p * i < i - 0.5 && (p *= i), p <= m ? v(g) : "";
    };
  }, t.nice = () => r(HC(r(), {
    floor: (d) => c(Math.floor(u(d))),
    ceil: (d) => c(Math.ceil(u(d)))
  })), t;
}
function BC() {
  const e = $y(x0()).domain([1, 10]);
  return e.copy = () => Gs(e, BC()).base(e.base()), Dr.apply(e, arguments), e;
}
function gO(e) {
  return function(t) {
    return Math.sign(t) * Math.log1p(Math.abs(t / e));
  };
}
function yO(e) {
  return function(t) {
    return Math.sign(t) * Math.expm1(Math.abs(t)) * e;
  };
}
function qy(e) {
  var t = 1, r = e(gO(t), yO(t));
  return r.constant = function(i) {
    return arguments.length ? e(gO(t = +i), yO(t)) : t;
  }, al(r);
}
function $C() {
  var e = qy(x0());
  return e.copy = function() {
    return Gs(e, $C()).constant(e.constant());
  }, Dr.apply(e, arguments);
}
function bO(e) {
  return function(t) {
    return t < 0 ? -Math.pow(-t, e) : Math.pow(t, e);
  };
}
function XI(e) {
  return e < 0 ? -Math.sqrt(-e) : Math.sqrt(e);
}
function ZI(e) {
  return e < 0 ? -e * e : e * e;
}
function Gy(e) {
  var t = e(jn, jn), r = 1;
  function i() {
    return r === 1 ? e(jn, jn) : r === 0.5 ? e(XI, ZI) : e(bO(r), bO(1 / r));
  }
  return t.exponent = function(u) {
    return arguments.length ? (r = +u, i()) : r;
  }, al(t);
}
function Yy() {
  var e = Gy(x0());
  return e.copy = function() {
    return Gs(e, Yy()).exponent(e.exponent());
  }, Dr.apply(e, arguments), e;
}
function QI() {
  return Yy.apply(null, arguments).exponent(0.5);
}
function _O(e) {
  return Math.sign(e) * e * e;
}
function FI(e) {
  return Math.sign(e) * Math.sqrt(Math.abs(e));
}
function qC() {
  var e = By(), t = [0, 1], r = !1, i;
  function u(c) {
    var f = FI(e(c));
    return isNaN(f) ? i : r ? Math.round(f) : f;
  }
  return u.invert = function(c) {
    return e.invert(_O(c));
  }, u.domain = function(c) {
    return arguments.length ? (e.domain(c), u) : e.domain();
  }, u.range = function(c) {
    return arguments.length ? (e.range((t = Array.from(c, zh)).map(_O)), u) : t.slice();
  }, u.rangeRound = function(c) {
    return u.range(c).round(!0);
  }, u.round = function(c) {
    return arguments.length ? (r = !!c, u) : r;
  }, u.clamp = function(c) {
    return arguments.length ? (e.clamp(c), u) : e.clamp();
  }, u.unknown = function(c) {
    return arguments.length ? (i = c, u) : i;
  }, u.copy = function() {
    return qC(e.domain(), t).round(r).clamp(e.clamp()).unknown(i);
  }, Dr.apply(u, arguments), al(u);
}
function GC() {
  var e = [], t = [], r = [], i;
  function u() {
    var f = 0, d = Math.max(1, t.length);
    for (r = new Array(d - 1); ++f < d; ) r[f - 1] = z8(e, f / d);
    return c;
  }
  function c(f) {
    return f == null || isNaN(f = +f) ? i : t[Bs(r, f)];
  }
  return c.invertExtent = function(f) {
    var d = t.indexOf(f);
    return d < 0 ? [NaN, NaN] : [
      d > 0 ? r[d - 1] : e[0],
      d < r.length ? r[d] : e[e.length - 1]
    ];
  }, c.domain = function(f) {
    if (!arguments.length) return e.slice();
    e = [];
    for (let d of f) d != null && !isNaN(d = +d) && e.push(d);
    return e.sort(Gi), u();
  }, c.range = function(f) {
    return arguments.length ? (t = Array.from(f), u()) : t.slice();
  }, c.unknown = function(f) {
    return arguments.length ? (i = f, c) : i;
  }, c.quantiles = function() {
    return r.slice();
  }, c.copy = function() {
    return GC().domain(e).range(t).unknown(i);
  }, Dr.apply(c, arguments);
}
function YC() {
  var e = 0, t = 1, r = 1, i = [0.5], u = [0, 1], c;
  function f(v) {
    return v != null && v <= v ? u[Bs(i, v, 0, r)] : c;
  }
  function d() {
    var v = -1;
    for (i = new Array(r); ++v < r; ) i[v] = ((v + 1) * t - (v - r) * e) / (r + 1);
    return f;
  }
  return f.domain = function(v) {
    return arguments.length ? ([e, t] = v, e = +e, t = +t, d()) : [e, t];
  }, f.range = function(v) {
    return arguments.length ? (r = (u = Array.from(v)).length - 1, d()) : u.slice();
  }, f.invertExtent = function(v) {
    var m = u.indexOf(v);
    return m < 0 ? [NaN, NaN] : m < 1 ? [e, i[0]] : m >= r ? [i[r - 1], t] : [i[m - 1], i[m]];
  }, f.unknown = function(v) {
    return arguments.length && (c = v), f;
  }, f.thresholds = function() {
    return i.slice();
  }, f.copy = function() {
    return YC().domain([e, t]).range(u).unknown(c);
  }, Dr.apply(al(f), arguments);
}
function VC() {
  var e = [0.5], t = [0, 1], r, i = 1;
  function u(c) {
    return c != null && c <= c ? t[Bs(e, c, 0, i)] : r;
  }
  return u.domain = function(c) {
    return arguments.length ? (e = Array.from(c), i = Math.min(e.length, t.length - 1), u) : e.slice();
  }, u.range = function(c) {
    return arguments.length ? (t = Array.from(c), i = Math.min(e.length, t.length - 1), u) : t.slice();
  }, u.invertExtent = function(c) {
    var f = t.indexOf(c);
    return [e[f - 1], e[f]];
  }, u.unknown = function(c) {
    return arguments.length ? (r = c, u) : r;
  }, u.copy = function() {
    return VC().domain(e).range(t).unknown(r);
  }, Dr.apply(u, arguments);
}
function JI(e) {
  return new Date(e);
}
function WI(e) {
  return e instanceof Date ? +e : Math.round(e);
}
function Vy(e, t, r, i, u, c, f, d, v, m) {
  var g = By(), p = g.invert, y = g.domain, _ = m(".%L"), S = m(":%S"), x = m("%I:%M"), E = m("%I %p"), A = m("%a %d"), C = m("%b %d"), N = m("%B"), R = m("%Y");
  function D(M) {
    return (v(M) < M ? _ : d(M) < M ? S : f(M) < M ? x : c(M) < M ? E : i(M) < M ? u(M) < M ? A : C : r(M) < M ? N : R)(M);
  }
  return g.invert = function(M) {
    return new Date(Math.round(p(M)));
  }, g.domain = function(M) {
    return arguments.length ? y(Array.from(M, WI)) : y().map(JI);
  }, g.ticks = function(M) {
    var P = y();
    return e(P[0], P[P.length - 1], M ?? 10);
  }, g.tickFormat = function(M, P) {
    return P == null ? D : m(P);
  }, g.nice = function(M) {
    var P = y();
    return (!M || typeof M.range != "function") && (M = t(P[0], P[P.length - 1], M ?? 10)), M ? y(HC(P, M)) : g;
  }, g.copy = function() {
    return Gs(g, Vy(e, t, r, i, u, c, f, d, v, m));
  }, g;
}
function eL() {
  return Dr.apply(Vy(zU, RU, Xa, Uy, b0, qs, Ry, jy, Wl, zC).domain([new Date(2e3, 0, 1), new Date(2e3, 0, 2)]), arguments);
}
function tL() {
  return Dr.apply(Vy(DU, jU, Za, Iy, _0, y0, Py, zy, Wl, Ly).domain([Date.UTC(2e3, 0, 1), Date.UTC(2e3, 0, 2)]), arguments);
}
function S0() {
  var e = 0, t = 1, r, i, u, c, f = jn, d = !1, v;
  function m(p) {
    return p == null || isNaN(p = +p) ? v : f(u === 0 ? 0.5 : (p = (c(p) - r) * u, d ? Math.max(0, Math.min(1, p)) : p));
  }
  m.domain = function(p) {
    return arguments.length ? ([e, t] = p, r = c(e = +e), i = c(t = +t), u = r === i ? 0 : 1 / (i - r), m) : [e, t];
  }, m.clamp = function(p) {
    return arguments.length ? (d = !!p, m) : d;
  }, m.interpolator = function(p) {
    return arguments.length ? (f = p, m) : f;
  };
  function g(p) {
    return function(y) {
      var _, S;
      return arguments.length ? ([_, S] = y, f = p(_, S), m) : [f(0), f(1)];
    };
  }
  return m.range = g(Xo), m.rangeRound = g(Cy), m.unknown = function(p) {
    return arguments.length ? (v = p, m) : v;
  }, function(p) {
    return c = p, r = p(e), i = p(t), u = r === i ? 0 : 1 / (i - r), m;
  };
}
function il(e, t) {
  return t.domain(e.domain()).interpolator(e.interpolator()).clamp(e.clamp()).unknown(e.unknown());
}
function KC() {
  var e = al(S0()(jn));
  return e.copy = function() {
    return il(e, KC());
  }, ei.apply(e, arguments);
}
function XC() {
  var e = $y(S0()).domain([1, 10]);
  return e.copy = function() {
    return il(e, XC()).base(e.base());
  }, ei.apply(e, arguments);
}
function ZC() {
  var e = qy(S0());
  return e.copy = function() {
    return il(e, ZC()).constant(e.constant());
  }, ei.apply(e, arguments);
}
function Ky() {
  var e = Gy(S0());
  return e.copy = function() {
    return il(e, Ky()).exponent(e.exponent());
  }, ei.apply(e, arguments);
}
function nL() {
  return Ky.apply(null, arguments).exponent(0.5);
}
function QC() {
  var e = [], t = jn;
  function r(i) {
    if (i != null && !isNaN(i = +i)) return t((Bs(e, i, 1) - 1) / (e.length - 1));
  }
  return r.domain = function(i) {
    if (!arguments.length) return e.slice();
    e = [];
    for (let u of i) u != null && !isNaN(u = +u) && e.push(u);
    return e.sort(Gi), r;
  }, r.interpolator = function(i) {
    return arguments.length ? (t = i, r) : t;
  }, r.range = function() {
    return e.map((i, u) => t(u / (e.length - 1)));
  }, r.quantiles = function(i) {
    return Array.from({ length: i + 1 }, (u, c) => j8(e, c / i));
  }, r.copy = function() {
    return QC(t).domain(e);
  }, ei.apply(r, arguments);
}
function w0() {
  var e = 0, t = 0.5, r = 1, i = 1, u, c, f, d, v, m = jn, g, p = !1, y;
  function _(x) {
    return x == null || isNaN(x = +x) ? y : (x = 0.5 + ((x = +g(x)) - c) * (i * x < i * c ? d : v), m(p ? Math.max(0, Math.min(1, x)) : x));
  }
  _.domain = function(x) {
    return arguments.length ? ([e, t, r] = x, u = g(e = +e), c = g(t = +t), f = g(r = +r), d = u === c ? 0 : 0.5 / (c - u), v = c === f ? 0 : 0.5 / (f - c), i = c < u ? -1 : 1, _) : [e, t, r];
  }, _.clamp = function(x) {
    return arguments.length ? (p = !!x, _) : p;
  }, _.interpolator = function(x) {
    return arguments.length ? (m = x, _) : m;
  };
  function S(x) {
    return function(E) {
      var A, C, N;
      return arguments.length ? ([A, C, N] = E, m = fU(x, [A, C, N]), _) : [m(0), m(0.5), m(1)];
    };
  }
  return _.range = S(Xo), _.rangeRound = S(Cy), _.unknown = function(x) {
    return arguments.length ? (y = x, _) : y;
  }, function(x) {
    return g = x, u = x(e), c = x(t), f = x(r), d = u === c ? 0 : 0.5 / (c - u), v = c === f ? 0 : 0.5 / (f - c), i = c < u ? -1 : 1, _;
  };
}
function FC() {
  var e = al(w0()(jn));
  return e.copy = function() {
    return il(e, FC());
  }, ei.apply(e, arguments);
}
function JC() {
  var e = $y(w0()).domain([0.1, 1, 10]);
  return e.copy = function() {
    return il(e, JC()).base(e.base());
  }, ei.apply(e, arguments);
}
function WC() {
  var e = qy(w0());
  return e.copy = function() {
    return il(e, WC()).constant(e.constant());
  }, ei.apply(e, arguments);
}
function Xy() {
  var e = Gy(w0());
  return e.copy = function() {
    return il(e, Xy()).exponent(e.exponent());
  }, ei.apply(e, arguments);
}
function rL() {
  return Xy.apply(null, arguments).exponent(0.5);
}
const hs = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  scaleBand: Hy,
  scaleDiverging: FC,
  scaleDivergingLog: JC,
  scaleDivergingPow: Xy,
  scaleDivergingSqrt: rL,
  scaleDivergingSymlog: WC,
  scaleIdentity: kC,
  scaleImplicit: zg,
  scaleLinear: LC,
  scaleLog: BC,
  scaleOrdinal: ky,
  scalePoint: LI,
  scalePow: Yy,
  scaleQuantile: GC,
  scaleQuantize: YC,
  scaleRadial: qC,
  scaleSequential: KC,
  scaleSequentialLog: XC,
  scaleSequentialPow: Ky,
  scaleSequentialQuantile: QC,
  scaleSequentialSqrt: nL,
  scaleSequentialSymlog: ZC,
  scaleSqrt: QI,
  scaleSymlog: $C,
  scaleThreshold: VC,
  scaleTime: eL,
  scaleUtc: tL,
  tickFormat: IC
}, Symbol.toStringTag, { value: "Module" }));
function aL(e) {
  if (e in hs)
    return hs[e]();
  var t = "scale".concat(Ns(e));
  if (t in hs)
    return hs[t]();
}
function xO(e, t, r) {
  if (typeof e == "function")
    return e.copy().domain(t).range(r);
  if (e != null) {
    var i = aL(e);
    if (i != null)
      return i.domain(t).range(r), i;
  }
}
function Zy(e, t, r, i) {
  if (!(r == null || i == null))
    return typeof e.scale == "function" ? xO(e.scale, r, i) : xO(t, r, i);
}
function iL(e) {
  return "scale".concat(Ns(e));
}
function lL(e) {
  return iL(e) in hs;
}
var eM = (e, t, r) => {
  if (e != null) {
    var {
      scale: i,
      type: u
    } = e;
    if (i === "auto")
      return u === "category" && r && (r.indexOf("LineChart") >= 0 || r.indexOf("AreaChart") >= 0 || r.indexOf("ComposedChart") >= 0 && !t) ? "point" : u === "category" ? "band" : "linear";
    if (typeof i == "string")
      return lL(i) ? i : "point";
  }
};
function uL(e, t) {
  for (var r = 0, i = e.length, u = e[0] < e[e.length - 1]; r < i; ) {
    var c = Math.floor((r + i) / 2);
    (u ? e[c] < t : e[c] > t) ? r = c + 1 : i = c;
  }
  return r;
}
function tM(e, t) {
  if (e) {
    var r = t ?? e.domain(), i = r.map((c) => {
      var f;
      return (f = e(c)) !== null && f !== void 0 ? f : 0;
    }), u = e.range();
    if (!(r.length === 0 || u.length < 2))
      return (c) => {
        var f, d, v = uL(i, c);
        if (v <= 0)
          return r[0];
        if (v >= r.length)
          return r[r.length - 1];
        var m = (f = i[v - 1]) !== null && f !== void 0 ? f : 0, g = (d = i[v]) !== null && d !== void 0 ? d : 0;
        return Math.abs(c - m) <= Math.abs(c - g) ? r[v - 1] : r[v];
      };
  }
}
function oL(e) {
  if (e != null)
    return "invert" in e && typeof e.invert == "function" ? e.invert.bind(e) : tM(e, void 0);
}
function SO(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var i = Object.getOwnPropertySymbols(e);
    t && (i = i.filter(function(u) {
      return Object.getOwnPropertyDescriptor(e, u).enumerable;
    })), r.push.apply(r, i);
  }
  return r;
}
function Rh(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? SO(Object(r), !0).forEach(function(i) {
      cL(e, i, r[i]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : SO(Object(r)).forEach(function(i) {
      Object.defineProperty(e, i, Object.getOwnPropertyDescriptor(r, i));
    });
  }
  return e;
}
function cL(e, t, r) {
  return (t = sL(t)) in e ? Object.defineProperty(e, t, { value: r, enumerable: !0, configurable: !0, writable: !0 }) : e[t] = r, e;
}
function sL(e) {
  var t = fL(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function fL(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var i = r.call(e, t);
    if (typeof i != "object") return i;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
var Pg = [0, "auto"], dL = {
  allowDataOverflow: !1,
  allowDecimals: !0,
  allowDuplicatedCategory: !0,
  angle: 0,
  dataKey: void 0,
  domain: void 0,
  height: 30,
  hide: !0,
  id: 0,
  includeHidden: !1,
  interval: "preserveEnd",
  minTickGap: 5,
  mirror: !1,
  name: void 0,
  orientation: "bottom",
  padding: {
    left: 0,
    right: 0
  },
  reversed: !1,
  scale: "auto",
  tick: !0,
  tickCount: 5,
  tickFormatter: void 0,
  ticks: void 0,
  type: "category",
  unit: void 0,
  niceTicks: "auto"
}, hL = (e, t) => e.cartesianAxis.xAxis[t], ll = (e, t) => {
  var r = hL(e, t);
  return r ?? dL;
}, vL = {
  allowDataOverflow: !1,
  allowDecimals: !0,
  allowDuplicatedCategory: !0,
  angle: 0,
  dataKey: void 0,
  domain: Pg,
  hide: !0,
  id: 0,
  includeHidden: !1,
  interval: "preserveEnd",
  minTickGap: 5,
  mirror: !1,
  name: void 0,
  orientation: "left",
  padding: {
    top: 0,
    bottom: 0
  },
  reversed: !1,
  scale: "auto",
  tick: !0,
  tickCount: 5,
  tickFormatter: void 0,
  ticks: void 0,
  type: "number",
  unit: void 0,
  niceTicks: "auto",
  width: Us
}, mL = (e, t) => e.cartesianAxis.yAxis[t], ul = (e, t) => {
  var r = mL(e, t);
  return r ?? vL;
}, pL = {
  domain: [0, "auto"],
  includeHidden: !1,
  reversed: !1,
  allowDataOverflow: !1,
  allowDuplicatedCategory: !1,
  dataKey: void 0,
  id: 0,
  name: "",
  range: [64, 64],
  scale: "auto",
  type: "number",
  unit: ""
}, Qy = (e, t) => {
  var r = e.cartesianAxis.zAxis[t];
  return r ?? pL;
}, Nt = (e, t, r) => {
  switch (t) {
    case "xAxis":
      return ll(e, r);
    case "yAxis":
      return ul(e, r);
    case "zAxis":
      return Qy(e, r);
    case "angleAxis":
      return by(e, r);
    case "radiusAxis":
      return _y(e, r);
    default:
      throw new Error("Unexpected axis type: ".concat(t));
  }
}, gL = (e, t, r) => {
  switch (t) {
    case "xAxis":
      return ll(e, r);
    case "yAxis":
      return ul(e, r);
    default:
      throw new Error("Unexpected axis type: ".concat(t));
  }
}, Zo = (e, t, r) => {
  switch (t) {
    case "xAxis":
      return ll(e, r);
    case "yAxis":
      return ul(e, r);
    case "angleAxis":
      return by(e, r);
    case "radiusAxis":
      return _y(e, r);
    default:
      throw new Error("Unexpected axis type: ".concat(t));
  }
}, nM = (e) => e.graphicalItems.cartesianItems.some((t) => t.type === "bar") || e.graphicalItems.polarItems.some((t) => t.type === "radialBar");
function Fy(e, t) {
  return (r) => {
    switch (e) {
      case "xAxis":
        return "xAxisId" in r && r.xAxisId === t;
      case "yAxis":
        return "yAxisId" in r && r.yAxisId === t;
      case "zAxis":
        return "zAxisId" in r && r.zAxisId === t;
      case "angleAxis":
        return "angleAxisId" in r && r.angleAxisId === t;
      case "radiusAxis":
        return "radiusAxisId" in r && r.radiusAxisId === t;
      default:
        return !1;
    }
  };
}
var yL = (e) => e.graphicalItems.cartesianItems, bL = q([Ot, Hs], Fy), Jy = (e, t, r) => e.filter(r).filter((i) => t?.includeHidden === !0 ? !0 : !i.hide), Ys = q([yL, Nt, bL], Jy, {
  memoizeOptions: {
    resultEqualityCheck: m0
  }
}), rM = q([Ys], (e) => e.filter((t) => t.type === "area" || t.type === "bar").filter(Sy)), aM = (e) => e.filter((t) => !("stackId" in t) || t.stackId === void 0), _L = q([Ys], aM), Wy = (e) => e.map((t) => t.data).filter(Boolean).flat(1), xL = q([Ys], Wy, {
  memoizeOptions: {
    resultEqualityCheck: m0
  }
}), e1 = (e, t) => {
  var {
    chartData: r = [],
    dataStartIndex: i,
    dataEndIndex: u
  } = t;
  return e.length > 0 ? e : r.slice(i, u + 1);
}, t1 = q([xL, kT], e1), n1 = (e, t, r) => t?.dataKey != null ? e.map((i) => ({
  value: Mt(i, t.dataKey)
})) : r.length > 0 ? r.map((i) => i.dataKey).flatMap((i) => e.map((u) => ({
  value: Mt(u, i)
}))) : e.map((i) => ({
  value: i
})), Vs = q([t1, Nt, Ys], n1);
function No(e) {
  if (vs(e) || e instanceof Date) {
    var t = Number(e);
    if (at(t))
      return t;
  }
}
function wO(e) {
  if (Array.isArray(e)) {
    var t = [No(e[0]), No(e[1])];
    return ga(t) ? t : void 0;
  }
  var r = No(e);
  if (r != null)
    return [r, r];
}
function Qa(e) {
  return e.map(No).filter(va);
}
function SL(e, t) {
  var r = No(e), i = No(t);
  return r == null && i == null ? 0 : r == null ? -1 : i == null ? 1 : r - i;
}
var wL = q([Vs], (e) => e?.map((t) => t.value).sort(SL));
function iM(e, t) {
  switch (e) {
    case "xAxis":
      return t.direction === "x";
    case "yAxis":
      return t.direction === "y";
    default:
      return !1;
  }
}
function OL(e, t, r) {
  return !r || typeof t != "number" || Ya(t) ? [] : r.length ? Qa(r.flatMap((i) => {
    var u = Mt(e, i.dataKey), c, f;
    if (Array.isArray(u) ? [c, f] = u : c = f = u, !(!at(c) || !at(f)))
      return [t - c, t + f];
  })) : [];
}
var rn = (e) => {
  var t = tn(e), r = Vo(e);
  return Zo(e, t, r);
}, Ks = q([rn], (e) => e?.dataKey), EL = q([rM, kT, rn], oC), lM = (e, t, r, i) => {
  var u = {}, c = t.reduce((f, d) => {
    if (d.stackId == null)
      return f;
    var v = f[d.stackId];
    return v == null && (v = []), v.push(d), f[d.stackId] = v, f;
  }, u);
  return Object.fromEntries(Object.entries(c).map((f) => {
    var [d, v] = f, m = i ? [...v].reverse() : v, g = m.map(uC);
    return [d, {
      // @ts-expect-error getStackedData requires that the input is array of objects, Recharts does not test for that
      stackedData: K5(e, g, r),
      graphicalItems: m
    }];
  }));
}, AL = q([EL, rM, ks, FT], lM), uM = (e, t, r, i) => {
  var {
    dataStartIndex: u,
    dataEndIndex: c
  } = t;
  if (i == null && r !== "zAxis") {
    var f = Q5(e, u, c);
    if (!(f != null && f[0] === 0 && f[1] === 0))
      return f;
  }
}, TL = q([Nt], (e) => e.allowDataOverflow), r1 = (e) => {
  var t;
  if (e == null || !("domain" in e))
    return Pg;
  if (e.domain != null)
    return e.domain;
  if ("ticks" in e && e.ticks != null) {
    if (e.type === "number") {
      var r = Qa(e.ticks);
      return [Math.min(...r), Math.max(...r)];
    }
    if (e.type === "category")
      return e.ticks.map(String);
  }
  return (t = e?.domain) !== null && t !== void 0 ? t : Pg;
}, a1 = q([Nt], r1), i1 = q([a1, TL], HT), CL = q([AL, nl, Ot, i1], uM, {
  memoizeOptions: {
    resultEqualityCheck: v0
  }
}), O0 = (e) => e.errorBars, ML = (e, t, r) => e.flatMap((i) => t[i.id]).filter(Boolean).filter((i) => iM(r, i)), Ph = function() {
  for (var t = arguments.length, r = new Array(t), i = 0; i < t; i++)
    r[i] = arguments[i];
  var u = r.filter(Boolean);
  if (u.length !== 0) {
    var c = u.flat(), f = Math.min(...c), d = Math.max(...c);
    return [f, d];
  }
}, l1 = (e, t, r, i, u) => {
  var c, f;
  if (r.length > 0 && e.forEach((d) => {
    r.forEach((v) => {
      var m, g, p = (m = i[v.id]) === null || m === void 0 ? void 0 : m.filter((A) => iM(u, A)), y = Mt(d, (g = t.dataKey) !== null && g !== void 0 ? g : v.dataKey), _ = OL(d, y, p);
      if (_.length >= 2) {
        var S = Math.min(..._), x = Math.max(..._);
        (c == null || S < c) && (c = S), (f == null || x > f) && (f = x);
      }
      var E = wO(y);
      E != null && (c = c == null ? E[0] : Math.min(c, E[0]), f = f == null ? E[1] : Math.max(f, E[1]));
    });
  }), t?.dataKey != null && e.forEach((d) => {
    var v = wO(Mt(d, t.dataKey));
    v != null && (c = c == null ? v[0] : Math.min(c, v[0]), f = f == null ? v[1] : Math.max(f, v[1]));
  }), at(c) && at(f))
    return [c, f];
}, NL = q([t1, Nt, _L, O0, Ot], l1, {
  memoizeOptions: {
    resultEqualityCheck: v0
  }
});
function DL(e) {
  var {
    value: t
  } = e;
  if (vs(t) || t instanceof Date)
    return t;
}
var jL = (e, t, r) => {
  var i = e.map(DL).filter((u) => u != null);
  return r && (t.dataKey == null || t.allowDuplicatedCategory && DA(i)) ? LT(0, e.length) : t.allowDuplicatedCategory ? i : Array.from(new Set(i));
}, oM = (e) => e.referenceElements.dots, Qo = (e, t, r) => e.filter((i) => i.ifOverflow === "extendDomain").filter((i) => t === "xAxis" ? i.xAxisId === r : i.yAxisId === r), zL = q([oM, Ot, Hs], Qo), cM = (e) => e.referenceElements.areas, RL = q([cM, Ot, Hs], Qo), sM = (e) => e.referenceElements.lines, PL = q([sM, Ot, Hs], Qo), fM = (e, t) => {
  if (e != null) {
    var r = Qa(e.map((i) => t === "xAxis" ? i.x : i.y));
    if (r.length !== 0)
      return [Math.min(...r), Math.max(...r)];
  }
}, UL = q(zL, Ot, fM), dM = (e, t) => {
  if (e != null) {
    var r = Qa(e.flatMap((i) => [t === "xAxis" ? i.x1 : i.y1, t === "xAxis" ? i.x2 : i.y2]));
    if (r.length !== 0)
      return [Math.min(...r), Math.max(...r)];
  }
}, IL = q([RL, Ot], dM);
function LL(e) {
  var t;
  if (e.x != null)
    return Qa([e.x]);
  var r = (t = e.segment) === null || t === void 0 ? void 0 : t.map((i) => i.x);
  return r == null || r.length === 0 ? [] : Qa(r);
}
function kL(e) {
  var t;
  if (e.y != null)
    return Qa([e.y]);
  var r = (t = e.segment) === null || t === void 0 ? void 0 : t.map((i) => i.y);
  return r == null || r.length === 0 ? [] : Qa(r);
}
var hM = (e, t) => {
  if (e != null) {
    var r = e.flatMap((i) => t === "xAxis" ? LL(i) : kL(i));
    if (r.length !== 0)
      return [Math.min(...r), Math.max(...r)];
  }
}, HL = q([PL, Ot], hM), BL = q(UL, HL, IL, (e, t, r) => Ph(e, r, t)), u1 = (e, t, r, i, u, c, f, d) => {
  if (r != null)
    return r;
  var v = f === "vertical" && d === "xAxis" || f === "horizontal" && d === "yAxis", m = v ? Ph(i, c, u) : Ph(c, u);
  return u8(t, m, e.allowDataOverflow);
}, $L = q([Nt, a1, i1, CL, NL, BL, _t, Ot], u1, {
  memoizeOptions: {
    resultEqualityCheck: v0
  }
}), qL = [0, 1], o1 = (e, t, r, i, u, c, f) => {
  if (!((e == null || r == null || r.length === 0) && f === void 0)) {
    var {
      dataKey: d,
      type: v
    } = e, m = el(t, c);
    if (m && d == null) {
      var g;
      return LT(0, (g = r?.length) !== null && g !== void 0 ? g : 0);
    }
    return v === "category" ? jL(i, e, m) : u === "expand" ? qL : f;
  }
}, c1 = q([Nt, _t, t1, Vs, ks, Ot, $L], o1), ol = q([Nt, nM, JT], eM), s1 = (e, t, r) => {
  var {
    niceTicks: i
  } = t;
  if (i !== "none") {
    var u = r1(t), c = Array.isArray(u) && (u[0] === "auto" || u[1] === "auto");
    if ((i === "snap125" || i === "adaptive") && t != null && t.tickCount && ga(e)) {
      if (c)
        return Mw(e, t.tickCount, t.allowDecimals, i);
      if (t.type === "number")
        return Nw(e, t.tickCount, t.allowDecimals, i);
    }
    if (i === "auto" && r === "linear" && t != null && t.tickCount) {
      if (c && ga(e))
        return Mw(e, t.tickCount, t.allowDecimals, "adaptive");
      if (t.type === "number" && ga(e))
        return Nw(e, t.tickCount, t.allowDecimals, "adaptive");
    }
  }
}, f1 = q([c1, Zo, ol], s1), d1 = (e, t, r, i) => {
  if (
    /*
     * Angle axis for some reason uses nice ticks when rendering axis tick labels,
     * but doesn't use nice ticks for extending domain like all the other axes do.
     * Not really sure why? Is there a good reason,
     * or is it just because someone added support for nice ticks to the other axes and forgot this one?
     */
    i !== "angleAxis" && e?.type === "number" && ga(t) && Array.isArray(r) && r.length > 0
  ) {
    var u, c, f = t[0], d = (u = r[0]) !== null && u !== void 0 ? u : 0, v = t[1], m = (c = r[r.length - 1]) !== null && c !== void 0 ? c : 0;
    return [Math.min(f, d), Math.max(v, m)];
  }
  return t;
}, GL = q([Nt, c1, f1, Ot], d1), YL = q(Vs, Nt, (e, t) => {
  if (!(!t || t.type !== "number")) {
    var r = 1 / 0, i = Array.from(Qa(e.map((p) => p.value))).sort((p, y) => p - y), u = i[0], c = i[i.length - 1];
    if (u == null || c == null)
      return 1 / 0;
    var f = c - u;
    if (f === 0)
      return 1 / 0;
    for (var d = 0; d < i.length - 1; d++) {
      var v = i[d], m = i[d + 1];
      if (!(v == null || m == null)) {
        var g = m - v;
        r = Math.min(r, g);
      }
    }
    return r / f;
  }
}), vM = q(YL, _t, d8, gn, (e, t, r, i, u) => u, (e, t, r, i, u) => {
  if (!at(e))
    return 0;
  var c = t === "vertical" ? i.height : i.width;
  if (u === "gap")
    return e * c / 2;
  if (u === "no-gap") {
    var f = ar(r, e * c), d = e * c / 2;
    return d - f - (d - f) / c * f;
  }
  return 0;
}), VL = (e, t, r) => {
  var i = ll(e, t);
  return i == null || typeof i.padding != "string" ? 0 : vM(e, "xAxis", t, r, i.padding);
}, KL = (e, t, r) => {
  var i = ul(e, t);
  return i == null || typeof i.padding != "string" ? 0 : vM(e, "yAxis", t, r, i.padding);
}, XL = q(ll, VL, (e, t) => {
  var r, i;
  if (e == null)
    return {
      left: 0,
      right: 0
    };
  var {
    padding: u
  } = e;
  return typeof u == "string" ? {
    left: t,
    right: t
  } : {
    left: ((r = u.left) !== null && r !== void 0 ? r : 0) + t,
    right: ((i = u.right) !== null && i !== void 0 ? i : 0) + t
  };
}), ZL = q(ul, KL, (e, t) => {
  var r, i;
  if (e == null)
    return {
      top: 0,
      bottom: 0
    };
  var {
    padding: u
  } = e;
  return typeof u == "string" ? {
    top: t,
    bottom: t
  } : {
    top: ((r = u.top) !== null && r !== void 0 ? r : 0) + t,
    bottom: ((i = u.bottom) !== null && i !== void 0 ? i : 0) + t
  };
}), QL = q([gn, XL, u0, l0, (e, t, r) => r], (e, t, r, i, u) => {
  var {
    padding: c
  } = i;
  return u ? [c.left, r.width - c.right] : [e.left + t.left, e.left + e.width - t.right];
}), FL = q([gn, _t, ZL, u0, l0, (e, t, r) => r], (e, t, r, i, u, c) => {
  var {
    padding: f
  } = u;
  return c ? [i.height - f.bottom, f.top] : t === "horizontal" ? [e.top + e.height - r.bottom, e.top + r.top] : [e.top + r.top, e.top + e.height - r.bottom];
}), Xs = (e, t, r, i) => {
  var u;
  switch (t) {
    case "xAxis":
      return QL(e, r, i);
    case "yAxis":
      return FL(e, r, i);
    case "zAxis":
      return (u = Qy(e, r)) === null || u === void 0 ? void 0 : u.range;
    case "angleAxis":
      return aC(e);
    case "radiusAxis":
      return iC(e, r);
    default:
      return;
  }
}, mM = q([Nt, Xs], d0), JL = q([ol, GL], cC), h1 = q([Nt, ol, JL, mM], Zy), pM = (e, t, r, i) => {
  if (!(r == null || r.dataKey == null)) {
    var {
      type: u,
      scale: c
    } = r, f = el(e, i);
    if (f && (u === "number" || c !== "auto"))
      return t.map((d) => d.value);
  }
}, v1 = q([_t, Vs, Zo, Ot], pM), E0 = q([h1], wy);
q([h1], oL);
q([h1, wL], tM);
q([Ys, O0, Ot], ML);
function gM(e, t) {
  return e.id < t.id ? -1 : e.id > t.id ? 1 : 0;
}
var A0 = (e, t) => t, T0 = (e, t, r) => r, WL = q(a0, A0, T0, (e, t, r) => e.filter((i) => i.orientation === t).filter((i) => i.mirror === r).sort(gM)), e7 = q(i0, A0, T0, (e, t, r) => e.filter((i) => i.orientation === t).filter((i) => i.mirror === r).sort(gM)), yM = (e, t) => ({
  width: e.width,
  height: t.height
}), t7 = (e, t) => {
  var r = typeof t.width == "number" ? t.width : Us;
  return {
    width: r,
    height: e.height
  };
};
q(gn, ll, yM);
var n7 = (e, t, r) => {
  switch (t) {
    case "top":
      return e.top;
    case "bottom":
      return r - e.bottom;
    default:
      return 0;
  }
}, r7 = (e, t, r) => {
  switch (t) {
    case "left":
      return e.left;
    case "right":
      return r - e.right;
    default:
      return 0;
  }
}, a7 = q(Wa, gn, WL, A0, T0, (e, t, r, i, u) => {
  var c = {}, f;
  return r.forEach((d) => {
    var v = yM(t, d);
    f == null && (f = n7(t, i, e));
    var m = i === "top" && !u || i === "bottom" && u;
    c[d.id] = f - Number(m) * v.height, f += (m ? -1 : 1) * v.height;
  }), c;
}), i7 = q(Ja, gn, e7, A0, T0, (e, t, r, i, u) => {
  var c = {}, f;
  return r.forEach((d) => {
    var v = t7(t, d);
    f == null && (f = r7(t, i, e));
    var m = i === "left" && !u || i === "right" && u;
    c[d.id] = f - Number(m) * v.width, f += (m ? -1 : 1) * v.width;
  }), c;
}), l7 = (e, t) => {
  var r = ll(e, t);
  if (r != null)
    return a7(e, r.orientation, r.mirror);
};
q([gn, ll, l7, (e, t) => t], (e, t, r, i) => {
  if (t != null) {
    var u = r?.[i];
    return u == null ? {
      x: e.left,
      y: 0
    } : {
      x: e.left,
      y: u
    };
  }
});
var u7 = (e, t) => {
  var r = ul(e, t);
  if (r != null)
    return i7(e, r.orientation, r.mirror);
};
q([gn, ul, u7, (e, t) => t], (e, t, r, i) => {
  if (t != null) {
    var u = r?.[i];
    return u == null ? {
      x: 0,
      y: e.top
    } : {
      x: u,
      y: e.top
    };
  }
});
q(gn, ul, (e, t) => {
  var r = typeof t.width == "number" ? t.width : Us;
  return {
    width: r,
    height: e.height
  };
});
var bM = (e, t, r, i) => {
  if (r != null) {
    var {
      allowDuplicatedCategory: u,
      type: c,
      dataKey: f
    } = r, d = el(e, i), v = t.map((m) => m.value);
    if (f && d && c === "category" && u && DA(v))
      return v;
  }
}, m1 = q([_t, Vs, Nt, Ot], bM);
q([_t, gL, ol, E0, m1, v1, Xs, f1, Ot], (e, t, r, i, u, c, f, d, v) => {
  if (t != null) {
    var m = el(e, v);
    return {
      angle: t.angle,
      interval: t.interval,
      minTickGap: t.minTickGap,
      orientation: t.orientation,
      tick: t.tick,
      tickCount: t.tickCount,
      tickFormatter: t.tickFormatter,
      ticks: t.ticks,
      type: t.type,
      unit: t.unit,
      axisType: v,
      categoricalDomain: c,
      duplicateDomain: u,
      isCategorical: m,
      niceTicks: d,
      range: f,
      realScaleType: r,
      scale: i
    };
  }
});
var o7 = (e, t, r, i, u, c, f, d, v) => {
  if (!(t == null || i == null)) {
    var m = el(e, v), {
      type: g,
      ticks: p,
      tickCount: y
    } = t, _ = (
      // @ts-expect-error This is testing for `scaleBand` but for band axis the type is reported as `band` so this looks like a dead code with a workaround elsewhere?
      r === "scaleBand" && typeof i.bandwidth == "function" ? i.bandwidth() / 2 : 2
    ), S = g === "category" && i.bandwidth ? i.bandwidth() / _ : 0;
    S = v === "angleAxis" && c != null && c.length >= 2 ? Bn(c[0] - c[1]) * 2 * S : S;
    var x = p || u;
    return x ? x.map((E, A) => {
      var C = f ? f.indexOf(E) : E, N = i.map(C);
      return at(N) ? {
        index: A,
        coordinate: N + S,
        value: E,
        offset: S
      } : null;
    }).filter(va) : m && d ? d.map((E, A) => {
      var C = i.map(E);
      return at(C) ? {
        coordinate: C + S,
        value: E,
        index: A,
        offset: S
      } : null;
    }).filter(va) : i.ticks ? i.ticks(y).map((E, A) => {
      var C = i.map(E);
      return at(C) ? {
        coordinate: C + S,
        value: E,
        index: A,
        offset: S
      } : null;
    }).filter(va) : i.domain().map((E, A) => {
      var C = i.map(E);
      return at(C) ? {
        coordinate: C + S,
        // @ts-expect-error can't use Date as index
        value: f ? f[E] : E,
        index: A,
        offset: S
      } : null;
    }).filter(va);
  }
};
q([_t, Zo, ol, E0, f1, Xs, m1, v1, Ot], o7);
var c7 = (e, t, r, i, u, c, f) => {
  if (!(t == null || r == null || i == null || i[0] === i[1])) {
    var d = el(e, f), {
      tickCount: v
    } = t, m = 0;
    return m = f === "angleAxis" && i?.length >= 2 ? Bn(i[0] - i[1]) * 2 * m : m, d && c ? c.map((g, p) => {
      var y = r.map(g);
      return at(y) ? {
        coordinate: y + m,
        value: g,
        index: p,
        offset: m
      } : null;
    }).filter(va) : r.ticks ? r.ticks(v).map((g, p) => {
      var y = r.map(g);
      return at(y) ? {
        coordinate: y + m,
        value: g,
        index: p,
        offset: m
      } : null;
    }).filter(va) : r.domain().map((g, p) => {
      var y = r.map(g);
      return at(y) ? {
        coordinate: y + m,
        // @ts-expect-error can't use unknown as index
        value: u ? u[g] : g,
        index: p,
        offset: m
      } : null;
    }).filter(va);
  }
};
q([_t, Zo, E0, Xs, m1, v1, Ot], c7);
q(Nt, E0, (e, t) => {
  if (!(e == null || t == null))
    return Rh(Rh({}, e), {}, {
      scale: t
    });
});
var s7 = q([Nt, ol, c1, mM], Zy), f7 = q([s7], wy);
q((e, t, r) => Qy(e, r), f7, (e, t) => {
  if (!(e == null || t == null))
    return Rh(Rh({}, e), {}, {
      scale: t
    });
});
var d7 = q([_t, a0, i0], (e, t, r) => {
  switch (e) {
    case "horizontal":
      return t.some((i) => i.reversed) ? "right-to-left" : "left-to-right";
    case "vertical":
      return r.some((i) => i.reversed) ? "bottom-to-top" : "top-to-bottom";
    // TODO: make this better. For now, right arrow triggers "forward", left arrow "back"
    // however, the tooltip moves an unintuitive direction because of how the indices are rendered
    case "centric":
    case "radial":
      return "left-to-right";
    default:
      return;
  }
}), h7 = (e, t, r) => {
  var i;
  return (i = e.renderedTicks[t]) === null || i === void 0 ? void 0 : i[r];
};
q([h7], (e) => {
  if (!(!e || e.length === 0))
    return (t) => {
      var r, i = 1 / 0, u = e[0];
      for (var c of e) {
        var f = Math.abs(c.coordinate - t);
        f < i && (i = f, u = c);
      }
      return (r = u) === null || r === void 0 ? void 0 : r.value;
    };
});
var _M = (e) => e.options.defaultTooltipEventType, xM = (e) => e.options.validateTooltipEventTypes;
function SM(e, t, r) {
  if (e == null)
    return t;
  var i = e ? "axis" : "item";
  return r == null ? t : r.includes(i) ? i : t;
}
function wM(e, t) {
  var r = _M(e), i = xM(e);
  return SM(t, r, i);
}
var OM = (e, t) => {
  var r, i = Number(t);
  if (!(Ya(i) || t == null))
    return i >= 0 ? e == null || (r = e[i]) === null || r === void 0 ? void 0 : r.value : void 0;
}, v7 = (e) => e.tooltip.settings, Bi = {
  active: !1,
  index: null,
  dataKey: void 0,
  graphicalItemId: void 0,
  coordinate: void 0
}, m7 = {
  itemInteraction: {
    click: Bi,
    hover: Bi
  },
  axisInteraction: {
    click: Bi,
    hover: Bi
  },
  keyboardInteraction: Bi,
  syncInteraction: {
    active: !1,
    index: null,
    dataKey: void 0,
    label: void 0,
    coordinate: void 0,
    sourceViewBox: void 0,
    graphicalItemId: void 0
  },
  tooltipItemPayloads: [],
  settings: {
    shared: void 0,
    trigger: "hover",
    axisId: 0,
    active: !1,
    defaultIndex: void 0
  }
}, EM = wn({
  name: "tooltip",
  initialState: m7,
  reducers: {
    addTooltipEntrySettings: {
      reducer(e, t) {
        e.tooltipItemPayloads.push(t.payload);
      },
      prepare: mt()
    },
    replaceTooltipEntrySettings: {
      reducer(e, t) {
        var {
          prev: r,
          next: i
        } = t.payload, u = Tr(e).tooltipItemPayloads.indexOf(r);
        u > -1 && (e.tooltipItemPayloads[u] = i);
      },
      prepare: mt()
    },
    removeTooltipEntrySettings: {
      reducer(e, t) {
        var r = Tr(e).tooltipItemPayloads.indexOf(t.payload);
        r > -1 && e.tooltipItemPayloads.splice(r, 1);
      },
      prepare: mt()
    },
    setTooltipSettingsState(e, t) {
      e.settings = t.payload;
    },
    setActiveMouseOverItemIndex(e, t) {
      e.syncInteraction.active = !1, e.keyboardInteraction.active = !1, e.itemInteraction.hover.active = !0, e.itemInteraction.hover.index = t.payload.activeIndex, e.itemInteraction.hover.dataKey = t.payload.activeDataKey, e.itemInteraction.hover.graphicalItemId = t.payload.activeGraphicalItemId, e.itemInteraction.hover.coordinate = t.payload.activeCoordinate;
    },
    mouseLeaveChart(e) {
      e.itemInteraction.hover.active = !1, e.axisInteraction.hover.active = !1;
    },
    mouseLeaveItem(e) {
      e.itemInteraction.hover.active = !1;
    },
    setActiveClickItemIndex(e, t) {
      e.syncInteraction.active = !1, e.itemInteraction.click.active = !0, e.keyboardInteraction.active = !1, e.itemInteraction.click.index = t.payload.activeIndex, e.itemInteraction.click.dataKey = t.payload.activeDataKey, e.itemInteraction.click.graphicalItemId = t.payload.activeGraphicalItemId, e.itemInteraction.click.coordinate = t.payload.activeCoordinate;
    },
    setMouseOverAxisIndex(e, t) {
      e.syncInteraction.active = !1, e.axisInteraction.hover.active = !0, e.keyboardInteraction.active = !1, e.axisInteraction.hover.index = t.payload.activeIndex, e.axisInteraction.hover.dataKey = t.payload.activeDataKey, e.axisInteraction.hover.coordinate = t.payload.activeCoordinate;
    },
    setMouseClickAxisIndex(e, t) {
      e.syncInteraction.active = !1, e.keyboardInteraction.active = !1, e.axisInteraction.click.active = !0, e.axisInteraction.click.index = t.payload.activeIndex, e.axisInteraction.click.dataKey = t.payload.activeDataKey, e.axisInteraction.click.coordinate = t.payload.activeCoordinate;
    },
    setSyncInteraction(e, t) {
      e.syncInteraction = t.payload;
    },
    setKeyboardInteraction(e, t) {
      e.keyboardInteraction.active = t.payload.active, e.keyboardInteraction.index = t.payload.activeIndex, e.keyboardInteraction.coordinate = t.payload.activeCoordinate;
    }
  }
}), {
  addTooltipEntrySettings: p7,
  replaceTooltipEntrySettings: g7,
  removeTooltipEntrySettings: y7,
  setTooltipSettingsState: SY,
  setActiveMouseOverItemIndex: AM,
  mouseLeaveItem: b7,
  mouseLeaveChart: TM,
  setActiveClickItemIndex: _7,
  setMouseOverAxisIndex: CM,
  setMouseClickAxisIndex: x7,
  setSyncInteraction: OO,
  setKeyboardInteraction: Uh
} = EM.actions, S7 = EM.reducer;
function EO(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var i = Object.getOwnPropertySymbols(e);
    t && (i = i.filter(function(u) {
      return Object.getOwnPropertyDescriptor(e, u).enumerable;
    })), r.push.apply(r, i);
  }
  return r;
}
function Ud(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? EO(Object(r), !0).forEach(function(i) {
      w7(e, i, r[i]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : EO(Object(r)).forEach(function(i) {
      Object.defineProperty(e, i, Object.getOwnPropertyDescriptor(r, i));
    });
  }
  return e;
}
function w7(e, t, r) {
  return (t = O7(t)) in e ? Object.defineProperty(e, t, { value: r, enumerable: !0, configurable: !0, writable: !0 }) : e[t] = r, e;
}
function O7(e) {
  var t = E7(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function E7(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var i = r.call(e, t);
    if (typeof i != "object") return i;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
function A7(e, t, r) {
  return t === "axis" ? r === "click" ? e.axisInteraction.click : e.axisInteraction.hover : r === "click" ? e.itemInteraction.click : e.itemInteraction.hover;
}
function T7(e) {
  return e.index != null;
}
var MM = (e, t, r, i) => {
  if (t == null)
    return Bi;
  var u = A7(e, t, r);
  if (u == null)
    return Bi;
  if (u.active)
    return u;
  if (e.keyboardInteraction.active)
    return e.keyboardInteraction;
  if (e.syncInteraction.active && e.syncInteraction.index != null)
    return e.syncInteraction;
  var c = e.settings.active === !0;
  if (T7(u)) {
    if (c)
      return Ud(Ud({}, u), {}, {
        active: !0
      });
  } else if (i != null)
    return {
      active: !0,
      coordinate: void 0,
      dataKey: void 0,
      index: i,
      graphicalItemId: void 0
    };
  return Ud(Ud({}, Bi), {}, {
    coordinate: u.coordinate
  });
};
function C7(e) {
  if (typeof e == "number")
    return Number.isFinite(e) ? e : void 0;
  if (e instanceof Date) {
    var t = e.valueOf();
    return Number.isFinite(t) ? t : void 0;
  }
  var r = Number(e);
  return Number.isFinite(r) ? r : void 0;
}
function M7(e, t) {
  var r = C7(e), i = t[0], u = t[1];
  if (r === void 0)
    return !1;
  var c = Math.min(i, u), f = Math.max(i, u);
  return r >= c && r <= f;
}
function N7(e, t, r) {
  if (r == null || t == null)
    return !0;
  var i = Mt(e, t);
  return i == null || !ga(r) ? !0 : M7(i, r);
}
var p1 = (e, t, r, i) => {
  var u = e?.index;
  if (u == null)
    return null;
  var c = Number(u);
  if (!at(c))
    return u;
  var f = 0, d = 1 / 0;
  t.length > 0 && (d = t.length - 1);
  var v = Math.max(f, Math.min(c, d)), m = t[v];
  return m == null || N7(m, r, i) ? String(v) : null;
}, NM = (e, t, r, i, u, c, f) => {
  if (c != null) {
    var d = f[0], v = d?.getPosition(c);
    if (v != null)
      return v;
    var m = u?.[Number(c)];
    if (m)
      return r === "horizontal" ? {
        x: m.coordinate,
        y: (i.top + t) / 2
      } : {
        x: (i.left + e) / 2,
        y: m.coordinate
      };
  }
}, DM = (e, t, r, i) => {
  if (t === "axis")
    return e.tooltipItemPayloads;
  if (e.tooltipItemPayloads.length === 0)
    return [];
  var u;
  if (r === "hover" ? u = e.itemInteraction.hover.graphicalItemId : u = e.itemInteraction.click.graphicalItemId, e.syncInteraction.active && u == null)
    return e.tooltipItemPayloads;
  if (u == null && i != null) {
    var c = e.tooltipItemPayloads[0];
    return c != null ? [c] : [];
  }
  return e.tooltipItemPayloads.filter((f) => {
    var d;
    return ((d = f.settings) === null || d === void 0 ? void 0 : d.graphicalItemId) === u;
  });
}, jM = (e) => e.options.tooltipPayloadSearcher, Zs = (e) => e.tooltip;
function AO(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var i = Object.getOwnPropertySymbols(e);
    t && (i = i.filter(function(u) {
      return Object.getOwnPropertyDescriptor(e, u).enumerable;
    })), r.push.apply(r, i);
  }
  return r;
}
function TO(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? AO(Object(r), !0).forEach(function(i) {
      D7(e, i, r[i]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : AO(Object(r)).forEach(function(i) {
      Object.defineProperty(e, i, Object.getOwnPropertyDescriptor(r, i));
    });
  }
  return e;
}
function D7(e, t, r) {
  return (t = j7(t)) in e ? Object.defineProperty(e, t, { value: r, enumerable: !0, configurable: !0, writable: !0 }) : e[t] = r, e;
}
function j7(e) {
  var t = z7(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function z7(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var i = r.call(e, t);
    if (typeof i != "object") return i;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
function R7(e) {
  if (typeof e == "string" || typeof e == "number")
    return e;
}
function P7(e) {
  if (typeof e == "string" || typeof e == "number" || typeof e == "boolean")
    return e;
}
function U7(e) {
  if (typeof e == "string" || typeof e == "number")
    return e;
  if (typeof e == "function")
    return (t) => e(t);
}
function CO(e) {
  if (typeof e == "string")
    return e;
}
function I7(e) {
  if (!(e == null || typeof e != "object")) {
    var t = "name" in e ? R7(e.name) : void 0, r = "unit" in e ? P7(e.unit) : void 0, i = "dataKey" in e ? U7(e.dataKey) : void 0, u = "payload" in e ? e.payload : void 0, c = "color" in e ? CO(e.color) : void 0, f = "fill" in e ? CO(e.fill) : void 0;
    return {
      name: t,
      unit: r,
      dataKey: i,
      payload: u,
      color: c,
      fill: f
    };
  }
}
function L7(e, t) {
  return e ?? t;
}
var zM = (e, t, r, i, u, c, f) => {
  if (!(t == null || c == null)) {
    var {
      chartData: d,
      computedData: v,
      dataStartIndex: m,
      dataEndIndex: g
    } = r, p = [];
    return e.reduce((y, _) => {
      var S, {
        dataDefinedOnItem: x,
        settings: E
      } = _, A = L7(x, d), C = Array.isArray(A) ? hT(A, m, g) : A, N = (S = E?.dataKey) !== null && S !== void 0 ? S : i, R = E?.nameKey, D;
      if (i && Array.isArray(C) && /*
       * findEntryInArray won't work for Scatter because Scatter provides an array of arrays
       * as tooltip payloads and findEntryInArray is not prepared to handle that.
       * Sad but also ScatterChart only allows 'item' tooltipEventType
       * and also this is only a problem if there are multiple Scatters and each has its own data array
       * so let's fix that some other time.
       */
      !Array.isArray(C[0]) && /*
       * If the tooltipEventType is 'axis', we should search for the dataKey in the sliced data
       * because thanks to allowDuplicatedCategory=false, the order of elements in the array
       * no longer matches the order of elements in the original data
       * and so we need to search by the active dataKey + label rather than by index.
       *
       * The same happens if multiple graphical items are present in the chart
       * and each of them has its own data array. Those arrays get concatenated
       * and again the tooltip index no longer matches the original data.
       *
       * On the other hand the tooltipEventType 'item' should always search by index
       * because we get the index from interacting over the individual elements
       * which is always accurate, irrespective of the allowDuplicatedCategory setting.
       */
      f === "axis" ? D = Iz(C, i, u) : D = c(C, t, v, R), Array.isArray(D))
        D.forEach((P) => {
          var $, X, F = I7(P), J = F?.name, G = F?.dataKey, se = F?.payload, fe = TO(TO({}, E), {}, {
            name: J,
            unit: F?.unit,
            // Preserve item-level color/fill from graphical items.
            color: ($ = F?.color) !== null && $ !== void 0 ? $ : E?.color,
            fill: (X = F?.fill) !== null && X !== void 0 ? X : E?.fill
          });
          y.push(NS({
            tooltipEntrySettings: fe,
            dataKey: G,
            payload: se,
            value: Mt(se, G),
            name: J == null ? void 0 : String(J)
          }));
        });
      else {
        var M;
        y.push(NS({
          tooltipEntrySettings: E,
          dataKey: N,
          payload: D,
          // getValueByDataKey does not validate the output type
          value: Mt(D, N),
          // getValueByDataKey does not validate the output type
          name: (M = Mt(D, R)) !== null && M !== void 0 ? M : E?.name
        }));
      }
      return y;
    }, p);
  }
}, g1 = q([rn, nM, JT], eM), k7 = q([(e) => e.graphicalItems.cartesianItems, (e) => e.graphicalItems.polarItems], (e, t) => [...e, ...t]), H7 = q([tn, Vo], Fy), Fo = q([k7, rn, H7], Jy, {
  memoizeOptions: {
    resultEqualityCheck: m0
  }
}), B7 = q([Fo], (e) => e.filter(Sy)), $7 = q([Fo], Wy, {
  memoizeOptions: {
    resultEqualityCheck: m0
  }
}), Jo = q([$7, nl], e1), q7 = q([B7, nl, rn], oC), y1 = q([Jo, rn, Fo], n1), RM = q([rn], r1), G7 = q([rn], (e) => e.allowDataOverflow), PM = q([RM, G7], HT), Y7 = q([Fo], (e) => e.filter(Sy)), V7 = q([q7, Y7, ks, FT], lM), K7 = q([V7, nl, tn, PM], uM), X7 = q([Fo], aM), Z7 = q([Jo, rn, X7, O0, tn], l1, {
  memoizeOptions: {
    resultEqualityCheck: v0
  }
}), Q7 = q([oM, tn, Vo], Qo), F7 = q([Q7, tn], fM), J7 = q([cM, tn, Vo], Qo), W7 = q([J7, tn], dM), ek = q([sM, tn, Vo], Qo), tk = q([ek, tn], hM), nk = q([F7, tk, W7], Ph), rk = q([rn, RM, PM, K7, Z7, nk, _t, tn], u1), Qs = q([rn, _t, Jo, y1, ks, tn, rk], o1), ak = q([Qs, rn, g1], s1), ik = q([rn, Qs, ak, tn], d1), UM = (e) => {
  var t = tn(e), r = Vo(e), i = !1;
  return Xs(e, t, r, i);
}, IM = q([rn, UM], d0), lk = q([rn, g1, ik, IM], Zy), uk = q([lk], wy), ok = q([_t, y1, rn, tn], bM), ck = q([_t, y1, rn, tn], pM), sk = (e, t, r, i, u, c, f, d) => {
  if (t) {
    var {
      type: v
    } = t, m = el(e, d);
    if (i) {
      var g = r === "scaleBand" && i.bandwidth ? i.bandwidth() / 2 : 2, p = v === "category" && i.bandwidth ? i.bandwidth() / g : 0;
      return p = d === "angleAxis" && u != null && u?.length >= 2 ? Bn(u[0] - u[1]) * 2 * p : p, m && f ? f.map((y, _) => {
        var S = i.map(y);
        return at(S) ? {
          coordinate: S + p,
          value: y,
          index: _,
          offset: p
        } : null;
      }).filter(va) : i.domain().map((y, _) => {
        var S = i.map(y);
        return at(S) ? {
          coordinate: S + p,
          // @ts-expect-error can't use Date as an index
          value: c ? c[y] : y,
          index: _,
          offset: p
        } : null;
      }).filter(va);
    }
  }
}, cl = q([_t, rn, g1, uk, UM, ok, ck, tn], sk), b1 = q([_M, xM, v7], (e, t, r) => SM(r.shared, e, t)), LM = (e) => e.tooltip.settings.trigger, _1 = (e) => e.tooltip.settings.defaultIndex, Fs = q([Zs, b1, LM, _1], MM), Cs = q([Fs, Jo, Ks, Qs], p1), kM = q([cl, Cs], OM), HM = q([Fs], (e) => {
  if (e)
    return e.dataKey;
}), fk = q([Fs], (e) => {
  if (e)
    return e.graphicalItemId;
}), BM = q([Zs, b1, LM, _1], DM), dk = q([Ja, Wa, _t, gn, cl, _1, BM], NM), hk = q([Fs, dk], (e, t) => e != null && e.coordinate ? e.coordinate : t), vk = q([Fs], (e) => {
  var t;
  return (t = e?.active) !== null && t !== void 0 ? t : !1;
}), mk = q([BM, Cs, nl, Ks, kM, jM, b1], zM);
q([mk], (e) => {
  if (e != null) {
    var t = e.map((r) => r.payload).filter((r) => r != null);
    return Array.from(new Set(t));
  }
});
function MO(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var i = Object.getOwnPropertySymbols(e);
    t && (i = i.filter(function(u) {
      return Object.getOwnPropertyDescriptor(e, u).enumerable;
    })), r.push.apply(r, i);
  }
  return r;
}
function bo(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? MO(Object(r), !0).forEach(function(i) {
      pk(e, i, r[i]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : MO(Object(r)).forEach(function(i) {
      Object.defineProperty(e, i, Object.getOwnPropertyDescriptor(r, i));
    });
  }
  return e;
}
function pk(e, t, r) {
  return (t = gk(t)) in e ? Object.defineProperty(e, t, { value: r, enumerable: !0, configurable: !0, writable: !0 }) : e[t] = r, e;
}
function gk(e) {
  var t = yk(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function yk(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var i = r.call(e, t);
    if (typeof i != "object") return i;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
var bk = (e, t, r, i) => {
  var u = t.find((c) => c && c.index === r);
  if (u) {
    if (e === "horizontal")
      return {
        x: u.coordinate,
        y: i.relativeY
      };
    if (e === "vertical")
      return {
        x: i.relativeX,
        y: u.coordinate
      };
  }
  return {
    x: 0,
    y: 0
  };
}, _k = (e, t, r, i) => {
  var u = t.find((m) => m && m.index === r);
  if (u) {
    if (e === "centric") {
      var c = u.coordinate, {
        radius: f
      } = i;
      return bo(bo(bo({}, i), xn(i.cx, i.cy, f, c)), {}, {
        angle: c,
        radius: f
      });
    }
    var d = u.coordinate, {
      angle: v
    } = i;
    return bo(bo(bo({}, i), xn(i.cx, i.cy, d, v)), {}, {
      angle: v,
      radius: d
    });
  }
  return {
    angle: 0,
    clockWise: !1,
    cx: 0,
    cy: 0,
    endAngle: 0,
    innerRadius: 0,
    outerRadius: 0,
    radius: 0,
    startAngle: 0,
    x: 0,
    y: 0
  };
};
function xk(e, t) {
  var {
    relativeX: r,
    relativeY: i
  } = e;
  return r >= t.left && r <= t.left + t.width && i >= t.top && i <= t.top + t.height;
}
var $M = (e, t, r, i, u) => {
  var c, f = (c = t?.length) !== null && c !== void 0 ? c : 0;
  if (f <= 1 || e == null)
    return 0;
  if (i === "angleAxis" && u != null && Math.abs(Math.abs(u[1] - u[0]) - 360) <= 1e-6)
    for (var d = 0; d < f; d++) {
      var v, m, g, p, y, _ = d > 0 ? (v = r[d - 1]) === null || v === void 0 ? void 0 : v.coordinate : (m = r[f - 1]) === null || m === void 0 ? void 0 : m.coordinate, S = (g = r[d]) === null || g === void 0 ? void 0 : g.coordinate, x = d >= f - 1 ? (p = r[0]) === null || p === void 0 ? void 0 : p.coordinate : (y = r[d + 1]) === null || y === void 0 ? void 0 : y.coordinate, E = void 0;
      if (!(_ == null || S == null || x == null))
        if (Bn(S - _) !== Bn(x - S)) {
          var A = [];
          if (Bn(x - S) === Bn(u[1] - u[0])) {
            E = x;
            var C = S + u[1] - u[0];
            A[0] = Math.min(C, (C + _) / 2), A[1] = Math.max(C, (C + _) / 2);
          } else {
            E = _;
            var N = x + u[1] - u[0];
            A[0] = Math.min(S, (N + S) / 2), A[1] = Math.max(S, (N + S) / 2);
          }
          var R = [Math.min(S, (E + S) / 2), Math.max(S, (E + S) / 2)];
          if (e > R[0] && e <= R[1] || e >= A[0] && e <= A[1]) {
            var D;
            return (D = r[d]) === null || D === void 0 ? void 0 : D.index;
          }
        } else {
          var M = Math.min(_, x), P = Math.max(_, x);
          if (e > (M + S) / 2 && e <= (P + S) / 2) {
            var $;
            return ($ = r[d]) === null || $ === void 0 ? void 0 : $.index;
          }
        }
    }
  else if (t)
    for (var X = 0; X < f; X++) {
      var F = t[X];
      if (F != null) {
        var J = t[X + 1], G = t[X - 1];
        if (X === 0 && J != null && e <= (F.coordinate + J.coordinate) / 2 || X === f - 1 && G != null && e > (F.coordinate + G.coordinate) / 2 || X > 0 && X < f - 1 && G != null && J != null && e > (F.coordinate + G.coordinate) / 2 && e <= (F.coordinate + J.coordinate) / 2)
          return F.index;
      }
    }
  return -1;
}, x1 = (e, t) => t, qM = (e, t, r) => r, S1 = (e, t, r, i) => i, Sk = q(cl, (e) => UA(e, (t) => t.coordinate)), w1 = q([Zs, x1, qM, S1], MM), O1 = q([w1, Jo, Ks, Qs], p1), GM = q([Zs, x1, qM, S1], DM), Ih = q([Ja, Wa, _t, gn, cl, S1, GM], NM);
q([w1, Ih], (e, t) => {
  var r;
  return (r = e.coordinate) !== null && r !== void 0 ? r : t;
});
var wk = q([cl, O1], OM);
q([GM, O1, nl, Ks, wk, jM, x1], zM);
q([w1, O1], (e, t) => ({
  isActive: e.active && t != null,
  activeIndex: t
}));
var Ok = (e, t, r, i, u, c, f) => {
  if (!(!e || !r || !i || !u) && xk(e, f)) {
    var d = F5(e, t), v = $M(d, c, u, r, i), m = bk(t, u, v, e);
    return {
      activeIndex: String(v),
      activeCoordinate: m
    };
  }
}, Ek = (e, t, r, i, u, c, f) => {
  if (!(!e || !i || !u || !c || !r)) {
    var d = t8(e, r);
    if (d) {
      var v = J5(d, t), m = $M(v, f, c, i, u), g = _k(t, c, m, d);
      return {
        activeIndex: String(m),
        activeCoordinate: g
      };
    }
  }
}, Ak = (e, t, r, i, u, c, f, d) => {
  if (!(!e || !t || !i || !u || !c))
    return t === "horizontal" || t === "vertical" ? Ok(e, t, i, u, c, f, d) : Ek(e, t, r, i, u, c, f);
}, Tk = q((e) => e.zIndex.zIndexMap, (e, t) => t, (e, t, r) => r, (e, t, r) => {
  if (t != null) {
    var i = e[t];
    if (i != null)
      return r ? i.panoramaElement : i.element;
  }
}), Ck = q((e) => e.zIndex.zIndexMap, (e) => {
  var t = Object.keys(e).map((i) => parseInt(i, 10)).concat(Object.values(hu)), r = Array.from(new Set(t));
  return r.sort((i, u) => i - u);
}, {
  memoizeOptions: {
    resultEqualityCheck: _8
  }
});
function NO(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var i = Object.getOwnPropertySymbols(e);
    t && (i = i.filter(function(u) {
      return Object.getOwnPropertyDescriptor(e, u).enumerable;
    })), r.push.apply(r, i);
  }
  return r;
}
function DO(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? NO(Object(r), !0).forEach(function(i) {
      Mk(e, i, r[i]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : NO(Object(r)).forEach(function(i) {
      Object.defineProperty(e, i, Object.getOwnPropertyDescriptor(r, i));
    });
  }
  return e;
}
function Mk(e, t, r) {
  return (t = Nk(t)) in e ? Object.defineProperty(e, t, { value: r, enumerable: !0, configurable: !0, writable: !0 }) : e[t] = r, e;
}
function Nk(e) {
  var t = Dk(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function Dk(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var i = r.call(e, t);
    if (typeof i != "object") return i;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
var jk = {}, zk = {
  zIndexMap: Object.values(hu).reduce((e, t) => DO(DO({}, e), {}, {
    [t]: {
      element: void 0,
      panoramaElement: void 0,
      consumers: 0
    }
  }), jk)
}, Rk = new Set(Object.values(hu));
function Pk(e) {
  return Rk.has(e);
}
var YM = wn({
  name: "zIndex",
  initialState: zk,
  reducers: {
    registerZIndexPortal: {
      reducer: (e, t) => {
        var {
          zIndex: r
        } = t.payload;
        e.zIndexMap[r] ? e.zIndexMap[r].consumers += 1 : e.zIndexMap[r] = {
          consumers: 1,
          element: void 0,
          panoramaElement: void 0
        };
      },
      prepare: mt()
    },
    unregisterZIndexPortal: {
      reducer: (e, t) => {
        var {
          zIndex: r
        } = t.payload;
        e.zIndexMap[r] && (e.zIndexMap[r].consumers -= 1, e.zIndexMap[r].consumers <= 0 && !Pk(r) && delete e.zIndexMap[r]);
      },
      prepare: mt()
    },
    registerZIndexPortalElement: {
      reducer: (e, t) => {
        var {
          zIndex: r,
          element: i,
          isPanorama: u
        } = t.payload;
        e.zIndexMap[r] ? u ? e.zIndexMap[r].panoramaElement = i : e.zIndexMap[r].element = i : e.zIndexMap[r] = {
          consumers: 0,
          element: u ? void 0 : i,
          panoramaElement: u ? i : void 0
        };
      },
      prepare: mt()
    },
    unregisterZIndexPortalElement: {
      reducer: (e, t) => {
        var {
          zIndex: r
        } = t.payload;
        e.zIndexMap[r] && (t.payload.isPanorama ? e.zIndexMap[r].panoramaElement = void 0 : e.zIndexMap[r].element = void 0);
      },
      prepare: mt()
    }
  }
}), {
  registerZIndexPortal: Uk,
  unregisterZIndexPortal: Ik,
  registerZIndexPortalElement: Lk,
  unregisterZIndexPortalElement: kk
} = YM.actions, Hk = YM.reducer;
function C0(e) {
  var {
    zIndex: t,
    children: r
  } = e, i = T6(), u = i && t !== void 0 && t !== 0, c = tl(), f = Vt();
  w.useLayoutEffect(() => u ? (f(Uk({
    zIndex: t
  })), () => {
    f(Ik({
      zIndex: t
    }));
  }) : Ds, [f, t, u]);
  var d = dt((v) => Tk(v, t, c));
  return u ? d ? /* @__PURE__ */ Yg.createPortal(r, d) : null : r;
}
var Bk = /* @__PURE__ */ w.createContext(null), kp = { exports: {} }, jO;
function $k() {
  return jO || (jO = 1, (function(e) {
    var t = Object.prototype.hasOwnProperty, r = "~";
    function i() {
    }
    Object.create && (i.prototype = /* @__PURE__ */ Object.create(null), new i().__proto__ || (r = !1));
    function u(v, m, g) {
      this.fn = v, this.context = m, this.once = g || !1;
    }
    function c(v, m, g, p, y) {
      if (typeof g != "function")
        throw new TypeError("The listener must be a function");
      var _ = new u(g, p || v, y), S = r ? r + m : m;
      return v._events[S] ? v._events[S].fn ? v._events[S] = [v._events[S], _] : v._events[S].push(_) : (v._events[S] = _, v._eventsCount++), v;
    }
    function f(v, m) {
      --v._eventsCount === 0 ? v._events = new i() : delete v._events[m];
    }
    function d() {
      this._events = new i(), this._eventsCount = 0;
    }
    d.prototype.eventNames = function() {
      var m = [], g, p;
      if (this._eventsCount === 0) return m;
      for (p in g = this._events)
        t.call(g, p) && m.push(r ? p.slice(1) : p);
      return Object.getOwnPropertySymbols ? m.concat(Object.getOwnPropertySymbols(g)) : m;
    }, d.prototype.listeners = function(m) {
      var g = r ? r + m : m, p = this._events[g];
      if (!p) return [];
      if (p.fn) return [p.fn];
      for (var y = 0, _ = p.length, S = new Array(_); y < _; y++)
        S[y] = p[y].fn;
      return S;
    }, d.prototype.listenerCount = function(m) {
      var g = r ? r + m : m, p = this._events[g];
      return p ? p.fn ? 1 : p.length : 0;
    }, d.prototype.emit = function(m, g, p, y, _, S) {
      var x = r ? r + m : m;
      if (!this._events[x]) return !1;
      var E = this._events[x], A = arguments.length, C, N;
      if (E.fn) {
        switch (E.once && this.removeListener(m, E.fn, void 0, !0), A) {
          case 1:
            return E.fn.call(E.context), !0;
          case 2:
            return E.fn.call(E.context, g), !0;
          case 3:
            return E.fn.call(E.context, g, p), !0;
          case 4:
            return E.fn.call(E.context, g, p, y), !0;
          case 5:
            return E.fn.call(E.context, g, p, y, _), !0;
          case 6:
            return E.fn.call(E.context, g, p, y, _, S), !0;
        }
        for (N = 1, C = new Array(A - 1); N < A; N++)
          C[N - 1] = arguments[N];
        E.fn.apply(E.context, C);
      } else {
        var R = E.length, D;
        for (N = 0; N < R; N++)
          switch (E[N].once && this.removeListener(m, E[N].fn, void 0, !0), A) {
            case 1:
              E[N].fn.call(E[N].context);
              break;
            case 2:
              E[N].fn.call(E[N].context, g);
              break;
            case 3:
              E[N].fn.call(E[N].context, g, p);
              break;
            case 4:
              E[N].fn.call(E[N].context, g, p, y);
              break;
            default:
              if (!C) for (D = 1, C = new Array(A - 1); D < A; D++)
                C[D - 1] = arguments[D];
              E[N].fn.apply(E[N].context, C);
          }
      }
      return !0;
    }, d.prototype.on = function(m, g, p) {
      return c(this, m, g, p, !1);
    }, d.prototype.once = function(m, g, p) {
      return c(this, m, g, p, !0);
    }, d.prototype.removeListener = function(m, g, p, y) {
      var _ = r ? r + m : m;
      if (!this._events[_]) return this;
      if (!g)
        return f(this, _), this;
      var S = this._events[_];
      if (S.fn)
        S.fn === g && (!y || S.once) && (!p || S.context === p) && f(this, _);
      else {
        for (var x = 0, E = [], A = S.length; x < A; x++)
          (S[x].fn !== g || y && !S[x].once || p && S[x].context !== p) && E.push(S[x]);
        E.length ? this._events[_] = E.length === 1 ? E[0] : E : f(this, _);
      }
      return this;
    }, d.prototype.removeAllListeners = function(m) {
      var g;
      return m ? (g = r ? r + m : m, this._events[g] && f(this, g)) : (this._events = new i(), this._eventsCount = 0), this;
    }, d.prototype.off = d.prototype.removeListener, d.prototype.addListener = d.prototype.on, d.prefixed = r, d.EventEmitter = d, e.exports = d;
  })(kp)), kp.exports;
}
var qk = $k();
const Gk = /* @__PURE__ */ $E(qk);
var Lh = new Gk(), zO = "recharts.syncEvent.tooltip", RO = "recharts.syncEvent.brush", Yk = (e, t) => {
  if (t && Array.isArray(e)) {
    var r = Number.parseInt(t, 10);
    if (!Ya(r))
      return e[r];
  }
}, Vk = {
  chartName: "",
  tooltipPayloadSearcher: () => {
  },
  eventEmitter: void 0,
  defaultTooltipEventType: "axis"
}, VM = wn({
  name: "options",
  initialState: Vk,
  reducers: {
    createEventEmitter: (e) => {
      e.eventEmitter == null && (e.eventEmitter = /* @__PURE__ */ Symbol("rechartsEventEmitter"));
    }
  }
}), Kk = VM.reducer, {
  createEventEmitter: Xk
} = VM.actions, Zk = {
  chartData: void 0,
  computedData: void 0,
  dataStartIndex: 0,
  dataEndIndex: 0
}, KM = wn({
  name: "chartData",
  initialState: Zk,
  reducers: {
    setChartData(e, t) {
      if (e.chartData = t.payload, t.payload == null) {
        e.dataStartIndex = 0, e.dataEndIndex = 0;
        return;
      }
      t.payload.length > 0 && e.dataEndIndex !== t.payload.length - 1 && (e.dataEndIndex = t.payload.length - 1);
    },
    setComputedData(e, t) {
      e.computedData = t.payload;
    },
    setDataStartEndIndexes(e, t) {
      var {
        startIndex: r,
        endIndex: i
      } = t.payload;
      r != null && (e.dataStartIndex = r), i != null && (e.dataEndIndex = i);
    }
  }
}), {
  setChartData: PO,
  setDataStartEndIndexes: Qk,
  setComputedData: wY
} = KM.actions, Fk = KM.reducer, Jk = ["x", "y"];
function UO(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var i = Object.getOwnPropertySymbols(e);
    t && (i = i.filter(function(u) {
      return Object.getOwnPropertyDescriptor(e, u).enumerable;
    })), r.push.apply(r, i);
  }
  return r;
}
function _o(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? UO(Object(r), !0).forEach(function(i) {
      Wk(e, i, r[i]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : UO(Object(r)).forEach(function(i) {
      Object.defineProperty(e, i, Object.getOwnPropertyDescriptor(r, i));
    });
  }
  return e;
}
function Wk(e, t, r) {
  return (t = e9(t)) in e ? Object.defineProperty(e, t, { value: r, enumerable: !0, configurable: !0, writable: !0 }) : e[t] = r, e;
}
function e9(e) {
  var t = t9(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function t9(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var i = r.call(e, t);
    if (typeof i != "object") return i;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
function n9(e, t) {
  if (e == null) return {};
  var r, i, u = r9(e, t);
  if (Object.getOwnPropertySymbols) {
    var c = Object.getOwnPropertySymbols(e);
    for (i = 0; i < c.length; i++) r = c[i], t.indexOf(r) === -1 && {}.propertyIsEnumerable.call(e, r) && (u[r] = e[r]);
  }
  return u;
}
function r9(e, t) {
  if (e == null) return {};
  var r = {};
  for (var i in e) if ({}.hasOwnProperty.call(e, i)) {
    if (t.indexOf(i) !== -1) continue;
    r[i] = e[i];
  }
  return r;
}
function a9() {
  var e = dt(WT), t = dt(eC), r = Vt(), i = dt(h8), u = dt(cl), c = sy(), f = xT(), d = dt((v) => v.rootProps.className);
  w.useEffect(() => {
    if (e == null)
      return Ds;
    var v = (m, g, p) => {
      if (t !== p && e === m) {
        if (i === "index") {
          var y;
          if (f && g !== null && g !== void 0 && (y = g.payload) !== null && y !== void 0 && y.coordinate && g.payload.sourceViewBox) {
            var _ = g.payload.coordinate, {
              x: S,
              y: x
            } = _, E = n9(_, Jk), {
              x: A,
              y: C,
              width: N,
              height: R
            } = g.payload.sourceViewBox, D = _o(_o({}, E), {}, {
              x: f.x + (N ? (S - A) / N : 0) * f.width,
              y: f.y + (R ? (x - C) / R : 0) * f.height
            });
            r(_o(_o({}, g), {}, {
              payload: _o(_o({}, g.payload), {}, {
                coordinate: D
              })
            }));
          } else
            r(g);
          return;
        }
        if (u != null) {
          var M;
          if (typeof i == "function") {
            var P = {
              activeTooltipIndex: g.payload.index == null ? void 0 : Number(g.payload.index),
              isTooltipActive: g.payload.active,
              activeIndex: g.payload.index == null ? void 0 : Number(g.payload.index),
              activeLabel: g.payload.label,
              activeDataKey: g.payload.dataKey,
              activeCoordinate: g.payload.coordinate
            }, $ = i(u, P);
            M = u[$];
          } else i === "value" && (M = u.find((W) => String(W.value) === g.payload.label));
          var {
            coordinate: X
          } = g.payload;
          if (M == null || g.payload.active === !1 || X == null || f == null) {
            r(OO({
              active: !1,
              coordinate: void 0,
              dataKey: void 0,
              index: null,
              label: void 0,
              sourceViewBox: void 0,
              graphicalItemId: void 0
            }));
            return;
          }
          var {
            x: F,
            y: J
          } = X, G = Math.min(F, f.x + f.width), se = Math.min(J, f.y + f.height), fe = {
            x: c === "horizontal" ? M.coordinate : G,
            y: c === "horizontal" ? se : M.coordinate
          }, ve = OO({
            active: g.payload.active,
            coordinate: fe,
            dataKey: g.payload.dataKey,
            index: String(M.index),
            label: g.payload.label,
            sourceViewBox: g.payload.sourceViewBox,
            graphicalItemId: g.payload.graphicalItemId
          });
          r(ve);
        }
      }
    };
    return Lh.on(zO, v), () => {
      Lh.off(zO, v);
    };
  }, [d, r, t, e, i, u, c, f]);
}
function i9() {
  var e = dt(WT), t = dt(eC), r = Vt();
  w.useEffect(() => {
    if (e == null)
      return Ds;
    var i = (u, c, f) => {
      t !== f && e === u && r(Qk(c));
    };
    return Lh.on(RO, i), () => {
      Lh.off(RO, i);
    };
  }, [r, t, e]);
}
function l9() {
  var e = Vt();
  w.useEffect(() => {
    e(Xk());
  }, [e]), a9(), i9();
}
var E1 = (e) => null;
E1.displayName = "Cell";
function u9(e, t, r) {
  return (t = o9(t)) in e ? Object.defineProperty(e, t, { value: r, enumerable: !0, configurable: !0, writable: !0 }) : e[t] = r, e;
}
function o9(e) {
  var t = c9(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function c9(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var i = r.call(e, t);
    if (typeof i != "object") return i;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
class s9 {
  constructor(t) {
    u9(this, "cache", /* @__PURE__ */ new Map()), this.maxSize = t;
  }
  get(t) {
    var r = this.cache.get(t);
    return r !== void 0 && (this.cache.delete(t), this.cache.set(t, r)), r;
  }
  set(t, r) {
    if (this.cache.has(t))
      this.cache.delete(t);
    else if (this.cache.size >= this.maxSize) {
      var i = this.cache.keys().next().value;
      i != null && this.cache.delete(i);
    }
    this.cache.set(t, r);
  }
  clear() {
    this.cache.clear();
  }
  size() {
    return this.cache.size;
  }
}
function IO(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var i = Object.getOwnPropertySymbols(e);
    t && (i = i.filter(function(u) {
      return Object.getOwnPropertyDescriptor(e, u).enumerable;
    })), r.push.apply(r, i);
  }
  return r;
}
function f9(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? IO(Object(r), !0).forEach(function(i) {
      d9(e, i, r[i]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : IO(Object(r)).forEach(function(i) {
      Object.defineProperty(e, i, Object.getOwnPropertyDescriptor(r, i));
    });
  }
  return e;
}
function d9(e, t, r) {
  return (t = h9(t)) in e ? Object.defineProperty(e, t, { value: r, enumerable: !0, configurable: !0, writable: !0 }) : e[t] = r, e;
}
function h9(e) {
  var t = v9(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function v9(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var i = r.call(e, t);
    if (typeof i != "object") return i;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
var m9 = {
  cacheSize: 2e3,
  enableCache: !0
}, XM = f9({}, m9), LO = new s9(XM.cacheSize), p9 = {
  position: "absolute",
  top: "-20000px",
  left: 0,
  padding: 0,
  margin: 0,
  border: "none",
  whiteSpace: "pre"
}, kO = "recharts_measurement_span";
function g9(e, t) {
  var r = t.fontSize || "", i = t.fontFamily || "", u = t.fontWeight || "", c = t.fontStyle || "", f = t.letterSpacing || "", d = t.textTransform || "";
  return "".concat(e, "|").concat(r, "|").concat(i, "|").concat(u, "|").concat(c, "|").concat(f, "|").concat(d);
}
var HO = (e, t) => {
  try {
    var r = document.getElementById(kO);
    r || (r = document.createElement("span"), r.setAttribute("id", kO), r.setAttribute("aria-hidden", "true"), document.body.appendChild(r)), Object.assign(r.style, p9, t), r.textContent = "".concat(e);
    var i = r.getBoundingClientRect();
    return {
      width: i.width,
      height: i.height
    };
  } catch {
    return {
      width: 0,
      height: 0
    };
  }
}, BO = function(t) {
  var r = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : {};
  if (t == null || f0.isSsr)
    return {
      width: 0,
      height: 0
    };
  if (!XM.enableCache)
    return HO(t, r);
  var i = g9(t, r), u = LO.get(i);
  if (u)
    return u;
  var c = HO(t, r);
  return LO.set(i, c), c;
}, ZM;
function y9(e, t, r) {
  return (t = b9(t)) in e ? Object.defineProperty(e, t, { value: r, enumerable: !0, configurable: !0, writable: !0 }) : e[t] = r, e;
}
function b9(e) {
  var t = _9(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function _9(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var i = r.call(e, t);
    if (typeof i != "object") return i;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
var $O = /(-?\d+(?:\.\d+)?[a-zA-Z%]*)([*/])(-?\d+(?:\.\d+)?[a-zA-Z%]*)/, qO = /(-?\d+(?:\.\d+)?[a-zA-Z%]*)([+-])(-?\d+(?:\.\d+)?[a-zA-Z%]*)/, x9 = /^(px|cm|vh|vw|em|rem|%|mm|in|pt|pc|ex|ch|vmin|vmax|Q)$/, S9 = /(-?\d+(?:\.\d+)?)([a-zA-Z%]+)?/, w9 = {
  cm: 96 / 2.54,
  mm: 96 / 25.4,
  pt: 96 / 72,
  pc: 96 / 6,
  in: 96,
  Q: 96 / (2.54 * 40),
  px: 1
}, O9 = ["cm", "mm", "pt", "pc", "in", "Q", "px"];
function E9(e) {
  return O9.includes(e);
}
var Eo = "NaN";
function A9(e, t) {
  return e * w9[t];
}
class pn {
  static parse(t) {
    var r, [, i, u] = (r = S9.exec(t)) !== null && r !== void 0 ? r : [];
    return i == null ? pn.NaN : new pn(parseFloat(i), u ?? "");
  }
  constructor(t, r) {
    this.num = t, this.unit = r, this.num = t, this.unit = r, Ya(t) && (this.unit = ""), r !== "" && !x9.test(r) && (this.num = NaN, this.unit = ""), E9(r) && (this.num = A9(t, r), this.unit = "px");
  }
  add(t) {
    return this.unit !== t.unit ? new pn(NaN, "") : new pn(this.num + t.num, this.unit);
  }
  subtract(t) {
    return this.unit !== t.unit ? new pn(NaN, "") : new pn(this.num - t.num, this.unit);
  }
  multiply(t) {
    return this.unit !== "" && t.unit !== "" && this.unit !== t.unit ? new pn(NaN, "") : new pn(this.num * t.num, this.unit || t.unit);
  }
  divide(t) {
    return this.unit !== "" && t.unit !== "" && this.unit !== t.unit ? new pn(NaN, "") : new pn(this.num / t.num, this.unit || t.unit);
  }
  toString() {
    return "".concat(this.num).concat(this.unit);
  }
  isNaN() {
    return Ya(this.num);
  }
}
ZM = pn;
y9(pn, "NaN", new ZM(NaN, ""));
function QM(e) {
  if (e == null || e.includes(Eo))
    return Eo;
  for (var t = e; t.includes("*") || t.includes("/"); ) {
    var r, [, i, u, c] = (r = $O.exec(t)) !== null && r !== void 0 ? r : [], f = pn.parse(i ?? ""), d = pn.parse(c ?? ""), v = u === "*" ? f.multiply(d) : f.divide(d);
    if (v.isNaN())
      return Eo;
    t = t.replace($O, v.toString());
  }
  for (; t.includes("+") || /.-\d+(?:\.\d+)?/.test(t); ) {
    var m, [, g, p, y] = (m = qO.exec(t)) !== null && m !== void 0 ? m : [], _ = pn.parse(g ?? ""), S = pn.parse(y ?? ""), x = p === "+" ? _.add(S) : _.subtract(S);
    if (x.isNaN())
      return Eo;
    t = t.replace(qO, x.toString());
  }
  return t;
}
var GO = /\(([^()]*)\)/;
function T9(e) {
  for (var t = e, r; (r = GO.exec(t)) != null; ) {
    var [, i] = r;
    t = t.replace(GO, QM(i));
  }
  return t;
}
function C9(e) {
  var t = e.replace(/\s+/g, "");
  return t = T9(t), t = QM(t), t;
}
function M9(e) {
  try {
    return C9(e);
  } catch {
    return Eo;
  }
}
function Hp(e) {
  var t = M9(e.slice(5, -1));
  return t === Eo ? "" : t;
}
var N9 = ["x", "y", "lineHeight", "capHeight", "fill", "scaleToFit", "textAnchor", "verticalAnchor"], D9 = ["dx", "dy", "angle", "className", "breakAll"];
function Ug() {
  return Ug = Object.assign ? Object.assign.bind() : function(e) {
    for (var t = 1; t < arguments.length; t++) {
      var r = arguments[t];
      for (var i in r) ({}).hasOwnProperty.call(r, i) && (e[i] = r[i]);
    }
    return e;
  }, Ug.apply(null, arguments);
}
function YO(e, t) {
  if (e == null) return {};
  var r, i, u = j9(e, t);
  if (Object.getOwnPropertySymbols) {
    var c = Object.getOwnPropertySymbols(e);
    for (i = 0; i < c.length; i++) r = c[i], t.indexOf(r) === -1 && {}.propertyIsEnumerable.call(e, r) && (u[r] = e[r]);
  }
  return u;
}
function j9(e, t) {
  if (e == null) return {};
  var r = {};
  for (var i in e) if ({}.hasOwnProperty.call(e, i)) {
    if (t.indexOf(i) !== -1) continue;
    r[i] = e[i];
  }
  return r;
}
var FM = /[ \f\n\r\t\v\u2028\u2029]+/, JM = (e) => {
  var {
    children: t,
    breakAll: r,
    style: i
  } = e;
  try {
    var u = [];
    ir(t) || (r ? u = t.toString().split("") : u = t.toString().split(FM));
    var c = u.map((d) => ({
      word: d,
      width: BO(d, i).width
    })), f = r ? 0 : BO(" ", i).width;
    return {
      wordsWithComputedWidth: c,
      spaceWidth: f
    };
  } catch {
    return null;
  }
};
function z9(e) {
  return e === "start" || e === "middle" || e === "end" || e === "inherit";
}
function R9(e) {
  return ir(e) || typeof e == "string" || typeof e == "number" || typeof e == "boolean";
}
var WM = (e, t, r, i) => e.reduce((u, c) => {
  var {
    word: f,
    width: d
  } = c, v = u[u.length - 1];
  if (v && d != null && (t == null || i || v.width + d + r < Number(t)))
    v.words.push(f), v.width += d + r;
  else {
    var m = {
      words: [f],
      width: d
    };
    u.push(m);
  }
  return u;
}, []), eN = (e) => e.reduce((t, r) => t.width > r.width ? t : r), P9 = "…", VO = (e, t, r, i, u, c, f, d) => {
  var v = e.slice(0, t), m = JM({
    breakAll: r,
    style: i,
    children: v + P9
  });
  if (!m)
    return [!1, []];
  var g = WM(m.wordsWithComputedWidth, c, f, d), p = g.length > u || eN(g).width > Number(c);
  return [p, g];
}, U9 = (e, t, r, i, u) => {
  var {
    maxLines: c,
    children: f,
    style: d,
    breakAll: v
  } = e, m = Ve(c), g = String(f), p = WM(t, i, r, u);
  if (!m || u)
    return p;
  var y = p.length > c || eN(p).width > Number(i);
  if (!y)
    return p;
  for (var _ = 0, S = g.length - 1, x = 0, E; _ <= S && x <= g.length - 1; ) {
    var A = Math.floor((_ + S) / 2), C = A - 1, [N, R] = VO(g, C, v, d, c, i, r, u), [D] = VO(g, A, v, d, c, i, r, u);
    if (!N && !D && (_ = A + 1), N && D && (S = A - 1), !N && D) {
      E = R;
      break;
    }
    x++;
  }
  return E || p;
}, KO = (e) => {
  var t = ir(e) ? [] : e.toString().split(FM);
  return [{
    words: t,
    width: void 0
  }];
}, I9 = (e) => {
  var {
    width: t,
    scaleToFit: r,
    children: i,
    style: u,
    breakAll: c,
    maxLines: f
  } = e;
  if ((t || r) && !f0.isSsr) {
    var d, v, m = JM({
      breakAll: c,
      children: i,
      style: u
    });
    if (m) {
      var {
        wordsWithComputedWidth: g,
        spaceWidth: p
      } = m;
      d = g, v = p;
    } else
      return KO(i);
    return U9({
      breakAll: c,
      children: i,
      maxLines: f,
      style: u
    }, d, v, t, !!r);
  }
  return KO(i);
}, tN = "#808080", L9 = {
  angle: 0,
  breakAll: !1,
  // Magic number from d3
  capHeight: "0.71em",
  fill: tN,
  lineHeight: "1em",
  scaleToFit: !1,
  textAnchor: "start",
  // Maintain compat with existing charts / default SVG behavior
  verticalAnchor: "end",
  x: 0,
  y: 0
}, A1 = /* @__PURE__ */ w.forwardRef((e, t) => {
  var r = Fa(e, L9), {
    x: i,
    y: u,
    lineHeight: c,
    capHeight: f,
    fill: d,
    scaleToFit: v,
    textAnchor: m,
    verticalAnchor: g
  } = r, p = YO(r, N9), y = w.useMemo(() => I9({
    breakAll: p.breakAll,
    children: p.children,
    maxLines: p.maxLines,
    scaleToFit: v,
    style: p.style,
    width: p.width
  }), [p.breakAll, p.children, p.maxLines, v, p.style, p.width]), {
    dx: _,
    dy: S,
    angle: x,
    className: E,
    breakAll: A
  } = p, C = YO(p, D9);
  if (!vs(i) || !vs(u) || y.length === 0)
    return null;
  var N = Number(i) + (Ve(_) ? _ : 0), R = Number(u) + (Ve(S) ? S : 0);
  if (!at(N) || !at(R))
    return null;
  var D;
  switch (g) {
    case "start":
      D = Hp("calc(".concat(f, ")"));
      break;
    case "middle":
      D = Hp("calc(".concat((y.length - 1) / 2, " * -").concat(c, " + (").concat(f, " / 2))"));
      break;
    default:
      D = Hp("calc(".concat(y.length - 1, " * -").concat(c, ")"));
      break;
  }
  var M = [], P = y[0];
  if (v && P != null) {
    var $ = P.width, {
      width: X
    } = p;
    M.push("scale(".concat(Ve(X) && Ve($) ? X / $ : 1, ")"));
  }
  return x && M.push("rotate(".concat(x, ", ").concat(N, ", ").concat(R, ")")), M.length && (C.transform = M.join(" ")), /* @__PURE__ */ w.createElement("text", Ug({}, Xr(C), {
    ref: t,
    x: N,
    y: R,
    className: Sn("recharts-text", E),
    textAnchor: m,
    fill: d.includes("url") ? tN : d
  }), y.map((F, J) => {
    var G = F.words.join(A ? "" : " ");
    return (
      // duplicate words will cause duplicate keys which is why we add the array index here
      /* @__PURE__ */ w.createElement("tspan", {
        x: N,
        dy: J === 0 ? D : c,
        key: "".concat(G, "-").concat(J)
      }, G)
    );
  }));
});
A1.displayName = "Text";
function XO(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var i = Object.getOwnPropertySymbols(e);
    t && (i = i.filter(function(u) {
      return Object.getOwnPropertyDescriptor(e, u).enumerable;
    })), r.push.apply(r, i);
  }
  return r;
}
function da(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? XO(Object(r), !0).forEach(function(i) {
      k9(e, i, r[i]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : XO(Object(r)).forEach(function(i) {
      Object.defineProperty(e, i, Object.getOwnPropertyDescriptor(r, i));
    });
  }
  return e;
}
function k9(e, t, r) {
  return (t = H9(t)) in e ? Object.defineProperty(e, t, { value: r, enumerable: !0, configurable: !0, writable: !0 }) : e[t] = r, e;
}
function H9(e) {
  var t = B9(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function B9(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var i = r.call(e, t);
    if (typeof i != "object") return i;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
var $9 = (e) => {
  var {
    viewBox: t,
    position: r,
    offset: i = 0,
    parentViewBox: u
  } = e, {
    x: c,
    y: f,
    height: d,
    upperWidth: v,
    lowerWidth: m
  } = cy(t), g = c, p = c + (v - m) / 2, y = (g + p) / 2, _ = (v + m) / 2, S = g + v / 2, x = d >= 0 ? 1 : -1, E = x * i, A = x > 0 ? "end" : "start", C = x > 0 ? "start" : "end", N = v >= 0 ? 1 : -1, R = N * i, D = N > 0 ? "end" : "start", M = N > 0 ? "start" : "end", P = u;
  if (r === "top") {
    var $ = {
      x: g + v / 2,
      y: f - E,
      horizontalAnchor: "middle",
      verticalAnchor: A
    };
    return P && ($.height = Math.max(f - P.y, 0), $.width = v), $;
  }
  if (r === "bottom") {
    var X = {
      x: p + m / 2,
      y: f + d + E,
      horizontalAnchor: "middle",
      verticalAnchor: C
    };
    return P && (X.height = Math.max(P.y + P.height - (f + d), 0), X.width = m), X;
  }
  if (r === "left") {
    var F = {
      x: y - R,
      y: f + d / 2,
      horizontalAnchor: D,
      verticalAnchor: "middle"
    };
    return P && (F.width = Math.max(F.x - P.x, 0), F.height = d), F;
  }
  if (r === "right") {
    var J = {
      x: y + _ + R,
      y: f + d / 2,
      horizontalAnchor: M,
      verticalAnchor: "middle"
    };
    return P && (J.width = Math.max(P.x + P.width - J.x, 0), J.height = d), J;
  }
  var G = P ? {
    width: _,
    height: d
  } : {};
  return r === "insideLeft" ? da({
    x: y + R,
    y: f + d / 2,
    horizontalAnchor: M,
    verticalAnchor: "middle"
  }, G) : r === "insideRight" ? da({
    x: y + _ - R,
    y: f + d / 2,
    horizontalAnchor: D,
    verticalAnchor: "middle"
  }, G) : r === "insideTop" ? da({
    x: g + v / 2,
    y: f + E,
    horizontalAnchor: "middle",
    verticalAnchor: C
  }, G) : r === "insideBottom" ? da({
    x: p + m / 2,
    y: f + d - E,
    horizontalAnchor: "middle",
    verticalAnchor: A
  }, G) : r === "insideTopLeft" ? da({
    x: g + R,
    y: f + E,
    horizontalAnchor: M,
    verticalAnchor: C
  }, G) : r === "insideTopRight" ? da({
    x: g + v - R,
    y: f + E,
    horizontalAnchor: D,
    verticalAnchor: C
  }, G) : r === "insideBottomLeft" ? da({
    x: p + R,
    y: f + d - E,
    horizontalAnchor: M,
    verticalAnchor: A
  }, G) : r === "insideBottomRight" ? da({
    x: p + m - R,
    y: f + d - E,
    horizontalAnchor: D,
    verticalAnchor: A
  }, G) : r && typeof r == "object" && (Ve(r.x) || iu(r.x)) && (Ve(r.y) || iu(r.y)) ? da({
    x: c + ar(r.x, _),
    y: f + ar(r.y, d),
    horizontalAnchor: "end",
    verticalAnchor: "end"
  }, G) : da({
    x: S,
    y: f + d / 2,
    horizontalAnchor: "middle",
    verticalAnchor: "middle"
  }, G);
}, q9 = ["labelRef"], G9 = ["content"];
function ZO(e, t) {
  if (e == null) return {};
  var r, i, u = Y9(e, t);
  if (Object.getOwnPropertySymbols) {
    var c = Object.getOwnPropertySymbols(e);
    for (i = 0; i < c.length; i++) r = c[i], t.indexOf(r) === -1 && {}.propertyIsEnumerable.call(e, r) && (u[r] = e[r]);
  }
  return u;
}
function Y9(e, t) {
  if (e == null) return {};
  var r = {};
  for (var i in e) if ({}.hasOwnProperty.call(e, i)) {
    if (t.indexOf(i) !== -1) continue;
    r[i] = e[i];
  }
  return r;
}
function QO(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var i = Object.getOwnPropertySymbols(e);
    t && (i = i.filter(function(u) {
      return Object.getOwnPropertyDescriptor(e, u).enumerable;
    })), r.push.apply(r, i);
  }
  return r;
}
function Id(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? QO(Object(r), !0).forEach(function(i) {
      V9(e, i, r[i]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : QO(Object(r)).forEach(function(i) {
      Object.defineProperty(e, i, Object.getOwnPropertyDescriptor(r, i));
    });
  }
  return e;
}
function V9(e, t, r) {
  return (t = K9(t)) in e ? Object.defineProperty(e, t, { value: r, enumerable: !0, configurable: !0, writable: !0 }) : e[t] = r, e;
}
function K9(e) {
  var t = X9(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function X9(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var i = r.call(e, t);
    if (typeof i != "object") return i;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
function kh() {
  return kh = Object.assign ? Object.assign.bind() : function(e) {
    for (var t = 1; t < arguments.length; t++) {
      var r = arguments[t];
      for (var i in r) ({}).hasOwnProperty.call(r, i) && (e[i] = r[i]);
    }
    return e;
  }, kh.apply(null, arguments);
}
var Z9 = /* @__PURE__ */ w.createContext(null), Q9 = () => {
  var e = w.useContext(Z9), t = xT();
  return e || (t ? cy(t) : void 0);
}, F9 = /* @__PURE__ */ w.createContext(null), J9 = () => {
  var e = w.useContext(F9), t = dt(lC);
  return e || t;
}, W9 = (e) => {
  var {
    value: t,
    formatter: r
  } = e, i = ir(e.children) ? t : e.children;
  return typeof r == "function" ? r(i) : i;
}, eH = (e) => e != null && typeof e == "function", tH = (e, t) => {
  var r = Bn(t - e), i = Math.min(Math.abs(t - e), 360);
  return r * i;
}, nH = (e, t, r, i, u) => {
  var {
    offset: c,
    className: f
  } = e, {
    cx: d,
    cy: v,
    innerRadius: m,
    outerRadius: g,
    startAngle: p,
    endAngle: y,
    clockWise: _
  } = u, S = (m + g) / 2, x = tH(p, y), E = x >= 0 ? 1 : -1, A, C;
  switch (t) {
    case "insideStart":
      A = p + E * c, C = _;
      break;
    case "insideEnd":
      A = y - E * c, C = !_;
      break;
    case "end":
      A = y + E * c, C = _;
      break;
    default:
      throw new Error("Unsupported position ".concat(t));
  }
  C = x <= 0 ? C : !C;
  var N = xn(d, v, S, A), R = xn(d, v, S, A + (C ? 1 : -1) * 359), D = "M".concat(N.x, ",").concat(N.y, `
    A`).concat(S, ",").concat(S, ",0,1,").concat(C ? 0 : 1, `,
    `).concat(R.x, ",").concat(R.y), M = ir(e.id) ? ms("recharts-radial-line-") : e.id;
  return /* @__PURE__ */ w.createElement("text", kh({}, i, {
    dominantBaseline: "central",
    className: Sn("recharts-radial-bar-label", f)
  }), /* @__PURE__ */ w.createElement("defs", null, /* @__PURE__ */ w.createElement("path", {
    id: M,
    d: D
  })), /* @__PURE__ */ w.createElement("textPath", {
    xlinkHref: "#".concat(M)
  }, r));
}, rH = (e, t, r) => {
  var {
    cx: i,
    cy: u,
    innerRadius: c,
    outerRadius: f,
    startAngle: d,
    endAngle: v
  } = e, m = (d + v) / 2;
  if (r === "outside") {
    var {
      x: g,
      y: p
    } = xn(i, u, f + t, m);
    return {
      x: g,
      y: p,
      textAnchor: g >= i ? "start" : "end",
      verticalAnchor: "middle"
    };
  }
  if (r === "center")
    return {
      x: i,
      y: u,
      textAnchor: "middle",
      verticalAnchor: "middle"
    };
  if (r === "centerTop")
    return {
      x: i,
      y: u,
      textAnchor: "middle",
      verticalAnchor: "start"
    };
  if (r === "centerBottom")
    return {
      x: i,
      y: u,
      textAnchor: "middle",
      verticalAnchor: "end"
    };
  var y = (c + f) / 2, {
    x: _,
    y: S
  } = xn(i, u, y, m);
  return {
    x: _,
    y: S,
    textAnchor: "middle",
    verticalAnchor: "middle"
  };
}, Zd = (e) => e != null && "cx" in e && Ve(e.cx), aH = {
  angle: 0,
  offset: 5,
  zIndex: hu.label,
  position: "middle",
  textBreakAll: !1
};
function iH(e) {
  if (!Zd(e))
    return e;
  var {
    cx: t,
    cy: r,
    outerRadius: i
  } = e, u = i * 2;
  return {
    x: t - i,
    y: r - i,
    width: u,
    upperWidth: u,
    lowerWidth: u,
    height: u
  };
}
function nN(e) {
  var t = Fa(e, aH), {
    viewBox: r,
    parentViewBox: i,
    position: u,
    value: c,
    children: f,
    content: d,
    className: v = "",
    textBreakAll: m,
    labelRef: g
  } = t, p = J9(), y = Q9(), _ = u === "center" ? y : p ?? y, S, x, E;
  r == null ? S = _ : Zd(r) ? S = r : S = cy(r);
  var A = iH(S);
  if (!S || ir(c) && ir(f) && !/* @__PURE__ */ w.isValidElement(d) && typeof d != "function")
    return null;
  var C = Id(Id({}, t), {}, {
    viewBox: S
  });
  if (/* @__PURE__ */ w.isValidElement(d)) {
    var {
      labelRef: N
    } = C, R = ZO(C, q9);
    return /* @__PURE__ */ w.cloneElement(d, R);
  }
  if (typeof d == "function") {
    var {
      content: D
    } = C, M = ZO(C, G9);
    if (x = /* @__PURE__ */ w.createElement(d, M), /* @__PURE__ */ w.isValidElement(x))
      return x;
  } else
    x = W9(t);
  var P = Xr(t);
  if (Zd(S)) {
    if (u === "insideStart" || u === "insideEnd" || u === "end")
      return nH(t, u, x, P, S);
    E = rH(S, t.offset, t.position);
  } else {
    if (!A)
      return null;
    var $ = $9({
      viewBox: A,
      position: u,
      offset: t.offset,
      parentViewBox: Zd(i) ? void 0 : i
    });
    E = Id(Id({
      x: $.x,
      y: $.y,
      textAnchor: $.horizontalAnchor,
      verticalAnchor: $.verticalAnchor
    }, $.width !== void 0 ? {
      width: $.width
    } : {}), $.height !== void 0 ? {
      height: $.height
    } : {});
  }
  return /* @__PURE__ */ w.createElement(C0, {
    zIndex: t.zIndex
  }, /* @__PURE__ */ w.createElement(A1, kh({
    ref: g,
    className: Sn("recharts-label", v)
  }, P, E, {
    /*
     * textAnchor is decided by default based on the `position`
     * but we allow overriding via props for precise control.
     */
    textAnchor: z9(P.textAnchor) ? P.textAnchor : E.textAnchor,
    breakAll: m
  }), x));
}
nN.displayName = "Label";
var lH = ["valueAccessor"], uH = ["dataKey", "clockWise", "id", "textBreakAll", "zIndex"];
function Hh() {
  return Hh = Object.assign ? Object.assign.bind() : function(e) {
    for (var t = 1; t < arguments.length; t++) {
      var r = arguments[t];
      for (var i in r) ({}).hasOwnProperty.call(r, i) && (e[i] = r[i]);
    }
    return e;
  }, Hh.apply(null, arguments);
}
function FO(e, t) {
  if (e == null) return {};
  var r, i, u = oH(e, t);
  if (Object.getOwnPropertySymbols) {
    var c = Object.getOwnPropertySymbols(e);
    for (i = 0; i < c.length; i++) r = c[i], t.indexOf(r) === -1 && {}.propertyIsEnumerable.call(e, r) && (u[r] = e[r]);
  }
  return u;
}
function oH(e, t) {
  if (e == null) return {};
  var r = {};
  for (var i in e) if ({}.hasOwnProperty.call(e, i)) {
    if (t.indexOf(i) !== -1) continue;
    r[i] = e[i];
  }
  return r;
}
var cH = (e) => {
  var t = Array.isArray(e.value) ? e.value[e.value.length - 1] : e.value;
  if (R9(t))
    return t;
}, rN = /* @__PURE__ */ w.createContext(void 0);
rN.Provider;
var aN = /* @__PURE__ */ w.createContext(void 0), sH = aN.Provider;
function fH() {
  return w.useContext(rN);
}
function dH() {
  return w.useContext(aN);
}
function Qd(e) {
  var {
    valueAccessor: t = cH
  } = e, r = FO(e, lH), {
    dataKey: i,
    clockWise: u,
    id: c,
    textBreakAll: f,
    zIndex: d
  } = r, v = FO(r, uH), m = fH(), g = dH(), p = m || g;
  return !p || !p.length ? null : /* @__PURE__ */ w.createElement(C0, {
    zIndex: d ?? hu.label
  }, /* @__PURE__ */ w.createElement(Ga, {
    className: "recharts-label-list"
  }, p.map((y, _) => {
    var S, x = ir(i) ? t(y, _) : Mt(y.payload, i), E = ir(c) ? {} : {
      id: "".concat(c, "-").concat(_)
    };
    return /* @__PURE__ */ w.createElement(nN, Hh({
      key: "label-".concat(_)
    }, Xr(y), v, E, {
      /*
       * Prefer to use the explicit fill from LabelList props.
       * Only in an absence of that, fall back to the fill of the entry.
       * The entry fill can be quite difficult to see especially in Bar, Pie, RadialBar in inside positions.
       * On the other hand it's quite convenient in Scatter, Line, or when the position is outside the Bar, Pie filled shapes.
       */
      fill: (S = r.fill) !== null && S !== void 0 ? S : y.fill,
      parentViewBox: y.parentViewBox,
      value: x,
      textBreakAll: f,
      viewBox: y.viewBox,
      index: _,
      zIndex: 0
    }));
  })));
}
Qd.displayName = "LabelList";
function hH(e) {
  var {
    label: t
  } = e;
  return t ? t === !0 ? /* @__PURE__ */ w.createElement(Qd, {
    key: "labelList-implicit"
  }) : /* @__PURE__ */ w.isValidElement(t) || eH(t) ? /* @__PURE__ */ w.createElement(Qd, {
    key: "labelList-implicit",
    content: t
  }) : typeof t == "object" ? /* @__PURE__ */ w.createElement(Qd, Hh({
    key: "labelList-implicit"
  }, t, {
    type: String(t.type)
  })) : null : null;
}
var iN = (e) => e.graphicalItems.polarItems, vH = q([Ot, Hs], Fy), M0 = q([iN, Nt, vH], Jy), mH = q([M0], Wy), N0 = q([mH, my], e1), pH = q([N0, Nt, M0], n1);
q([N0, Nt, M0], (e, t, r) => r.length > 0 ? e.flatMap((i) => r.flatMap((u) => {
  var c, f = Mt(i, (c = t.dataKey) !== null && c !== void 0 ? c : u.dataKey);
  return {
    value: f,
    errorDomain: []
    // polar charts do not have error bars
  };
})).filter(Boolean) : t?.dataKey != null ? e.map((i) => ({
  value: Mt(i, t.dataKey),
  errorDomain: []
})) : e.map((i) => ({
  value: i,
  errorDomain: []
})));
var JO = () => {
}, gH = q([N0, Nt, M0, O0, Ot], l1), yH = q([Nt, a1, i1, JO, gH, JO, _t, Ot], u1), lN = q([Nt, _t, N0, pH, ks, Ot, yH], o1), bH = q([lN, Zo, ol], s1), _H = q([Nt, lN, bH, Ot], d1);
q([ol, _H], cC);
var xH = {
  radiusAxis: {},
  angleAxis: {}
}, uN = wn({
  name: "polarAxis",
  initialState: xH,
  reducers: {
    addRadiusAxis(e, t) {
      e.radiusAxis[t.payload.id] = t.payload;
    },
    removeRadiusAxis(e, t) {
      delete e.radiusAxis[t.payload.id];
    },
    addAngleAxis(e, t) {
      e.angleAxis[t.payload.id] = t.payload;
    },
    removeAngleAxis(e, t) {
      delete e.angleAxis[t.payload.id];
    }
  }
}), {
  addRadiusAxis: OY,
  removeRadiusAxis: EY,
  addAngleAxis: AY,
  removeAngleAxis: TY
} = uN.actions, SH = uN.reducer;
function wH(e) {
  return e && typeof e == "object" && "className" in e && typeof e.className == "string" ? e.className : "";
}
function WO(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var i = Object.getOwnPropertySymbols(e);
    t && (i = i.filter(function(u) {
      return Object.getOwnPropertyDescriptor(e, u).enumerable;
    })), r.push.apply(r, i);
  }
  return r;
}
function eE(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? WO(Object(r), !0).forEach(function(i) {
      OH(e, i, r[i]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : WO(Object(r)).forEach(function(i) {
      Object.defineProperty(e, i, Object.getOwnPropertyDescriptor(r, i));
    });
  }
  return e;
}
function OH(e, t, r) {
  return (t = EH(t)) in e ? Object.defineProperty(e, t, { value: r, enumerable: !0, configurable: !0, writable: !0 }) : e[t] = r, e;
}
function EH(e) {
  var t = AH(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function AH(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var i = r.call(e, t);
    if (typeof i != "object") return i;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
var TH = (e, t) => t, T1 = q([iN, TH], (e, t) => e.filter((r) => r.type === "pie").find((r) => r.id === t)), CH = [], C1 = (e, t, r) => r?.length === 0 ? CH : r, oN = q([my, T1, C1], (e, t, r) => {
  var {
    chartData: i
  } = e;
  if (t != null) {
    var u;
    if (t?.data != null && t.data.length > 0 ? u = t.data : u = i, (!u || !u.length) && r != null && (u = r.map((c) => eE(eE({}, t.presentationProps), c.props))), u != null)
      return u;
  }
}), MH = q([oN, T1, C1], (e, t, r) => {
  if (!(e == null || t == null))
    return e.map((i, u) => {
      var c, f = Mt(i, t.nameKey, t.name), d;
      return r != null && (c = r[u]) !== null && c !== void 0 && (c = c.props) !== null && c !== void 0 && c.fill ? d = r[u].props.fill : typeof i == "object" && i != null && "fill" in i ? d = i.fill : d = t.fill, {
        value: vT(f, t.dataKey),
        color: d,
        // @ts-expect-error Legend payload.payload says it wants objects but our data can be unknown
        payload: i,
        type: t.legendType
      };
    });
}), NH = q([oN, T1, C1, gn], (e, t, r, i) => {
  if (!(t == null || e == null))
    return zB({
      offset: i,
      pieSettings: t,
      displayedData: e,
      cells: r
    });
}), Bp = { exports: {} }, rt = {};
var tE;
function DH() {
  if (tE) return rt;
  tE = 1;
  var e = /* @__PURE__ */ Symbol.for("react.transitional.element"), t = /* @__PURE__ */ Symbol.for("react.portal"), r = /* @__PURE__ */ Symbol.for("react.fragment"), i = /* @__PURE__ */ Symbol.for("react.strict_mode"), u = /* @__PURE__ */ Symbol.for("react.profiler"), c = /* @__PURE__ */ Symbol.for("react.consumer"), f = /* @__PURE__ */ Symbol.for("react.context"), d = /* @__PURE__ */ Symbol.for("react.forward_ref"), v = /* @__PURE__ */ Symbol.for("react.suspense"), m = /* @__PURE__ */ Symbol.for("react.suspense_list"), g = /* @__PURE__ */ Symbol.for("react.memo"), p = /* @__PURE__ */ Symbol.for("react.lazy"), y = /* @__PURE__ */ Symbol.for("react.view_transition"), _ = /* @__PURE__ */ Symbol.for("react.client.reference");
  function S(x) {
    if (typeof x == "object" && x !== null) {
      var E = x.$$typeof;
      switch (E) {
        case e:
          switch (x = x.type, x) {
            case r:
            case u:
            case i:
            case v:
            case m:
            case y:
              return x;
            default:
              switch (x = x && x.$$typeof, x) {
                case f:
                case d:
                case p:
                case g:
                  return x;
                case c:
                  return x;
                default:
                  return E;
              }
          }
        case t:
          return E;
      }
    }
  }
  return rt.ContextConsumer = c, rt.ContextProvider = f, rt.Element = e, rt.ForwardRef = d, rt.Fragment = r, rt.Lazy = p, rt.Memo = g, rt.Portal = t, rt.Profiler = u, rt.StrictMode = i, rt.Suspense = v, rt.SuspenseList = m, rt.isContextConsumer = function(x) {
    return S(x) === c;
  }, rt.isContextProvider = function(x) {
    return S(x) === f;
  }, rt.isElement = function(x) {
    return typeof x == "object" && x !== null && x.$$typeof === e;
  }, rt.isForwardRef = function(x) {
    return S(x) === d;
  }, rt.isFragment = function(x) {
    return S(x) === r;
  }, rt.isLazy = function(x) {
    return S(x) === p;
  }, rt.isMemo = function(x) {
    return S(x) === g;
  }, rt.isPortal = function(x) {
    return S(x) === t;
  }, rt.isProfiler = function(x) {
    return S(x) === u;
  }, rt.isStrictMode = function(x) {
    return S(x) === i;
  }, rt.isSuspense = function(x) {
    return S(x) === v;
  }, rt.isSuspenseList = function(x) {
    return S(x) === m;
  }, rt.isValidElementType = function(x) {
    return typeof x == "string" || typeof x == "function" || x === r || x === u || x === i || x === v || x === m || x === y || typeof x == "object" && x !== null && (x.$$typeof === p || x.$$typeof === g || x.$$typeof === f || x.$$typeof === c || x.$$typeof === d || x.$$typeof === _ || x.getModuleId !== void 0);
  }, rt.typeOf = S, rt;
}
var nE;
function jH() {
  return nE || (nE = 1, Bp.exports = /* @__PURE__ */ DH()), Bp.exports;
}
var zH = /* @__PURE__ */ jH(), rE = (e) => typeof e == "string" ? e : e ? e.displayName || e.name || "Component" : "", aE = null, $p = null, cN = (e) => {
  if (e === aE && Array.isArray($p))
    return $p;
  var t = [];
  return w.Children.forEach(e, (r) => {
    ir(r) || (zH.isFragment(r) ? t = t.concat(cN(r.props.children)) : t.push(r));
  }), $p = t, aE = e, t;
};
function sN(e, t) {
  var r = [], i = [];
  return Array.isArray(t) ? i = t.map((u) => rE(u)) : i = [rE(t)], cN(e).forEach((u) => {
    var c = jo(u, "type.displayName") || jo(u, "type.name");
    c && i.indexOf(c) !== -1 && r.push(u);
  }), r;
}
function RH(e) {
  if (typeof e != "object" || e == null) return !1;
  if (Object.getPrototypeOf(e) === null) return !0;
  if (Object.prototype.toString.call(e) !== "[object Object]") {
    var t;
    const i = e[Symbol.toStringTag];
    return i == null || !(!((t = Object.getOwnPropertyDescriptor(e, Symbol.toStringTag)) === null || t === void 0) && t.writable) ? !1 : e.toString() === `[object ${i}]`;
  }
  let r = e;
  for (; Object.getPrototypeOf(r) !== null; ) r = Object.getPrototypeOf(r);
  return Object.getPrototypeOf(e) === r;
}
var iE, lE, uE, oE, cE;
function sE(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var i = Object.getOwnPropertySymbols(e);
    t && (i = i.filter(function(u) {
      return Object.getOwnPropertyDescriptor(e, u).enumerable;
    })), r.push.apply(r, i);
  }
  return r;
}
function fE(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? sE(Object(r), !0).forEach(function(i) {
      PH(e, i, r[i]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : sE(Object(r)).forEach(function(i) {
      Object.defineProperty(e, i, Object.getOwnPropertyDescriptor(r, i));
    });
  }
  return e;
}
function PH(e, t, r) {
  return (t = UH(t)) in e ? Object.defineProperty(e, t, { value: r, enumerable: !0, configurable: !0, writable: !0 }) : e[t] = r, e;
}
function UH(e) {
  var t = IH(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function IH(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var i = r.call(e, t);
    if (typeof i != "object") return i;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
function Bh() {
  return Bh = Object.assign ? Object.assign.bind() : function(e) {
    for (var t = 1; t < arguments.length; t++) {
      var r = arguments[t];
      for (var i in r) ({}).hasOwnProperty.call(r, i) && (e[i] = r[i]);
    }
    return e;
  }, Bh.apply(null, arguments);
}
function us(e, t) {
  return t || (t = e.slice(0)), Object.freeze(Object.defineProperties(e, { raw: { value: Object.freeze(t) } }));
}
var dE = (e, t, r, i, u) => {
  var c = r - i, f;
  return f = Ct(iE || (iE = us(["M ", ",", ""])), e, t), f += Ct(lE || (lE = us(["L ", ",", ""])), e + r, t), f += Ct(uE || (uE = us(["L ", ",", ""])), e + r - c / 2, t + u), f += Ct(oE || (oE = us(["L ", ",", ""])), e + r - c / 2 - i, t + u), f += Ct(cE || (cE = us(["L ", ",", " Z"])), e, t), f;
}, LH = {
  x: 0,
  y: 0,
  upperWidth: 0,
  lowerWidth: 0,
  height: 0,
  isUpdateAnimationActive: !1,
  animationBegin: 0,
  animationDuration: 1500,
  animationEasing: "ease"
}, kH = (e) => {
  var t = Fa(e, LH), {
    x: r,
    y: i,
    upperWidth: u,
    lowerWidth: c,
    height: f,
    className: d
  } = t, {
    animationEasing: v,
    animationDuration: m,
    animationBegin: g,
    isUpdateAnimationActive: p
  } = t, y = w.useRef(null), [_, S] = w.useState(-1), x = w.useRef(u), E = w.useRef(c), A = w.useRef(f), C = w.useRef(r), N = w.useRef(i), R = vy(e, "trapezoid-");
  if (w.useEffect(() => {
    if (y.current && y.current.getTotalLength)
      try {
        var fe = y.current.getTotalLength();
        fe && S(fe);
      } catch {
      }
  }, []), r !== +r || i !== +i || u !== +u || c !== +c || f !== +f || u === 0 && c === 0 || f === 0)
    return null;
  var D = Sn("recharts-trapezoid", d);
  if (!p)
    return /* @__PURE__ */ w.createElement("g", null, /* @__PURE__ */ w.createElement("path", Bh({}, Xr(t), {
      className: D,
      d: dE(r, i, u, c, f)
    })));
  var M = x.current, P = E.current, $ = A.current, X = C.current, F = N.current, J = "0px ".concat(_ === -1 ? 1 : _, "px"), G = "".concat(_, "px ").concat(_, "px"), se = jT(["strokeDasharray"], m, v);
  return /* @__PURE__ */ w.createElement(hy, {
    animationId: R,
    key: R,
    canBegin: _ > 0,
    duration: m,
    easing: v,
    isActive: p,
    begin: g
  }, (fe) => {
    var ve = Yr(M, u, fe), W = Yr(P, c, fe), ie = Yr($, f, fe), ce = Yr(X, r, fe), _e = Yr(F, i, fe);
    y.current && (x.current = ve, E.current = W, A.current = ie, C.current = ce, N.current = _e);
    var ue = fe > 0 ? {
      transition: se,
      strokeDasharray: G
    } : {
      strokeDasharray: J
    };
    return /* @__PURE__ */ w.createElement("path", Bh({}, Xr(t), {
      className: D,
      d: dE(ce, _e, ve, W, ie),
      ref: y,
      style: fE(fE({}, ue), t.style)
    }));
  });
}, HH = ["option", "shapeType", "activeClassName", "inActiveClassName"];
function BH(e, t) {
  if (e == null) return {};
  var r, i, u = $H(e, t);
  if (Object.getOwnPropertySymbols) {
    var c = Object.getOwnPropertySymbols(e);
    for (i = 0; i < c.length; i++) r = c[i], t.indexOf(r) === -1 && {}.propertyIsEnumerable.call(e, r) && (u[r] = e[r]);
  }
  return u;
}
function $H(e, t) {
  if (e == null) return {};
  var r = {};
  for (var i in e) if ({}.hasOwnProperty.call(e, i)) {
    if (t.indexOf(i) !== -1) continue;
    r[i] = e[i];
  }
  return r;
}
function hE(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var i = Object.getOwnPropertySymbols(e);
    t && (i = i.filter(function(u) {
      return Object.getOwnPropertyDescriptor(e, u).enumerable;
    })), r.push.apply(r, i);
  }
  return r;
}
function $h(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? hE(Object(r), !0).forEach(function(i) {
      qH(e, i, r[i]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : hE(Object(r)).forEach(function(i) {
      Object.defineProperty(e, i, Object.getOwnPropertyDescriptor(r, i));
    });
  }
  return e;
}
function qH(e, t, r) {
  return (t = GH(t)) in e ? Object.defineProperty(e, t, { value: r, enumerable: !0, configurable: !0, writable: !0 }) : e[t] = r, e;
}
function GH(e) {
  var t = YH(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function YH(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var i = r.call(e, t);
    if (typeof i != "object") return i;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
function VH(e, t) {
  return $h($h({}, t), e);
}
function KH(e, t) {
  return e === "symbols";
}
function vE(e) {
  var {
    shapeType: t,
    elementProps: r
  } = e;
  switch (t) {
    case "rectangle":
      return /* @__PURE__ */ w.createElement(VP, r);
    case "trapezoid":
      return /* @__PURE__ */ w.createElement(kH, r);
    case "sector":
      return /* @__PURE__ */ w.createElement(i8, r);
    case "symbols":
      if (KH(t))
        return /* @__PURE__ */ w.createElement(zA, r);
      break;
    case "curve":
      return /* @__PURE__ */ w.createElement(DT, r);
    default:
      return null;
  }
}
function XH(e) {
  return /* @__PURE__ */ w.isValidElement(e) ? e.props : e;
}
function ZH(e) {
  var {
    option: t,
    shapeType: r,
    activeClassName: i = "recharts-active-shape",
    inActiveClassName: u = "recharts-shape"
  } = e, c = BH(e, HH), f;
  if (/* @__PURE__ */ w.isValidElement(t))
    f = /* @__PURE__ */ w.cloneElement(t, $h($h({}, c), XH(t)));
  else if (typeof t == "function")
    f = t(c, c.index);
  else if (RH(t) && typeof t != "boolean") {
    var d = VH(t, c);
    f = /* @__PURE__ */ w.createElement(vE, {
      shapeType: r,
      elementProps: d
    });
  } else {
    var v = c;
    f = /* @__PURE__ */ w.createElement(vE, {
      shapeType: r,
      elementProps: v
    });
  }
  return c.isActive ? /* @__PURE__ */ w.createElement(Ga, {
    className: i
  }, f) : /* @__PURE__ */ w.createElement(Ga, {
    className: u
  }, f);
}
var QH = (e, t, r) => {
  var i = Vt();
  return (u, c) => (f) => {
    e?.(u, c, f), i(AM({
      activeIndex: String(c),
      activeDataKey: t,
      activeCoordinate: u.tooltipPosition,
      activeGraphicalItemId: r
    }));
  };
}, FH = (e) => {
  var t = Vt();
  return (r, i) => (u) => {
    e?.(r, i, u), t(b7());
  };
}, JH = (e, t, r) => {
  var i = Vt();
  return (u, c) => (f) => {
    e?.(u, c, f), i(_7({
      activeIndex: String(c),
      activeDataKey: t,
      activeCoordinate: u.tooltipPosition,
      activeGraphicalItemId: r
    }));
  };
};
function WH(e) {
  var {
    tooltipEntrySettings: t
  } = e, r = Vt(), i = tl(), u = w.useRef(null);
  return w.useLayoutEffect(() => {
    i || (u.current === null ? r(p7(t)) : u.current !== t && r(g7({
      prev: u.current,
      next: t
    })), u.current = t);
  }, [t, r, i]), w.useLayoutEffect(() => () => {
    u.current && (r(y7(u.current)), u.current = null);
  }, [r]), null;
}
function eB(e) {
  var {
    legendPayload: t
  } = e, r = Vt(), i = dt(_t), u = w.useRef(null);
  return w.useLayoutEffect(() => {
    i !== "centric" && i !== "radial" || (u.current === null ? r(H6(t)) : u.current !== t && r(B6({
      prev: u.current,
      next: t
    })), u.current = t);
  }, [r, i, t]), w.useLayoutEffect(() => () => {
    u.current && (r($6(u.current)), u.current = null);
  }, [r]), null;
}
var qp, tB = () => {
  var [e] = w.useState(() => ms("uid-"));
  return e;
}, nB = (qp = Wi.useId) !== null && qp !== void 0 ? qp : tB;
function rB(e, t) {
  var r = nB();
  return t || (e ? "".concat(e, "-").concat(r) : r);
}
var aB = /* @__PURE__ */ w.createContext(void 0), iB = (e) => {
  var {
    id: t,
    type: r,
    children: i
  } = e, u = rB("recharts-".concat(r), t);
  return /* @__PURE__ */ w.createElement(aB.Provider, {
    value: u
  }, i(u));
}, lB = {
  cartesianItems: [],
  polarItems: []
}, fN = wn({
  name: "graphicalItems",
  initialState: lB,
  reducers: {
    addCartesianGraphicalItem: {
      reducer(e, t) {
        e.cartesianItems.push(t.payload);
      },
      prepare: mt()
    },
    replaceCartesianGraphicalItem: {
      reducer(e, t) {
        var {
          prev: r,
          next: i
        } = t.payload, u = Tr(e).cartesianItems.indexOf(r);
        u > -1 && (e.cartesianItems[u] = i);
      },
      prepare: mt()
    },
    removeCartesianGraphicalItem: {
      reducer(e, t) {
        var r = Tr(e).cartesianItems.indexOf(t.payload);
        r > -1 && e.cartesianItems.splice(r, 1);
      },
      prepare: mt()
    },
    addPolarGraphicalItem: {
      reducer(e, t) {
        e.polarItems.push(t.payload);
      },
      prepare: mt()
    },
    removePolarGraphicalItem: {
      reducer(e, t) {
        var r = Tr(e).polarItems.indexOf(t.payload);
        r > -1 && e.polarItems.splice(r, 1);
      },
      prepare: mt()
    },
    replacePolarGraphicalItem: {
      reducer(e, t) {
        var {
          prev: r,
          next: i
        } = t.payload, u = Tr(e).polarItems.indexOf(r);
        u > -1 && (e.polarItems[u] = i);
      },
      prepare: mt()
    }
  }
}), {
  addCartesianGraphicalItem: CY,
  replaceCartesianGraphicalItem: MY,
  removeCartesianGraphicalItem: NY,
  addPolarGraphicalItem: uB,
  removePolarGraphicalItem: oB,
  replacePolarGraphicalItem: cB
} = fN.actions, sB = fN.reducer, fB = (e) => {
  var t = Vt(), r = w.useRef(null);
  return w.useLayoutEffect(() => {
    r.current === null ? t(uB(e)) : r.current !== e && t(cB({
      prev: r.current,
      next: e
    })), r.current = e;
  }, [t, e]), w.useLayoutEffect(() => () => {
    r.current && (t(oB(r.current)), r.current = null);
  }, [t]), null;
}, dB = /* @__PURE__ */ w.memo(fB), hB = ["key"], vB = ["onMouseEnter", "onClick", "onMouseLeave"], mB = ["id"], pB = ["id"];
function Qi() {
  return Qi = Object.assign ? Object.assign.bind() : function(e) {
    for (var t = 1; t < arguments.length; t++) {
      var r = arguments[t];
      for (var i in r) ({}).hasOwnProperty.call(r, i) && (e[i] = r[i]);
    }
    return e;
  }, Qi.apply(null, arguments);
}
function D0(e, t) {
  if (e == null) return {};
  var r, i, u = gB(e, t);
  if (Object.getOwnPropertySymbols) {
    var c = Object.getOwnPropertySymbols(e);
    for (i = 0; i < c.length; i++) r = c[i], t.indexOf(r) === -1 && {}.propertyIsEnumerable.call(e, r) && (u[r] = e[r]);
  }
  return u;
}
function gB(e, t) {
  if (e == null) return {};
  var r = {};
  for (var i in e) if ({}.hasOwnProperty.call(e, i)) {
    if (t.indexOf(i) !== -1) continue;
    r[i] = e[i];
  }
  return r;
}
function mE(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var i = Object.getOwnPropertySymbols(e);
    t && (i = i.filter(function(u) {
      return Object.getOwnPropertyDescriptor(e, u).enumerable;
    })), r.push.apply(r, i);
  }
  return r;
}
function yt(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? mE(Object(r), !0).forEach(function(i) {
      yB(e, i, r[i]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : mE(Object(r)).forEach(function(i) {
      Object.defineProperty(e, i, Object.getOwnPropertyDescriptor(r, i));
    });
  }
  return e;
}
function yB(e, t, r) {
  return (t = bB(t)) in e ? Object.defineProperty(e, t, { value: r, enumerable: !0, configurable: !0, writable: !0 }) : e[t] = r, e;
}
function bB(e) {
  var t = _B(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function _B(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var i = r.call(e, t);
    if (typeof i != "object") return i;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
function xB(e) {
  var t = w.useMemo(() => sN(e.children, E1), [e.children]), r = dt((i) => MH(i, e.id, t));
  return r == null ? null : /* @__PURE__ */ w.createElement(eB, {
    legendPayload: r
  });
}
function SB(e) {
  if (!(e == null || typeof e == "boolean" || typeof e == "function")) {
    if (/* @__PURE__ */ w.isValidElement(e)) {
      var t, r = (t = e.props) === null || t === void 0 ? void 0 : t.fill;
      return typeof r == "string" ? r : void 0;
    }
    var {
      fill: i
    } = e;
    return typeof i == "string" ? i : void 0;
  }
}
var wB = /* @__PURE__ */ w.memo((e) => {
  var {
    dataKey: t,
    nameKey: r,
    sectors: i,
    stroke: u,
    strokeWidth: c,
    fill: f,
    name: d,
    hide: v,
    tooltipType: m,
    id: g,
    activeShape: p
  } = e, y = SB(p), _ = i.map((x) => {
    var E = x.tooltipPayload;
    return y == null || E == null ? E : E.map((A) => yt(yt({}, A), {}, {
      color: y,
      fill: y
    }));
  }), S = {
    dataDefinedOnItem: _,
    getPosition: (x) => {
      var E;
      return (E = i[Number(x)]) === null || E === void 0 ? void 0 : E.tooltipPosition;
    },
    settings: {
      stroke: u,
      strokeWidth: c,
      fill: f,
      dataKey: t,
      nameKey: r,
      name: vT(d, t),
      hide: v,
      type: m,
      color: f,
      unit: "",
      // why doesn't Pie support unit?
      graphicalItemId: g
    }
  };
  return /* @__PURE__ */ w.createElement(WH, {
    tooltipEntrySettings: S
  });
}), OB = (e, t) => e > t ? "start" : e < t ? "end" : "middle", EB = (e, t, r) => ar(typeof t == "function" ? t(e) : t, r, r * 0.8), AB = (e, t, r) => {
  var {
    top: i,
    left: u,
    width: c,
    height: f
  } = t, d = UT(c, f), v = u + ar(e.cx, c, c / 2), m = i + ar(e.cy, f, f / 2), g = ar(e.innerRadius, d, 0), p = EB(r, e.outerRadius, d), y = e.maxRadius || Math.sqrt(c * c + f * f) / 2;
  return {
    cx: v,
    cy: m,
    innerRadius: g,
    outerRadius: p,
    maxRadius: y
  };
}, TB = (e, t) => {
  var r = Bn(t - e), i = Math.min(Math.abs(t - e), 360);
  return r * i;
}, CB = (e, t) => {
  if (/* @__PURE__ */ w.isValidElement(e))
    return /* @__PURE__ */ w.cloneElement(e, t);
  if (typeof e == "function")
    return e(t);
  var r = Sn("recharts-pie-label-line", typeof e != "boolean" ? e.className : ""), {
    key: i
  } = t, u = D0(t, hB);
  return /* @__PURE__ */ w.createElement(DT, Qi({}, u, {
    type: "linear",
    className: r
  }));
}, MB = (e, t, r) => {
  if (/* @__PURE__ */ w.isValidElement(e))
    return /* @__PURE__ */ w.cloneElement(e, t);
  var i = r;
  if (typeof e == "function" && (i = e(t), /* @__PURE__ */ w.isValidElement(i)))
    return i;
  var u = Sn("recharts-pie-label-text", wH(e));
  return /* @__PURE__ */ w.createElement(A1, Qi({}, t, {
    alignmentBaseline: "middle",
    className: u
  }), i);
};
function NB(e) {
  var {
    sectors: t,
    props: r,
    showLabels: i
  } = e, {
    label: u,
    labelLine: c,
    dataKey: f
  } = r;
  if (!i || !u || !t)
    return null;
  var d = Do(r), v = Zx(u), m = Zx(c), g = typeof u == "object" && "offsetRadius" in u && typeof u.offsetRadius == "number" && u.offsetRadius || 20, p = t.map((y, _) => {
    var S = (y.startAngle + y.endAngle) / 2, x = xn(y.cx, y.cy, y.outerRadius + g, S), E = yt(yt(yt(yt({}, d), y), {}, {
      // @ts-expect-error customLabelProps is contributing unknown props
      stroke: "none"
    }, v), {}, {
      index: _,
      textAnchor: OB(x.x, y.cx)
    }, x), A = yt(yt(yt(yt({}, d), y), {}, {
      // @ts-expect-error customLabelLineProps is contributing unknown props
      fill: "none",
      // @ts-expect-error customLabelLineProps is contributing unknown props
      stroke: y.fill
    }, m), {}, {
      index: _,
      points: [xn(y.cx, y.cy, y.outerRadius, S), x],
      key: "line"
    });
    return /* @__PURE__ */ w.createElement(C0, {
      zIndex: hu.label,
      key: "label-".concat(y.startAngle, "-").concat(y.endAngle, "-").concat(y.midAngle, "-").concat(_)
    }, /* @__PURE__ */ w.createElement(Ga, null, c && CB(c, A), MB(u, E, Mt(y, f))));
  });
  return /* @__PURE__ */ w.createElement(Ga, {
    className: "recharts-pie-labels"
  }, p);
}
function DB(e) {
  var {
    sectors: t,
    props: r,
    showLabels: i
  } = e, {
    label: u
  } = r;
  return typeof u == "object" && u != null && "position" in u ? /* @__PURE__ */ w.createElement(hH, {
    label: u
  }) : /* @__PURE__ */ w.createElement(NB, {
    sectors: t,
    props: r,
    showLabels: i
  });
}
function jB(e) {
  var {
    sectors: t,
    activeShape: r,
    inactiveShape: i,
    allOtherPieProps: u,
    shape: c,
    id: f
  } = e, d = dt(Cs), v = dt(HM), m = dt(fk), {
    onMouseEnter: g,
    onClick: p,
    onMouseLeave: y
  } = u, _ = D0(u, vB), S = QH(g, u.dataKey, f), x = FH(y), E = JH(p, u.dataKey, f);
  return t == null || t.length === 0 ? null : /* @__PURE__ */ w.createElement(w.Fragment, null, t.map((A, C) => {
    if (A?.startAngle === 0 && A?.endAngle === 0 && t.length !== 1) return null;
    var N = m == null || m === f, R = String(C) === d && (v == null || u.dataKey === v) && N, D = d ? i : null, M = r && R ? r : D, P = yt(yt({}, A), {}, {
      stroke: A.stroke,
      tabIndex: -1,
      [pT]: C,
      [gT]: f
    });
    return /* @__PURE__ */ w.createElement(Ga, Qi({
      key: "sector-".concat(A?.startAngle, "-").concat(A?.endAngle, "-").concat(A.midAngle, "-").concat(C),
      tabIndex: -1,
      className: "recharts-pie-sector"
    }, Qz(_, A, C), {
      onMouseEnter: S(A, C),
      onMouseLeave: x(A, C),
      onClick: E(A, C)
    }), /* @__PURE__ */ w.createElement(ZH, Qi({
      option: c ?? M,
      index: C,
      shapeType: "sector",
      isActive: R
    }, P)));
  }));
}
function zB(e) {
  var t, {
    pieSettings: r,
    displayedData: i,
    cells: u,
    offset: c
  } = e, {
    cornerRadius: f,
    startAngle: d,
    endAngle: v,
    dataKey: m,
    nameKey: g,
    tooltipType: p
  } = r, y = Math.abs(r.minAngle), _ = TB(d, v), S = Math.abs(_), x = i.length <= 1 ? 0 : (t = r.paddingAngle) !== null && t !== void 0 ? t : 0, E = i.filter((M) => Mt(M, m, 0) !== 0).length, A = (S >= 360 ? E : E - 1) * x, C = S - E * y - A, N = i.reduce((M, P) => {
    var $ = Mt(P, m, 0);
    return M + (Ve($) ? $ : 0);
  }, 0), R;
  if (N > 0) {
    var D;
    R = i.map((M, P) => {
      var $ = Mt(M, m, 0), X = Mt(M, g, P), F = AB(r, c, M), J = (Ve($) ? $ : 0) / N, G, se = yt(yt({}, M), u && u[P] && u[P].props), fe = se != null && "fill" in se && typeof se.fill == "string" ? se.fill : r.fill;
      P ? G = D.endAngle + Bn(_) * x * ($ !== 0 ? 1 : 0) : G = d;
      var ve = G + Bn(_) * (($ !== 0 ? y : 0) + J * C), W = (G + ve) / 2, ie = (F.innerRadius + F.outerRadius) / 2, ce = [{
        name: X,
        value: $,
        payload: se,
        dataKey: m,
        type: p,
        color: fe,
        fill: fe,
        graphicalItemId: r.id
      }], _e = xn(F.cx, F.cy, ie, W);
      return D = yt(yt(yt(yt({}, r.presentationProps), {}, {
        percent: J,
        cornerRadius: typeof f == "string" ? parseFloat(f) : f,
        name: X,
        tooltipPayload: ce,
        midAngle: W,
        middleRadius: ie,
        tooltipPosition: _e
      }, se), F), {}, {
        value: $,
        dataKey: m,
        startAngle: G,
        endAngle: ve,
        payload: se,
        paddingAngle: Bn(_) * x
      }), D;
    });
  }
  return R;
}
function RB(e) {
  var {
    showLabels: t,
    sectors: r,
    children: i
  } = e, u = w.useMemo(() => !t || !r ? [] : r.map((c) => ({
    value: c.value,
    payload: c.payload,
    clockWise: !1,
    parentViewBox: void 0,
    viewBox: {
      cx: c.cx,
      cy: c.cy,
      innerRadius: c.innerRadius,
      outerRadius: c.outerRadius,
      startAngle: c.startAngle,
      endAngle: c.endAngle,
      clockWise: !1
    },
    fill: c.fill
  })), [r, t]);
  return /* @__PURE__ */ w.createElement(sH, {
    value: t ? u : void 0
  }, i);
}
function PB(e) {
  var {
    props: t,
    previousSectorsRef: r,
    id: i
  } = e, {
    sectors: u,
    isAnimationActive: c,
    animationBegin: f,
    animationDuration: d,
    animationEasing: v,
    activeShape: m,
    inactiveShape: g,
    onAnimationStart: p,
    onAnimationEnd: y
  } = t, _ = vy(t, "recharts-pie-"), S = r.current, [x, E] = w.useState(!1), A = w.useCallback(() => {
    typeof y == "function" && y(), E(!1);
  }, [y]), C = w.useCallback(() => {
    typeof p == "function" && p(), E(!0);
  }, [p]);
  return /* @__PURE__ */ w.createElement(RB, {
    showLabels: !x,
    sectors: u
  }, /* @__PURE__ */ w.createElement(hy, {
    animationId: _,
    begin: f,
    duration: d,
    isActive: c,
    easing: v,
    onAnimationStart: C,
    onAnimationEnd: A,
    key: _
  }, (N) => {
    var R, D = [], M = u && u[0], P = (R = M?.startAngle) !== null && R !== void 0 ? R : 0;
    return u?.forEach(($, X) => {
      var F = S && S[X], J = X > 0 ? jo($, "paddingAngle", 0) : 0;
      if (F) {
        var G = Yr(F.endAngle - F.startAngle, $.endAngle - $.startAngle, N), se = yt(yt({}, $), {}, {
          startAngle: P + J,
          endAngle: P + G + J
        });
        D.push(se), P = se.endAngle;
      } else {
        var {
          endAngle: fe,
          startAngle: ve
        } = $, W = Yr(0, fe - ve, N), ie = yt(yt({}, $), {}, {
          startAngle: P + J,
          endAngle: P + W + J
        });
        D.push(ie), P = ie.endAngle;
      }
    }), r.current = D, /* @__PURE__ */ w.createElement(Ga, null, /* @__PURE__ */ w.createElement(jB, {
      sectors: D,
      activeShape: m,
      inactiveShape: g,
      allOtherPieProps: t,
      shape: t.shape,
      id: i
    }));
  }), /* @__PURE__ */ w.createElement(DB, {
    showLabels: !x,
    sectors: u,
    props: t
  }), t.children);
}
var UB = {
  animationBegin: 400,
  animationDuration: 1500,
  animationEasing: "ease",
  cx: "50%",
  cy: "50%",
  dataKey: "value",
  endAngle: 360,
  fill: "#808080",
  hide: !1,
  innerRadius: 0,
  isAnimationActive: "auto",
  label: !1,
  labelLine: !0,
  legendType: "rect",
  minAngle: 0,
  nameKey: "name",
  outerRadius: "80%",
  paddingAngle: 0,
  rootTabIndex: 0,
  startAngle: 0,
  stroke: "#fff",
  zIndex: hu.area
};
function IB(e) {
  var {
    id: t
  } = e, r = D0(e, mB), {
    hide: i,
    className: u,
    rootTabIndex: c
  } = e, f = w.useMemo(() => sN(e.children, E1), [e.children]), d = dt((g) => NH(g, t, f)), v = w.useRef(null), m = Sn("recharts-pie", u);
  return i || d == null ? (v.current = null, /* @__PURE__ */ w.createElement(Ga, {
    tabIndex: c,
    className: m
  })) : /* @__PURE__ */ w.createElement(C0, {
    zIndex: e.zIndex
  }, /* @__PURE__ */ w.createElement(wB, {
    dataKey: e.dataKey,
    nameKey: e.nameKey,
    sectors: d,
    stroke: e.stroke,
    strokeWidth: e.strokeWidth,
    fill: e.fill,
    name: e.name,
    hide: e.hide,
    tooltipType: e.tooltipType,
    id: t,
    activeShape: e.activeShape
  }), /* @__PURE__ */ w.createElement(Ga, {
    tabIndex: c,
    className: m
  }, /* @__PURE__ */ w.createElement(PB, {
    props: yt(yt({}, r), {}, {
      sectors: d
    }),
    previousSectorsRef: v,
    id: t
  })));
}
function LB(e) {
  var t = Fa(e, UB), {
    id: r
  } = t, i = D0(t, pB), u = Do(i);
  return /* @__PURE__ */ w.createElement(iB, {
    id: r,
    type: "pie"
  }, (c) => /* @__PURE__ */ w.createElement(w.Fragment, null, /* @__PURE__ */ w.createElement(dB, {
    type: "pie",
    id: c,
    data: i.data,
    dataKey: i.dataKey,
    hide: i.hide,
    angleAxisId: 0,
    radiusAxisId: 0,
    name: i.name,
    nameKey: i.nameKey,
    tooltipType: i.tooltipType,
    legendType: i.legendType,
    fill: i.fill,
    cx: i.cx,
    cy: i.cy,
    startAngle: i.startAngle,
    endAngle: i.endAngle,
    paddingAngle: i.paddingAngle,
    minAngle: i.minAngle,
    innerRadius: i.innerRadius,
    outerRadius: i.outerRadius,
    cornerRadius: i.cornerRadius,
    presentationProps: u,
    maxRadius: t.maxRadius
  }), /* @__PURE__ */ w.createElement(xB, Qi({}, i, {
    id: c
  })), /* @__PURE__ */ w.createElement(IB, Qi({}, i, {
    id: c
  }))));
}
var dN = LB;
dN.displayName = "Pie";
function pE(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var i = Object.getOwnPropertySymbols(e);
    t && (i = i.filter(function(u) {
      return Object.getOwnPropertyDescriptor(e, u).enumerable;
    })), r.push.apply(r, i);
  }
  return r;
}
function gE(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? pE(Object(r), !0).forEach(function(i) {
      kB(e, i, r[i]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : pE(Object(r)).forEach(function(i) {
      Object.defineProperty(e, i, Object.getOwnPropertyDescriptor(r, i));
    });
  }
  return e;
}
function kB(e, t, r) {
  return (t = HB(t)) in e ? Object.defineProperty(e, t, { value: r, enumerable: !0, configurable: !0, writable: !0 }) : e[t] = r, e;
}
function HB(e) {
  var t = BB(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function BB(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var i = r.call(e, t);
    if (typeof i != "object") return i;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
var $B = {
  xAxis: {},
  yAxis: {},
  zAxis: {}
}, hN = wn({
  name: "cartesianAxis",
  initialState: $B,
  reducers: {
    addXAxis: {
      reducer(e, t) {
        e.xAxis[t.payload.id] = t.payload;
      },
      prepare: mt()
    },
    replaceXAxis: {
      reducer(e, t) {
        var {
          prev: r,
          next: i
        } = t.payload;
        e.xAxis[r.id] !== void 0 && (r.id !== i.id && delete e.xAxis[r.id], e.xAxis[i.id] = i);
      },
      prepare: mt()
    },
    removeXAxis: {
      reducer(e, t) {
        delete e.xAxis[t.payload.id];
      },
      prepare: mt()
    },
    addYAxis: {
      reducer(e, t) {
        e.yAxis[t.payload.id] = t.payload;
      },
      prepare: mt()
    },
    replaceYAxis: {
      reducer(e, t) {
        var {
          prev: r,
          next: i
        } = t.payload;
        e.yAxis[r.id] !== void 0 && (r.id !== i.id && delete e.yAxis[r.id], e.yAxis[i.id] = i);
      },
      prepare: mt()
    },
    removeYAxis: {
      reducer(e, t) {
        delete e.yAxis[t.payload.id];
      },
      prepare: mt()
    },
    addZAxis: {
      reducer(e, t) {
        e.zAxis[t.payload.id] = t.payload;
      },
      prepare: mt()
    },
    replaceZAxis: {
      reducer(e, t) {
        var {
          prev: r,
          next: i
        } = t.payload;
        e.zAxis[r.id] !== void 0 && (r.id !== i.id && delete e.zAxis[r.id], e.zAxis[i.id] = i);
      },
      prepare: mt()
    },
    removeZAxis: {
      reducer(e, t) {
        delete e.zAxis[t.payload.id];
      },
      prepare: mt()
    },
    updateYAxisWidth(e, t) {
      var {
        id: r,
        width: i
      } = t.payload, u = e.yAxis[r];
      if (u) {
        var c, f = u.widthHistory || [];
        if (f.length === 3 && f[0] === f[2] && i === f[1] && i !== u.width && Math.abs(i - ((c = f[0]) !== null && c !== void 0 ? c : 0)) <= 1)
          return;
        var d = [...f, i].slice(-3);
        e.yAxis[r] = gE(gE({}, u), {}, {
          width: i,
          widthHistory: d
        });
      }
    }
  }
}), {
  addXAxis: DY,
  replaceXAxis: jY,
  removeXAxis: zY,
  addYAxis: RY,
  replaceYAxis: PY,
  removeYAxis: UY,
  addZAxis: IY,
  replaceZAxis: LY,
  removeZAxis: kY,
  updateYAxisWidth: HY
} = hN.actions, qB = hN.reducer, GB = q([gn], (e) => ({
  top: e.top,
  bottom: e.bottom,
  left: e.left,
  right: e.right
})), YB = q([GB, Ja, Wa], (e, t, r) => {
  if (!(!e || t == null || r == null))
    return {
      x: e.left,
      y: e.top,
      width: Math.max(0, t - e.left - e.right),
      height: Math.max(0, r - e.top - e.bottom)
    };
}), VB = () => dt(YB), KB = (e) => {
  var {
    chartData: t
  } = e, r = Vt(), i = tl();
  return w.useEffect(() => i ? () => {
  } : (r(PO(t)), () => {
    r(PO(void 0));
  }), [t, r, i]), null;
}, yE = {
  x: 0,
  y: 0,
  width: 0,
  height: 0,
  padding: {
    top: 0,
    right: 0,
    bottom: 0,
    left: 0
  }
}, vN = wn({
  name: "brush",
  initialState: yE,
  reducers: {
    setBrushSettings(e, t) {
      return t.payload == null ? yE : t.payload;
    }
  }
}), {
  setBrushSettings: BY
} = vN.actions, XB = vN.reducer, ZB = {
  dots: [],
  areas: [],
  lines: []
}, mN = wn({
  name: "referenceElements",
  initialState: ZB,
  reducers: {
    addDot: (e, t) => {
      e.dots.push(t.payload);
    },
    removeDot: (e, t) => {
      var r = Tr(e).dots.findIndex((i) => i === t.payload);
      r !== -1 && e.dots.splice(r, 1);
    },
    addArea: (e, t) => {
      e.areas.push(t.payload);
    },
    removeArea: (e, t) => {
      var r = Tr(e).areas.findIndex((i) => i === t.payload);
      r !== -1 && e.areas.splice(r, 1);
    },
    addLine: (e, t) => {
      e.lines.push(t.payload);
    },
    removeLine: (e, t) => {
      var r = Tr(e).lines.findIndex((i) => i === t.payload);
      r !== -1 && e.lines.splice(r, 1);
    }
  }
}), {
  addDot: $Y,
  removeDot: qY,
  addArea: GY,
  removeArea: YY,
  addLine: VY,
  removeLine: KY
} = mN.actions, QB = mN.reducer, FB = /* @__PURE__ */ w.createContext(void 0), JB = (e) => {
  var {
    children: t
  } = e, [r] = w.useState("".concat(ms("recharts"), "-clip")), i = VB();
  if (i == null)
    return null;
  var {
    x: u,
    y: c,
    width: f,
    height: d
  } = i;
  return /* @__PURE__ */ w.createElement(FB.Provider, {
    value: r
  }, /* @__PURE__ */ w.createElement("defs", null, /* @__PURE__ */ w.createElement("clipPath", {
    id: r
  }, /* @__PURE__ */ w.createElement("rect", {
    x: u,
    y: c,
    height: d,
    width: f
  }))), t);
}, WB = {
  xAxis: {},
  yAxis: {}
}, pN = wn({
  name: "renderedTicks",
  initialState: WB,
  reducers: {
    setRenderedTicks: (e, t) => {
      var {
        axisType: r,
        axisId: i,
        ticks: u
      } = t.payload;
      e[r][i] = u;
    },
    removeRenderedTicks: (e, t) => {
      var {
        axisType: r,
        axisId: i
      } = t.payload;
      delete e[r][i];
    }
  }
}), {
  setRenderedTicks: XY,
  removeRenderedTicks: ZY
} = pN.actions, e$ = pN.reducer, t$ = {}, gN = wn({
  name: "errorBars",
  initialState: t$,
  reducers: {
    addErrorBar: (e, t) => {
      var {
        itemId: r,
        errorBar: i
      } = t.payload;
      e[r] || (e[r] = []), e[r].push(i);
    },
    replaceErrorBar: (e, t) => {
      var {
        itemId: r,
        prev: i,
        next: u
      } = t.payload;
      e[r] && (e[r] = e[r].map((c) => c.dataKey === i.dataKey && c.direction === i.direction ? u : c));
    },
    removeErrorBar: (e, t) => {
      var {
        itemId: r,
        errorBar: i
      } = t.payload;
      e[r] && (e[r] = e[r].filter((u) => u.dataKey !== i.dataKey || u.direction !== i.direction));
    }
  }
}), {
  addErrorBar: QY,
  replaceErrorBar: FY,
  removeErrorBar: JY
} = gN.actions, n$ = gN.reducer, r$ = (e, t) => t, M1 = q([r$, _t, lC, tn, IM, cl, Sk, gn], Ak);
function a$(e) {
  return "getBBox" in e.currentTarget && typeof e.currentTarget.getBBox == "function";
}
function N1(e) {
  var t = e.currentTarget.getBoundingClientRect(), r, i;
  if (a$(e)) {
    var u = e.currentTarget.getBBox();
    r = u.width > 0 ? t.width / u.width : 1, i = u.height > 0 ? t.height / u.height : 1;
  } else {
    var c = e.currentTarget;
    r = c.offsetWidth > 0 ? t.width / c.offsetWidth : 1, i = c.offsetHeight > 0 ? t.height / c.offsetHeight : 1;
  }
  var f = (d, v) => ({
    /*
     * Here it's important to use:
     * - event.clientX and event.clientY to get the mouse position relative to the viewport, including scroll.
     * - pageX and pageY are not used because they are relative to the whole document, and ignore scroll.
     * - rect.left and rect.top are used to get the position of the chart relative to the viewport.
     * - offsetX and offsetY are not used because they are relative to the offset parent
     *  which may or may not be the same as the clientX and clientY, depending on the position of the chart in the DOM
     *  and surrounding element styles. CSS position: relative, absolute, fixed, will change the offset parent.
     * - scaleX and scaleY are necessary for when the chart element is scaled using CSS `transform: scale(N)`.
     */
    relativeX: Math.round((d - t.left) / r),
    relativeY: Math.round((v - t.top) / i)
  });
  return "touches" in e ? Array.from(e.touches).map((d) => f(d.clientX, d.clientY)) : f(e.clientX, e.clientY);
}
var yN = lr("mouseClick"), bN = Ps();
bN.startListening({
  actionCreator: yN,
  effect: (e, t) => {
    var r = e.payload, i = M1(t.getState(), N1(r));
    i?.activeIndex != null && t.dispatch(x7({
      activeIndex: i.activeIndex,
      activeDataKey: void 0,
      activeCoordinate: i.activeCoordinate
    }));
  }
});
var Ig = lr("mouseMove"), _N = Ps(), xo = null, $l = null, Gp = null;
_N.startListening({
  actionCreator: Ig,
  effect: (e, t) => {
    var r = e.payload, i = t.getState(), {
      throttleDelay: u,
      throttledEvents: c
    } = i.eventSettings, f = c === "all" || c?.includes("mousemove");
    xo !== null && (cancelAnimationFrame(xo), xo = null), $l !== null && (typeof u != "number" || !f) && (clearTimeout($l), $l = null), Gp = N1(r);
    var d = () => {
      var v = t.getState(), m = wM(v, v.tooltip.settings.shared);
      if (!Gp) {
        xo = null, $l = null;
        return;
      }
      if (m === "axis") {
        var g = M1(v, Gp);
        g?.activeIndex != null ? t.dispatch(CM({
          activeIndex: g.activeIndex,
          activeDataKey: void 0,
          activeCoordinate: g.activeCoordinate
        })) : t.dispatch(TM());
      }
      xo = null, $l = null;
    };
    if (!f) {
      d();
      return;
    }
    u === "raf" ? xo = requestAnimationFrame(d) : typeof u == "number" && $l === null && ($l = setTimeout(d, u));
  }
});
function i$(e, t) {
  return t instanceof HTMLElement ? "HTMLElement <".concat(t.tagName, ' class="').concat(t.className, '">') : t === window ? "global.window" : e === "children" && typeof t == "object" && t !== null ? "<<CHILDREN>>" : t;
}
var bE = {
  accessibilityLayer: !0,
  barCategoryGap: "10%",
  barGap: 4,
  barSize: void 0,
  className: void 0,
  maxBarSize: void 0,
  stackOffset: "none",
  syncId: void 0,
  syncMethod: "index",
  baseValue: void 0,
  reverseStackOrder: !1
}, xN = wn({
  name: "rootProps",
  initialState: bE,
  reducers: {
    updateOptions: (e, t) => {
      var r;
      e.accessibilityLayer = t.payload.accessibilityLayer, e.barCategoryGap = t.payload.barCategoryGap, e.barGap = (r = t.payload.barGap) !== null && r !== void 0 ? r : bE.barGap, e.barSize = t.payload.barSize, e.maxBarSize = t.payload.maxBarSize, e.stackOffset = t.payload.stackOffset, e.syncId = t.payload.syncId, e.syncMethod = t.payload.syncMethod, e.className = t.payload.className, e.baseValue = t.payload.baseValue, e.reverseStackOrder = t.payload.reverseStackOrder;
    }
  }
}), l$ = xN.reducer, {
  updateOptions: u$
} = xN.actions, o$ = null, c$ = {
  updatePolarOptions: (e, t) => e === null ? t.payload : (e.startAngle = t.payload.startAngle, e.endAngle = t.payload.endAngle, e.cx = t.payload.cx, e.cy = t.payload.cy, e.innerRadius = t.payload.innerRadius, e.outerRadius = t.payload.outerRadius, e)
}, SN = wn({
  name: "polarOptions",
  initialState: o$,
  reducers: c$
}), {
  updatePolarOptions: s$
} = SN.actions, f$ = SN.reducer, wN = lr("keyDown"), ON = lr("focus"), EN = lr("blur"), j0 = Ps(), So = null, ql = null, Ld = null;
j0.startListening({
  actionCreator: wN,
  effect: (e, t) => {
    Ld = e.payload, So !== null && (cancelAnimationFrame(So), So = null);
    var r = t.getState(), {
      throttleDelay: i,
      throttledEvents: u
    } = r.eventSettings, c = u === "all" || u.includes("keydown");
    ql !== null && (typeof i != "number" || !c) && (clearTimeout(ql), ql = null);
    var f = () => {
      try {
        var d = t.getState(), v = d.rootProps.accessibilityLayer !== !1;
        if (!v)
          return;
        var {
          keyboardInteraction: m
        } = d.tooltip, g = Ld;
        if (g !== "ArrowRight" && g !== "ArrowLeft" && g !== "Enter")
          return;
        var p = p1(m, Jo(d), Ks(d), Qs(d)), y = p == null ? -1 : Number(p);
        if (!Number.isFinite(y) || y < 0)
          return;
        var _ = cl(d);
        if (g === "Enter") {
          var S = Ih(d, "axis", "hover", String(m.index));
          t.dispatch(Uh({
            active: !m.active,
            activeIndex: m.index,
            activeCoordinate: S
          }));
          return;
        }
        var x = d7(d), E = x === "left-to-right" ? 1 : -1, A = g === "ArrowRight" ? 1 : -1, C = y + A * E;
        if (_ == null || C >= _.length || C < 0)
          return;
        var N = Ih(d, "axis", "hover", String(C));
        t.dispatch(Uh({
          active: !0,
          activeIndex: C.toString(),
          activeCoordinate: N
        }));
      } finally {
        So = null, ql = null;
      }
    };
    if (!c) {
      f();
      return;
    }
    i === "raf" ? So = requestAnimationFrame(f) : typeof i == "number" && ql === null && (f(), Ld = null, ql = setTimeout(() => {
      Ld ? f() : (ql = null, So = null);
    }, i));
  }
});
j0.startListening({
  actionCreator: ON,
  effect: (e, t) => {
    var r = t.getState(), i = r.rootProps.accessibilityLayer !== !1;
    if (i) {
      var {
        keyboardInteraction: u
      } = r.tooltip;
      if (!u.active && u.index == null) {
        var c = "0", f = Ih(r, "axis", "hover", String(c));
        t.dispatch(Uh({
          active: !0,
          activeIndex: c,
          activeCoordinate: f
        }));
      }
    }
  }
});
j0.startListening({
  actionCreator: EN,
  effect: (e, t) => {
    var r = t.getState(), i = r.rootProps.accessibilityLayer !== !1;
    if (i) {
      var {
        keyboardInteraction: u
      } = r.tooltip;
      u.active && t.dispatch(Uh({
        active: !1,
        activeIndex: u.index,
        activeCoordinate: u.coordinate
      }));
    }
  }
});
function AN(e) {
  e.persist();
  var {
    currentTarget: t
  } = e;
  return new Proxy(e, {
    get: (r, i) => {
      if (i === "currentTarget")
        return t;
      var u = Reflect.get(r, i);
      return typeof u == "function" ? u.bind(r) : u;
    }
  });
}
var Er = lr("externalEvent"), TN = Ps(), kd = /* @__PURE__ */ new Map(), os = /* @__PURE__ */ new Map(), Yp = /* @__PURE__ */ new Map();
TN.startListening({
  actionCreator: Er,
  effect: (e, t) => {
    var {
      handler: r,
      reactEvent: i
    } = e.payload;
    if (r != null) {
      var u = i.type, c = AN(i);
      Yp.set(u, {
        handler: r,
        reactEvent: c
      });
      var f = kd.get(u);
      f !== void 0 && (cancelAnimationFrame(f), kd.delete(u));
      var d = t.getState(), {
        throttleDelay: v,
        throttledEvents: m
      } = d.eventSettings, g = m, p = g === "all" || g?.includes(u), y = os.get(u);
      y !== void 0 && (typeof v != "number" || !p) && (clearTimeout(y), os.delete(u));
      var _ = () => {
        var E = Yp.get(u);
        try {
          if (!E)
            return;
          var {
            handler: A,
            reactEvent: C
          } = E, N = t.getState(), R = {
            activeCoordinate: hk(N),
            activeDataKey: HM(N),
            activeIndex: Cs(N),
            activeLabel: kM(N),
            activeTooltipIndex: Cs(N),
            isTooltipActive: vk(N)
          };
          A && A(R, C);
        } finally {
          kd.delete(u), os.delete(u), Yp.delete(u);
        }
      };
      if (!p) {
        _();
        return;
      }
      if (v === "raf") {
        var S = requestAnimationFrame(_);
        kd.set(u, S);
      } else if (typeof v == "number") {
        if (!os.has(u)) {
          _();
          var x = setTimeout(_, v);
          os.set(u, x);
        }
      } else
        _();
    }
  }
});
var d$ = q([Zs], (e) => e.tooltipItemPayloads), h$ = q([d$, (e, t) => t, (e, t, r) => r], (e, t, r) => {
  if (t != null) {
    var i = e.find((c) => c.settings.graphicalItemId === r);
    if (i != null) {
      var {
        getPosition: u
      } = i;
      if (u != null)
        return u(t);
    }
  }
}), CN = lr("touchMove"), MN = Ps(), Gl = null, ki = null, _E = null, cs = null;
MN.startListening({
  actionCreator: CN,
  effect: (e, t) => {
    var r = e.payload;
    if (!(r.touches == null || r.touches.length === 0)) {
      cs = AN(r);
      var i = t.getState(), {
        throttleDelay: u,
        throttledEvents: c
      } = i.eventSettings, f = c === "all" || c.includes("touchmove");
      Gl !== null && (cancelAnimationFrame(Gl), Gl = null), ki !== null && (typeof u != "number" || !f) && (clearTimeout(ki), ki = null), _E = Array.from(r.touches).map((v) => N1({
        clientX: v.clientX,
        clientY: v.clientY,
        currentTarget: r.currentTarget
      }));
      var d = () => {
        if (cs != null) {
          var v = t.getState(), m = wM(v, v.tooltip.settings.shared);
          if (m === "axis") {
            var g, p = (g = _E) === null || g === void 0 ? void 0 : g[0];
            if (p == null) {
              Gl = null, ki = null;
              return;
            }
            var y = M1(v, p);
            y?.activeIndex != null && t.dispatch(CM({
              activeIndex: y.activeIndex,
              activeDataKey: void 0,
              activeCoordinate: y.activeCoordinate
            }));
          } else if (m === "item") {
            var _, S = cs.touches[0];
            if (document.elementFromPoint == null || S == null)
              return;
            var x = document.elementFromPoint(S.clientX, S.clientY);
            if (!x || !x.getAttribute)
              return;
            var E = x.getAttribute(pT), A = (_ = x.getAttribute(gT)) !== null && _ !== void 0 ? _ : void 0, C = Fo(v).find((D) => D.id === A);
            if (E == null || C == null || A == null)
              return;
            var {
              dataKey: N
            } = C, R = h$(v, E, A);
            t.dispatch(AM({
              activeDataKey: N,
              activeIndex: E,
              activeCoordinate: R,
              activeGraphicalItemId: A
            }));
          }
          Gl = null, ki = null;
        }
      };
      if (!f) {
        d();
        return;
      }
      u === "raf" ? Gl = requestAnimationFrame(d) : typeof u == "number" && ki === null && (d(), cs = null, ki = setTimeout(() => {
        cs ? d() : (ki = null, Gl = null);
      }, u));
    }
  }
});
var NN = {
  throttleDelay: "raf",
  throttledEvents: ["mousemove", "touchmove", "pointermove", "scroll", "wheel"]
}, DN = wn({
  name: "eventSettings",
  initialState: NN,
  reducers: {
    setEventSettings: (e, t) => {
      t.payload.throttleDelay != null && (e.throttleDelay = t.payload.throttleDelay), t.payload.throttledEvents != null && (e.throttledEvents = t.payload.throttledEvents);
    }
  }
}), {
  setEventSettings: v$
} = DN.actions, m$ = DN.reducer, p$ = kA({
  brush: XB,
  cartesianAxis: qB,
  chartData: Fk,
  errorBars: n$,
  eventSettings: m$,
  graphicalItems: sB,
  layout: k5,
  legend: q6,
  options: Kk,
  polarAxis: SH,
  polarOptions: f$,
  referenceElements: QB,
  renderedTicks: e$,
  rootProps: l$,
  tooltip: S7,
  zIndex: Hk
}), g$ = function(t) {
  var r = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : "Chart";
  return d5({
    reducer: p$,
    // redux-toolkit v1 types are unhappy with the preloadedState type. Remove the `as any` when bumping to v2
    preloadedState: t,
    // @ts-expect-error redux-toolkit v1 types are unhappy with the middleware array. Remove this comment when bumping to v2
    middleware: (i) => {
      var u;
      return i({
        serializableCheck: !1,
        immutableCheck: !["commonjs", "es6", "production"].includes((u = "es6") !== null && u !== void 0 ? u : "")
      }).concat([bN.middleware, _N.middleware, j0.middleware, TN.middleware, MN.middleware]);
    },
    /*
     * I can't find out how to satisfy typescript here.
     * We return `EnhancerArray<[StoreEnhancer<{}, {}>, StoreEnhancer]>` from this function,
     * but the types say we should return `EnhancerArray<StoreEnhancer<{}, {}>`.
     * Looks like it's badly inferred generics, but it won't allow me to provide the correct type manually either.
     * So let's just ignore the error for now.
     */
    // @ts-expect-error mismatched generics
    enhancers: (i) => {
      var u = i;
      return typeof i == "function" && (u = i()), u.concat(eT({
        type: "raf"
      }));
    },
    devTools: {
      serialize: {
        replacer: i$
      },
      name: "recharts-".concat(r)
    }
  });
};
function y$(e) {
  var {
    preloadedState: t,
    children: r,
    reduxStoreName: i
  } = e, u = tl(), c = w.useRef(null);
  if (u)
    return r;
  c.current == null && (c.current = g$(t, i));
  var f = ty;
  return /* @__PURE__ */ w.createElement(lP, {
    context: f,
    store: c.current
  }, r);
}
function b$(e) {
  var {
    layout: t,
    margin: r
  } = e, i = Vt(), u = tl();
  return w.useEffect(() => {
    u || (i(U5(t)), i(P5(r)));
  }, [i, u, t, r]), null;
}
var _$ = /* @__PURE__ */ w.memo(b$, NT);
function x$(e) {
  var t = Vt();
  return w.useEffect(() => {
    t(u$(e));
  }, [t, e]), null;
}
var S$ = (e) => {
  var t = Vt();
  return w.useEffect(() => {
    t(v$(e));
  }, [t, e]), null;
}, w$ = /* @__PURE__ */ w.memo(S$, NT);
function xE(e) {
  var {
    zIndex: t,
    isPanorama: r
  } = e, i = w.useRef(null), u = Vt();
  return w.useLayoutEffect(() => (i.current && u(Lk({
    zIndex: t,
    element: i.current,
    isPanorama: r
  })), () => {
    u(kk({
      zIndex: t,
      isPanorama: r
    }));
  }), [u, t, r]), /* @__PURE__ */ w.createElement("g", {
    tabIndex: -1,
    ref: i,
    className: "recharts-zIndex-layer_".concat(t)
  });
}
function SE(e) {
  var {
    children: t,
    isPanorama: r
  } = e, i = dt(Ck);
  if (!i || i.length === 0)
    return t;
  var u = i.filter((f) => f < 0), c = i.filter((f) => f > 0);
  return /* @__PURE__ */ w.createElement(w.Fragment, null, u.map((f) => /* @__PURE__ */ w.createElement(xE, {
    key: f,
    zIndex: f,
    isPanorama: r
  })), t, c.map((f) => /* @__PURE__ */ w.createElement(xE, {
    key: f,
    zIndex: f,
    isPanorama: r
  })));
}
var O$ = ["children"];
function E$(e, t) {
  if (e == null) return {};
  var r, i, u = A$(e, t);
  if (Object.getOwnPropertySymbols) {
    var c = Object.getOwnPropertySymbols(e);
    for (i = 0; i < c.length; i++) r = c[i], t.indexOf(r) === -1 && {}.propertyIsEnumerable.call(e, r) && (u[r] = e[r]);
  }
  return u;
}
function A$(e, t) {
  if (e == null) return {};
  var r = {};
  for (var i in e) if ({}.hasOwnProperty.call(e, i)) {
    if (t.indexOf(i) !== -1) continue;
    r[i] = e[i];
  }
  return r;
}
function qh() {
  return qh = Object.assign ? Object.assign.bind() : function(e) {
    for (var t = 1; t < arguments.length; t++) {
      var r = arguments[t];
      for (var i in r) ({}).hasOwnProperty.call(r, i) && (e[i] = r[i]);
    }
    return e;
  }, qh.apply(null, arguments);
}
var T$ = {
  width: "100%",
  height: "100%",
  /*
   * display: block is necessary here because the default for an SVG is display: inline,
   * which in some browsers (Chrome) adds a little bit of extra space above and below the SVG
   * to make space for the descender of letters like "g" and "y". This throws off the height calculation
   * and causes the container to grow indefinitely on each render with responsive=true.
   * Display: block removes that extra space.
   *
   * Interestingly, Firefox does not have this problem, but it doesn't hurt to add the style anyway.
   */
  display: "block"
}, C$ = /* @__PURE__ */ w.forwardRef((e, t) => {
  var r = E6(), i = A6(), u = fP();
  if (!Zi(r) || !Zi(i))
    return null;
  var {
    children: c,
    otherAttributes: f,
    title: d,
    desc: v
  } = e, m, g;
  return f != null && (typeof f.tabIndex == "number" ? m = f.tabIndex : m = u ? 0 : void 0, typeof f.role == "string" ? g = f.role : g = u ? "application" : void 0), /* @__PURE__ */ w.createElement(lA, qh({}, f, {
    title: d,
    desc: v,
    role: g,
    tabIndex: m,
    width: r,
    height: i,
    style: T$,
    ref: t
  }), c);
}), M$ = (e) => {
  var {
    children: t
  } = e, r = dt(u0);
  if (!r)
    return null;
  var {
    width: i,
    height: u,
    y: c,
    x: f
  } = r;
  return /* @__PURE__ */ w.createElement(lA, {
    width: i,
    height: u,
    x: f,
    y: c
  }, t);
}, wE = /* @__PURE__ */ w.forwardRef((e, t) => {
  var {
    children: r
  } = e, i = E$(e, O$), u = tl();
  return u ? /* @__PURE__ */ w.createElement(M$, null, /* @__PURE__ */ w.createElement(SE, {
    isPanorama: !0
  }, r)) : /* @__PURE__ */ w.createElement(C$, qh({
    ref: t
  }, i), /* @__PURE__ */ w.createElement(SE, {
    isPanorama: !1
  }, r));
});
function N$() {
  var e = Vt(), [t, r] = w.useState(null), i = dt(W5);
  return w.useEffect(() => {
    if (t != null) {
      var u = t.getBoundingClientRect(), c = u.width / t.offsetWidth;
      at(c) && c !== i && e(L5(c));
    }
  }, [t, e, i]), r;
}
function OE(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var i = Object.getOwnPropertySymbols(e);
    t && (i = i.filter(function(u) {
      return Object.getOwnPropertyDescriptor(e, u).enumerable;
    })), r.push.apply(r, i);
  }
  return r;
}
function D$(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? OE(Object(r), !0).forEach(function(i) {
      j$(e, i, r[i]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : OE(Object(r)).forEach(function(i) {
      Object.defineProperty(e, i, Object.getOwnPropertyDescriptor(r, i));
    });
  }
  return e;
}
function j$(e, t, r) {
  return (t = z$(t)) in e ? Object.defineProperty(e, t, { value: r, enumerable: !0, configurable: !0, writable: !0 }) : e[t] = r, e;
}
function z$(e) {
  var t = R$(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function R$(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var i = r.call(e, t);
    if (typeof i != "object") return i;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
function Yi() {
  return Yi = Object.assign ? Object.assign.bind() : function(e) {
    for (var t = 1; t < arguments.length; t++) {
      var r = arguments[t];
      for (var i in r) ({}).hasOwnProperty.call(r, i) && (e[i] = r[i]);
    }
    return e;
  }, Yi.apply(null, arguments);
}
var P$ = () => (l9(), null);
function Gh(e) {
  if (typeof e == "number")
    return e;
  if (typeof e == "string") {
    var t = parseFloat(e);
    if (!Number.isNaN(t))
      return t;
  }
  return 0;
}
var U$ = /* @__PURE__ */ w.forwardRef((e, t) => {
  var r, i, u = w.useRef(null), [c, f] = w.useState({
    containerWidth: Gh((r = e.style) === null || r === void 0 ? void 0 : r.width),
    containerHeight: Gh((i = e.style) === null || i === void 0 ? void 0 : i.height)
  }), d = w.useCallback((m, g) => {
    f((p) => {
      var y = Math.round(m), _ = Math.round(g);
      return p.containerWidth === y && p.containerHeight === _ ? p : {
        containerWidth: y,
        containerHeight: _
      };
    });
  }, []), v = w.useCallback((m) => {
    if (typeof t == "function" && t(m), m != null && typeof ResizeObserver < "u") {
      var {
        width: g,
        height: p
      } = m.getBoundingClientRect();
      d(g, p);
      var y = (S) => {
        var x = S[0];
        if (x != null) {
          var {
            width: E,
            height: A
          } = x.contentRect;
          d(E, A);
        }
      }, _ = new ResizeObserver(y);
      _.observe(m), u.current = _;
    }
  }, [t, d]);
  return w.useEffect(() => () => {
    var m = u.current;
    m?.disconnect();
  }, [d]), /* @__PURE__ */ w.createElement(w.Fragment, null, /* @__PURE__ */ w.createElement(Is, {
    width: c.containerWidth,
    height: c.containerHeight
  }), /* @__PURE__ */ w.createElement("div", Yi({
    ref: v
  }, e)));
}), I$ = /* @__PURE__ */ w.forwardRef((e, t) => {
  var {
    width: r,
    height: i
  } = e, [u, c] = w.useState({
    containerWidth: Gh(r),
    containerHeight: Gh(i)
  }), f = w.useCallback((v, m) => {
    c((g) => {
      var p = Math.round(v), y = Math.round(m);
      return g.containerWidth === p && g.containerHeight === y ? g : {
        containerWidth: p,
        containerHeight: y
      };
    });
  }, []), d = w.useCallback((v) => {
    if (typeof t == "function" && t(v), v != null) {
      var {
        width: m,
        height: g
      } = v.getBoundingClientRect();
      f(m, g);
    }
  }, [t, f]);
  return /* @__PURE__ */ w.createElement(w.Fragment, null, /* @__PURE__ */ w.createElement(Is, {
    width: u.containerWidth,
    height: u.containerHeight
  }), /* @__PURE__ */ w.createElement("div", Yi({
    ref: d
  }, e)));
}), L$ = /* @__PURE__ */ w.forwardRef((e, t) => {
  var {
    width: r,
    height: i
  } = e;
  return /* @__PURE__ */ w.createElement(w.Fragment, null, /* @__PURE__ */ w.createElement(Is, {
    width: r,
    height: i
  }), /* @__PURE__ */ w.createElement("div", Yi({
    ref: t
  }, e)));
}), k$ = /* @__PURE__ */ w.forwardRef((e, t) => {
  var {
    width: r,
    height: i
  } = e;
  return typeof r == "string" || typeof i == "string" ? /* @__PURE__ */ w.createElement(I$, Yi({}, e, {
    ref: t
  })) : typeof r == "number" && typeof i == "number" ? /* @__PURE__ */ w.createElement(L$, Yi({}, e, {
    width: r,
    height: i,
    ref: t
  })) : /* @__PURE__ */ w.createElement(w.Fragment, null, /* @__PURE__ */ w.createElement(Is, {
    width: r,
    height: i
  }), /* @__PURE__ */ w.createElement("div", Yi({
    ref: t
  }, e)));
});
function H$(e) {
  return e ? U$ : k$;
}
var B$ = /* @__PURE__ */ w.forwardRef((e, t) => {
  var {
    children: r,
    className: i,
    height: u,
    onClick: c,
    onContextMenu: f,
    onDoubleClick: d,
    onMouseDown: v,
    onMouseEnter: m,
    onMouseLeave: g,
    onMouseMove: p,
    onMouseUp: y,
    onTouchEnd: _,
    onTouchMove: S,
    onTouchStart: x,
    style: E,
    width: A,
    responsive: C,
    dispatchTouchEvents: N = !0
  } = e, R = w.useRef(null), D = Vt(), [M, P] = w.useState(null), [$, X] = w.useState(null), F = N$(), J = oy(), G = J?.width > 0 ? J.width : A, se = J?.height > 0 ? J.height : u, fe = w.useCallback((re) => {
    F(re), typeof t == "function" && t(re), P(re), X(re), re != null && (R.current = re);
  }, [F, t, P, X]), ve = w.useCallback((re) => {
    D(yN(re)), D(Er({
      handler: c,
      reactEvent: re
    }));
  }, [D, c]), W = w.useCallback((re) => {
    D(Ig(re)), D(Er({
      handler: m,
      reactEvent: re
    }));
  }, [D, m]), ie = w.useCallback((re) => {
    D(TM()), D(Er({
      handler: g,
      reactEvent: re
    }));
  }, [D, g]), ce = w.useCallback((re) => {
    D(Ig(re)), D(Er({
      handler: p,
      reactEvent: re
    }));
  }, [D, p]), _e = w.useCallback(() => {
    D(ON());
  }, [D]), ue = w.useCallback(() => {
    D(EN());
  }, [D]), De = w.useCallback((re) => {
    D(wN(re.key));
  }, [D]), it = w.useCallback((re) => {
    D(Er({
      handler: f,
      reactEvent: re
    }));
  }, [D, f]), ht = w.useCallback((re) => {
    D(Er({
      handler: d,
      reactEvent: re
    }));
  }, [D, d]), z = w.useCallback((re) => {
    D(Er({
      handler: v,
      reactEvent: re
    }));
  }, [D, v]), te = w.useCallback((re) => {
    D(Er({
      handler: y,
      reactEvent: re
    }));
  }, [D, y]), pe = w.useCallback((re) => {
    D(Er({
      handler: x,
      reactEvent: re
    }));
  }, [D, x]), ge = w.useCallback((re) => {
    N && D(CN(re)), D(Er({
      handler: S,
      reactEvent: re
    }));
  }, [D, N, S]), je = w.useCallback((re) => {
    D(Er({
      handler: _,
      reactEvent: re
    }));
  }, [D, _]), ae = H$(C);
  return /* @__PURE__ */ w.createElement(Bk.Provider, {
    value: M
  }, /* @__PURE__ */ w.createElement(Zj.Provider, {
    value: $
  }, /* @__PURE__ */ w.createElement(ae, {
    width: G ?? E?.width,
    height: se ?? E?.height,
    className: Sn("recharts-wrapper", i),
    style: D$({
      position: "relative",
      cursor: "default",
      width: G,
      height: se
    }, E),
    onClick: ve,
    onContextMenu: it,
    onDoubleClick: ht,
    onFocus: _e,
    onBlur: ue,
    onKeyDown: De,
    onMouseDown: z,
    onMouseEnter: W,
    onMouseLeave: ie,
    onMouseMove: ce,
    onMouseUp: te,
    onTouchEnd: je,
    onTouchMove: ge,
    onTouchStart: pe,
    ref: fe
  }, /* @__PURE__ */ w.createElement(P$, null), r)));
}), $$ = ["width", "height", "responsive", "children", "className", "style", "compact", "title", "desc"];
function q$(e, t) {
  if (e == null) return {};
  var r, i, u = G$(e, t);
  if (Object.getOwnPropertySymbols) {
    var c = Object.getOwnPropertySymbols(e);
    for (i = 0; i < c.length; i++) r = c[i], t.indexOf(r) === -1 && {}.propertyIsEnumerable.call(e, r) && (u[r] = e[r]);
  }
  return u;
}
function G$(e, t) {
  if (e == null) return {};
  var r = {};
  for (var i in e) if ({}.hasOwnProperty.call(e, i)) {
    if (t.indexOf(i) !== -1) continue;
    r[i] = e[i];
  }
  return r;
}
var Y$ = /* @__PURE__ */ w.forwardRef((e, t) => {
  var {
    width: r,
    height: i,
    responsive: u,
    children: c,
    className: f,
    style: d,
    compact: v,
    title: m,
    desc: g
  } = e, p = q$(e, $$), y = Do(p);
  return v ? /* @__PURE__ */ w.createElement(w.Fragment, null, /* @__PURE__ */ w.createElement(Is, {
    width: r,
    height: i
  }), /* @__PURE__ */ w.createElement(wE, {
    otherAttributes: y,
    title: m,
    desc: g
  }, c)) : /* @__PURE__ */ w.createElement(B$, {
    className: f,
    style: d,
    width: r,
    height: i,
    responsive: u ?? !1,
    onClick: e.onClick,
    onMouseLeave: e.onMouseLeave,
    onMouseEnter: e.onMouseEnter,
    onMouseMove: e.onMouseMove,
    onMouseDown: e.onMouseDown,
    onMouseUp: e.onMouseUp,
    onContextMenu: e.onContextMenu,
    onDoubleClick: e.onDoubleClick,
    onTouchStart: e.onTouchStart,
    onTouchMove: e.onTouchMove,
    onTouchEnd: e.onTouchEnd
  }, /* @__PURE__ */ w.createElement(wE, {
    otherAttributes: y,
    title: m,
    desc: g,
    ref: t
  }, /* @__PURE__ */ w.createElement(JB, null, c)));
});
function V$(e) {
  var t = Vt();
  return w.useEffect(() => {
    t(s$(e));
  }, [t, e]), null;
}
var K$ = ["layout"];
function Lg() {
  return Lg = Object.assign ? Object.assign.bind() : function(e) {
    for (var t = 1; t < arguments.length; t++) {
      var r = arguments[t];
      for (var i in r) ({}).hasOwnProperty.call(r, i) && (e[i] = r[i]);
    }
    return e;
  }, Lg.apply(null, arguments);
}
function X$(e, t) {
  if (e == null) return {};
  var r, i, u = Z$(e, t);
  if (Object.getOwnPropertySymbols) {
    var c = Object.getOwnPropertySymbols(e);
    for (i = 0; i < c.length; i++) r = c[i], t.indexOf(r) === -1 && {}.propertyIsEnumerable.call(e, r) && (u[r] = e[r]);
  }
  return u;
}
function Z$(e, t) {
  if (e == null) return {};
  var r = {};
  for (var i in e) if ({}.hasOwnProperty.call(e, i)) {
    if (t.indexOf(i) !== -1) continue;
    r[i] = e[i];
  }
  return r;
}
function EE(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var i = Object.getOwnPropertySymbols(e);
    t && (i = i.filter(function(u) {
      return Object.getOwnPropertyDescriptor(e, u).enumerable;
    })), r.push.apply(r, i);
  }
  return r;
}
function Q$(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? EE(Object(r), !0).forEach(function(i) {
      F$(e, i, r[i]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : EE(Object(r)).forEach(function(i) {
      Object.defineProperty(e, i, Object.getOwnPropertyDescriptor(r, i));
    });
  }
  return e;
}
function F$(e, t, r) {
  return (t = J$(t)) in e ? Object.defineProperty(e, t, { value: r, enumerable: !0, configurable: !0, writable: !0 }) : e[t] = r, e;
}
function J$(e) {
  var t = W$(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function W$(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var i = r.call(e, t);
    if (typeof i != "object") return i;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
var eq = {
  top: 5,
  right: 5,
  bottom: 5,
  left: 5
}, jN = Q$({
  accessibilityLayer: !0,
  stackOffset: "none",
  barCategoryGap: "10%",
  barGap: 4,
  margin: eq,
  reverseStackOrder: !1,
  syncMethod: "index",
  layout: "radial",
  responsive: !1,
  cx: "50%",
  cy: "50%",
  innerRadius: 0,
  outerRadius: "80%"
}, NN), tq = /* @__PURE__ */ w.forwardRef(function(t, r) {
  var i, u = Fa(t.categoricalChartProps, jN), {
    layout: c
  } = u, f = X$(u, K$), {
    chartName: d,
    defaultTooltipEventType: v,
    validateTooltipEventTypes: m,
    tooltipPayloadSearcher: g
  } = t, p = {
    chartName: d,
    defaultTooltipEventType: v,
    validateTooltipEventTypes: m,
    tooltipPayloadSearcher: g,
    eventEmitter: void 0
  };
  return /* @__PURE__ */ w.createElement(y$, {
    preloadedState: {
      options: p
    },
    reduxStoreName: (i = u.id) !== null && i !== void 0 ? i : d
  }, /* @__PURE__ */ w.createElement(KB, {
    chartData: u.data
  }), /* @__PURE__ */ w.createElement(_$, {
    layout: c,
    margin: u.margin
  }), /* @__PURE__ */ w.createElement(w$, {
    throttleDelay: u.throttleDelay,
    throttledEvents: u.throttledEvents
  }), /* @__PURE__ */ w.createElement(x$, {
    baseValue: void 0,
    accessibilityLayer: u.accessibilityLayer,
    barCategoryGap: u.barCategoryGap,
    maxBarSize: u.maxBarSize,
    stackOffset: u.stackOffset,
    barGap: u.barGap,
    barSize: u.barSize,
    syncId: u.syncId,
    syncMethod: u.syncMethod,
    className: u.className,
    reverseStackOrder: u.reverseStackOrder
  }), /* @__PURE__ */ w.createElement(V$, {
    cx: u.cx,
    cy: u.cy,
    startAngle: u.startAngle,
    endAngle: u.endAngle,
    innerRadius: u.innerRadius,
    outerRadius: u.outerRadius
  }), /* @__PURE__ */ w.createElement(Y$, Lg({}, f, {
    ref: r
  })));
});
function AE(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var i = Object.getOwnPropertySymbols(e);
    t && (i = i.filter(function(u) {
      return Object.getOwnPropertyDescriptor(e, u).enumerable;
    })), r.push.apply(r, i);
  }
  return r;
}
function TE(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2 ? AE(Object(r), !0).forEach(function(i) {
      nq(e, i, r[i]);
    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r)) : AE(Object(r)).forEach(function(i) {
      Object.defineProperty(e, i, Object.getOwnPropertyDescriptor(r, i));
    });
  }
  return e;
}
function nq(e, t, r) {
  return (t = rq(t)) in e ? Object.defineProperty(e, t, { value: r, enumerable: !0, configurable: !0, writable: !0 }) : e[t] = r, e;
}
function rq(e) {
  var t = aq(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function aq(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var i = r.call(e, t);
    if (typeof i != "object") return i;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
var iq = ["item"], lq = TE(TE({}, jN), {}, {
  layout: "centric",
  startAngle: 0,
  endAngle: 360
}), uq = /* @__PURE__ */ w.forwardRef((e, t) => {
  var r = Fa(e, lq);
  return /* @__PURE__ */ w.createElement(tq, {
    chartName: "PieChart",
    defaultTooltipEventType: "item",
    validateTooltipEventTypes: iq,
    tooltipPayloadSearcher: Yk,
    categoricalChartProps: r,
    ref: t
  });
});
const CE = (e) => typeof e == "boolean" ? `${e}` : e === 0 ? "0" : e, ME = Sn, z0 = (e, t) => (r) => {
  var i;
  if (t?.variants == null) return ME(e, r?.class, r?.className);
  const { variants: u, defaultVariants: c } = t, f = Object.keys(u).map((m) => {
    const g = r?.[m], p = c?.[m];
    if (g === null) return null;
    const y = CE(g) || CE(p);
    return u[m][y];
  }), d = r && Object.entries(r).reduce((m, g) => {
    let [p, y] = g;
    return y === void 0 || (m[p] = y), m;
  }, {}), v = t == null || (i = t.compoundVariants) === null || i === void 0 ? void 0 : i.reduce((m, g) => {
    let { class: p, className: y, ..._ } = g;
    return Object.entries(_).every((S) => {
      let [x, E] = S;
      return Array.isArray(E) ? E.includes({
        ...c,
        ...d
      }[x]) : {
        ...c,
        ...d
      }[x] === E;
    }) ? [
      ...m,
      p,
      y
    ] : m;
  }, []);
  return ME(e, f, v, r?.class, r?.className);
}, zN = 48, Sa = (e, t = 0) => {
  const r = new Int32Array(e.length);
  for (let i = 0; i < e.length; i++) r[i] = e.charCodeAt(i) - zN - t;
  return r;
}, R0 = (e) => {
  const t = new Int32Array(e.length + 1);
  for (let r = 0; r < e.length; r++) t[r + 1] = t[r] + e[r];
  return t;
}, Fi = (e) => {
  const t = new Int32Array(e.length);
  let r = 0;
  for (let i = 0; i < e.length; i++) {
    const u = e.charCodeAt(i) - zN;
    r += u >>> 1 ^ -(u & 1), t[i] = r;
  }
  return t;
}, oq = 384, cq = [], Zl = R0(Sa("E0500002005282000000002000150000020021820000011200000003022202000300004200120000200420001200021200301200010400162000010000220021010:2192001200220012000220012000200200200400010200040000000000400200108200110100000022010313000162002000020020012020080213000228200000000082000000000120002000120020020040101020300130001001010")), sq = R0(Sa(":11111111211111119311546544411119731869:671397415686432441111111111161114151214313433415:78311132233313187211117221449443411141111151152226611131111112212518142224214215421421542142424242516171151615616347111111111197911327451111111111111111111113134714133513411111311111111111111111111112444411111342312715245411117:3")), fq = "@containerabcdefghinlmoprstunderlineviawzccentlignnimatespectuto-colsrowsaglorightnessckdrop-sisbcontrastfiltergrayscalehue-rotateinvertopacityslurrightnessaturateepia-coniclinearpositionradialsizeockurrderttom-belrstxyespacing-xyaretoursorlnt-umnsendspantartainentrasteividerop-shadowurationcorationlay-xyasendillexontromlter-featuresstretchapr-xyayscaleidow-colsrowsue-rotatedentlinesetvert-beringsxyeshadoweiadingftnest-clamp-imageabein-lrstxyskx--b-coniclpositionrsizet-x-y-fromto-fromto-inearfromto-fromto-adialfromto-fromtofromtofromtofromtoblockhinlinew-screenesblockhinlinewbjectpacityrutlinederigin-offsetbelrstxyesrspective-originaceholderioghtng-offsettateundedw-xyz-belrstlreseslr-endspantartaturatecepiahizekewpace-taleroll-xyz-barmpbelrstxyesbelrstxyes-thumbrackadowrink-xyxyartrokeabextora-shadowpckingnsformitionlate-xyz-offsetill-changeoom", dq = (() => {
  const e = Zl.length - 1, t = new Int32Array(e);
  for (let u = e - 1; u >= 0; u--) {
    let c = 1, f = u + 1;
    for (let d = Zl[u]; d < Zl[u + 1]; d++)
      c += t[f], f += t[f];
    t[u] = c;
  }
  const r = new Int32Array(Zl[e]);
  let i = 0;
  for (let u = 0; u < e; u++) {
    let c = u + 1;
    for (let f = Zl[u]; f < Zl[u + 1]; f++)
      r[i++] = c, c += t[c];
  }
  return r;
})(), hq = Sa("02000000000000900<=0?000B000F00F00ŏI0J0LNPRTVX0000]_a00000000000000000000000rst0000000zŏ00000000000ŏ0000000ŏ00000000000000000000000000000000000000000000000000000000000000Ë000000000000000000000Þ000000000000000000ð0000000ø0ùúûüýþÿĀāĂăĄąĆ000000000000000000000000000000000000000000ħ0ĨĪ00000000000000000000ļĽ00000Ŭ000000", 1), vq = R0(Sa("123333359346463635126536711576")), mq = Sa("93203242332583253248325D>E?F@03263243255B:032523853:0325B:8GA032542H<C=12727B:0328432553;D>E?3257D>032585:0325B:;0328B:032"), pq = Sa("012113445661666666789111:5;;;;;;;;444;;;:62999<1161=62>>?61:21@ABCD4446996:64E:::;:?::64:F114GHHIHHHHIHH1HH1HH1HHHHHH::EEJ4444::EE4444441691;644444114244444:;K6666555555555555555999666664444444444444444444444226?6:66644L9M?D:111::::6DE199"), gq = Fi("020200202020020020020020020020200200200200200200200002020202001003040106000200200200200200200200200200200200200200200200200200200200200200200200200200200200020020020020020020002020200202002002002002002002002002002020002002020020200220200200200200200200200200200200020020020000200020002000200200200020020020002000200200200020020202002020202000200200020022000200200020020002002000200220002002000200W0Z00020020002002020002002000200g0j0002002000200200020020002002000200200020020002000200002000002002002002002000200020000200002002002002002002002020020020200200200200200200200200202020020020020020020020020002002002020020020020020020020020020020020020020020020020020020020020020020020020020020020020020020020020020020020020020020020020020020020020020020020020020020020020020020020020020002002002002002002000200200200200200200200200200020202020002000200020002002002002000020200200"), yq = (() => {
  const e = (/* @__PURE__ */ new Int32Array(319)).fill(-1), t = Fi("02422242:222222242224222242442222222422222244442242226224222426222422442462222422622222222626222462242622422622422424242422222222422222222242422222222222222222622442224222222222222224424442262222222222222222222226224222424242422224422422422222"), r = Fi("02222222222222222222202222222222222222222222221422222222222222222222222222222222222Y\\222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222221422222222222222222222222222222222222222Ŀł222222222222222222");
  for (let i = 0; i < t.length; i++) e[t[i]] = r[i];
  return e;
})(), bq = "container |break-after- all auto avoid avoid-page column left page right|break-before- all auto avoid avoid-page column left page right|break-inside-a uto void void-column void-page|box-decoration- clone slice|box- border content| contents flow-root hidden table table-caption table-cell table-column table-column-group table-footer-group table-header-group table-row table-row-group| not-sr-only sr-only|float- end left none right start|clear- both end left none right start|isolat e ion-auto|overflow- auto clip hidden scroll visible|overflow-x- auto clip hidden scroll visible|overflow-y- auto clip hidden scroll visible|overscroll- auto contain none|overscroll-x- auto contain none|overscroll-y- auto contain none| absolute fixed relative static sticky| collapse invisible visible|justify- around baseline between center center-safe end end-safe evenly normal start stretch|justify-items- center center-safe end end-safe normal start stretch|justify-self- auto center center-safe end end-safe start stretch|items- baseline baseline-last center center-safe end end-safe start stretch|self- auto baseline baseline-last center center-safe end end-safe start stretch|place-content- around baseline between center center-safe end end-safe evenly start stretch|place-items- baseline center center-safe end end-safe start stretch|place-self- auto center center-safe end end-safe start stretch| antialiased subpixel-antialiased| italic not-italic|normal-nums |ordinal |slashed-zero | lining-nums oldstyle-nums| proportional-nums tabular-nums| diagonal-fractions stacked-fractions| no-underline overline| capitalize lowercase normal-case uppercase|truncate |whitespace- break-spaces normal nowrap pre pre-line pre-wrap|break- all keep normal words|wrap- anywhere break-word normal|hyphens- auto manual none|mix-blend- color color-burn color-dodge darken difference exclusion hard-light hue lighten luminosity multiply normal overlay plus-darker plus-lighter saturation screen soft-light|table- auto fixed|caption- bottom top|backface- hidden visible|appearance- auto none|scheme- dark light light-dark normal only-dark only-light|field-sizing- content fixed|pointer-events- auto none|resize  -none -x -y|snap- align-none center end start|snap- always normal|snap- both none x y|snap- mandatory proximity|touch- auto manipulation none|touch-pan- left right x|touch-pan- down up y|touch-pinch-zoom |select- all auto none text|forced-color-adjust- auto none| normal size| baseline bottom middle sub super text-bottom text-top top| bounce none ping pulse spin| auto square video| auto fr max min px|none | auto full px| fixed local scroll|clip- border content padding text|origin- border content padding| bottom bottom-left bottom-right center left left-bottom left-top right right-bottom right-top top top-left top-right| no-repeat repeat repeat-round repeat-space repeat-x repeat-y| auto contain cover|blend- color color-burn color-dodge darken difference exclusion hard-light hue lighten luminosity multiply normal overlay saturation screen soft-light|to- b bl br l r t tl tr| auto dvh fit full lh lvh max min px screen svh| dashed dotted double hidden none solid| collapse separate|px |auto |full | content none strict| inline-size size|layout |paint |style | around baseline between center center-safe end end-safe evenly normal start stretch| alias all-scroll auto cell col-resize context-menu copy crosshair default e-resize ew-resize grab grabbing help move n-resize ne-resize nesw-resize no-drop none not-allowed ns-resize nw-resize nwse-resize pointer progress row-resize s-resize se-resize sw-resize text vertical-text w-resize wait zoom-in zoom-out| dashed dotted double solid wavy| auto from-font|reverse |initial | in in-out initial linear out| col col-reverse row row-reverse| nowrap wrap wrap-reverse| auto initial none| black bold extrabold extralight light medium normal semibold thin| condensed expanded extra-condensed extra-expanded normal semi-condensed semi-expanded ultra-condensed ultra-expanded|flow- col col-dense dense row row-dense| none subgrid| auto dvh dvw fit full lh lvh lvw max min px screen svh svw| block flex grid table| auto dvw fit full lvw max min px screen svw| loose none normal px relaxed snug tight|through |item | inside outside| decimal disc none| auto px| clip-border clip-content clip-fill clip-padding clip-stroke clip-view no-clip| add exclude intersect subtract| alpha luminance match|origin- border content fill padding stroke view|type- alpha luminance| circle ellipse| closest-corner closest-side farthest-corner farthest-side|at- bottom bottom-left bottom-right center left left-bottom left-top right right-bottom right-top top top-left top-right| dvh fit full lh lvh max min none px screen svh| auto dvh dvw fit full lh lvh lvw max min none px screen svh svw| dvw fit full lvw max min none px screen svw| auto dvh dvw fit full lvh lvw max min none prose px svh svw| auto dvh dvw fit full lvh lvw max min none px screen svh svw| contain cover fill none scale-down| first last none| distant dramatic midrange near none normal|inset | full none|3d | auto smooth|gutter- auto both stable| auto none thin| inner none| auto dvh dvw fit full lvh lvw max min px svh svw|base | center end justify left right start| clip ellipsis| balance nowrap pretty wrap| normal tight tighter wide wider widest| cpu gpu none| 3d flat| all colors none opacity shadow transform| discrete normal| full px| auto dvh dvw fit full lvh lvw max min px screen svh svw| auto contents scroll transform".split("|").map((e) => {
  const t = e.split(" "), r = t.shift();
  for (let i = 0; i < t.length; i++) t[i] = r + t[i];
  return t;
}), NE = Fi("0000000000000000000000000000000000000000000000000000000000000262242:6@200000006:240B428:4422400002046044222426220026642642462026224222824220022400000000\\00N222422242222222224062242222222422226264222422222222222222442804222422222222222222222222220<4<0204260002444020204224422"), _q = Fi("ɠ222222222222222222222222222222222222222222222222222222222222˕4222226>6ʰ22ʷʺʷʺʷ42ʴ2ʓ22>621422ɶ222ɹɼɷɺɷɺ22ɱ42222ɨ2ɧ26622ɘɓ244ƸƵ222]d24242ǖǓƚÄȫ2263ȨȥȨ2222222ǣ222222222222222222ǂƽ2ƾƵ2222222422222ƜƑ22222222222222222222144Ŧţ22Ţş222222222222222222222ĸ2ı68ĦģĦɡŰ4Ġ«®ĝ822ĔđĔ2ē2222622"), xq = Fi("02222222222222222222222222222222222222222222222222222222222222222202021422222222CF2200GJ021042222WZ222IL0ad2c10h2222U00X202[^2w0000120zy|}22:22z22222222222G000qOVI00000{2<40000@00000G¦§000ª00000000000000021K¬«00®000000000000000000000222HGH_1¸222½2¾2222ÇÊ000­°2±"), RN = /* @__PURE__ */ new Int32Array(987), PN = /* @__PURE__ */ new Int32Array(987), UN = /* @__PURE__ */ new Int32Array(987);
let kg = "";
const Hg = /* @__PURE__ */ new Int32Array(1022);
{
  const e = /* @__PURE__ */ new Map();
  let t = 0, r = 0;
  for (let i = 0; i < NE.length; i++) for (const u of bq[xq[i]]) {
    let c = e.get(u);
    c === void 0 && (c = t++, e.set(u, c), Hg[c * 2] = kg.length, Hg[c * 2 + 1] = u.length, kg += u), RN[r] = NE[i], PN[r] = _q[i], UN[r] = c, r++;
  }
}
const Sq = Fi("0b2N:222@R>F@286¦2@H2D266226FB22B2>BD\\6N22222Z222D222p"), wq = R0(Sa("1::24444432:442:44:44>222222:44:4421322511111311111114")), Oq = Fi("24A;33N=C@H4A;33N=C@<27;83:;8393NQ:3NQʰ222ˉºŴŽ2R2=18cƴÅŇ=cĞÛC1ƈǝȈ:ħ25=11D3A@4=<1;1DEr25;11B3?<6;:371BCn9@7=<8192>2E121@9@EHE@9>2T25511<398454131<=V25511<398454131<=ƧNž2Đå242L222290000f22500ɛ000ǘ222"), Eq = Sa("ĳ"), Aq = Sa(""), Tq = Sa("1"), Cq = "* ** after backdrop before details-content file first-letter first-line marker placeholder selection";
var Mq = {
  GROUP_COUNT: oq,
  customValidatorNames: cq,
  edgeStart: Zl,
  labelStart: sq,
  labelText: fq,
  edgeTarget: dq,
  nodeGroup: hq,
  nodeVlist: yq,
  vlistPat: vq,
  vlistOps: mq,
  vlistRef: pq,
  vlistGroup: gq,
  litAnchor: RN,
  litGroup: PN,
  litPool: UN,
  poolOffsets: Hg,
  poolText: kg,
  adjGid: Sq,
  adjStart: wq,
  adjTgt: Oq,
  patGid: Eq,
  patTgt: Aq,
  postfixLookupGroups: Tq,
  orderSensitiveModifiers: Cq
};
const Nq = "line" in /* @__PURE__ */ new Error(), ha = -1, Yl = -1, Vp = (e, t, r) => {
  let i = 2166136261;
  for (let u = t; u < r; u++) i = Math.imul(i ^ e.charCodeAt(u), 16777619);
  return i;
}, Fd = (e, t, r) => {
  const i = r - t;
  let u = Math.imul(i, 2654435761) ^ e.charCodeAt(t);
  if (i > 3) {
    const c = i >> 2, f = i >> 1;
    u = Math.imul(u ^ e.charCodeAt(t + 1) << 8 ^ e.charCodeAt(t + 2) << 16 ^ e.charCodeAt(t + c), 2246822507), u = Math.imul(u ^ e.charCodeAt(t + f) << 8 ^ e.charCodeAt(t + f + c) << 16 ^ e.charCodeAt(r - 3), 3266489909), u ^= e.charCodeAt(r - 2) << 8 ^ e.charCodeAt(r - 1) << 16;
    for (let d = t + 3, v = r - 4; d < t + 8 && d < v; d++, v--) u = Math.imul(u ^ e.charCodeAt(d) ^ e.charCodeAt(v) << 8, 16777619);
  }
  return u ^ u >>> 15 | 0;
}, Dq = (e, t, r = {}) => {
  const { GROUP_COUNT: i, edgeStart: u, labelStart: c, labelText: f, edgeTarget: d, nodeGroup: v, nodeVlist: m, vlistPat: g, vlistOps: p, vlistRef: y, vlistGroup: _, litAnchor: S, litGroup: x, litPool: E, poolOffsets: A, poolText: C, adjGid: N, adjStart: R, adjTgt: D, patGid: M, patTgt: P, postfixLookupGroups: $, customValidatorNames: X, orderSensitiveModifiers: F } = e, J = new Int32Array(i).fill(-1);
  for (let Y = 0; Y < N.length; Y++) J[N[Y]] = Y;
  let G = 0;
  for (let Y = 0; Y + 1 < R.length; Y++) {
    const ee = R[Y + 1] - R[Y];
    ee > G && (G = ee);
  }
  let se = 32;
  for (; se < 2 * (1 + G + M.length); ) se <<= 1;
  const fe = new Int32Array(y.length + 1);
  for (let Y = 0; Y < y.length; Y++) fe[Y + 1] = fe[Y] + g[y[Y] + 1] - g[y[Y]];
  const ve = new Uint8Array(i);
  for (let Y = 0; Y < $.length; Y++) ve[$[Y]] = 1;
  const W = u.length - 1, ie = new Uint8Array(W);
  let ce = 0, _e = !0;
  for (let Y = 0; Y < S.length; Y++) {
    ie[S[Y]] = 1;
    const ee = A[E[Y] * 2 + 1];
    ee > ce && (ce = ee);
    const ne = C.charCodeAt(A[E[Y] * 2]);
    (ne === 91 || ne === 40) && (_e = !1);
  }
  let ue = 1;
  for (; ue < S.length * 2; ) ue <<= 1;
  const De = new Int32Array(ue).fill(-1);
  for (let Y = 0; Y < S.length; Y++) {
    const ee = A[E[Y] * 2];
    let ne = (Vp(C, ee, ee + A[E[Y] * 2 + 1]) ^ Math.imul(S[Y], 2654435761) | 0) & ue - 1;
    for (; De[ne] !== -1; ) ne = ne + 1 & ue - 1;
    De[ne] = Y;
  }
  const it = (Y, ee, ne, ye) => {
    let Ae = (Vp(ee, ne, ye) ^ Math.imul(Y, 2654435761) | 0) & ue - 1;
    const Oe = ye - ne;
    for (; ; ) {
      const Ne = De[Ae];
      if (Ne === -1) return -1;
      if (S[Ne] === Y && A[E[Ne] * 2 + 1] === Oe) {
        const tt = A[E[Ne] * 2];
        let Xe = !0;
        for (let Se = 0; Se < Oe; Se++) if (C.charCodeAt(tt + Se) !== ee.charCodeAt(ne + Se)) {
          Xe = !1;
          break;
        }
        if (Xe) return x[Ne];
      }
      Ae = Ae + 1 & ue - 1;
    }
  }, ht = r.cacheSize ?? 8192, z = r.prefix ?? e.prefix ?? "", te = z === "" ? "" : z + ":", pe = te.length, ge = (X ?? []).map((Y) => {
    throw new Error("cn: missing validator " + Y);
  }), je = /\d+(%|px|r?em|[sdl]?v([hwib]|min|max)|pt|pc|in|cm|mm|cap|ch|ex|r?lh|cq(w|h|i|b|min|max))|\b(calc|min|max|clamp)\(.+\)|^0$/, ae = /^(rgba?|hsla?|hwb|(ok)?(lab|lch)|color-mix)\(.+\)$/, re = /^(inset_)?-?((\d+)?\.?(\d+)[a-z]+|0)_-?((\d+)?\.?(\d+)[a-z]+|0)/, le = /^(url|image|image-set|cross-fade|element|(repeating-)?(linear|radial|conic)-gradient)\(.+\)$/;
  let K = 0, Qe = -1, Be = -1, lt = -1, Ke = -1;
  const et = (Y) => Y >= 97 && Y <= 122 || Y >= 65 && Y <= 90 || Y >= 48 && Y <= 57 || Y === 95, qe = (Y) => /\s/.test(String.fromCharCode(Y)), fr = (Y, ee, ne) => {
    if (K = 0, Qe = -1, ne - ee < 3) return;
    const ye = Y.charCodeAt(ee), Ae = Y.charCodeAt(ne - 1);
    if (ye === 91 && Ae === 93) K = 1;
    else if (ye === 40 && Ae === 41) K = 2;
    else return;
    lt = ee + 1, Ke = ne - 1;
    let Oe = ee + 1;
    if (et(Y.charCodeAt(Oe))) {
      for (Oe++; Oe < ne - 1; ) {
        const Ne = Y.charCodeAt(Oe);
        if (!et(Ne) && Ne !== 45) break;
        Oe++;
      }
      Oe < ne - 2 && Y.charCodeAt(Oe) === 58 && (Qe = ee + 1, Be = Oe, lt = Oe + 1);
    }
  }, Qr = (Y, ee, ne, ye) => {
    if (ne - ee !== ye.length) return !1;
    for (let Ae = 0; Ae < ye.length; Ae++) if (Y.charCodeAt(ee + Ae) !== ye.charCodeAt(Ae)) return !1;
    return !0;
  }, Fr = /^\d+(?:\.\d+)?\/\d+(?:\.\d+)?$/, gu = /^(\d+(\.\d+)?)?(xs|sm|md|lg|xl)$/, ti = (Y) => !!Y && !Number.isNaN(Number(Y)), ni = (Y, ee, ne) => {
    if (ne - ee < 11 || !Qr(Y, ee, ee + 10, "@container")) return !1;
    if (Y.charCodeAt(ee + 10) === 47) return ne - ee >= 12;
    const ye = Y.charCodeAt(ee + 11);
    return ye === 115 && ne - ee >= 17 && Qr(Y, ee + 10, ee + 16, "-size/") || ye === 110 && ne - ee >= 19 && Qr(Y, ee + 10, ee + 18, "-normal/");
  }, tc = [
    1,
    1,
    1,
    1,
    1,
    1,
    1,
    1,
    2,
    2,
    2,
    2,
    2,
    2,
    2
  ], yu = "length|number|number weight|family-name|position percentage|length size bg-size|image url|shadow|length|family-name|position percentage|length size bg-size|image url|shadow|number weight".split("|").map((Y) => Y.split(" ")), nc = [
    2,
    3,
    1,
    0,
    0,
    0,
    4,
    5,
    0,
    0,
    0,
    0,
    0,
    1,
    1
  ], tf = (Y, ee, ne, ye) => {
    if (Y >= 10) {
      if (Y >= 25) return ge[Y - 25](ee.slice(ne, ye));
      const Ae = Y - 10;
      if (K !== tc[Ae]) return !1;
      if (Qe >= 0) {
        for (const Oe of yu[Ae]) if (Qr(ee, Qe, Be, Oe)) return !0;
        return !1;
      }
      switch (nc[Ae]) {
        case 0:
          return !1;
        case 1:
          return !0;
        case 2: {
          const Oe = ee.slice(lt, Ke);
          return je.test(Oe) && !ae.test(Oe);
        }
        case 3:
          return ti(ee.slice(lt, Ke));
        case 4:
          return le.test(ee.slice(lt, Ke));
        default:
          return re.test(ee.slice(lt, Ke));
      }
    }
    switch (Y) {
      case 0:
        return !0;
      case 1:
        return K === 0;
      case 2:
        return K === 1;
      case 3:
        return K === 2;
      case 4:
        return Fr.test(ee.slice(ne, ye));
      case 5:
        return ti(ee.slice(ne, ye));
      case 6: {
        const Ae = ee.slice(ne, ye);
        return !!Ae && Number.isInteger(Number(Ae));
      }
      case 7:
        return ye > ne && ee.charCodeAt(ye - 1) === 37 && ti(ee.slice(ne, ye - 1));
      case 8:
        return gu.test(ee.slice(ne, ye));
      default:
        return ni(ee, ne, ye);
    }
  }, Jr = new Set(typeof F == "string" ? F.split(" ") : F), bu = (Y, ee, ne, ye, Ae, Oe) => {
    const Ne = Vp(ee, ne, ye) ^ (Ae ? 2654435769 : 0) | 0;
    let tt = Y.get(Ne);
    if (tt !== void 0) e: for (let Te = 0; Te < tt.length; Te++) {
      const $e = tt[Te];
      if (!($e.imp !== Ae || $e.k.length !== ye - ne)) {
        for (let xe = 0; xe < $e.k.length; xe++) if ($e.k.charCodeAt(xe) !== ee.charCodeAt(ne + xe)) continue e;
        return $e.id;
      }
    }
    else Y.set(Ne, tt = []);
    const Xe = ee.slice(ne, ye), Se = Oe(Xe);
    return tt.push({
      k: Xe,
      imp: Ae,
      id: Se
    }), Se;
  };
  let sl = /* @__PURE__ */ new Map(), rc = /* @__PURE__ */ new Map(), fl = 2;
  const _u = 4096, ac = (Y, ee) => {
    const ne = [];
    let ye = 0, Ae = 0, Oe = 0;
    for (let Se = 0; Se < Y.length; Se++) {
      const Te = Y.charCodeAt(Se);
      ye === 0 && Ae === 0 && Te === 58 ? (ne.push(Y.slice(Oe, Se)), Oe = Se + 1) : Te === 91 ? ye++ : Te === 93 ? ye-- : Te === 40 ? Ae++ : Te === 41 && Ae--;
    }
    ne.push(Y.slice(Oe));
    let Ne = ne[0];
    if (ne.length > 1) {
      const Se = [];
      let Te = [];
      for (const $e of ne) $e.charCodeAt(0) === 91 || Jr.has($e) ? (Te.length && (Se.push(...Te.sort()), Te = []), Se.push($e)) : Te.push($e);
      Te.length && Se.push(...Te.sort()), Ne = Se.join(":");
    }
    const tt = ee ? Ne + " !" : Ne;
    let Xe = rc.get(tt);
    return Xe === void 0 && rc.set(tt, Xe = fl++), Xe;
  };
  let xu = /* @__PURE__ */ new Map(), Su = i;
  const B0 = i + 4096, On = () => Su++, nf = 2097152, ri = 8192, wu = new Int32Array(ri), Rn = new Array(ri).fill(null), rf = new Int32Array(ri), ic = new Int32Array(ri), af = new Uint8Array(ri);
  let lf = 0;
  const ai = (Y, ee, ne, ye, Ae, Oe, Ne, tt) => {
    let Xe = Y;
    if (Rn[Y] !== null)
      if (Rn[Y | 1] === null) Xe = Y | 1;
      else if ((lf++ & 3) === 0) Xe = Y | lf >> 2 & 1;
      else return;
    Rn[Xe] = ee.slice(ne, ye), wu[Xe] = Ae, rf[Xe] = Oe, ic[Xe] = Ne, af[Xe] = tt;
  }, yn = () => Rn.fill(null);
  let Rt = 256, Xt = [
    new Int32Array(Rt),
    new Int32Array(Rt),
    new Int32Array(Rt),
    new Int32Array(Rt)
  ], [ii, li, ui, wa] = Xt, Wr = new Uint8Array(Rt), jr = new Uint8Array(Rt);
  const Oa = () => {
    Rt *= 2, Xt = Xt.map((ee) => {
      const ne = new Int32Array(Rt);
      return ne.set(ee), ne;
    }), [ii, li, ui, wa] = Xt;
    const Y = new Uint8Array(Rt);
    Y.set(Wr), Wr = Y, jr = new Uint8Array(Rt);
  };
  let zr = 64, Rr = new Int32Array(zr), oi = new Int32Array(zr);
  const lc = new Int32Array(i);
  let Pr = 2048, Ou = 21, Ea = new Float64Array(Pr), Eu = new Int32Array(Pr), Ur = 0;
  const Au = (Y, ee) => {
    if (Y === 0 && ee < i)
      return lc[ee] === Ur ? 1 : (lc[ee] = Ur, 0);
    const ne = Y * 2097152 + ee + 1;
    let ye = Math.imul(ne, 2654435761) >>> Ou;
    for (; Eu[ye] === Ur; ) {
      if (Ea[ye] === ne) return 1;
      ye = ye + 1 & Pr - 1;
    }
    return Ea[ye] = ne, Eu[ye] = Ur, 0;
  }, dl = (Y, ee, ne, ye, Ae) => {
    if (ne - ee >= 2 && Y.charCodeAt(ee) === 91 && Y.charCodeAt(ne - 1) === 93) {
      let Oe = -1;
      for (let Ne = ee + 1; Ne < ne - 1; Ne++) if (Y.charCodeAt(Ne) === 58) {
        Oe = Ne;
        break;
      }
      return Oe === -1 || Oe === ee + 1 ? ha : bu(xu, Y, ee + 1, Oe, 0, On);
    }
    if (ye >= 0 && v[ye] >= 0) return v[ye];
    for (let Oe = Ae - 1; Oe >= 0; Oe--) {
      const Ne = oi[Oe];
      if (Ne > ne) continue;
      const tt = Rr[Oe], Xe = ne - Ne;
      if (ie[tt] === 1 && Xe > 0 && Xe <= ce) {
        const St = Y.charCodeAt(Ne);
        if (_e === !1 || St !== 91 && St !== 40) {
          const Gn = it(tt, Y, Ne, ne);
          if (Gn >= 0) return Gn;
        }
      }
      const Se = m[tt];
      if (Se < 0) continue;
      const Te = y[Se], $e = g[Te], xe = g[Te + 1];
      if ($e === xe) continue;
      fr(Y, Ne, ne);
      const $t = fe[Se] - $e;
      for (let St = $e; St < xe; St++) if (tf(p[St], Y, Ne, ne)) return _[$t + St];
    }
    return ha;
  }, ci = (Y) => {
    const ee = Y.length;
    let ne = 0, ye = 0, Ae = !1;
    (fl > _u || sl.size > _u) && (sl = /* @__PURE__ */ new Map(), rc = /* @__PURE__ */ new Map(), fl = 2, yn()), Su > B0 && (xu = /* @__PURE__ */ new Map(), Su = i, yn());
    let Oe = 0;
    for (; Oe < ee; ) {
      let Se = Y.charCodeAt(Oe);
      if (Se === 32 || Se >= 9 && Se <= 13 || Se >= 160 && qe(Se)) {
        Se !== 32 && (Ae = !0), Oe++;
        continue;
      }
      const Te = Oe;
      let $e = 0;
      for (; Oe < ee; ) {
        if (Se = Y.charCodeAt(Oe), Se <= 32) {
          if (Se === 32) break;
          if (Se >= 9 && Se <= 13) {
            Ae = !0;
            break;
          }
        } else if (Se >= 160 && qe(Se)) {
          Ae = !0;
          break;
        }
        $e = Math.imul($e ^ Se, 16777619), Oe++;
      }
      const xe = Oe, $t = xe - Te;
      ne === Rt && Oa();
      const St = ne++;
      ii[St] = Te, li[St] = xe, ye += $t, $e ^= Math.imul($t, 2654435761);
      const Gn = $e ^ $e >>> 15 | 0, Pt = Gn & 8190;
      {
        let ke = -1;
        if (wu[Pt] === Gn && Rn[Pt] !== null && Rn[Pt].length === $t ? ke = Pt : wu[Pt | 1] === Gn && Rn[Pt | 1] !== null && Rn[Pt | 1].length === $t && (ke = Pt | 1), ke >= 0) {
          const Zt = Rn[ke];
          let vr = !0;
          for (let Kn = 0; Kn < $t; Kn++) if (Zt.charCodeAt(Kn) !== Y.charCodeAt(Te + Kn)) {
            vr = !1;
            break;
          }
          if (vr) {
            ui[St] = rf[ke], wa[St] = ic[ke], Wr[St] = af[ke];
            continue;
          }
        }
      }
      let Ut = Te;
      if (pe !== 0) {
        if (xe - Te <= pe || !Y.startsWith(te, Te)) {
          ui[St] = ha, ai(Pt, Y, Te, xe, Gn, ha, 0, 0);
          continue;
        }
        Ut = Te + pe;
      }
      let Du = 0, oc = 0, Aa = -1, ju = -1;
      for (let ke = Ut; ke < xe; ke++) {
        const Zt = Y.charCodeAt(ke);
        if (Du === 0 && oc === 0) {
          if (Zt === 58) {
            Aa = ke;
            continue;
          }
          if (Zt === 47) {
            ju = ke;
            continue;
          }
        }
        Zt === 91 ? Du++ : Zt === 93 ? Du-- : Zt === 40 ? oc++ : Zt === 41 && oc--;
      }
      const uf = Aa >= Ut ? Aa + 1 : Ut;
      let vt = uf, bn = xe, fi = !1, zu = 0;
      bn > vt && Y.charCodeAt(bn - 1) === 33 ? (fi = !0, bn--) : bn > vt && Y.charCodeAt(vt) === 33 && (fi = !0, vt++, zu = 1);
      let Pn = -1;
      ju > uf && (Pn = ju + zu, Pn >= bn && (Pn = -1));
      let Ru = vt;
      bn - vt > 1 && Y.charCodeAt(vt) === 45 && (Ru = vt + 1);
      let Yn = 0, En = 0, di = 0, cc = -1, Vn = 0;
      (m[0] >= 0 || ie[0] === 1) && (Rr[0] = 0, oi[0] = Ru, Vn = 1);
      let pl = Yl, sc = 0;
      for (let ke = Ru; ke < bn; ke++)
        if (ke === Pn && (pl = En < di ? Yl : Yn, sc = Vn), Yn !== Yl) {
          const Zt = Y.charCodeAt(ke);
          let vr = -1;
          if (En < di)
            f.charCodeAt(En) === Zt ? (En++, En === di && (vr = Yn = cc)) : Yn = Yl;
          else {
            const Kn = u[Yn], bl = u[Yn + 1];
            let Ta = Yl;
            for (let un = Kn; un < bl; un++) {
              const _l = c[un];
              if (f.charCodeAt(_l) === Zt) {
                c[un + 1] - _l === 1 ? vr = Ta = d[un] : (En = _l + 1, di = c[un + 1], cc = d[un], Ta = Yn);
                break;
              }
            }
            Yn = Ta;
          }
          if (vr >= 0 && (m[vr] >= 0 || ie[vr] === 1) && ke + 1 < bn && Y.charCodeAt(ke + 1) === 45) {
            if (Vn === zr) {
              zr *= 2;
              const Kn = new Int32Array(zr);
              Kn.set(Rr), Rr = Kn;
              const bl = new Int32Array(zr);
              bl.set(oi), oi = bl;
            }
            Rr[Vn] = vr, oi[Vn] = ke + 2, Vn++;
          }
        }
      Pn === bn && (pl = En < di ? Yl : Yn, sc = Vn);
      const fc = En < di ? Yl : Yn;
      let ln, An = !1;
      if (Pn >= 0)
        if (An = !0, ln = dl(Y, vt, Pn, pl, sc), ln !== ha && ln < i && ve[ln]) {
          const ke = dl(Y, vt, bn, fc, Vn);
          ke !== ha && ke !== ln && (ln = ke, An = !1);
        } else ln === ha && (ln = dl(Y, vt, bn, fc, Vn), An = !1);
      else ln = dl(Y, vt, bn, fc, Vn);
      let gl = 0, yl = 0;
      ln === ha ? ui[St] = ha : (yl = An ? 1 : 0, gl = Ut >= Aa ? fi ? 1 : 0 : bu(sl, Y, Ut, Aa, fi ? 1 : 0, (ke) => ac(ke, fi)), ui[St] = ln, Wr[St] = yl, wa[St] = gl), ai(Pt, Y, Te, xe, Gn, ln, gl, yl);
    }
    if (ne === 0) return "";
    if (ne === 1) return ii[0] === 0 && li[0] === ee ? Y : Y.slice(ii[0], li[0]);
    if (ne * se > Pr) {
      for (; ne * se > Pr; )
        Pr <<= 1, Ou--;
      Ea = new Float64Array(Pr), Eu = new Int32Array(Pr);
    }
    if (fl >= nf || Su >= nf) throw new Error("cn: too many distinct classes in one merge");
    Ur = Ur + 1 | 0, Ur === 0 && (lc.fill(0), Eu.fill(0), Ur = 1);
    let Ne = !1;
    for (let Se = ne - 1; Se >= 0; Se--) {
      const Te = ui[Se];
      if (Te === ha) {
        jr[Se] = 1;
        continue;
      }
      const $e = wa[Se];
      if (Au($e, Te) === 1) {
        jr[Se] = 0, Ne = !0;
        continue;
      }
      if (jr[Se] = 1, Te < i) {
        const xe = J[Te];
        if (xe >= 0) for (let $t = R[xe]; $t < R[xe + 1]; $t++) Au($e, D[$t]);
        if (Wr[Se] & 1)
          for (let $t = 0; $t < M.length; $t++) M[$t] === Te && Au($e, P[$t]);
      }
    }
    if (!Ne && !Ae && ee === ye + ne - 1) return Y;
    let tt = "", Xe = 0;
    for (; Xe < ne; ) {
      if (!jr[Xe]) {
        Xe++;
        continue;
      }
      const Se = ii[Xe];
      let Te = li[Xe], $e = Xe + 1;
      for (; $e < ne && jr[$e] && ii[$e] === Te + 1 && Y.charCodeAt(Te) === 32; )
        Te = li[$e], $e++;
      tt.length > 0 && (tt += " "), tt += Y.slice(Se, Te), Xe = $e;
    }
    return tt;
  }, dr = 16384, hr = new Int32Array(dr * 2);
  let hl = 0, Dt = 1, xt = /* @__PURE__ */ Object.create(null), an = /* @__PURE__ */ Object.create(null), qn = /* @__PURE__ */ new Map(), uc = /* @__PURE__ */ new Map(), Tu = 0, Cu = 0;
  const si = () => {
    hl ^= dr, Dt = Dt + 1 | 0, Cu = 0;
  }, vl = (Y) => {
    let ee = xt[Y];
    if (ee !== void 0) return ee;
    const ne = Fd(Y, 0, Y.length), ye = (ne & 16383) + hl, Ae = hr[ye] === (ne ^ Dt) || hr[ye ^ dr] === (ne ^ Dt - 1);
    return Ae && (ee = an[Y], ee !== void 0) ? (xt[Y] = ee, ee) : (ee = ci(Y), Ae ? (xt[Y] = ee, ++Tu > ht && (Tu = 0, an = xt, xt = /* @__PURE__ */ Object.create(null), si())) : (hr[ye] = ne ^ Dt, ++Cu > dr && si()), ee);
  }, Mu = (Y) => {
    let ee = qn.get(Y);
    if (ee !== void 0) return ee;
    const ne = Fd(Y, 0, Y.length), ye = (ne & 16383) + hl, Ae = hr[ye] === (ne ^ Dt) || hr[ye ^ dr] === (ne ^ Dt - 1);
    return Ae && (ee = uc.get(Y), ee !== void 0) ? (qn.set(Y, ee), ee) : (ee = ci(Y), Ae ? (qn.set(Y, ee), ++Tu > ht && (Tu = 0, uc = qn, qn = /* @__PURE__ */ new Map(), si())) : (hr[ye] = ne ^ Dt, ++Cu > dr && si()), ee);
  }, Nu = (Y) => {
    const ee = Fd(Y, 0, Y.length), ne = (ee & 16383) + hl;
    return hr[ne] === (ee ^ Dt) || hr[ne ^ dr] === (ee ^ Dt - 1) ? !0 : (hr[ne] = ee ^ Dt, ++Cu > dr && si(), !1);
  }, Ir = ht === 0 ? ci : Nq ? (Y) => {
    const ee = qn.get(Y);
    return ee !== void 0 ? ee : Mu(Y);
  } : vl;
  return {
    merge: function() {
      return arguments.length === 1 && typeof arguments[0] == "string" ? Ir(arguments[0]) : Ir(zq.apply(null, arguments));
    },
    mergeString: Ir,
    seenBefore: ht === 0 ? () => !1 : Nu,
    mergeUncached: ci
  };
}, Yh = (e, t) => {
  if (!e) return "";
  if (typeof e == "string") return e;
  let r = "";
  if (typeof e.length == "number" && (!t || Array.isArray(e))) {
    const i = e;
    for (let u = 0; u < i.length; u++) {
      const c = i[u];
      if (!c) continue;
      const f = typeof c == "string" ? c : Yh(c, t);
      f && (r && (r += " "), r += f);
    }
    return r;
  }
  if (t) {
    if (typeof e == "number") return "" + e;
    if (typeof e == "object")
      for (const i in e) e[i] && (r && (r += " "), r += i);
  }
  return r;
}, jq = (e, t) => {
  let r = "";
  for (let i = 0; i < e.length; i++) {
    const u = e[i];
    if (!u) continue;
    const c = typeof u == "string" ? u : Yh(u, t);
    c && (r && (r += " "), r += c);
  }
  return r;
}, zq = function() {
  return jq(arguments, !1);
}, Rq = 256, DE = 16, Pq = 1024, Kp = 4096, Uq = (e, t) => {
  const r = t === void 0 ? () => !0 : t.seenBefore, i = t === void 0 ? e : t.mergeUncached;
  let u = /* @__PURE__ */ new Map(), c = /* @__PURE__ */ new Map(), f = 0, d = null, v = null, m = [], g = [], p = 0;
  const y = (A, C, N) => {
    v === null && (v = new Array(Kp).fill(""), m = new Array(Kp).fill(""), g = new Array(Kp).fill(""));
    const R = Fd(A, 0, A.length) & 4094;
    if (v[R] === A && m[R] === C) return g[R];
    if (v[R | 1] === A && m[R | 1] === C) return g[R | 1];
    const D = e(N ? C + " " + A : A), M = v[R] === "" ? R : R | (v[R | 1] === "" ? 1 : p++ & 1);
    return v[M] = A, m[M] = C, g[M] = D, D;
  }, _ = (A, C, N, R) => {
    let D = 0;
    if (C) {
      if (C !== A.a0) return !1;
      D = 1;
    }
    if (N) {
      if (N !== (D === 0 ? A.a0 : A.a1)) return !1;
      D++;
    }
    if (R) {
      if (R !== (D === 0 ? A.a0 : D === 1 ? A.a1 : A.a2)) return !1;
      D++;
    }
    return D === A.t;
  }, S = (A, C) => {
    const N = A.a;
    let R = 0;
    for (let D = 0; D < C.length; D++) {
      const M = C[D];
      if (M) {
        if (M !== N[R]) return !1;
        R++;
      }
    }
    return R === A.t;
  }, x = (A, C) => {
    const N = A.length, R = d === null ? null : d.n;
    if (!C) {
      if (R !== null && S(R, A))
        return d = R, R.r;
      if (d !== null && d !== R && S(d, A)) return d.r;
    }
    let D = "", M = -1, P = 0, $ = !1;
    for (let J = 0; J < N; J++) {
      let G = A[J];
      if (G) {
        if (typeof G != "string") {
          if (G = A[J] = Yh(G, !0), !G) continue;
          $ = !0;
        }
        M < 0 && (D = G, M = J), P++;
      }
    }
    if (P === 0) return "";
    if (P === 1) return e(D);
    if ($) {
      if (R !== null && S(R, A))
        return d = R, R.r;
      if (d !== null && d !== R && S(d, A)) return d.r;
    }
    let X = u.get(D);
    X === void 0 && (X = c.get(D), X !== void 0 && u.set(D, X));
    let F = null;
    if (X !== void 0) {
      if (X.skip > 0) {
        X.skip--, d = null;
        let G = D;
        for (let se = M + 1; se < N; se++) {
          const fe = A[se];
          fe && (G += " " + fe);
        }
        return y(G, "", !1);
      }
      const J = X.e;
      e: for (let G = 0; G < J.length; G++) {
        const se = J[G];
        if (se.t !== P) continue;
        const fe = se.a;
        let ve = 1;
        for (let W = M + 1; W < N; W++) {
          const ie = A[W];
          if (ie && ie !== fe[ve++]) continue e;
        }
        F = se;
        break;
      }
      F !== null && (X.miss = 0);
    }
    if (F === null) {
      let J = D;
      const G = [D];
      for (let fe = M + 1; fe < N; fe++) {
        const ve = A[fe];
        ve && (J += " " + ve, G.push(ve));
      }
      if (!r(J)) return i(J);
      F = {
        r: e(J),
        t: G.length,
        a0: G[0],
        a1: G[1],
        a2: G[2] ?? "",
        a: G,
        n: null
      }, X === void 0 ? u.set(D, X = {
        e: [],
        miss: 0,
        skip: 0,
        at: 0
      }) : ++X.miss > DE && (X.miss = DE, X.skip = Pq, X.e.length = 0, X.at = 0);
      const se = X.e;
      se.length < Rq ? se.push(F) : (se[X.at] = F, X.at = X.at + 1 & 255), ++f > 1e3 && (f = 0, c = u, u = /* @__PURE__ */ new Map());
    }
    return d !== null && d !== F && (d.n = F), d = F, F.r;
  }, E = (A) => Array.isArray(A) ? x(A.slice(), !1) : e(Yh(A, !0));
  return function(A, C, N) {
    const R = arguments.length;
    if ((R | 1) === 3) {
      const P = d;
      if (P !== null) {
        const $ = P.n;
        if ($ !== null && _($, A, C, N))
          return d = $, $.r;
        if (P !== $ && _(P, A, C, N)) return P.r;
      }
      if (R === 2 && typeof C == "string" && C !== "") {
        const $ = u.get(A);
        if ($ !== void 0 && $.skip > 0)
          return $.skip--, d = null, y(C, A, !0);
      }
      return x([
        A,
        C,
        N
      ], !0);
    }
    if (R === 1) return typeof A == "string" ? e(A) : E(A);
    const D = d;
    if (D !== null) {
      const P = D.n;
      if (P !== null) {
        const $ = P.a;
        let X = 0, F = !0;
        for (let J = 0; J < R; J++) {
          const G = arguments[J];
          if (G) {
            if (G !== $[X]) {
              F = !1;
              break;
            }
            X++;
          }
        }
        if (F && X === P.t)
          return d = P, P.r;
      }
      if (D !== P) {
        const $ = D.a;
        let X = 0, F = !0;
        for (let J = 0; J < R; J++) {
          const G = arguments[J];
          if (G) {
            if (G !== $[X]) {
              F = !1;
              break;
            }
            X++;
          }
        }
        if (F && X === D.t) return D.r;
      }
    }
    const M = [];
    for (let P = 0; P < R; P++) M.push(arguments[P]);
    return x(M, !0);
  };
}, jE = /* @__PURE__ */ Dq(Mq), Et = /* @__PURE__ */ Uq(jE.mergeString, jE);
var Iq = Object.defineProperty, D1 = (e, t) => Iq(e, "name", { value: t, configurable: !0 });
function Bg(e, t) {
  if (typeof e == "function")
    return e(t);
  e != null && (e.current = t);
}
D1(Bg, "setRef");
function IN(...e) {
  return (t) => {
    let r = !1;
    const i = e.map((u) => {
      const c = Bg(u, t);
      return !r && typeof c == "function" && (r = !0), c;
    });
    if (r)
      return () => {
        for (let u = 0; u < i.length; u++) {
          const c = i[u];
          typeof c == "function" ? c() : Bg(e[u], null);
        }
      };
  };
}
D1(IN, "composeRefs");
function Vi(...e) {
  return w.useCallback(IN(...e), e);
}
D1(Vi, "useComposedRefs");
var Lq = Object.defineProperty, cr = (e, t) => Lq(e, "name", { value: t, configurable: !0 });
// @__NO_SIDE_EFFECTS__
function du(e) {
  const t = w.forwardRef((r, i) => {
    let { children: u, ...c } = r, f = null, d = !1;
    const v = [];
    u = GN(u), w.Children.forEach(u, (y) => {
      if ($N(y)) {
        d = !0;
        const _ = y;
        let S = "child" in _.props ? _.props.child : _.props.children;
        for (; j1(S) && typeof Vh == "function"; )
          S = Vh(S._payload);
        f = Hq(_, S), v.push(f?.props?.children);
      } else
        v.push(y);
    }), f ? f = w.cloneElement(f, void 0, v) : (
      // A `Slottable` was found but it didn't resolve to a single element (e.g.
      // it wrapped multiple elements, text, or a render-prop `child` that
      // wasn't an element). Don't fall back to treating the `Slottable` wrapper
      // itself as the slot target — throw a descriptive error below instead.
      !d && w.Children.count(u) === 1 && w.isValidElement(u) && (f = u)
    );
    const m = f ? BN(f) : void 0, g = Vi(i, m);
    if (!f) {
      if (u || u === 0)
        throw new Error(
          d ? qq(e) : $q(e)
        );
      return u;
    }
    const p = HN(c, f.props ?? {});
    return f.type !== w.Fragment && (p.ref = i ? g : m), w.cloneElement(f, p);
  });
  return t.displayName = `${e}.Slot`, t;
}
cr(du, "createSlot");
var LN = /* @__PURE__ */ du("Slot"), kN = /* @__PURE__ */ Symbol.for("radix.slottable");
// @__NO_SIDE_EFFECTS__
function kq(e) {
  const t = /* @__PURE__ */ cr((r) => "child" in r ? r.children(r.child) : r.children, "Slottable");
  return t.displayName = `${e}.Slottable`, t.__radixId = kN, t;
}
cr(kq, "createSlottable");
var Hq = /* @__PURE__ */ cr((e, t) => "child" in e.props ? w.isValidElement(t) ? w.cloneElement(t, void 0, e.props.children(t.props.children)) : null : w.isValidElement(t) ? t : null, "getSlottableElementFromSlottable");
function HN(e, t) {
  const r = { ...t };
  for (const i in t) {
    const u = e[i], c = t[i];
    /^on[A-Z]/.test(i) ? u && c ? r[i] = (...d) => {
      const v = c(...d);
      return u(...d), v;
    } : u && (r[i] = u) : i === "style" ? r[i] = { ...u, ...c } : i === "className" ? r[i] = [u, c].filter(Boolean).join(" ") : i === "aria-describedby" && (r[i] = YN(c, u));
  }
  return { ...e, ...r };
}
cr(HN, "mergeProps");
function BN(e) {
  let t = Object.getOwnPropertyDescriptor(e.props, "ref")?.get, r = t && "isReactWarning" in t && t.isReactWarning;
  return r ? e.ref : (t = Object.getOwnPropertyDescriptor(e, "ref")?.get, r = t && "isReactWarning" in t && t.isReactWarning, r ? e.props.ref : e.props.ref || e.ref);
}
cr(BN, "getElementRef");
function $N(e) {
  return w.isValidElement(e) && typeof e.type == "function" && "__radixId" in e.type && e.type.__radixId === kN;
}
cr($N, "isSlottable");
var Bq = /* @__PURE__ */ Symbol.for("react.lazy");
function j1(e) {
  return e != null && typeof e == "object" && "$$typeof" in e && e.$$typeof === Bq && "_payload" in e && qN(e._payload);
}
cr(j1, "isLazyComponent");
function qN(e) {
  return typeof e == "object" && e !== null && "then" in e;
}
cr(qN, "isPromiseLike");
function GN(e) {
  let t = e;
  for (; j1(t) && typeof Vh == "function"; )
    t = Vh(t._payload);
  return t;
}
cr(GN, "useUnwrappedLazy");
function YN(...e) {
  const t = /* @__PURE__ */ new Set();
  for (const r of e)
    if (typeof r == "string")
      for (const i of String(r).trim().split(/\s+/))
        i && t.add(i);
  return t.size > 0 ? Array.from(t).join(" ") : void 0;
}
cr(YN, "concatAriaDescribedby");
var $q = /* @__PURE__ */ cr((e) => `${e} failed to slot onto its children. Expected a single React element child or \`Slottable\`.`, "createSlotError"), qq = /* @__PURE__ */ cr((e) => `${e} failed to slot onto its \`Slottable\`. Expected \`Slottable\` to receive a single React element child.`, "createSlottableError"), Vh = Wi[" use ".trim().toString()], Gq = Object.defineProperty, Yq = (e, t) => Gq(e, "name", { value: t, configurable: !0 }), Vq = [
  "a",
  "button",
  "div",
  "form",
  "h2",
  "h3",
  "img",
  "input",
  "label",
  "li",
  "nav",
  "ol",
  "p",
  "select",
  "span",
  "svg",
  "ul"
], Bo = Vq.reduce((e, t) => {
  const r = /* @__PURE__ */ du(`Primitive.${t}`), i = w.forwardRef((u, c) => {
    const { asChild: f, ...d } = u, v = f ? r : t;
    return typeof window < "u" && (window[/* @__PURE__ */ Symbol.for("radix-ui")] = !0), /* @__PURE__ */ U.jsx(v, { ...d, ref: c });
  });
  return i.displayName = `Primitive.${t}`, { ...e, [t]: i };
}, {});
function Kq(e, t) {
  e && Yg.flushSync(() => e.dispatchEvent(t));
}
Yq(Kq, "dispatchDiscreteCustomEvent");
var Xq = Object.defineProperty, Ar = (e, t) => Xq(e, "name", { value: t, configurable: !0 });
// @__NO_SIDE_EFFECTS__
function Zq(e, t) {
  const r = w.createContext(t);
  r.displayName = e + "Context";
  const i = /* @__PURE__ */ Ar((c) => {
    const { children: f, ...d } = c, v = w.useMemo(() => d, Object.values(d));
    return /* @__PURE__ */ U.jsx(r.Provider, { value: v, children: f });
  }, "Provider");
  i.displayName = e + "Provider";
  function u(c, f = {}) {
    const { optional: d = !1 } = f, v = w.useContext(r);
    if (v) return v;
    if (t !== void 0) return t;
    if (!d)
      throw new Error(`\`${c}\` must be used within \`${e}\``);
  }
  return Ar(u, "useContext"), [i, u];
}
Ar(Zq, "createContext");
// @__NO_SIDE_EFFECTS__
function Js(e, t = []) {
  let r = [];
  function i(c, f) {
    const d = w.createContext(f);
    d.displayName = c + "Context";
    const v = r.length;
    r = [...r, f];
    const m = /* @__PURE__ */ Ar((p) => {
      const { scope: y, children: _, ...S } = p, x = y?.[e]?.[v] || d, E = w.useMemo(() => S, Object.values(S));
      return /* @__PURE__ */ U.jsx(x.Provider, { value: E, children: _ });
    }, "Provider");
    m.displayName = c + "Provider";
    function g(p, y, _ = {}) {
      const { optional: S = !1 } = _, x = y?.[e]?.[v] || d, E = w.useContext(x);
      if (E) return E;
      if (f !== void 0) return f;
      if (!S)
        throw new Error(`\`${p}\` must be used within \`${c}\``);
    }
    return Ar(g, "useContext"), [m, g];
  }
  Ar(i, "createContext");
  const u = /* @__PURE__ */ Ar(() => {
    const c = r.map((f) => w.createContext(f));
    return /* @__PURE__ */ Ar(function(d) {
      const v = d?.[e] || c;
      return w.useMemo(
        () => ({ [`__scope${e}`]: { ...d, [e]: v } }),
        [d, v]
      );
    }, "useScope");
  }, "createScope");
  return u.scopeName = e, [i, VN(u, ...t)];
}
Ar(Js, "createContextScope");
function VN(...e) {
  const t = e[0];
  if (e.length === 1) return t;
  const r = /* @__PURE__ */ Ar(() => {
    const i = e.map((u) => ({
      useScope: u(),
      scopeName: u.scopeName
    }));
    return /* @__PURE__ */ Ar(function(c) {
      const f = i.reduce((d, { useScope: v, scopeName: m }) => {
        const p = v(c)[`__scope${m}`];
        return { ...d, ...p };
      }, {});
      return w.useMemo(() => ({ [`__scope${t.scopeName}`]: f }), [f]);
    }, "useComposedScopes");
  }, "createScope");
  return r.scopeName = t.scopeName, r;
}
Ar(VN, "composeContextScopes");
var Wo = globalThis?.document ? w.useLayoutEffect : () => {
}, Qq = Object.defineProperty, Yt = (e, t) => Qq(e, "name", { value: t, configurable: !0 });
// @__NO_SIDE_EFFECTS__
function KN(e) {
  const t = e + "CollectionProvider", [r, i] = /* @__PURE__ */ Js(t), [u, c] = r(
    t,
    { collectionRef: { current: null }, itemMap: /* @__PURE__ */ new Map() }
  ), f = /* @__PURE__ */ Yt((x) => {
    const { scope: E, children: A } = x, C = w.useRef(null), N = w.useRef(/* @__PURE__ */ new Map()).current;
    return /* @__PURE__ */ U.jsx(u, { scope: E, itemMap: N, collectionRef: C, children: A });
  }, "CollectionProvider");
  f.displayName = t;
  const d = e + "CollectionSlot", v = /* @__PURE__ */ du(d), m = w.forwardRef(
    (x, E) => {
      const { scope: A, children: C } = x, N = c(d, A), R = Vi(E, N.collectionRef);
      return /* @__PURE__ */ U.jsx(v, { ref: R, children: C });
    }
  );
  m.displayName = d;
  const g = e + "CollectionItemSlot", p = "data-radix-collection-item", y = /* @__PURE__ */ du(g), _ = w.forwardRef(
    (x, E) => {
      const { scope: A, children: C, ...N } = x, R = w.useRef(null), D = Vi(E, R), M = c(g, A);
      return w.useEffect(() => (M.itemMap.set(R, { ref: R, ...N }), () => {
        M.itemMap.delete(R);
      })), /* @__PURE__ */ U.jsx(y, { [p]: "", ref: D, children: C });
    }
  );
  _.displayName = g;
  function S(x) {
    const E = c(e + "CollectionConsumer", x);
    return w.useCallback(() => {
      const C = E.collectionRef.current;
      if (!C) return [];
      const N = Array.from(C.querySelectorAll(`[${p}]`));
      return Array.from(E.itemMap.values()).sort(
        (M, P) => N.indexOf(M.ref.current) - N.indexOf(P.ref.current)
      );
    }, [E.collectionRef, E.itemMap]);
  }
  return Yt(S, "useCollection"), [
    { Provider: f, Slot: m, ItemSlot: _ },
    S,
    i
  ];
}
Yt(KN, "createCollection");
var zE = /* @__PURE__ */ new WeakMap(), zt, tr, Hd = (tr = class extends Map {
  constructor(r) {
    super(r);
    Lx(this, zt);
    ap(this, zt, [...super.keys()]), zE.set(this, !0);
  }
  set(r, i) {
    return zE.get(this) && !this.has(r) && hn(this, zt).push(r), super.set(r, i), this;
  }
  /**
   * Sets a key-value pair so that it ends up at the given index.
   * - Existing keys are moved
   * - Negative indices count from the end of the resulting dictionary, so
   *   inserting at -1 makes the item the last one, -2 the second to last, etc.
   * - Out-of-range indices are clamped
   */
  insert(r, i, u) {
    const c = this.has(i), f = c ? this.size : this.size + 1, d = z1(r), v = d >= 0 ? Math.min(d, f - 1) : Math.max(f + d, 0);
    if (c ? hn(this, zt).indexOf(i) === v : v === this.size)
      return this.set(i, u), this;
    const m = hn(this, zt).filter((p) => p !== i);
    m.splice(v, 0, i);
    const g = m.map((p) => [
      p,
      p === i ? u : this.get(p)
    ]);
    this.clear();
    for (const [p, y] of g)
      this.set(p, y);
    return this;
  }
  with(r, i, u) {
    const c = new tr(this);
    return c.insert(r, i, u), c;
  }
  before(r) {
    const i = hn(this, zt).indexOf(r) - 1;
    if (!(i < 0))
      return this.entryAt(i);
  }
  /**
   * Sets a new key-value pair at the position before the given key.
   */
  setBefore(r, i, u) {
    const c = hn(this, zt).indexOf(r);
    if (c === -1)
      return this;
    const f = hn(this, zt).indexOf(i), d = f !== -1 && f < c ? c - 1 : c;
    return this.insert(d, i, u);
  }
  after(r) {
    let i = hn(this, zt).indexOf(r);
    if (i = i === -1 || i === this.size - 1 ? -1 : i + 1, i !== -1)
      return this.entryAt(i);
  }
  /**
   * Sets a new key-value pair at the position after the given key.
   */
  setAfter(r, i, u) {
    const c = hn(this, zt).indexOf(r);
    if (c === -1)
      return this;
    const f = hn(this, zt).indexOf(i), d = f !== -1 && f <= c ? c : c + 1;
    return this.insert(d, i, u);
  }
  first() {
    return this.entryAt(0);
  }
  last() {
    return this.entryAt(-1);
  }
  clear() {
    return ap(this, zt, []), super.clear();
  }
  delete(r) {
    const i = super.delete(r);
    return i && hn(this, zt).splice(hn(this, zt).indexOf(r), 1), i;
  }
  deleteAt(r) {
    const i = this.keyAt(r);
    return i !== void 0 ? this.delete(i) : !1;
  }
  at(r) {
    const i = Jd(hn(this, zt), r);
    if (i !== void 0)
      return this.get(i);
  }
  entryAt(r) {
    const i = Jd(hn(this, zt), r);
    if (i !== void 0)
      return [i, this.get(i)];
  }
  indexOf(r) {
    return hn(this, zt).indexOf(r);
  }
  keyAt(r) {
    return Jd(hn(this, zt), r);
  }
  from(r, i) {
    const u = this.indexOf(r);
    if (u === -1)
      return;
    let c = u + i;
    return c < 0 && (c = 0), c >= this.size && (c = this.size - 1), this.at(c);
  }
  keyFrom(r, i) {
    const u = this.indexOf(r);
    if (u === -1)
      return;
    let c = u + i;
    return c < 0 && (c = 0), c >= this.size && (c = this.size - 1), this.keyAt(c);
  }
  find(r, i) {
    let u = 0;
    for (const c of this) {
      if (Reflect.apply(r, i, [c, u, this]))
        return c;
      u++;
    }
  }
  findIndex(r, i) {
    let u = 0;
    for (const c of this) {
      if (Reflect.apply(r, i, [c, u, this]))
        return u;
      u++;
    }
    return -1;
  }
  filter(r, i) {
    const u = [];
    let c = 0;
    for (const f of this)
      Reflect.apply(r, i, [f, c, this]) && u.push(f), c++;
    return new tr(u);
  }
  map(r, i) {
    const u = [];
    let c = 0;
    for (const f of this)
      u.push([f[0], Reflect.apply(r, i, [f, c, this])]), c++;
    return new tr(u);
  }
  reduce(...r) {
    const [i, u] = r, c = r.length > 1;
    if (!c && this.size === 0)
      throw new TypeError("Reduce of empty OrderedDict with no initial value");
    let f = 0, d = u;
    for (const v of this)
      f === 0 && !c ? d = v : d = Reflect.apply(i, this, [d, v, f, this]), f++;
    return d;
  }
  reduceRight(...r) {
    const [i, u] = r, c = r.length > 1;
    if (!c && this.size === 0)
      throw new TypeError("Reduce of empty OrderedDict with no initial value");
    let f = u;
    for (let d = this.size - 1; d >= 0; d--) {
      const v = this.entryAt(d);
      d === this.size - 1 && !c ? f = v : f = Reflect.apply(i, this, [f, v, d, this]);
    }
    return f;
  }
  /**
   * Sorts the dictionary in place. This method mutates the dictionary and
   * returns a reference to the same object
   *
   * @param compareFn Function used to determine the order of the elements. It
   * is expected to return a negative value if the first argument is less than
   * the second argument, zero if they're equal, and a positive value otherwise.
   */
  sort(r) {
    if (typeof r != "function")
      throw new TypeError("OrderedDict.sort requires a compare function");
    const i = [...this.entries()].sort(r);
    this.clear();
    for (const [u, c] of i)
      this.set(u, c);
    return this;
  }
  /**
   * Returns a copy of the dictionary with its elements sorted.
   *
   * @param compareFn Function used to determine the order of the elements. It
   * is expected to return a negative value if the first argument is less than
   * the second argument, zero if they're equal, and a positive value otherwise.
   */
  toSorted(r) {
    if (typeof r != "function")
      throw new TypeError("OrderedDict.toSorted requires a compare function");
    const i = [...this.entries()].sort(r);
    return new tr(i);
  }
  toReversed() {
    const r = new tr();
    for (let i = this.size - 1; i >= 0; i--) {
      const u = this.keyAt(i), c = this.get(u);
      r.set(u, c);
    }
    return r;
  }
  toSpliced(...r) {
    const i = [...this.entries()];
    return i.splice(...r), new tr(i);
  }
  slice(r, i) {
    const u = new tr();
    for (const c of hn(this, zt).slice(r, i))
      u.set(c, this.get(c));
    return u;
  }
  every(r, i) {
    let u = 0;
    for (const c of this) {
      if (!Reflect.apply(r, i, [c, u, this]))
        return !1;
      u++;
    }
    return !0;
  }
  some(r, i) {
    let u = 0;
    for (const c of this) {
      if (Reflect.apply(r, i, [c, u, this]))
        return !0;
      u++;
    }
    return !1;
  }
}, zt = new WeakMap(), Yt(tr, "OrderedDict"), tr);
function Jd(e, t) {
  if ("at" in Array.prototype)
    return Array.prototype.at.call(e, t);
  const r = XN(e, t);
  return r === -1 ? void 0 : e[r];
}
Yt(Jd, "at");
function XN(e, t) {
  const r = e.length, i = z1(t), u = i >= 0 ? i : r + i;
  return u < 0 || u >= r ? -1 : u;
}
Yt(XN, "toSafeIndex");
function z1(e) {
  return e !== e || e === 0 ? 0 : Math.trunc(e);
}
Yt(z1, "toSafeInteger");
// @__NO_SIDE_EFFECTS__
function Fq(e) {
  const t = e + "CollectionProvider", [r, i] = /* @__PURE__ */ Js(t), [u, c] = r(t);
  u.displayName = e + "CollectionStableContextProvider";
  const [f, d] = r(t);
  f.displayName = e + "CollectionStatefulContextProvider";
  const v = /* @__PURE__ */ Yt(({ state: M, ...P }) => M ? /* @__PURE__ */ U.jsx(g, { ...P, state: M }) : /* @__PURE__ */ U.jsx(m, { ...P }), "CollectionProvider");
  v.displayName = t;
  const m = /* @__PURE__ */ Yt((M) => {
    const P = C();
    return /* @__PURE__ */ U.jsx(g, { ...M, state: P });
  }, "CollectionInit");
  m.displayName = e + "CollectionInit";
  const g = /* @__PURE__ */ Yt((M) => {
    const { scope: P, children: $, state: X } = M, F = w.useRef(null), [J, G] = w.useState(
      null
    ), se = Vi(F, G), [fe, ve] = X, W = w.useRef(
      new Hd()
    ), ie = w.useCallback(() => {
      const ce = W.current;
      return FN(ce) || ce.sort(Wd), ce;
    }, []);
    return w.useEffect(() => {
      if (!J)
        return;
      const ce = JN(() => {
        ve((_e) => {
          const ue = _e.toSorted(Wd);
          return ue.some(([it], ht) => _e.keyAt(ht) !== it) ? ue : _e;
        });
      });
      return ce.observe(J, {
        childList: !0,
        subtree: !0
      }), () => {
        ce.disconnect();
      };
    }, [J, ve]), /* @__PURE__ */ U.jsx(
      u,
      {
        scope: P,
        collectionElementRef: se,
        collectionElementRefObject: F,
        getCollection: ie,
        setCollection: ve,
        registryRef: W,
        children: /* @__PURE__ */ U.jsx(
          f,
          {
            scope: P,
            collectionElement: J,
            collection: fe,
            children: $
          }
        )
      }
    );
  }, "CollectionProviderImpl");
  g.displayName = e + "CollectionProviderImpl";
  const p = e + "CollectionSlot", y = /* @__PURE__ */ du(p), _ = w.forwardRef(
    (M, P) => {
      const { scope: $, children: X } = M, F = c(p, $), J = Vi(P, F.collectionElementRef);
      return /* @__PURE__ */ U.jsx(y, { ref: J, children: X });
    }
  );
  _.displayName = p;
  const S = e + "CollectionItemSlot", x = "data-radix-collection-item", E = /* @__PURE__ */ du(S), A = w.forwardRef(
    (M, P) => {
      const { scope: $, children: X, ...F } = M, J = w.useRef(null), G = c(S, $), { setCollection: se, registryRef: fe } = G, ve = w.useRef(F);
      ZN(ve.current, F) || (ve.current = F);
      const W = ve.current, ie = w.useCallback(
        (ue) => {
          const De = fe.current;
          ue ? De.set(ue, {
            ...ve.current,
            element: ue
          }) : J.current && De.delete(J.current);
        },
        [fe]
      ), ce = Vi(P, ie, J);
      Wo(() => {
        const ue = J.current, De = fe.current;
        ue && De.has(ue) && De.set(ue, { ...W, element: ue });
      }, [W, fe]);
      const _e = w.useRef(null);
      return w.useEffect(() => {
        const ue = J.current, De = _e.current;
        (De?.element ?? null) === ue && (!ue || De?.itemData === W) || (_e.current = ue ? { element: ue, itemData: W } : null, se((it) => {
          const ht = new Hd(it);
          return De && De.element !== ue && ht.delete(De.element), ue && ht.set(ue, { ...W, element: ue }), ht.sort(Wd);
        }));
      }), w.useEffect(() => () => {
        const ue = _e.current;
        _e.current = null, ue && se((De) => {
          if (!De.has(ue.element))
            return De;
          const it = new Hd(De);
          return it.delete(ue.element), it;
        });
      }, [se]), /* @__PURE__ */ U.jsx(E, { [x]: "", ref: ce, children: X });
    }
  );
  A.displayName = S;
  function C() {
    return w.useState(new Hd());
  }
  Yt(C, "useInitCollection");
  function N(M) {
    const { collection: P } = d(e + "CollectionConsumer", M);
    return P;
  }
  Yt(N, "useCollection");
  function R(M) {
    const { getCollection: P } = c(e + "CollectionConsumer", M);
    return P;
  }
  return Yt(R, "useGetCollection"), [
    { Provider: v, Slot: _, ItemSlot: A },
    {
      createCollectionScope: i,
      useCollection: N,
      useGetCollection: R,
      useInitCollection: C
    }
  ];
}
Yt(Fq, "createCollection");
function ZN(e, t) {
  if (e === t) return !0;
  if (typeof e != "object" || typeof t != "object" || e == null || t == null) return !1;
  const r = Object.keys(e), i = Object.keys(t);
  if (r.length !== i.length) return !1;
  for (const u of r)
    if (!Object.prototype.hasOwnProperty.call(t, u) || e[u] !== t[u]) return !1;
  return !0;
}
Yt(ZN, "shallowEqual");
function QN(e, t) {
  return !!(t.compareDocumentPosition(e) & Node.DOCUMENT_POSITION_PRECEDING);
}
Yt(QN, "isElementPreceding");
function FN(e) {
  let t;
  for (const r of e.keys()) {
    if (t) {
      const i = t.compareDocumentPosition(r);
      if (!(i & Node.DOCUMENT_POSITION_DISCONNECTED) && i & Node.DOCUMENT_POSITION_PRECEDING)
        return !1;
    }
    t = r;
  }
  return !0;
}
Yt(FN, "isInDocumentOrder");
function Wd(e, t) {
  return !e[1].element || !t[1].element ? 0 : QN(e[1].element, t[1].element) ? -1 : 1;
}
Yt(Wd, "sortByDocumentPosition");
function JN(e) {
  return new MutationObserver((r) => {
    for (const i of r)
      if (i.type === "childList") {
        e();
        return;
      }
  });
}
Yt(JN, "getChildListObserver");
var Jq = Object.defineProperty, sr = (e, t) => Jq(e, "name", { value: t, configurable: !0 }), WN = !!(typeof window < "u" && window.document && window.document.createElement);
function Ki(e, t, { checkForDefaultPrevented: r = !0 } = {}) {
  return /* @__PURE__ */ sr(function(u) {
    if (e?.(u), r === !1 || !u || !u.defaultPrevented)
      return t?.(u);
  }, "handleEvent");
}
sr(Ki, "composeEventHandlers");
function Wq(e) {
  if (!WN)
    throw new Error("Cannot access window outside of the DOM");
  return e?.ownerDocument?.defaultView ?? window;
}
sr(Wq, "getOwnerWindow");
function $g(e) {
  if (!WN)
    throw new Error("Cannot access document outside of the DOM");
  return e?.ownerDocument ?? document;
}
sr($g, "getOwnerDocument");
function e3(e, t = !1) {
  const { activeElement: r } = $g(e);
  if (!r?.nodeName)
    return null;
  if (t3(r) && r.contentDocument)
    return e3(r.contentDocument.body, t);
  if (t) {
    const i = r.getAttribute("aria-activedescendant");
    if (i) {
      const u = $g(r).getElementById(i);
      if (u)
        return u;
    }
  }
  return r;
}
sr(e3, "getActiveElement");
function t3(e) {
  return e.tagName === "IFRAME";
}
sr(t3, "isFrame");
var ss = /* @__PURE__ */ new WeakMap(), Bd = /* @__PURE__ */ new WeakMap(), Xp = 0, Zp = /* @__PURE__ */ new Map(), eG = /* @__PURE__ */ new Set([
  //
  "link",
  "meta",
  "noscript",
  "script",
  "style",
  "template"
]);
function R1(e) {
  return e && (e.host || R1(e.parentNode));
}
sr(R1, "unwrapHost");
function n3(e, t) {
  const r = /* @__PURE__ */ new Set();
  for (const i of t)
    if (e.contains(i))
      r.add(i);
    else {
      const u = R1(i);
      u && e.contains(u) && r.add(u);
    }
  return r;
}
sr(n3, "correctTargets");
function P1(e, t, r, i) {
  const u = n3(t, e), c = t.querySelectorAll("[aria-live]");
  for (const y of c)
    u.add(y);
  let f = Zp.get(r);
  f || (f = /* @__PURE__ */ new WeakMap(), Zp.set(r, f));
  const d = /* @__PURE__ */ new Set(), v = /* @__PURE__ */ new Set(), m = new Set(u);
  return u.forEach(g), p(t), v.clear(), Xp++, () => {
    for (const y of d) {
      const _ = ss.get(y) - 1, S = f.get(y) - 1;
      ss.set(y, _), f.set(y, S), _ || (Bd.has(y) || y.removeAttribute(i), Bd.delete(y)), S || y.removeAttribute(r);
    }
    Xp--, Xp || (ss = /* @__PURE__ */ new WeakMap(), Bd = /* @__PURE__ */ new WeakMap(), Zp.clear());
  };
  function g(y) {
    !y || v.has(y) || (v.add(y), g(y.parentNode));
  }
  function p(y) {
    if (!(!y || m.has(y))) {
      for (const _ of y.children)
        if (!eG.has(_.localName))
          if (v.has(_))
            p(_);
          else
            try {
              const S = _.getAttribute(i), x = i === "inert" ? S !== null : S !== null && S !== "false", E = (ss.get(_) || 0) + 1, A = (f?.get(_) || 0) + 1;
              ss.set(_, E), f?.set(_, A), d.add(_), E === 1 && x && Bd.set(_, !0), A === 1 && _.setAttribute(r, "true"), x || _.setAttribute(i, "true");
            } catch {
            }
    }
  }
}
sr(P1, "applyAttributeToOthers");
function r3(e, t, r = "data-aria-hidden") {
  return P1(e, t, r, "aria-hidden");
}
sr(r3, "hideOthers");
function a3(e, t, r = "data-inert-ed") {
  return P1(e, t, r, "inert");
}
sr(a3, "inertOthers");
function i3() {
  return typeof HTMLElement < "u" && HTMLElement.prototype.hasOwnProperty("inert");
}
sr(i3, "supportsInert");
function tG(e, t, r = "data-suppressed") {
  return (i3() ? a3 : r3)(e, t, r);
}
sr(tG, "suppressOthers");
var nG = Object.defineProperty, rG = (e, t) => nG(e, "name", { value: t, configurable: !0 }), RE = Wi[" useEffectEvent ".trim().toString()], PE = Wi[" useInsertionEffect ".trim().toString()];
function l3(e) {
  if (typeof RE == "function")
    return RE(e);
  const t = w.useRef(() => {
    throw new Error("Cannot call an event handler while rendering.");
  });
  return typeof PE == "function" ? PE(() => {
    t.current = e;
  }) : Wo(() => {
    t.current = e;
  }), w.useMemo(() => ((...r) => t.current?.(...r)), []);
}
rG(l3, "useEffectEvent");
var aG = Object.defineProperty, Ws = (e, t) => aG(e, "name", { value: t, configurable: !0 }), iG = Wi[" useInsertionEffect ".trim().toString()] || Wo;
function ef({
  prop: e,
  defaultProp: t,
  onChange: r = /* @__PURE__ */ Ws(() => {
  }, "onChange"),
  caller: i
}) {
  const [u, c, f] = u3({
    defaultProp: t,
    onChange: r
  }), d = e !== void 0, v = d ? e : u, m = w.useCallback(
    (g) => {
      if (d) {
        const p = o3(g) ? g(e) : g;
        p !== e && f.current?.(p);
      } else
        c(g);
    },
    [d, e, c, f]
  );
  return [v, m];
}
Ws(ef, "useControllableState");
function u3({
  defaultProp: e,
  onChange: t
}) {
  const [r, i] = w.useState(e), u = w.useRef(r), c = w.useRef(t);
  return iG(() => {
    c.current = t;
  }, [t]), w.useEffect(() => {
    u.current !== r && (c.current?.(r), u.current = r);
  }, [r, u]), [r, i, c];
}
Ws(u3, "useUncontrolledState");
function o3(e) {
  return typeof e == "function";
}
Ws(o3, "isFunction");
var UE = /* @__PURE__ */ Symbol("RADIX:SYNC_STATE");
function lG(e, t, r, i) {
  const { prop: u, defaultProp: c, onChange: f, caller: d } = t, v = u !== void 0, m = l3(f), g = [{ ...r, state: c }];
  i && g.push(i);
  const [p, y] = w.useReducer(
    (E, A) => {
      if (A.type === UE)
        return { ...E, state: A.state };
      const C = e(E, A);
      return v && !Object.is(C.state, E.state) && m(C.state), C;
    },
    ...g
  ), _ = p.state, S = w.useRef(_);
  w.useEffect(() => {
    S.current !== _ && (S.current = _, v || m(_));
  }, [_, S, v]);
  const x = w.useMemo(() => u !== void 0 ? { ...p, state: u } : p, [p, u]);
  return w.useEffect(() => {
    v && !Object.is(u, p.state) && y({ type: UE, state: u });
  }, [u, p.state, v]), [x, y];
}
Ws(lG, "useControllableStateReducer");
var uG = Object.defineProperty, oG = (e, t) => uG(e, "name", { value: t, configurable: !0 }), cG = Wi[" useId ".trim().toString()] || (() => {
}), sG = 0;
function c3(e) {
  const [t, r] = w.useState(cG());
  return Wo(() => {
    e || r((i) => i ?? String(sG++));
  }, [e]), e || (t ? `radix-${t}` : "");
}
oG(c3, "useId");
var fG = Object.defineProperty, dG = (e, t) => fG(e, "name", { value: t, configurable: !0 }), hG = {
  LTR: "ltr"
}, vG = w.createContext(void 0);
function U1(e) {
  const t = w.useContext(vG);
  return e || t || hG.LTR;
}
dG(U1, "useDirection");
var mG = Object.defineProperty, pG = (e, t) => mG(e, "name", { value: t, configurable: !0 }), IE = Wi[" useInsertionEffect ".trim().toString()];
function s3(e) {
  const t = w.useRef(e);
  return typeof IE == "function" ? IE(() => {
    t.current = e;
  }) : Wo(() => {
    t.current = e;
  }), w.useMemo(() => ((...r) => t.current?.(...r)), []);
}
pG(s3, "useCallbackRef");
var gG = Object.defineProperty, I1 = (e, t) => gG(e, "name", { value: t, configurable: !0 }), Qp = !1;
function f3() {
  const [e, t] = w.useState(Qp);
  return w.useEffect(() => {
    Qp || (Qp = !0, t(!0));
  }, []), e;
}
I1(f3, "useIsHydrated");
var d3 = Wi[" useSyncExternalStore ".trim().toString()];
function h3() {
  return () => {
  };
}
I1(h3, "subscribe");
function v3() {
  return d3(
    h3,
    () => !0,
    () => !1
  );
}
I1(v3, "useIsHydratedModern");
var yG = typeof d3 == "function" ? v3 : f3, bG = Object.defineProperty, pu = (e, t) => bG(e, "name", { value: t, configurable: !0 }), Fp = "rovingFocusGroup.onEntryFocus", _G = { bubbles: !1, cancelable: !0 }, P0 = "RovingFocusGroup", [qg, m3, xG] = /* @__PURE__ */ KN(P0), [SG, p3] = /* @__PURE__ */ Js(
  P0,
  [xG]
), LE = {
  Vertical: "vertical",
  Horizontal: "horizontal"
}, wG = {
  RTL: "rtl"
}, [OG, EG] = SG(P0), AG = /* @__PURE__ */ w.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ pu(function(t, r) {
    return /* @__PURE__ */ U.jsx(qg.Provider, { scope: t.__scopeRovingFocusGroup, children: /* @__PURE__ */ U.jsx(qg.Slot, { scope: t.__scopeRovingFocusGroup, children: /* @__PURE__ */ U.jsx(TG, { ...t, ref: r }) }) });
  }, "RovingFocusGroup")
), TG = /* @__PURE__ */ w.forwardRef(/* @__PURE__ */ pu(function(t, r) {
  const {
    __scopeRovingFocusGroup: i,
    orientation: u,
    loop: c = !1,
    dir: f,
    currentTabStopId: d,
    defaultCurrentTabStopId: v,
    onCurrentTabStopIdChange: m,
    onEntryFocus: g,
    preventScrollOnEntryFocus: p = !1,
    ...y
  } = t, _ = w.useRef(null), S = Vi(r, _), x = U1(f), [E, A] = ef({
    prop: d,
    defaultProp: v ?? null,
    onChange: m,
    caller: P0
  }), [C, N] = w.useState(!1), R = s3(g), D = m3(i), M = w.useRef(!1), [P, $] = w.useState(0);
  return w.useEffect(() => {
    const X = _.current;
    if (X)
      return X.addEventListener(Fp, R), () => X.removeEventListener(Fp, R);
  }, [R]), /* @__PURE__ */ U.jsx(
    OG,
    {
      scope: i,
      orientation: u,
      dir: x,
      loop: c,
      currentTabStopId: E,
      onItemFocus: w.useCallback(
        (X) => A(X),
        [A]
      ),
      onItemShiftTab: w.useCallback(() => N(!0), []),
      onFocusableItemAdd: w.useCallback(
        () => $((X) => X + 1),
        []
      ),
      onFocusableItemRemove: w.useCallback(
        () => $((X) => X - 1),
        []
      ),
      children: /* @__PURE__ */ U.jsx(
        Bo.div,
        {
          tabIndex: C || P === 0 ? -1 : 0,
          "data-orientation": u,
          ...y,
          ref: S,
          style: { outline: "none", ...t.style },
          onMouseDown: Ki(t.onMouseDown, () => {
            M.current = !0;
          }),
          onFocus: Ki(t.onFocus, (X) => {
            const F = !M.current;
            if (X.target === X.currentTarget && F && !C) {
              const J = new CustomEvent(Fp, _G);
              if (X.currentTarget.dispatchEvent(J), !J.defaultPrevented) {
                const G = D().filter((ie) => ie.focusable), se = G.find((ie) => ie.active), fe = G.find((ie) => ie.id === E), W = [se, fe, ...G].filter(
                  Boolean
                ).map((ie) => ie.ref.current);
                L1(W, p);
              }
            }
            M.current = !1;
          }),
          onBlur: Ki(t.onBlur, () => N(!1))
        }
      )
    }
  );
}, "RovingFocusGroupImpl")), CG = "RovingFocusGroupItem", MG = /* @__PURE__ */ w.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ pu(function(t, r) {
    const {
      __scopeRovingFocusGroup: i,
      focusable: u = !0,
      active: c = !1,
      tabStopId: f,
      children: d,
      ...v
    } = t, m = c3(), g = f || m, p = EG(CG, i), y = p.currentTabStopId === g, _ = m3(i), { onFocusableItemAdd: S, onFocusableItemRemove: x, currentTabStopId: E } = p, A = yG();
    return Wo(() => {
      if (!(!A || !u))
        return S(), () => x();
    }, [A, u, S, x]), w.useEffect(() => {
      if (!(A || !u))
        return S(), () => x();
    }, [A, u, S, x]), /* @__PURE__ */ U.jsx(
      qg.ItemSlot,
      {
        scope: i,
        id: g,
        focusable: u,
        active: c,
        children: /* @__PURE__ */ U.jsx(
          Bo.span,
          {
            tabIndex: y ? 0 : -1,
            "data-orientation": p.orientation,
            ...v,
            ref: r,
            onMouseDown: Ki(t.onMouseDown, (C) => {
              u ? p.onItemFocus(g) : C.preventDefault();
            }),
            onFocus: Ki(t.onFocus, () => p.onItemFocus(g)),
            onKeyDown: Ki(t.onKeyDown, (C) => {
              if (C.key === "Tab" && C.shiftKey) {
                p.onItemShiftTab();
                return;
              }
              if (C.target !== C.currentTarget) return;
              const N = y3(C, p.orientation, p.dir);
              if (N !== void 0) {
                if (C.metaKey || C.ctrlKey || C.altKey || C.shiftKey) return;
                C.preventDefault();
                let D = _().filter((M) => M.focusable).map((M) => M.ref.current);
                if (N === "last") D.reverse();
                else if (N === "prev" || N === "next") {
                  N === "prev" && D.reverse();
                  const M = D.indexOf(C.currentTarget);
                  D = p.loop ? b3(D, M + 1) : D.slice(M + 1);
                }
                setTimeout(() => L1(D));
              }
            }),
            children: typeof d == "function" ? d({ isCurrentTabStop: y, hasTabStop: E != null }) : d
          }
        )
      }
    );
  }, "RovingFocusGroupItem")
), NG = {
  ArrowLeft: "prev",
  ArrowUp: "prev",
  ArrowRight: "next",
  ArrowDown: "next",
  PageUp: "first",
  Home: "first",
  PageDown: "last",
  End: "last"
};
function g3(e, t) {
  return t !== wG.RTL ? e : e === "ArrowLeft" ? "ArrowRight" : e === "ArrowRight" ? "ArrowLeft" : e;
}
pu(g3, "getDirectionAwareKey");
function y3(e, t, r) {
  const i = g3(e.key, r);
  if (!(t === LE.Vertical && ["ArrowLeft", "ArrowRight"].includes(i)) && !(t === LE.Horizontal && ["ArrowUp", "ArrowDown"].includes(i)))
    return NG[i];
}
pu(y3, "getFocusIntent");
function L1(e, t = !1) {
  const r = document.activeElement;
  for (const i of e)
    if (i === r || (i.focus({ preventScroll: t }), document.activeElement !== r)) return;
}
pu(L1, "focusFirst");
function b3(e, t) {
  return e.map((r, i) => e[(t + i) % e.length]);
}
pu(b3, "wrapArray");
var DG = Object.defineProperty, _3 = (e, t) => DG(e, "name", { value: t, configurable: !0 }), k1 = {
  Horizontal: "horizontal",
  Vertical: "vertical"
}, kE = k1.Horizontal, jG = Object.values(k1), zG = /* @__PURE__ */ w.forwardRef(
  /* @__PURE__ */ _3(function(t, r) {
    const { decorative: i, orientation: u = kE, ...c } = t, f = x3(u) ? u : kE, d = f === k1.Vertical ? f : void 0, v = i ? { role: "none" } : { "aria-orientation": d, role: "separator" };
    return /* @__PURE__ */ U.jsx(
      Bo.div,
      {
        "data-orientation": f,
        ...v,
        ...c,
        ref: r
      }
    );
  }, "Separator")
);
function x3(e) {
  return jG.includes(e);
}
_3(x3, "isValidOrientation");
var RG = Object.defineProperty, PG = (e, t) => RG(e, "name", { value: t, configurable: !0 }), UG = "Toggle", IG = /* @__PURE__ */ w.forwardRef(
  /* @__PURE__ */ PG(function(t, r) {
    const { pressed: i, defaultPressed: u, onPressedChange: c, ...f } = t, [d, v] = ef({
      prop: i,
      onChange: c,
      defaultProp: u ?? !1,
      caller: UG
    });
    return /* @__PURE__ */ U.jsx(
      Bo.button,
      {
        type: "button",
        "aria-pressed": d,
        "data-state": d ? "on" : "off",
        "data-disabled": t.disabled ? "" : void 0,
        ...f,
        ref: r,
        onClick: Ki(t.onClick, () => {
          t.disabled || v(!d);
        })
      }
    );
  }, "Toggle")
), LG = Object.defineProperty, Ji = (e, t) => LG(e, "name", { value: t, configurable: !0 }), ec = "ToggleGroup", Ms = {
  Single: "single",
  Multiple: "multiple"
}, [S3, WY] = /* @__PURE__ */ Js(ec, [
  p3
]), w3 = p3(), kG = /* @__PURE__ */ w.forwardRef(/* @__PURE__ */ Ji(function(t, r) {
  const { type: i, ...u } = t;
  if (i === Ms.Single) {
    const c = u;
    return /* @__PURE__ */ U.jsx(HG, { role: "radiogroup", ...c, ref: r });
  }
  if (i === Ms.Multiple) {
    const c = u;
    return /* @__PURE__ */ U.jsx(BG, { role: "toolbar", ...c, ref: r });
  }
  throw new Error(`Missing prop \`type\` expected on \`${ec}\``);
}, "ToggleGroup")), [O3, E3] = S3(ec), HG = /* @__PURE__ */ w.forwardRef(/* @__PURE__ */ Ji(function(t, r) {
  const {
    value: i,
    defaultValue: u,
    onValueChange: c = /* @__PURE__ */ Ji(() => {
    }, "onValueChange"),
    ...f
  } = t, [d, v] = ef({
    prop: i,
    defaultProp: u ?? "",
    onChange: c,
    caller: ec
  });
  return /* @__PURE__ */ U.jsx(
    O3,
    {
      scope: t.__scopeToggleGroup,
      type: Ms.Single,
      value: w.useMemo(() => d ? [d] : [], [d]),
      onItemActivate: v,
      onItemDeactivate: w.useCallback(() => v(""), [v]),
      children: /* @__PURE__ */ U.jsx(A3, { ...f, ref: r })
    }
  );
}, "ToggleGroupImplSingle")), BG = /* @__PURE__ */ w.forwardRef(/* @__PURE__ */ Ji(function(t, r) {
  const {
    value: i,
    defaultValue: u,
    onValueChange: c = /* @__PURE__ */ Ji(() => {
    }, "onValueChange"),
    ...f
  } = t, [d, v] = ef({
    prop: i,
    defaultProp: u ?? [],
    onChange: c,
    caller: ec
  }), m = w.useCallback(
    (p) => v((y = []) => [...y, p]),
    [v]
  ), g = w.useCallback(
    (p) => v((y = []) => y.filter((_) => _ !== p)),
    [v]
  );
  return /* @__PURE__ */ U.jsx(
    O3,
    {
      scope: t.__scopeToggleGroup,
      type: Ms.Multiple,
      value: d,
      onItemActivate: m,
      onItemDeactivate: g,
      children: /* @__PURE__ */ U.jsx(A3, { ...f, ref: r })
    }
  );
}, "ToggleGroupImplMultiple")), [$G, qG] = S3(ec), A3 = /* @__PURE__ */ w.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ Ji(function(t, r) {
    const {
      __scopeToggleGroup: i,
      disabled: u = !1,
      rovingFocus: c = !0,
      orientation: f,
      dir: d,
      loop: v = !0,
      ...m
    } = t, g = w3(i), p = U1(d), y = { dir: p, ...m };
    return /* @__PURE__ */ U.jsx($G, { scope: i, rovingFocus: c, disabled: u, children: c ? /* @__PURE__ */ U.jsx(
      AG,
      {
        asChild: !0,
        ...g,
        orientation: f,
        dir: p,
        loop: v,
        children: /* @__PURE__ */ U.jsx(Bo.div, { ...y, ref: r })
      }
    ) : /* @__PURE__ */ U.jsx(Bo.div, { ...y, ref: r }) });
  }, "ToggleGroupImpl")
), Gg = "ToggleGroupItem", GG = /* @__PURE__ */ w.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ Ji(function(t, r) {
    const i = E3(Gg, t.__scopeToggleGroup), u = qG(Gg, t.__scopeToggleGroup), c = w3(t.__scopeToggleGroup), f = i.value.includes(t.value), d = u.disabled || t.disabled, v = { ...t, pressed: f, disabled: d }, m = w.useRef(null);
    return u.rovingFocus ? /* @__PURE__ */ U.jsx(
      MG,
      {
        asChild: !0,
        ...c,
        focusable: !d,
        active: f,
        ref: m,
        children: /* @__PURE__ */ U.jsx(HE, { ...v, ref: r })
      }
    ) : /* @__PURE__ */ U.jsx(HE, { ...v, ref: r });
  }, "ToggleGroupItem")
), HE = /* @__PURE__ */ w.forwardRef(
  // blank line to reduce diff noise
  /* @__PURE__ */ Ji(function(t, r) {
    const { __scopeToggleGroup: i, value: u, ...c } = t, f = E3(Gg, i), d = { role: "radio", "aria-checked": t.pressed, "aria-pressed": void 0 }, v = f.type === Ms.Single ? d : void 0;
    return /* @__PURE__ */ U.jsx(
      IG,
      {
        ...v,
        ...c,
        ref: r,
        onPressedChange: (m) => {
          m ? f.onItemActivate(u) : f.onItemDeactivate(u);
        }
      }
    );
  }, "ToggleGroupItemImpl")
);
const YG = z0(
  "group/badge inline-flex h-5 w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-4xl border border-transparent px-2 py-0.5 text-xs font-medium whitespace-nowrap transition-all focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 [&>svg]:pointer-events-none [&>svg]:size-3!",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground [a]:hover:bg-primary/80",
        secondary: "bg-secondary text-secondary-foreground [a]:hover:bg-secondary/80",
        destructive: "bg-destructive/10 text-destructive focus-visible:ring-destructive/20 dark:bg-destructive/20 dark:focus-visible:ring-destructive/40 [a]:hover:bg-destructive/20",
        outline: "border-border text-foreground [a]:hover:bg-muted [a]:hover:text-muted-foreground",
        ghost: "hover:bg-muted hover:text-muted-foreground dark:hover:bg-muted/50",
        link: "text-primary underline-offset-4 hover:underline"
      }
    },
    defaultVariants: {
      variant: "default"
    }
  }
);
function H1({
  className: e,
  variant: t = "default",
  asChild: r = !1,
  ...i
}) {
  const u = r ? LN : "span";
  return /* @__PURE__ */ U.jsx(
    u,
    {
      "data-slot": "badge",
      "data-variant": t,
      className: Et(YG({ variant: t }), e),
      ...i
    }
  );
}
const VG = z0(
  "group/button inline-flex shrink-0 items-center justify-center rounded-lg border border-transparent bg-clip-padding text-sm font-medium whitespace-nowrap transition-all outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/80",
        outline: "border-border bg-background hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:border-input dark:bg-input/30 dark:hover:bg-input/50",
        secondary: "bg-secondary text-secondary-foreground hover:bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_5%)] aria-expanded:bg-secondary aria-expanded:text-secondary-foreground",
        ghost: "hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:hover:bg-muted/50",
        destructive: "bg-destructive/10 text-destructive hover:bg-destructive/20 focus-visible:border-destructive/40 focus-visible:ring-destructive/20 dark:bg-destructive/20 dark:hover:bg-destructive/30 dark:focus-visible:ring-destructive/40",
        link: "text-primary underline-offset-4 hover:underline"
      },
      size: {
        default: "h-8 gap-1.5 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        xs: "h-6 gap-1 rounded-[min(var(--radius-md),10px)] px-2 text-xs in-data-[slot=button-group]:rounded-lg has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3",
        sm: "h-7 gap-1 rounded-[min(var(--radius-md),12px)] px-2.5 text-[0.8rem] in-data-[slot=button-group]:rounded-lg has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-9 gap-1.5 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        icon: "size-8",
        "icon-xs": "size-6 rounded-[min(var(--radius-md),10px)] in-data-[slot=button-group]:rounded-lg [&_svg:not([class*='size-'])]:size-3",
        "icon-sm": "size-7 rounded-[min(var(--radius-md),12px)] in-data-[slot=button-group]:rounded-lg",
        "icon-lg": "size-9"
      }
    },
    defaultVariants: {
      variant: "default",
      size: "default"
    }
  }
);
function $i({
  className: e,
  variant: t = "default",
  size: r = "default",
  asChild: i = !1,
  ...u
}) {
  const c = i ? LN : "button";
  return /* @__PURE__ */ U.jsx(
    c,
    {
      "data-slot": "button",
      "data-variant": t,
      "data-size": r,
      className: Et(VG({ variant: t, size: r, className: e })),
      ...u
    }
  );
}
function U0({
  className: e,
  size: t = "default",
  ...r
}) {
  return /* @__PURE__ */ U.jsx(
    "div",
    {
      "data-slot": "card",
      "data-size": t,
      className: Et(
        "group/card flex flex-col gap-(--card-spacing) overflow-hidden rounded-xl bg-card py-(--card-spacing) text-sm text-card-foreground ring-1 ring-foreground/10 [--card-spacing:--spacing(4)] has-data-[slot=card-footer]:pb-0 has-[>img:first-child]:pt-0 data-[size=sm]:[--card-spacing:--spacing(3)] data-[size=sm]:has-data-[slot=card-footer]:pb-0 *:[img:first-child]:rounded-t-xl *:[img:last-child]:rounded-b-xl",
        e
      ),
      ...r
    }
  );
}
function I0({ className: e, ...t }) {
  return /* @__PURE__ */ U.jsx(
    "div",
    {
      "data-slot": "card-header",
      className: Et(
        "group/card-header @container/card-header grid auto-rows-min items-start gap-1 rounded-t-xl px-(--card-spacing) has-data-[slot=card-action]:grid-cols-[1fr_auto] has-data-[slot=card-description]:grid-rows-[auto_auto] [.border-b]:pb-(--card-spacing)",
        e
      ),
      ...t
    }
  );
}
function L0({ className: e, ...t }) {
  return /* @__PURE__ */ U.jsx(
    "div",
    {
      "data-slot": "card-title",
      className: Et(
        "text-base leading-snug font-medium group-data-[size=sm]/card:text-sm",
        e
      ),
      ...t
    }
  );
}
function k0({ className: e, ...t }) {
  return /* @__PURE__ */ U.jsx(
    "div",
    {
      "data-slot": "card-description",
      className: Et("text-sm text-muted-foreground", e),
      ...t
    }
  );
}
function T3({ className: e, ...t }) {
  return /* @__PURE__ */ U.jsx(
    "div",
    {
      "data-slot": "card-action",
      className: Et(
        "col-start-2 row-span-2 row-start-1 self-start justify-self-end",
        e
      ),
      ...t
    }
  );
}
function H0({ className: e, ...t }) {
  return /* @__PURE__ */ U.jsx(
    "div",
    {
      "data-slot": "card-content",
      className: Et("px-(--card-spacing)", e),
      ...t
    }
  );
}
const KG = { light: "", dark: ".dark" }, XG = { width: 320, height: 200 }, ZG = w.createContext(null);
function QG({
  id: e,
  className: t,
  children: r,
  config: i,
  initialDimension: u = XG,
  ...c
}) {
  const f = w.useId(), d = `chart-${e ?? f.replace(/:/g, "")}`;
  return /* @__PURE__ */ U.jsx(ZG.Provider, { value: { config: i }, children: /* @__PURE__ */ U.jsxs(
    "div",
    {
      "data-slot": "chart",
      "data-chart": d,
      className: Et(
        "flex aspect-video justify-center text-xs [&_.recharts-cartesian-axis-tick_text]:fill-muted-foreground [&_.recharts-cartesian-grid_line[stroke='#ccc']]:stroke-border/50 [&_.recharts-curve.recharts-tooltip-cursor]:stroke-border [&_.recharts-dot[stroke='#fff']]:stroke-transparent [&_.recharts-layer]:outline-hidden [&_.recharts-polar-grid_[stroke='#ccc']]:stroke-border [&_.recharts-radial-bar-background-sector]:fill-muted [&_.recharts-rectangle.recharts-tooltip-cursor]:fill-muted [&_.recharts-reference-line_[stroke='#ccc']]:stroke-border [&_.recharts-sector]:outline-hidden [&_.recharts-sector[stroke='#fff']]:stroke-transparent [&_.recharts-surface]:outline-hidden",
        t
      ),
      ...c,
      children: [
        /* @__PURE__ */ U.jsx(FG, { id: d, config: i }),
        /* @__PURE__ */ U.jsx(
          O6,
          {
            initialDimension: u,
            children: r
          }
        )
      ]
    }
  ) });
}
const FG = ({ id: e, config: t }) => {
  const r = Object.entries(t).filter(
    ([, i]) => i.theme ?? i.color
  );
  return r.length ? /* @__PURE__ */ U.jsx(
    "style",
    {
      dangerouslySetInnerHTML: {
        __html: Object.entries(KG).map(
          ([i, u]) => `
${u} [data-chart=${e}] {
${r.map(([c, f]) => {
            const d = f.theme?.[i] ?? f.color;
            return d ? `  --color-${c}: ${d};` : null;
          }).join(`
`)}
}
`
        ).join(`
`)
      }
    }
  ) : null;
};
function JG({ className: e, ...t }) {
  return /* @__PURE__ */ U.jsx(
    "div",
    {
      "data-slot": "empty",
      className: Et(
        "flex w-full min-w-0 flex-1 flex-col items-center justify-center gap-4 rounded-xl border-dashed p-6 text-center text-balance",
        e
      ),
      ...t
    }
  );
}
function WG({ className: e, ...t }) {
  return /* @__PURE__ */ U.jsx(
    "div",
    {
      "data-slot": "empty-header",
      className: Et("flex max-w-sm flex-col items-center gap-2", e),
      ...t
    }
  );
}
const eY = z0(
  "mb-2 flex shrink-0 items-center justify-center [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-transparent",
        icon: "flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-foreground [&_svg:not([class*='size-'])]:size-4"
      }
    },
    defaultVariants: {
      variant: "default"
    }
  }
);
function tY({
  className: e,
  variant: t = "default",
  ...r
}) {
  return /* @__PURE__ */ U.jsx(
    "div",
    {
      "data-slot": "empty-icon",
      "data-variant": t,
      className: Et(eY({ variant: t, className: e })),
      ...r
    }
  );
}
function nY({ className: e, ...t }) {
  return /* @__PURE__ */ U.jsx(
    "div",
    {
      "data-slot": "empty-title",
      className: Et(
        "text-sm font-medium tracking-tight",
        e
      ),
      ...t
    }
  );
}
function rY({ className: e, ...t }) {
  return /* @__PURE__ */ U.jsx(
    "div",
    {
      "data-slot": "empty-description",
      className: Et(
        "text-sm/relaxed text-muted-foreground [&>a]:underline [&>a]:underline-offset-4 [&>a:hover]:text-primary",
        e
      ),
      ...t
    }
  );
}
function C3({
  className: e,
  orientation: t = "horizontal",
  decorative: r = !0,
  ...i
}) {
  return /* @__PURE__ */ U.jsx(
    zG,
    {
      "data-slot": "separator",
      decorative: r,
      orientation: t,
      className: Et(
        "shrink-0 bg-border data-horizontal:h-px data-horizontal:w-full data-vertical:w-px data-vertical:self-stretch",
        e
      ),
      ...i
    }
  );
}
function aY({ className: e, ...t }) {
  return /* @__PURE__ */ U.jsx(
    "div",
    {
      "data-slot": "table-container",
      className: "relative w-full overflow-x-auto",
      children: /* @__PURE__ */ U.jsx(
        "table",
        {
          "data-slot": "table",
          className: Et("w-full caption-bottom text-sm", e),
          ...t
        }
      )
    }
  );
}
function iY({ className: e, ...t }) {
  return /* @__PURE__ */ U.jsx(
    "thead",
    {
      "data-slot": "table-header",
      className: Et("[&_tr]:border-b", e),
      ...t
    }
  );
}
function lY({ className: e, ...t }) {
  return /* @__PURE__ */ U.jsx(
    "tbody",
    {
      "data-slot": "table-body",
      className: Et("[&_tr:last-child]:border-0", e),
      ...t
    }
  );
}
function BE({ className: e, ...t }) {
  return /* @__PURE__ */ U.jsx(
    "tr",
    {
      "data-slot": "table-row",
      className: Et(
        "border-b transition-colors hover:bg-muted/50 has-aria-expanded:bg-muted/50 data-[state=selected]:bg-muted",
        e
      ),
      ...t
    }
  );
}
function $d({ className: e, ...t }) {
  return /* @__PURE__ */ U.jsx(
    "th",
    {
      "data-slot": "table-head",
      className: Et(
        "h-10 px-2 text-left align-middle font-medium whitespace-nowrap text-foreground [&:has([role=checkbox])]:pr-0",
        e
      ),
      ...t
    }
  );
}
function qd({ className: e, ...t }) {
  return /* @__PURE__ */ U.jsx(
    "td",
    {
      "data-slot": "table-cell",
      className: Et(
        "p-2 align-middle whitespace-nowrap [&:has([role=checkbox])]:pr-0",
        e
      ),
      ...t
    }
  );
}
const uY = z0(
  "group/toggle inline-flex items-center justify-center gap-1 rounded-lg text-sm font-medium whitespace-nowrap transition-all outline-none hover:bg-muted hover:text-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 aria-pressed:bg-muted data-[state=on]:bg-muted dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-transparent",
        outline: "border border-input bg-transparent hover:bg-muted"
      },
      size: {
        default: "h-8 min-w-8 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        sm: "h-7 min-w-7 rounded-[min(var(--radius-md),12px)] px-2.5 text-[0.8rem] has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-9 min-w-9 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2"
      }
    },
    defaultVariants: {
      variant: "default",
      size: "default"
    }
  }
), M3 = w.createContext({
  size: "default",
  variant: "default",
  spacing: 2,
  orientation: "horizontal"
});
function oY({
  className: e,
  variant: t,
  size: r,
  spacing: i = 2,
  orientation: u = "horizontal",
  children: c,
  ...f
}) {
  return /* @__PURE__ */ U.jsx(
    kG,
    {
      "data-slot": "toggle-group",
      "data-variant": t,
      "data-size": r,
      "data-spacing": i,
      "data-orientation": u,
      style: { "--gap": i },
      className: Et(
        "group/toggle-group flex w-fit flex-row items-center gap-[--spacing(var(--gap))] rounded-lg data-[size=sm]:rounded-[min(var(--radius-md),10px)] data-vertical:flex-col data-vertical:items-stretch",
        e
      ),
      ...f,
      children: /* @__PURE__ */ U.jsx(
        M3.Provider,
        {
          value: { variant: t, size: r, spacing: i, orientation: u },
          children: c
        }
      )
    }
  );
}
function Jp({
  className: e,
  children: t,
  variant: r = "default",
  size: i = "default",
  ...u
}) {
  const c = w.useContext(M3);
  return /* @__PURE__ */ U.jsx(
    GG,
    {
      "data-slot": "toggle-group-item",
      "data-variant": c.variant || r,
      "data-size": c.size || i,
      "data-spacing": c.spacing,
      className: Et(
        "shrink-0 group-data-[spacing=0]/toggle-group:rounded-none group-data-[spacing=0]/toggle-group:px-2 focus:z-10 focus-visible:z-10 group-data-[spacing=0]/toggle-group:has-data-[icon=inline-end]:pr-1.5 group-data-[spacing=0]/toggle-group:has-data-[icon=inline-start]:pl-1.5 group-data-horizontal/toggle-group:data-[spacing=0]:first:rounded-l-lg group-data-vertical/toggle-group:data-[spacing=0]:first:rounded-t-lg group-data-horizontal/toggle-group:data-[spacing=0]:last:rounded-r-lg group-data-vertical/toggle-group:data-[spacing=0]:last:rounded-b-lg group-data-horizontal/toggle-group:data-[spacing=0]:data-[variant=outline]:border-l-0 group-data-vertical/toggle-group:data-[spacing=0]:data-[variant=outline]:border-t-0 group-data-horizontal/toggle-group:data-[spacing=0]:data-[variant=outline]:first:border-l group-data-vertical/toggle-group:data-[spacing=0]:data-[variant=outline]:first:border-t",
        uY({
          variant: c.variant || r,
          size: c.size || i
        }),
        e
      ),
      ...u,
      children: t
    }
  );
}
const _a = new Intl.NumberFormat("en-IN"), N3 = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }), cY = new Intl.NumberFormat("en-IN", { style: "percent", maximumFractionDigits: 1 }), sY = new Intl.DateTimeFormat("en-IN", {
  weekday: "long",
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC"
}), fY = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC"
});
function Kh(e, t = fY) {
  return t.format(/* @__PURE__ */ new Date(e + "T00:00:00Z"));
}
function Gd({ title: e, value: t, note: r, href: i, icon: u }) {
  return /* @__PURE__ */ U.jsx("a", { href: i, "data-route": "", className: "lv-metric block min-w-0 rounded-xl text-inherit no-underline", "aria-label": e + ": " + t, children: /* @__PURE__ */ U.jsxs(U0, { className: "h-full", children: [
    /* @__PURE__ */ U.jsxs(I0, { children: [
      /* @__PURE__ */ U.jsx("div", { className: "lv-metric-icon", children: /* @__PURE__ */ U.jsx(u, { "aria-hidden": "true" }) }),
      /* @__PURE__ */ U.jsx(T3, { children: /* @__PURE__ */ U.jsx(Cj, { className: "size-4 text-muted-foreground", "aria-hidden": "true" }) })
    ] }),
    /* @__PURE__ */ U.jsxs(H0, { className: "grid gap-1", children: [
      /* @__PURE__ */ U.jsx(L0, { className: "text-sm", children: e }),
      /* @__PURE__ */ U.jsx("span", { className: "lv-metric-number", children: t }),
      /* @__PURE__ */ U.jsx(k0, { children: r })
    ] })
  ] }) });
}
const dY = {
  active: { label: "Active", color: "var(--lv-chart-active)" },
  other: { label: "Other", color: "var(--lv-chart-other)" }
};
function hY({ active: e, total: t }) {
  const r = Math.max(0, t - e), i = [
    { name: "active", value: e, fill: "var(--color-active)" },
    { name: "other", value: t ? r : 1, fill: "var(--color-other)" }
  ];
  return /* @__PURE__ */ U.jsxs(U0, { className: "lv-membership h-full", children: [
    /* @__PURE__ */ U.jsxs(I0, { children: [
      /* @__PURE__ */ U.jsx(L0, { children: /* @__PURE__ */ U.jsx("h2", { children: "Membership Overview" }) }),
      /* @__PURE__ */ U.jsx(k0, { children: "Registered members by membership status" })
    ] }),
    /* @__PURE__ */ U.jsxs(H0, { className: "lv-membership-body", children: [
      /* @__PURE__ */ U.jsxs("div", { className: "lv-membership-visual", children: [
        /* @__PURE__ */ U.jsx(QG, { config: dY, className: "h-full w-full", "aria-hidden": "true", children: /* @__PURE__ */ U.jsx(uq, { accessibilityLayer: !1, children: /* @__PURE__ */ U.jsx(
          dN,
          {
            data: i,
            dataKey: "value",
            nameKey: "name",
            innerRadius: "76%",
            outerRadius: "98%",
            startAngle: 90,
            endAngle: -270,
            cornerRadius: 5,
            paddingAngle: e && r ? 4 : 0,
            stroke: "none",
            isAnimationActive: !1
          }
        ) }) }),
        /* @__PURE__ */ U.jsxs("div", { className: "lv-membership-value", children: [
          /* @__PURE__ */ U.jsx("strong", { children: cY.format(t ? e / t : 0) }),
          /* @__PURE__ */ U.jsx("span", { children: "active" })
        ] })
      ] }),
      /* @__PURE__ */ U.jsxs("dl", { className: "lv-membership-legend min-w-0", children: [
        /* @__PURE__ */ U.jsxs("div", { children: [
          /* @__PURE__ */ U.jsxs("dt", { children: [
            /* @__PURE__ */ U.jsx("span", { "data-series": "active" }),
            "Active members"
          ] }),
          /* @__PURE__ */ U.jsx("dd", { children: _a.format(e) })
        ] }),
        /* @__PURE__ */ U.jsx(C3, { className: "h-px w-full" }),
        /* @__PURE__ */ U.jsxs("div", { children: [
          /* @__PURE__ */ U.jsxs("dt", { children: [
            /* @__PURE__ */ U.jsx("span", { "data-series": "other" }),
            "Other members"
          ] }),
          /* @__PURE__ */ U.jsx("dd", { children: _a.format(r) })
        ] })
      ] })
    ] })
  ] });
}
function vY(e) {
  const t = Math.max(0, e.renewalCount - e.overdue);
  return /* @__PURE__ */ U.jsxs(U0, { className: "h-full", children: [
    /* @__PURE__ */ U.jsxs(I0, { children: [
      /* @__PURE__ */ U.jsx(L0, { children: /* @__PURE__ */ U.jsx("h2", { children: "Renewals & Access" }) }),
      /* @__PURE__ */ U.jsx(k0, { children: "Membership follow-up and software access" })
    ] }),
    /* @__PURE__ */ U.jsxs(H0, { className: "grid gap-3", children: [
      /* @__PURE__ */ U.jsxs("div", { className: "lv-operation", children: [
        /* @__PURE__ */ U.jsx("span", { className: "lv-operation-icon", children: /* @__PURE__ */ U.jsx(Rj, { "aria-hidden": "true" }) }),
        /* @__PURE__ */ U.jsxs("div", { children: [
          /* @__PURE__ */ U.jsxs("h3", { children: [
            _a.format(e.overdue),
            " overdue ",
            e.overdue === 1 ? "renewal" : "renewals"
          ] }),
          /* @__PURE__ */ U.jsxs("p", { className: "text-muted-foreground", children: [
            _a.format(t),
            " due within 7 days"
          ] })
        ] }),
        /* @__PURE__ */ U.jsx($i, { asChild: !0, size: "sm", variant: "outline", children: /* @__PURE__ */ U.jsx("a", { href: e.overdue ? e.overdueHref : e.renewalsHref, "data-route": "", children: e.overdue ? "Review Overdue" : "View Renewals" }) })
      ] }),
      /* @__PURE__ */ U.jsx(C3, { className: "h-px w-full" }),
      /* @__PURE__ */ U.jsxs("div", { className: "lv-operation", children: [
        /* @__PURE__ */ U.jsx("span", { className: "lv-operation-icon", children: /* @__PURE__ */ U.jsx(Uj, { "aria-hidden": "true" }) }),
        /* @__PURE__ */ U.jsxs("div", { children: [
          /* @__PURE__ */ U.jsx("h3", { children: e.packageName }),
          e.accessEnd && /* @__PURE__ */ U.jsxs("p", { className: "text-muted-foreground", children: [
            "Access ends ",
            Kh(e.accessEnd)
          ] })
        ] }),
        /* @__PURE__ */ U.jsxs(H1, { variant: "outline", children: [
          /* @__PURE__ */ U.jsx(jj, { "aria-hidden": "true" }),
          " Active"
        ] })
      ] })
    ] })
  ] });
}
function mY(e) {
  return e ? e === -1 ? "Expired yesterday" : e < 0 ? `${-e} days overdue` : `In ${e} ${e === 1 ? "day" : "days"}` : "Ends today";
}
function pY({ records: e, href: t, total: r, overdue: i }) {
  const [u, c] = w.useState("all"), f = e.filter((m) => u === "all" || (u === "overdue" ? m.days < 0 : m.days >= 0)).slice(0, 8), d = u === "overdue" ? i : u === "upcoming" ? r - i : r, v = u === "overdue" ? "overdue" : u === "upcoming" ? "due soon" : "";
  return /* @__PURE__ */ U.jsxs(U0, { className: "lv-renewal-card", children: [
    /* @__PURE__ */ U.jsxs(I0, { children: [
      /* @__PURE__ */ U.jsx(L0, { children: /* @__PURE__ */ U.jsx("h2", { children: "Renewal Queue" }) }),
      /* @__PURE__ */ U.jsx(k0, { children: "Memberships that have expired or end within 7 days" }),
      /* @__PURE__ */ U.jsx(T3, { children: /* @__PURE__ */ U.jsx($i, { asChild: !0, variant: "outline", size: "sm", children: /* @__PURE__ */ U.jsxs("a", { href: t, "data-route": "", children: [
        "View All Renewals ",
        /* @__PURE__ */ U.jsx(Tj, { "data-icon": "inline-end", "aria-hidden": "true" })
      ] }) }) })
    ] }),
    /* @__PURE__ */ U.jsxs(H0, { className: "grid gap-4", children: [
      /* @__PURE__ */ U.jsxs("div", { className: "lv-queue-toolbar", children: [
        /* @__PURE__ */ U.jsxs(
          oY,
          {
            type: "single",
            value: u,
            onValueChange: (m) => {
              m && c(m);
            },
            variant: "outline",
            size: "sm",
            spacing: 2,
            "aria-label": "Filter renewal queue",
            children: [
              /* @__PURE__ */ U.jsx(Jp, { value: "all", children: "All" }),
              /* @__PURE__ */ U.jsx(Jp, { value: "overdue", children: "Overdue" }),
              /* @__PURE__ */ U.jsx(Jp, { value: "upcoming", children: "Due Soon" })
            ]
          }
        ),
        /* @__PURE__ */ U.jsxs("p", { role: "status", className: "text-xs text-muted-foreground", children: [
          f.length < d ? `Showing ${_a.format(f.length)} of ${_a.format(d)} renewals` : `${_a.format(d)} ${d === 1 ? "renewal" : "renewals"}`,
          v ? ` · ${v}` : ""
        ] })
      ] }),
      f.length ? /* @__PURE__ */ U.jsx("div", { className: "lv-renewal-table", children: /* @__PURE__ */ U.jsxs(aY, { role: "table", "aria-label": "Membership renewals", children: [
        /* @__PURE__ */ U.jsx(iY, { role: "rowgroup", children: /* @__PURE__ */ U.jsxs(BE, { role: "row", children: [
          /* @__PURE__ */ U.jsx($d, { scope: "col", children: "Member" }),
          /* @__PURE__ */ U.jsx($d, { scope: "col", children: "Expiry" }),
          /* @__PURE__ */ U.jsx($d, { scope: "col", className: "text-right", children: "Balance" }),
          /* @__PURE__ */ U.jsx($d, { scope: "col", children: "Actions" })
        ] }) }),
        /* @__PURE__ */ U.jsx(lY, { role: "rowgroup", children: f.map((m) => /* @__PURE__ */ U.jsxs(BE, { role: "row", children: [
          /* @__PURE__ */ U.jsxs(qd, { role: "cell", className: "lv-renewal-member", children: [
            /* @__PURE__ */ U.jsx("a", { className: "lv-member-link", href: m.href, "data-route": "", children: m.name }),
            /* @__PURE__ */ U.jsxs("span", { className: "lv-renewal-meta", children: [
              m.code && /* @__PURE__ */ U.jsx("span", { translate: "no", children: m.code }),
              /* @__PURE__ */ U.jsx("span", { children: m.contact ? `Last contact: ${m.contact}` : "No contact logged" })
            ] }),
            m.followUp && /* @__PURE__ */ U.jsxs("span", { className: "lv-renewal-follow-up", children: [
              "Follow-up ",
              Kh(m.followUp)
            ] })
          ] }),
          /* @__PURE__ */ U.jsxs(qd, { role: "cell", className: "lv-renewal-expiry", children: [
            /* @__PURE__ */ U.jsx("div", { className: "flex flex-wrap items-center gap-2", children: /* @__PURE__ */ U.jsx(H1, { variant: m.days < 0 ? "destructive" : "secondary", "data-urgency": m.days <= 0 ? "urgent" : "upcoming", children: m.days < 0 ? "Expired" : m.days === 0 ? "Due Today" : "Due Soon" }) }),
            /* @__PURE__ */ U.jsxs("span", { className: "lv-renewal-meta", children: [
              /* @__PURE__ */ U.jsx("time", { dateTime: m.expiry, children: Kh(m.expiry) }),
              /* @__PURE__ */ U.jsx("span", { children: mY(m.days) })
            ] })
          ] }),
          /* @__PURE__ */ U.jsxs(qd, { role: "cell", className: "lv-renewal-amount text-right", children: [
            /* @__PURE__ */ U.jsx("span", { className: "lv-mobile-label", "aria-hidden": "true", children: "Balance " }),
            N3.format(m.due / 100)
          ] }),
          /* @__PURE__ */ U.jsx(qd, { role: "cell", className: "lv-renewal-actions", children: /* @__PURE__ */ U.jsxs("div", { className: "lv-renewal-buttons", children: [
            /* @__PURE__ */ U.jsx($i, { type: "button", variant: "outline", size: "sm", "data-action": "term", "data-id": m.id, children: "Renew" }),
            /* @__PURE__ */ U.jsx($i, { type: "button", variant: "ghost", size: "sm", "data-action": "whatsapp", "data-id": m.id, children: "WhatsApp" }),
            /* @__PURE__ */ U.jsx($i, { type: "button", variant: "ghost", size: "sm", "data-action": "contact", "data-id": m.id, children: "Log Contact" }),
            /* @__PURE__ */ U.jsx($i, { type: "button", variant: "ghost", size: "sm", "data-action": "contact_history", "data-id": m.id, children: "History" })
          ] }) })
        ] }, m.id)) })
      ] }) }) : /* @__PURE__ */ U.jsx(JG, { children: /* @__PURE__ */ U.jsxs(WG, { children: [
        /* @__PURE__ */ U.jsx(tY, { variant: "icon", children: /* @__PURE__ */ U.jsx(zj, { "aria-hidden": "true" }) }),
        /* @__PURE__ */ U.jsx(nY, { children: "No matching renewals" }),
        /* @__PURE__ */ U.jsx(rY, { children: "There are no membership expiries to follow up in this view." })
      ] }) })
    ] })
  ] });
}
function gY(e) {
  return /* @__PURE__ */ U.jsxs("div", { className: "loopveil-shadcn", children: [
    /* @__PURE__ */ U.jsxs("header", { className: "lv-overview-header", children: [
      /* @__PURE__ */ U.jsxs("div", { children: [
        /* @__PURE__ */ U.jsxs("div", { className: "lv-overview-date", children: [
          /* @__PURE__ */ U.jsx(Nj, { "aria-hidden": "true" }),
          /* @__PURE__ */ U.jsx("time", { dateTime: e.today, children: Kh(e.today, sY) }),
          /* @__PURE__ */ U.jsx(H1, { variant: "outline", children: e.timezone })
        ] }),
        /* @__PURE__ */ U.jsx("h1", { tabIndex: -1, children: "Gym Overview" }),
        /* @__PURE__ */ U.jsx("p", { children: "Manage today’s check-ins, balances, and renewal follow-ups." })
      ] }),
      /* @__PURE__ */ U.jsxs("div", { className: "flex flex-wrap items-center gap-2", children: [
        /* @__PURE__ */ U.jsxs($i, { type: "button", size: "lg", variant: "outline", "data-action": "visit", children: [
          /* @__PURE__ */ U.jsx(Dj, { "data-icon": "inline-start", "aria-hidden": "true" }),
          " Check In"
        ] }),
        /* @__PURE__ */ U.jsxs($i, { type: "button", size: "lg", "data-action": "member_add", children: [
          /* @__PURE__ */ U.jsx(Pj, { "data-icon": "inline-start", "aria-hidden": "true" }),
          " Add Member"
        ] })
      ] })
    ] }),
    /* @__PURE__ */ U.jsxs("div", { className: "lv-metrics overview-kpis", children: [
      /* @__PURE__ */ U.jsx(Gd, { title: "Total Members", value: _a.format(e.total), note: "Excluding archived records", href: e.membersHref, icon: Lj }),
      /* @__PURE__ */ U.jsx(Gd, { title: "Active Members", value: _a.format(e.active), note: "Valid memberships today", href: e.activeHref, icon: Ij }),
      /* @__PURE__ */ U.jsx(Gd, { title: "Outstanding Dues", value: N3.format(e.due / 100), note: "Unpaid membership balances", href: e.duesHref, icon: kj }),
      /* @__PURE__ */ U.jsx(Gd, { title: "Renewals Due", value: _a.format(e.renewalCount), note: "Overdue or due within 7 days", href: e.renewalsHref, icon: Mj })
    ] }),
    /* @__PURE__ */ U.jsxs("div", { className: "lv-overview-workspace", children: [
      /* @__PURE__ */ U.jsx(pY, { records: e.renewals, href: e.renewalsHref, total: e.renewalCount, overdue: e.overdue }),
      /* @__PURE__ */ U.jsxs("aside", { className: "lv-overview-detail", "aria-label": "Membership and software access", children: [
        /* @__PURE__ */ U.jsx(hY, { active: e.active, total: e.total }),
        /* @__PURE__ */ U.jsx(
          vY,
          {
            overdue: e.overdue,
            renewalCount: e.renewalCount,
            packageName: e.packageName,
            accessEnd: e.accessEnd,
            overdueHref: e.overdueHref,
            renewalsHref: e.renewalsHref
          }
        )
      ] })
    ] })
  ] });
}
let Xh = null;
function eV(e, t) {
  Xh = pj.createRoot(e), Yg.flushSync(() => Xh?.render(/* @__PURE__ */ U.jsx(gY, { ...t })));
}
function tV() {
  Xh?.unmount(), Xh = null;
}
export {
  eV as mount,
  tV as unmount
};
