var q=globalThis,D=q.ShadowRoot&&(q.ShadyCSS===void 0||q.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,pe=Symbol(),ce=new WeakMap,j=class{constructor(e,t,i){if(this._$cssResult$=!0,i!==pe)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=e,this.t=t}get styleSheet(){let e=this.o,t=this.t;if(D&&e===void 0){let i=t!==void 0&&t.length===1;i&&(e=ce.get(t)),e===void 0&&((this.o=e=new CSSStyleSheet).replaceSync(this.cssText),i&&ce.set(t,e))}return e}toString(){return this.cssText}},g=o=>new j(typeof o=="string"?o:o+"",void 0,pe);var ue=(o,e)=>{if(D)o.adoptedStyleSheets=e.map(t=>t instanceof CSSStyleSheet?t:t.styleSheet);else for(let t of e){let i=document.createElement("style"),r=q.litNonce;r!==void 0&&i.setAttribute("nonce",r),i.textContent=t.cssText,o.appendChild(i)}},K=D?o=>o:o=>o instanceof CSSStyleSheet?(e=>{let t="";for(let i of e.cssRules)t+=i.cssText;return g(t)})(o):o;var{is:De,defineProperty:We,getOwnPropertyDescriptor:Ie,getOwnPropertyNames:Ge,getOwnPropertySymbols:Ve,getPrototypeOf:Ze}=Object,W=globalThis,me=W.trustedTypes,Ke=me?me.emptyScript:"",Qe=W.reactiveElementPolyfillSupport,B=(o,e)=>o,Q={toAttribute(o,e){switch(e){case Boolean:o=o?Ke:null;break;case Object:case Array:o=o==null?o:JSON.stringify(o)}return o},fromAttribute(o,e){let t=o;switch(e){case Boolean:t=o!==null;break;case Number:t=o===null?null:Number(o);break;case Object:case Array:try{t=JSON.parse(o)}catch{t=null}}return t}},ve=(o,e)=>!De(o,e),fe={attribute:!0,type:String,converter:Q,reflect:!1,useDefault:!1,hasChanged:ve};Symbol.metadata??=Symbol("metadata"),W.litPropertyMetadata??=new WeakMap;var y=class extends HTMLElement{static addInitializer(e){this._$Ei(),(this.l??=[]).push(e)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(e,t=fe){if(t.state&&(t.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(e)&&((t=Object.create(t)).wrapped=!0),this.elementProperties.set(e,t),!t.noAccessor){let i=Symbol(),r=this.getPropertyDescriptor(e,i,t);r!==void 0&&We(this.prototype,e,r)}}static getPropertyDescriptor(e,t,i){let{get:r,set:n}=Ie(this.prototype,e)??{get(){return this[t]},set(a){this[t]=a}};return{get:r,set(a){let u=r?.call(this);n?.call(this,a),this.requestUpdate(e,u,i)},configurable:!0,enumerable:!0}}static getPropertyOptions(e){return this.elementProperties.get(e)??fe}static _$Ei(){if(this.hasOwnProperty(B("elementProperties")))return;let e=Ze(this);e.finalize(),e.l!==void 0&&(this.l=[...e.l]),this.elementProperties=new Map(e.elementProperties)}static finalize(){if(this.hasOwnProperty(B("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(B("properties"))){let t=this.properties,i=[...Ge(t),...Ve(t)];for(let r of i)this.createProperty(r,t[r])}let e=this[Symbol.metadata];if(e!==null){let t=litPropertyMetadata.get(e);if(t!==void 0)for(let[i,r]of t)this.elementProperties.set(i,r)}this._$Eh=new Map;for(let[t,i]of this.elementProperties){let r=this._$Eu(t,i);r!==void 0&&this._$Eh.set(r,t)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(e){let t=[];if(Array.isArray(e)){let i=new Set(e.flat(1/0).reverse());for(let r of i)t.unshift(K(r))}else e!==void 0&&t.push(K(e));return t}static _$Eu(e,t){let i=t.attribute;return i===!1?void 0:typeof i=="string"?i:typeof e=="string"?e.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(e=>this.enableUpdating=e),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(e=>e(this))}addController(e){(this._$EO??=new Set).add(e),this.renderRoot!==void 0&&this.isConnected&&e.hostConnected?.()}removeController(e){this._$EO?.delete(e)}_$E_(){let e=new Map,t=this.constructor.elementProperties;for(let i of t.keys())this.hasOwnProperty(i)&&(e.set(i,this[i]),delete this[i]);e.size>0&&(this._$Ep=e)}createRenderRoot(){let e=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return ue(e,this.constructor.elementStyles),e}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(e=>e.hostConnected?.())}enableUpdating(e){}disconnectedCallback(){this._$EO?.forEach(e=>e.hostDisconnected?.())}attributeChangedCallback(e,t,i){this._$AK(e,i)}_$ET(e,t){let i=this.constructor.elementProperties.get(e),r=this.constructor._$Eu(e,i);if(r!==void 0&&i.reflect===!0){let n=(i.converter?.toAttribute!==void 0?i.converter:Q).toAttribute(t,i.type);this._$Em=e,n==null?this.removeAttribute(r):this.setAttribute(r,n),this._$Em=null}}_$AK(e,t){let i=this.constructor,r=i._$Eh.get(e);if(r!==void 0&&this._$Em!==r){let n=i.getPropertyOptions(r),a=typeof n.converter=="function"?{fromAttribute:n.converter}:n.converter?.fromAttribute!==void 0?n.converter:Q;this._$Em=r;let u=a.fromAttribute(t,n.type);this[r]=u??this._$Ej?.get(r)??u,this._$Em=null}}requestUpdate(e,t,i,r=!1,n){if(e!==void 0){let a=this.constructor;if(r===!1&&(n=this[e]),i??=a.getPropertyOptions(e),!((i.hasChanged??ve)(n,t)||i.useDefault&&i.reflect&&n===this._$Ej?.get(e)&&!this.hasAttribute(a._$Eu(e,i))))return;this.C(e,t,i)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(e,t,{useDefault:i,reflect:r,wrapped:n},a){i&&!(this._$Ej??=new Map).has(e)&&(this._$Ej.set(e,a??t??this[e]),n!==!0||a!==void 0)||(this._$AL.has(e)||(this.hasUpdated||i||(t=void 0),this._$AL.set(e,t)),r===!0&&this._$Em!==e&&(this._$Eq??=new Set).add(e))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(t){Promise.reject(t)}let e=this.scheduleUpdate();return e!=null&&await e,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[r,n]of this._$Ep)this[r]=n;this._$Ep=void 0}let i=this.constructor.elementProperties;if(i.size>0)for(let[r,n]of i){let{wrapped:a}=n,u=this[r];a!==!0||this._$AL.has(r)||u===void 0||this.C(r,void 0,n,u)}}let e=!1,t=this._$AL;try{e=this.shouldUpdate(t),e?(this.willUpdate(t),this._$EO?.forEach(i=>i.hostUpdate?.()),this.update(t)):this._$EM()}catch(i){throw e=!1,this._$EM(),i}e&&this._$AE(t)}willUpdate(e){}_$AE(e){this._$EO?.forEach(t=>t.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(e)),this.updated(e)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(e){return!0}update(e){this._$Eq&&=this._$Eq.forEach(t=>this._$ET(t,this[t])),this._$EM()}updated(e){}firstUpdated(e){}};y.elementStyles=[],y.shadowRootOptions={mode:"open"},y[B("elementProperties")]=new Map,y[B("finalized")]=new Map,Qe?.({ReactiveElement:y}),(W.reactiveElementVersions??=[]).push("2.1.2");var oe=globalThis,$e=o=>o,I=oe.trustedTypes,be=I?I.createPolicy("lit-html",{createHTML:o=>o}):void 0,Ae="$lit$",w=`lit$${Math.random().toFixed(9).slice(2)}$`,_e="?"+w,Je=`<${_e}>`,E=document,N=()=>E.createComment(""),F=o=>o===null||typeof o!="object"&&typeof o!="function",re=Array.isArray,Xe=o=>re(o)||typeof o?.[Symbol.iterator]=="function",J=`[ 	
\f\r]`,T=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,ge=/-->/g,ye=/>/g,_=RegExp(`>|${J}(?:([^\\s"'>=/]+)(${J}*=${J}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),ze=/'/g,xe=/"/g,Se=/^(?:script|style|textarea|title)$/i,ne=o=>(e,...t)=>({_$litType$:o,strings:e,values:t}),z=ne(1),ae=ne(2),$t=ne(3),H=Symbol.for("lit-noChange"),p=Symbol.for("lit-nothing"),we=new WeakMap,S=E.createTreeWalker(E,129);function Ee(o,e){if(!re(o)||!o.hasOwnProperty("raw"))throw Error("invalid template strings array");return be!==void 0?be.createHTML(e):e}var Ye=(o,e)=>{let t=o.length-1,i=[],r,n=e===2?"<svg>":e===3?"<math>":"",a=T;for(let u=0;u<t;u++){let s=o[u],m,f,c=-1,b=0;for(;b<s.length&&(a.lastIndex=b,f=a.exec(s),f!==null);)b=a.lastIndex,a===T?f[1]==="!--"?a=ge:f[1]!==void 0?a=ye:f[2]!==void 0?(Se.test(f[2])&&(r=RegExp("</"+f[2],"g")),a=_):f[3]!==void 0&&(a=_):a===_?f[0]===">"?(a=r??T,c=-1):f[1]===void 0?c=-2:(c=a.lastIndex-f[2].length,m=f[1],a=f[3]===void 0?_:f[3]==='"'?xe:ze):a===xe||a===ze?a=_:a===ge||a===ye?a=T:(a=_,r=void 0);let x=a===_&&o[u+1].startsWith("/>")?" ":"";n+=a===T?s+Je:c>=0?(i.push(m),s.slice(0,c)+Ae+s.slice(c)+w+x):s+w+(c===-2?u:x)}return[Ee(o,n+(o[t]||"<?>")+(e===2?"</svg>":e===3?"</math>":"")),i]},R=class o{constructor({strings:e,_$litType$:t},i){let r;this.parts=[];let n=0,a=0,u=e.length-1,s=this.parts,[m,f]=Ye(e,t);if(this.el=o.createElement(m,i),S.currentNode=this.el.content,t===2||t===3){let c=this.el.content.firstChild;c.replaceWith(...c.childNodes)}for(;(r=S.nextNode())!==null&&s.length<u;){if(r.nodeType===1){if(r.hasAttributes())for(let c of r.getAttributeNames())if(c.endsWith(Ae)){let b=f[a++],x=r.getAttribute(c).split(w),U=/([.?@])?(.*)/.exec(b);s.push({type:1,index:n,name:U[2],strings:x,ctor:U[1]==="."?Y:U[1]==="?"?ee:U[1]==="@"?te:k}),r.removeAttribute(c)}else c.startsWith(w)&&(s.push({type:6,index:n}),r.removeAttribute(c));if(Se.test(r.tagName)){let c=r.textContent.split(w),b=c.length-1;if(b>0){r.textContent=I?I.emptyScript:"";for(let x=0;x<b;x++)r.append(c[x],N()),S.nextNode(),s.push({type:2,index:++n});r.append(c[b],N())}}}else if(r.nodeType===8)if(r.data===_e)s.push({type:2,index:n});else{let c=-1;for(;(c=r.data.indexOf(w,c+1))!==-1;)s.push({type:7,index:n}),c+=w.length-1}n++}}static createElement(e,t){let i=E.createElement("template");return i.innerHTML=e,i}};function P(o,e,t=o,i){if(e===H)return e;let r=i!==void 0?t._$Co?.[i]:t._$Cl,n=F(e)?void 0:e._$litDirective$;return r?.constructor!==n&&(r?._$AO?.(!1),n===void 0?r=void 0:(r=new n(o),r._$AT(o,t,i)),i!==void 0?(t._$Co??=[])[i]=r:t._$Cl=r),r!==void 0&&(e=P(o,r._$AS(o,e.values),r,i)),e}var X=class{constructor(e,t){this._$AV=[],this._$AN=void 0,this._$AD=e,this._$AM=t}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(e){let{el:{content:t},parts:i}=this._$AD,r=(e?.creationScope??E).importNode(t,!0);S.currentNode=r;let n=S.nextNode(),a=0,u=0,s=i[0];for(;s!==void 0;){if(a===s.index){let m;s.type===2?m=new O(n,n.nextSibling,this,e):s.type===1?m=new s.ctor(n,s.name,s.strings,this,e):s.type===6&&(m=new ie(n,this,e)),this._$AV.push(m),s=i[++u]}a!==s?.index&&(n=S.nextNode(),a++)}return S.currentNode=E,r}p(e){let t=0;for(let i of this._$AV)i!==void 0&&(i.strings!==void 0?(i._$AI(e,i,t),t+=i.strings.length-2):i._$AI(e[t])),t++}},O=class o{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(e,t,i,r){this.type=2,this._$AH=p,this._$AN=void 0,this._$AA=e,this._$AB=t,this._$AM=i,this.options=r,this._$Cv=r?.isConnected??!0}get parentNode(){let e=this._$AA.parentNode,t=this._$AM;return t!==void 0&&e?.nodeType===11&&(e=t.parentNode),e}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(e,t=this){e=P(this,e,t),F(e)?e===p||e==null||e===""?(this._$AH!==p&&this._$AR(),this._$AH=p):e!==this._$AH&&e!==H&&this._(e):e._$litType$!==void 0?this.$(e):e.nodeType!==void 0?this.T(e):Xe(e)?this.k(e):this._(e)}O(e){return this._$AA.parentNode.insertBefore(e,this._$AB)}T(e){this._$AH!==e&&(this._$AR(),this._$AH=this.O(e))}_(e){this._$AH!==p&&F(this._$AH)?this._$AA.nextSibling.data=e:this.T(E.createTextNode(e)),this._$AH=e}$(e){let{values:t,_$litType$:i}=e,r=typeof i=="number"?this._$AC(e):(i.el===void 0&&(i.el=R.createElement(Ee(i.h,i.h[0]),this.options)),i);if(this._$AH?._$AD===r)this._$AH.p(t);else{let n=new X(r,this),a=n.u(this.options);n.p(t),this.T(a),this._$AH=n}}_$AC(e){let t=we.get(e.strings);return t===void 0&&we.set(e.strings,t=new R(e)),t}k(e){re(this._$AH)||(this._$AH=[],this._$AR());let t=this._$AH,i,r=0;for(let n of e)r===t.length?t.push(i=new o(this.O(N()),this.O(N()),this,this.options)):i=t[r],i._$AI(n),r++;r<t.length&&(this._$AR(i&&i._$AB.nextSibling,r),t.length=r)}_$AR(e=this._$AA.nextSibling,t){for(this._$AP?.(!1,!0,t);e!==this._$AB;){let i=$e(e).nextSibling;$e(e).remove(),e=i}}setConnected(e){this._$AM===void 0&&(this._$Cv=e,this._$AP?.(e))}},k=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(e,t,i,r,n){this.type=1,this._$AH=p,this._$AN=void 0,this.element=e,this.name=t,this._$AM=r,this.options=n,i.length>2||i[0]!==""||i[1]!==""?(this._$AH=Array(i.length-1).fill(new String),this.strings=i):this._$AH=p}_$AI(e,t=this,i,r){let n=this.strings,a=!1;if(n===void 0)e=P(this,e,t,0),a=!F(e)||e!==this._$AH&&e!==H,a&&(this._$AH=e);else{let u=e,s,m;for(e=n[0],s=0;s<n.length-1;s++)m=P(this,u[i+s],t,s),m===H&&(m=this._$AH[s]),a||=!F(m)||m!==this._$AH[s],m===p?e=p:e!==p&&(e+=(m??"")+n[s+1]),this._$AH[s]=m}a&&!r&&this.j(e)}j(e){e===p?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,e??"")}},Y=class extends k{constructor(){super(...arguments),this.type=3}j(e){this.element[this.name]=e===p?void 0:e}},ee=class extends k{constructor(){super(...arguments),this.type=4}j(e){this.element.toggleAttribute(this.name,!!e&&e!==p)}},te=class extends k{constructor(e,t,i,r,n){super(e,t,i,r,n),this.type=5}_$AI(e,t=this){if((e=P(this,e,t,0)??p)===H)return;let i=this._$AH,r=e===p&&i!==p||e.capture!==i.capture||e.once!==i.once||e.passive!==i.passive,n=e!==p&&(i===p||r);r&&this.element.removeEventListener(this.name,this,i),n&&this.element.addEventListener(this.name,this,e),this._$AH=e}handleEvent(e){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,e):this._$AH.handleEvent(e)}},ie=class{constructor(e,t,i){this.element=e,this.type=6,this._$AN=void 0,this._$AM=t,this.options=i}get _$AU(){return this._$AM._$AU}_$AI(e){P(this,e)}};var et=oe.litHtmlPolyfillSupport;et?.(R,O),(oe.litHtmlVersions??=[]).push("3.3.3");var He=(o,e,t)=>{let i=t?.renderBefore??e,r=i._$litPart$;if(r===void 0){let n=t?.renderBefore??null;i._$litPart$=r=new O(e.insertBefore(N(),n),n,void 0,t??{})}return r._$AI(o),r};var se=globalThis,v=class extends y{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let e=super.createRenderRoot();return this.renderOptions.renderBefore??=e.firstChild,e}update(e){let t=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(e),this._$Do=He(t,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return H}};v._$litElement$=!0,v.finalized=!0,se.litElementHydrateSupport?.({LitElement:v});var tt=se.litElementPolyfillSupport;tt?.({LitElement:v});(se.litElementVersions??=[]).push("4.2.2");var Ce="@layer az.layout{:where(.az-container){box-sizing:border-box;width:100%;padding-inline:calc(var(--az-grid-gutter) / 2);margin-inline:auto}:where(.az-grid){grid-template-columns:repeat(var(--az-grid-columns), minmax(0, 1fr));column-gap:var(--az-grid-gutter);display:grid}@media (min-width:576px){:where(.az-container){max-width:var(--az-container-max-width-sm)}}@media (min-width:768px){:where(.az-container){max-width:var(--az-container-max-width-md)}}@media (min-width:992px){:where(.az-container){max-width:var(--az-container-max-width-lg)}}@media (min-width:1200px){:where(.az-container){max-width:var(--az-container-max-width-xl)}}@media (min-width:1400px){:where(.az-container){max-width:var(--az-container-max-width-xxl)}}}";var h={color:{brand:{red:"var(--az-color-brand-red)",blue:"var(--az-color-brand-blue)",tinta:"var(--az-color-brand-tinta)",azurite:"var(--az-color-brand-azurite)",arroyoBlue:"var(--az-color-brand-arroyo-blue)",rain:"var(--az-color-brand-rain)",sonoranRed:"var(--az-color-brand-sonoran-red)",bougainvillea:"var(--az-color-brand-bougainvillea)",saguaro:"var(--az-color-brand-saguaro)",shade:"var(--az-color-brand-shade)",brick:"var(--az-color-brand-brick)",cloud:"var(--az-color-brand-cloud)",caliche:"var(--az-color-brand-caliche)",white:"var(--az-color-brand-white)",black:"var(--az-color-brand-black)",gray:{100:"var(--az-color-brand-gray-100)",200:"var(--az-color-brand-gray-200)",300:"var(--az-color-brand-gray-300)",400:"var(--az-color-brand-gray-400)",500:"var(--az-color-brand-gray-500)",600:"var(--az-color-brand-gray-600)",700:"var(--az-color-brand-gray-700)",800:"var(--az-color-brand-gray-800)",900:"var(--az-color-brand-gray-900)"}},bg:{card:{cloud:"var(--az-color-bg-card-cloud)",cloudHover:"var(--az-color-bg-card-cloud-hover)",cloudActive:"var(--az-color-bg-card-cloud-active)"},button:{red:"var(--az-color-bg-button-red)",redHover:"var(--az-color-bg-button-red-hover)",redActive:"var(--az-color-bg-button-red-active)",blue:"var(--az-color-bg-button-blue)",blueHover:"var(--az-color-bg-button-blue-hover)",blueActive:"var(--az-color-bg-button-blue-active)",rain:"var(--az-color-bg-button-rain)",rainHover:"var(--az-color-bg-button-rain-hover)",rainActive:"var(--az-color-bg-button-rain-active)",white:"var(--az-color-bg-button-white)",whiteHover:"var(--az-color-bg-button-white-hover)",whiteActive:"var(--az-color-bg-button-white-active)"}},fg:{white:"var(--az-color-fg-white)",blue:"var(--az-color-fg-blue)",tinta:"var(--az-color-fg-tinta)",red:"var(--az-color-fg-red)",rain:"var(--az-color-fg-rain)"}},breakpoint:{sm:"var(--az-breakpoint-sm)",md:"var(--az-breakpoint-md)",lg:"var(--az-breakpoint-lg)",xl:"var(--az-breakpoint-xl)",xxl:"var(--az-breakpoint-xxl)"},spacing:{0:"var(--az-spacing-0)",100:"var(--az-spacing-100)",150:"var(--az-spacing-150)",200:"var(--az-spacing-200)",250:"var(--az-spacing-250)",300:"var(--az-spacing-300)",400:"var(--az-spacing-400)",500:"var(--az-spacing-500)",600:"var(--az-spacing-600)",800:"var(--az-spacing-800)",1e3:"var(--az-spacing-1000)","025":"var(--az-spacing-025)","050":"var(--az-spacing-050)","075":"var(--az-spacing-075)"},container:{maxWidth:{sm:"var(--az-container-max-width-sm)",md:"var(--az-container-max-width-md)",lg:"var(--az-container-max-width-lg)",xl:"var(--az-container-max-width-xl)",xxl:"var(--az-container-max-width-xxl)"}},grid:{columns:"var(--az-grid-columns)",gutter:"var(--az-grid-gutter)"},radius:{0:"var(--az-radius-0)",1:"var(--az-radius-1)",2:"var(--az-radius-2)",3:"var(--az-radius-3)",4:"var(--az-radius-4)",5:"var(--az-radius-5)",pill:"var(--az-radius-pill)"},fontFamily:{sansSerif:"var(--az-font-family-sans-serif)",sansSerifCondensed:"var(--az-font-family-sans-serif-condensed)",serif:"var(--az-font-family-serif)",monospace:"var(--az-font-family-monospace)"},fontWeight:{light:"var(--az-font-weight-light)",normal:"var(--az-font-weight-normal)",medium:"var(--az-font-weight-medium)",semibold:"var(--az-font-weight-semibold)",bold:"var(--az-font-weight-bold)"},lineHeight:{120:"var(--az-line-height-120)",125:"var(--az-line-height-125)",133:"var(--az-line-height-133)",150:"var(--az-line-height-150)"},fontSize:{root:"var(--az-font-size-root)",sm:"var(--az-font-size-sm)",lg:"var(--az-font-size-lg)",h6:"var(--az-font-size-h6)",h5:"var(--az-font-size-h5)",h4:"var(--az-font-size-h4)",h3:"var(--az-font-size-h3)",h2:"var(--az-font-size-h2)",h1:"var(--az-font-size-h1)",button:"var(--az-font-size-button)",serif:{h1:"var(--az-font-size-serif-h1)",h2:"var(--az-font-size-serif-h2)",h3:"var(--az-font-size-serif-h3)",h4:"var(--az-font-size-serif-h4)",h5:"var(--az-font-size-serif-h5)",h6:"var(--az-font-size-serif-h6)"},fluid:{h1Min:"var(--az-font-size-fluid-h1-min)",h2Min:"var(--az-font-size-fluid-h2-min)",h3Min:"var(--az-font-size-fluid-h3-min)",h4Min:"var(--az-font-size-fluid-h4-min)",h5Min:"var(--az-font-size-fluid-h5-min)",h6Min:"var(--az-font-size-fluid-h6-min)",serif:{h1Min:"var(--az-font-size-fluid-serif-h1-min)",h2Min:"var(--az-font-size-fluid-serif-h2-min)",h3Min:"var(--az-font-size-fluid-serif-h3-min)",h4Min:"var(--az-font-size-fluid-serif-h4-min)",h5Min:"var(--az-font-size-fluid-serif-h5-min)",h6Min:"var(--az-font-size-fluid-serif-h6-min)",h1:"var(--az-font-size-fluid-serif-h1)",h2:"var(--az-font-size-fluid-serif-h2)",h3:"var(--az-font-size-fluid-serif-h3)",h4:"var(--az-font-size-fluid-serif-h4)",h5:"var(--az-font-size-fluid-serif-h5)",h6:"var(--az-font-size-fluid-serif-h6)"},h1:"var(--az-font-size-fluid-h1)",h2:"var(--az-font-size-fluid-h2)",h3:"var(--az-font-size-fluid-h3)",h4:"var(--az-font-size-fluid-h4)",h5:"var(--az-font-size-fluid-h5)",h6:"var(--az-font-size-fluid-h6)"}},border:{width:{sm:"var(--az-border-width-sm)",md:"var(--az-border-width-md)"}},opacity:{buttonDisabled:"var(--az-opacity-button-disabled)"},focusRing:{width:{sm:"var(--az-focus-ring-width-sm)",md:"var(--az-focus-ring-width-md)",lg:"var(--az-focus-ring-width-lg)"}}};var Pe={az:{color:{brand:{red:{$type:"color",$value:"#AB0520",$description:"Arizona Red, primary color 1."},blue:{$type:"color",$value:"#0C234B",$description:"Arizona Blue, primary color 2."},tinta:{$type:"color",$value:"#03132E"},azurite:{$type:"color",$value:"#1E5288"},"arroyo-blue":{$type:"color",$value:"#106AB1"},rain:{$type:"color",$value:"#81CEEB"},"sonoran-red":{$type:"color",$value:"#850000"},bougainvillea:{$type:"color",$value:"#C62840"},saguaro:{$type:"color",$value:"#7F8B5A"},shade:{$type:"color",$value:"#3F7A7A"},brick:{$type:"color",$value:"#85372B"},cloud:{$type:"color",$value:"#E5EFF7"},caliche:{$type:"color",$value:"#F2EFEA"},white:{$type:"color",$value:"#FFFFFF"},black:{$type:"color",$value:"#000000"},gray:{"100":{$type:"color",$value:"#F8F9FA"},"200":{$type:"color",$value:"#E9ECEF"},"300":{$type:"color",$value:"#DEE2E6"},"400":{$type:"color",$value:"#CED4DA"},"500":{$type:"color",$value:"#ADB5BD"},"600":{$type:"color",$value:"#6C757D"},"700":{$type:"color",$value:"#495057"},"800":{$type:"color",$value:"#343A40"},"900":{$type:"color",$value:"#212529"}}},bg:{card:{cloud:{$type:"color",$value:"{az.color.brand.cloud}",$description:"Card fill."},"cloud-hover":{$type:"color",$value:"{az.color.brand.blue}",$description:"Clickable card fill on hover and with keyboard focus."},"cloud-active":{$type:"color",$value:"{az.color.brand.blue}",$description:"Clickable card fill while pressed."}},button:{red:{$type:"color",$value:"{color.brand.red}"},"red-hover":{$type:"color",$value:"{color.brand.sonoran-red}"},"red-active":{$type:"color",$value:"{color.brand.red}"},blue:{$type:"color",$value:"{color.brand.blue}"},"blue-hover":{$type:"color",$value:"{color.brand.azurite}"},"blue-active":{$type:"color",$value:"#3D4F6F"},rain:{$type:"color",$value:"{color.brand.rain}"},"rain-hover":{$type:"color",$value:"#65C0DB"},"rain-active":{$type:"color",$value:"#9AD8EF"},white:{$type:"color",$value:"{color.brand.white}"},"white-hover":{$type:"color",$value:"{color.brand.gray.200}"},"white-active":{$type:"color",$value:"{color.brand.gray.100}"}}},fg:{white:{$type:"color",$value:"{color.brand.white}"},blue:{$type:"color",$value:"{color.brand.blue}"},tinta:{$type:"color",$value:"{color.brand.tinta}"},red:{$type:"color",$value:"{color.brand.red}"},rain:{$type:"color",$value:"{color.brand.rain}"}}},breakpoint:{sm:{$type:"dimension",$value:"576px",$description:"Minimum viewport width for the small breakpoint."},md:{$type:"dimension",$value:"768px",$description:"Minimum viewport width for the medium breakpoint."},lg:{$type:"dimension",$value:"992px",$description:"Minimum viewport width for the large breakpoint."},xl:{$type:"dimension",$value:"1200px",$description:"Minimum viewport width for the extra large breakpoint."},xxl:{$type:"dimension",$value:"1400px",$description:"Minimum viewport width for the extra extra large breakpoint."}},spacing:{"0":{$type:"dimension",$value:"0px"},"025":{$type:"dimension",$value:"2px"},"050":{$type:"dimension",$value:"4px"},"075":{$type:"dimension",$value:"6px"},"100":{$type:"dimension",$value:"8px"},"150":{$type:"dimension",$value:"12px"},"200":{$type:"dimension",$value:"16px"},"250":{$type:"dimension",$value:"20px"},"300":{$type:"dimension",$value:"24px"},"400":{$type:"dimension",$value:"32px"},"500":{$type:"dimension",$value:"40px"},"600":{$type:"dimension",$value:"48px"},"800":{$type:"dimension",$value:"64px"},"1000":{$type:"dimension",$value:"80px"}},container:{"max-width":{sm:{$type:"dimension",$value:"540px",$description:"Maximum container width from the sm breakpoint. Source: current implementation (5.2.2)."},md:{$type:"dimension",$value:"720px",$description:"Maximum container width from the md breakpoint. Source: current implementation (5.2.2)."},lg:{$type:"dimension",$value:"960px",$description:"Maximum container width from the lg breakpoint. Source: current implementation (5.2.2)."},xl:{$type:"dimension",$value:"1140px",$description:"Maximum container width from the xl breakpoint. Source: current implementation (5.2.2)."},xxl:{$type:"dimension",$value:"1320px",$description:"Maximum container width from the xxl breakpoint. Source: current implementation (5.2.2)."}}},grid:{columns:{$type:"number",$value:12,$description:"Number of columns in the shared page grid. Source: current implementation (5.2.2)."},gutter:{$type:"dimension",$value:"{spacing.300}",$description:"Space between grid columns, 12px on each side of a column. Source: current implementation (5.2.2)."}},radius:{"0":{$type:"dimension",$value:"0px"},"1":{$type:"dimension",$value:"4px"},"2":{$type:"dimension",$value:"6px"},"3":{$type:"dimension",$value:"8px"},"4":{$type:"dimension",$value:"16px"},"5":{$type:"dimension",$value:"32px"},pill:{$type:"dimension",$value:"800px"}},"font-family":{"sans-serif":{$type:"fontFamily",$value:'proxima-nova, calibri, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, "Noto Sans", sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol", "Noto Color Emoji"'},"sans-serif-condensed":{$type:"fontFamily",$value:'proxima-nova-condensed, "Arial Narrow", sans-serif'},serif:{$type:"fontFamily",$value:'garamond-premier-pro, "Times New Roman", Georgia, Cambria, Times, serif'},monospace:{$type:"fontFamily",$value:'SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace'}},"font-weight":{light:{$type:"fontWeight",$value:300},normal:{$type:"fontWeight",$value:400},medium:{$type:"fontWeight",$value:500},semibold:{$type:"fontWeight",$value:600},bold:{$type:"fontWeight",$value:700}},"line-height":{"120":{$type:"number",$value:1.2,$description:"Line height, as a multiple of the font size, for the largest headings (H1, H2), at every screen width, and for small and large button labels."},"125":{$type:"number",$value:1.25,$description:"Line height, as a multiple of the font size, for third- and fourth-level headings (H3, H4), at every screen width."},"133":{$type:"number",$value:1.3333,$description:"Line height, as a multiple of the font size, for fifth- and sixth-level headings (H5, H6), at every screen width, and for card titles and default button labels. The exact ratio is four thirds."},"150":{$type:"number",$value:1.5,$description:"Line height, as a multiple of the font size, for body copy, links and any text that wraps to several lines."}},"font-size":{root:{$type:"dimension",$value:"16px"},sm:{$type:"dimension",$value:"14px"},lg:{$type:"dimension",$value:"20px"},h6:{$type:"dimension",$value:"18px",$description:"Font size for the sixth-level heading (H6) for content subdivisions within H5 sections in desktop layouts using Proxima Nova."},h5:{$type:"dimension",$value:"22px",$description:"Font size for the fifth-level heading (H5) for content subdivisions within H4 sections in desktop layouts using Proxima Nova."},h4:{$type:"dimension",$value:"28px",$description:"Font size for the fourth-level heading (H4) for nested subsections in desktop layouts using Proxima Nova."},h3:{$type:"dimension",$value:"32px",$description:"Font size for the third-level heading (H3) for subsections within content sections in desktop layouts using Proxima Nova."},h2:{$type:"dimension",$value:"38px",$description:"Font size for the secondary heading (H2) for major content sections in desktop layouts using Proxima Nova."},h1:{$type:"dimension",$value:"44px",$description:"Font size for the primary page heading (H1) for desktop layouts using Proxima Nova."},button:{$type:"dimension",$value:"18px"},serif:{h1:{$type:"dimension",$value:"48px",$description:"Font size for the primary page heading (H1) for desktop layouts using Garamond Premier Pro."},h2:{$type:"dimension",$value:"42px",$description:"Font size for the secondary heading (H2) for major content sections in desktop layouts using Garamond Premier Pro."},h3:{$type:"dimension",$value:"36px",$description:"Font size for the third-level heading (H3) for subsections within content sections in desktop layouts using Garamond Premier Pro."},h4:{$type:"dimension",$value:"30px",$description:"Font size for the fourth-level heading (H4) for nested subsections in desktop layouts using Garamond Premier Pro."},h5:{$type:"dimension",$value:"24px",$description:"Font size for the fifth-level heading (H5) for content subdivisions within H4 sections in desktop layouts using Garamond Premier Pro."},h6:{$type:"dimension",$value:"20px",$description:"Font size for the sixth-level heading (H6) for content subdivisions within H5 sections in desktop layouts using Garamond Premier Pro."}},fluid:{"h1-min":{$type:"dimension",$value:"36px",$description:"Font size for the primary page heading (H1) for mobile layouts using Proxima Nova."},"h2-min":{$type:"dimension",$value:"32px",$description:"Font size for the secondary heading (H2) for major content sections in mobile layouts using Proxima Nova."},"h3-min":{$type:"dimension",$value:"28px",$description:"Font size for the third-level heading (H3) for subsections within content sections in mobile layouts using Proxima Nova."},"h4-min":{$type:"dimension",$value:"26px",$description:"Font size for the fourth-level heading (H4) for nested subsections in mobile layouts using Proxima Nova."},"h5-min":{$type:"dimension",$value:"22px",$description:"Font size for the fifth-level heading (H5) for content subdivisions within H4 sections in mobile layouts using Proxima Nova."},"h6-min":{$type:"dimension",$value:"18px",$description:"Font size for the sixth-level heading (H6) for content subdivisions within H5 sections in mobile layouts using Proxima Nova."},serif:{"h1-min":{$type:"dimension",$value:"40px",$description:"Font size for the primary page heading (H1) for mobile layouts using Garamond Premier Pro."},"h2-min":{$type:"dimension",$value:"36px",$description:"Font size for the secondary heading (H2) for major content sections in mobile layouts using Garamond Premier Pro."},"h3-min":{$type:"dimension",$value:"32px",$description:"Font size for the third-level heading (H3) for subsections within content sections in mobile layouts using Garamond Premier Pro."},"h4-min":{$type:"dimension",$value:"28px",$description:"Font size for the fourth-level heading (H4) for nested subsections in mobile layouts using Garamond Premier Pro."},"h5-min":{$type:"dimension",$value:"24px",$description:"Font size for the fifth-level heading (H5) for content subdivisions within H4 sections in mobile layouts using Garamond Premier Pro."},"h6-min":{$type:"dimension",$value:"20px",$description:"Font size for the sixth-level heading (H6) for content subdivisions within H5 sections in mobile layouts using Garamond Premier Pro."}}}},border:{width:{sm:{$type:"dimension",$value:"1px"},md:{$type:"dimension",$value:"2px"}}},opacity:{"button-disabled":{$type:"number",$value:.65}},"focus-ring":{width:{sm:{$type:"dimension",$value:"1px"},md:{$type:"dimension",$value:"2px",$description:"Width of the keyboard focus ring, everywhere one is drawn, such as links and buttons."},lg:{$type:"dimension",$value:"4px"}}}},$themes:[{id:"az_collection",name:"Mode 1",group:"AZ",selectedTokenSets:{az:"enabled"}}],$metadata:{tokenSetOrder:["az"]}};var{sm:ot,lg:le}=Object.fromEntries(Object.entries(Pe.az.breakpoint).map(([o,e])=>[o,e.$value])),ke=`(width < ${le})`,Me=`(width >= ${le})`,C="50px",Le=`
    outline: ${h.focusRing.width.md} solid ${h.color.fg.white};
    outline-offset: calc(-1 * ${h.focusRing.width.md});
    border-radius: 2px;`,Be=g(`
  :host {
    display: block;
  }

  :host([hidden]) {
    display: none;
  }

  .header {
    box-sizing: border-box;
    min-height: ${C};
    background-color: ${h.color.brand.blue};
  }

  :host([color="red"]) .header {
    background-color: ${h.color.brand.red};
  }

  /* The contents, in the page's container (.az-container, from layout.css), with
     the header buttons at its right edge: no padding after them. */
  .content {
    display: flex;
    align-items: center;
    min-height: ${C};
    padding-right: 0;
  }

  .logo {
    display: flex;
    flex: 0 1 auto;
    align-items: center;
    min-width: 0;
    min-height: ${C};
    margin-right: auto;
    color: ${h.color.fg.white};
  }

  .logo:focus-visible {${Le}
  }

  /* The official white wordmark, unaltered: it keeps its proportions inside this box. */
  .logo img {
    display: block;
    width: 211px;
    max-width: calc(100% - 10px);
    height: 16px;
    /* 10px inside the contents' left padding. */
    margin: 0 0 0 10px;
    object-fit: contain;
  }

  @media (min-width: ${ot}) {
    .logo img {
      width: 266.41px;
      height: 19.8px;
    }
  }

  .buttons {
    display: flex;
  }

  /* Header buttons, and the panel they open, only show below 992px. */
  @media (min-width: ${le}) {
    .buttons {
      display: none;
    }
  }

  /*
   * The off-canvas panel: a modal dialog the full size of the screen, holding the
   * backdrop and the sheet that slides in from the right edge, the full width of
   * the screen. The contract records the backdrop's fade but not its color, and
   * the full-width sheet covers it, so it has no fill.
   */
  .panel {
    position: fixed;
    inset: 0;
    width: 100%;
    max-width: none;
    height: 100%;
    max-height: none;
    margin: 0;
    padding: 0;
    border: 0;
    background: transparent;
    color: inherit;
    /* Clip rather than hide: opening moves focus to the Home button, still off
       screen, and a hidden overflow would scroll sideways to show it. */
    overflow: clip;
  }

  .panel::backdrop {
    background: transparent;
  }

  .backdrop {
    position: absolute;
    inset: 0;
    opacity: 0;
    transition: opacity 150ms cubic-bezier(0, 0, 1, 1);
  }

  .sheet {
    position: absolute;
    inset: 0;
    overflow-y: auto;
    background-color: ${h.color.brand.white};
    transform: translateX(100%);
    transition: transform 300ms cubic-bezier(0.42, 0, 0.58, 1);
  }

  .panel.shown .backdrop {
    opacity: 1;
  }

  .panel.shown .sheet {
    transform: none;
  }

  /* The panel's bar, in the header's color: Home and Close, kept in view as the panel scrolls. */
  .sheet-header {
    position: sticky;
    top: 0;
    z-index: 1;
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: ${h.spacing[100]};
    background-color: ${h.color.brand.blue};
  }

  :host([color="red"]) .sheet-header {
    background-color: ${h.color.brand.red};
  }

  @media (prefers-reduced-motion: reduce) {
    .backdrop,
    .sheet {
      transition: none;
    }
  }

  @media ${ke} {
    .header {
      height: ${C};
    }

    :host([fixed-on-mobile]) {
      position: fixed;
      top: 0;
      right: 0;
      left: 0;
      z-index: 100;
    }
  }
`),Te=`
  @media ${ke} {
    html {
      scroll-padding-top: calc(${C} + ${h.spacing[100]});
    }

    body {
      padding-top: ${C};
    }
  }
`,Ne=g(`
  :host {
    display: flex;
  }

  :host([hidden]) {
    display: none;
  }

  button,
  a {
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: ${h.spacing["025"]};
    min-width: 60px;
    min-height: ${C};
    margin: 0;
    padding: ${h.spacing["050"]} 0;
    border: 0;
    border-radius: 0;
    background: transparent;
    color: ${h.color.fg.white};
    font: inherit;
    text-decoration: none;
    cursor: pointer;
    transition-property: color, background-color, outline-color;
    transition-duration: 150ms;
    transition-timing-function: cubic-bezier(0.42, 0, 0.58, 1);
  }

  button:focus-visible,
  a:focus-visible {${Le}
  }

  /* An SVG with fill="currentColor", a sprite or an icon font glyph: 24px square, the label's color. */
  ::slotted([slot="icon"]) {
    display: block;
    flex: none;
    width: 24px;
    height: 24px;
    color: inherit;
  }

  .label {
    color: ${h.color.fg.white};
    font-size: 10px;
    line-height: 1;
  }

  @media (prefers-reduced-motion: reduce) {
    button,
    a {
      transition: none;
    }
  }
`);var rt="https://cdn.digital.arizona.edu/logos/v1.0.0/ua_wordmark_line_logo_white_rgb.min.svg",nt=300,at=ae`<path d="M240-200h133.85v-201.54q0-15.36 10.39-25.76 10.4-10.39 25.76-10.39h140q15.36 0 25.76 10.39 10.39 10.4 10.39 25.76V-200H720v-353.85q0-3.07-1.35-5.57-1.34-2.5-3.65-4.43L487.31-735q-3.08-2.69-7.31-2.69-4.23 0-7.31 2.69L245-563.85q-2.31 1.93-3.65 4.43-1.35 2.5-1.35 5.57V-200Zm-60 0v-353.85q0-17.17 7.68-32.53 7.69-15.37 21.24-25.31l227.7-171.54q18.95-14.46 43.32-14.46t43.44 14.46l227.7 171.54q13.55 9.94 21.24 25.31 7.68 15.36 7.68 32.53V-200q0 24.54-17.73 42.27Q744.54-140 720-140H562.31q-15.37 0-25.76-10.4-10.4-10.39-10.4-25.76v-201.53h-92.3v201.53q0 15.37-10.4 25.76-10.39 10.4-25.76 10.4H240q-24.54 0-42.27-17.73Q180-175.46 180-200Zm300-269.23Z"/>`,st=ae`<path d="M480-437.85 277.08-234.92q-8.31 8.3-20.89 8.5-12.57.19-21.27-8.5-8.69-8.7-8.69-21.08 0-12.38 8.69-21.08L437.85-480 234.92-682.92q-8.3-8.31-8.5-20.89-.19-12.57 8.5-21.27 8.7-8.69 21.08-8.69 12.38 0 21.08 8.69L480-522.15l202.92-202.93q8.31-8.3 20.89-8.5 12.57-.19 21.27 8.5 8.69 8.7 8.69 21.08 0 12.38-8.69 21.08L522.15-480l202.93 202.92q8.3 8.31 8.5 20.89.19 12.57-8.5 21.27-8.7 8.69-21.08 8.69-12.38 0-21.08-8.69L480-437.85Z"/>`,Fe=o=>z`<svg slot="icon" viewBox="0 -960 960 960" fill="currentColor" aria-hidden="true">${o}</svg>`,G,M=new Set;function Re(){G??=new CSSStyleSheet,G.replaceSync(Te);let o=document.adoptedStyleSheets.filter(e=>e!==G);document.adoptedStyleSheets=M.size?[...o,G]:o}var V=class extends v{static styles=[g(Ce),Be];static properties={color:{reflect:!0},fixedOnMobile:{type:Boolean,reflect:!0,attribute:"fixed-on-mobile"},homeHref:{attribute:"home-href"},panelLabel:{attribute:"panel-label"},open:{type:Boolean,reflect:!0}};#e=typeof matchMedia=="function"?matchMedia(Me):void 0;#o;#t;constructor(){super(),this.fixedOnMobile=!1,this.homeHref="/",this.panelLabel="Menu",this.open=!1}connectedCallback(){super.connectedCallback(),this.addEventListener("click",this.#a),this.#e?.addEventListener("change",this.#s),this.#r()}disconnectedCallback(){super.disconnectedCallback(),this.removeEventListener("click",this.#a),this.#e?.removeEventListener("change",this.#s),M.delete(this)&&Re(),this.#n()}showPanel(){this.open=!0}hidePanel(){this.open=!1,this.#t=void 0}updated(e){e.has("fixedOnMobile")&&this.#r(),e.has("open")&&this.#d(e.get("open")===void 0)}#r(){let e=M.has(this);this.fixedOnMobile&&this.isConnected?M.add(this):M.delete(this),e!==M.has(this)&&Re()}get#l(){return this.renderRoot.querySelector("dialog")}get#i(){return[...this.children].filter(e=>e instanceof L)}#d(e){let t=this.#l;for(let i of this.#i)i.expanded=this.open;if(!(!t||e))if(clearTimeout(this.#o),this.open)t.open||t.showModal(),this.#h(),document.documentElement.style.overflow="hidden",t.getBoundingClientRect(),t.classList.add("shown");else{t.classList.remove("shown");let i=matchMedia("(prefers-reduced-motion: reduce)").matches;this.#o=setTimeout(()=>{t.close(),this.#n()},i?0:nt)}}#h(){let e=this.#t;(e?this.querySelector(`[slot="panel"] #${CSS.escape(e)}, #${CSS.escape(e)}[slot="panel"]`):null)?.focus()}#n(){document.documentElement.style.removeProperty("overflow")}#a=e=>{let t=e.composedPath().find(i=>i instanceof L);t&&this.#i.includes(t)&&(this.#t=t.focusTarget,this.showPanel())};#s=()=>{this.#e?.matches&&this.hidePanel()};#c=e=>{e.preventDefault(),this.hidePanel()};#p=()=>{for(let e of this.#i)e.expanded=this.open};render(){return z`<div class="header">
      <div class="az-container content">
        <a class="logo" href="https://www.arizona.edu" title="The University of Arizona homepage">
          <img alt="The University of Arizona Wordmark Line Logo White" src=${rt} fetchpriority="high">
        </a>
        <div class="buttons"><slot @slotchange=${this.#p}></slot></div>
      </div>
      <dialog class="panel" aria-label=${this.panelLabel} @cancel=${this.#c}>
        <div class="backdrop" @click=${()=>this.hidePanel()}></div>
        <div class="sheet">
          <div class="sheet-header">
            <az-brand-header-button href=${this.homeHref} label="Home">${Fe(at)}</az-brand-header-button>
            <az-brand-header-button label="Close" @click=${()=>this.hidePanel()}>${Fe(st)}</az-brand-header-button>
          </div>
          <slot name="panel"></slot>
        </div>
      </dialog>
    </div>`}},L=class extends v{static styles=Ne;static shadowRootOptions={...v.shadowRootOptions,delegatesFocus:!0};static properties={label:{},href:{},focusTarget:{attribute:"focus-target"},expanded:{attribute:!1}};render(){let e=z`<slot name="icon"></slot><span class="label">${this.label}</span>`;return this.href?z`<a href=${this.href}>${e}</a>`:z`<button
      type="button"
      aria-haspopup=${this.expanded===void 0?p:"dialog"}
      aria-expanded=${this.expanded===void 0?p:String(this.expanded)}
    >${e}</button>`}};function de(){customElements.get("az-brand-header-button")||customElements.define("az-brand-header-button",L),customElements.get("az-brand-header")||customElements.define("az-brand-header",V)}var l=h.color.bg.button,d=h.color.fg,$=h.color.brand,Oe={red:{fill:l.red,border:l.red,label:d.white,hover:l.redHover,hoverLabel:d.white,active:l.redActive,activeLabel:d.white,ring:$.bougainvillea},"outline-red":{fill:"transparent",border:d.red,label:d.red,hover:l.redHover,hoverLabel:d.white,active:l.redActive,activeLabel:d.white,ring:$.bougainvillea},blue:{fill:l.blue,border:l.blue,label:d.white,hover:l.blueHover,hoverLabel:d.white,active:l.blueActive,activeLabel:d.white,ring:$.blue},"outline-blue":{fill:"transparent",border:d.blue,label:d.blue,hover:l.blueHover,hoverLabel:d.white,active:l.blueActive,activeLabel:d.white,ring:$.blue},rain:{fill:l.rain,border:l.rain,label:d.blue,hover:l.rainHover,hoverLabel:d.tinta,active:l.rainActive,activeLabel:d.tinta,ring:$.rain},"outline-rain":{fill:"transparent",border:l.rain,label:d.rain,hover:l.rainHover,hoverLabel:d.tinta,active:l.rainActive,activeLabel:d.tinta,ring:$.white},"white-text-red":{fill:l.white,border:l.white,label:d.red,hover:l.whiteHover,hoverLabel:d.red,active:l.whiteActive,activeLabel:d.red,ring:$.white},"white-text-blue":{fill:l.white,border:l.white,label:d.blue,hover:l.whiteHover,hoverLabel:d.blue,active:l.whiteActive,activeLabel:d.blue,ring:$.white},"outline-white":{fill:"transparent",border:d.white,label:d.white,hover:l.whiteHover,hoverLabel:$.gray[800],active:l.whiteActive,activeLabel:$.gray[800],ring:$.white}},Ue=o=>`
    --fill: ${o.fill};
    --border: ${o.border};
    --label: ${o.label};
    --hover-fill: ${o.hover};
    --hover-label: ${o.hoverLabel};
    --active-fill: ${o.active};
    --active-label: ${o.activeLabel};
    --ring: ${o.ring};`,qe=g(`
  :host {
    display: inline-block;
  }

  :host([hidden]) {
    display: none;
  }

  .button {${Ue(Oe.red)}
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 4px;
    margin: 0;
    padding: 9px 28px;
    border: 2px solid var(--border);
    border-radius: 256px;
    background-color: var(--fill);
    color: var(--label);
    font-family: proxima-nova-condensed, "Proxima Nova Condensed", proxima-nova, calibri, sans-serif;
    font-size: 18px;
    font-weight: ${h.fontWeight.bold};
    line-height: calc(1em * ${h.lineHeight[133]});
    letter-spacing: 0.14px;
    text-align: center;
    text-decoration: none;
    cursor: pointer;
    transition-property: color, background-color, border-color;
    transition-duration: 150ms;
    transition-timing-function: cubic-bezier(0.42, 0, 0.58, 1);
  }

  .button:hover,
  .button:focus-visible {
    background-color: var(--hover-fill);
    border-color: var(--hover-fill);
    color: var(--hover-label);
  }

  .button:focus-visible {
    outline: ${h.focusRing.width.md} solid var(--ring);
    outline-offset: 2px;
  }

  .button:active {
    background-color: var(--active-fill);
    border-color: var(--active-fill);
    color: var(--active-label);
  }

  :host([size="small"]) .button {
    padding: 3px 11px;
    font-size: 16px;
    line-height: calc(1em * ${h.lineHeight[120]});
  }

  :host([size="large"]) .button {
    padding: 12px 34px;
    font-size: 22px;
    line-height: calc(1em * ${h.lineHeight[120]});
    letter-spacing: 0.18px;
  }
${Object.entries(Oe).map(([o,e])=>`
  :host([color="${o}"]) .button {${Ue(e)}
  }
`).join("")}
  @media (prefers-reduced-motion: reduce) {
    .button {
      transition: none;
    }
  }
`);var Z=class extends v{static styles=qe;static shadowRootOptions={...v.shadowRootOptions,delegatesFocus:!0};static properties={color:{reflect:!0},size:{reflect:!0},href:{}};render(){return this.href?z`<a class="button" href=${this.href}><slot></slot></a>`:z`<button class="button" type="button"><slot></slot></button>`}};function he(){customElements.get("az-button")||customElements.define("az-button",Z)}function A(o){return o.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}function lt({label:o,color:e,size:t,href:i}){return`<az-button${[e&&` color="${A(e)}"`,t&&` size="${A(t)}"`,i&&` href="${A(i)}"`].filter(Boolean).join("")}>${A(o)}</az-button>`}var dt={search:"M380.77-335.39q-102.46 0-173.54-71.07-71.07-71.08-71.07-173.54t71.07-173.54q71.08-71.07 173.54-71.07t173.54 71.07q71.07 71.08 71.07 173.54 0 42.85-14.38 81.85-14.39 39-38.39 67.84l230.16 230.16q8.31 8.3 8.5 20.88.19 12.58-8.5 21.27t-21.08 8.69q-12.38 0-21.07-8.69L530.46-388.16q-30 24.77-69 38.77-39 14-80.69 14Zm0-59.99q77.31 0 130.96-53.66 53.66-53.65 53.66-130.96t-53.66-130.96q-53.65-53.66-130.96-53.66t-130.96 53.66Q196.15-657.31 196.15-580t53.66 130.96q53.65 53.66 130.96 53.66Z",menu:"M170-254.62q-12.75 0-21.37-8.63-8.63-8.62-8.63-21.38 0-12.75 8.63-21.37 8.62-8.61 21.37-8.61h620q12.75 0 21.37 8.62 8.63 8.63 8.63 21.39 0 12.75-8.63 21.37-8.62 8.61-21.37 8.61H170ZM170-450q-12.75 0-21.37-8.63-8.63-8.63-8.63-21.38 0-12.76 8.63-21.37Q157.25-510 170-510h620q12.75 0 21.37 8.63 8.63 8.63 8.63 21.38 0 12.76-8.63 21.37Q802.75-450 790-450H170Zm0-195.39q-12.75 0-21.37-8.62-8.63-8.63-8.63-21.39 0-12.75 8.63-21.37 8.62-8.61 21.37-8.61h620q12.75 0 21.37 8.63 8.63 8.62 8.63 21.38 0 12.75-8.63 21.37-8.62 8.61-21.37 8.61H170Z"},je=(o,e)=>`
  <az-brand-header-button label="${A(e)}">
    <svg slot="icon" viewBox="0 -960 960 960" fill="currentColor" aria-hidden="true"><path d="${dt[o]}"/></svg>
  </az-brand-header-button>`;function ht({variant:o,headerButtons:e=!1,fixedOnMobile:t=!0,homeHref:i}={}){let r=[o&&o!=="blue"&&` color="${A(o)}"`,t&&" fixed-on-mobile",e&&i&&` home-href="${A(i)}"`].filter(Boolean).join(""),n=e?`${je("search","Search")}${je("menu","Menu")}
`:"";return`<az-brand-header${r}>${n}</az-brand-header>`}function ct(){de(),he()}typeof customElements<"u"&&ct();export{V as AzBrandHeader,L as AzBrandHeaderButton,Z as AzButton,ct as defineAll,de as defineAzBrandHeader,he as defineAzButton,ht as renderAzBrandHeader,lt as renderAzButton};
