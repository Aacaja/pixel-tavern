var QueueHD2D=(function(ht){"use strict";var $u=Object.defineProperty;var Ju=(ht,In,ki)=>In in ht?$u(ht,In,{enumerable:!0,configurable:!0,writable:!0,value:ki}):ht[In]=ki;var j=(ht,In,ki)=>Ju(ht,typeof In!="symbol"?In+"":In,ki);/**
 * @license
 * Copyright 2010-2025 Three.js Authors
 * SPDX-License-Identifier: MIT
 */const Ot="srgb",ci="srgb-linear",ss="linear",st="srgb",Zr="300 es";class hi{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});const n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){const n=this._listeners;return n===void 0?!1:n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){const n=this._listeners;if(n===void 0)return;const s=n[e];if(s!==void 0){const r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){const t=this._listeners;if(t===void 0)return;const n=t[e.type];if(n!==void 0){e.target=this;const s=n.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,e);e.target=null}}}const Rt=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],Ws=Math.PI/180,Xs=180/Math.PI;function zi(){const i=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(Rt[i&255]+Rt[i>>8&255]+Rt[i>>16&255]+Rt[i>>24&255]+"-"+Rt[e&255]+Rt[e>>8&255]+"-"+Rt[e>>16&15|64]+Rt[e>>24&255]+"-"+Rt[t&63|128]+Rt[t>>8&255]+"-"+Rt[t>>16&255]+Rt[t>>24&255]+Rt[n&255]+Rt[n>>8&255]+Rt[n>>16&255]+Rt[n>>24&255]).toLowerCase()}function We(i,e,t){return Math.max(e,Math.min(t,i))}function Ko(i,e){return(i%e+e)%e}function qs(i,e,t){return(1-t)*i+t*e}function Gi(i,e){switch(e.constructor){case Float32Array:return i;case Uint32Array:return i/4294967295;case Uint16Array:return i/65535;case Uint8Array:return i/255;case Int32Array:return Math.max(i/2147483647,-1);case Int16Array:return Math.max(i/32767,-1);case Int8Array:return Math.max(i/127,-1);default:throw new Error("Invalid component type.")}}function kt(i,e){switch(e.constructor){case Float32Array:return i;case Uint32Array:return Math.round(i*4294967295);case Uint16Array:return Math.round(i*65535);case Uint8Array:return Math.round(i*255);case Int32Array:return Math.round(i*2147483647);case Int16Array:return Math.round(i*32767);case Int8Array:return Math.round(i*127);default:throw new Error("Invalid component type.")}}class Xe{constructor(e=0,t=0){Xe.prototype.isVector2=!0,this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){const t=this.x,n=this.y,s=e.elements;return this.x=s[0]*t+s[3]*n+s[6],this.y=s[1]*t+s[4]*n+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=We(this.x,e.x,t.x),this.y=We(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=We(this.x,e,t),this.y=We(this.y,e,t),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(We(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const n=this.dot(e)/t;return Math.acos(We(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){const n=Math.cos(t),s=Math.sin(t),r=this.x-e.x,a=this.y-e.y;return this.x=r*n-a*s+e.x,this.y=r*s+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class Ne{constructor(e,t,n,s,r,a,l,o,c){Ne.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,a,l,o,c)}set(e,t,n,s,r,a,l,o,c){const d=this.elements;return d[0]=e,d[1]=s,d[2]=l,d[3]=t,d[4]=r,d[5]=o,d[6]=n,d[7]=a,d[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){const t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){const t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const n=e.elements,s=t.elements,r=this.elements,a=n[0],l=n[3],o=n[6],c=n[1],d=n[4],h=n[7],u=n[2],p=n[5],m=n[8],x=s[0],g=s[3],f=s[6],v=s[1],S=s[4],y=s[7],A=s[2],b=s[5],T=s[8];return r[0]=a*x+l*v+o*A,r[3]=a*g+l*S+o*b,r[6]=a*f+l*y+o*T,r[1]=c*x+d*v+h*A,r[4]=c*g+d*S+h*b,r[7]=c*f+d*y+h*T,r[2]=u*x+p*v+m*A,r[5]=u*g+p*S+m*b,r[8]=u*f+p*y+m*T,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){const e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],l=e[5],o=e[6],c=e[7],d=e[8];return t*a*d-t*l*c-n*r*d+n*l*o+s*r*c-s*a*o}invert(){const e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],l=e[5],o=e[6],c=e[7],d=e[8],h=d*a-l*c,u=l*o-d*r,p=c*r-a*o,m=t*h+n*u+s*p;if(m===0)return this.set(0,0,0,0,0,0,0,0,0);const x=1/m;return e[0]=h*x,e[1]=(s*c-d*n)*x,e[2]=(l*n-s*a)*x,e[3]=u*x,e[4]=(d*t-s*o)*x,e[5]=(s*r-l*t)*x,e[6]=p*x,e[7]=(n*o-c*t)*x,e[8]=(a*t-n*r)*x,this}transpose(){let e;const t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){const t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,s,r,a,l){const o=Math.cos(r),c=Math.sin(r);return this.set(n*o,n*c,-n*(o*a+c*l)+a+e,-s*c,s*o,-s*(-c*a+o*l)+l+t,0,0,1),this}scale(e,t){return this.premultiply(Ys.makeScale(e,t)),this}rotate(e){return this.premultiply(Ys.makeRotation(-e)),this}translate(e,t){return this.premultiply(Ys.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){const t=this.elements,n=e.elements;for(let s=0;s<9;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){const n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}}const Ys=new Ne;function Qr(i){for(let e=i.length-1;e>=0;--e)if(i[e]>=65535)return!0;return!1}function rs(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function $o(){const i=rs("canvas");return i.style.display="block",i}const ea={};function Wn(i){i in ea||(ea[i]=!0,console.warn(i))}function Jo(i,e,t){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(e,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:n()}}setTimeout(r,t)})}function Zo(i){const e=i.elements;e[2]=.5*e[2]+.5*e[3],e[6]=.5*e[6]+.5*e[7],e[10]=.5*e[10]+.5*e[11],e[14]=.5*e[14]+.5*e[15]}function Qo(i){const e=i.elements;e[11]===-1?(e[10]=-e[10]-1,e[14]=-e[14]):(e[10]=-e[10],e[14]=-e[14]+1)}const ta=new Ne().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),na=new Ne().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function el(){const i={enabled:!0,workingColorSpace:ci,spaces:{},convert:function(s,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===st&&(s.r=Sn(s.r),s.g=Sn(s.g),s.b=Sn(s.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===st&&(s.r=fi(s.r),s.g=fi(s.g),s.b=fi(s.b))),s},fromWorkingColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},toWorkingColorSpace:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===""?ss:this.spaces[s].transfer},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,a){return s.copy(this.spaces[r].toXYZ).multiply(this.spaces[a].fromXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[ci]:{primaries:e,whitePoint:n,transfer:ss,toXYZ:ta,fromXYZ:na,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:Ot},outputColorSpaceConfig:{drawingBufferColorSpace:Ot}},[Ot]:{primaries:e,whitePoint:n,transfer:st,toXYZ:ta,fromXYZ:na,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:Ot}}}),i}const Qe=el();function Sn(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function fi(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}let di;class tl{static getDataURL(e){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let t;if(e instanceof HTMLCanvasElement)t=e;else{di===void 0&&(di=rs("canvas")),di.width=e.width,di.height=e.height;const n=di.getContext("2d");e instanceof ImageData?n.putImageData(e,0,0):n.drawImage(e,0,0,e.width,e.height),t=di}return t.toDataURL("image/png")}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){const t=rs("canvas");t.width=e.width,t.height=e.height;const n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);const s=n.getImageData(0,0,e.width,e.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=Sn(r[a]/255)*255;return n.putImageData(s,0,0),t}else if(e.data){const t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(Sn(t[n]/255)*255):t[n]=Sn(t[n]);return{data:t,width:e.width,height:e.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}}let nl=0;class js{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:nl++}),this.uuid=zi(),this.data=e,this.dataReady=!0,this.version=0}set needsUpdate(e){e===!0&&this.version++}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];const n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,l=s.length;a<l;a++)s[a].isDataTexture?r.push(Ks(s[a].image)):r.push(Ks(s[a]))}else r=Ks(s);n.url=r}return t||(e.images[this.uuid]=n),n}}function Ks(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?tl.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}let il=0;class Ct extends hi{constructor(e=Ct.DEFAULT_IMAGE,t=Ct.DEFAULT_MAPPING,n=1001,s=1001,r=1006,a=1008,l=1023,o=1009,c=Ct.DEFAULT_ANISOTROPY,d=""){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:il++}),this.uuid=zi(),this.name="",this.source=new js(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=l,this.internalFormat=null,this.type=o,this.offset=new Xe(0,0),this.repeat=new Xe(1,1),this.center=new Xe(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Ne,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=d,this.userData={},this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.pmremVersion=0}get image(){return this.source.data}set image(e=null){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];const n={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==300)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case 1e3:e.x=e.x-Math.floor(e.x);break;case 1001:e.x=e.x<0?0:1;break;case 1002:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case 1e3:e.y=e.y-Math.floor(e.y);break;case 1001:e.y=e.y<0?0:1;break;case 1002:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}}Ct.DEFAULT_IMAGE=null,Ct.DEFAULT_MAPPING=300,Ct.DEFAULT_ANISOTROPY=1;class rt{constructor(e=0,t=0,n=0,s=1){rt.prototype.isVector4=!0,this.x=e,this.y=t,this.z=n,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,s){return this.x=e,this.y=t,this.z=n,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){const t=this.x,n=this.y,s=this.z,r=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*s+a[12]*r,this.y=a[1]*t+a[5]*n+a[9]*s+a[13]*r,this.z=a[2]*t+a[6]*n+a[10]*s+a[14]*r,this.w=a[3]*t+a[7]*n+a[11]*s+a[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);const t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,s,r;const o=e.elements,c=o[0],d=o[4],h=o[8],u=o[1],p=o[5],m=o[9],x=o[2],g=o[6],f=o[10];if(Math.abs(d-u)<.01&&Math.abs(h-x)<.01&&Math.abs(m-g)<.01){if(Math.abs(d+u)<.1&&Math.abs(h+x)<.1&&Math.abs(m+g)<.1&&Math.abs(c+p+f-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;const S=(c+1)/2,y=(p+1)/2,A=(f+1)/2,b=(d+u)/4,T=(h+x)/4,D=(m+g)/4;return S>y&&S>A?S<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(S),s=b/n,r=T/n):y>A?y<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(y),n=b/s,r=D/s):A<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(A),n=T/r,s=D/r),this.set(n,s,r,t),this}let v=Math.sqrt((g-m)*(g-m)+(h-x)*(h-x)+(u-d)*(u-d));return Math.abs(v)<.001&&(v=1),this.x=(g-m)/v,this.y=(h-x)/v,this.z=(u-d)/v,this.w=Math.acos((c+p+f-1)/2),this}setFromMatrixPosition(e){const t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=We(this.x,e.x,t.x),this.y=We(this.y,e.y,t.y),this.z=We(this.z,e.z,t.z),this.w=We(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=We(this.x,e,t),this.y=We(this.y,e,t),this.z=We(this.z,e,t),this.w=We(this.w,e,t),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(We(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class sl extends hi{constructor(e=1,t=1,n={}){super(),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=1,this.scissor=new rt(0,0,e,t),this.scissorTest=!1,this.viewport=new rt(0,0,e,t);const s={width:e,height:t,depth:1};n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:1006,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1},n);const r=new Ct(s,n.mapping,n.wrapS,n.wrapT,n.magFilter,n.minFilter,n.format,n.type,n.anisotropy,n.colorSpace);r.flipY=!1,r.generateMipmaps=n.generateMipmaps,r.internalFormat=n.internalFormat,this.textures=[];const a=n.count;for(let l=0;l<a;l++)this.textures[l]=r.clone(),this.textures[l].isRenderTargetTexture=!0,this.textures[l].renderTarget=this;this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),e!==null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=e,this.textures[s].image.height=t,this.textures[s].image.depth=n;this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;const s=Object.assign({},e.textures[t].image);this.textures[t].source=new js(s)}return this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,e.depthTexture!==null&&(this.depthTexture=e.depthTexture.clone()),this.samples=e.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}}class Un extends sl{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}}class ia extends Ct{constructor(e=null,t=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=1003,this.minFilter=1003,this.wrapR=1001,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}}class rl extends Ct{constructor(e=null,t=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=1003,this.minFilter=1003,this.wrapR=1001,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class Hi{constructor(e=0,t=0,n=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=s}static slerpFlat(e,t,n,s,r,a,l){let o=n[s+0],c=n[s+1],d=n[s+2],h=n[s+3];const u=r[a+0],p=r[a+1],m=r[a+2],x=r[a+3];if(l===0){e[t+0]=o,e[t+1]=c,e[t+2]=d,e[t+3]=h;return}if(l===1){e[t+0]=u,e[t+1]=p,e[t+2]=m,e[t+3]=x;return}if(h!==x||o!==u||c!==p||d!==m){let g=1-l;const f=o*u+c*p+d*m+h*x,v=f>=0?1:-1,S=1-f*f;if(S>Number.EPSILON){const A=Math.sqrt(S),b=Math.atan2(A,f*v);g=Math.sin(g*b)/A,l=Math.sin(l*b)/A}const y=l*v;if(o=o*g+u*y,c=c*g+p*y,d=d*g+m*y,h=h*g+x*y,g===1-l){const A=1/Math.sqrt(o*o+c*c+d*d+h*h);o*=A,c*=A,d*=A,h*=A}}e[t]=o,e[t+1]=c,e[t+2]=d,e[t+3]=h}static multiplyQuaternionsFlat(e,t,n,s,r,a){const l=n[s],o=n[s+1],c=n[s+2],d=n[s+3],h=r[a],u=r[a+1],p=r[a+2],m=r[a+3];return e[t]=l*m+d*h+o*p-c*u,e[t+1]=o*m+d*u+c*h-l*p,e[t+2]=c*m+d*p+l*u-o*h,e[t+3]=d*m-l*h-o*u-c*p,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,s){return this._x=e,this._y=t,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){const n=e._x,s=e._y,r=e._z,a=e._order,l=Math.cos,o=Math.sin,c=l(n/2),d=l(s/2),h=l(r/2),u=o(n/2),p=o(s/2),m=o(r/2);switch(a){case"XYZ":this._x=u*d*h+c*p*m,this._y=c*p*h-u*d*m,this._z=c*d*m+u*p*h,this._w=c*d*h-u*p*m;break;case"YXZ":this._x=u*d*h+c*p*m,this._y=c*p*h-u*d*m,this._z=c*d*m-u*p*h,this._w=c*d*h+u*p*m;break;case"ZXY":this._x=u*d*h-c*p*m,this._y=c*p*h+u*d*m,this._z=c*d*m+u*p*h,this._w=c*d*h-u*p*m;break;case"ZYX":this._x=u*d*h-c*p*m,this._y=c*p*h+u*d*m,this._z=c*d*m-u*p*h,this._w=c*d*h+u*p*m;break;case"YZX":this._x=u*d*h+c*p*m,this._y=c*p*h+u*d*m,this._z=c*d*m-u*p*h,this._w=c*d*h-u*p*m;break;case"XZY":this._x=u*d*h-c*p*m,this._y=c*p*h-u*d*m,this._z=c*d*m+u*p*h,this._w=c*d*h+u*p*m;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){const n=t/2,s=Math.sin(n);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){const t=e.elements,n=t[0],s=t[4],r=t[8],a=t[1],l=t[5],o=t[9],c=t[2],d=t[6],h=t[10],u=n+l+h;if(u>0){const p=.5/Math.sqrt(u+1);this._w=.25/p,this._x=(d-o)*p,this._y=(r-c)*p,this._z=(a-s)*p}else if(n>l&&n>h){const p=2*Math.sqrt(1+n-l-h);this._w=(d-o)/p,this._x=.25*p,this._y=(s+a)/p,this._z=(r+c)/p}else if(l>h){const p=2*Math.sqrt(1+l-n-h);this._w=(r-c)/p,this._x=(s+a)/p,this._y=.25*p,this._z=(o+d)/p}else{const p=2*Math.sqrt(1+h-n-l);this._w=(a-s)/p,this._x=(r+c)/p,this._y=(o+d)/p,this._z=.25*p}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<Number.EPSILON?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(We(this.dot(e),-1,1)))}rotateTowards(e,t){const n=this.angleTo(e);if(n===0)return this;const s=Math.min(1,t/n);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){const n=e._x,s=e._y,r=e._z,a=e._w,l=t._x,o=t._y,c=t._z,d=t._w;return this._x=n*d+a*l+s*c-r*o,this._y=s*d+a*o+r*l-n*c,this._z=r*d+a*c+n*o-s*l,this._w=a*d-n*l-s*o-r*c,this._onChangeCallback(),this}slerp(e,t){if(t===0)return this;if(t===1)return this.copy(e);const n=this._x,s=this._y,r=this._z,a=this._w;let l=a*e._w+n*e._x+s*e._y+r*e._z;if(l<0?(this._w=-e._w,this._x=-e._x,this._y=-e._y,this._z=-e._z,l=-l):this.copy(e),l>=1)return this._w=a,this._x=n,this._y=s,this._z=r,this;const o=1-l*l;if(o<=Number.EPSILON){const p=1-t;return this._w=p*a+t*this._w,this._x=p*n+t*this._x,this._y=p*s+t*this._y,this._z=p*r+t*this._z,this.normalize(),this}const c=Math.sqrt(o),d=Math.atan2(c,l),h=Math.sin((1-t)*d)/c,u=Math.sin(t*d)/c;return this._w=a*h+this._w*u,this._x=n*h+this._x*u,this._y=s*h+this._y*u,this._z=r*h+this._z*u,this._onChangeCallback(),this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){const e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(e),s*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class z{constructor(e=0,t=0,n=0){z.prototype.isVector3=!0,this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(sa.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(sa.setFromAxisAngle(e,t))}applyMatrix3(e){const t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6]*s,this.y=r[1]*t+r[4]*n+r[7]*s,this.z=r[2]*t+r[5]*n+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){const t=this.x,n=this.y,s=this.z,r=e.elements,a=1/(r[3]*t+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*n+r[8]*s+r[12])*a,this.y=(r[1]*t+r[5]*n+r[9]*s+r[13])*a,this.z=(r[2]*t+r[6]*n+r[10]*s+r[14])*a,this}applyQuaternion(e){const t=this.x,n=this.y,s=this.z,r=e.x,a=e.y,l=e.z,o=e.w,c=2*(a*s-l*n),d=2*(l*t-r*s),h=2*(r*n-a*t);return this.x=t+o*c+a*h-l*d,this.y=n+o*d+l*c-r*h,this.z=s+o*h+r*d-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){const t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*n+r[8]*s,this.y=r[1]*t+r[5]*n+r[9]*s,this.z=r[2]*t+r[6]*n+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=We(this.x,e.x,t.x),this.y=We(this.y,e.y,t.y),this.z=We(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=We(this.x,e,t),this.y=We(this.y,e,t),this.z=We(this.z,e,t),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(We(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){const n=e.x,s=e.y,r=e.z,a=t.x,l=t.y,o=t.z;return this.x=s*o-r*l,this.y=r*a-n*o,this.z=n*l-s*a,this}projectOnVector(e){const t=e.lengthSq();if(t===0)return this.set(0,0,0);const n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return $s.copy(this).projectOnVector(e),this.sub($s)}reflect(e){return this.sub($s.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const n=this.dot(e)/t;return Math.acos(We(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,n=this.y-e.y,s=this.z-e.z;return t*t+n*n+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){const s=Math.sin(t)*e;return this.x=s*Math.sin(n),this.y=Math.cos(t)*e,this.z=s*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){const t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){const t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}const $s=new z,sa=new Hi;class Xn{constructor(e=new z(1/0,1/0,1/0),t=new z(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(en.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(en.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){const n=en.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);const n=e.geometry;if(n!==void 0){const r=n.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0)for(let a=0,l=r.count;a<l;a++)e.isMesh===!0?e.getVertexPosition(a,en):en.fromBufferAttribute(r,a),en.applyMatrix4(e.matrixWorld),this.expandByPoint(en);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),as.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),as.copy(n.boundingBox)),as.applyMatrix4(e.matrixWorld),this.union(as)}const s=e.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,en),en.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(Vi),os.subVectors(this.max,Vi),ui.subVectors(e.a,Vi),pi.subVectors(e.b,Vi),mi.subVectors(e.c,Vi),Fn.subVectors(pi,ui),Nn.subVectors(mi,pi),qn.subVectors(ui,mi);let t=[0,-Fn.z,Fn.y,0,-Nn.z,Nn.y,0,-qn.z,qn.y,Fn.z,0,-Fn.x,Nn.z,0,-Nn.x,qn.z,0,-qn.x,-Fn.y,Fn.x,0,-Nn.y,Nn.x,0,-qn.y,qn.x,0];return!Js(t,ui,pi,mi,os)||(t=[1,0,0,0,1,0,0,0,1],!Js(t,ui,pi,mi,os))?!1:(ls.crossVectors(Fn,Nn),t=[ls.x,ls.y,ls.z],Js(t,ui,pi,mi,os))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,en).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(en).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(bn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),bn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),bn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),bn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),bn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),bn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),bn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),bn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(bn),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}}const bn=[new z,new z,new z,new z,new z,new z,new z,new z],en=new z,as=new Xn,ui=new z,pi=new z,mi=new z,Fn=new z,Nn=new z,qn=new z,Vi=new z,os=new z,ls=new z,Yn=new z;function Js(i,e,t,n,s){for(let r=0,a=i.length-3;r<=a;r+=3){Yn.fromArray(i,r);const l=s.x*Math.abs(Yn.x)+s.y*Math.abs(Yn.y)+s.z*Math.abs(Yn.z),o=e.dot(Yn),c=t.dot(Yn),d=n.dot(Yn);if(Math.max(-Math.max(o,c,d),Math.min(o,c,d))>l)return!1}return!0}const al=new Xn,Wi=new z,Zs=new z;class gi{constructor(e=new z,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){const n=this.center;t!==void 0?n.copy(t):al.setFromPoints(e).getCenter(n);let s=0;for(let r=0,a=e.length;r<a;r++)s=Math.max(s,n.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){const t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){const n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;Wi.subVectors(e,this.center);const t=Wi.lengthSq();if(t>this.radius*this.radius){const n=Math.sqrt(t),s=(n-this.radius)*.5;this.center.addScaledVector(Wi,s/n),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(Zs.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(Wi.copy(e.center).add(Zs)),this.expandByPoint(Wi.copy(e.center).sub(Zs))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}}const En=new z,Qs=new z,cs=new z,Bn=new z,er=new z,hs=new z,tr=new z;class nr{constructor(e=new z,t=new z(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,En)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);const n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){const t=En.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(En.copy(this.origin).addScaledVector(this.direction,t),En.distanceToSquared(e))}distanceSqToSegment(e,t,n,s){Qs.copy(e).add(t).multiplyScalar(.5),cs.copy(t).sub(e).normalize(),Bn.copy(this.origin).sub(Qs);const r=e.distanceTo(t)*.5,a=-this.direction.dot(cs),l=Bn.dot(this.direction),o=-Bn.dot(cs),c=Bn.lengthSq(),d=Math.abs(1-a*a);let h,u,p,m;if(d>0)if(h=a*o-l,u=a*l-o,m=r*d,h>=0)if(u>=-m)if(u<=m){const x=1/d;h*=x,u*=x,p=h*(h+a*u+2*l)+u*(a*h+u+2*o)+c}else u=r,h=Math.max(0,-(a*u+l)),p=-h*h+u*(u+2*o)+c;else u=-r,h=Math.max(0,-(a*u+l)),p=-h*h+u*(u+2*o)+c;else u<=-m?(h=Math.max(0,-(-a*r+l)),u=h>0?-r:Math.min(Math.max(-r,-o),r),p=-h*h+u*(u+2*o)+c):u<=m?(h=0,u=Math.min(Math.max(-r,-o),r),p=u*(u+2*o)+c):(h=Math.max(0,-(a*r+l)),u=h>0?r:Math.min(Math.max(-r,-o),r),p=-h*h+u*(u+2*o)+c);else u=a>0?-r:r,h=Math.max(0,-(a*u+l)),p=-h*h+u*(u+2*o)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,h),s&&s.copy(Qs).addScaledVector(cs,u),p}intersectSphere(e,t){En.subVectors(e.center,this.origin);const n=En.dot(this.direction),s=En.dot(En)-n*n,r=e.radius*e.radius;if(s>r)return null;const a=Math.sqrt(r-s),l=n-a,o=n+a;return o<0?null:l<0?this.at(o,t):this.at(l,t)}intersectsSphere(e){return this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){const t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;const n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){const n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){const t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,s,r,a,l,o;const c=1/this.direction.x,d=1/this.direction.y,h=1/this.direction.z,u=this.origin;return c>=0?(n=(e.min.x-u.x)*c,s=(e.max.x-u.x)*c):(n=(e.max.x-u.x)*c,s=(e.min.x-u.x)*c),d>=0?(r=(e.min.y-u.y)*d,a=(e.max.y-u.y)*d):(r=(e.max.y-u.y)*d,a=(e.min.y-u.y)*d),n>a||r>s||((r>n||isNaN(n))&&(n=r),(a<s||isNaN(s))&&(s=a),h>=0?(l=(e.min.z-u.z)*h,o=(e.max.z-u.z)*h):(l=(e.max.z-u.z)*h,o=(e.min.z-u.z)*h),n>o||l>s)||((l>n||n!==n)&&(n=l),(o<s||s!==s)&&(s=o),s<0)?null:this.at(n>=0?n:s,t)}intersectsBox(e){return this.intersectBox(e,En)!==null}intersectTriangle(e,t,n,s,r){er.subVectors(t,e),hs.subVectors(n,e),tr.crossVectors(er,hs);let a=this.direction.dot(tr),l;if(a>0){if(s)return null;l=1}else if(a<0)l=-1,a=-a;else return null;Bn.subVectors(this.origin,e);const o=l*this.direction.dot(hs.crossVectors(Bn,hs));if(o<0)return null;const c=l*this.direction.dot(er.cross(Bn));if(c<0||o+c>a)return null;const d=-l*Bn.dot(tr);return d<0?null:this.at(d/a,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class at{constructor(e,t,n,s,r,a,l,o,c,d,h,u,p,m,x,g){at.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,a,l,o,c,d,h,u,p,m,x,g)}set(e,t,n,s,r,a,l,o,c,d,h,u,p,m,x,g){const f=this.elements;return f[0]=e,f[4]=t,f[8]=n,f[12]=s,f[1]=r,f[5]=a,f[9]=l,f[13]=o,f[2]=c,f[6]=d,f[10]=h,f[14]=u,f[3]=p,f[7]=m,f[11]=x,f[15]=g,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new at().fromArray(this.elements)}copy(e){const t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){const t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){const t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){const t=this.elements,n=e.elements,s=1/_i.setFromMatrixColumn(e,0).length(),r=1/_i.setFromMatrixColumn(e,1).length(),a=1/_i.setFromMatrixColumn(e,2).length();return t[0]=n[0]*s,t[1]=n[1]*s,t[2]=n[2]*s,t[3]=0,t[4]=n[4]*r,t[5]=n[5]*r,t[6]=n[6]*r,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){const t=this.elements,n=e.x,s=e.y,r=e.z,a=Math.cos(n),l=Math.sin(n),o=Math.cos(s),c=Math.sin(s),d=Math.cos(r),h=Math.sin(r);if(e.order==="XYZ"){const u=a*d,p=a*h,m=l*d,x=l*h;t[0]=o*d,t[4]=-o*h,t[8]=c,t[1]=p+m*c,t[5]=u-x*c,t[9]=-l*o,t[2]=x-u*c,t[6]=m+p*c,t[10]=a*o}else if(e.order==="YXZ"){const u=o*d,p=o*h,m=c*d,x=c*h;t[0]=u+x*l,t[4]=m*l-p,t[8]=a*c,t[1]=a*h,t[5]=a*d,t[9]=-l,t[2]=p*l-m,t[6]=x+u*l,t[10]=a*o}else if(e.order==="ZXY"){const u=o*d,p=o*h,m=c*d,x=c*h;t[0]=u-x*l,t[4]=-a*h,t[8]=m+p*l,t[1]=p+m*l,t[5]=a*d,t[9]=x-u*l,t[2]=-a*c,t[6]=l,t[10]=a*o}else if(e.order==="ZYX"){const u=a*d,p=a*h,m=l*d,x=l*h;t[0]=o*d,t[4]=m*c-p,t[8]=u*c+x,t[1]=o*h,t[5]=x*c+u,t[9]=p*c-m,t[2]=-c,t[6]=l*o,t[10]=a*o}else if(e.order==="YZX"){const u=a*o,p=a*c,m=l*o,x=l*c;t[0]=o*d,t[4]=x-u*h,t[8]=m*h+p,t[1]=h,t[5]=a*d,t[9]=-l*d,t[2]=-c*d,t[6]=p*h+m,t[10]=u-x*h}else if(e.order==="XZY"){const u=a*o,p=a*c,m=l*o,x=l*c;t[0]=o*d,t[4]=-h,t[8]=c*d,t[1]=u*h+x,t[5]=a*d,t[9]=p*h-m,t[2]=m*h-p,t[6]=l*d,t[10]=x*h+u}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(ol,e,ll)}lookAt(e,t,n){const s=this.elements;return Ht.subVectors(e,t),Ht.lengthSq()===0&&(Ht.z=1),Ht.normalize(),On.crossVectors(n,Ht),On.lengthSq()===0&&(Math.abs(n.z)===1?Ht.x+=1e-4:Ht.z+=1e-4,Ht.normalize(),On.crossVectors(n,Ht)),On.normalize(),fs.crossVectors(Ht,On),s[0]=On.x,s[4]=fs.x,s[8]=Ht.x,s[1]=On.y,s[5]=fs.y,s[9]=Ht.y,s[2]=On.z,s[6]=fs.z,s[10]=Ht.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const n=e.elements,s=t.elements,r=this.elements,a=n[0],l=n[4],o=n[8],c=n[12],d=n[1],h=n[5],u=n[9],p=n[13],m=n[2],x=n[6],g=n[10],f=n[14],v=n[3],S=n[7],y=n[11],A=n[15],b=s[0],T=s[4],D=s[8],M=s[12],_=s[1],L=s[5],U=s[9],N=s[13],W=s[2],B=s[6],H=s[10],se=s[14],X=s[3],k=s[7],ee=s[11],P=s[15];return r[0]=a*b+l*_+o*W+c*X,r[4]=a*T+l*L+o*B+c*k,r[8]=a*D+l*U+o*H+c*ee,r[12]=a*M+l*N+o*se+c*P,r[1]=d*b+h*_+u*W+p*X,r[5]=d*T+h*L+u*B+p*k,r[9]=d*D+h*U+u*H+p*ee,r[13]=d*M+h*N+u*se+p*P,r[2]=m*b+x*_+g*W+f*X,r[6]=m*T+x*L+g*B+f*k,r[10]=m*D+x*U+g*H+f*ee,r[14]=m*M+x*N+g*se+f*P,r[3]=v*b+S*_+y*W+A*X,r[7]=v*T+S*L+y*B+A*k,r[11]=v*D+S*U+y*H+A*ee,r[15]=v*M+S*N+y*se+A*P,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){const e=this.elements,t=e[0],n=e[4],s=e[8],r=e[12],a=e[1],l=e[5],o=e[9],c=e[13],d=e[2],h=e[6],u=e[10],p=e[14],m=e[3],x=e[7],g=e[11],f=e[15];return m*(+r*o*h-s*c*h-r*l*u+n*c*u+s*l*p-n*o*p)+x*(+t*o*p-t*c*u+r*a*u-s*a*p+s*c*d-r*o*d)+g*(+t*c*h-t*l*p-r*a*h+n*a*p+r*l*d-n*c*d)+f*(-s*l*d-t*o*h+t*l*u+s*a*h-n*a*u+n*o*d)}transpose(){const e=this.elements;let t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){const s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=n),this}invert(){const e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],l=e[5],o=e[6],c=e[7],d=e[8],h=e[9],u=e[10],p=e[11],m=e[12],x=e[13],g=e[14],f=e[15],v=h*g*c-x*u*c+x*o*p-l*g*p-h*o*f+l*u*f,S=m*u*c-d*g*c-m*o*p+a*g*p+d*o*f-a*u*f,y=d*x*c-m*h*c+m*l*p-a*x*p-d*l*f+a*h*f,A=m*h*o-d*x*o-m*l*u+a*x*u+d*l*g-a*h*g,b=t*v+n*S+s*y+r*A;if(b===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const T=1/b;return e[0]=v*T,e[1]=(x*u*r-h*g*r-x*s*p+n*g*p+h*s*f-n*u*f)*T,e[2]=(l*g*r-x*o*r+x*s*c-n*g*c-l*s*f+n*o*f)*T,e[3]=(h*o*r-l*u*r-h*s*c+n*u*c+l*s*p-n*o*p)*T,e[4]=S*T,e[5]=(d*g*r-m*u*r+m*s*p-t*g*p-d*s*f+t*u*f)*T,e[6]=(m*o*r-a*g*r-m*s*c+t*g*c+a*s*f-t*o*f)*T,e[7]=(a*u*r-d*o*r+d*s*c-t*u*c-a*s*p+t*o*p)*T,e[8]=y*T,e[9]=(m*h*r-d*x*r-m*n*p+t*x*p+d*n*f-t*h*f)*T,e[10]=(a*x*r-m*l*r+m*n*c-t*x*c-a*n*f+t*l*f)*T,e[11]=(d*l*r-a*h*r-d*n*c+t*h*c+a*n*p-t*l*p)*T,e[12]=A*T,e[13]=(d*x*s-m*h*s+m*n*u-t*x*u-d*n*g+t*h*g)*T,e[14]=(m*l*s-a*x*s-m*n*o+t*x*o+a*n*g-t*l*g)*T,e[15]=(a*h*s-d*l*s+d*n*o-t*h*o-a*n*u+t*l*u)*T,this}scale(e){const t=this.elements,n=e.x,s=e.y,r=e.z;return t[0]*=n,t[4]*=s,t[8]*=r,t[1]*=n,t[5]*=s,t[9]*=r,t[2]*=n,t[6]*=s,t[10]*=r,t[3]*=n,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){const e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,s))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){const t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){const n=Math.cos(t),s=Math.sin(t),r=1-n,a=e.x,l=e.y,o=e.z,c=r*a,d=r*l;return this.set(c*a+n,c*l-s*o,c*o+s*l,0,c*l+s*o,d*l+n,d*o-s*a,0,c*o-s*l,d*o+s*a,r*o*o+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,s,r,a){return this.set(1,n,r,0,e,1,a,0,t,s,1,0,0,0,0,1),this}compose(e,t,n){const s=this.elements,r=t._x,a=t._y,l=t._z,o=t._w,c=r+r,d=a+a,h=l+l,u=r*c,p=r*d,m=r*h,x=a*d,g=a*h,f=l*h,v=o*c,S=o*d,y=o*h,A=n.x,b=n.y,T=n.z;return s[0]=(1-(x+f))*A,s[1]=(p+y)*A,s[2]=(m-S)*A,s[3]=0,s[4]=(p-y)*b,s[5]=(1-(u+f))*b,s[6]=(g+v)*b,s[7]=0,s[8]=(m+S)*T,s[9]=(g-v)*T,s[10]=(1-(u+x))*T,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,n){const s=this.elements;let r=_i.set(s[0],s[1],s[2]).length();const a=_i.set(s[4],s[5],s[6]).length(),l=_i.set(s[8],s[9],s[10]).length();this.determinant()<0&&(r=-r),e.x=s[12],e.y=s[13],e.z=s[14],tn.copy(this);const c=1/r,d=1/a,h=1/l;return tn.elements[0]*=c,tn.elements[1]*=c,tn.elements[2]*=c,tn.elements[4]*=d,tn.elements[5]*=d,tn.elements[6]*=d,tn.elements[8]*=h,tn.elements[9]*=h,tn.elements[10]*=h,t.setFromRotationMatrix(tn),n.x=r,n.y=a,n.z=l,this}makePerspective(e,t,n,s,r,a,l=2e3){const o=this.elements,c=2*r/(t-e),d=2*r/(n-s),h=(t+e)/(t-e),u=(n+s)/(n-s);let p,m;if(l===2e3)p=-(a+r)/(a-r),m=-2*a*r/(a-r);else if(l===2001)p=-a/(a-r),m=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+l);return o[0]=c,o[4]=0,o[8]=h,o[12]=0,o[1]=0,o[5]=d,o[9]=u,o[13]=0,o[2]=0,o[6]=0,o[10]=p,o[14]=m,o[3]=0,o[7]=0,o[11]=-1,o[15]=0,this}makeOrthographic(e,t,n,s,r,a,l=2e3){const o=this.elements,c=1/(t-e),d=1/(n-s),h=1/(a-r),u=(t+e)*c,p=(n+s)*d;let m,x;if(l===2e3)m=(a+r)*h,x=-2*h;else if(l===2001)m=r*h,x=-1*h;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+l);return o[0]=2*c,o[4]=0,o[8]=0,o[12]=-u,o[1]=0,o[5]=2*d,o[9]=0,o[13]=-p,o[2]=0,o[6]=0,o[10]=x,o[14]=-m,o[3]=0,o[7]=0,o[11]=0,o[15]=1,this}equals(e){const t=this.elements,n=e.elements;for(let s=0;s<16;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){const n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}}const _i=new z,tn=new at,ol=new z(0,0,0),ll=new z(1,1,1),On=new z,fs=new z,Ht=new z,ra=new at,aa=new Hi;class gn{constructor(e=0,t=0,n=0,s=gn.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,s=this._order){return this._x=e,this._y=t,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){const s=e.elements,r=s[0],a=s[4],l=s[8],o=s[1],c=s[5],d=s[9],h=s[2],u=s[6],p=s[10];switch(t){case"XYZ":this._y=Math.asin(We(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-d,p),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(u,c),this._z=0);break;case"YXZ":this._x=Math.asin(-We(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(l,p),this._z=Math.atan2(o,c)):(this._y=Math.atan2(-h,r),this._z=0);break;case"ZXY":this._x=Math.asin(We(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(-h,p),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(o,r));break;case"ZYX":this._y=Math.asin(-We(h,-1,1)),Math.abs(h)<.9999999?(this._x=Math.atan2(u,p),this._z=Math.atan2(o,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(We(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-d,c),this._y=Math.atan2(-h,r)):(this._x=0,this._y=Math.atan2(l,p));break;case"XZY":this._z=Math.asin(-We(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(u,c),this._y=Math.atan2(l,r)):(this._x=Math.atan2(-d,p),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return ra.makeRotationFromQuaternion(e),this.setFromRotationMatrix(ra,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return aa.setFromEuler(this),this.setFromQuaternion(aa,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}gn.DEFAULT_ORDER="XYZ";class ir{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}}let cl=0;const oa=new z,vi=new Hi,Tn=new at,ds=new z,Xi=new z,hl=new z,fl=new Hi,la=new z(1,0,0),ca=new z(0,1,0),ha=new z(0,0,1),fa={type:"added"},dl={type:"removed"},xi={type:"childadded",child:null},sr={type:"childremoved",child:null};class xt extends hi{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:cl++}),this.uuid=zi(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=xt.DEFAULT_UP.clone();const e=new z,t=new gn,n=new Hi,s=new z(1,1,1);function r(){n.setFromEuler(t,!1)}function a(){t.setFromQuaternion(n,void 0,!1)}t._onChange(r),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new at},normalMatrix:{value:new Ne}}),this.matrix=new at,this.matrixWorld=new at,this.matrixAutoUpdate=xt.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=xt.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new ir,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return vi.setFromAxisAngle(e,t),this.quaternion.multiply(vi),this}rotateOnWorldAxis(e,t){return vi.setFromAxisAngle(e,t),this.quaternion.premultiply(vi),this}rotateX(e){return this.rotateOnAxis(la,e)}rotateY(e){return this.rotateOnAxis(ca,e)}rotateZ(e){return this.rotateOnAxis(ha,e)}translateOnAxis(e,t){return oa.copy(e).applyQuaternion(this.quaternion),this.position.add(oa.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(la,e)}translateY(e){return this.translateOnAxis(ca,e)}translateZ(e){return this.translateOnAxis(ha,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Tn.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?ds.copy(e):ds.set(e,t,n);const s=this.parent;this.updateWorldMatrix(!0,!1),Xi.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Tn.lookAt(Xi,ds,this.up):Tn.lookAt(ds,Xi,this.up),this.quaternion.setFromRotationMatrix(Tn),s&&(Tn.extractRotation(s.matrixWorld),vi.setFromRotationMatrix(Tn),this.quaternion.premultiply(vi.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(fa),xi.child=e,this.dispatchEvent(xi),xi.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}const t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(dl),sr.child=e,this.dispatchEvent(sr),sr.child=null),this}removeFromParent(){const e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Tn.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Tn.multiply(e.parent.matrixWorld)),e.applyMatrix4(Tn),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(fa),xi.child=e,this.dispatchEvent(xi),xi.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,s=this.children.length;n<s;n++){const a=this.children[n].getObjectByProperty(e,t);if(a!==void 0)return a}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);const s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Xi,e,hl),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Xi,fl,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);const t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);const t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);const t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverseVisible(e)}traverseAncestors(e){const t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);const t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t){const n=this.parent;if(e===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),t===!0){const s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].updateWorldMatrix(!1,!0)}}toJSON(e){const t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});const s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.visibility=this._visibility,s.active=this._active,s.bounds=this._bounds.map(l=>({boxInitialized:l.boxInitialized,boxMin:l.box.min.toArray(),boxMax:l.box.max.toArray(),sphereInitialized:l.sphereInitialized,sphereRadius:l.sphere.radius,sphereCenter:l.sphere.center.toArray()})),s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.geometryCount=this._geometryCount,s.matricesTexture=this._matricesTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere={center:s.boundingSphere.center.toArray(),radius:s.boundingSphere.radius}),this.boundingBox!==null&&(s.boundingBox={min:s.boundingBox.min.toArray(),max:s.boundingBox.max.toArray()}));function r(l,o){return l[o.uuid]===void 0&&(l[o.uuid]=o.toJSON(e)),o.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);const l=this.geometry.parameters;if(l!==void 0&&l.shapes!==void 0){const o=l.shapes;if(Array.isArray(o))for(let c=0,d=o.length;c<d;c++){const h=o[c];r(e.shapes,h)}else r(e.shapes,o)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const l=[];for(let o=0,c=this.material.length;o<c;o++)l.push(r(e.materials,this.material[o]));s.material=l}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let l=0;l<this.children.length;l++)s.children.push(this.children[l].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let l=0;l<this.animations.length;l++){const o=this.animations[l];s.animations.push(r(e.animations,o))}}if(t){const l=a(e.geometries),o=a(e.materials),c=a(e.textures),d=a(e.images),h=a(e.shapes),u=a(e.skeletons),p=a(e.animations),m=a(e.nodes);l.length>0&&(n.geometries=l),o.length>0&&(n.materials=o),c.length>0&&(n.textures=c),d.length>0&&(n.images=d),h.length>0&&(n.shapes=h),u.length>0&&(n.skeletons=u),p.length>0&&(n.animations=p),m.length>0&&(n.nodes=m)}return n.object=s,n;function a(l){const o=[];for(const c in l){const d=l[c];delete d.metadata,o.push(d)}return o}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){const s=e.children[n];this.add(s.clone())}return this}}xt.DEFAULT_UP=new z(0,1,0),xt.DEFAULT_MATRIX_AUTO_UPDATE=!0,xt.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;const nn=new z,wn=new z,rr=new z,An=new z,Mi=new z,yi=new z,da=new z,ar=new z,or=new z,lr=new z,cr=new rt,hr=new rt,fr=new rt;class sn{constructor(e=new z,t=new z,n=new z){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,s){s.subVectors(n,t),nn.subVectors(e,t),s.cross(nn);const r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,t,n,s,r){nn.subVectors(s,t),wn.subVectors(n,t),rr.subVectors(e,t);const a=nn.dot(nn),l=nn.dot(wn),o=nn.dot(rr),c=wn.dot(wn),d=wn.dot(rr),h=a*c-l*l;if(h===0)return r.set(0,0,0),null;const u=1/h,p=(c*o-l*d)*u,m=(a*d-l*o)*u;return r.set(1-p-m,m,p)}static containsPoint(e,t,n,s){return this.getBarycoord(e,t,n,s,An)===null?!1:An.x>=0&&An.y>=0&&An.x+An.y<=1}static getInterpolation(e,t,n,s,r,a,l,o){return this.getBarycoord(e,t,n,s,An)===null?(o.x=0,o.y=0,"z"in o&&(o.z=0),"w"in o&&(o.w=0),null):(o.setScalar(0),o.addScaledVector(r,An.x),o.addScaledVector(a,An.y),o.addScaledVector(l,An.z),o)}static getInterpolatedAttribute(e,t,n,s,r,a){return cr.setScalar(0),hr.setScalar(0),fr.setScalar(0),cr.fromBufferAttribute(e,t),hr.fromBufferAttribute(e,n),fr.fromBufferAttribute(e,s),a.setScalar(0),a.addScaledVector(cr,r.x),a.addScaledVector(hr,r.y),a.addScaledVector(fr,r.z),a}static isFrontFacing(e,t,n,s){return nn.subVectors(n,t),wn.subVectors(e,t),nn.cross(wn).dot(s)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,s){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,n,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return nn.subVectors(this.c,this.b),wn.subVectors(this.a,this.b),nn.cross(wn).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(.3333333333333333)}getNormal(e){return sn.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return sn.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,n,s,r){return sn.getInterpolation(e,this.a,this.b,this.c,t,n,s,r)}containsPoint(e){return sn.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return sn.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){const n=this.a,s=this.b,r=this.c;let a,l;Mi.subVectors(s,n),yi.subVectors(r,n),ar.subVectors(e,n);const o=Mi.dot(ar),c=yi.dot(ar);if(o<=0&&c<=0)return t.copy(n);or.subVectors(e,s);const d=Mi.dot(or),h=yi.dot(or);if(d>=0&&h<=d)return t.copy(s);const u=o*h-d*c;if(u<=0&&o>=0&&d<=0)return a=o/(o-d),t.copy(n).addScaledVector(Mi,a);lr.subVectors(e,r);const p=Mi.dot(lr),m=yi.dot(lr);if(m>=0&&p<=m)return t.copy(r);const x=p*c-o*m;if(x<=0&&c>=0&&m<=0)return l=c/(c-m),t.copy(n).addScaledVector(yi,l);const g=d*m-p*h;if(g<=0&&h-d>=0&&p-m>=0)return da.subVectors(r,s),l=(h-d)/(h-d+(p-m)),t.copy(s).addScaledVector(da,l);const f=1/(g+x+u);return a=x*f,l=u*f,t.copy(n).addScaledVector(Mi,a).addScaledVector(yi,l)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}}const ua={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},kn={h:0,s:0,l:0},us={h:0,s:0,l:0};function dr(i,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<.16666666666666666?i+(e-i)*6*t:t<.5?e:t<.6666666666666666?i+(e-i)*6*(.6666666666666666-t):i}class Oe{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){const s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=Ot){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,Qe.toWorkingColorSpace(this,t),this}setRGB(e,t,n,s=Qe.workingColorSpace){return this.r=e,this.g=t,this.b=n,Qe.toWorkingColorSpace(this,s),this}setHSL(e,t,n,s=Qe.workingColorSpace){if(e=Ko(e,1),t=We(t,0,1),n=We(n,0,1),t===0)this.r=this.g=this.b=n;else{const r=n<=.5?n*(1+t):n+t-n*t,a=2*n-r;this.r=dr(a,r,e+.3333333333333333),this.g=dr(a,r,e),this.b=dr(a,r,e-.3333333333333333)}return Qe.toWorkingColorSpace(this,s),this}setStyle(e,t=Ot){function n(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r;const a=s[1],l=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(l))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(l))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,t);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(l))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:console.warn("THREE.Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){const r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(a===6)return this.setHex(parseInt(r,16),t);console.warn("THREE.Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=Ot){const n=ua[e.toLowerCase()];return n!==void 0?this.setHex(n,t):console.warn("THREE.Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=Sn(e.r),this.g=Sn(e.g),this.b=Sn(e.b),this}copyLinearToSRGB(e){return this.r=fi(e.r),this.g=fi(e.g),this.b=fi(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=Ot){return Qe.fromWorkingColorSpace(Pt.copy(this),e),Math.round(We(Pt.r*255,0,255))*65536+Math.round(We(Pt.g*255,0,255))*256+Math.round(We(Pt.b*255,0,255))}getHexString(e=Ot){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=Qe.workingColorSpace){Qe.fromWorkingColorSpace(Pt.copy(this),t);const n=Pt.r,s=Pt.g,r=Pt.b,a=Math.max(n,s,r),l=Math.min(n,s,r);let o,c;const d=(l+a)/2;if(l===a)o=0,c=0;else{const h=a-l;switch(c=d<=.5?h/(a+l):h/(2-a-l),a){case n:o=(s-r)/h+(s<r?6:0);break;case s:o=(r-n)/h+2;break;case r:o=(n-s)/h+4;break}o/=6}return e.h=o,e.s=c,e.l=d,e}getRGB(e,t=Qe.workingColorSpace){return Qe.fromWorkingColorSpace(Pt.copy(this),t),e.r=Pt.r,e.g=Pt.g,e.b=Pt.b,e}getStyle(e=Ot){Qe.fromWorkingColorSpace(Pt.copy(this),e);const t=Pt.r,n=Pt.g,s=Pt.b;return e!==Ot?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(e,t,n){return this.getHSL(kn),this.setHSL(kn.h+e,kn.s+t,kn.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(kn),e.getHSL(us);const n=qs(kn.h,us.h,t),s=qs(kn.s,us.s,t),r=qs(kn.l,us.l,t);return this.setHSL(n,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){const t=this.r,n=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*n+r[6]*s,this.g=r[1]*t+r[4]*n+r[7]*s,this.b=r[2]*t+r[5]*n+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const Pt=new Oe;Oe.NAMES=ua;let ul=0;class Si extends hi{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:ul++}),this.uuid=zi(),this.name="",this.type="Material",this.blending=1,this.side=0,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=204,this.blendDst=205,this.blendEquation=100,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Oe(0,0,0),this.blendAlpha=0,this.depthFunc=3,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=519,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=7680,this.stencilZFail=7680,this.stencilZPass=7680,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(const t in e){const n=e[t];if(n===void 0){console.warn(`THREE.Material: parameter '${t}' has value of undefined.`);continue}const s=this[t];if(s===void 0){console.warn(`THREE.Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[t]=n}}toJSON(e){const t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});const n={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==1&&(n.blending=this.blending),this.side!==0&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==204&&(n.blendSrc=this.blendSrc),this.blendDst!==205&&(n.blendDst=this.blendDst),this.blendEquation!==100&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==3&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==519&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==7680&&(n.stencilFail=this.stencilFail),this.stencilZFail!==7680&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==7680&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){const a=[];for(const l in r){const o=r[l];delete o.metadata,a.push(o)}return a}if(t){const r=s(e.textures),a=s(e.images);r.length>0&&(n.textures=r),a.length>0&&(n.images=a)}return n}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;const t=e.clippingPlanes;let n=null;if(t!==null){const s=t.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}onBuild(){console.warn("Material: onBuild() has been removed.")}}class rn extends Si{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Oe(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new gn,this.combine=0,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}}const gt=new z,ps=new Xe;let pl=0;class an{constructor(e,t,n=!1){if(Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:pl++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=35044,this.updateRanges=[],this.gpuType=1015,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[n+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)ps.fromBufferAttribute(this,t),ps.applyMatrix3(e),this.setXY(t,ps.x,ps.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)gt.fromBufferAttribute(this,t),gt.applyMatrix3(e),this.setXYZ(t,gt.x,gt.y,gt.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)gt.fromBufferAttribute(this,t),gt.applyMatrix4(e),this.setXYZ(t,gt.x,gt.y,gt.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)gt.fromBufferAttribute(this,t),gt.applyNormalMatrix(e),this.setXYZ(t,gt.x,gt.y,gt.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)gt.fromBufferAttribute(this,t),gt.transformDirection(e),this.setXYZ(t,gt.x,gt.y,gt.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=Gi(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=kt(n,this.array)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=Gi(t,this.array)),t}setX(e,t){return this.normalized&&(t=kt(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=Gi(t,this.array)),t}setY(e,t){return this.normalized&&(t=kt(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=Gi(t,this.array)),t}setZ(e,t){return this.normalized&&(t=kt(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=Gi(t,this.array)),t}setW(e,t){return this.normalized&&(t=kt(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=kt(t,this.array),n=kt(n,this.array)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,s){return e*=this.itemSize,this.normalized&&(t=kt(t,this.array),n=kt(n,this.array),s=kt(s,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e*=this.itemSize,this.normalized&&(t=kt(t,this.array),n=kt(n,this.array),s=kt(s,this.array),r=kt(r,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(e.name=this.name),this.usage!==35044&&(e.usage=this.usage),e}}class pa extends an{constructor(e,t,n){super(new Uint16Array(e),t,n)}}class ma extends an{constructor(e,t,n){super(new Uint32Array(e),t,n)}}class zt extends an{constructor(e,t,n){super(new Float32Array(e),t,n)}}let ml=0;const Kt=new at,ur=new xt,bi=new z,Vt=new Xn,qi=new Xn,bt=new z;class on extends hi{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:ml++}),this.uuid=zi(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(Qr(e)?ma:pa)(e,1):this.index=e,this}setIndirect(e){return this.indirect=e,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){const t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);const n=this.attributes.normal;if(n!==void 0){const r=new Ne().getNormalMatrix(e);n.applyNormalMatrix(r),n.needsUpdate=!0}const s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(e){return Kt.makeRotationFromQuaternion(e),this.applyMatrix4(Kt),this}rotateX(e){return Kt.makeRotationX(e),this.applyMatrix4(Kt),this}rotateY(e){return Kt.makeRotationY(e),this.applyMatrix4(Kt),this}rotateZ(e){return Kt.makeRotationZ(e),this.applyMatrix4(Kt),this}translate(e,t,n){return Kt.makeTranslation(e,t,n),this.applyMatrix4(Kt),this}scale(e,t,n){return Kt.makeScale(e,t,n),this.applyMatrix4(Kt),this}lookAt(e){return ur.lookAt(e),ur.updateMatrix(),this.applyMatrix4(ur.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(bi).negate(),this.translate(bi.x,bi.y,bi.z),this}setFromPoints(e){const t=this.getAttribute("position");if(t===void 0){const n=[];for(let s=0,r=e.length;s<r;s++){const a=e[s];n.push(a.x,a.y,a.z||0)}this.setAttribute("position",new zt(n,3))}else{const n=Math.min(e.length,t.count);for(let s=0;s<n;s++){const r=e[s];t.setXYZ(s,r.x,r.y,r.z||0)}e.length>t.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Xn);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new z(-1/0,-1/0,-1/0),new z(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,s=t.length;n<s;n++){const r=t[n];Vt.setFromBufferAttribute(r),this.morphTargetsRelative?(bt.addVectors(this.boundingBox.min,Vt.min),this.boundingBox.expandByPoint(bt),bt.addVectors(this.boundingBox.max,Vt.max),this.boundingBox.expandByPoint(bt)):(this.boundingBox.expandByPoint(Vt.min),this.boundingBox.expandByPoint(Vt.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new gi);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new z,1/0);return}if(e){const n=this.boundingSphere.center;if(Vt.setFromBufferAttribute(e),t)for(let r=0,a=t.length;r<a;r++){const l=t[r];qi.setFromBufferAttribute(l),this.morphTargetsRelative?(bt.addVectors(Vt.min,qi.min),Vt.expandByPoint(bt),bt.addVectors(Vt.max,qi.max),Vt.expandByPoint(bt)):(Vt.expandByPoint(qi.min),Vt.expandByPoint(qi.max))}Vt.getCenter(n);let s=0;for(let r=0,a=e.count;r<a;r++)bt.fromBufferAttribute(e,r),s=Math.max(s,n.distanceToSquared(bt));if(t)for(let r=0,a=t.length;r<a;r++){const l=t[r],o=this.morphTargetsRelative;for(let c=0,d=l.count;c<d;c++)bt.fromBufferAttribute(l,c),o&&(bi.fromBufferAttribute(e,c),bt.add(bi)),s=Math.max(s,n.distanceToSquared(bt))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const n=t.position,s=t.normal,r=t.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new an(new Float32Array(4*n.count),4));const a=this.getAttribute("tangent"),l=[],o=[];for(let D=0;D<n.count;D++)l[D]=new z,o[D]=new z;const c=new z,d=new z,h=new z,u=new Xe,p=new Xe,m=new Xe,x=new z,g=new z;function f(D,M,_){c.fromBufferAttribute(n,D),d.fromBufferAttribute(n,M),h.fromBufferAttribute(n,_),u.fromBufferAttribute(r,D),p.fromBufferAttribute(r,M),m.fromBufferAttribute(r,_),d.sub(c),h.sub(c),p.sub(u),m.sub(u);const L=1/(p.x*m.y-m.x*p.y);isFinite(L)&&(x.copy(d).multiplyScalar(m.y).addScaledVector(h,-p.y).multiplyScalar(L),g.copy(h).multiplyScalar(p.x).addScaledVector(d,-m.x).multiplyScalar(L),l[D].add(x),l[M].add(x),l[_].add(x),o[D].add(g),o[M].add(g),o[_].add(g))}let v=this.groups;v.length===0&&(v=[{start:0,count:e.count}]);for(let D=0,M=v.length;D<M;++D){const _=v[D],L=_.start,U=_.count;for(let N=L,W=L+U;N<W;N+=3)f(e.getX(N+0),e.getX(N+1),e.getX(N+2))}const S=new z,y=new z,A=new z,b=new z;function T(D){A.fromBufferAttribute(s,D),b.copy(A);const M=l[D];S.copy(M),S.sub(A.multiplyScalar(A.dot(M))).normalize(),y.crossVectors(b,M);const L=y.dot(o[D])<0?-1:1;a.setXYZW(D,S.x,S.y,S.z,L)}for(let D=0,M=v.length;D<M;++D){const _=v[D],L=_.start,U=_.count;for(let N=L,W=L+U;N<W;N+=3)T(e.getX(N+0)),T(e.getX(N+1)),T(e.getX(N+2))}}computeVertexNormals(){const e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new an(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let u=0,p=n.count;u<p;u++)n.setXYZ(u,0,0,0);const s=new z,r=new z,a=new z,l=new z,o=new z,c=new z,d=new z,h=new z;if(e)for(let u=0,p=e.count;u<p;u+=3){const m=e.getX(u+0),x=e.getX(u+1),g=e.getX(u+2);s.fromBufferAttribute(t,m),r.fromBufferAttribute(t,x),a.fromBufferAttribute(t,g),d.subVectors(a,r),h.subVectors(s,r),d.cross(h),l.fromBufferAttribute(n,m),o.fromBufferAttribute(n,x),c.fromBufferAttribute(n,g),l.add(d),o.add(d),c.add(d),n.setXYZ(m,l.x,l.y,l.z),n.setXYZ(x,o.x,o.y,o.z),n.setXYZ(g,c.x,c.y,c.z)}else for(let u=0,p=t.count;u<p;u+=3)s.fromBufferAttribute(t,u+0),r.fromBufferAttribute(t,u+1),a.fromBufferAttribute(t,u+2),d.subVectors(a,r),h.subVectors(s,r),d.cross(h),n.setXYZ(u+0,d.x,d.y,d.z),n.setXYZ(u+1,d.x,d.y,d.z),n.setXYZ(u+2,d.x,d.y,d.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){const e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)bt.fromBufferAttribute(e,t),bt.normalize(),e.setXYZ(t,bt.x,bt.y,bt.z)}toNonIndexed(){function e(l,o){const c=l.array,d=l.itemSize,h=l.normalized,u=new c.constructor(o.length*d);let p=0,m=0;for(let x=0,g=o.length;x<g;x++){l.isInterleavedBufferAttribute?p=o[x]*l.data.stride+l.offset:p=o[x]*d;for(let f=0;f<d;f++)u[m++]=c[p++]}return new an(u,d,h)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const t=new on,n=this.index.array,s=this.attributes;for(const l in s){const o=s[l],c=e(o,n);t.setAttribute(l,c)}const r=this.morphAttributes;for(const l in r){const o=[],c=r[l];for(let d=0,h=c.length;d<h;d++){const u=c[d],p=e(u,n);o.push(p)}t.morphAttributes[l]=o}t.morphTargetsRelative=this.morphTargetsRelative;const a=this.groups;for(let l=0,o=a.length;l<o;l++){const c=a[l];t.addGroup(c.start,c.count,c.materialIndex)}return t}toJSON(){const e={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.type,this.name!==""&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0){const o=this.parameters;for(const c in o)o[c]!==void 0&&(e[c]=o[c]);return e}e.data={attributes:{}};const t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});const n=this.attributes;for(const o in n){const c=n[o];e.data.attributes[o]=c.toJSON(e.data)}const s={};let r=!1;for(const o in this.morphAttributes){const c=this.morphAttributes[o],d=[];for(let h=0,u=c.length;h<u;h++){const p=c[h];d.push(p.toJSON(e.data))}d.length>0&&(s[o]=d,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);const a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));const l=this.boundingSphere;return l!==null&&(e.data.boundingSphere={center:l.center.toArray(),radius:l.radius}),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const t={};this.name=e.name;const n=e.index;n!==null&&this.setIndex(n.clone(t));const s=e.attributes;for(const c in s){const d=s[c];this.setAttribute(c,d.clone(t))}const r=e.morphAttributes;for(const c in r){const d=[],h=r[c];for(let u=0,p=h.length;u<p;u++)d.push(h[u].clone(t));this.morphAttributes[c]=d}this.morphTargetsRelative=e.morphTargetsRelative;const a=e.groups;for(let c=0,d=a.length;c<d;c++){const h=a[c];this.addGroup(h.start,h.count,h.materialIndex)}const l=e.boundingBox;l!==null&&(this.boundingBox=l.clone());const o=e.boundingSphere;return o!==null&&(this.boundingSphere=o.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}}const ga=new at,jn=new nr,ms=new gi,_a=new z,gs=new z,_s=new z,vs=new z,pr=new z,xs=new z,va=new z,Ms=new z;class Ve extends xt{constructor(e=new on,t=new rn){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){const t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){const s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){const l=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[l]=r}}}}getVertexPosition(e,t){const n=this.geometry,s=n.attributes.position,r=n.morphAttributes.position,a=n.morphTargetsRelative;t.fromBufferAttribute(s,e);const l=this.morphTargetInfluences;if(r&&l){xs.set(0,0,0);for(let o=0,c=r.length;o<c;o++){const d=l[o],h=r[o];d!==0&&(pr.fromBufferAttribute(h,e),a?xs.addScaledVector(pr,d):xs.addScaledVector(pr.sub(t),d))}t.add(xs)}return t}raycast(e,t){const n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),ms.copy(n.boundingSphere),ms.applyMatrix4(r),jn.copy(e.ray).recast(e.near),!(ms.containsPoint(jn.origin)===!1&&(jn.intersectSphere(ms,_a)===null||jn.origin.distanceToSquared(_a)>(e.far-e.near)**2))&&(ga.copy(r).invert(),jn.copy(e.ray).applyMatrix4(ga),!(n.boundingBox!==null&&jn.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,jn)))}_computeIntersections(e,t,n){let s;const r=this.geometry,a=this.material,l=r.index,o=r.attributes.position,c=r.attributes.uv,d=r.attributes.uv1,h=r.attributes.normal,u=r.groups,p=r.drawRange;if(l!==null)if(Array.isArray(a))for(let m=0,x=u.length;m<x;m++){const g=u[m],f=a[g.materialIndex],v=Math.max(g.start,p.start),S=Math.min(l.count,Math.min(g.start+g.count,p.start+p.count));for(let y=v,A=S;y<A;y+=3){const b=l.getX(y),T=l.getX(y+1),D=l.getX(y+2);s=ys(this,f,e,n,c,d,h,b,T,D),s&&(s.faceIndex=Math.floor(y/3),s.face.materialIndex=g.materialIndex,t.push(s))}}else{const m=Math.max(0,p.start),x=Math.min(l.count,p.start+p.count);for(let g=m,f=x;g<f;g+=3){const v=l.getX(g),S=l.getX(g+1),y=l.getX(g+2);s=ys(this,a,e,n,c,d,h,v,S,y),s&&(s.faceIndex=Math.floor(g/3),t.push(s))}}else if(o!==void 0)if(Array.isArray(a))for(let m=0,x=u.length;m<x;m++){const g=u[m],f=a[g.materialIndex],v=Math.max(g.start,p.start),S=Math.min(o.count,Math.min(g.start+g.count,p.start+p.count));for(let y=v,A=S;y<A;y+=3){const b=y,T=y+1,D=y+2;s=ys(this,f,e,n,c,d,h,b,T,D),s&&(s.faceIndex=Math.floor(y/3),s.face.materialIndex=g.materialIndex,t.push(s))}}else{const m=Math.max(0,p.start),x=Math.min(o.count,p.start+p.count);for(let g=m,f=x;g<f;g+=3){const v=g,S=g+1,y=g+2;s=ys(this,a,e,n,c,d,h,v,S,y),s&&(s.faceIndex=Math.floor(g/3),t.push(s))}}}}function gl(i,e,t,n,s,r,a,l){let o;if(e.side===1?o=n.intersectTriangle(a,r,s,!0,l):o=n.intersectTriangle(s,r,a,e.side===0,l),o===null)return null;Ms.copy(l),Ms.applyMatrix4(i.matrixWorld);const c=t.ray.origin.distanceTo(Ms);return c<t.near||c>t.far?null:{distance:c,point:Ms.clone(),object:i}}function ys(i,e,t,n,s,r,a,l,o,c){i.getVertexPosition(l,gs),i.getVertexPosition(o,_s),i.getVertexPosition(c,vs);const d=gl(i,e,t,n,gs,_s,vs,va);if(d){const h=new z;sn.getBarycoord(va,gs,_s,vs,h),s&&(d.uv=sn.getInterpolatedAttribute(s,l,o,c,h,new Xe)),r&&(d.uv1=sn.getInterpolatedAttribute(r,l,o,c,h,new Xe)),a&&(d.normal=sn.getInterpolatedAttribute(a,l,o,c,h,new z),d.normal.dot(n.direction)>0&&d.normal.multiplyScalar(-1));const u={a:l,b:o,c,normal:new z,materialIndex:0};sn.getNormal(gs,_s,vs,u.normal),d.face=u,d.barycoord=h}return d}class Tt extends on{constructor(e=1,t=1,n=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:s,heightSegments:r,depthSegments:a};const l=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);const o=[],c=[],d=[],h=[];let u=0,p=0;m("z","y","x",-1,-1,n,t,e,a,r,0),m("z","y","x",1,-1,n,t,-e,a,r,1),m("x","z","y",1,1,e,n,t,s,a,2),m("x","z","y",1,-1,e,n,-t,s,a,3),m("x","y","z",1,-1,e,t,n,s,r,4),m("x","y","z",-1,-1,e,t,-n,s,r,5),this.setIndex(o),this.setAttribute("position",new zt(c,3)),this.setAttribute("normal",new zt(d,3)),this.setAttribute("uv",new zt(h,2));function m(x,g,f,v,S,y,A,b,T,D,M){const _=y/T,L=A/D,U=y/2,N=A/2,W=b/2,B=T+1,H=D+1;let se=0,X=0;const k=new z;for(let ee=0;ee<H;ee++){const P=ee*L-N;for(let Q=0;Q<B;Q++){const ve=Q*_-U;k[x]=ve*v,k[g]=P*S,k[f]=W,c.push(k.x,k.y,k.z),k[x]=0,k[g]=0,k[f]=b>0?1:-1,d.push(k.x,k.y,k.z),h.push(Q/T),h.push(1-ee/D),se+=1}}for(let ee=0;ee<D;ee++)for(let P=0;P<T;P++){const Q=u+P+B*ee,ve=u+P+B*(ee+1),K=u+(P+1)+B*(ee+1),J=u+(P+1)+B*ee;o.push(Q,ve,J),o.push(ve,K,J),X+=6}l.addGroup(p,X,M),p+=X,u+=se}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Tt(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}}function Ei(i){const e={};for(const t in i){e[t]={};for(const n in i[t]){const s=i[t][n];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=s.clone():Array.isArray(s)?e[t][n]=s.slice():e[t][n]=s}}return e}function Ut(i){const e={};for(let t=0;t<i.length;t++){const n=Ei(i[t]);for(const s in n)e[s]=n[s]}return e}function _l(i){const e=[];for(let t=0;t<i.length;t++)e.push(i[t].clone());return e}function xa(i){const e=i.getRenderTarget();return e===null?i.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:Qe.workingColorSpace}const vl={clone:Ei,merge:Ut};var xl=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Ml=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class Rn extends Si{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=xl,this.fragmentShader=Ml,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=Ei(e.uniforms),this.uniformsGroups=_l(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this}toJSON(e){const t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(const s in this.uniforms){const a=this.uniforms[s].value;a&&a.isTexture?t.uniforms[s]={type:"t",value:a.toJSON(e).uuid}:a&&a.isColor?t.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?t.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?t.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?t.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?t.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?t.uniforms[s]={type:"m4",value:a.toArray()}:t.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;const n={};for(const s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}}class Ma extends xt{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new at,this.projectionMatrix=new at,this.projectionMatrixInverse=new at,this.coordinateSystem=2e3}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(e,t){super.updateWorldMatrix(e,t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}}const zn=new z,ya=new Xe,Sa=new Xe;class Wt extends Ma{constructor(e=50,t=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){const t=.5*this.getFilmHeight()/e;this.fov=Xs*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){const e=Math.tan(Ws*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return Xs*2*Math.atan(Math.tan(Ws*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){zn.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(zn.x,zn.y).multiplyScalar(-e/zn.z),zn.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(zn.x,zn.y).multiplyScalar(-e/zn.z)}getViewSize(e,t){return this.getViewBounds(e,ya,Sa),t.subVectors(Sa,ya)}setViewOffset(e,t,n,s,r,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=this.near;let t=e*Math.tan(Ws*.5*this.fov)/this.zoom,n=2*t,s=this.aspect*n,r=-.5*s;const a=this.view;if(this.view!==null&&this.view.enabled){const o=a.fullWidth,c=a.fullHeight;r+=a.offsetX*s/o,t-=a.offsetY*n/c,s*=a.width/o,n*=a.height/c}const l=this.filmOffset;l!==0&&(r+=e*l/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,t,t-n,e,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}}const Ti=-90,wi=1;class yl extends xt{constructor(e,t,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;const s=new Wt(Ti,wi,e,t);s.layers=this.layers,this.add(s);const r=new Wt(Ti,wi,e,t);r.layers=this.layers,this.add(r);const a=new Wt(Ti,wi,e,t);a.layers=this.layers,this.add(a);const l=new Wt(Ti,wi,e,t);l.layers=this.layers,this.add(l);const o=new Wt(Ti,wi,e,t);o.layers=this.layers,this.add(o);const c=new Wt(Ti,wi,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){const e=this.coordinateSystem,t=this.children.concat(),[n,s,r,a,l,o]=t;for(const c of t)this.remove(c);if(e===2e3)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),l.up.set(0,1,0),l.lookAt(0,0,1),o.up.set(0,1,0),o.lookAt(0,0,-1);else if(e===2001)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),l.up.set(0,-1,0),l.lookAt(0,0,1),o.up.set(0,-1,0),o.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(const c of t)this.add(c),c.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();const{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());const[r,a,l,o,c,d]=this.children,h=e.getRenderTarget(),u=e.getActiveCubeFace(),p=e.getActiveMipmapLevel(),m=e.xr.enabled;e.xr.enabled=!1;const x=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,e.setRenderTarget(n,0,s),e.render(t,r),e.setRenderTarget(n,1,s),e.render(t,a),e.setRenderTarget(n,2,s),e.render(t,l),e.setRenderTarget(n,3,s),e.render(t,o),e.setRenderTarget(n,4,s),e.render(t,c),n.texture.generateMipmaps=x,e.setRenderTarget(n,5,s),e.render(t,d),e.setRenderTarget(h,u,p),e.xr.enabled=m,n.texture.needsPMREMUpdate=!0}}class ba extends Ct{constructor(e,t,n,s,r,a,l,o,c,d){e=e!==void 0?e:[],t=t!==void 0?t:301,super(e,t,n,s,r,a,l,o,c,d),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}}class Sl extends Un{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;const n={width:e,height:e,depth:1},s=[n,n,n,n,n,n];this.texture=new ba(s,t.mapping,t.wrapS,t.wrapT,t.magFilter,t.minFilter,t.format,t.type,t.anisotropy,t.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=t.generateMipmaps!==void 0?t.generateMipmaps:!1,this.texture.minFilter=t.minFilter!==void 0?t.minFilter:1006}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;const n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new Tt(5,5,5),r=new Rn({name:"CubemapFromEquirect",uniforms:Ei(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:1,blending:0});r.uniforms.tEquirect.value=t;const a=new Ve(s,r),l=t.minFilter;return t.minFilter===1008&&(t.minFilter=1006),new yl(1,10,this).update(e,a),t.minFilter=l,a.geometry.dispose(),a.material.dispose(),this}clear(e,t,n,s){const r=e.getRenderTarget();for(let a=0;a<6;a++)e.setRenderTarget(this,a),e.clear(t,n,s);e.setRenderTarget(r)}}class Ai extends xt{constructor(){super(),this.isGroup=!0,this.type="Group"}}const bl={type:"move"};class mr{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Ai,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Ai,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new z,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new z),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Ai,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new z,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new z),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){const t=this._hand;if(t)for(const n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let s=null,r=null,a=null;const l=this._targetRay,o=this._grip,c=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(c&&e.hand){a=!0;for(const x of e.hand.values()){const g=t.getJointPose(x,n),f=this._getHandJoint(c,x);g!==null&&(f.matrix.fromArray(g.transform.matrix),f.matrix.decompose(f.position,f.rotation,f.scale),f.matrixWorldNeedsUpdate=!0,f.jointRadius=g.radius),f.visible=g!==null}const d=c.joints["index-finger-tip"],h=c.joints["thumb-tip"],u=d.position.distanceTo(h.position),p=.02,m=.005;c.inputState.pinching&&u>p+m?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!c.inputState.pinching&&u<=p-m&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else o!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,n),r!==null&&(o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,r.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(r.linearVelocity)):o.hasLinearVelocity=!1,r.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(r.angularVelocity)):o.hasAngularVelocity=!1));l!==null&&(s=t.getPose(e.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(l.matrix.fromArray(s.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,s.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(s.linearVelocity)):l.hasLinearVelocity=!1,s.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(s.angularVelocity)):l.hasAngularVelocity=!1,this.dispatchEvent(bl)))}return l!==null&&(l.visible=s!==null),o!==null&&(o.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){const n=new Ai;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}}class gr{constructor(e,t=25e-5){this.isFogExp2=!0,this.name="",this.color=new Oe(e),this.density=t}clone(){return new gr(this.color,this.density)}toJSON(){return{type:"FogExp2",name:this.name,color:this.color.getHex(),density:this.density}}}class Ea extends xt{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new gn,this.environmentIntensity=1,this.environmentRotation=new gn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){const t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(t.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(t.object.backgroundIntensity=this.backgroundIntensity),t.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(t.object.environmentIntensity=this.environmentIntensity),t.object.environmentRotation=this.environmentRotation.toArray(),t}}class El extends Ct{constructor(e=null,t=1,n=1,s,r,a,l,o,c=1003,d=1003,h,u){super(null,a,l,o,c,d,s,r,h,u),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class Ta extends an{constructor(e,t,n,s=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){const e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}}const Ri=new at,wa=new at,Ss=[],Aa=new Xn,Tl=new at,Yi=new Ve,ji=new gi;class wl extends Ve{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new Ta(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<n;s++)this.setMatrixAt(s,Tl)}computeBoundingBox(){const e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new Xn),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Ri),Aa.copy(e.boundingBox).applyMatrix4(Ri),this.boundingBox.union(Aa)}computeBoundingSphere(){const e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new gi),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Ri),ji.copy(e.boundingSphere).applyMatrix4(Ri),this.boundingSphere.union(ji)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),e.morphTexture!==null&&(this.morphTexture=e.morphTexture.clone()),e.instanceColor!==null&&(this.instanceColor=e.instanceColor.clone()),this.count=e.count,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}getColorAt(e,t){t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){const n=t.morphTargetInfluences,s=this.morphTexture.source.data.data,r=n.length+1,a=e*r+1;for(let l=0;l<n.length;l++)n[l]=s[a+l]}raycast(e,t){const n=this.matrixWorld,s=this.count;if(Yi.geometry=this.geometry,Yi.material=this.material,Yi.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),ji.copy(this.boundingSphere),ji.applyMatrix4(n),e.ray.intersectsSphere(ji)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,Ri),wa.multiplyMatrices(n,Ri),Yi.matrixWorld=wa,Yi.raycast(e,Ss);for(let a=0,l=Ss.length;a<l;a++){const o=Ss[a];o.instanceId=r,o.object=this,t.push(o)}Ss.length=0}}setColorAt(e,t){this.instanceColor===null&&(this.instanceColor=new Ta(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3)}setMatrixAt(e,t){t.toArray(this.instanceMatrix.array,e*16)}setMorphAt(e,t){const n=t.morphTargetInfluences,s=n.length+1;this.morphTexture===null&&(this.morphTexture=new El(new Float32Array(s*this.count),s,this.count,1028,1015));const r=this.morphTexture.source.data.data;let a=0;for(let c=0;c<n.length;c++)a+=n[c];const l=this.geometry.morphTargetsRelative?1:1-a,o=s*e;r[o]=l,r.set(n,o+1)}updateMorphTargets(){}dispose(){this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}}const _r=new z,Al=new z,Rl=new Ne;class Gn{constructor(e=new z(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,s){return this.normal.set(e,t,n),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){const s=_r.subVectors(n,t).cross(Al.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){const e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t){const n=e.delta(_r),s=this.normal.dot(n);if(s===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;const r=-(e.start.dot(this.normal)+this.constant)/s;return r<0||r>1?null:t.copy(e.start).addScaledVector(n,r)}intersectsLine(e){const t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){const n=t||Rl.getNormalMatrix(e),s=this.coplanarPoint(_r).applyMatrix4(e),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}}const Kn=new gi,bs=new z;class vr{constructor(e=new Gn,t=new Gn,n=new Gn,s=new Gn,r=new Gn,a=new Gn){this.planes=[e,t,n,s,r,a]}set(e,t,n,s,r,a){const l=this.planes;return l[0].copy(e),l[1].copy(t),l[2].copy(n),l[3].copy(s),l[4].copy(r),l[5].copy(a),this}copy(e){const t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=2e3){const n=this.planes,s=e.elements,r=s[0],a=s[1],l=s[2],o=s[3],c=s[4],d=s[5],h=s[6],u=s[7],p=s[8],m=s[9],x=s[10],g=s[11],f=s[12],v=s[13],S=s[14],y=s[15];if(n[0].setComponents(o-r,u-c,g-p,y-f).normalize(),n[1].setComponents(o+r,u+c,g+p,y+f).normalize(),n[2].setComponents(o+a,u+d,g+m,y+v).normalize(),n[3].setComponents(o-a,u-d,g-m,y-v).normalize(),n[4].setComponents(o-l,u-h,g-x,y-S).normalize(),t===2e3)n[5].setComponents(o+l,u+h,g+x,y+S).normalize();else if(t===2001)n[5].setComponents(l,h,x,S).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),Kn.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{const t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),Kn.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(Kn)}intersectsSprite(e){return Kn.center.set(0,0,0),Kn.radius=.7071067811865476,Kn.applyMatrix4(e.matrixWorld),this.intersectsSphere(Kn)}intersectsSphere(e){const t=this.planes,n=e.center,s=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(e){const t=this.planes;for(let n=0;n<6;n++){const s=t[n];if(bs.x=s.normal.x>0?e.max.x:e.min.x,bs.y=s.normal.y>0?e.max.y:e.min.y,bs.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(bs)<0)return!1}return!0}containsPoint(e){const t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}class Ra extends Si{constructor(e){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new Oe(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}}const Es=new z,Ts=new z,Ca=new at,Ki=new nr,ws=new gi,xr=new z,Pa=new z;class Cl extends xt{constructor(e=new on,t=new Ra){super(),this.isLine=!0,this.type="Line",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){const e=this.geometry;if(e.index===null){const t=e.attributes.position,n=[0];for(let s=1,r=t.count;s<r;s++)Es.fromBufferAttribute(t,s-1),Ts.fromBufferAttribute(t,s),n[s]=n[s-1],n[s]+=Es.distanceTo(Ts);e.setAttribute("lineDistance",new zt(n,1))}else console.warn("THREE.Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}raycast(e,t){const n=this.geometry,s=this.matrixWorld,r=e.params.Line.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),ws.copy(n.boundingSphere),ws.applyMatrix4(s),ws.radius+=r,e.ray.intersectsSphere(ws)===!1)return;Ca.copy(s).invert(),Ki.copy(e.ray).applyMatrix4(Ca);const l=r/((this.scale.x+this.scale.y+this.scale.z)/3),o=l*l,c=this.isLineSegments?2:1,d=n.index,u=n.attributes.position;if(d!==null){const p=Math.max(0,a.start),m=Math.min(d.count,a.start+a.count);for(let x=p,g=m-1;x<g;x+=c){const f=d.getX(x),v=d.getX(x+1),S=As(this,e,Ki,o,f,v,x);S&&t.push(S)}if(this.isLineLoop){const x=d.getX(m-1),g=d.getX(p),f=As(this,e,Ki,o,x,g,m-1);f&&t.push(f)}}else{const p=Math.max(0,a.start),m=Math.min(u.count,a.start+a.count);for(let x=p,g=m-1;x<g;x+=c){const f=As(this,e,Ki,o,x,x+1,x);f&&t.push(f)}if(this.isLineLoop){const x=As(this,e,Ki,o,m-1,p,m-1);x&&t.push(x)}}}updateMorphTargets(){const t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){const s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){const l=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[l]=r}}}}}function As(i,e,t,n,s,r,a){const l=i.geometry.attributes.position;if(Es.fromBufferAttribute(l,s),Ts.fromBufferAttribute(l,r),t.distanceSqToSegment(Es,Ts,xr,Pa)>n)return;xr.applyMatrix4(i.matrixWorld);const c=e.ray.origin.distanceTo(xr);if(!(c<e.near||c>e.far))return{distance:c,point:Pa.clone().applyMatrix4(i.matrixWorld),index:a,face:null,faceIndex:null,barycoord:null,object:i}}class Pl extends Ct{constructor(e,t,n,s,r,a,l,o,c){super(e,t,n,s,r,a,l,o,c),this.isCanvasTexture=!0,this.needsUpdate=!0}}class Da extends Ct{constructor(e,t,n,s,r,a,l,o,c,d=1026){if(d!==1026&&d!==1027)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");n===void 0&&d===1026&&(n=1014),n===void 0&&d===1027&&(n=1020),super(null,s,r,a,l,o,d,n,c),this.isDepthTexture=!0,this.image={width:e,height:t},this.magFilter=l!==void 0?l:1003,this.minFilter=o!==void 0?o:1003,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new js(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){const t=super.toJSON(e);return this.compareFunction!==null&&(t.compareFunction=this.compareFunction),t}}class Ci extends on{constructor(e=1,t=1,n=1,s=32,r=1,a=!1,l=0,o=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:s,heightSegments:r,openEnded:a,thetaStart:l,thetaLength:o};const c=this;s=Math.floor(s),r=Math.floor(r);const d=[],h=[],u=[],p=[];let m=0;const x=[],g=n/2;let f=0;v(),a===!1&&(e>0&&S(!0),t>0&&S(!1)),this.setIndex(d),this.setAttribute("position",new zt(h,3)),this.setAttribute("normal",new zt(u,3)),this.setAttribute("uv",new zt(p,2));function v(){const y=new z,A=new z;let b=0;const T=(t-e)/n;for(let D=0;D<=r;D++){const M=[],_=D/r,L=_*(t-e)+e;for(let U=0;U<=s;U++){const N=U/s,W=N*o+l,B=Math.sin(W),H=Math.cos(W);A.x=L*B,A.y=-_*n+g,A.z=L*H,h.push(A.x,A.y,A.z),y.set(B,T,H).normalize(),u.push(y.x,y.y,y.z),p.push(N,1-_),M.push(m++)}x.push(M)}for(let D=0;D<s;D++)for(let M=0;M<r;M++){const _=x[M][D],L=x[M+1][D],U=x[M+1][D+1],N=x[M][D+1];(e>0||M!==0)&&(d.push(_,L,N),b+=3),(t>0||M!==r-1)&&(d.push(L,U,N),b+=3)}c.addGroup(f,b,0),f+=b}function S(y){const A=m,b=new Xe,T=new z;let D=0;const M=y===!0?e:t,_=y===!0?1:-1;for(let U=1;U<=s;U++)h.push(0,g*_,0),u.push(0,_,0),p.push(.5,.5),m++;const L=m;for(let U=0;U<=s;U++){const W=U/s*o+l,B=Math.cos(W),H=Math.sin(W);T.x=M*H,T.y=g*_,T.z=M*B,h.push(T.x,T.y,T.z),u.push(0,_,0),b.x=B*.5+.5,b.y=H*.5*_+.5,p.push(b.x,b.y),m++}for(let U=0;U<s;U++){const N=A+U,W=L+U;y===!0?d.push(W,W+1,N):d.push(W+1,W,N),D+=3}c.addGroup(f,D,y===!0?1:2),f+=D}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Ci(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}}class $t extends on{constructor(e=1,t=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:s};const r=e/2,a=t/2,l=Math.floor(n),o=Math.floor(s),c=l+1,d=o+1,h=e/l,u=t/o,p=[],m=[],x=[],g=[];for(let f=0;f<d;f++){const v=f*u-a;for(let S=0;S<c;S++){const y=S*h-r;m.push(y,-v,0),x.push(0,0,1),g.push(S/l),g.push(1-f/o)}}for(let f=0;f<o;f++)for(let v=0;v<l;v++){const S=v+c*f,y=v+c*(f+1),A=v+1+c*(f+1),b=v+1+c*f;p.push(S,y,b),p.push(y,A,b)}this.setIndex(p),this.setAttribute("position",new zt(m,3)),this.setAttribute("normal",new zt(x,3)),this.setAttribute("uv",new zt(g,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new $t(e.width,e.height,e.widthSegments,e.heightSegments)}}class $i extends on{constructor(e=.5,t=1,n=32,s=1,r=0,a=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:e,outerRadius:t,thetaSegments:n,phiSegments:s,thetaStart:r,thetaLength:a},n=Math.max(3,n),s=Math.max(1,s);const l=[],o=[],c=[],d=[];let h=e;const u=(t-e)/s,p=new z,m=new Xe;for(let x=0;x<=s;x++){for(let g=0;g<=n;g++){const f=r+g/n*a;p.x=h*Math.cos(f),p.y=h*Math.sin(f),o.push(p.x,p.y,p.z),c.push(0,0,1),m.x=(p.x/t+1)/2,m.y=(p.y/t+1)/2,d.push(m.x,m.y)}h+=u}for(let x=0;x<s;x++){const g=x*(n+1);for(let f=0;f<n;f++){const v=f+g,S=v,y=v+n+1,A=v+n+2,b=v+1;l.push(S,y,b),l.push(y,A,b)}}this.setIndex(l),this.setAttribute("position",new zt(o,3)),this.setAttribute("normal",new zt(c,3)),this.setAttribute("uv",new zt(d,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new $i(e.innerRadius,e.outerRadius,e.thetaSegments,e.phiSegments,e.thetaStart,e.thetaLength)}}class Dt extends Si{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new Oe(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Oe(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=0,this.normalScale=new Xe(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new gn,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}}class Dl extends Si{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=3200,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}}class Ll extends Si{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}}class Rs extends xt{constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new Oe(e),this.intensity=t}dispose(){}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){const t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,this.groundColor!==void 0&&(t.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(t.object.distance=this.distance),this.angle!==void 0&&(t.object.angle=this.angle),this.decay!==void 0&&(t.object.decay=this.decay),this.penumbra!==void 0&&(t.object.penumbra=this.penumbra),this.shadow!==void 0&&(t.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(t.object.target=this.target.uuid),t}}class Il extends Rs{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(xt.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Oe(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}}const Mr=new at,La=new z,Ia=new z;class Ua{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Xe(512,512),this.map=null,this.mapPass=null,this.matrix=new at,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new vr,this._frameExtents=new Xe(1,1),this._viewportCount=1,this._viewports=[new rt(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(e){const t=this.camera,n=this.matrix;La.setFromMatrixPosition(e.matrixWorld),t.position.copy(La),Ia.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(Ia),t.updateMatrixWorld(),Mr.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Mr),n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(Mr)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.mapSize.copy(e.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){const e={};return this.intensity!==1&&(e.intensity=this.intensity),this.bias!==0&&(e.bias=this.bias),this.normalBias!==0&&(e.normalBias=this.normalBias),this.radius!==1&&(e.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(e.mapSize=this.mapSize.toArray()),e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}}const Fa=new at,Ji=new z,yr=new z;class Ul extends Ua{constructor(){super(new Wt(90,1,.5,500)),this.isPointLightShadow=!0,this._frameExtents=new Xe(4,2),this._viewportCount=6,this._viewports=[new rt(2,1,1,1),new rt(0,1,1,1),new rt(3,1,1,1),new rt(1,1,1,1),new rt(3,0,1,1),new rt(1,0,1,1)],this._cubeDirections=[new z(1,0,0),new z(-1,0,0),new z(0,0,1),new z(0,0,-1),new z(0,1,0),new z(0,-1,0)],this._cubeUps=[new z(0,1,0),new z(0,1,0),new z(0,1,0),new z(0,1,0),new z(0,0,1),new z(0,0,-1)]}updateMatrices(e,t=0){const n=this.camera,s=this.matrix,r=e.distance||n.far;r!==n.far&&(n.far=r,n.updateProjectionMatrix()),Ji.setFromMatrixPosition(e.matrixWorld),n.position.copy(Ji),yr.copy(n.position),yr.add(this._cubeDirections[t]),n.up.copy(this._cubeUps[t]),n.lookAt(yr),n.updateMatrixWorld(),s.makeTranslation(-Ji.x,-Ji.y,-Ji.z),Fa.multiplyMatrices(n.projectionMatrix,n.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Fa)}}class $n extends Rs{constructor(e,t,n=0,s=2){super(e,t),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=s,this.shadow=new Ul}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}}class Sr extends Ma{constructor(e=-1,t=1,n=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2;let r=n-e,a=n+e,l=s+t,o=s-t;if(this.view!==null&&this.view.enabled){const c=(this.right-this.left)/this.view.fullWidth/this.zoom,d=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,l-=d*this.view.offsetY,o=l-d*this.view.height}this.projectionMatrix.makeOrthographic(r,a,l,o,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}}class Fl extends Ua{constructor(){super(new Sr(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class Nl extends Rs{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(xt.DEFAULT_UP),this.updateMatrix(),this.target=new xt,this.shadow=new Fl}dispose(){this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}}class Bl extends Rs{constructor(e,t){super(e,t),this.isAmbientLight=!0,this.type="AmbientLight"}}class Ol extends Wt{constructor(e=[]){super(),this.isArrayCamera=!0,this.cameras=e,this.index=0}}const Na=new at;class kl{constructor(e,t,n=0,s=1/0){this.ray=new nr(e,t),this.near=n,this.far=s,this.camera=null,this.layers=new ir,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,t){this.ray.set(e,t)}setFromCamera(e,t){t.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(e.x,e.y,.5).unproject(t).sub(this.ray.origin).normalize(),this.camera=t):t.isOrthographicCamera?(this.ray.origin.set(e.x,e.y,(t.near+t.far)/(t.near-t.far)).unproject(t),this.ray.direction.set(0,0,-1).transformDirection(t.matrixWorld),this.camera=t):console.error("THREE.Raycaster: Unsupported camera type: "+t.type)}setFromXRController(e){return Na.identity().extractRotation(e.matrixWorld),this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(Na),this}intersectObject(e,t=!0,n=[]){return br(e,this,n,t),n.sort(Ba),n}intersectObjects(e,t=!0,n=[]){for(let s=0,r=e.length;s<r;s++)br(e[s],this,n,t);return n.sort(Ba),n}}function Ba(i,e){return i.distance-e.distance}function br(i,e,t,n){let s=!0;if(i.layers.test(e.layers)&&i.raycast(e,t)===!1&&(s=!1),s===!0&&n===!0){const r=i.children;for(let a=0,l=r.length;a<l;a++)br(r[a],e,t,!0)}}function Oa(i,e,t,n){const s=zl(n);switch(t){case 1021:return i*e;case 1024:return i*e;case 1025:return i*e*2;case 1028:return i*e/s.components*s.byteLength;case 1029:return i*e/s.components*s.byteLength;case 1030:return i*e*2/s.components*s.byteLength;case 1031:return i*e*2/s.components*s.byteLength;case 1022:return i*e*3/s.components*s.byteLength;case 1023:return i*e*4/s.components*s.byteLength;case 1033:return i*e*4/s.components*s.byteLength;case 33776:case 33777:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case 33778:case 33779:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case 35841:case 35843:return Math.max(i,16)*Math.max(e,8)/4;case 35840:case 35842:return Math.max(i,8)*Math.max(e,8)/2;case 36196:case 37492:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case 37496:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case 37808:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case 37809:return Math.floor((i+4)/5)*Math.floor((e+3)/4)*16;case 37810:return Math.floor((i+4)/5)*Math.floor((e+4)/5)*16;case 37811:return Math.floor((i+5)/6)*Math.floor((e+4)/5)*16;case 37812:return Math.floor((i+5)/6)*Math.floor((e+5)/6)*16;case 37813:return Math.floor((i+7)/8)*Math.floor((e+4)/5)*16;case 37814:return Math.floor((i+7)/8)*Math.floor((e+5)/6)*16;case 37815:return Math.floor((i+7)/8)*Math.floor((e+7)/8)*16;case 37816:return Math.floor((i+9)/10)*Math.floor((e+4)/5)*16;case 37817:return Math.floor((i+9)/10)*Math.floor((e+5)/6)*16;case 37818:return Math.floor((i+9)/10)*Math.floor((e+7)/8)*16;case 37819:return Math.floor((i+9)/10)*Math.floor((e+9)/10)*16;case 37820:return Math.floor((i+11)/12)*Math.floor((e+9)/10)*16;case 37821:return Math.floor((i+11)/12)*Math.floor((e+11)/12)*16;case 36492:case 36494:case 36495:return Math.ceil(i/4)*Math.ceil(e/4)*16;case 36283:case 36284:return Math.ceil(i/4)*Math.ceil(e/4)*8;case 36285:case 36286:return Math.ceil(i/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function zl(i){switch(i){case 1009:case 1010:return{byteLength:1,components:1};case 1012:case 1011:case 1016:return{byteLength:2,components:1};case 1017:case 1018:return{byteLength:2,components:4};case 1014:case 1013:case 1015:return{byteLength:4,components:1};case 35902:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"174"}})),typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="174");/**
 * @license
 * Copyright 2010-2025 Three.js Authors
 * SPDX-License-Identifier: MIT
 */function ka(){let i=null,e=!1,t=null,n=null;function s(r,a){t(r,a),n=i.requestAnimationFrame(s)}return{start:function(){e!==!0&&t!==null&&(n=i.requestAnimationFrame(s),e=!0)},stop:function(){i.cancelAnimationFrame(n),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){i=r}}}function Gl(i){const e=new WeakMap;function t(l,o){const c=l.array,d=l.usage,h=c.byteLength,u=i.createBuffer();i.bindBuffer(o,u),i.bufferData(o,c,d),l.onUploadCallback();let p;if(c instanceof Float32Array)p=i.FLOAT;else if(c instanceof Uint16Array)l.isFloat16BufferAttribute?p=i.HALF_FLOAT:p=i.UNSIGNED_SHORT;else if(c instanceof Int16Array)p=i.SHORT;else if(c instanceof Uint32Array)p=i.UNSIGNED_INT;else if(c instanceof Int32Array)p=i.INT;else if(c instanceof Int8Array)p=i.BYTE;else if(c instanceof Uint8Array)p=i.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)p=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:u,type:p,bytesPerElement:c.BYTES_PER_ELEMENT,version:l.version,size:h}}function n(l,o,c){const d=o.array,h=o.updateRanges;if(i.bindBuffer(c,l),h.length===0)i.bufferSubData(c,0,d);else{h.sort((p,m)=>p.start-m.start);let u=0;for(let p=1;p<h.length;p++){const m=h[u],x=h[p];x.start<=m.start+m.count+1?m.count=Math.max(m.count,x.start+x.count-m.start):(++u,h[u]=x)}h.length=u+1;for(let p=0,m=h.length;p<m;p++){const x=h[p];i.bufferSubData(c,x.start*d.BYTES_PER_ELEMENT,d,x.start,x.count)}o.clearUpdateRanges()}o.onUploadCallback()}function s(l){return l.isInterleavedBufferAttribute&&(l=l.data),e.get(l)}function r(l){l.isInterleavedBufferAttribute&&(l=l.data);const o=e.get(l);o&&(i.deleteBuffer(o.buffer),e.delete(l))}function a(l,o){if(l.isInterleavedBufferAttribute&&(l=l.data),l.isGLBufferAttribute){const d=e.get(l);(!d||d.version<l.version)&&e.set(l,{buffer:l.buffer,type:l.type,bytesPerElement:l.elementSize,version:l.version});return}const c=e.get(l);if(c===void 0)e.set(l,t(l,o));else if(c.version<l.version){if(c.size!==l.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(c.buffer,l,o),c.version=l.version}}return{get:s,remove:r,update:a}}var Hl=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Vl=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,Wl=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Xl=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,ql=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Yl=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,jl=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,Kl=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,$l=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,Jl=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Zl=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Ql=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,ec=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,tc=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,nc=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,ic=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,sc=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,rc=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,ac=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,oc=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,lc=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,cc=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,hc=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,fc=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,dc=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,uc=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,pc=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,mc=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,gc=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,_c=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,vc="gl_FragColor = linearToOutputTexel( gl_FragColor );",xc=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Mc=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,yc=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,Sc=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,bc=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Ec=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,Tc=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,wc=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Ac=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Rc=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Cc=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,Pc=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Dc=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Lc=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Ic=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,Uc=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,Fc=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Nc=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Bc=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Oc=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,kc=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,zc=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,Gc=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,Hc=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,Vc=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Wc=`#if defined( USE_LOGDEPTHBUF )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Xc=`#if defined( USE_LOGDEPTHBUF )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,qc=`#ifdef USE_LOGDEPTHBUF
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Yc=`#ifdef USE_LOGDEPTHBUF
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,jc=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Kc=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,$c=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,Jc=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Zc=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Qc=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,eh=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,th=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,nh=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,ih=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,sh=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,rh=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,ah=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,oh=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,lh=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,ch=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,hh=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,fh=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,dh=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,uh=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,ph=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,mh=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,gh=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,_h=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,vh=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,xh=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Mh=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,yh=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Sh=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,bh=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		return step( compare, unpackRGBAToDepth( texture2D( depths, uv ) ) );
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow (sampler2D shadow, vec2 uv, float compare ){
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		float hard_shadow = step( compare , distribution.x );
		if (hard_shadow != 1.0 ) {
			float distance = compare - distribution.x ;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`,Eh=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,Th=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,wh=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,Ah=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Rh=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,Ch=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Ph=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,Dh=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Lh=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Ih=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Uh=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,Fh=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,Nh=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,Bh=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Oh=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,kh=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,zh=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const ke={alphahash_fragment:Hl,alphahash_pars_fragment:Vl,alphamap_fragment:Wl,alphamap_pars_fragment:Xl,alphatest_fragment:ql,alphatest_pars_fragment:Yl,aomap_fragment:jl,aomap_pars_fragment:Kl,batching_pars_vertex:$l,batching_vertex:Jl,begin_vertex:Zl,beginnormal_vertex:Ql,bsdfs:ec,iridescence_fragment:tc,bumpmap_pars_fragment:nc,clipping_planes_fragment:ic,clipping_planes_pars_fragment:sc,clipping_planes_pars_vertex:rc,clipping_planes_vertex:ac,color_fragment:oc,color_pars_fragment:lc,color_pars_vertex:cc,color_vertex:hc,common:fc,cube_uv_reflection_fragment:dc,defaultnormal_vertex:uc,displacementmap_pars_vertex:pc,displacementmap_vertex:mc,emissivemap_fragment:gc,emissivemap_pars_fragment:_c,colorspace_fragment:vc,colorspace_pars_fragment:xc,envmap_fragment:Mc,envmap_common_pars_fragment:yc,envmap_pars_fragment:Sc,envmap_pars_vertex:bc,envmap_physical_pars_fragment:Uc,envmap_vertex:Ec,fog_vertex:Tc,fog_pars_vertex:wc,fog_fragment:Ac,fog_pars_fragment:Rc,gradientmap_pars_fragment:Cc,lightmap_pars_fragment:Pc,lights_lambert_fragment:Dc,lights_lambert_pars_fragment:Lc,lights_pars_begin:Ic,lights_toon_fragment:Fc,lights_toon_pars_fragment:Nc,lights_phong_fragment:Bc,lights_phong_pars_fragment:Oc,lights_physical_fragment:kc,lights_physical_pars_fragment:zc,lights_fragment_begin:Gc,lights_fragment_maps:Hc,lights_fragment_end:Vc,logdepthbuf_fragment:Wc,logdepthbuf_pars_fragment:Xc,logdepthbuf_pars_vertex:qc,logdepthbuf_vertex:Yc,map_fragment:jc,map_pars_fragment:Kc,map_particle_fragment:$c,map_particle_pars_fragment:Jc,metalnessmap_fragment:Zc,metalnessmap_pars_fragment:Qc,morphinstance_vertex:eh,morphcolor_vertex:th,morphnormal_vertex:nh,morphtarget_pars_vertex:ih,morphtarget_vertex:sh,normal_fragment_begin:rh,normal_fragment_maps:ah,normal_pars_fragment:oh,normal_pars_vertex:lh,normal_vertex:ch,normalmap_pars_fragment:hh,clearcoat_normal_fragment_begin:fh,clearcoat_normal_fragment_maps:dh,clearcoat_pars_fragment:uh,iridescence_pars_fragment:ph,opaque_fragment:mh,packing:gh,premultiplied_alpha_fragment:_h,project_vertex:vh,dithering_fragment:xh,dithering_pars_fragment:Mh,roughnessmap_fragment:yh,roughnessmap_pars_fragment:Sh,shadowmap_pars_fragment:bh,shadowmap_pars_vertex:Eh,shadowmap_vertex:Th,shadowmask_pars_fragment:wh,skinbase_vertex:Ah,skinning_pars_vertex:Rh,skinning_vertex:Ch,skinnormal_vertex:Ph,specularmap_fragment:Dh,specularmap_pars_fragment:Lh,tonemapping_fragment:Ih,tonemapping_pars_fragment:Uh,transmission_fragment:Fh,transmission_pars_fragment:Nh,uv_pars_fragment:Bh,uv_pars_vertex:Oh,uv_vertex:kh,worldpos_vertex:zh,background_vert:`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,background_frag:`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,backgroundCube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,backgroundCube_frag:`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,cube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,cube_frag:`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,depth_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,depth_frag:`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	float fragCoordZ = 0.5 * vHighPrecisionZW[0] / vHighPrecisionZW[1] + 0.5;
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,distanceRGBA_vert:`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,distanceRGBA_frag:`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,equirect_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,equirect_frag:`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,linedashed_vert:`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,linedashed_frag:`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,meshbasic_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,meshbasic_frag:`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshlambert_vert:`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshlambert_frag:`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshmatcap_vert:`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,meshmatcap_frag:`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshnormal_vert:`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,meshnormal_frag:`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,meshphong_vert:`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshphong_frag:`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshphysical_vert:`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,meshphysical_frag:`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshtoon_vert:`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshtoon_frag:`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,points_vert:`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,points_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,shadow_vert:`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,shadow_frag:`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,sprite_vert:`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,sprite_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`},fe={common:{diffuse:{value:new Oe(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Ne},alphaMap:{value:null},alphaMapTransform:{value:new Ne},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Ne}},envmap:{envMap:{value:null},envMapRotation:{value:new Ne},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Ne}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Ne}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Ne},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Ne},normalScale:{value:new Xe(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Ne},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Ne}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Ne}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Ne}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Oe(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new Oe(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Ne},alphaTest:{value:0},uvTransform:{value:new Ne}},sprite:{diffuse:{value:new Oe(16777215)},opacity:{value:1},center:{value:new Xe(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Ne},alphaMap:{value:null},alphaMapTransform:{value:new Ne},alphaTest:{value:0}}},_n={basic:{uniforms:Ut([fe.common,fe.specularmap,fe.envmap,fe.aomap,fe.lightmap,fe.fog]),vertexShader:ke.meshbasic_vert,fragmentShader:ke.meshbasic_frag},lambert:{uniforms:Ut([fe.common,fe.specularmap,fe.envmap,fe.aomap,fe.lightmap,fe.emissivemap,fe.bumpmap,fe.normalmap,fe.displacementmap,fe.fog,fe.lights,{emissive:{value:new Oe(0)}}]),vertexShader:ke.meshlambert_vert,fragmentShader:ke.meshlambert_frag},phong:{uniforms:Ut([fe.common,fe.specularmap,fe.envmap,fe.aomap,fe.lightmap,fe.emissivemap,fe.bumpmap,fe.normalmap,fe.displacementmap,fe.fog,fe.lights,{emissive:{value:new Oe(0)},specular:{value:new Oe(1118481)},shininess:{value:30}}]),vertexShader:ke.meshphong_vert,fragmentShader:ke.meshphong_frag},standard:{uniforms:Ut([fe.common,fe.envmap,fe.aomap,fe.lightmap,fe.emissivemap,fe.bumpmap,fe.normalmap,fe.displacementmap,fe.roughnessmap,fe.metalnessmap,fe.fog,fe.lights,{emissive:{value:new Oe(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:ke.meshphysical_vert,fragmentShader:ke.meshphysical_frag},toon:{uniforms:Ut([fe.common,fe.aomap,fe.lightmap,fe.emissivemap,fe.bumpmap,fe.normalmap,fe.displacementmap,fe.gradientmap,fe.fog,fe.lights,{emissive:{value:new Oe(0)}}]),vertexShader:ke.meshtoon_vert,fragmentShader:ke.meshtoon_frag},matcap:{uniforms:Ut([fe.common,fe.bumpmap,fe.normalmap,fe.displacementmap,fe.fog,{matcap:{value:null}}]),vertexShader:ke.meshmatcap_vert,fragmentShader:ke.meshmatcap_frag},points:{uniforms:Ut([fe.points,fe.fog]),vertexShader:ke.points_vert,fragmentShader:ke.points_frag},dashed:{uniforms:Ut([fe.common,fe.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:ke.linedashed_vert,fragmentShader:ke.linedashed_frag},depth:{uniforms:Ut([fe.common,fe.displacementmap]),vertexShader:ke.depth_vert,fragmentShader:ke.depth_frag},normal:{uniforms:Ut([fe.common,fe.bumpmap,fe.normalmap,fe.displacementmap,{opacity:{value:1}}]),vertexShader:ke.meshnormal_vert,fragmentShader:ke.meshnormal_frag},sprite:{uniforms:Ut([fe.sprite,fe.fog]),vertexShader:ke.sprite_vert,fragmentShader:ke.sprite_frag},background:{uniforms:{uvTransform:{value:new Ne},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:ke.background_vert,fragmentShader:ke.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Ne}},vertexShader:ke.backgroundCube_vert,fragmentShader:ke.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:ke.cube_vert,fragmentShader:ke.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:ke.equirect_vert,fragmentShader:ke.equirect_frag},distanceRGBA:{uniforms:Ut([fe.common,fe.displacementmap,{referencePosition:{value:new z},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:ke.distanceRGBA_vert,fragmentShader:ke.distanceRGBA_frag},shadow:{uniforms:Ut([fe.lights,fe.fog,{color:{value:new Oe(0)},opacity:{value:1}}]),vertexShader:ke.shadow_vert,fragmentShader:ke.shadow_frag}};_n.physical={uniforms:Ut([_n.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Ne},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Ne},clearcoatNormalScale:{value:new Xe(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Ne},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Ne},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Ne},sheen:{value:0},sheenColor:{value:new Oe(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Ne},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Ne},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Ne},transmissionSamplerSize:{value:new Xe},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Ne},attenuationDistance:{value:0},attenuationColor:{value:new Oe(0)},specularColor:{value:new Oe(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Ne},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Ne},anisotropyVector:{value:new Xe},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Ne}}]),vertexShader:ke.meshphysical_vert,fragmentShader:ke.meshphysical_frag};const Cs={r:0,b:0,g:0},Jn=new gn,Gh=new at;function Hh(i,e,t,n,s,r,a){const l=new Oe(0);let o=r===!0?0:1,c,d,h=null,u=0,p=null;function m(S){let y=S.isScene===!0?S.background:null;return y&&y.isTexture&&(y=(S.backgroundBlurriness>0?t:e).get(y)),y}function x(S){let y=!1;const A=m(S);A===null?f(l,o):A&&A.isColor&&(f(A,1),y=!0);const b=i.xr.getEnvironmentBlendMode();b==="additive"?n.buffers.color.setClear(0,0,0,1,a):b==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,a),(i.autoClear||y)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function g(S,y){const A=m(y);A&&(A.isCubeTexture||A.mapping===306)?(d===void 0&&(d=new Ve(new Tt(1,1,1),new Rn({name:"BackgroundCubeMaterial",uniforms:Ei(_n.backgroundCube.uniforms),vertexShader:_n.backgroundCube.vertexShader,fragmentShader:_n.backgroundCube.fragmentShader,side:1,depthTest:!1,depthWrite:!1,fog:!1})),d.geometry.deleteAttribute("normal"),d.geometry.deleteAttribute("uv"),d.onBeforeRender=function(b,T,D){this.matrixWorld.copyPosition(D.matrixWorld)},Object.defineProperty(d.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(d)),Jn.copy(y.backgroundRotation),Jn.x*=-1,Jn.y*=-1,Jn.z*=-1,A.isCubeTexture&&A.isRenderTargetTexture===!1&&(Jn.y*=-1,Jn.z*=-1),d.material.uniforms.envMap.value=A,d.material.uniforms.flipEnvMap.value=A.isCubeTexture&&A.isRenderTargetTexture===!1?-1:1,d.material.uniforms.backgroundBlurriness.value=y.backgroundBlurriness,d.material.uniforms.backgroundIntensity.value=y.backgroundIntensity,d.material.uniforms.backgroundRotation.value.setFromMatrix4(Gh.makeRotationFromEuler(Jn)),d.material.toneMapped=Qe.getTransfer(A.colorSpace)!==st,(h!==A||u!==A.version||p!==i.toneMapping)&&(d.material.needsUpdate=!0,h=A,u=A.version,p=i.toneMapping),d.layers.enableAll(),S.unshift(d,d.geometry,d.material,0,0,null)):A&&A.isTexture&&(c===void 0&&(c=new Ve(new $t(2,2),new Rn({name:"BackgroundMaterial",uniforms:Ei(_n.background.uniforms),vertexShader:_n.background.vertexShader,fragmentShader:_n.background.fragmentShader,side:0,depthTest:!1,depthWrite:!1,fog:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(c)),c.material.uniforms.t2D.value=A,c.material.uniforms.backgroundIntensity.value=y.backgroundIntensity,c.material.toneMapped=Qe.getTransfer(A.colorSpace)!==st,A.matrixAutoUpdate===!0&&A.updateMatrix(),c.material.uniforms.uvTransform.value.copy(A.matrix),(h!==A||u!==A.version||p!==i.toneMapping)&&(c.material.needsUpdate=!0,h=A,u=A.version,p=i.toneMapping),c.layers.enableAll(),S.unshift(c,c.geometry,c.material,0,0,null))}function f(S,y){S.getRGB(Cs,xa(i)),n.buffers.color.setClear(Cs.r,Cs.g,Cs.b,y,a)}function v(){d!==void 0&&(d.geometry.dispose(),d.material.dispose(),d=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return l},setClearColor:function(S,y=1){l.set(S),o=y,f(l,o)},getClearAlpha:function(){return o},setClearAlpha:function(S){o=S,f(l,o)},render:x,addToRenderList:g,dispose:v}}function Vh(i,e){const t=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=u(null);let r=s,a=!1;function l(_,L,U,N,W){let B=!1;const H=h(N,U,L);r!==H&&(r=H,c(r.object)),B=p(_,N,U,W),B&&m(_,N,U,W),W!==null&&e.update(W,i.ELEMENT_ARRAY_BUFFER),(B||a)&&(a=!1,y(_,L,U,N),W!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,e.get(W).buffer))}function o(){return i.createVertexArray()}function c(_){return i.bindVertexArray(_)}function d(_){return i.deleteVertexArray(_)}function h(_,L,U){const N=U.wireframe===!0;let W=n[_.id];W===void 0&&(W={},n[_.id]=W);let B=W[L.id];B===void 0&&(B={},W[L.id]=B);let H=B[N];return H===void 0&&(H=u(o()),B[N]=H),H}function u(_){const L=[],U=[],N=[];for(let W=0;W<t;W++)L[W]=0,U[W]=0,N[W]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:L,enabledAttributes:U,attributeDivisors:N,object:_,attributes:{},index:null}}function p(_,L,U,N){const W=r.attributes,B=L.attributes;let H=0;const se=U.getAttributes();for(const X in se)if(se[X].location>=0){const ee=W[X];let P=B[X];if(P===void 0&&(X==="instanceMatrix"&&_.instanceMatrix&&(P=_.instanceMatrix),X==="instanceColor"&&_.instanceColor&&(P=_.instanceColor)),ee===void 0||ee.attribute!==P||P&&ee.data!==P.data)return!0;H++}return r.attributesNum!==H||r.index!==N}function m(_,L,U,N){const W={},B=L.attributes;let H=0;const se=U.getAttributes();for(const X in se)if(se[X].location>=0){let ee=B[X];ee===void 0&&(X==="instanceMatrix"&&_.instanceMatrix&&(ee=_.instanceMatrix),X==="instanceColor"&&_.instanceColor&&(ee=_.instanceColor));const P={};P.attribute=ee,ee&&ee.data&&(P.data=ee.data),W[X]=P,H++}r.attributes=W,r.attributesNum=H,r.index=N}function x(){const _=r.newAttributes;for(let L=0,U=_.length;L<U;L++)_[L]=0}function g(_){f(_,0)}function f(_,L){const U=r.newAttributes,N=r.enabledAttributes,W=r.attributeDivisors;U[_]=1,N[_]===0&&(i.enableVertexAttribArray(_),N[_]=1),W[_]!==L&&(i.vertexAttribDivisor(_,L),W[_]=L)}function v(){const _=r.newAttributes,L=r.enabledAttributes;for(let U=0,N=L.length;U<N;U++)L[U]!==_[U]&&(i.disableVertexAttribArray(U),L[U]=0)}function S(_,L,U,N,W,B,H){H===!0?i.vertexAttribIPointer(_,L,U,W,B):i.vertexAttribPointer(_,L,U,N,W,B)}function y(_,L,U,N){x();const W=N.attributes,B=U.getAttributes(),H=L.defaultAttributeValues;for(const se in B){const X=B[se];if(X.location>=0){let k=W[se];if(k===void 0&&(se==="instanceMatrix"&&_.instanceMatrix&&(k=_.instanceMatrix),se==="instanceColor"&&_.instanceColor&&(k=_.instanceColor)),k!==void 0){const ee=k.normalized,P=k.itemSize,Q=e.get(k);if(Q===void 0)continue;const ve=Q.buffer,K=Q.type,J=Q.bytesPerElement,me=K===i.INT||K===i.UNSIGNED_INT||k.gpuType===1013;if(k.isInterleavedBufferAttribute){const ce=k.data,Te=ce.stride,Ye=k.offset;if(ce.isInstancedInterleavedBuffer){for(let C=0;C<X.locationSize;C++)f(X.location+C,ce.meshPerAttribute);_.isInstancedMesh!==!0&&N._maxInstanceCount===void 0&&(N._maxInstanceCount=ce.meshPerAttribute*ce.count)}else for(let C=0;C<X.locationSize;C++)g(X.location+C);i.bindBuffer(i.ARRAY_BUFFER,ve);for(let C=0;C<X.locationSize;C++)S(X.location+C,P/X.locationSize,K,ee,Te*J,(Ye+P/X.locationSize*C)*J,me)}else{if(k.isInstancedBufferAttribute){for(let ce=0;ce<X.locationSize;ce++)f(X.location+ce,k.meshPerAttribute);_.isInstancedMesh!==!0&&N._maxInstanceCount===void 0&&(N._maxInstanceCount=k.meshPerAttribute*k.count)}else for(let ce=0;ce<X.locationSize;ce++)g(X.location+ce);i.bindBuffer(i.ARRAY_BUFFER,ve);for(let ce=0;ce<X.locationSize;ce++)S(X.location+ce,P/X.locationSize,K,ee,P*J,P/X.locationSize*ce*J,me)}}else if(H!==void 0){const ee=H[se];if(ee!==void 0)switch(ee.length){case 2:i.vertexAttrib2fv(X.location,ee);break;case 3:i.vertexAttrib3fv(X.location,ee);break;case 4:i.vertexAttrib4fv(X.location,ee);break;default:i.vertexAttrib1fv(X.location,ee)}}}}v()}function A(){D();for(const _ in n){const L=n[_];for(const U in L){const N=L[U];for(const W in N)d(N[W].object),delete N[W];delete L[U]}delete n[_]}}function b(_){if(n[_.id]===void 0)return;const L=n[_.id];for(const U in L){const N=L[U];for(const W in N)d(N[W].object),delete N[W];delete L[U]}delete n[_.id]}function T(_){for(const L in n){const U=n[L];if(U[_.id]===void 0)continue;const N=U[_.id];for(const W in N)d(N[W].object),delete N[W];delete U[_.id]}}function D(){M(),a=!0,r!==s&&(r=s,c(r.object))}function M(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:l,reset:D,resetDefaultState:M,dispose:A,releaseStatesOfGeometry:b,releaseStatesOfProgram:T,initAttributes:x,enableAttribute:g,disableUnusedAttributes:v}}function Wh(i,e,t){let n;function s(c){n=c}function r(c,d){i.drawArrays(n,c,d),t.update(d,n,1)}function a(c,d,h){h!==0&&(i.drawArraysInstanced(n,c,d,h),t.update(d,n,h))}function l(c,d,h){if(h===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,c,0,d,0,h);let p=0;for(let m=0;m<h;m++)p+=d[m];t.update(p,n,1)}function o(c,d,h,u){if(h===0)return;const p=e.get("WEBGL_multi_draw");if(p===null)for(let m=0;m<c.length;m++)a(c[m],d[m],u[m]);else{p.multiDrawArraysInstancedWEBGL(n,c,0,d,0,u,0,h);let m=0;for(let x=0;x<h;x++)m+=d[x]*u[x];t.update(m,n,1)}}this.setMode=s,this.render=r,this.renderInstances=a,this.renderMultiDraw=l,this.renderMultiDrawInstances=o}function Xh(i,e,t,n){let s;function r(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){const T=e.get("EXT_texture_filter_anisotropic");s=i.getParameter(T.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function a(T){return!(T!==1023&&n.convert(T)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function l(T){const D=T===1016&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(T!==1009&&n.convert(T)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE)&&T!==1015&&!D)}function o(T){if(T==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";T="mediump"}return T==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=t.precision!==void 0?t.precision:"highp";const d=o(c);d!==c&&(console.warn("THREE.WebGLRenderer:",c,"not supported, using",d,"instead."),c=d);const h=t.logarithmicDepthBuffer===!0,u=t.reverseDepthBuffer===!0&&e.has("EXT_clip_control"),p=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),m=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),x=i.getParameter(i.MAX_TEXTURE_SIZE),g=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),f=i.getParameter(i.MAX_VERTEX_ATTRIBS),v=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),S=i.getParameter(i.MAX_VARYING_VECTORS),y=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),A=m>0,b=i.getParameter(i.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:o,textureFormatReadable:a,textureTypeReadable:l,precision:c,logarithmicDepthBuffer:h,reverseDepthBuffer:u,maxTextures:p,maxVertexTextures:m,maxTextureSize:x,maxCubemapSize:g,maxAttributes:f,maxVertexUniforms:v,maxVaryings:S,maxFragmentUniforms:y,vertexTextures:A,maxSamples:b}}function qh(i){const e=this;let t=null,n=0,s=!1,r=!1;const a=new Gn,l=new Ne,o={value:null,needsUpdate:!1};this.uniform=o,this.numPlanes=0,this.numIntersection=0,this.init=function(h,u){const p=h.length!==0||u||n!==0||s;return s=u,n=h.length,p},this.beginShadows=function(){r=!0,d(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(h,u){t=d(h,u,0)},this.setState=function(h,u,p){const m=h.clippingPlanes,x=h.clipIntersection,g=h.clipShadows,f=i.get(h);if(!s||m===null||m.length===0||r&&!g)r?d(null):c();else{const v=r?0:n,S=v*4;let y=f.clippingState||null;o.value=y,y=d(m,u,S,p);for(let A=0;A!==S;++A)y[A]=t[A];f.clippingState=y,this.numIntersection=x?this.numPlanes:0,this.numPlanes+=v}};function c(){o.value!==t&&(o.value=t,o.needsUpdate=n>0),e.numPlanes=n,e.numIntersection=0}function d(h,u,p,m){const x=h!==null?h.length:0;let g=null;if(x!==0){if(g=o.value,m!==!0||g===null){const f=p+x*4,v=u.matrixWorldInverse;l.getNormalMatrix(v),(g===null||g.length<f)&&(g=new Float32Array(f));for(let S=0,y=p;S!==x;++S,y+=4)a.copy(h[S]).applyMatrix4(v,l),a.normal.toArray(g,y),g[y+3]=a.constant}o.value=g,o.needsUpdate=!0}return e.numPlanes=x,e.numIntersection=0,g}}function Yh(i){let e=new WeakMap;function t(a,l){return l===303?a.mapping=301:l===304&&(a.mapping=302),a}function n(a){if(a&&a.isTexture){const l=a.mapping;if(l===303||l===304)if(e.has(a)){const o=e.get(a).texture;return t(o,a.mapping)}else{const o=a.image;if(o&&o.height>0){const c=new Sl(o.height);return c.fromEquirectangularTexture(i,a),e.set(a,c),a.addEventListener("dispose",s),t(c.texture,a.mapping)}else return null}}return a}function s(a){const l=a.target;l.removeEventListener("dispose",s);const o=e.get(l);o!==void 0&&(e.delete(l),o.dispose())}function r(){e=new WeakMap}return{get:n,dispose:r}}const Pi=4,za=[.125,.215,.35,.446,.526,.582],Zn=20,Er=new Sr,Ga=new Oe;let Tr=null,wr=0,Ar=0,Rr=!1;const Qn=(1+Math.sqrt(5))/2,Di=1/Qn,Ha=[new z(-Qn,Di,0),new z(Qn,Di,0),new z(-Di,0,Qn),new z(Di,0,Qn),new z(0,Qn,-Di),new z(0,Qn,Di),new z(-1,1,-1),new z(1,1,-1),new z(-1,1,1),new z(1,1,1)],jh=new z;class Va{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(e,t=0,n=.1,s=100,r={}){const{size:a=256,position:l=jh}=r;Tr=this._renderer.getRenderTarget(),wr=this._renderer.getActiveCubeFace(),Ar=this._renderer.getActiveMipmapLevel(),Rr=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(a);const o=this._allocateTargets();return o.depthBuffer=!0,this._sceneToCubeUV(e,n,s,o,l),t>0&&this._blur(o,0,0,t),this._applyPMREM(o),this._cleanup(o),o}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=qa(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Xa(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodPlanes.length;e++)this._lodPlanes[e].dispose()}_cleanup(e){this._renderer.setRenderTarget(Tr,wr,Ar),this._renderer.xr.enabled=Rr,e.scissorTest=!1,Ps(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===301||e.mapping===302?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),Tr=this._renderer.getRenderTarget(),wr=this._renderer.getActiveCubeFace(),Ar=this._renderer.getActiveMipmapLevel(),Rr=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;const n=t||this._allocateTargets();return this._textureToCubeUV(e,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){const e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,n={magFilter:1006,minFilter:1006,generateMipmaps:!1,type:1016,format:1023,colorSpace:ci,depthBuffer:!1},s=Wa(e,t,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=Wa(e,t,n);const{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=Kh(r)),this._blurMaterial=$h(r,e,t)}return s}_compileMaterial(e){const t=new Ve(this._lodPlanes[0],e);this._renderer.compile(t,Er)}_sceneToCubeUV(e,t,n,s,r){const o=new Wt(90,1,t,n),c=[1,-1,1,1,1,1],d=[1,1,1,-1,-1,-1],h=this._renderer,u=h.autoClear,p=h.toneMapping;h.getClearColor(Ga),h.toneMapping=0,h.autoClear=!1;const m=new rn({name:"PMREM.Background",side:1,depthWrite:!1,depthTest:!1}),x=new Ve(new Tt,m);let g=!1;const f=e.background;f?f.isColor&&(m.color.copy(f),e.background=null,g=!0):(m.color.copy(Ga),g=!0);for(let v=0;v<6;v++){const S=v%3;S===0?(o.up.set(0,c[v],0),o.position.set(r.x,r.y,r.z),o.lookAt(r.x+d[v],r.y,r.z)):S===1?(o.up.set(0,0,c[v]),o.position.set(r.x,r.y,r.z),o.lookAt(r.x,r.y+d[v],r.z)):(o.up.set(0,c[v],0),o.position.set(r.x,r.y,r.z),o.lookAt(r.x,r.y,r.z+d[v]));const y=this._cubeSize;Ps(s,S*y,v>2?y:0,y,y),h.setRenderTarget(s),g&&h.render(x,o),h.render(e,o)}x.geometry.dispose(),x.material.dispose(),h.toneMapping=p,h.autoClear=u,e.background=f}_textureToCubeUV(e,t){const n=this._renderer,s=e.mapping===301||e.mapping===302;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=qa()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Xa());const r=s?this._cubemapMaterial:this._equirectMaterial,a=new Ve(this._lodPlanes[0],r),l=r.uniforms;l.envMap.value=e;const o=this._cubeSize;Ps(t,0,0,3*o,2*o),n.setRenderTarget(t),n.render(a,Er)}_applyPMREM(e){const t=this._renderer,n=t.autoClear;t.autoClear=!1;const s=this._lodPlanes.length;for(let r=1;r<s;r++){const a=Math.sqrt(this._sigmas[r]*this._sigmas[r]-this._sigmas[r-1]*this._sigmas[r-1]),l=Ha[(s-r-1)%Ha.length];this._blur(e,r-1,r,a,l)}t.autoClear=n}_blur(e,t,n,s,r){const a=this._pingPongRenderTarget;this._halfBlur(e,a,t,n,s,"latitudinal",r),this._halfBlur(a,e,n,n,s,"longitudinal",r)}_halfBlur(e,t,n,s,r,a,l){const o=this._renderer,c=this._blurMaterial;a!=="latitudinal"&&a!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");const d=3,h=new Ve(this._lodPlanes[s],c),u=c.uniforms,p=this._sizeLods[n]-1,m=isFinite(r)?Math.PI/(2*p):2*Math.PI/(2*Zn-1),x=r/m,g=isFinite(r)?1+Math.floor(d*x):Zn;g>Zn&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${g} samples when the maximum is set to ${Zn}`);const f=[];let v=0;for(let T=0;T<Zn;++T){const D=T/x,M=Math.exp(-D*D/2);f.push(M),T===0?v+=M:T<g&&(v+=2*M)}for(let T=0;T<f.length;T++)f[T]=f[T]/v;u.envMap.value=e.texture,u.samples.value=g,u.weights.value=f,u.latitudinal.value=a==="latitudinal",l&&(u.poleAxis.value=l);const{_lodMax:S}=this;u.dTheta.value=m,u.mipInt.value=S-n;const y=this._sizeLods[s],A=3*y*(s>S-Pi?s-S+Pi:0),b=4*(this._cubeSize-y);Ps(t,A,b,3*y,2*y),o.setRenderTarget(t),o.render(h,Er)}}function Kh(i){const e=[],t=[],n=[];let s=i;const r=i-Pi+1+za.length;for(let a=0;a<r;a++){const l=Math.pow(2,s);t.push(l);let o=1/l;a>i-Pi?o=za[a-i+Pi-1]:a===0&&(o=0),n.push(o);const c=1/(l-2),d=-c,h=1+c,u=[d,d,h,d,h,h,d,d,h,h,d,h],p=6,m=6,x=3,g=2,f=1,v=new Float32Array(x*m*p),S=new Float32Array(g*m*p),y=new Float32Array(f*m*p);for(let b=0;b<p;b++){const T=b%3*2/3-1,D=b>2?0:-1,M=[T,D,0,T+2/3,D,0,T+2/3,D+1,0,T,D,0,T+2/3,D+1,0,T,D+1,0];v.set(M,x*m*b),S.set(u,g*m*b);const _=[b,b,b,b,b,b];y.set(_,f*m*b)}const A=new on;A.setAttribute("position",new an(v,x)),A.setAttribute("uv",new an(S,g)),A.setAttribute("faceIndex",new an(y,f)),e.push(A),s>Pi&&s--}return{lodPlanes:e,sizeLods:t,sigmas:n}}function Wa(i,e,t){const n=new Un(i,e,t);return n.texture.mapping=306,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function Ps(i,e,t,n,s){i.viewport.set(e,t,n,s),i.scissor.set(e,t,n,s)}function $h(i,e,t){const n=new Float32Array(Zn),s=new z(0,1,0);return new Rn({name:"SphericalGaussianBlur",defines:{n:Zn,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:Cr(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:0,depthTest:!1,depthWrite:!1})}function Xa(){return new Rn({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:Cr(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:0,depthTest:!1,depthWrite:!1})}function qa(){return new Rn({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Cr(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:0,depthTest:!1,depthWrite:!1})}function Cr(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function Jh(i){let e=new WeakMap,t=null;function n(l){if(l&&l.isTexture){const o=l.mapping,c=o===303||o===304,d=o===301||o===302;if(c||d){let h=e.get(l);const u=h!==void 0?h.texture.pmremVersion:0;if(l.isRenderTargetTexture&&l.pmremVersion!==u)return t===null&&(t=new Va(i)),h=c?t.fromEquirectangular(l,h):t.fromCubemap(l,h),h.texture.pmremVersion=l.pmremVersion,e.set(l,h),h.texture;if(h!==void 0)return h.texture;{const p=l.image;return c&&p&&p.height>0||d&&p&&s(p)?(t===null&&(t=new Va(i)),h=c?t.fromEquirectangular(l):t.fromCubemap(l),h.texture.pmremVersion=l.pmremVersion,e.set(l,h),l.addEventListener("dispose",r),h.texture):null}}}return l}function s(l){let o=0;const c=6;for(let d=0;d<c;d++)l[d]!==void 0&&o++;return o===c}function r(l){const o=l.target;o.removeEventListener("dispose",r);const c=e.get(o);c!==void 0&&(e.delete(o),c.dispose())}function a(){e=new WeakMap,t!==null&&(t.dispose(),t=null)}return{get:n,dispose:a}}function Zh(i){const e={};function t(n){if(e[n]!==void 0)return e[n];let s;switch(n){case"WEBGL_depth_texture":s=i.getExtension("WEBGL_depth_texture")||i.getExtension("MOZ_WEBGL_depth_texture")||i.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":s=i.getExtension("EXT_texture_filter_anisotropic")||i.getExtension("MOZ_EXT_texture_filter_anisotropic")||i.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":s=i.getExtension("WEBGL_compressed_texture_s3tc")||i.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":s=i.getExtension("WEBGL_compressed_texture_pvrtc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:s=i.getExtension(n)}return e[n]=s,s}return{has:function(n){return t(n)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(n){const s=t(n);return s===null&&Wn("THREE.WebGLRenderer: "+n+" extension not supported."),s}}}function Qh(i,e,t,n){const s={},r=new WeakMap;function a(h){const u=h.target;u.index!==null&&e.remove(u.index);for(const m in u.attributes)e.remove(u.attributes[m]);u.removeEventListener("dispose",a),delete s[u.id];const p=r.get(u);p&&(e.remove(p),r.delete(u)),n.releaseStatesOfGeometry(u),u.isInstancedBufferGeometry===!0&&delete u._maxInstanceCount,t.memory.geometries--}function l(h,u){return s[u.id]===!0||(u.addEventListener("dispose",a),s[u.id]=!0,t.memory.geometries++),u}function o(h){const u=h.attributes;for(const p in u)e.update(u[p],i.ARRAY_BUFFER)}function c(h){const u=[],p=h.index,m=h.attributes.position;let x=0;if(p!==null){const v=p.array;x=p.version;for(let S=0,y=v.length;S<y;S+=3){const A=v[S+0],b=v[S+1],T=v[S+2];u.push(A,b,b,T,T,A)}}else if(m!==void 0){const v=m.array;x=m.version;for(let S=0,y=v.length/3-1;S<y;S+=3){const A=S+0,b=S+1,T=S+2;u.push(A,b,b,T,T,A)}}else return;const g=new(Qr(u)?ma:pa)(u,1);g.version=x;const f=r.get(h);f&&e.remove(f),r.set(h,g)}function d(h){const u=r.get(h);if(u){const p=h.index;p!==null&&u.version<p.version&&c(h)}else c(h);return r.get(h)}return{get:l,update:o,getWireframeAttribute:d}}function ef(i,e,t){let n;function s(u){n=u}let r,a;function l(u){r=u.type,a=u.bytesPerElement}function o(u,p){i.drawElements(n,p,r,u*a),t.update(p,n,1)}function c(u,p,m){m!==0&&(i.drawElementsInstanced(n,p,r,u*a,m),t.update(p,n,m))}function d(u,p,m){if(m===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,p,0,r,u,0,m);let g=0;for(let f=0;f<m;f++)g+=p[f];t.update(g,n,1)}function h(u,p,m,x){if(m===0)return;const g=e.get("WEBGL_multi_draw");if(g===null)for(let f=0;f<u.length;f++)c(u[f]/a,p[f],x[f]);else{g.multiDrawElementsInstancedWEBGL(n,p,0,r,u,0,x,0,m);let f=0;for(let v=0;v<m;v++)f+=p[v]*x[v];t.update(f,n,1)}}this.setMode=s,this.setIndex=l,this.render=o,this.renderInstances=c,this.renderMultiDraw=d,this.renderMultiDrawInstances=h}function tf(i){const e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,a,l){switch(t.calls++,a){case i.TRIANGLES:t.triangles+=l*(r/3);break;case i.LINES:t.lines+=l*(r/2);break;case i.LINE_STRIP:t.lines+=l*(r-1);break;case i.LINE_LOOP:t.lines+=l*r;break;case i.POINTS:t.points+=l*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",a);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:n}}function nf(i,e,t){const n=new WeakMap,s=new rt;function r(a,l,o){const c=a.morphTargetInfluences,d=l.morphAttributes.position||l.morphAttributes.normal||l.morphAttributes.color,h=d!==void 0?d.length:0;let u=n.get(l);if(u===void 0||u.count!==h){let M=function(){T.dispose(),n.delete(l),l.removeEventListener("dispose",M)};u!==void 0&&u.texture.dispose();const p=l.morphAttributes.position!==void 0,m=l.morphAttributes.normal!==void 0,x=l.morphAttributes.color!==void 0,g=l.morphAttributes.position||[],f=l.morphAttributes.normal||[],v=l.morphAttributes.color||[];let S=0;p===!0&&(S=1),m===!0&&(S=2),x===!0&&(S=3);let y=l.attributes.position.count*S,A=1;y>e.maxTextureSize&&(A=Math.ceil(y/e.maxTextureSize),y=e.maxTextureSize);const b=new Float32Array(y*A*4*h),T=new ia(b,y,A,h);T.type=1015,T.needsUpdate=!0;const D=S*4;for(let _=0;_<h;_++){const L=g[_],U=f[_],N=v[_],W=y*A*4*_;for(let B=0;B<L.count;B++){const H=B*D;p===!0&&(s.fromBufferAttribute(L,B),b[W+H+0]=s.x,b[W+H+1]=s.y,b[W+H+2]=s.z,b[W+H+3]=0),m===!0&&(s.fromBufferAttribute(U,B),b[W+H+4]=s.x,b[W+H+5]=s.y,b[W+H+6]=s.z,b[W+H+7]=0),x===!0&&(s.fromBufferAttribute(N,B),b[W+H+8]=s.x,b[W+H+9]=s.y,b[W+H+10]=s.z,b[W+H+11]=N.itemSize===4?s.w:1)}}u={count:h,texture:T,size:new Xe(y,A)},n.set(l,u),l.addEventListener("dispose",M)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)o.getUniforms().setValue(i,"morphTexture",a.morphTexture,t);else{let p=0;for(let x=0;x<c.length;x++)p+=c[x];const m=l.morphTargetsRelative?1:1-p;o.getUniforms().setValue(i,"morphTargetBaseInfluence",m),o.getUniforms().setValue(i,"morphTargetInfluences",c)}o.getUniforms().setValue(i,"morphTargetsTexture",u.texture,t),o.getUniforms().setValue(i,"morphTargetsTextureSize",u.size)}return{update:r}}function sf(i,e,t,n){let s=new WeakMap;function r(o){const c=n.render.frame,d=o.geometry,h=e.get(o,d);if(s.get(h)!==c&&(e.update(h),s.set(h,c)),o.isInstancedMesh&&(o.hasEventListener("dispose",l)===!1&&o.addEventListener("dispose",l),s.get(o)!==c&&(t.update(o.instanceMatrix,i.ARRAY_BUFFER),o.instanceColor!==null&&t.update(o.instanceColor,i.ARRAY_BUFFER),s.set(o,c))),o.isSkinnedMesh){const u=o.skeleton;s.get(u)!==c&&(u.update(),s.set(u,c))}return h}function a(){s=new WeakMap}function l(o){const c=o.target;c.removeEventListener("dispose",l),t.remove(c.instanceMatrix),c.instanceColor!==null&&t.remove(c.instanceColor)}return{update:r,dispose:a}}const Ya=new Ct,ja=new Da(1,1),Ka=new ia,$a=new rl,Ja=new ba,Za=[],Qa=[],eo=new Float32Array(16),to=new Float32Array(9),no=new Float32Array(4);function Li(i,e,t){const n=i[0];if(n<=0||n>0)return i;const s=e*t;let r=Za[s];if(r===void 0&&(r=new Float32Array(s),Za[s]=r),e!==0){n.toArray(r,0);for(let a=1,l=0;a!==e;++a)l+=t,i[a].toArray(r,l)}return r}function Mt(i,e){if(i.length!==e.length)return!1;for(let t=0,n=i.length;t<n;t++)if(i[t]!==e[t])return!1;return!0}function yt(i,e){for(let t=0,n=e.length;t<n;t++)i[t]=e[t]}function Ds(i,e){let t=Qa[e];t===void 0&&(t=new Int32Array(e),Qa[e]=t);for(let n=0;n!==e;++n)t[n]=i.allocateTextureUnit();return t}function rf(i,e){const t=this.cache;t[0]!==e&&(i.uniform1f(this.addr,e),t[0]=e)}function af(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Mt(t,e))return;i.uniform2fv(this.addr,e),yt(t,e)}}function of(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(i.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(Mt(t,e))return;i.uniform3fv(this.addr,e),yt(t,e)}}function lf(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Mt(t,e))return;i.uniform4fv(this.addr,e),yt(t,e)}}function cf(i,e){const t=this.cache,n=e.elements;if(n===void 0){if(Mt(t,e))return;i.uniformMatrix2fv(this.addr,!1,e),yt(t,e)}else{if(Mt(t,n))return;no.set(n),i.uniformMatrix2fv(this.addr,!1,no),yt(t,n)}}function hf(i,e){const t=this.cache,n=e.elements;if(n===void 0){if(Mt(t,e))return;i.uniformMatrix3fv(this.addr,!1,e),yt(t,e)}else{if(Mt(t,n))return;to.set(n),i.uniformMatrix3fv(this.addr,!1,to),yt(t,n)}}function ff(i,e){const t=this.cache,n=e.elements;if(n===void 0){if(Mt(t,e))return;i.uniformMatrix4fv(this.addr,!1,e),yt(t,e)}else{if(Mt(t,n))return;eo.set(n),i.uniformMatrix4fv(this.addr,!1,eo),yt(t,n)}}function df(i,e){const t=this.cache;t[0]!==e&&(i.uniform1i(this.addr,e),t[0]=e)}function uf(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Mt(t,e))return;i.uniform2iv(this.addr,e),yt(t,e)}}function pf(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Mt(t,e))return;i.uniform3iv(this.addr,e),yt(t,e)}}function mf(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Mt(t,e))return;i.uniform4iv(this.addr,e),yt(t,e)}}function gf(i,e){const t=this.cache;t[0]!==e&&(i.uniform1ui(this.addr,e),t[0]=e)}function _f(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Mt(t,e))return;i.uniform2uiv(this.addr,e),yt(t,e)}}function vf(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Mt(t,e))return;i.uniform3uiv(this.addr,e),yt(t,e)}}function xf(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Mt(t,e))return;i.uniform4uiv(this.addr,e),yt(t,e)}}function Mf(i,e,t){const n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?(ja.compareFunction=515,r=ja):r=Ya,t.setTexture2D(e||r,s)}function yf(i,e,t){const n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture3D(e||$a,s)}function Sf(i,e,t){const n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTextureCube(e||Ja,s)}function bf(i,e,t){const n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture2DArray(e||Ka,s)}function Ef(i){switch(i){case 5126:return rf;case 35664:return af;case 35665:return of;case 35666:return lf;case 35674:return cf;case 35675:return hf;case 35676:return ff;case 5124:case 35670:return df;case 35667:case 35671:return uf;case 35668:case 35672:return pf;case 35669:case 35673:return mf;case 5125:return gf;case 36294:return _f;case 36295:return vf;case 36296:return xf;case 35678:case 36198:case 36298:case 36306:case 35682:return Mf;case 35679:case 36299:case 36307:return yf;case 35680:case 36300:case 36308:case 36293:return Sf;case 36289:case 36303:case 36311:case 36292:return bf}}function Tf(i,e){i.uniform1fv(this.addr,e)}function wf(i,e){const t=Li(e,this.size,2);i.uniform2fv(this.addr,t)}function Af(i,e){const t=Li(e,this.size,3);i.uniform3fv(this.addr,t)}function Rf(i,e){const t=Li(e,this.size,4);i.uniform4fv(this.addr,t)}function Cf(i,e){const t=Li(e,this.size,4);i.uniformMatrix2fv(this.addr,!1,t)}function Pf(i,e){const t=Li(e,this.size,9);i.uniformMatrix3fv(this.addr,!1,t)}function Df(i,e){const t=Li(e,this.size,16);i.uniformMatrix4fv(this.addr,!1,t)}function Lf(i,e){i.uniform1iv(this.addr,e)}function If(i,e){i.uniform2iv(this.addr,e)}function Uf(i,e){i.uniform3iv(this.addr,e)}function Ff(i,e){i.uniform4iv(this.addr,e)}function Nf(i,e){i.uniform1uiv(this.addr,e)}function Bf(i,e){i.uniform2uiv(this.addr,e)}function Of(i,e){i.uniform3uiv(this.addr,e)}function kf(i,e){i.uniform4uiv(this.addr,e)}function zf(i,e,t){const n=this.cache,s=e.length,r=Ds(t,s);Mt(n,r)||(i.uniform1iv(this.addr,r),yt(n,r));for(let a=0;a!==s;++a)t.setTexture2D(e[a]||Ya,r[a])}function Gf(i,e,t){const n=this.cache,s=e.length,r=Ds(t,s);Mt(n,r)||(i.uniform1iv(this.addr,r),yt(n,r));for(let a=0;a!==s;++a)t.setTexture3D(e[a]||$a,r[a])}function Hf(i,e,t){const n=this.cache,s=e.length,r=Ds(t,s);Mt(n,r)||(i.uniform1iv(this.addr,r),yt(n,r));for(let a=0;a!==s;++a)t.setTextureCube(e[a]||Ja,r[a])}function Vf(i,e,t){const n=this.cache,s=e.length,r=Ds(t,s);Mt(n,r)||(i.uniform1iv(this.addr,r),yt(n,r));for(let a=0;a!==s;++a)t.setTexture2DArray(e[a]||Ka,r[a])}function Wf(i){switch(i){case 5126:return Tf;case 35664:return wf;case 35665:return Af;case 35666:return Rf;case 35674:return Cf;case 35675:return Pf;case 35676:return Df;case 5124:case 35670:return Lf;case 35667:case 35671:return If;case 35668:case 35672:return Uf;case 35669:case 35673:return Ff;case 5125:return Nf;case 36294:return Bf;case 36295:return Of;case 36296:return kf;case 35678:case 36198:case 36298:case 36306:case 35682:return zf;case 35679:case 36299:case 36307:return Gf;case 35680:case 36300:case 36308:case 36293:return Hf;case 36289:case 36303:case 36311:case 36292:return Vf}}class Xf{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=Ef(t.type)}}class qf{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=Wf(t.type)}}class Yf{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){const s=this.seq;for(let r=0,a=s.length;r!==a;++r){const l=s[r];l.setValue(e,t[l.id],n)}}}const Pr=/(\w+)(\])?(\[|\.)?/g;function io(i,e){i.seq.push(e),i.map[e.id]=e}function jf(i,e,t){const n=i.name,s=n.length;for(Pr.lastIndex=0;;){const r=Pr.exec(n),a=Pr.lastIndex;let l=r[1];const o=r[2]==="]",c=r[3];if(o&&(l=l|0),c===void 0||c==="["&&a+2===s){io(t,c===void 0?new Xf(l,i,e):new qf(l,i,e));break}else{let h=t.map[l];h===void 0&&(h=new Yf(l),io(t,h)),t=h}}}class Ls{constructor(e,t){this.seq=[],this.map={};const n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let s=0;s<n;++s){const r=e.getActiveUniform(t,s),a=e.getUniformLocation(t,r.name);jf(r,a,this)}}setValue(e,t,n,s){const r=this.map[t];r!==void 0&&r.setValue(e,n,s)}setOptional(e,t,n){const s=t[n];s!==void 0&&this.setValue(e,n,s)}static upload(e,t,n,s){for(let r=0,a=t.length;r!==a;++r){const l=t[r],o=n[l.id];o.needsUpdate!==!1&&l.setValue(e,o.value,s)}}static seqWithValue(e,t){const n=[];for(let s=0,r=e.length;s!==r;++s){const a=e[s];a.id in t&&n.push(a)}return n}}function so(i,e,t){const n=i.createShader(e);return i.shaderSource(n,t),i.compileShader(n),n}const Kf=37297;let $f=0;function Jf(i,e){const t=i.split(`
`),n=[],s=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let a=s;a<r;a++){const l=a+1;n.push(`${l===e?">":" "} ${l}: ${t[a]}`)}return n.join(`
`)}const ro=new Ne;function Zf(i){Qe._getMatrix(ro,Qe.workingColorSpace,i);const e=`mat3( ${ro.elements.map(t=>t.toFixed(4))} )`;switch(Qe.getTransfer(i)){case ss:return[e,"LinearTransferOETF"];case st:return[e,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",i),[e,"LinearTransferOETF"]}}function ao(i,e,t){const n=i.getShaderParameter(e,i.COMPILE_STATUS),s=i.getShaderInfoLog(e).trim();if(n&&s==="")return"";const r=/ERROR: 0:(\d+)/.exec(s);if(r){const a=parseInt(r[1]);return t.toUpperCase()+`

`+s+`

`+Jf(i.getShaderSource(e),a)}else return s}function Qf(i,e){const t=Zf(e);return[`vec4 ${i}( vec4 value ) {`,`	return ${t[1]}( vec4( value.rgb * ${t[0]}, value.a ) );`,"}"].join(`
`)}function ed(i,e){let t;switch(e){case 1:t="Linear";break;case 2:t="Reinhard";break;case 3:t="Cineon";break;case 4:t="ACESFilmic";break;case 6:t="AgX";break;case 7:t="Neutral";break;case 5:t="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",e),t="Linear"}return"vec3 "+i+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}const Is=new z;function td(){Qe.getLuminanceCoefficients(Is);const i=Is.x.toFixed(4),e=Is.y.toFixed(4),t=Is.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function nd(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Zi).join(`
`)}function id(i){const e=[];for(const t in i){const n=i[t];n!==!1&&e.push("#define "+t+" "+n)}return e.join(`
`)}function sd(i,e){const t={},n=i.getProgramParameter(e,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){const r=i.getActiveAttrib(e,s),a=r.name;let l=1;r.type===i.FLOAT_MAT2&&(l=2),r.type===i.FLOAT_MAT3&&(l=3),r.type===i.FLOAT_MAT4&&(l=4),t[a]={type:r.type,location:i.getAttribLocation(e,a),locationSize:l}}return t}function Zi(i){return i!==""}function oo(i,e){const t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return i.replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows)}function lo(i,e){return i.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}const rd=/^[ \t]*#include +<([\w\d./]+)>/gm;function Dr(i){return i.replace(rd,od)}const ad=new Map;function od(i,e){let t=ke[e];if(t===void 0){const n=ad.get(e);if(n!==void 0)t=ke[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',e,n);else throw new Error("Can not resolve #include <"+e+">")}return Dr(t)}const ld=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function co(i){return i.replace(ld,cd)}function cd(i,e,t,n){let s="";for(let r=parseInt(e);r<parseInt(t);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function ho(i){let e=`precision ${i.precision} float;
	precision ${i.precision} int;
	precision ${i.precision} sampler2D;
	precision ${i.precision} samplerCube;
	precision ${i.precision} sampler3D;
	precision ${i.precision} sampler2DArray;
	precision ${i.precision} sampler2DShadow;
	precision ${i.precision} samplerCubeShadow;
	precision ${i.precision} sampler2DArrayShadow;
	precision ${i.precision} isampler2D;
	precision ${i.precision} isampler3D;
	precision ${i.precision} isamplerCube;
	precision ${i.precision} isampler2DArray;
	precision ${i.precision} usampler2D;
	precision ${i.precision} usampler3D;
	precision ${i.precision} usamplerCube;
	precision ${i.precision} usampler2DArray;
	`;return i.precision==="highp"?e+=`
#define HIGH_PRECISION`:i.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}function hd(i){let e="SHADOWMAP_TYPE_BASIC";return i.shadowMapType===1?e="SHADOWMAP_TYPE_PCF":i.shadowMapType===2?e="SHADOWMAP_TYPE_PCF_SOFT":i.shadowMapType===3&&(e="SHADOWMAP_TYPE_VSM"),e}function fd(i){let e="ENVMAP_TYPE_CUBE";if(i.envMap)switch(i.envMapMode){case 301:case 302:e="ENVMAP_TYPE_CUBE";break;case 306:e="ENVMAP_TYPE_CUBE_UV";break}return e}function dd(i){let e="ENVMAP_MODE_REFLECTION";if(i.envMap)switch(i.envMapMode){case 302:e="ENVMAP_MODE_REFRACTION";break}return e}function ud(i){let e="ENVMAP_BLENDING_NONE";if(i.envMap)switch(i.combine){case 0:e="ENVMAP_BLENDING_MULTIPLY";break;case 1:e="ENVMAP_BLENDING_MIX";break;case 2:e="ENVMAP_BLENDING_ADD";break}return e}function pd(i){const e=i.envMapCubeUVHeight;if(e===null)return null;const t=Math.log2(e)-2,n=1/e;return{texelWidth:1/(3*Math.max(Math.pow(2,t),112)),texelHeight:n,maxMip:t}}function md(i,e,t,n){const s=i.getContext(),r=t.defines;let a=t.vertexShader,l=t.fragmentShader;const o=hd(t),c=fd(t),d=dd(t),h=ud(t),u=pd(t),p=nd(t),m=id(r),x=s.createProgram();let g,f,v=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(g=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,m].filter(Zi).join(`
`),g.length>0&&(g+=`
`),f=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,m].filter(Zi).join(`
`),f.length>0&&(f+=`
`)):(g=[ho(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,m,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+d:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+o:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",t.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Zi).join(`
`),f=[ho(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,m,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+c:"",t.envMap?"#define "+d:"",t.envMap?"#define "+h:"",u?"#define CUBEUV_TEXEL_WIDTH "+u.texelWidth:"",u?"#define CUBEUV_TEXEL_HEIGHT "+u.texelHeight:"",u?"#define CUBEUV_MAX_MIP "+u.maxMip+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor||t.batchingColor?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+o:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",t.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==0?"#define TONE_MAPPING":"",t.toneMapping!==0?ke.tonemapping_pars_fragment:"",t.toneMapping!==0?ed("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",ke.colorspace_pars_fragment,Qf("linearToOutputTexel",t.outputColorSpace),td(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(Zi).join(`
`)),a=Dr(a),a=oo(a,t),a=lo(a,t),l=Dr(l),l=oo(l,t),l=lo(l,t),a=co(a),l=co(l),t.isRawShaderMaterial!==!0&&(v=`#version 300 es
`,g=[p,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+g,f=["#define varying in",t.glslVersion===Zr?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===Zr?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+f);const S=v+g+a,y=v+f+l,A=so(s,s.VERTEX_SHADER,S),b=so(s,s.FRAGMENT_SHADER,y);s.attachShader(x,A),s.attachShader(x,b),t.index0AttributeName!==void 0?s.bindAttribLocation(x,0,t.index0AttributeName):t.morphTargets===!0&&s.bindAttribLocation(x,0,"position"),s.linkProgram(x);function T(L){if(i.debug.checkShaderErrors){const U=s.getProgramInfoLog(x).trim(),N=s.getShaderInfoLog(A).trim(),W=s.getShaderInfoLog(b).trim();let B=!0,H=!0;if(s.getProgramParameter(x,s.LINK_STATUS)===!1)if(B=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,x,A,b);else{const se=ao(s,A,"vertex"),X=ao(s,b,"fragment");console.error("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(x,s.VALIDATE_STATUS)+`

Material Name: `+L.name+`
Material Type: `+L.type+`

Program Info Log: `+U+`
`+se+`
`+X)}else U!==""?console.warn("THREE.WebGLProgram: Program Info Log:",U):(N===""||W==="")&&(H=!1);H&&(L.diagnostics={runnable:B,programLog:U,vertexShader:{log:N,prefix:g},fragmentShader:{log:W,prefix:f}})}s.deleteShader(A),s.deleteShader(b),D=new Ls(s,x),M=sd(s,x)}let D;this.getUniforms=function(){return D===void 0&&T(this),D};let M;this.getAttributes=function(){return M===void 0&&T(this),M};let _=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return _===!1&&(_=s.getProgramParameter(x,Kf)),_},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(x),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=$f++,this.cacheKey=e,this.usedTimes=1,this.program=x,this.vertexShader=A,this.fragmentShader=b,this}let gd=0;class _d{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e){const t=e.vertexShader,n=e.fragmentShader,s=this._getShaderStage(t),r=this._getShaderStage(n),a=this._getShaderCacheForMaterial(e);return a.has(s)===!1&&(a.add(s),s.usedTimes++),a.has(r)===!1&&(a.add(r),r.usedTimes++),this}remove(e){const t=this.materialCache.get(e);for(const n of t)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderID(e){return this._getShaderStage(e.vertexShader).id}getFragmentShaderID(e){return this._getShaderStage(e.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){const t=this.materialCache;let n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){const t=this.shaderCache;let n=t.get(e);return n===void 0&&(n=new vd(e),t.set(e,n)),n}}class vd{constructor(e){this.id=gd++,this.code=e,this.usedTimes=0}}function xd(i,e,t,n,s,r,a){const l=new ir,o=new _d,c=new Set,d=[],h=s.logarithmicDepthBuffer,u=s.vertexTextures;let p=s.precision;const m={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function x(M){return c.add(M),M===0?"uv":`uv${M}`}function g(M,_,L,U,N){const W=U.fog,B=N.geometry,H=M.isMeshStandardMaterial?U.environment:null,se=(M.isMeshStandardMaterial?t:e).get(M.envMap||H),X=se&&se.mapping===306?se.image.height:null,k=m[M.type];M.precision!==null&&(p=s.getMaxPrecision(M.precision),p!==M.precision&&console.warn("THREE.WebGLProgram.getParameters:",M.precision,"not supported, using",p,"instead."));const ee=B.morphAttributes.position||B.morphAttributes.normal||B.morphAttributes.color,P=ee!==void 0?ee.length:0;let Q=0;B.morphAttributes.position!==void 0&&(Q=1),B.morphAttributes.normal!==void 0&&(Q=2),B.morphAttributes.color!==void 0&&(Q=3);let ve,K,J,me;if(k){const it=_n[k];ve=it.vertexShader,K=it.fragmentShader}else ve=M.vertexShader,K=M.fragmentShader,o.update(M),J=o.getVertexShaderID(M),me=o.getFragmentShaderID(M);const ce=i.getRenderTarget(),Te=i.state.buffers.depth.getReversed(),Ye=N.isInstancedMesh===!0,C=N.isBatchedMesh===!0,he=!!M.map,Le=!!M.matcap,Ge=!!se,I=!!M.aoMap,Jt=!!M.lightMap,je=!!M.bumpMap,Ke=!!M.normalMap,Ae=!!M.displacementMap,ft=!!M.emissiveMap,we=!!M.metalnessMap,R=!!M.roughnessMap,E=M.anisotropy>0,V=M.clearcoat>0,te=M.dispersion>0,ie=M.iridescence>0,Z=M.sheen>0,Ee=M.transmission>0,pe=E&&!!M.anisotropyMap,Me=V&&!!M.clearcoatMap,Je=V&&!!M.clearcoatNormalMap,oe=V&&!!M.clearcoatRoughnessMap,ye=ie&&!!M.iridescenceMap,De=ie&&!!M.iridescenceThicknessMap,Ie=Z&&!!M.sheenColorMap,Se=Z&&!!M.sheenRoughnessMap,$e=!!M.specularMap,He=!!M.specularColorMap,ct=!!M.specularIntensityMap,F=Ee&&!!M.transmissionMap,de=Ee&&!!M.thicknessMap,$=!!M.gradientMap,ne=!!M.alphaMap,_e=M.alphaTest>0,ge=!!M.alphaHash,Be=!!M.extensions;let ut=0;M.toneMapped&&(ce===null||ce.isXRRenderTarget===!0)&&(ut=i.toneMapping);const It={shaderID:k,shaderType:M.type,shaderName:M.name,vertexShader:ve,fragmentShader:K,defines:M.defines,customVertexShaderID:J,customFragmentShaderID:me,isRawShaderMaterial:M.isRawShaderMaterial===!0,glslVersion:M.glslVersion,precision:p,batching:C,batchingColor:C&&N._colorsTexture!==null,instancing:Ye,instancingColor:Ye&&N.instanceColor!==null,instancingMorph:Ye&&N.morphTexture!==null,supportsVertexTextures:u,outputColorSpace:ce===null?i.outputColorSpace:ce.isXRRenderTarget===!0?ce.texture.colorSpace:ci,alphaToCoverage:!!M.alphaToCoverage,map:he,matcap:Le,envMap:Ge,envMapMode:Ge&&se.mapping,envMapCubeUVHeight:X,aoMap:I,lightMap:Jt,bumpMap:je,normalMap:Ke,displacementMap:u&&Ae,emissiveMap:ft,normalMapObjectSpace:Ke&&M.normalMapType===1,normalMapTangentSpace:Ke&&M.normalMapType===0,metalnessMap:we,roughnessMap:R,anisotropy:E,anisotropyMap:pe,clearcoat:V,clearcoatMap:Me,clearcoatNormalMap:Je,clearcoatRoughnessMap:oe,dispersion:te,iridescence:ie,iridescenceMap:ye,iridescenceThicknessMap:De,sheen:Z,sheenColorMap:Ie,sheenRoughnessMap:Se,specularMap:$e,specularColorMap:He,specularIntensityMap:ct,transmission:Ee,transmissionMap:F,thicknessMap:de,gradientMap:$,opaque:M.transparent===!1&&M.blending===1&&M.alphaToCoverage===!1,alphaMap:ne,alphaTest:_e,alphaHash:ge,combine:M.combine,mapUv:he&&x(M.map.channel),aoMapUv:I&&x(M.aoMap.channel),lightMapUv:Jt&&x(M.lightMap.channel),bumpMapUv:je&&x(M.bumpMap.channel),normalMapUv:Ke&&x(M.normalMap.channel),displacementMapUv:Ae&&x(M.displacementMap.channel),emissiveMapUv:ft&&x(M.emissiveMap.channel),metalnessMapUv:we&&x(M.metalnessMap.channel),roughnessMapUv:R&&x(M.roughnessMap.channel),anisotropyMapUv:pe&&x(M.anisotropyMap.channel),clearcoatMapUv:Me&&x(M.clearcoatMap.channel),clearcoatNormalMapUv:Je&&x(M.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:oe&&x(M.clearcoatRoughnessMap.channel),iridescenceMapUv:ye&&x(M.iridescenceMap.channel),iridescenceThicknessMapUv:De&&x(M.iridescenceThicknessMap.channel),sheenColorMapUv:Ie&&x(M.sheenColorMap.channel),sheenRoughnessMapUv:Se&&x(M.sheenRoughnessMap.channel),specularMapUv:$e&&x(M.specularMap.channel),specularColorMapUv:He&&x(M.specularColorMap.channel),specularIntensityMapUv:ct&&x(M.specularIntensityMap.channel),transmissionMapUv:F&&x(M.transmissionMap.channel),thicknessMapUv:de&&x(M.thicknessMap.channel),alphaMapUv:ne&&x(M.alphaMap.channel),vertexTangents:!!B.attributes.tangent&&(Ke||E),vertexColors:M.vertexColors,vertexAlphas:M.vertexColors===!0&&!!B.attributes.color&&B.attributes.color.itemSize===4,pointsUvs:N.isPoints===!0&&!!B.attributes.uv&&(he||ne),fog:!!W,useFog:M.fog===!0,fogExp2:!!W&&W.isFogExp2,flatShading:M.flatShading===!0,sizeAttenuation:M.sizeAttenuation===!0,logarithmicDepthBuffer:h,reverseDepthBuffer:Te,skinning:N.isSkinnedMesh===!0,morphTargets:B.morphAttributes.position!==void 0,morphNormals:B.morphAttributes.normal!==void 0,morphColors:B.morphAttributes.color!==void 0,morphTargetsCount:P,morphTextureStride:Q,numDirLights:_.directional.length,numPointLights:_.point.length,numSpotLights:_.spot.length,numSpotLightMaps:_.spotLightMap.length,numRectAreaLights:_.rectArea.length,numHemiLights:_.hemi.length,numDirLightShadows:_.directionalShadowMap.length,numPointLightShadows:_.pointShadowMap.length,numSpotLightShadows:_.spotShadowMap.length,numSpotLightShadowsWithMaps:_.numSpotLightShadowsWithMaps,numLightProbes:_.numLightProbes,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:M.dithering,shadowMapEnabled:i.shadowMap.enabled&&L.length>0,shadowMapType:i.shadowMap.type,toneMapping:ut,decodeVideoTexture:he&&M.map.isVideoTexture===!0&&Qe.getTransfer(M.map.colorSpace)===st,decodeVideoTextureEmissive:ft&&M.emissiveMap.isVideoTexture===!0&&Qe.getTransfer(M.emissiveMap.colorSpace)===st,premultipliedAlpha:M.premultipliedAlpha,doubleSided:M.side===2,flipSided:M.side===1,useDepthPacking:M.depthPacking>=0,depthPacking:M.depthPacking||0,index0AttributeName:M.index0AttributeName,extensionClipCullDistance:Be&&M.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Be&&M.extensions.multiDraw===!0||C)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:M.customProgramCacheKey()};return It.vertexUv1s=c.has(1),It.vertexUv2s=c.has(2),It.vertexUv3s=c.has(3),c.clear(),It}function f(M){const _=[];if(M.shaderID?_.push(M.shaderID):(_.push(M.customVertexShaderID),_.push(M.customFragmentShaderID)),M.defines!==void 0)for(const L in M.defines)_.push(L),_.push(M.defines[L]);return M.isRawShaderMaterial===!1&&(v(_,M),S(_,M),_.push(i.outputColorSpace)),_.push(M.customProgramCacheKey),_.join()}function v(M,_){M.push(_.precision),M.push(_.outputColorSpace),M.push(_.envMapMode),M.push(_.envMapCubeUVHeight),M.push(_.mapUv),M.push(_.alphaMapUv),M.push(_.lightMapUv),M.push(_.aoMapUv),M.push(_.bumpMapUv),M.push(_.normalMapUv),M.push(_.displacementMapUv),M.push(_.emissiveMapUv),M.push(_.metalnessMapUv),M.push(_.roughnessMapUv),M.push(_.anisotropyMapUv),M.push(_.clearcoatMapUv),M.push(_.clearcoatNormalMapUv),M.push(_.clearcoatRoughnessMapUv),M.push(_.iridescenceMapUv),M.push(_.iridescenceThicknessMapUv),M.push(_.sheenColorMapUv),M.push(_.sheenRoughnessMapUv),M.push(_.specularMapUv),M.push(_.specularColorMapUv),M.push(_.specularIntensityMapUv),M.push(_.transmissionMapUv),M.push(_.thicknessMapUv),M.push(_.combine),M.push(_.fogExp2),M.push(_.sizeAttenuation),M.push(_.morphTargetsCount),M.push(_.morphAttributeCount),M.push(_.numDirLights),M.push(_.numPointLights),M.push(_.numSpotLights),M.push(_.numSpotLightMaps),M.push(_.numHemiLights),M.push(_.numRectAreaLights),M.push(_.numDirLightShadows),M.push(_.numPointLightShadows),M.push(_.numSpotLightShadows),M.push(_.numSpotLightShadowsWithMaps),M.push(_.numLightProbes),M.push(_.shadowMapType),M.push(_.toneMapping),M.push(_.numClippingPlanes),M.push(_.numClipIntersection),M.push(_.depthPacking)}function S(M,_){l.disableAll(),_.supportsVertexTextures&&l.enable(0),_.instancing&&l.enable(1),_.instancingColor&&l.enable(2),_.instancingMorph&&l.enable(3),_.matcap&&l.enable(4),_.envMap&&l.enable(5),_.normalMapObjectSpace&&l.enable(6),_.normalMapTangentSpace&&l.enable(7),_.clearcoat&&l.enable(8),_.iridescence&&l.enable(9),_.alphaTest&&l.enable(10),_.vertexColors&&l.enable(11),_.vertexAlphas&&l.enable(12),_.vertexUv1s&&l.enable(13),_.vertexUv2s&&l.enable(14),_.vertexUv3s&&l.enable(15),_.vertexTangents&&l.enable(16),_.anisotropy&&l.enable(17),_.alphaHash&&l.enable(18),_.batching&&l.enable(19),_.dispersion&&l.enable(20),_.batchingColor&&l.enable(21),M.push(l.mask),l.disableAll(),_.fog&&l.enable(0),_.useFog&&l.enable(1),_.flatShading&&l.enable(2),_.logarithmicDepthBuffer&&l.enable(3),_.reverseDepthBuffer&&l.enable(4),_.skinning&&l.enable(5),_.morphTargets&&l.enable(6),_.morphNormals&&l.enable(7),_.morphColors&&l.enable(8),_.premultipliedAlpha&&l.enable(9),_.shadowMapEnabled&&l.enable(10),_.doubleSided&&l.enable(11),_.flipSided&&l.enable(12),_.useDepthPacking&&l.enable(13),_.dithering&&l.enable(14),_.transmission&&l.enable(15),_.sheen&&l.enable(16),_.opaque&&l.enable(17),_.pointsUvs&&l.enable(18),_.decodeVideoTexture&&l.enable(19),_.decodeVideoTextureEmissive&&l.enable(20),_.alphaToCoverage&&l.enable(21),M.push(l.mask)}function y(M){const _=m[M.type];let L;if(_){const U=_n[_];L=vl.clone(U.uniforms)}else L=M.uniforms;return L}function A(M,_){let L;for(let U=0,N=d.length;U<N;U++){const W=d[U];if(W.cacheKey===_){L=W,++L.usedTimes;break}}return L===void 0&&(L=new md(i,_,M,r),d.push(L)),L}function b(M){if(--M.usedTimes===0){const _=d.indexOf(M);d[_]=d[d.length-1],d.pop(),M.destroy()}}function T(M){o.remove(M)}function D(){o.dispose()}return{getParameters:g,getProgramCacheKey:f,getUniforms:y,acquireProgram:A,releaseProgram:b,releaseShaderCache:T,programs:d,dispose:D}}function Md(){let i=new WeakMap;function e(a){return i.has(a)}function t(a){let l=i.get(a);return l===void 0&&(l={},i.set(a,l)),l}function n(a){i.delete(a)}function s(a,l,o){i.get(a)[l]=o}function r(){i=new WeakMap}return{has:e,get:t,remove:n,update:s,dispose:r}}function yd(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.material.id!==e.material.id?i.material.id-e.material.id:i.z!==e.z?i.z-e.z:i.id-e.id}function fo(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.z!==e.z?e.z-i.z:i.id-e.id}function uo(){const i=[];let e=0;const t=[],n=[],s=[];function r(){e=0,t.length=0,n.length=0,s.length=0}function a(h,u,p,m,x,g){let f=i[e];return f===void 0?(f={id:h.id,object:h,geometry:u,material:p,groupOrder:m,renderOrder:h.renderOrder,z:x,group:g},i[e]=f):(f.id=h.id,f.object=h,f.geometry=u,f.material=p,f.groupOrder=m,f.renderOrder=h.renderOrder,f.z=x,f.group=g),e++,f}function l(h,u,p,m,x,g){const f=a(h,u,p,m,x,g);p.transmission>0?n.push(f):p.transparent===!0?s.push(f):t.push(f)}function o(h,u,p,m,x,g){const f=a(h,u,p,m,x,g);p.transmission>0?n.unshift(f):p.transparent===!0?s.unshift(f):t.unshift(f)}function c(h,u){t.length>1&&t.sort(h||yd),n.length>1&&n.sort(u||fo),s.length>1&&s.sort(u||fo)}function d(){for(let h=e,u=i.length;h<u;h++){const p=i[h];if(p.id===null)break;p.id=null,p.object=null,p.geometry=null,p.material=null,p.group=null}}return{opaque:t,transmissive:n,transparent:s,init:r,push:l,unshift:o,finish:d,sort:c}}function Sd(){let i=new WeakMap;function e(n,s){const r=i.get(n);let a;return r===void 0?(a=new uo,i.set(n,[a])):s>=r.length?(a=new uo,r.push(a)):a=r[s],a}function t(){i=new WeakMap}return{get:e,dispose:t}}function bd(){const i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"DirectionalLight":t={direction:new z,color:new Oe};break;case"SpotLight":t={position:new z,direction:new z,color:new Oe,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new z,color:new Oe,distance:0,decay:0};break;case"HemisphereLight":t={direction:new z,skyColor:new Oe,groundColor:new Oe};break;case"RectAreaLight":t={color:new Oe,position:new z,halfWidth:new z,halfHeight:new z};break}return i[e.id]=t,t}}}function Ed(){const i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Xe};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Xe};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Xe,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[e.id]=t,t}}}let Td=0;function wd(i,e){return(e.castShadow?2:0)-(i.castShadow?2:0)+(e.map?1:0)-(i.map?1:0)}function Ad(i){const e=new bd,t=Ed(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)n.probe.push(new z);const s=new z,r=new at,a=new at;function l(c){let d=0,h=0,u=0;for(let M=0;M<9;M++)n.probe[M].set(0,0,0);let p=0,m=0,x=0,g=0,f=0,v=0,S=0,y=0,A=0,b=0,T=0;c.sort(wd);for(let M=0,_=c.length;M<_;M++){const L=c[M],U=L.color,N=L.intensity,W=L.distance,B=L.shadow&&L.shadow.map?L.shadow.map.texture:null;if(L.isAmbientLight)d+=U.r*N,h+=U.g*N,u+=U.b*N;else if(L.isLightProbe){for(let H=0;H<9;H++)n.probe[H].addScaledVector(L.sh.coefficients[H],N);T++}else if(L.isDirectionalLight){const H=e.get(L);if(H.color.copy(L.color).multiplyScalar(L.intensity),L.castShadow){const se=L.shadow,X=t.get(L);X.shadowIntensity=se.intensity,X.shadowBias=se.bias,X.shadowNormalBias=se.normalBias,X.shadowRadius=se.radius,X.shadowMapSize=se.mapSize,n.directionalShadow[p]=X,n.directionalShadowMap[p]=B,n.directionalShadowMatrix[p]=L.shadow.matrix,v++}n.directional[p]=H,p++}else if(L.isSpotLight){const H=e.get(L);H.position.setFromMatrixPosition(L.matrixWorld),H.color.copy(U).multiplyScalar(N),H.distance=W,H.coneCos=Math.cos(L.angle),H.penumbraCos=Math.cos(L.angle*(1-L.penumbra)),H.decay=L.decay,n.spot[x]=H;const se=L.shadow;if(L.map&&(n.spotLightMap[A]=L.map,A++,se.updateMatrices(L),L.castShadow&&b++),n.spotLightMatrix[x]=se.matrix,L.castShadow){const X=t.get(L);X.shadowIntensity=se.intensity,X.shadowBias=se.bias,X.shadowNormalBias=se.normalBias,X.shadowRadius=se.radius,X.shadowMapSize=se.mapSize,n.spotShadow[x]=X,n.spotShadowMap[x]=B,y++}x++}else if(L.isRectAreaLight){const H=e.get(L);H.color.copy(U).multiplyScalar(N),H.halfWidth.set(L.width*.5,0,0),H.halfHeight.set(0,L.height*.5,0),n.rectArea[g]=H,g++}else if(L.isPointLight){const H=e.get(L);if(H.color.copy(L.color).multiplyScalar(L.intensity),H.distance=L.distance,H.decay=L.decay,L.castShadow){const se=L.shadow,X=t.get(L);X.shadowIntensity=se.intensity,X.shadowBias=se.bias,X.shadowNormalBias=se.normalBias,X.shadowRadius=se.radius,X.shadowMapSize=se.mapSize,X.shadowCameraNear=se.camera.near,X.shadowCameraFar=se.camera.far,n.pointShadow[m]=X,n.pointShadowMap[m]=B,n.pointShadowMatrix[m]=L.shadow.matrix,S++}n.point[m]=H,m++}else if(L.isHemisphereLight){const H=e.get(L);H.skyColor.copy(L.color).multiplyScalar(N),H.groundColor.copy(L.groundColor).multiplyScalar(N),n.hemi[f]=H,f++}}g>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=fe.LTC_FLOAT_1,n.rectAreaLTC2=fe.LTC_FLOAT_2):(n.rectAreaLTC1=fe.LTC_HALF_1,n.rectAreaLTC2=fe.LTC_HALF_2)),n.ambient[0]=d,n.ambient[1]=h,n.ambient[2]=u;const D=n.hash;(D.directionalLength!==p||D.pointLength!==m||D.spotLength!==x||D.rectAreaLength!==g||D.hemiLength!==f||D.numDirectionalShadows!==v||D.numPointShadows!==S||D.numSpotShadows!==y||D.numSpotMaps!==A||D.numLightProbes!==T)&&(n.directional.length=p,n.spot.length=x,n.rectArea.length=g,n.point.length=m,n.hemi.length=f,n.directionalShadow.length=v,n.directionalShadowMap.length=v,n.pointShadow.length=S,n.pointShadowMap.length=S,n.spotShadow.length=y,n.spotShadowMap.length=y,n.directionalShadowMatrix.length=v,n.pointShadowMatrix.length=S,n.spotLightMatrix.length=y+A-b,n.spotLightMap.length=A,n.numSpotLightShadowsWithMaps=b,n.numLightProbes=T,D.directionalLength=p,D.pointLength=m,D.spotLength=x,D.rectAreaLength=g,D.hemiLength=f,D.numDirectionalShadows=v,D.numPointShadows=S,D.numSpotShadows=y,D.numSpotMaps=A,D.numLightProbes=T,n.version=Td++)}function o(c,d){let h=0,u=0,p=0,m=0,x=0;const g=d.matrixWorldInverse;for(let f=0,v=c.length;f<v;f++){const S=c[f];if(S.isDirectionalLight){const y=n.directional[h];y.direction.setFromMatrixPosition(S.matrixWorld),s.setFromMatrixPosition(S.target.matrixWorld),y.direction.sub(s),y.direction.transformDirection(g),h++}else if(S.isSpotLight){const y=n.spot[p];y.position.setFromMatrixPosition(S.matrixWorld),y.position.applyMatrix4(g),y.direction.setFromMatrixPosition(S.matrixWorld),s.setFromMatrixPosition(S.target.matrixWorld),y.direction.sub(s),y.direction.transformDirection(g),p++}else if(S.isRectAreaLight){const y=n.rectArea[m];y.position.setFromMatrixPosition(S.matrixWorld),y.position.applyMatrix4(g),a.identity(),r.copy(S.matrixWorld),r.premultiply(g),a.extractRotation(r),y.halfWidth.set(S.width*.5,0,0),y.halfHeight.set(0,S.height*.5,0),y.halfWidth.applyMatrix4(a),y.halfHeight.applyMatrix4(a),m++}else if(S.isPointLight){const y=n.point[u];y.position.setFromMatrixPosition(S.matrixWorld),y.position.applyMatrix4(g),u++}else if(S.isHemisphereLight){const y=n.hemi[x];y.direction.setFromMatrixPosition(S.matrixWorld),y.direction.transformDirection(g),x++}}}return{setup:l,setupView:o,state:n}}function po(i){const e=new Ad(i),t=[],n=[];function s(d){c.camera=d,t.length=0,n.length=0}function r(d){t.push(d)}function a(d){n.push(d)}function l(){e.setup(t)}function o(d){e.setupView(t,d)}const c={lightsArray:t,shadowsArray:n,camera:null,lights:e,transmissionRenderTarget:{}};return{init:s,state:c,setupLights:l,setupLightsView:o,pushLight:r,pushShadow:a}}function Rd(i){let e=new WeakMap;function t(s,r=0){const a=e.get(s);let l;return a===void 0?(l=new po(i),e.set(s,[l])):r>=a.length?(l=new po(i),a.push(l)):l=a[r],l}function n(){e=new WeakMap}return{get:t,dispose:n}}const Cd=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Pd=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;function Dd(i,e,t){let n=new vr;const s=new Xe,r=new Xe,a=new rt,l=new Dl({depthPacking:3201}),o=new Ll,c={},d=t.maxTextureSize,h={0:1,1:0,2:2},u=new Rn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Xe},radius:{value:4}},vertexShader:Cd,fragmentShader:Pd}),p=u.clone();p.defines.HORIZONTAL_PASS=1;const m=new on;m.setAttribute("position",new an(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const x=new Ve(m,u),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=1;let f=this.type;this.render=function(b,T,D){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||b.length===0)return;const M=i.getRenderTarget(),_=i.getActiveCubeFace(),L=i.getActiveMipmapLevel(),U=i.state;U.setBlending(0),U.buffers.color.setClear(1,1,1,1),U.buffers.depth.setTest(!0),U.setScissorTest(!1);const N=f!==3&&this.type===3,W=f===3&&this.type!==3;for(let B=0,H=b.length;B<H;B++){const se=b[B],X=se.shadow;if(X===void 0){console.warn("THREE.WebGLShadowMap:",se,"has no shadow.");continue}if(X.autoUpdate===!1&&X.needsUpdate===!1)continue;s.copy(X.mapSize);const k=X.getFrameExtents();if(s.multiply(k),r.copy(X.mapSize),(s.x>d||s.y>d)&&(s.x>d&&(r.x=Math.floor(d/k.x),s.x=r.x*k.x,X.mapSize.x=r.x),s.y>d&&(r.y=Math.floor(d/k.y),s.y=r.y*k.y,X.mapSize.y=r.y)),X.map===null||N===!0||W===!0){const P=this.type!==3?{minFilter:1003,magFilter:1003}:{};X.map!==null&&X.map.dispose(),X.map=new Un(s.x,s.y,P),X.map.texture.name=se.name+".shadowMap",X.camera.updateProjectionMatrix()}i.setRenderTarget(X.map),i.clear();const ee=X.getViewportCount();for(let P=0;P<ee;P++){const Q=X.getViewport(P);a.set(r.x*Q.x,r.y*Q.y,r.x*Q.z,r.y*Q.w),U.viewport(a),X.updateMatrices(se,P),n=X.getFrustum(),y(T,D,X.camera,se,this.type)}X.isPointLightShadow!==!0&&this.type===3&&v(X,D),X.needsUpdate=!1}f=this.type,g.needsUpdate=!1,i.setRenderTarget(M,_,L)};function v(b,T){const D=e.update(x);u.defines.VSM_SAMPLES!==b.blurSamples&&(u.defines.VSM_SAMPLES=b.blurSamples,p.defines.VSM_SAMPLES=b.blurSamples,u.needsUpdate=!0,p.needsUpdate=!0),b.mapPass===null&&(b.mapPass=new Un(s.x,s.y)),u.uniforms.shadow_pass.value=b.map.texture,u.uniforms.resolution.value=b.mapSize,u.uniforms.radius.value=b.radius,i.setRenderTarget(b.mapPass),i.clear(),i.renderBufferDirect(T,null,D,u,x,null),p.uniforms.shadow_pass.value=b.mapPass.texture,p.uniforms.resolution.value=b.mapSize,p.uniforms.radius.value=b.radius,i.setRenderTarget(b.map),i.clear(),i.renderBufferDirect(T,null,D,p,x,null)}function S(b,T,D,M){let _=null;const L=D.isPointLight===!0?b.customDistanceMaterial:b.customDepthMaterial;if(L!==void 0)_=L;else if(_=D.isPointLight===!0?o:l,i.localClippingEnabled&&T.clipShadows===!0&&Array.isArray(T.clippingPlanes)&&T.clippingPlanes.length!==0||T.displacementMap&&T.displacementScale!==0||T.alphaMap&&T.alphaTest>0||T.map&&T.alphaTest>0){const U=_.uuid,N=T.uuid;let W=c[U];W===void 0&&(W={},c[U]=W);let B=W[N];B===void 0&&(B=_.clone(),W[N]=B,T.addEventListener("dispose",A)),_=B}if(_.visible=T.visible,_.wireframe=T.wireframe,M===3?_.side=T.shadowSide!==null?T.shadowSide:T.side:_.side=T.shadowSide!==null?T.shadowSide:h[T.side],_.alphaMap=T.alphaMap,_.alphaTest=T.alphaTest,_.map=T.map,_.clipShadows=T.clipShadows,_.clippingPlanes=T.clippingPlanes,_.clipIntersection=T.clipIntersection,_.displacementMap=T.displacementMap,_.displacementScale=T.displacementScale,_.displacementBias=T.displacementBias,_.wireframeLinewidth=T.wireframeLinewidth,_.linewidth=T.linewidth,D.isPointLight===!0&&_.isMeshDistanceMaterial===!0){const U=i.properties.get(_);U.light=D}return _}function y(b,T,D,M,_){if(b.visible===!1)return;if(b.layers.test(T.layers)&&(b.isMesh||b.isLine||b.isPoints)&&(b.castShadow||b.receiveShadow&&_===3)&&(!b.frustumCulled||n.intersectsObject(b))){b.modelViewMatrix.multiplyMatrices(D.matrixWorldInverse,b.matrixWorld);const N=e.update(b),W=b.material;if(Array.isArray(W)){const B=N.groups;for(let H=0,se=B.length;H<se;H++){const X=B[H],k=W[X.materialIndex];if(k&&k.visible){const ee=S(b,k,M,_);b.onBeforeShadow(i,b,T,D,N,ee,X),i.renderBufferDirect(D,null,N,ee,b,X),b.onAfterShadow(i,b,T,D,N,ee,X)}}}else if(W.visible){const B=S(b,W,M,_);b.onBeforeShadow(i,b,T,D,N,B,null),i.renderBufferDirect(D,null,N,B,b,null),b.onAfterShadow(i,b,T,D,N,B,null)}}const U=b.children;for(let N=0,W=U.length;N<W;N++)y(U[N],T,D,M,_)}function A(b){b.target.removeEventListener("dispose",A);for(const D in c){const M=c[D],_=b.target.uuid;_ in M&&(M[_].dispose(),delete M[_])}}}const Ld={0:1,2:6,4:7,3:5,1:0,6:2,7:4,5:3};function Id(i,e){function t(){let F=!1;const de=new rt;let $=null;const ne=new rt(0,0,0,0);return{setMask:function(_e){$!==_e&&!F&&(i.colorMask(_e,_e,_e,_e),$=_e)},setLocked:function(_e){F=_e},setClear:function(_e,ge,Be,ut,It){It===!0&&(_e*=ut,ge*=ut,Be*=ut),de.set(_e,ge,Be,ut),ne.equals(de)===!1&&(i.clearColor(_e,ge,Be,ut),ne.copy(de))},reset:function(){F=!1,$=null,ne.set(-1,0,0,0)}}}function n(){let F=!1,de=!1,$=null,ne=null,_e=null;return{setReversed:function(ge){if(de!==ge){const Be=e.get("EXT_clip_control");de?Be.clipControlEXT(Be.LOWER_LEFT_EXT,Be.ZERO_TO_ONE_EXT):Be.clipControlEXT(Be.LOWER_LEFT_EXT,Be.NEGATIVE_ONE_TO_ONE_EXT);const ut=_e;_e=null,this.setClear(ut)}de=ge},getReversed:function(){return de},setTest:function(ge){ge?ce(i.DEPTH_TEST):Te(i.DEPTH_TEST)},setMask:function(ge){$!==ge&&!F&&(i.depthMask(ge),$=ge)},setFunc:function(ge){if(de&&(ge=Ld[ge]),ne!==ge){switch(ge){case 0:i.depthFunc(i.NEVER);break;case 1:i.depthFunc(i.ALWAYS);break;case 2:i.depthFunc(i.LESS);break;case 3:i.depthFunc(i.LEQUAL);break;case 4:i.depthFunc(i.EQUAL);break;case 5:i.depthFunc(i.GEQUAL);break;case 6:i.depthFunc(i.GREATER);break;case 7:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}ne=ge}},setLocked:function(ge){F=ge},setClear:function(ge){_e!==ge&&(de&&(ge=1-ge),i.clearDepth(ge),_e=ge)},reset:function(){F=!1,$=null,ne=null,_e=null,de=!1}}}function s(){let F=!1,de=null,$=null,ne=null,_e=null,ge=null,Be=null,ut=null,It=null;return{setTest:function(it){F||(it?ce(i.STENCIL_TEST):Te(i.STENCIL_TEST))},setMask:function(it){de!==it&&!F&&(i.stencilMask(it),de=it)},setFunc:function(it,pn,Ln){($!==it||ne!==pn||_e!==Ln)&&(i.stencilFunc(it,pn,Ln),$=it,ne=pn,_e=Ln)},setOp:function(it,pn,Ln){(ge!==it||Be!==pn||ut!==Ln)&&(i.stencilOp(it,pn,Ln),ge=it,Be=pn,ut=Ln)},setLocked:function(it){F=it},setClear:function(it){It!==it&&(i.clearStencil(it),It=it)},reset:function(){F=!1,de=null,$=null,ne=null,_e=null,ge=null,Be=null,ut=null,It=null}}}const r=new t,a=new n,l=new s,o=new WeakMap,c=new WeakMap;let d={},h={},u=new WeakMap,p=[],m=null,x=!1,g=null,f=null,v=null,S=null,y=null,A=null,b=null,T=new Oe(0,0,0),D=0,M=!1,_=null,L=null,U=null,N=null,W=null;const B=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let H=!1,se=0;const X=i.getParameter(i.VERSION);X.indexOf("WebGL")!==-1?(se=parseFloat(/^WebGL (\d)/.exec(X)[1]),H=se>=1):X.indexOf("OpenGL ES")!==-1&&(se=parseFloat(/^OpenGL ES (\d)/.exec(X)[1]),H=se>=2);let k=null,ee={};const P=i.getParameter(i.SCISSOR_BOX),Q=i.getParameter(i.VIEWPORT),ve=new rt().fromArray(P),K=new rt().fromArray(Q);function J(F,de,$,ne){const _e=new Uint8Array(4),ge=i.createTexture();i.bindTexture(F,ge),i.texParameteri(F,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(F,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let Be=0;Be<$;Be++)F===i.TEXTURE_3D||F===i.TEXTURE_2D_ARRAY?i.texImage3D(de,0,i.RGBA,1,1,ne,0,i.RGBA,i.UNSIGNED_BYTE,_e):i.texImage2D(de+Be,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,_e);return ge}const me={};me[i.TEXTURE_2D]=J(i.TEXTURE_2D,i.TEXTURE_2D,1),me[i.TEXTURE_CUBE_MAP]=J(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),me[i.TEXTURE_2D_ARRAY]=J(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),me[i.TEXTURE_3D]=J(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),l.setClear(0),ce(i.DEPTH_TEST),a.setFunc(3),je(!1),Ke(1),ce(i.CULL_FACE),I(0);function ce(F){d[F]!==!0&&(i.enable(F),d[F]=!0)}function Te(F){d[F]!==!1&&(i.disable(F),d[F]=!1)}function Ye(F,de){return h[F]!==de?(i.bindFramebuffer(F,de),h[F]=de,F===i.DRAW_FRAMEBUFFER&&(h[i.FRAMEBUFFER]=de),F===i.FRAMEBUFFER&&(h[i.DRAW_FRAMEBUFFER]=de),!0):!1}function C(F,de){let $=p,ne=!1;if(F){$=u.get(de),$===void 0&&($=[],u.set(de,$));const _e=F.textures;if($.length!==_e.length||$[0]!==i.COLOR_ATTACHMENT0){for(let ge=0,Be=_e.length;ge<Be;ge++)$[ge]=i.COLOR_ATTACHMENT0+ge;$.length=_e.length,ne=!0}}else $[0]!==i.BACK&&($[0]=i.BACK,ne=!0);ne&&i.drawBuffers($)}function he(F){return m!==F?(i.useProgram(F),m=F,!0):!1}const Le={100:i.FUNC_ADD,101:i.FUNC_SUBTRACT,102:i.FUNC_REVERSE_SUBTRACT};Le[103]=i.MIN,Le[104]=i.MAX;const Ge={200:i.ZERO,201:i.ONE,202:i.SRC_COLOR,204:i.SRC_ALPHA,210:i.SRC_ALPHA_SATURATE,208:i.DST_COLOR,206:i.DST_ALPHA,203:i.ONE_MINUS_SRC_COLOR,205:i.ONE_MINUS_SRC_ALPHA,209:i.ONE_MINUS_DST_COLOR,207:i.ONE_MINUS_DST_ALPHA,211:i.CONSTANT_COLOR,212:i.ONE_MINUS_CONSTANT_COLOR,213:i.CONSTANT_ALPHA,214:i.ONE_MINUS_CONSTANT_ALPHA};function I(F,de,$,ne,_e,ge,Be,ut,It,it){if(F===0){x===!0&&(Te(i.BLEND),x=!1);return}if(x===!1&&(ce(i.BLEND),x=!0),F!==5){if(F!==g||it!==M){if((f!==100||y!==100)&&(i.blendEquation(i.FUNC_ADD),f=100,y=100),it)switch(F){case 1:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case 2:i.blendFunc(i.ONE,i.ONE);break;case 3:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case 4:i.blendFuncSeparate(i.ZERO,i.SRC_COLOR,i.ZERO,i.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",F);break}else switch(F){case 1:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case 2:i.blendFunc(i.SRC_ALPHA,i.ONE);break;case 3:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case 4:i.blendFunc(i.ZERO,i.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",F);break}v=null,S=null,A=null,b=null,T.set(0,0,0),D=0,g=F,M=it}return}_e=_e||de,ge=ge||$,Be=Be||ne,(de!==f||_e!==y)&&(i.blendEquationSeparate(Le[de],Le[_e]),f=de,y=_e),($!==v||ne!==S||ge!==A||Be!==b)&&(i.blendFuncSeparate(Ge[$],Ge[ne],Ge[ge],Ge[Be]),v=$,S=ne,A=ge,b=Be),(ut.equals(T)===!1||It!==D)&&(i.blendColor(ut.r,ut.g,ut.b,It),T.copy(ut),D=It),g=F,M=!1}function Jt(F,de){F.side===2?Te(i.CULL_FACE):ce(i.CULL_FACE);let $=F.side===1;de&&($=!$),je($),F.blending===1&&F.transparent===!1?I(0):I(F.blending,F.blendEquation,F.blendSrc,F.blendDst,F.blendEquationAlpha,F.blendSrcAlpha,F.blendDstAlpha,F.blendColor,F.blendAlpha,F.premultipliedAlpha),a.setFunc(F.depthFunc),a.setTest(F.depthTest),a.setMask(F.depthWrite),r.setMask(F.colorWrite);const ne=F.stencilWrite;l.setTest(ne),ne&&(l.setMask(F.stencilWriteMask),l.setFunc(F.stencilFunc,F.stencilRef,F.stencilFuncMask),l.setOp(F.stencilFail,F.stencilZFail,F.stencilZPass)),ft(F.polygonOffset,F.polygonOffsetFactor,F.polygonOffsetUnits),F.alphaToCoverage===!0?ce(i.SAMPLE_ALPHA_TO_COVERAGE):Te(i.SAMPLE_ALPHA_TO_COVERAGE)}function je(F){_!==F&&(F?i.frontFace(i.CW):i.frontFace(i.CCW),_=F)}function Ke(F){F!==0?(ce(i.CULL_FACE),F!==L&&(F===1?i.cullFace(i.BACK):F===2?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):Te(i.CULL_FACE),L=F}function Ae(F){F!==U&&(H&&i.lineWidth(F),U=F)}function ft(F,de,$){F?(ce(i.POLYGON_OFFSET_FILL),(N!==de||W!==$)&&(i.polygonOffset(de,$),N=de,W=$)):Te(i.POLYGON_OFFSET_FILL)}function we(F){F?ce(i.SCISSOR_TEST):Te(i.SCISSOR_TEST)}function R(F){F===void 0&&(F=i.TEXTURE0+B-1),k!==F&&(i.activeTexture(F),k=F)}function E(F,de,$){$===void 0&&(k===null?$=i.TEXTURE0+B-1:$=k);let ne=ee[$];ne===void 0&&(ne={type:void 0,texture:void 0},ee[$]=ne),(ne.type!==F||ne.texture!==de)&&(k!==$&&(i.activeTexture($),k=$),i.bindTexture(F,de||me[F]),ne.type=F,ne.texture=de)}function V(){const F=ee[k];F!==void 0&&F.type!==void 0&&(i.bindTexture(F.type,null),F.type=void 0,F.texture=void 0)}function te(){try{i.compressedTexImage2D(...arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function ie(){try{i.compressedTexImage3D(...arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function Z(){try{i.texSubImage2D(...arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function Ee(){try{i.texSubImage3D(...arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function pe(){try{i.compressedTexSubImage2D(...arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function Me(){try{i.compressedTexSubImage3D(...arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function Je(){try{i.texStorage2D(...arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function oe(){try{i.texStorage3D(...arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function ye(){try{i.texImage2D(...arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function De(){try{i.texImage3D(...arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function Ie(F){ve.equals(F)===!1&&(i.scissor(F.x,F.y,F.z,F.w),ve.copy(F))}function Se(F){K.equals(F)===!1&&(i.viewport(F.x,F.y,F.z,F.w),K.copy(F))}function $e(F,de){let $=c.get(de);$===void 0&&($=new WeakMap,c.set(de,$));let ne=$.get(F);ne===void 0&&(ne=i.getUniformBlockIndex(de,F.name),$.set(F,ne))}function He(F,de){const ne=c.get(de).get(F);o.get(de)!==ne&&(i.uniformBlockBinding(de,ne,F.__bindingPointIndex),o.set(de,ne))}function ct(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),a.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),d={},k=null,ee={},h={},u=new WeakMap,p=[],m=null,x=!1,g=null,f=null,v=null,S=null,y=null,A=null,b=null,T=new Oe(0,0,0),D=0,M=!1,_=null,L=null,U=null,N=null,W=null,ve.set(0,0,i.canvas.width,i.canvas.height),K.set(0,0,i.canvas.width,i.canvas.height),r.reset(),a.reset(),l.reset()}return{buffers:{color:r,depth:a,stencil:l},enable:ce,disable:Te,bindFramebuffer:Ye,drawBuffers:C,useProgram:he,setBlending:I,setMaterial:Jt,setFlipSided:je,setCullFace:Ke,setLineWidth:Ae,setPolygonOffset:ft,setScissorTest:we,activeTexture:R,bindTexture:E,unbindTexture:V,compressedTexImage2D:te,compressedTexImage3D:ie,texImage2D:ye,texImage3D:De,updateUBOMapping:$e,uniformBlockBinding:He,texStorage2D:Je,texStorage3D:oe,texSubImage2D:Z,texSubImage3D:Ee,compressedTexSubImage2D:pe,compressedTexSubImage3D:Me,scissor:Ie,viewport:Se,reset:ct}}function Ud(i,e,t,n,s,r,a){const l=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,o=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new Xe,d=new WeakMap;let h;const u=new WeakMap;let p=!1;try{p=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function m(R,E){return p?new OffscreenCanvas(R,E):rs("canvas")}function x(R,E,V){let te=1;const ie=we(R);if((ie.width>V||ie.height>V)&&(te=V/Math.max(ie.width,ie.height)),te<1)if(typeof HTMLImageElement<"u"&&R instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&R instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&R instanceof ImageBitmap||typeof VideoFrame<"u"&&R instanceof VideoFrame){const Z=Math.floor(te*ie.width),Ee=Math.floor(te*ie.height);h===void 0&&(h=m(Z,Ee));const pe=E?m(Z,Ee):h;return pe.width=Z,pe.height=Ee,pe.getContext("2d").drawImage(R,0,0,Z,Ee),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+ie.width+"x"+ie.height+") to ("+Z+"x"+Ee+")."),pe}else return"data"in R&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+ie.width+"x"+ie.height+")."),R;return R}function g(R){return R.generateMipmaps}function f(R){i.generateMipmap(R)}function v(R){return R.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:R.isWebGL3DRenderTarget?i.TEXTURE_3D:R.isWebGLArrayRenderTarget||R.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function S(R,E,V,te,ie=!1){if(R!==null){if(i[R]!==void 0)return i[R];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+R+"'")}let Z=E;if(E===i.RED&&(V===i.FLOAT&&(Z=i.R32F),V===i.HALF_FLOAT&&(Z=i.R16F),V===i.UNSIGNED_BYTE&&(Z=i.R8)),E===i.RED_INTEGER&&(V===i.UNSIGNED_BYTE&&(Z=i.R8UI),V===i.UNSIGNED_SHORT&&(Z=i.R16UI),V===i.UNSIGNED_INT&&(Z=i.R32UI),V===i.BYTE&&(Z=i.R8I),V===i.SHORT&&(Z=i.R16I),V===i.INT&&(Z=i.R32I)),E===i.RG&&(V===i.FLOAT&&(Z=i.RG32F),V===i.HALF_FLOAT&&(Z=i.RG16F),V===i.UNSIGNED_BYTE&&(Z=i.RG8)),E===i.RG_INTEGER&&(V===i.UNSIGNED_BYTE&&(Z=i.RG8UI),V===i.UNSIGNED_SHORT&&(Z=i.RG16UI),V===i.UNSIGNED_INT&&(Z=i.RG32UI),V===i.BYTE&&(Z=i.RG8I),V===i.SHORT&&(Z=i.RG16I),V===i.INT&&(Z=i.RG32I)),E===i.RGB_INTEGER&&(V===i.UNSIGNED_BYTE&&(Z=i.RGB8UI),V===i.UNSIGNED_SHORT&&(Z=i.RGB16UI),V===i.UNSIGNED_INT&&(Z=i.RGB32UI),V===i.BYTE&&(Z=i.RGB8I),V===i.SHORT&&(Z=i.RGB16I),V===i.INT&&(Z=i.RGB32I)),E===i.RGBA_INTEGER&&(V===i.UNSIGNED_BYTE&&(Z=i.RGBA8UI),V===i.UNSIGNED_SHORT&&(Z=i.RGBA16UI),V===i.UNSIGNED_INT&&(Z=i.RGBA32UI),V===i.BYTE&&(Z=i.RGBA8I),V===i.SHORT&&(Z=i.RGBA16I),V===i.INT&&(Z=i.RGBA32I)),E===i.RGB&&V===i.UNSIGNED_INT_5_9_9_9_REV&&(Z=i.RGB9_E5),E===i.RGBA){const Ee=ie?ss:Qe.getTransfer(te);V===i.FLOAT&&(Z=i.RGBA32F),V===i.HALF_FLOAT&&(Z=i.RGBA16F),V===i.UNSIGNED_BYTE&&(Z=Ee===st?i.SRGB8_ALPHA8:i.RGBA8),V===i.UNSIGNED_SHORT_4_4_4_4&&(Z=i.RGBA4),V===i.UNSIGNED_SHORT_5_5_5_1&&(Z=i.RGB5_A1)}return(Z===i.R16F||Z===i.R32F||Z===i.RG16F||Z===i.RG32F||Z===i.RGBA16F||Z===i.RGBA32F)&&e.get("EXT_color_buffer_float"),Z}function y(R,E){let V;return R?E===null||E===1014||E===1020?V=i.DEPTH24_STENCIL8:E===1015?V=i.DEPTH32F_STENCIL8:E===1012&&(V=i.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):E===null||E===1014||E===1020?V=i.DEPTH_COMPONENT24:E===1015?V=i.DEPTH_COMPONENT32F:E===1012&&(V=i.DEPTH_COMPONENT16),V}function A(R,E){return g(R)===!0||R.isFramebufferTexture&&R.minFilter!==1003&&R.minFilter!==1006?Math.log2(Math.max(E.width,E.height))+1:R.mipmaps!==void 0&&R.mipmaps.length>0?R.mipmaps.length:R.isCompressedTexture&&Array.isArray(R.image)?E.mipmaps.length:1}function b(R){const E=R.target;E.removeEventListener("dispose",b),D(E),E.isVideoTexture&&d.delete(E)}function T(R){const E=R.target;E.removeEventListener("dispose",T),_(E)}function D(R){const E=n.get(R);if(E.__webglInit===void 0)return;const V=R.source,te=u.get(V);if(te){const ie=te[E.__cacheKey];ie.usedTimes--,ie.usedTimes===0&&M(R),Object.keys(te).length===0&&u.delete(V)}n.remove(R)}function M(R){const E=n.get(R);i.deleteTexture(E.__webglTexture);const V=R.source,te=u.get(V);delete te[E.__cacheKey],a.memory.textures--}function _(R){const E=n.get(R);if(R.depthTexture&&(R.depthTexture.dispose(),n.remove(R.depthTexture)),R.isWebGLCubeRenderTarget)for(let te=0;te<6;te++){if(Array.isArray(E.__webglFramebuffer[te]))for(let ie=0;ie<E.__webglFramebuffer[te].length;ie++)i.deleteFramebuffer(E.__webglFramebuffer[te][ie]);else i.deleteFramebuffer(E.__webglFramebuffer[te]);E.__webglDepthbuffer&&i.deleteRenderbuffer(E.__webglDepthbuffer[te])}else{if(Array.isArray(E.__webglFramebuffer))for(let te=0;te<E.__webglFramebuffer.length;te++)i.deleteFramebuffer(E.__webglFramebuffer[te]);else i.deleteFramebuffer(E.__webglFramebuffer);if(E.__webglDepthbuffer&&i.deleteRenderbuffer(E.__webglDepthbuffer),E.__webglMultisampledFramebuffer&&i.deleteFramebuffer(E.__webglMultisampledFramebuffer),E.__webglColorRenderbuffer)for(let te=0;te<E.__webglColorRenderbuffer.length;te++)E.__webglColorRenderbuffer[te]&&i.deleteRenderbuffer(E.__webglColorRenderbuffer[te]);E.__webglDepthRenderbuffer&&i.deleteRenderbuffer(E.__webglDepthRenderbuffer)}const V=R.textures;for(let te=0,ie=V.length;te<ie;te++){const Z=n.get(V[te]);Z.__webglTexture&&(i.deleteTexture(Z.__webglTexture),a.memory.textures--),n.remove(V[te])}n.remove(R)}let L=0;function U(){L=0}function N(){const R=L;return R>=s.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+R+" texture units while this GPU supports only "+s.maxTextures),L+=1,R}function W(R){const E=[];return E.push(R.wrapS),E.push(R.wrapT),E.push(R.wrapR||0),E.push(R.magFilter),E.push(R.minFilter),E.push(R.anisotropy),E.push(R.internalFormat),E.push(R.format),E.push(R.type),E.push(R.generateMipmaps),E.push(R.premultiplyAlpha),E.push(R.flipY),E.push(R.unpackAlignment),E.push(R.colorSpace),E.join()}function B(R,E){const V=n.get(R);if(R.isVideoTexture&&Ae(R),R.isRenderTargetTexture===!1&&R.version>0&&V.__version!==R.version){const te=R.image;if(te===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(te.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{K(V,R,E);return}}t.bindTexture(i.TEXTURE_2D,V.__webglTexture,i.TEXTURE0+E)}function H(R,E){const V=n.get(R);if(R.version>0&&V.__version!==R.version){K(V,R,E);return}t.bindTexture(i.TEXTURE_2D_ARRAY,V.__webglTexture,i.TEXTURE0+E)}function se(R,E){const V=n.get(R);if(R.version>0&&V.__version!==R.version){K(V,R,E);return}t.bindTexture(i.TEXTURE_3D,V.__webglTexture,i.TEXTURE0+E)}function X(R,E){const V=n.get(R);if(R.version>0&&V.__version!==R.version){J(V,R,E);return}t.bindTexture(i.TEXTURE_CUBE_MAP,V.__webglTexture,i.TEXTURE0+E)}const k={1e3:i.REPEAT,1001:i.CLAMP_TO_EDGE,1002:i.MIRRORED_REPEAT},ee={1003:i.NEAREST,1004:i.NEAREST_MIPMAP_NEAREST,1005:i.NEAREST_MIPMAP_LINEAR,1006:i.LINEAR,1007:i.LINEAR_MIPMAP_NEAREST,1008:i.LINEAR_MIPMAP_LINEAR},P={512:i.NEVER,519:i.ALWAYS,513:i.LESS,515:i.LEQUAL,514:i.EQUAL,518:i.GEQUAL,516:i.GREATER,517:i.NOTEQUAL};function Q(R,E){if(E.type===1015&&e.has("OES_texture_float_linear")===!1&&(E.magFilter===1006||E.magFilter===1007||E.magFilter===1005||E.magFilter===1008||E.minFilter===1006||E.minFilter===1007||E.minFilter===1005||E.minFilter===1008)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(R,i.TEXTURE_WRAP_S,k[E.wrapS]),i.texParameteri(R,i.TEXTURE_WRAP_T,k[E.wrapT]),(R===i.TEXTURE_3D||R===i.TEXTURE_2D_ARRAY)&&i.texParameteri(R,i.TEXTURE_WRAP_R,k[E.wrapR]),i.texParameteri(R,i.TEXTURE_MAG_FILTER,ee[E.magFilter]),i.texParameteri(R,i.TEXTURE_MIN_FILTER,ee[E.minFilter]),E.compareFunction&&(i.texParameteri(R,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(R,i.TEXTURE_COMPARE_FUNC,P[E.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(E.magFilter===1003||E.minFilter!==1005&&E.minFilter!==1008||E.type===1015&&e.has("OES_texture_float_linear")===!1)return;if(E.anisotropy>1||n.get(E).__currentAnisotropy){const V=e.get("EXT_texture_filter_anisotropic");i.texParameterf(R,V.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(E.anisotropy,s.getMaxAnisotropy())),n.get(E).__currentAnisotropy=E.anisotropy}}}function ve(R,E){let V=!1;R.__webglInit===void 0&&(R.__webglInit=!0,E.addEventListener("dispose",b));const te=E.source;let ie=u.get(te);ie===void 0&&(ie={},u.set(te,ie));const Z=W(E);if(Z!==R.__cacheKey){ie[Z]===void 0&&(ie[Z]={texture:i.createTexture(),usedTimes:0},a.memory.textures++,V=!0),ie[Z].usedTimes++;const Ee=ie[R.__cacheKey];Ee!==void 0&&(ie[R.__cacheKey].usedTimes--,Ee.usedTimes===0&&M(E)),R.__cacheKey=Z,R.__webglTexture=ie[Z].texture}return V}function K(R,E,V){let te=i.TEXTURE_2D;(E.isDataArrayTexture||E.isCompressedArrayTexture)&&(te=i.TEXTURE_2D_ARRAY),E.isData3DTexture&&(te=i.TEXTURE_3D);const ie=ve(R,E),Z=E.source;t.bindTexture(te,R.__webglTexture,i.TEXTURE0+V);const Ee=n.get(Z);if(Z.version!==Ee.__version||ie===!0){t.activeTexture(i.TEXTURE0+V);const pe=Qe.getPrimaries(Qe.workingColorSpace),Me=E.colorSpace===""?null:Qe.getPrimaries(E.colorSpace),Je=E.colorSpace===""||pe===Me?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,E.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,E.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,E.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Je);let oe=x(E.image,!1,s.maxTextureSize);oe=ft(E,oe);const ye=r.convert(E.format,E.colorSpace),De=r.convert(E.type);let Ie=S(E.internalFormat,ye,De,E.colorSpace,E.isVideoTexture);Q(te,E);let Se;const $e=E.mipmaps,He=E.isVideoTexture!==!0,ct=Ee.__version===void 0||ie===!0,F=Z.dataReady,de=A(E,oe);if(E.isDepthTexture)Ie=y(E.format===1027,E.type),ct&&(He?t.texStorage2D(i.TEXTURE_2D,1,Ie,oe.width,oe.height):t.texImage2D(i.TEXTURE_2D,0,Ie,oe.width,oe.height,0,ye,De,null));else if(E.isDataTexture)if($e.length>0){He&&ct&&t.texStorage2D(i.TEXTURE_2D,de,Ie,$e[0].width,$e[0].height);for(let $=0,ne=$e.length;$<ne;$++)Se=$e[$],He?F&&t.texSubImage2D(i.TEXTURE_2D,$,0,0,Se.width,Se.height,ye,De,Se.data):t.texImage2D(i.TEXTURE_2D,$,Ie,Se.width,Se.height,0,ye,De,Se.data);E.generateMipmaps=!1}else He?(ct&&t.texStorage2D(i.TEXTURE_2D,de,Ie,oe.width,oe.height),F&&t.texSubImage2D(i.TEXTURE_2D,0,0,0,oe.width,oe.height,ye,De,oe.data)):t.texImage2D(i.TEXTURE_2D,0,Ie,oe.width,oe.height,0,ye,De,oe.data);else if(E.isCompressedTexture)if(E.isCompressedArrayTexture){He&&ct&&t.texStorage3D(i.TEXTURE_2D_ARRAY,de,Ie,$e[0].width,$e[0].height,oe.depth);for(let $=0,ne=$e.length;$<ne;$++)if(Se=$e[$],E.format!==1023)if(ye!==null)if(He){if(F)if(E.layerUpdates.size>0){const _e=Oa(Se.width,Se.height,E.format,E.type);for(const ge of E.layerUpdates){const Be=Se.data.subarray(ge*_e/Se.data.BYTES_PER_ELEMENT,(ge+1)*_e/Se.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,$,0,0,ge,Se.width,Se.height,1,ye,Be)}E.clearLayerUpdates()}else t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,$,0,0,0,Se.width,Se.height,oe.depth,ye,Se.data)}else t.compressedTexImage3D(i.TEXTURE_2D_ARRAY,$,Ie,Se.width,Se.height,oe.depth,0,Se.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else He?F&&t.texSubImage3D(i.TEXTURE_2D_ARRAY,$,0,0,0,Se.width,Se.height,oe.depth,ye,De,Se.data):t.texImage3D(i.TEXTURE_2D_ARRAY,$,Ie,Se.width,Se.height,oe.depth,0,ye,De,Se.data)}else{He&&ct&&t.texStorage2D(i.TEXTURE_2D,de,Ie,$e[0].width,$e[0].height);for(let $=0,ne=$e.length;$<ne;$++)Se=$e[$],E.format!==1023?ye!==null?He?F&&t.compressedTexSubImage2D(i.TEXTURE_2D,$,0,0,Se.width,Se.height,ye,Se.data):t.compressedTexImage2D(i.TEXTURE_2D,$,Ie,Se.width,Se.height,0,Se.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):He?F&&t.texSubImage2D(i.TEXTURE_2D,$,0,0,Se.width,Se.height,ye,De,Se.data):t.texImage2D(i.TEXTURE_2D,$,Ie,Se.width,Se.height,0,ye,De,Se.data)}else if(E.isDataArrayTexture)if(He){if(ct&&t.texStorage3D(i.TEXTURE_2D_ARRAY,de,Ie,oe.width,oe.height,oe.depth),F)if(E.layerUpdates.size>0){const $=Oa(oe.width,oe.height,E.format,E.type);for(const ne of E.layerUpdates){const _e=oe.data.subarray(ne*$/oe.data.BYTES_PER_ELEMENT,(ne+1)*$/oe.data.BYTES_PER_ELEMENT);t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,ne,oe.width,oe.height,1,ye,De,_e)}E.clearLayerUpdates()}else t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,oe.width,oe.height,oe.depth,ye,De,oe.data)}else t.texImage3D(i.TEXTURE_2D_ARRAY,0,Ie,oe.width,oe.height,oe.depth,0,ye,De,oe.data);else if(E.isData3DTexture)He?(ct&&t.texStorage3D(i.TEXTURE_3D,de,Ie,oe.width,oe.height,oe.depth),F&&t.texSubImage3D(i.TEXTURE_3D,0,0,0,0,oe.width,oe.height,oe.depth,ye,De,oe.data)):t.texImage3D(i.TEXTURE_3D,0,Ie,oe.width,oe.height,oe.depth,0,ye,De,oe.data);else if(E.isFramebufferTexture){if(ct)if(He)t.texStorage2D(i.TEXTURE_2D,de,Ie,oe.width,oe.height);else{let $=oe.width,ne=oe.height;for(let _e=0;_e<de;_e++)t.texImage2D(i.TEXTURE_2D,_e,Ie,$,ne,0,ye,De,null),$>>=1,ne>>=1}}else if($e.length>0){if(He&&ct){const $=we($e[0]);t.texStorage2D(i.TEXTURE_2D,de,Ie,$.width,$.height)}for(let $=0,ne=$e.length;$<ne;$++)Se=$e[$],He?F&&t.texSubImage2D(i.TEXTURE_2D,$,0,0,ye,De,Se):t.texImage2D(i.TEXTURE_2D,$,Ie,ye,De,Se);E.generateMipmaps=!1}else if(He){if(ct){const $=we(oe);t.texStorage2D(i.TEXTURE_2D,de,Ie,$.width,$.height)}F&&t.texSubImage2D(i.TEXTURE_2D,0,0,0,ye,De,oe)}else t.texImage2D(i.TEXTURE_2D,0,Ie,ye,De,oe);g(E)&&f(te),Ee.__version=Z.version,E.onUpdate&&E.onUpdate(E)}R.__version=E.version}function J(R,E,V){if(E.image.length!==6)return;const te=ve(R,E),ie=E.source;t.bindTexture(i.TEXTURE_CUBE_MAP,R.__webglTexture,i.TEXTURE0+V);const Z=n.get(ie);if(ie.version!==Z.__version||te===!0){t.activeTexture(i.TEXTURE0+V);const Ee=Qe.getPrimaries(Qe.workingColorSpace),pe=E.colorSpace===""?null:Qe.getPrimaries(E.colorSpace),Me=E.colorSpace===""||Ee===pe?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,E.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,E.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,E.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Me);const Je=E.isCompressedTexture||E.image[0].isCompressedTexture,oe=E.image[0]&&E.image[0].isDataTexture,ye=[];for(let ne=0;ne<6;ne++)!Je&&!oe?ye[ne]=x(E.image[ne],!0,s.maxCubemapSize):ye[ne]=oe?E.image[ne].image:E.image[ne],ye[ne]=ft(E,ye[ne]);const De=ye[0],Ie=r.convert(E.format,E.colorSpace),Se=r.convert(E.type),$e=S(E.internalFormat,Ie,Se,E.colorSpace),He=E.isVideoTexture!==!0,ct=Z.__version===void 0||te===!0,F=ie.dataReady;let de=A(E,De);Q(i.TEXTURE_CUBE_MAP,E);let $;if(Je){He&&ct&&t.texStorage2D(i.TEXTURE_CUBE_MAP,de,$e,De.width,De.height);for(let ne=0;ne<6;ne++){$=ye[ne].mipmaps;for(let _e=0;_e<$.length;_e++){const ge=$[_e];E.format!==1023?Ie!==null?He?F&&t.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ne,_e,0,0,ge.width,ge.height,Ie,ge.data):t.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ne,_e,$e,ge.width,ge.height,0,ge.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):He?F&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ne,_e,0,0,ge.width,ge.height,Ie,Se,ge.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ne,_e,$e,ge.width,ge.height,0,Ie,Se,ge.data)}}}else{if($=E.mipmaps,He&&ct){$.length>0&&de++;const ne=we(ye[0]);t.texStorage2D(i.TEXTURE_CUBE_MAP,de,$e,ne.width,ne.height)}for(let ne=0;ne<6;ne++)if(oe){He?F&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ne,0,0,0,ye[ne].width,ye[ne].height,Ie,Se,ye[ne].data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ne,0,$e,ye[ne].width,ye[ne].height,0,Ie,Se,ye[ne].data);for(let _e=0;_e<$.length;_e++){const Be=$[_e].image[ne].image;He?F&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ne,_e+1,0,0,Be.width,Be.height,Ie,Se,Be.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ne,_e+1,$e,Be.width,Be.height,0,Ie,Se,Be.data)}}else{He?F&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ne,0,0,0,Ie,Se,ye[ne]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ne,0,$e,Ie,Se,ye[ne]);for(let _e=0;_e<$.length;_e++){const ge=$[_e];He?F&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ne,_e+1,0,0,Ie,Se,ge.image[ne]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ne,_e+1,$e,Ie,Se,ge.image[ne])}}}g(E)&&f(i.TEXTURE_CUBE_MAP),Z.__version=ie.version,E.onUpdate&&E.onUpdate(E)}R.__version=E.version}function me(R,E,V,te,ie,Z){const Ee=r.convert(V.format,V.colorSpace),pe=r.convert(V.type),Me=S(V.internalFormat,Ee,pe,V.colorSpace),Je=n.get(E),oe=n.get(V);if(oe.__renderTarget=E,!Je.__hasExternalTextures){const ye=Math.max(1,E.width>>Z),De=Math.max(1,E.height>>Z);ie===i.TEXTURE_3D||ie===i.TEXTURE_2D_ARRAY?t.texImage3D(ie,Z,Me,ye,De,E.depth,0,Ee,pe,null):t.texImage2D(ie,Z,Me,ye,De,0,Ee,pe,null)}t.bindFramebuffer(i.FRAMEBUFFER,R),Ke(E)?l.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,te,ie,oe.__webglTexture,0,je(E)):(ie===i.TEXTURE_2D||ie>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&ie<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,te,ie,oe.__webglTexture,Z),t.bindFramebuffer(i.FRAMEBUFFER,null)}function ce(R,E,V){if(i.bindRenderbuffer(i.RENDERBUFFER,R),E.depthBuffer){const te=E.depthTexture,ie=te&&te.isDepthTexture?te.type:null,Z=y(E.stencilBuffer,ie),Ee=E.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,pe=je(E);Ke(E)?l.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,pe,Z,E.width,E.height):V?i.renderbufferStorageMultisample(i.RENDERBUFFER,pe,Z,E.width,E.height):i.renderbufferStorage(i.RENDERBUFFER,Z,E.width,E.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,Ee,i.RENDERBUFFER,R)}else{const te=E.textures;for(let ie=0;ie<te.length;ie++){const Z=te[ie],Ee=r.convert(Z.format,Z.colorSpace),pe=r.convert(Z.type),Me=S(Z.internalFormat,Ee,pe,Z.colorSpace),Je=je(E);V&&Ke(E)===!1?i.renderbufferStorageMultisample(i.RENDERBUFFER,Je,Me,E.width,E.height):Ke(E)?l.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,Je,Me,E.width,E.height):i.renderbufferStorage(i.RENDERBUFFER,Me,E.width,E.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function Te(R,E){if(E&&E.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(t.bindFramebuffer(i.FRAMEBUFFER,R),!(E.depthTexture&&E.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");const te=n.get(E.depthTexture);te.__renderTarget=E,(!te.__webglTexture||E.depthTexture.image.width!==E.width||E.depthTexture.image.height!==E.height)&&(E.depthTexture.image.width=E.width,E.depthTexture.image.height=E.height,E.depthTexture.needsUpdate=!0),B(E.depthTexture,0);const ie=te.__webglTexture,Z=je(E);if(E.depthTexture.format===1026)Ke(E)?l.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,ie,0,Z):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,ie,0);else if(E.depthTexture.format===1027)Ke(E)?l.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,ie,0,Z):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,ie,0);else throw new Error("Unknown depthTexture format")}function Ye(R){const E=n.get(R),V=R.isWebGLCubeRenderTarget===!0;if(E.__boundDepthTexture!==R.depthTexture){const te=R.depthTexture;if(E.__depthDisposeCallback&&E.__depthDisposeCallback(),te){const ie=()=>{delete E.__boundDepthTexture,delete E.__depthDisposeCallback,te.removeEventListener("dispose",ie)};te.addEventListener("dispose",ie),E.__depthDisposeCallback=ie}E.__boundDepthTexture=te}if(R.depthTexture&&!E.__autoAllocateDepthBuffer){if(V)throw new Error("target.depthTexture not supported in Cube render targets");Te(E.__webglFramebuffer,R)}else if(V){E.__webglDepthbuffer=[];for(let te=0;te<6;te++)if(t.bindFramebuffer(i.FRAMEBUFFER,E.__webglFramebuffer[te]),E.__webglDepthbuffer[te]===void 0)E.__webglDepthbuffer[te]=i.createRenderbuffer(),ce(E.__webglDepthbuffer[te],R,!1);else{const ie=R.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,Z=E.__webglDepthbuffer[te];i.bindRenderbuffer(i.RENDERBUFFER,Z),i.framebufferRenderbuffer(i.FRAMEBUFFER,ie,i.RENDERBUFFER,Z)}}else if(t.bindFramebuffer(i.FRAMEBUFFER,E.__webglFramebuffer),E.__webglDepthbuffer===void 0)E.__webglDepthbuffer=i.createRenderbuffer(),ce(E.__webglDepthbuffer,R,!1);else{const te=R.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,ie=E.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,ie),i.framebufferRenderbuffer(i.FRAMEBUFFER,te,i.RENDERBUFFER,ie)}t.bindFramebuffer(i.FRAMEBUFFER,null)}function C(R,E,V){const te=n.get(R);E!==void 0&&me(te.__webglFramebuffer,R,R.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),V!==void 0&&Ye(R)}function he(R){const E=R.texture,V=n.get(R),te=n.get(E);R.addEventListener("dispose",T);const ie=R.textures,Z=R.isWebGLCubeRenderTarget===!0,Ee=ie.length>1;if(Ee||(te.__webglTexture===void 0&&(te.__webglTexture=i.createTexture()),te.__version=E.version,a.memory.textures++),Z){V.__webglFramebuffer=[];for(let pe=0;pe<6;pe++)if(E.mipmaps&&E.mipmaps.length>0){V.__webglFramebuffer[pe]=[];for(let Me=0;Me<E.mipmaps.length;Me++)V.__webglFramebuffer[pe][Me]=i.createFramebuffer()}else V.__webglFramebuffer[pe]=i.createFramebuffer()}else{if(E.mipmaps&&E.mipmaps.length>0){V.__webglFramebuffer=[];for(let pe=0;pe<E.mipmaps.length;pe++)V.__webglFramebuffer[pe]=i.createFramebuffer()}else V.__webglFramebuffer=i.createFramebuffer();if(Ee)for(let pe=0,Me=ie.length;pe<Me;pe++){const Je=n.get(ie[pe]);Je.__webglTexture===void 0&&(Je.__webglTexture=i.createTexture(),a.memory.textures++)}if(R.samples>0&&Ke(R)===!1){V.__webglMultisampledFramebuffer=i.createFramebuffer(),V.__webglColorRenderbuffer=[],t.bindFramebuffer(i.FRAMEBUFFER,V.__webglMultisampledFramebuffer);for(let pe=0;pe<ie.length;pe++){const Me=ie[pe];V.__webglColorRenderbuffer[pe]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,V.__webglColorRenderbuffer[pe]);const Je=r.convert(Me.format,Me.colorSpace),oe=r.convert(Me.type),ye=S(Me.internalFormat,Je,oe,Me.colorSpace,R.isXRRenderTarget===!0),De=je(R);i.renderbufferStorageMultisample(i.RENDERBUFFER,De,ye,R.width,R.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+pe,i.RENDERBUFFER,V.__webglColorRenderbuffer[pe])}i.bindRenderbuffer(i.RENDERBUFFER,null),R.depthBuffer&&(V.__webglDepthRenderbuffer=i.createRenderbuffer(),ce(V.__webglDepthRenderbuffer,R,!0)),t.bindFramebuffer(i.FRAMEBUFFER,null)}}if(Z){t.bindTexture(i.TEXTURE_CUBE_MAP,te.__webglTexture),Q(i.TEXTURE_CUBE_MAP,E);for(let pe=0;pe<6;pe++)if(E.mipmaps&&E.mipmaps.length>0)for(let Me=0;Me<E.mipmaps.length;Me++)me(V.__webglFramebuffer[pe][Me],R,E,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+pe,Me);else me(V.__webglFramebuffer[pe],R,E,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+pe,0);g(E)&&f(i.TEXTURE_CUBE_MAP),t.unbindTexture()}else if(Ee){for(let pe=0,Me=ie.length;pe<Me;pe++){const Je=ie[pe],oe=n.get(Je);t.bindTexture(i.TEXTURE_2D,oe.__webglTexture),Q(i.TEXTURE_2D,Je),me(V.__webglFramebuffer,R,Je,i.COLOR_ATTACHMENT0+pe,i.TEXTURE_2D,0),g(Je)&&f(i.TEXTURE_2D)}t.unbindTexture()}else{let pe=i.TEXTURE_2D;if((R.isWebGL3DRenderTarget||R.isWebGLArrayRenderTarget)&&(pe=R.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(pe,te.__webglTexture),Q(pe,E),E.mipmaps&&E.mipmaps.length>0)for(let Me=0;Me<E.mipmaps.length;Me++)me(V.__webglFramebuffer[Me],R,E,i.COLOR_ATTACHMENT0,pe,Me);else me(V.__webglFramebuffer,R,E,i.COLOR_ATTACHMENT0,pe,0);g(E)&&f(pe),t.unbindTexture()}R.depthBuffer&&Ye(R)}function Le(R){const E=R.textures;for(let V=0,te=E.length;V<te;V++){const ie=E[V];if(g(ie)){const Z=v(R),Ee=n.get(ie).__webglTexture;t.bindTexture(Z,Ee),f(Z),t.unbindTexture()}}}const Ge=[],I=[];function Jt(R){if(R.samples>0){if(Ke(R)===!1){const E=R.textures,V=R.width,te=R.height;let ie=i.COLOR_BUFFER_BIT;const Z=R.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,Ee=n.get(R),pe=E.length>1;if(pe)for(let Me=0;Me<E.length;Me++)t.bindFramebuffer(i.FRAMEBUFFER,Ee.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Me,i.RENDERBUFFER,null),t.bindFramebuffer(i.FRAMEBUFFER,Ee.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+Me,i.TEXTURE_2D,null,0);t.bindFramebuffer(i.READ_FRAMEBUFFER,Ee.__webglMultisampledFramebuffer),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,Ee.__webglFramebuffer);for(let Me=0;Me<E.length;Me++){if(R.resolveDepthBuffer&&(R.depthBuffer&&(ie|=i.DEPTH_BUFFER_BIT),R.stencilBuffer&&R.resolveStencilBuffer&&(ie|=i.STENCIL_BUFFER_BIT)),pe){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,Ee.__webglColorRenderbuffer[Me]);const Je=n.get(E[Me]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,Je,0)}i.blitFramebuffer(0,0,V,te,0,0,V,te,ie,i.NEAREST),o===!0&&(Ge.length=0,I.length=0,Ge.push(i.COLOR_ATTACHMENT0+Me),R.depthBuffer&&R.resolveDepthBuffer===!1&&(Ge.push(Z),I.push(Z),i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,I)),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,Ge))}if(t.bindFramebuffer(i.READ_FRAMEBUFFER,null),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),pe)for(let Me=0;Me<E.length;Me++){t.bindFramebuffer(i.FRAMEBUFFER,Ee.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Me,i.RENDERBUFFER,Ee.__webglColorRenderbuffer[Me]);const Je=n.get(E[Me]).__webglTexture;t.bindFramebuffer(i.FRAMEBUFFER,Ee.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+Me,i.TEXTURE_2D,Je,0)}t.bindFramebuffer(i.DRAW_FRAMEBUFFER,Ee.__webglMultisampledFramebuffer)}else if(R.depthBuffer&&R.resolveDepthBuffer===!1&&o){const E=R.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[E])}}}function je(R){return Math.min(s.maxSamples,R.samples)}function Ke(R){const E=n.get(R);return R.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&E.__useRenderToTexture!==!1}function Ae(R){const E=a.render.frame;d.get(R)!==E&&(d.set(R,E),R.update())}function ft(R,E){const V=R.colorSpace,te=R.format,ie=R.type;return R.isCompressedTexture===!0||R.isVideoTexture===!0||V!==ci&&V!==""&&(Qe.getTransfer(V)===st?(te!==1023||ie!==1009)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",V)),E}function we(R){return typeof HTMLImageElement<"u"&&R instanceof HTMLImageElement?(c.width=R.naturalWidth||R.width,c.height=R.naturalHeight||R.height):typeof VideoFrame<"u"&&R instanceof VideoFrame?(c.width=R.displayWidth,c.height=R.displayHeight):(c.width=R.width,c.height=R.height),c}this.allocateTextureUnit=N,this.resetTextureUnits=U,this.setTexture2D=B,this.setTexture2DArray=H,this.setTexture3D=se,this.setTextureCube=X,this.rebindTextures=C,this.setupRenderTarget=he,this.updateRenderTargetMipmap=Le,this.updateMultisampleRenderTarget=Jt,this.setupDepthRenderbuffer=Ye,this.setupFrameBufferTexture=me,this.useMultisampledRTT=Ke}function Fd(i,e){function t(n,s=""){let r;const a=Qe.getTransfer(s);if(n===1009)return i.UNSIGNED_BYTE;if(n===1017)return i.UNSIGNED_SHORT_4_4_4_4;if(n===1018)return i.UNSIGNED_SHORT_5_5_5_1;if(n===35902)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===1010)return i.BYTE;if(n===1011)return i.SHORT;if(n===1012)return i.UNSIGNED_SHORT;if(n===1013)return i.INT;if(n===1014)return i.UNSIGNED_INT;if(n===1015)return i.FLOAT;if(n===1016)return i.HALF_FLOAT;if(n===1021)return i.ALPHA;if(n===1022)return i.RGB;if(n===1023)return i.RGBA;if(n===1024)return i.LUMINANCE;if(n===1025)return i.LUMINANCE_ALPHA;if(n===1026)return i.DEPTH_COMPONENT;if(n===1027)return i.DEPTH_STENCIL;if(n===1028)return i.RED;if(n===1029)return i.RED_INTEGER;if(n===1030)return i.RG;if(n===1031)return i.RG_INTEGER;if(n===1033)return i.RGBA_INTEGER;if(n===33776||n===33777||n===33778||n===33779)if(a===st)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===33776)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===33777)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===33778)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===33779)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===33776)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===33777)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===33778)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===33779)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===35840||n===35841||n===35842||n===35843)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===35840)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===35841)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===35842)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===35843)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===36196||n===37492||n===37496)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(n===36196||n===37492)return a===st?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===37496)return a===st?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(n===37808||n===37809||n===37810||n===37811||n===37812||n===37813||n===37814||n===37815||n===37816||n===37817||n===37818||n===37819||n===37820||n===37821)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(n===37808)return a===st?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===37809)return a===st?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===37810)return a===st?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===37811)return a===st?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===37812)return a===st?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===37813)return a===st?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===37814)return a===st?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===37815)return a===st?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===37816)return a===st?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===37817)return a===st?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===37818)return a===st?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===37819)return a===st?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===37820)return a===st?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===37821)return a===st?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===36492||n===36494||n===36495)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(n===36492)return a===st?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===36494)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===36495)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===36283||n===36284||n===36285||n===36286)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(n===36492)return r.COMPRESSED_RED_RGTC1_EXT;if(n===36284)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===36285)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===36286)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===1020?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:t}}const Nd=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Bd=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`;class Od{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t,n){if(this.texture===null){const s=new Ct,r=e.properties.get(s);r.__webglTexture=t.texture,(t.depthNear!==n.depthNear||t.depthFar!==n.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=s}}getMesh(e){if(this.texture!==null&&this.mesh===null){const t=e.cameras[0].viewport,n=new Rn({vertexShader:Nd,fragmentShader:Bd,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new Ve(new $t(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class kd extends hi{constructor(e,t){super();const n=this;let s=null,r=1,a=null,l="local-floor",o=1,c=null,d=null,h=null,u=null,p=null,m=null;const x=new Od,g=t.getContextAttributes();let f=null,v=null;const S=[],y=[],A=new Xe;let b=null;const T=new Wt;T.viewport=new rt;const D=new Wt;D.viewport=new rt;const M=[T,D],_=new Ol;let L=null,U=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(K){let J=S[K];return J===void 0&&(J=new mr,S[K]=J),J.getTargetRaySpace()},this.getControllerGrip=function(K){let J=S[K];return J===void 0&&(J=new mr,S[K]=J),J.getGripSpace()},this.getHand=function(K){let J=S[K];return J===void 0&&(J=new mr,S[K]=J),J.getHandSpace()};function N(K){const J=y.indexOf(K.inputSource);if(J===-1)return;const me=S[J];me!==void 0&&(me.update(K.inputSource,K.frame,c||a),me.dispatchEvent({type:K.type,data:K.inputSource}))}function W(){s.removeEventListener("select",N),s.removeEventListener("selectstart",N),s.removeEventListener("selectend",N),s.removeEventListener("squeeze",N),s.removeEventListener("squeezestart",N),s.removeEventListener("squeezeend",N),s.removeEventListener("end",W),s.removeEventListener("inputsourceschange",B);for(let K=0;K<S.length;K++){const J=y[K];J!==null&&(y[K]=null,S[K].disconnect(J))}L=null,U=null,x.reset(),e.setRenderTarget(f),p=null,u=null,h=null,s=null,v=null,ve.stop(),n.isPresenting=!1,e.setPixelRatio(b),e.setSize(A.width,A.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(K){r=K,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(K){l=K,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(K){c=K},this.getBaseLayer=function(){return u!==null?u:p},this.getBinding=function(){return h},this.getFrame=function(){return m},this.getSession=function(){return s},this.setSession=async function(K){if(s=K,s!==null){if(f=e.getRenderTarget(),s.addEventListener("select",N),s.addEventListener("selectstart",N),s.addEventListener("selectend",N),s.addEventListener("squeeze",N),s.addEventListener("squeezestart",N),s.addEventListener("squeezeend",N),s.addEventListener("end",W),s.addEventListener("inputsourceschange",B),g.xrCompatible!==!0&&await t.makeXRCompatible(),b=e.getPixelRatio(),e.getSize(A),typeof XRWebGLBinding<"u"&&"createProjectionLayer"in XRWebGLBinding.prototype){let me=null,ce=null,Te=null;g.depth&&(Te=g.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,me=g.stencil?1027:1026,ce=g.stencil?1020:1014);const Ye={colorFormat:t.RGBA8,depthFormat:Te,scaleFactor:r};h=new XRWebGLBinding(s,t),u=h.createProjectionLayer(Ye),s.updateRenderState({layers:[u]}),e.setPixelRatio(1),e.setSize(u.textureWidth,u.textureHeight,!1),v=new Un(u.textureWidth,u.textureHeight,{format:1023,type:1009,depthTexture:new Da(u.textureWidth,u.textureHeight,ce,void 0,void 0,void 0,void 0,void 0,void 0,me),stencilBuffer:g.stencil,colorSpace:e.outputColorSpace,samples:g.antialias?4:0,resolveDepthBuffer:u.ignoreDepthValues===!1,resolveStencilBuffer:u.ignoreDepthValues===!1})}else{const me={antialias:g.antialias,alpha:!0,depth:g.depth,stencil:g.stencil,framebufferScaleFactor:r};p=new XRWebGLLayer(s,t,me),s.updateRenderState({baseLayer:p}),e.setPixelRatio(1),e.setSize(p.framebufferWidth,p.framebufferHeight,!1),v=new Un(p.framebufferWidth,p.framebufferHeight,{format:1023,type:1009,colorSpace:e.outputColorSpace,stencilBuffer:g.stencil,resolveDepthBuffer:p.ignoreDepthValues===!1,resolveStencilBuffer:p.ignoreDepthValues===!1})}v.isXRRenderTarget=!0,this.setFoveation(o),c=null,a=await s.requestReferenceSpace(l),ve.setContext(s),ve.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return x.getDepthTexture()};function B(K){for(let J=0;J<K.removed.length;J++){const me=K.removed[J],ce=y.indexOf(me);ce>=0&&(y[ce]=null,S[ce].disconnect(me))}for(let J=0;J<K.added.length;J++){const me=K.added[J];let ce=y.indexOf(me);if(ce===-1){for(let Ye=0;Ye<S.length;Ye++)if(Ye>=y.length){y.push(me),ce=Ye;break}else if(y[Ye]===null){y[Ye]=me,ce=Ye;break}if(ce===-1)break}const Te=S[ce];Te&&Te.connect(me)}}const H=new z,se=new z;function X(K,J,me){H.setFromMatrixPosition(J.matrixWorld),se.setFromMatrixPosition(me.matrixWorld);const ce=H.distanceTo(se),Te=J.projectionMatrix.elements,Ye=me.projectionMatrix.elements,C=Te[14]/(Te[10]-1),he=Te[14]/(Te[10]+1),Le=(Te[9]+1)/Te[5],Ge=(Te[9]-1)/Te[5],I=(Te[8]-1)/Te[0],Jt=(Ye[8]+1)/Ye[0],je=C*I,Ke=C*Jt,Ae=ce/(-I+Jt),ft=Ae*-I;if(J.matrixWorld.decompose(K.position,K.quaternion,K.scale),K.translateX(ft),K.translateZ(Ae),K.matrixWorld.compose(K.position,K.quaternion,K.scale),K.matrixWorldInverse.copy(K.matrixWorld).invert(),Te[10]===-1)K.projectionMatrix.copy(J.projectionMatrix),K.projectionMatrixInverse.copy(J.projectionMatrixInverse);else{const we=C+Ae,R=he+Ae,E=je-ft,V=Ke+(ce-ft),te=Le*he/R*we,ie=Ge*he/R*we;K.projectionMatrix.makePerspective(E,V,te,ie,we,R),K.projectionMatrixInverse.copy(K.projectionMatrix).invert()}}function k(K,J){J===null?K.matrixWorld.copy(K.matrix):K.matrixWorld.multiplyMatrices(J.matrixWorld,K.matrix),K.matrixWorldInverse.copy(K.matrixWorld).invert()}this.updateCamera=function(K){if(s===null)return;let J=K.near,me=K.far;x.texture!==null&&(x.depthNear>0&&(J=x.depthNear),x.depthFar>0&&(me=x.depthFar)),_.near=D.near=T.near=J,_.far=D.far=T.far=me,(L!==_.near||U!==_.far)&&(s.updateRenderState({depthNear:_.near,depthFar:_.far}),L=_.near,U=_.far),T.layers.mask=K.layers.mask|2,D.layers.mask=K.layers.mask|4,_.layers.mask=T.layers.mask|D.layers.mask;const ce=K.parent,Te=_.cameras;k(_,ce);for(let Ye=0;Ye<Te.length;Ye++)k(Te[Ye],ce);Te.length===2?X(_,T,D):_.projectionMatrix.copy(T.projectionMatrix),ee(K,_,ce)};function ee(K,J,me){me===null?K.matrix.copy(J.matrixWorld):(K.matrix.copy(me.matrixWorld),K.matrix.invert(),K.matrix.multiply(J.matrixWorld)),K.matrix.decompose(K.position,K.quaternion,K.scale),K.updateMatrixWorld(!0),K.projectionMatrix.copy(J.projectionMatrix),K.projectionMatrixInverse.copy(J.projectionMatrixInverse),K.isPerspectiveCamera&&(K.fov=Xs*2*Math.atan(1/K.projectionMatrix.elements[5]),K.zoom=1)}this.getCamera=function(){return _},this.getFoveation=function(){if(!(u===null&&p===null))return o},this.setFoveation=function(K){o=K,u!==null&&(u.fixedFoveation=K),p!==null&&p.fixedFoveation!==void 0&&(p.fixedFoveation=K)},this.hasDepthSensing=function(){return x.texture!==null},this.getDepthSensingMesh=function(){return x.getMesh(_)};let P=null;function Q(K,J){if(d=J.getViewerPose(c||a),m=J,d!==null){const me=d.views;p!==null&&(e.setRenderTargetFramebuffer(v,p.framebuffer),e.setRenderTarget(v));let ce=!1;me.length!==_.cameras.length&&(_.cameras.length=0,ce=!0);for(let C=0;C<me.length;C++){const he=me[C];let Le=null;if(p!==null)Le=p.getViewport(he);else{const I=h.getViewSubImage(u,he);Le=I.viewport,C===0&&(e.setRenderTargetTextures(v,I.colorTexture,u.ignoreDepthValues?void 0:I.depthStencilTexture),e.setRenderTarget(v))}let Ge=M[C];Ge===void 0&&(Ge=new Wt,Ge.layers.enable(C),Ge.viewport=new rt,M[C]=Ge),Ge.matrix.fromArray(he.transform.matrix),Ge.matrix.decompose(Ge.position,Ge.quaternion,Ge.scale),Ge.projectionMatrix.fromArray(he.projectionMatrix),Ge.projectionMatrixInverse.copy(Ge.projectionMatrix).invert(),Ge.viewport.set(Le.x,Le.y,Le.width,Le.height),C===0&&(_.matrix.copy(Ge.matrix),_.matrix.decompose(_.position,_.quaternion,_.scale)),ce===!0&&_.cameras.push(Ge)}const Te=s.enabledFeatures;if(Te&&Te.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&h){const C=h.getDepthInformation(me[0]);C&&C.isValid&&C.texture&&x.init(e,C,s.renderState)}}for(let me=0;me<S.length;me++){const ce=y[me],Te=S[me];ce!==null&&Te!==void 0&&Te.update(ce,J,c||a)}P&&P(K,J),J.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:J}),m=null}const ve=new ka;ve.setAnimationLoop(Q),this.setAnimationLoop=function(K){P=K},this.dispose=function(){}}}const ei=new gn,zd=new at;function Gd(i,e){function t(g,f){g.matrixAutoUpdate===!0&&g.updateMatrix(),f.value.copy(g.matrix)}function n(g,f){f.color.getRGB(g.fogColor.value,xa(i)),f.isFog?(g.fogNear.value=f.near,g.fogFar.value=f.far):f.isFogExp2&&(g.fogDensity.value=f.density)}function s(g,f,v,S,y){f.isMeshBasicMaterial||f.isMeshLambertMaterial?r(g,f):f.isMeshToonMaterial?(r(g,f),h(g,f)):f.isMeshPhongMaterial?(r(g,f),d(g,f)):f.isMeshStandardMaterial?(r(g,f),u(g,f),f.isMeshPhysicalMaterial&&p(g,f,y)):f.isMeshMatcapMaterial?(r(g,f),m(g,f)):f.isMeshDepthMaterial?r(g,f):f.isMeshDistanceMaterial?(r(g,f),x(g,f)):f.isMeshNormalMaterial?r(g,f):f.isLineBasicMaterial?(a(g,f),f.isLineDashedMaterial&&l(g,f)):f.isPointsMaterial?o(g,f,v,S):f.isSpriteMaterial?c(g,f):f.isShadowMaterial?(g.color.value.copy(f.color),g.opacity.value=f.opacity):f.isShaderMaterial&&(f.uniformsNeedUpdate=!1)}function r(g,f){g.opacity.value=f.opacity,f.color&&g.diffuse.value.copy(f.color),f.emissive&&g.emissive.value.copy(f.emissive).multiplyScalar(f.emissiveIntensity),f.map&&(g.map.value=f.map,t(f.map,g.mapTransform)),f.alphaMap&&(g.alphaMap.value=f.alphaMap,t(f.alphaMap,g.alphaMapTransform)),f.bumpMap&&(g.bumpMap.value=f.bumpMap,t(f.bumpMap,g.bumpMapTransform),g.bumpScale.value=f.bumpScale,f.side===1&&(g.bumpScale.value*=-1)),f.normalMap&&(g.normalMap.value=f.normalMap,t(f.normalMap,g.normalMapTransform),g.normalScale.value.copy(f.normalScale),f.side===1&&g.normalScale.value.negate()),f.displacementMap&&(g.displacementMap.value=f.displacementMap,t(f.displacementMap,g.displacementMapTransform),g.displacementScale.value=f.displacementScale,g.displacementBias.value=f.displacementBias),f.emissiveMap&&(g.emissiveMap.value=f.emissiveMap,t(f.emissiveMap,g.emissiveMapTransform)),f.specularMap&&(g.specularMap.value=f.specularMap,t(f.specularMap,g.specularMapTransform)),f.alphaTest>0&&(g.alphaTest.value=f.alphaTest);const v=e.get(f),S=v.envMap,y=v.envMapRotation;S&&(g.envMap.value=S,ei.copy(y),ei.x*=-1,ei.y*=-1,ei.z*=-1,S.isCubeTexture&&S.isRenderTargetTexture===!1&&(ei.y*=-1,ei.z*=-1),g.envMapRotation.value.setFromMatrix4(zd.makeRotationFromEuler(ei)),g.flipEnvMap.value=S.isCubeTexture&&S.isRenderTargetTexture===!1?-1:1,g.reflectivity.value=f.reflectivity,g.ior.value=f.ior,g.refractionRatio.value=f.refractionRatio),f.lightMap&&(g.lightMap.value=f.lightMap,g.lightMapIntensity.value=f.lightMapIntensity,t(f.lightMap,g.lightMapTransform)),f.aoMap&&(g.aoMap.value=f.aoMap,g.aoMapIntensity.value=f.aoMapIntensity,t(f.aoMap,g.aoMapTransform))}function a(g,f){g.diffuse.value.copy(f.color),g.opacity.value=f.opacity,f.map&&(g.map.value=f.map,t(f.map,g.mapTransform))}function l(g,f){g.dashSize.value=f.dashSize,g.totalSize.value=f.dashSize+f.gapSize,g.scale.value=f.scale}function o(g,f,v,S){g.diffuse.value.copy(f.color),g.opacity.value=f.opacity,g.size.value=f.size*v,g.scale.value=S*.5,f.map&&(g.map.value=f.map,t(f.map,g.uvTransform)),f.alphaMap&&(g.alphaMap.value=f.alphaMap,t(f.alphaMap,g.alphaMapTransform)),f.alphaTest>0&&(g.alphaTest.value=f.alphaTest)}function c(g,f){g.diffuse.value.copy(f.color),g.opacity.value=f.opacity,g.rotation.value=f.rotation,f.map&&(g.map.value=f.map,t(f.map,g.mapTransform)),f.alphaMap&&(g.alphaMap.value=f.alphaMap,t(f.alphaMap,g.alphaMapTransform)),f.alphaTest>0&&(g.alphaTest.value=f.alphaTest)}function d(g,f){g.specular.value.copy(f.specular),g.shininess.value=Math.max(f.shininess,1e-4)}function h(g,f){f.gradientMap&&(g.gradientMap.value=f.gradientMap)}function u(g,f){g.metalness.value=f.metalness,f.metalnessMap&&(g.metalnessMap.value=f.metalnessMap,t(f.metalnessMap,g.metalnessMapTransform)),g.roughness.value=f.roughness,f.roughnessMap&&(g.roughnessMap.value=f.roughnessMap,t(f.roughnessMap,g.roughnessMapTransform)),f.envMap&&(g.envMapIntensity.value=f.envMapIntensity)}function p(g,f,v){g.ior.value=f.ior,f.sheen>0&&(g.sheenColor.value.copy(f.sheenColor).multiplyScalar(f.sheen),g.sheenRoughness.value=f.sheenRoughness,f.sheenColorMap&&(g.sheenColorMap.value=f.sheenColorMap,t(f.sheenColorMap,g.sheenColorMapTransform)),f.sheenRoughnessMap&&(g.sheenRoughnessMap.value=f.sheenRoughnessMap,t(f.sheenRoughnessMap,g.sheenRoughnessMapTransform))),f.clearcoat>0&&(g.clearcoat.value=f.clearcoat,g.clearcoatRoughness.value=f.clearcoatRoughness,f.clearcoatMap&&(g.clearcoatMap.value=f.clearcoatMap,t(f.clearcoatMap,g.clearcoatMapTransform)),f.clearcoatRoughnessMap&&(g.clearcoatRoughnessMap.value=f.clearcoatRoughnessMap,t(f.clearcoatRoughnessMap,g.clearcoatRoughnessMapTransform)),f.clearcoatNormalMap&&(g.clearcoatNormalMap.value=f.clearcoatNormalMap,t(f.clearcoatNormalMap,g.clearcoatNormalMapTransform),g.clearcoatNormalScale.value.copy(f.clearcoatNormalScale),f.side===1&&g.clearcoatNormalScale.value.negate())),f.dispersion>0&&(g.dispersion.value=f.dispersion),f.iridescence>0&&(g.iridescence.value=f.iridescence,g.iridescenceIOR.value=f.iridescenceIOR,g.iridescenceThicknessMinimum.value=f.iridescenceThicknessRange[0],g.iridescenceThicknessMaximum.value=f.iridescenceThicknessRange[1],f.iridescenceMap&&(g.iridescenceMap.value=f.iridescenceMap,t(f.iridescenceMap,g.iridescenceMapTransform)),f.iridescenceThicknessMap&&(g.iridescenceThicknessMap.value=f.iridescenceThicknessMap,t(f.iridescenceThicknessMap,g.iridescenceThicknessMapTransform))),f.transmission>0&&(g.transmission.value=f.transmission,g.transmissionSamplerMap.value=v.texture,g.transmissionSamplerSize.value.set(v.width,v.height),f.transmissionMap&&(g.transmissionMap.value=f.transmissionMap,t(f.transmissionMap,g.transmissionMapTransform)),g.thickness.value=f.thickness,f.thicknessMap&&(g.thicknessMap.value=f.thicknessMap,t(f.thicknessMap,g.thicknessMapTransform)),g.attenuationDistance.value=f.attenuationDistance,g.attenuationColor.value.copy(f.attenuationColor)),f.anisotropy>0&&(g.anisotropyVector.value.set(f.anisotropy*Math.cos(f.anisotropyRotation),f.anisotropy*Math.sin(f.anisotropyRotation)),f.anisotropyMap&&(g.anisotropyMap.value=f.anisotropyMap,t(f.anisotropyMap,g.anisotropyMapTransform))),g.specularIntensity.value=f.specularIntensity,g.specularColor.value.copy(f.specularColor),f.specularColorMap&&(g.specularColorMap.value=f.specularColorMap,t(f.specularColorMap,g.specularColorMapTransform)),f.specularIntensityMap&&(g.specularIntensityMap.value=f.specularIntensityMap,t(f.specularIntensityMap,g.specularIntensityMapTransform))}function m(g,f){f.matcap&&(g.matcap.value=f.matcap)}function x(g,f){const v=e.get(f).light;g.referencePosition.value.setFromMatrixPosition(v.matrixWorld),g.nearDistance.value=v.shadow.camera.near,g.farDistance.value=v.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function Hd(i,e,t,n){let s={},r={},a=[];const l=i.getParameter(i.MAX_UNIFORM_BUFFER_BINDINGS);function o(v,S){const y=S.program;n.uniformBlockBinding(v,y)}function c(v,S){let y=s[v.id];y===void 0&&(m(v),y=d(v),s[v.id]=y,v.addEventListener("dispose",g));const A=S.program;n.updateUBOMapping(v,A);const b=e.render.frame;r[v.id]!==b&&(u(v),r[v.id]=b)}function d(v){const S=h();v.__bindingPointIndex=S;const y=i.createBuffer(),A=v.__size,b=v.usage;return i.bindBuffer(i.UNIFORM_BUFFER,y),i.bufferData(i.UNIFORM_BUFFER,A,b),i.bindBuffer(i.UNIFORM_BUFFER,null),i.bindBufferBase(i.UNIFORM_BUFFER,S,y),y}function h(){for(let v=0;v<l;v++)if(a.indexOf(v)===-1)return a.push(v),v;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function u(v){const S=s[v.id],y=v.uniforms,A=v.__cache;i.bindBuffer(i.UNIFORM_BUFFER,S);for(let b=0,T=y.length;b<T;b++){const D=Array.isArray(y[b])?y[b]:[y[b]];for(let M=0,_=D.length;M<_;M++){const L=D[M];if(p(L,b,M,A)===!0){const U=L.__offset,N=Array.isArray(L.value)?L.value:[L.value];let W=0;for(let B=0;B<N.length;B++){const H=N[B],se=x(H);typeof H=="number"||typeof H=="boolean"?(L.__data[0]=H,i.bufferSubData(i.UNIFORM_BUFFER,U+W,L.__data)):H.isMatrix3?(L.__data[0]=H.elements[0],L.__data[1]=H.elements[1],L.__data[2]=H.elements[2],L.__data[3]=0,L.__data[4]=H.elements[3],L.__data[5]=H.elements[4],L.__data[6]=H.elements[5],L.__data[7]=0,L.__data[8]=H.elements[6],L.__data[9]=H.elements[7],L.__data[10]=H.elements[8],L.__data[11]=0):(H.toArray(L.__data,W),W+=se.storage/Float32Array.BYTES_PER_ELEMENT)}i.bufferSubData(i.UNIFORM_BUFFER,U,L.__data)}}}i.bindBuffer(i.UNIFORM_BUFFER,null)}function p(v,S,y,A){const b=v.value,T=S+"_"+y;if(A[T]===void 0)return typeof b=="number"||typeof b=="boolean"?A[T]=b:A[T]=b.clone(),!0;{const D=A[T];if(typeof b=="number"||typeof b=="boolean"){if(D!==b)return A[T]=b,!0}else if(D.equals(b)===!1)return D.copy(b),!0}return!1}function m(v){const S=v.uniforms;let y=0;const A=16;for(let T=0,D=S.length;T<D;T++){const M=Array.isArray(S[T])?S[T]:[S[T]];for(let _=0,L=M.length;_<L;_++){const U=M[_],N=Array.isArray(U.value)?U.value:[U.value];for(let W=0,B=N.length;W<B;W++){const H=N[W],se=x(H),X=y%A,k=X%se.boundary,ee=X+k;y+=k,ee!==0&&A-ee<se.storage&&(y+=A-ee),U.__data=new Float32Array(se.storage/Float32Array.BYTES_PER_ELEMENT),U.__offset=y,y+=se.storage}}}const b=y%A;return b>0&&(y+=A-b),v.__size=y,v.__cache={},this}function x(v){const S={boundary:0,storage:0};return typeof v=="number"||typeof v=="boolean"?(S.boundary=4,S.storage=4):v.isVector2?(S.boundary=8,S.storage=8):v.isVector3||v.isColor?(S.boundary=16,S.storage=12):v.isVector4?(S.boundary=16,S.storage=16):v.isMatrix3?(S.boundary=48,S.storage=48):v.isMatrix4?(S.boundary=64,S.storage=64):v.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",v),S}function g(v){const S=v.target;S.removeEventListener("dispose",g);const y=a.indexOf(S.__bindingPointIndex);a.splice(y,1),i.deleteBuffer(s[S.id]),delete s[S.id],delete r[S.id]}function f(){for(const v in s)i.deleteBuffer(s[v]);a=[],s={},r={}}return{bind:o,update:c,dispose:f}}class Vd{constructor(e={}){const{canvas:t=$o(),context:n=null,depth:s=!0,stencil:r=!1,alpha:a=!1,antialias:l=!1,premultipliedAlpha:o=!0,preserveDrawingBuffer:c=!1,powerPreference:d="default",failIfMajorPerformanceCaveat:h=!1,reverseDepthBuffer:u=!1}=e;this.isWebGLRenderer=!0;let p;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");p=n.getContextAttributes().alpha}else p=a;const m=new Uint32Array(4),x=new Int32Array(4);let g=null,f=null;const v=[],S=[];this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=Ot,this.toneMapping=0,this.toneMappingExposure=1;const y=this;let A=!1,b=0,T=0,D=null,M=-1,_=null;const L=new rt,U=new rt;let N=null;const W=new Oe(0);let B=0,H=t.width,se=t.height,X=1,k=null,ee=null;const P=new rt(0,0,H,se),Q=new rt(0,0,H,se);let ve=!1;const K=new vr;let J=!1,me=!1;this.transmissionResolutionScale=1;const ce=new at,Te=new at,Ye=new z,C=new rt,he={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let Le=!1;function Ge(){return D===null?X:1}let I=n;function Jt(w,O){return t.getContext(w,O)}try{const w={alpha:!0,depth:s,stencil:r,antialias:l,premultipliedAlpha:o,preserveDrawingBuffer:c,powerPreference:d,failIfMajorPerformanceCaveat:h};if("setAttribute"in t&&t.setAttribute("data-engine","three.js r174"),t.addEventListener("webglcontextlost",ne,!1),t.addEventListener("webglcontextrestored",_e,!1),t.addEventListener("webglcontextcreationerror",ge,!1),I===null){const O="webgl2";if(I=Jt(O,w),I===null)throw Jt(O)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(w){throw console.error("THREE.WebGLRenderer: "+w.message),w}let je,Ke,Ae,ft,we,R,E,V,te,ie,Z,Ee,pe,Me,Je,oe,ye,De,Ie,Se,$e,He,ct,F;function de(){je=new Zh(I),je.init(),He=new Fd(I,je),Ke=new Xh(I,je,e,He),Ae=new Id(I,je),Ke.reverseDepthBuffer&&u&&Ae.buffers.depth.setReversed(!0),ft=new tf(I),we=new Md,R=new Ud(I,je,Ae,we,Ke,He,ft),E=new Yh(y),V=new Jh(y),te=new Gl(I),ct=new Vh(I,te),ie=new Qh(I,te,ft,ct),Z=new sf(I,ie,te,ft),Ie=new nf(I,Ke,R),oe=new qh(we),Ee=new xd(y,E,V,je,Ke,ct,oe),pe=new Gd(y,we),Me=new Sd,Je=new Rd(je),De=new Hh(y,E,V,Ae,Z,p,o),ye=new Dd(y,Z,Ke),F=new Hd(I,ft,Ke,Ae),Se=new Wh(I,je,ft),$e=new ef(I,je,ft),ft.programs=Ee.programs,y.capabilities=Ke,y.extensions=je,y.properties=we,y.renderLists=Me,y.shadowMap=ye,y.state=Ae,y.info=ft}de();const $=new kd(y,I);this.xr=$,this.getContext=function(){return I},this.getContextAttributes=function(){return I.getContextAttributes()},this.forceContextLoss=function(){const w=je.get("WEBGL_lose_context");w&&w.loseContext()},this.forceContextRestore=function(){const w=je.get("WEBGL_lose_context");w&&w.restoreContext()},this.getPixelRatio=function(){return X},this.setPixelRatio=function(w){w!==void 0&&(X=w,this.setSize(H,se,!1))},this.getSize=function(w){return w.set(H,se)},this.setSize=function(w,O,q=!0){if($.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}H=w,se=O,t.width=Math.floor(w*X),t.height=Math.floor(O*X),q===!0&&(t.style.width=w+"px",t.style.height=O+"px"),this.setViewport(0,0,w,O)},this.getDrawingBufferSize=function(w){return w.set(H*X,se*X).floor()},this.setDrawingBufferSize=function(w,O,q){H=w,se=O,X=q,t.width=Math.floor(w*q),t.height=Math.floor(O*q),this.setViewport(0,0,w,O)},this.getCurrentViewport=function(w){return w.copy(L)},this.getViewport=function(w){return w.copy(P)},this.setViewport=function(w,O,q,Y){w.isVector4?P.set(w.x,w.y,w.z,w.w):P.set(w,O,q,Y),Ae.viewport(L.copy(P).multiplyScalar(X).round())},this.getScissor=function(w){return w.copy(Q)},this.setScissor=function(w,O,q,Y){w.isVector4?Q.set(w.x,w.y,w.z,w.w):Q.set(w,O,q,Y),Ae.scissor(U.copy(Q).multiplyScalar(X).round())},this.getScissorTest=function(){return ve},this.setScissorTest=function(w){Ae.setScissorTest(ve=w)},this.setOpaqueSort=function(w){k=w},this.setTransparentSort=function(w){ee=w},this.getClearColor=function(w){return w.copy(De.getClearColor())},this.setClearColor=function(){De.setClearColor(...arguments)},this.getClearAlpha=function(){return De.getClearAlpha()},this.setClearAlpha=function(){De.setClearAlpha(...arguments)},this.clear=function(w=!0,O=!0,q=!0){let Y=0;if(w){let G=!1;if(D!==null){const ae=D.texture.format;G=ae===1033||ae===1031||ae===1029}if(G){const ae=D.texture.type,ue=ae===1009||ae===1014||ae===1012||ae===1020||ae===1017||ae===1018,xe=De.getClearColor(),be=De.getClearAlpha(),Ue=xe.r,Fe=xe.g,Re=xe.b;ue?(m[0]=Ue,m[1]=Fe,m[2]=Re,m[3]=be,I.clearBufferuiv(I.COLOR,0,m)):(x[0]=Ue,x[1]=Fe,x[2]=Re,x[3]=be,I.clearBufferiv(I.COLOR,0,x))}else Y|=I.COLOR_BUFFER_BIT}O&&(Y|=I.DEPTH_BUFFER_BIT),q&&(Y|=I.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),I.clear(Y)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){t.removeEventListener("webglcontextlost",ne,!1),t.removeEventListener("webglcontextrestored",_e,!1),t.removeEventListener("webglcontextcreationerror",ge,!1),De.dispose(),Me.dispose(),Je.dispose(),we.dispose(),E.dispose(),V.dispose(),Z.dispose(),ct.dispose(),F.dispose(),Ee.dispose(),$.dispose(),$.removeEventListener("sessionstart",Ho),$.removeEventListener("sessionend",Vo),oi.stop()};function ne(w){w.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),A=!0}function _e(){console.log("THREE.WebGLRenderer: Context Restored."),A=!1;const w=ft.autoReset,O=ye.enabled,q=ye.autoUpdate,Y=ye.needsUpdate,G=ye.type;de(),ft.autoReset=w,ye.enabled=O,ye.autoUpdate=q,ye.needsUpdate=Y,ye.type=G}function ge(w){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",w.statusMessage)}function Be(w){const O=w.target;O.removeEventListener("dispose",Be),ut(O)}function ut(w){It(w),we.remove(w)}function It(w){const O=we.get(w).programs;O!==void 0&&(O.forEach(function(q){Ee.releaseProgram(q)}),w.isShaderMaterial&&Ee.releaseShaderCache(w))}this.renderBufferDirect=function(w,O,q,Y,G,ae){O===null&&(O=he);const ue=G.isMesh&&G.matrixWorld.determinant()<0,xe=Wu(w,O,q,Y,G);Ae.setMaterial(Y,ue);let be=q.index,Ue=1;if(Y.wireframe===!0){if(be=ie.getWireframeAttribute(q),be===void 0)return;Ue=2}const Fe=q.drawRange,Re=q.attributes.position;let Ze=Fe.start*Ue,tt=(Fe.start+Fe.count)*Ue;ae!==null&&(Ze=Math.max(Ze,ae.start*Ue),tt=Math.min(tt,(ae.start+ae.count)*Ue)),be!==null?(Ze=Math.max(Ze,0),tt=Math.min(tt,be.count)):Re!=null&&(Ze=Math.max(Ze,0),tt=Math.min(tt,Re.count));const vt=tt-Ze;if(vt<0||vt===1/0)return;ct.setup(G,Y,xe,q,be);let pt,et=Se;if(be!==null&&(pt=te.get(be),et=$e,et.setIndex(pt)),G.isMesh)Y.wireframe===!0?(Ae.setLineWidth(Y.wireframeLinewidth*Ge()),et.setMode(I.LINES)):et.setMode(I.TRIANGLES);else if(G.isLine){let Ce=Y.linewidth;Ce===void 0&&(Ce=1),Ae.setLineWidth(Ce*Ge()),G.isLineSegments?et.setMode(I.LINES):G.isLineLoop?et.setMode(I.LINE_LOOP):et.setMode(I.LINE_STRIP)}else G.isPoints?et.setMode(I.POINTS):G.isSprite&&et.setMode(I.TRIANGLES);if(G.isBatchedMesh)if(G._multiDrawInstances!==null)Wn("THREE.WebGLRenderer: renderMultiDrawInstances has been deprecated and will be removed in r184. Append to renderMultiDraw arguments and use indirection."),et.renderMultiDrawInstances(G._multiDrawStarts,G._multiDrawCounts,G._multiDrawCount,G._multiDrawInstances);else if(je.get("WEBGL_multi_draw"))et.renderMultiDraw(G._multiDrawStarts,G._multiDrawCounts,G._multiDrawCount);else{const Ce=G._multiDrawStarts,At=G._multiDrawCounts,nt=G._multiDrawCount,mn=be?te.get(be).bytesPerElement:1,Oi=we.get(Y).currentProgram.getUniforms();for(let jt=0;jt<nt;jt++)Oi.setValue(I,"_gl_DrawID",jt),et.render(Ce[jt]/mn,At[jt])}else if(G.isInstancedMesh)et.renderInstances(Ze,vt,G.count);else if(q.isInstancedBufferGeometry){const Ce=q._maxInstanceCount!==void 0?q._maxInstanceCount:1/0,At=Math.min(q.instanceCount,Ce);et.renderInstances(Ze,vt,At)}else et.render(Ze,vt)};function it(w,O,q){w.transparent===!0&&w.side===2&&w.forceSinglePass===!1?(w.side=1,w.needsUpdate=!0,Vs(w,O,q),w.side=0,w.needsUpdate=!0,Vs(w,O,q),w.side=2):Vs(w,O,q)}this.compile=function(w,O,q=null){q===null&&(q=w),f=Je.get(q),f.init(O),S.push(f),q.traverseVisible(function(G){G.isLight&&G.layers.test(O.layers)&&(f.pushLight(G),G.castShadow&&f.pushShadow(G))}),w!==q&&w.traverseVisible(function(G){G.isLight&&G.layers.test(O.layers)&&(f.pushLight(G),G.castShadow&&f.pushShadow(G))}),f.setupLights();const Y=new Set;return w.traverse(function(G){if(!(G.isMesh||G.isPoints||G.isLine||G.isSprite))return;const ae=G.material;if(ae)if(Array.isArray(ae))for(let ue=0;ue<ae.length;ue++){const xe=ae[ue];it(xe,q,G),Y.add(xe)}else it(ae,q,G),Y.add(ae)}),f=S.pop(),Y},this.compileAsync=function(w,O,q=null){const Y=this.compile(w,O,q);return new Promise(G=>{function ae(){if(Y.forEach(function(ue){we.get(ue).currentProgram.isReady()&&Y.delete(ue)}),Y.size===0){G(w);return}setTimeout(ae,10)}je.get("KHR_parallel_shader_compile")!==null?ae():setTimeout(ae,10)})};let pn=null;function Ln(w){pn&&pn(w)}function Ho(){oi.stop()}function Vo(){oi.start()}const oi=new ka;oi.setAnimationLoop(Ln),typeof self<"u"&&oi.setContext(self),this.setAnimationLoop=function(w){pn=w,$.setAnimationLoop(w),w===null?oi.stop():oi.start()},$.addEventListener("sessionstart",Ho),$.addEventListener("sessionend",Vo),this.render=function(w,O){if(O!==void 0&&O.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(A===!0)return;if(w.matrixWorldAutoUpdate===!0&&w.updateMatrixWorld(),O.parent===null&&O.matrixWorldAutoUpdate===!0&&O.updateMatrixWorld(),$.enabled===!0&&$.isPresenting===!0&&($.cameraAutoUpdate===!0&&$.updateCamera(O),O=$.getCamera()),w.isScene===!0&&w.onBeforeRender(y,w,O,D),f=Je.get(w,S.length),f.init(O),S.push(f),Te.multiplyMatrices(O.projectionMatrix,O.matrixWorldInverse),K.setFromProjectionMatrix(Te),me=this.localClippingEnabled,J=oe.init(this.clippingPlanes,me),g=Me.get(w,v.length),g.init(),v.push(g),$.enabled===!0&&$.isPresenting===!0){const ae=y.xr.getDepthSensingMesh();ae!==null&&$r(ae,O,-1/0,y.sortObjects)}$r(w,O,0,y.sortObjects),g.finish(),y.sortObjects===!0&&g.sort(k,ee),Le=$.enabled===!1||$.isPresenting===!1||$.hasDepthSensing()===!1,Le&&De.addToRenderList(g,w),this.info.render.frame++,J===!0&&oe.beginShadows();const q=f.state.shadowsArray;ye.render(q,w,O),J===!0&&oe.endShadows(),this.info.autoReset===!0&&this.info.reset();const Y=g.opaque,G=g.transmissive;if(f.setupLights(),O.isArrayCamera){const ae=O.cameras;if(G.length>0)for(let ue=0,xe=ae.length;ue<xe;ue++){const be=ae[ue];Xo(Y,G,w,be)}Le&&De.render(w);for(let ue=0,xe=ae.length;ue<xe;ue++){const be=ae[ue];Wo(g,w,be,be.viewport)}}else G.length>0&&Xo(Y,G,w,O),Le&&De.render(w),Wo(g,w,O);D!==null&&T===0&&(R.updateMultisampleRenderTarget(D),R.updateRenderTargetMipmap(D)),w.isScene===!0&&w.onAfterRender(y,w,O),ct.resetDefaultState(),M=-1,_=null,S.pop(),S.length>0?(f=S[S.length-1],J===!0&&oe.setGlobalState(y.clippingPlanes,f.state.camera)):f=null,v.pop(),v.length>0?g=v[v.length-1]:g=null};function $r(w,O,q,Y){if(w.visible===!1)return;if(w.layers.test(O.layers)){if(w.isGroup)q=w.renderOrder;else if(w.isLOD)w.autoUpdate===!0&&w.update(O);else if(w.isLight)f.pushLight(w),w.castShadow&&f.pushShadow(w);else if(w.isSprite){if(!w.frustumCulled||K.intersectsSprite(w)){Y&&C.setFromMatrixPosition(w.matrixWorld).applyMatrix4(Te);const ue=Z.update(w),xe=w.material;xe.visible&&g.push(w,ue,xe,q,C.z,null)}}else if((w.isMesh||w.isLine||w.isPoints)&&(!w.frustumCulled||K.intersectsObject(w))){const ue=Z.update(w),xe=w.material;if(Y&&(w.boundingSphere!==void 0?(w.boundingSphere===null&&w.computeBoundingSphere(),C.copy(w.boundingSphere.center)):(ue.boundingSphere===null&&ue.computeBoundingSphere(),C.copy(ue.boundingSphere.center)),C.applyMatrix4(w.matrixWorld).applyMatrix4(Te)),Array.isArray(xe)){const be=ue.groups;for(let Ue=0,Fe=be.length;Ue<Fe;Ue++){const Re=be[Ue],Ze=xe[Re.materialIndex];Ze&&Ze.visible&&g.push(w,ue,Ze,q,C.z,Re)}}else xe.visible&&g.push(w,ue,xe,q,C.z,null)}}const ae=w.children;for(let ue=0,xe=ae.length;ue<xe;ue++)$r(ae[ue],O,q,Y)}function Wo(w,O,q,Y){const G=w.opaque,ae=w.transmissive,ue=w.transparent;f.setupLightsView(q),J===!0&&oe.setGlobalState(y.clippingPlanes,q),Y&&Ae.viewport(L.copy(Y)),G.length>0&&Hs(G,O,q),ae.length>0&&Hs(ae,O,q),ue.length>0&&Hs(ue,O,q),Ae.buffers.depth.setTest(!0),Ae.buffers.depth.setMask(!0),Ae.buffers.color.setMask(!0),Ae.setPolygonOffset(!1)}function Xo(w,O,q,Y){if((q.isScene===!0?q.overrideMaterial:null)!==null)return;f.state.transmissionRenderTarget[Y.id]===void 0&&(f.state.transmissionRenderTarget[Y.id]=new Un(1,1,{generateMipmaps:!0,type:je.has("EXT_color_buffer_half_float")||je.has("EXT_color_buffer_float")?1016:1009,minFilter:1008,samples:4,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:Qe.workingColorSpace}));const ae=f.state.transmissionRenderTarget[Y.id],ue=Y.viewport||L;ae.setSize(ue.z*y.transmissionResolutionScale,ue.w*y.transmissionResolutionScale);const xe=y.getRenderTarget();y.setRenderTarget(ae),y.getClearColor(W),B=y.getClearAlpha(),B<1&&y.setClearColor(16777215,.5),y.clear(),Le&&De.render(q);const be=y.toneMapping;y.toneMapping=0;const Ue=Y.viewport;if(Y.viewport!==void 0&&(Y.viewport=void 0),f.setupLightsView(Y),J===!0&&oe.setGlobalState(y.clippingPlanes,Y),Hs(w,q,Y),R.updateMultisampleRenderTarget(ae),R.updateRenderTargetMipmap(ae),je.has("WEBGL_multisampled_render_to_texture")===!1){let Fe=!1;for(let Re=0,Ze=O.length;Re<Ze;Re++){const tt=O[Re],vt=tt.object,pt=tt.geometry,et=tt.material,Ce=tt.group;if(et.side===2&&vt.layers.test(Y.layers)){const At=et.side;et.side=1,et.needsUpdate=!0,qo(vt,q,Y,pt,et,Ce),et.side=At,et.needsUpdate=!0,Fe=!0}}Fe===!0&&(R.updateMultisampleRenderTarget(ae),R.updateRenderTargetMipmap(ae))}y.setRenderTarget(xe),y.setClearColor(W,B),Ue!==void 0&&(Y.viewport=Ue),y.toneMapping=be}function Hs(w,O,q){const Y=O.isScene===!0?O.overrideMaterial:null;for(let G=0,ae=w.length;G<ae;G++){const ue=w[G],xe=ue.object,be=ue.geometry,Ue=Y===null?ue.material:Y,Fe=ue.group;xe.layers.test(q.layers)&&qo(xe,O,q,be,Ue,Fe)}}function qo(w,O,q,Y,G,ae){w.onBeforeRender(y,O,q,Y,G,ae),w.modelViewMatrix.multiplyMatrices(q.matrixWorldInverse,w.matrixWorld),w.normalMatrix.getNormalMatrix(w.modelViewMatrix),G.onBeforeRender(y,O,q,Y,w,ae),G.transparent===!0&&G.side===2&&G.forceSinglePass===!1?(G.side=1,G.needsUpdate=!0,y.renderBufferDirect(q,O,Y,G,w,ae),G.side=0,G.needsUpdate=!0,y.renderBufferDirect(q,O,Y,G,w,ae),G.side=2):y.renderBufferDirect(q,O,Y,G,w,ae),w.onAfterRender(y,O,q,Y,G,ae)}function Vs(w,O,q){O.isScene!==!0&&(O=he);const Y=we.get(w),G=f.state.lights,ae=f.state.shadowsArray,ue=G.state.version,xe=Ee.getParameters(w,G.state,ae,O,q),be=Ee.getProgramCacheKey(xe);let Ue=Y.programs;Y.environment=w.isMeshStandardMaterial?O.environment:null,Y.fog=O.fog,Y.envMap=(w.isMeshStandardMaterial?V:E).get(w.envMap||Y.environment),Y.envMapRotation=Y.environment!==null&&w.envMap===null?O.environmentRotation:w.envMapRotation,Ue===void 0&&(w.addEventListener("dispose",Be),Ue=new Map,Y.programs=Ue);let Fe=Ue.get(be);if(Fe!==void 0){if(Y.currentProgram===Fe&&Y.lightsStateVersion===ue)return jo(w,xe),Fe}else xe.uniforms=Ee.getUniforms(w),w.onBeforeCompile(xe,y),Fe=Ee.acquireProgram(xe,be),Ue.set(be,Fe),Y.uniforms=xe.uniforms;const Re=Y.uniforms;return(!w.isShaderMaterial&&!w.isRawShaderMaterial||w.clipping===!0)&&(Re.clippingPlanes=oe.uniform),jo(w,xe),Y.needsLights=qu(w),Y.lightsStateVersion=ue,Y.needsLights&&(Re.ambientLightColor.value=G.state.ambient,Re.lightProbe.value=G.state.probe,Re.directionalLights.value=G.state.directional,Re.directionalLightShadows.value=G.state.directionalShadow,Re.spotLights.value=G.state.spot,Re.spotLightShadows.value=G.state.spotShadow,Re.rectAreaLights.value=G.state.rectArea,Re.ltc_1.value=G.state.rectAreaLTC1,Re.ltc_2.value=G.state.rectAreaLTC2,Re.pointLights.value=G.state.point,Re.pointLightShadows.value=G.state.pointShadow,Re.hemisphereLights.value=G.state.hemi,Re.directionalShadowMap.value=G.state.directionalShadowMap,Re.directionalShadowMatrix.value=G.state.directionalShadowMatrix,Re.spotShadowMap.value=G.state.spotShadowMap,Re.spotLightMatrix.value=G.state.spotLightMatrix,Re.spotLightMap.value=G.state.spotLightMap,Re.pointShadowMap.value=G.state.pointShadowMap,Re.pointShadowMatrix.value=G.state.pointShadowMatrix),Y.currentProgram=Fe,Y.uniformsList=null,Fe}function Yo(w){if(w.uniformsList===null){const O=w.currentProgram.getUniforms();w.uniformsList=Ls.seqWithValue(O.seq,w.uniforms)}return w.uniformsList}function jo(w,O){const q=we.get(w);q.outputColorSpace=O.outputColorSpace,q.batching=O.batching,q.batchingColor=O.batchingColor,q.instancing=O.instancing,q.instancingColor=O.instancingColor,q.instancingMorph=O.instancingMorph,q.skinning=O.skinning,q.morphTargets=O.morphTargets,q.morphNormals=O.morphNormals,q.morphColors=O.morphColors,q.morphTargetsCount=O.morphTargetsCount,q.numClippingPlanes=O.numClippingPlanes,q.numIntersection=O.numClipIntersection,q.vertexAlphas=O.vertexAlphas,q.vertexTangents=O.vertexTangents,q.toneMapping=O.toneMapping}function Wu(w,O,q,Y,G){O.isScene!==!0&&(O=he),R.resetTextureUnits();const ae=O.fog,ue=Y.isMeshStandardMaterial?O.environment:null,xe=D===null?y.outputColorSpace:D.isXRRenderTarget===!0?D.texture.colorSpace:ci,be=(Y.isMeshStandardMaterial?V:E).get(Y.envMap||ue),Ue=Y.vertexColors===!0&&!!q.attributes.color&&q.attributes.color.itemSize===4,Fe=!!q.attributes.tangent&&(!!Y.normalMap||Y.anisotropy>0),Re=!!q.morphAttributes.position,Ze=!!q.morphAttributes.normal,tt=!!q.morphAttributes.color;let vt=0;Y.toneMapped&&(D===null||D.isXRRenderTarget===!0)&&(vt=y.toneMapping);const pt=q.morphAttributes.position||q.morphAttributes.normal||q.morphAttributes.color,et=pt!==void 0?pt.length:0,Ce=we.get(Y),At=f.state.lights;if(J===!0&&(me===!0||w!==_)){const Bt=w===_&&Y.id===M;oe.setState(Y,w,Bt)}let nt=!1;Y.version===Ce.__version?(Ce.needsLights&&Ce.lightsStateVersion!==At.state.version||Ce.outputColorSpace!==xe||G.isBatchedMesh&&Ce.batching===!1||!G.isBatchedMesh&&Ce.batching===!0||G.isBatchedMesh&&Ce.batchingColor===!0&&G.colorTexture===null||G.isBatchedMesh&&Ce.batchingColor===!1&&G.colorTexture!==null||G.isInstancedMesh&&Ce.instancing===!1||!G.isInstancedMesh&&Ce.instancing===!0||G.isSkinnedMesh&&Ce.skinning===!1||!G.isSkinnedMesh&&Ce.skinning===!0||G.isInstancedMesh&&Ce.instancingColor===!0&&G.instanceColor===null||G.isInstancedMesh&&Ce.instancingColor===!1&&G.instanceColor!==null||G.isInstancedMesh&&Ce.instancingMorph===!0&&G.morphTexture===null||G.isInstancedMesh&&Ce.instancingMorph===!1&&G.morphTexture!==null||Ce.envMap!==be||Y.fog===!0&&Ce.fog!==ae||Ce.numClippingPlanes!==void 0&&(Ce.numClippingPlanes!==oe.numPlanes||Ce.numIntersection!==oe.numIntersection)||Ce.vertexAlphas!==Ue||Ce.vertexTangents!==Fe||Ce.morphTargets!==Re||Ce.morphNormals!==Ze||Ce.morphColors!==tt||Ce.toneMapping!==vt||Ce.morphTargetsCount!==et)&&(nt=!0):(nt=!0,Ce.__version=Y.version);let mn=Ce.currentProgram;nt===!0&&(mn=Vs(Y,O,G));let Oi=!1,jt=!1,is=!1;const dt=mn.getUniforms(),Zt=Ce.uniforms;if(Ae.useProgram(mn.program)&&(Oi=!0,jt=!0,is=!0),Y.id!==M&&(M=Y.id,jt=!0),Oi||_!==w){Ae.buffers.depth.getReversed()?(ce.copy(w.projectionMatrix),Zo(ce),Qo(ce),dt.setValue(I,"projectionMatrix",ce)):dt.setValue(I,"projectionMatrix",w.projectionMatrix),dt.setValue(I,"viewMatrix",w.matrixWorldInverse);const Gt=dt.map.cameraPosition;Gt!==void 0&&Gt.setValue(I,Ye.setFromMatrixPosition(w.matrixWorld)),Ke.logarithmicDepthBuffer&&dt.setValue(I,"logDepthBufFC",2/(Math.log(w.far+1)/Math.LN2)),(Y.isMeshPhongMaterial||Y.isMeshToonMaterial||Y.isMeshLambertMaterial||Y.isMeshBasicMaterial||Y.isMeshStandardMaterial||Y.isShaderMaterial)&&dt.setValue(I,"isOrthographic",w.isOrthographicCamera===!0),_!==w&&(_=w,jt=!0,is=!0)}if(G.isSkinnedMesh){dt.setOptional(I,G,"bindMatrix"),dt.setOptional(I,G,"bindMatrixInverse");const Bt=G.skeleton;Bt&&(Bt.boneTexture===null&&Bt.computeBoneTexture(),dt.setValue(I,"boneTexture",Bt.boneTexture,R))}G.isBatchedMesh&&(dt.setOptional(I,G,"batchingTexture"),dt.setValue(I,"batchingTexture",G._matricesTexture,R),dt.setOptional(I,G,"batchingIdTexture"),dt.setValue(I,"batchingIdTexture",G._indirectTexture,R),dt.setOptional(I,G,"batchingColorTexture"),G._colorsTexture!==null&&dt.setValue(I,"batchingColorTexture",G._colorsTexture,R));const Qt=q.morphAttributes;if((Qt.position!==void 0||Qt.normal!==void 0||Qt.color!==void 0)&&Ie.update(G,q,mn),(jt||Ce.receiveShadow!==G.receiveShadow)&&(Ce.receiveShadow=G.receiveShadow,dt.setValue(I,"receiveShadow",G.receiveShadow)),Y.isMeshGouraudMaterial&&Y.envMap!==null&&(Zt.envMap.value=be,Zt.flipEnvMap.value=be.isCubeTexture&&be.isRenderTargetTexture===!1?-1:1),Y.isMeshStandardMaterial&&Y.envMap===null&&O.environment!==null&&(Zt.envMapIntensity.value=O.environmentIntensity),jt&&(dt.setValue(I,"toneMappingExposure",y.toneMappingExposure),Ce.needsLights&&Xu(Zt,is),ae&&Y.fog===!0&&pe.refreshFogUniforms(Zt,ae),pe.refreshMaterialUniforms(Zt,Y,X,se,f.state.transmissionRenderTarget[w.id]),Ls.upload(I,Yo(Ce),Zt,R)),Y.isShaderMaterial&&Y.uniformsNeedUpdate===!0&&(Ls.upload(I,Yo(Ce),Zt,R),Y.uniformsNeedUpdate=!1),Y.isSpriteMaterial&&dt.setValue(I,"center",G.center),dt.setValue(I,"modelViewMatrix",G.modelViewMatrix),dt.setValue(I,"normalMatrix",G.normalMatrix),dt.setValue(I,"modelMatrix",G.matrixWorld),Y.isShaderMaterial||Y.isRawShaderMaterial){const Bt=Y.uniformsGroups;for(let Gt=0,Jr=Bt.length;Gt<Jr;Gt++){const li=Bt[Gt];F.update(li,mn),F.bind(li,mn)}}return mn}function Xu(w,O){w.ambientLightColor.needsUpdate=O,w.lightProbe.needsUpdate=O,w.directionalLights.needsUpdate=O,w.directionalLightShadows.needsUpdate=O,w.pointLights.needsUpdate=O,w.pointLightShadows.needsUpdate=O,w.spotLights.needsUpdate=O,w.spotLightShadows.needsUpdate=O,w.rectAreaLights.needsUpdate=O,w.hemisphereLights.needsUpdate=O}function qu(w){return w.isMeshLambertMaterial||w.isMeshToonMaterial||w.isMeshPhongMaterial||w.isMeshStandardMaterial||w.isShadowMaterial||w.isShaderMaterial&&w.lights===!0}this.getActiveCubeFace=function(){return b},this.getActiveMipmapLevel=function(){return T},this.getRenderTarget=function(){return D},this.setRenderTargetTextures=function(w,O,q){we.get(w.texture).__webglTexture=O,we.get(w.depthTexture).__webglTexture=q;const Y=we.get(w);Y.__hasExternalTextures=!0,Y.__autoAllocateDepthBuffer=q===void 0,Y.__autoAllocateDepthBuffer||je.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),Y.__useRenderToTexture=!1)},this.setRenderTargetFramebuffer=function(w,O){const q=we.get(w);q.__webglFramebuffer=O,q.__useDefaultFramebuffer=O===void 0};const Yu=I.createFramebuffer();this.setRenderTarget=function(w,O=0,q=0){D=w,b=O,T=q;let Y=!0,G=null,ae=!1,ue=!1;if(w){const be=we.get(w);if(be.__useDefaultFramebuffer!==void 0)Ae.bindFramebuffer(I.FRAMEBUFFER,null),Y=!1;else if(be.__webglFramebuffer===void 0)R.setupRenderTarget(w);else if(be.__hasExternalTextures)R.rebindTextures(w,we.get(w.texture).__webglTexture,we.get(w.depthTexture).__webglTexture);else if(w.depthBuffer){const Re=w.depthTexture;if(be.__boundDepthTexture!==Re){if(Re!==null&&we.has(Re)&&(w.width!==Re.image.width||w.height!==Re.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");R.setupDepthRenderbuffer(w)}}const Ue=w.texture;(Ue.isData3DTexture||Ue.isDataArrayTexture||Ue.isCompressedArrayTexture)&&(ue=!0);const Fe=we.get(w).__webglFramebuffer;w.isWebGLCubeRenderTarget?(Array.isArray(Fe[O])?G=Fe[O][q]:G=Fe[O],ae=!0):w.samples>0&&R.useMultisampledRTT(w)===!1?G=we.get(w).__webglMultisampledFramebuffer:Array.isArray(Fe)?G=Fe[q]:G=Fe,L.copy(w.viewport),U.copy(w.scissor),N=w.scissorTest}else L.copy(P).multiplyScalar(X).floor(),U.copy(Q).multiplyScalar(X).floor(),N=ve;if(q!==0&&(G=Yu),Ae.bindFramebuffer(I.FRAMEBUFFER,G)&&Y&&Ae.drawBuffers(w,G),Ae.viewport(L),Ae.scissor(U),Ae.setScissorTest(N),ae){const be=we.get(w.texture);I.framebufferTexture2D(I.FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_CUBE_MAP_POSITIVE_X+O,be.__webglTexture,q)}else if(ue){const be=we.get(w.texture),Ue=O;I.framebufferTextureLayer(I.FRAMEBUFFER,I.COLOR_ATTACHMENT0,be.__webglTexture,q,Ue)}else if(w!==null&&q!==0){const be=we.get(w.texture);I.framebufferTexture2D(I.FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_2D,be.__webglTexture,q)}M=-1},this.readRenderTargetPixels=function(w,O,q,Y,G,ae,ue){if(!(w&&w.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let xe=we.get(w).__webglFramebuffer;if(w.isWebGLCubeRenderTarget&&ue!==void 0&&(xe=xe[ue]),xe){Ae.bindFramebuffer(I.FRAMEBUFFER,xe);try{const be=w.texture,Ue=be.format,Fe=be.type;if(!Ke.textureFormatReadable(Ue)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!Ke.textureTypeReadable(Fe)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}O>=0&&O<=w.width-Y&&q>=0&&q<=w.height-G&&I.readPixels(O,q,Y,G,He.convert(Ue),He.convert(Fe),ae)}finally{const be=D!==null?we.get(D).__webglFramebuffer:null;Ae.bindFramebuffer(I.FRAMEBUFFER,be)}}},this.readRenderTargetPixelsAsync=async function(w,O,q,Y,G,ae,ue){if(!(w&&w.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let xe=we.get(w).__webglFramebuffer;if(w.isWebGLCubeRenderTarget&&ue!==void 0&&(xe=xe[ue]),xe){const be=w.texture,Ue=be.format,Fe=be.type;if(!Ke.textureFormatReadable(Ue))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!Ke.textureTypeReadable(Fe))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");if(O>=0&&O<=w.width-Y&&q>=0&&q<=w.height-G){Ae.bindFramebuffer(I.FRAMEBUFFER,xe);const Re=I.createBuffer();I.bindBuffer(I.PIXEL_PACK_BUFFER,Re),I.bufferData(I.PIXEL_PACK_BUFFER,ae.byteLength,I.STREAM_READ),I.readPixels(O,q,Y,G,He.convert(Ue),He.convert(Fe),0);const Ze=D!==null?we.get(D).__webglFramebuffer:null;Ae.bindFramebuffer(I.FRAMEBUFFER,Ze);const tt=I.fenceSync(I.SYNC_GPU_COMMANDS_COMPLETE,0);return I.flush(),await Jo(I,tt,4),I.bindBuffer(I.PIXEL_PACK_BUFFER,Re),I.getBufferSubData(I.PIXEL_PACK_BUFFER,0,ae),I.deleteBuffer(Re),I.deleteSync(tt),ae}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")}},this.copyFramebufferToTexture=function(w,O=null,q=0){w.isTexture!==!0&&(Wn("WebGLRenderer: copyFramebufferToTexture function signature has changed."),O=arguments[0]||null,w=arguments[1]);const Y=Math.pow(2,-q),G=Math.floor(w.image.width*Y),ae=Math.floor(w.image.height*Y),ue=O!==null?O.x:0,xe=O!==null?O.y:0;R.setTexture2D(w,0),I.copyTexSubImage2D(I.TEXTURE_2D,q,0,0,ue,xe,G,ae),Ae.unbindTexture()};const ju=I.createFramebuffer(),Ku=I.createFramebuffer();this.copyTextureToTexture=function(w,O,q=null,Y=null,G=0,ae=null){w.isTexture!==!0&&(Wn("WebGLRenderer: copyTextureToTexture function signature has changed."),Y=arguments[0]||null,w=arguments[1],O=arguments[2],ae=arguments[3]||0,q=null),ae===null&&(G!==0?(Wn("WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels."),ae=G,G=0):ae=0);let ue,xe,be,Ue,Fe,Re,Ze,tt,vt;const pt=w.isCompressedTexture?w.mipmaps[ae]:w.image;if(q!==null)ue=q.max.x-q.min.x,xe=q.max.y-q.min.y,be=q.isBox3?q.max.z-q.min.z:1,Ue=q.min.x,Fe=q.min.y,Re=q.isBox3?q.min.z:0;else{const Qt=Math.pow(2,-G);ue=Math.floor(pt.width*Qt),xe=Math.floor(pt.height*Qt),w.isDataArrayTexture?be=pt.depth:w.isData3DTexture?be=Math.floor(pt.depth*Qt):be=1,Ue=0,Fe=0,Re=0}Y!==null?(Ze=Y.x,tt=Y.y,vt=Y.z):(Ze=0,tt=0,vt=0);const et=He.convert(O.format),Ce=He.convert(O.type);let At;O.isData3DTexture?(R.setTexture3D(O,0),At=I.TEXTURE_3D):O.isDataArrayTexture||O.isCompressedArrayTexture?(R.setTexture2DArray(O,0),At=I.TEXTURE_2D_ARRAY):(R.setTexture2D(O,0),At=I.TEXTURE_2D),I.pixelStorei(I.UNPACK_FLIP_Y_WEBGL,O.flipY),I.pixelStorei(I.UNPACK_PREMULTIPLY_ALPHA_WEBGL,O.premultiplyAlpha),I.pixelStorei(I.UNPACK_ALIGNMENT,O.unpackAlignment);const nt=I.getParameter(I.UNPACK_ROW_LENGTH),mn=I.getParameter(I.UNPACK_IMAGE_HEIGHT),Oi=I.getParameter(I.UNPACK_SKIP_PIXELS),jt=I.getParameter(I.UNPACK_SKIP_ROWS),is=I.getParameter(I.UNPACK_SKIP_IMAGES);I.pixelStorei(I.UNPACK_ROW_LENGTH,pt.width),I.pixelStorei(I.UNPACK_IMAGE_HEIGHT,pt.height),I.pixelStorei(I.UNPACK_SKIP_PIXELS,Ue),I.pixelStorei(I.UNPACK_SKIP_ROWS,Fe),I.pixelStorei(I.UNPACK_SKIP_IMAGES,Re);const dt=w.isDataArrayTexture||w.isData3DTexture,Zt=O.isDataArrayTexture||O.isData3DTexture;if(w.isDepthTexture){const Qt=we.get(w),Bt=we.get(O),Gt=we.get(Qt.__renderTarget),Jr=we.get(Bt.__renderTarget);Ae.bindFramebuffer(I.READ_FRAMEBUFFER,Gt.__webglFramebuffer),Ae.bindFramebuffer(I.DRAW_FRAMEBUFFER,Jr.__webglFramebuffer);for(let li=0;li<be;li++)dt&&(I.framebufferTextureLayer(I.READ_FRAMEBUFFER,I.COLOR_ATTACHMENT0,we.get(w).__webglTexture,G,Re+li),I.framebufferTextureLayer(I.DRAW_FRAMEBUFFER,I.COLOR_ATTACHMENT0,we.get(O).__webglTexture,ae,vt+li)),I.blitFramebuffer(Ue,Fe,ue,xe,Ze,tt,ue,xe,I.DEPTH_BUFFER_BIT,I.NEAREST);Ae.bindFramebuffer(I.READ_FRAMEBUFFER,null),Ae.bindFramebuffer(I.DRAW_FRAMEBUFFER,null)}else if(G!==0||w.isRenderTargetTexture||we.has(w)){const Qt=we.get(w),Bt=we.get(O);Ae.bindFramebuffer(I.READ_FRAMEBUFFER,ju),Ae.bindFramebuffer(I.DRAW_FRAMEBUFFER,Ku);for(let Gt=0;Gt<be;Gt++)dt?I.framebufferTextureLayer(I.READ_FRAMEBUFFER,I.COLOR_ATTACHMENT0,Qt.__webglTexture,G,Re+Gt):I.framebufferTexture2D(I.READ_FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_2D,Qt.__webglTexture,G),Zt?I.framebufferTextureLayer(I.DRAW_FRAMEBUFFER,I.COLOR_ATTACHMENT0,Bt.__webglTexture,ae,vt+Gt):I.framebufferTexture2D(I.DRAW_FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_2D,Bt.__webglTexture,ae),G!==0?I.blitFramebuffer(Ue,Fe,ue,xe,Ze,tt,ue,xe,I.COLOR_BUFFER_BIT,I.NEAREST):Zt?I.copyTexSubImage3D(At,ae,Ze,tt,vt+Gt,Ue,Fe,ue,xe):I.copyTexSubImage2D(At,ae,Ze,tt,Ue,Fe,ue,xe);Ae.bindFramebuffer(I.READ_FRAMEBUFFER,null),Ae.bindFramebuffer(I.DRAW_FRAMEBUFFER,null)}else Zt?w.isDataTexture||w.isData3DTexture?I.texSubImage3D(At,ae,Ze,tt,vt,ue,xe,be,et,Ce,pt.data):O.isCompressedArrayTexture?I.compressedTexSubImage3D(At,ae,Ze,tt,vt,ue,xe,be,et,pt.data):I.texSubImage3D(At,ae,Ze,tt,vt,ue,xe,be,et,Ce,pt):w.isDataTexture?I.texSubImage2D(I.TEXTURE_2D,ae,Ze,tt,ue,xe,et,Ce,pt.data):w.isCompressedTexture?I.compressedTexSubImage2D(I.TEXTURE_2D,ae,Ze,tt,pt.width,pt.height,et,pt.data):I.texSubImage2D(I.TEXTURE_2D,ae,Ze,tt,ue,xe,et,Ce,pt);I.pixelStorei(I.UNPACK_ROW_LENGTH,nt),I.pixelStorei(I.UNPACK_IMAGE_HEIGHT,mn),I.pixelStorei(I.UNPACK_SKIP_PIXELS,Oi),I.pixelStorei(I.UNPACK_SKIP_ROWS,jt),I.pixelStorei(I.UNPACK_SKIP_IMAGES,is),ae===0&&O.generateMipmaps&&I.generateMipmap(At),Ae.unbindTexture()},this.copyTextureToTexture3D=function(w,O,q=null,Y=null,G=0){return w.isTexture!==!0&&(Wn("WebGLRenderer: copyTextureToTexture3D function signature has changed."),q=arguments[0]||null,Y=arguments[1]||null,w=arguments[2],O=arguments[3],G=arguments[4]||0),Wn('WebGLRenderer: copyTextureToTexture3D function has been deprecated. Use "copyTextureToTexture" instead.'),this.copyTextureToTexture(w,O,q,Y,G)},this.initRenderTarget=function(w){we.get(w).__webglFramebuffer===void 0&&R.setupRenderTarget(w)},this.initTexture=function(w){w.isCubeTexture?R.setTextureCube(w,0):w.isData3DTexture?R.setTexture3D(w,0):w.isDataArrayTexture||w.isCompressedArrayTexture?R.setTexture2DArray(w,0):R.setTexture2D(w,0),Ae.unbindTexture()},this.resetState=function(){b=0,T=0,D=null,Ae.reset(),ct.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return 2e3}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;const t=this.getContext();t.drawingBufferColorspace=Qe._getDrawingBufferColorSpace(e),t.unpackColorSpace=Qe._getUnpackColorSpace()}}function Cn(i,e,t,n=1,s=1){const r=document.createElement("canvas");r.width=i,r.height=e;const a=r.getContext("2d");a.imageSmoothingEnabled=!1,t(a,i,e);const l=new Pl(r);return l.magFilter=1003,l.minFilter=1003,l.generateMipmaps=!1,l.colorSpace=Ot,(n>1||s>1)&&(l.wrapS=1e3,l.wrapT=1e3,l.repeat.set(n,s)),l.needsUpdate=!0,l}function Wd(){return Cn(32,32,i=>{const e=["#7d563c","#744e36","#865e43","#6e4932"];for(let t=0;t<4;t++){const n=t*8;i.fillStyle=e[t],i.fillRect(0,n,32,8),i.fillStyle="rgba(255, 234, 196, 0.16)",i.fillRect(2,n+1,26,1),i.fillStyle="rgba(28, 16, 10, 0.34)",i.fillRect(0,n+7,32,1);const s=t%2*16+6;i.fillStyle="#4a2e1d",i.fillRect(s,n,1,8),i.fillStyle="#362014",i.fillRect((s+2)%32,n+2,1,1),i.fillRect((s+2)%32,n+5,1,1)}},11,6)}function Xd(){return Cn(64,32,i=>{i.fillStyle="#40364c",i.fillRect(0,0,64,20);const e=["#574a66","#4e425c","#615372","#493e56"];for(let t=0;t<4;t++){const n=t*5,s=t%2*8;for(let r=0;r<5;r++){const a=(r*16+s)%64;i.fillStyle=e[(t*3+r)%e.length],i.fillRect(a,n,15,4),i.fillStyle="rgba(255,240,215,0.12)",i.fillRect(a,n,15,1)}}i.fillStyle="#8c5e3c",i.fillRect(0,20,64,2),i.fillStyle="#69442b",i.fillRect(0,22,64,10);for(let t=0;t<64;t+=8)i.fillStyle="#4a2d1b",i.fillRect(t,22,1,10),i.fillStyle="rgba(255,224,180,0.14)",i.fillRect(t+1,22,1,10)},6,1)}function qd(){return Cn(64,40,(i,e,t)=>{i.fillStyle="#9c2c3f",i.fillRect(0,0,e,t),i.strokeStyle="#f5cb62",i.lineWidth=2,i.strokeRect(3,3,e-6,t-6),i.strokeStyle="#c43e52",i.strokeRect(6,6,e-12,t-12),i.fillStyle="#f7d576";for(let n=-7;n<=7;n++){const s=7-Math.abs(n);i.fillRect(e/2-s,t/2+n,s*2,1)}i.fillStyle="#b53449";for(let n=-4;n<=4;n++){const s=4-Math.abs(n);i.fillRect(e/2-s,t/2+n,s*2,1)}i.fillStyle="#ffe28e";for(let n=2;n<e-2;n+=4)i.fillRect(n,0,2,2),i.fillRect(n,t-2,2,2)})}function Lr(i,e,t){return Cn(48,48,(n,s,r)=>{n.fillStyle="#7a5034",n.fillRect(0,0,s,r),n.fillStyle="#9c6a48",n.fillRect(1,1,s-2,2),n.fillStyle=i,n.fillRect(4,4,s-8,r-8),n.fillStyle=e;for(let a=5;a<r-5;a+=2)for(let l=5+(a%4===1?0:1);l<s-5;l+=3)n.fillRect(l,a,1,1);n.strokeStyle=t,n.lineWidth=1,n.strokeRect(6.5,6.5,s-13,r-13)})}function Yd(i,e){return Cn(32,48,t=>{if(t.fillStyle="#1b1524",t.fillRect(0,0,32,48),t.fillStyle=i,t.fillRect(2,2,28,6),t.fillStyle="#fff5d6",t.fillRect(5,4,22,2),t.fillStyle="#0c0910",t.fillRect(3,10,26,18),t.fillStyle=e==="duel"?"#241838":"#102430",t.fillRect(4,11,24,16),e==="duel")t.fillStyle="#ff6d59",t.fillRect(7,17,5,7),t.fillStyle="#85d6ff",t.fillRect(20,17,5,7),t.fillStyle="#ffe585",t.fillRect(14,18,4,3);else{const n=["#7ef4ff","#ff74a4","#ffe578"];for(let s=0;s<12;s++){const r=s/12*Math.PI*2,a=16+Math.round(Math.cos(r)*6),l=19+Math.round(Math.sin(r)*5);t.fillStyle=n[s%3],t.fillRect(a,l,2,2)}t.fillStyle="#ffffff",t.fillRect(15,18,2,2)}t.fillStyle="#332842",t.fillRect(2,30,28,5),t.fillStyle="#ff5757",t.fillRect(7,31,3,3),t.fillStyle="#ffd562",t.fillRect(18,32,2,2),t.fillStyle="#5ee6a0",t.fillRect(22,32,2,2),t.fillStyle="#2a2136",t.fillRect(10,38,12,7),t.fillStyle=i,t.fillRect(13,40,2,3),t.fillRect(17,40,2,3)})}function mo(i){return Cn(48,36,e=>{e.fillStyle="#3c3442",e.fillRect(0,0,48,36),e.fillStyle="#5c402c",e.fillRect(0,2,48,5),e.fillStyle="#2a2330";for(let n=8;n<36;n+=6)e.fillRect(0,n,48,1);e.fillStyle="#120b10",e.fillRect(10,12,28,24),e.fillStyle="#5a321e",e.fillRect(14,30,20,4);const t=i===0?0:1;e.fillStyle="#d93829",e.fillRect(14,20-t,20,11+t),e.fillStyle="#ff8c2c",e.fillRect(16+t,17,16-t,13),e.fillStyle="#ffd85c",e.fillRect(19,21-t,10,9),e.fillStyle="#fff9d6",e.fillRect(22-t,25,4,5)})}function Ir(i){return Cn(32,32,e=>{i==="revolver"?(e.fillStyle="#140f17",e.fillRect(7,7,18,18),e.fillStyle="#5a6375",e.fillRect(8,8,16,16),e.fillStyle="#9aa6ba",e.fillRect(9,9,14,2),[[16,11],[20,13],[20,18],[16,20],[12,18],[12,13]].forEach(([n,s],r)=>{e.fillStyle=r===0?"#ff5e4d":"#f2c15a",e.fillRect(n-1,s-1,3,3)}),e.fillStyle="#140f17",e.fillRect(15,15,2,2)):i==="jokers"?(e.fillStyle="#140f17",e.fillRect(4,5,13,19),e.fillStyle="#fbf4e4",e.fillRect(5,6,11,17),e.fillStyle="#d12438",e.fillRect(7,8,2,4),e.fillRect(8,13,5,5),e.fillStyle="#140f17",e.fillRect(15,8,13,19),e.fillStyle="#fbf4e4",e.fillRect(16,9,11,17),e.fillStyle="#1e7a56",e.fillRect(18,11,2,4),e.fillRect(19,16,5,5)):i==="board"?(e.fillStyle="#5c3c28",e.fillRect(2,4,28,24),e.fillStyle="#2d2018",e.fillRect(4,6,24,20),e.fillStyle="#f2d9a0",e.fillRect(6,8,9,11),e.fillStyle="#ffd25a",e.fillRect(17,9,9,7),e.fillStyle="#d94848",e.fillRect(10,8,2,2),e.fillRect(21,9,2,2)):(e.fillStyle="#c89b3c",e.fillRect(6,2,20,28),e.fillStyle="#6eb8d6",e.fillRect(9,5,14,22),e.fillStyle="#c9f3ff",e.fillRect(11,7,3,10),e.fillRect(15,10,2,6))})}function jd(){return Cn(16,16,i=>{for(let e=0;e<16;e++)for(let t=0;t<16;t++){const n=(t-7.5)/7,s=(e-7.5)/5.5,r=n*n+s*s;r<.6?(i.fillStyle="rgba(8, 5, 12, 0.52)",i.fillRect(t,e,1,1)):r<1&&(i.fillStyle="rgba(8, 5, 12, 0.25)",i.fillRect(t,e,1,1))}})}const Us=[{head:"#d98236",face:"#fae6c3",ear:"#b86220",cloak:"#a82c38",trim:"#f2c15a",eye:"#140f17"},{head:"#2b2638",face:"#3e364f",ear:"#574a70",cloak:"#2c5c4a",trim:"#66f0b0",eye:"#ffd954"},{head:"#f0e8da",face:"#ffffff",ear:"#d1c4b2",cloak:"#352a45",trim:"#c592ff",eye:"#ff5c5c"},{head:"#50c482",face:"#7aeaa8",ear:"#349660",cloak:"#29486b",trim:"#82d8ff",eye:"#140f17"},{head:"#e35d3b",face:"#ffd9b8",ear:"#b33c22",cloak:"#3b2e2a",trim:"#ff9a3c",eye:"#140f17"},{head:"#e8c49a",face:"#f7dec0",ear:"#3a3240",cloak:"#2e3c5e",trim:"#6ad8ff",eye:"#140f17"},{head:"#62b856",face:"#92e07c",ear:"#418a3a",cloak:"#6b3e26",trim:"#f4c752",eye:"#140f17"},{head:"#a87ce6",face:"#d8c2ff",ear:"#7848b8",cloak:"#21192e",trim:"#ff75a8",eye:"#ffe878"}],go=new Map;function _o(i,e){const t=(i%Us.length+Us.length)%Us.length,n=e%4,s=`${t}_${n}`,r=go.get(s);if(r)return r;const a=Us[t],l=Cn(20,24,o=>{const c=n===1?1:0,d=n===2?-1:n===3?1:0,h=-d,u=(p,m,x,g,f)=>{o.fillStyle=f,o.fillRect(p,m,x,g)};u(4,2+c,3,3,"#140f17"),u(13,2+c,3,3,"#140f17"),u(5,3+c,2,2,a.ear),u(13,3+c,2,2,a.ear),u(4,4+c,12,9,"#140f17"),u(5,5+c,10,7,a.head),u(6,7+c,8,5,a.face),t===5?(u(5,7+c,10,3,"#140f17"),u(6,8+c,3,1,"#78e6ff"),u(11,8+c,3,1,"#78e6ff")):(u(6,8+c,2,2,a.eye),u(12,8+c,2,2,a.eye),u(6,8+c,1,1,"#ffffff"),u(12,8+c,1,1,"#ffffff")),u(4,13+c,12,7,"#140f17"),u(5,14+c,10,5,a.cloak),u(5,14+c,10,1,a.trim),u(9,15+c,2,4,a.trim),u(3,14+c+(d>0?1:0),2,4,"#140f17"),u(15,14+c+(h>0?1:0),2,4,"#140f17"),u(5,20+Math.min(0,d),4,3,"#140f17"),u(6,20+Math.min(0,d),2,2,"#5c3c28"),u(11,20+Math.min(0,h),4,3,"#140f17"),u(12,20+Math.min(0,h),2,2,"#5c3c28")});return go.set(s,l),l}const ti=2048;class Kd{constructor(e){j(this,"inst");j(this,"slots");j(this,"cursor",0);j(this,"dummy",new xt);j(this,"tmpColor",new Oe);j(this,"rings",[]);j(this,"bolts",[]);j(this,"scene");j(this,"spellLight");j(this,"lightLife",0);j(this,"lightMax",.4);j(this,"lightPeak",0);j(this,"ambientIndices",[]);this.scene=e;const t=new Tt(.14,.14,.14),n=new rn({color:16777215,transparent:!0,opacity:.95});this.inst=new wl(t,n,ti),this.inst.instanceMatrix.setUsage(35048),this.inst.frustumCulled=!1,this.slots=Array.from({length:ti},()=>({active:!1,x:0,y:-99,z:0,vx:0,vy:0,vz:0,g:0,drag:.96,life:0,maxLife:1,size:1,bounce:0,spin:!1,r:1,gr:1,b:1})),this.dummy.position.set(0,-99,0),this.dummy.scale.set(0,0,0),this.dummy.updateMatrix();for(let s=0;s<ti;s++)this.inst.setMatrixAt(s,this.dummy.matrix),this.inst.setColorAt(s,this.tmpColor.setHex(16777215));e.add(this.inst),this.spellLight=new $n(16758876,0,12,1.6),this.spellLight.position.set(0,2.2,0),e.add(this.spellLight);for(let s=0;s<36;s++){const r=this.alloc();this.ambientIndices.push(r);const a=this.slots[r];a.active=!0,a.x=(Math.random()-.5)*16,a.y=.3+Math.random()*4.2,a.z=(Math.random()-.5)*9.5,a.vx=(Math.random()-.5)*.25,a.vy=.18+Math.random()*.28,a.vz=(Math.random()-.5)*.2,a.maxLife=9999,a.size=s<12?.65:.42;const l=s<12?16754764:16770224;this.tmpColor.setHex(l),a.r=this.tmpColor.r,a.gr=this.tmpColor.g,a.b=this.tmpColor.b}}alloc(){for(let t=0;t<64;t++){const n=this.cursor;if(this.cursor=(this.cursor+1)%ti,this.slots[n].maxLife<9e3&&!this.slots[n].active)return n}for(;this.slots[this.cursor].maxLife>=9e3;)this.cursor=(this.cursor+1)%ti;const e=this.cursor;return this.cursor=(this.cursor+1)%ti,e}emit(e){const t=this.alloc(),n=this.slots[t];n.active=!0,n.x=e.x,n.y=e.y,n.z=e.z,n.vx=e.vx,n.vy=e.vy,n.vz=e.vz,n.g=e.g??-9.5,n.drag=e.drag??.96,n.life=0,n.maxLife=e.maxLife,n.size=e.size??1,n.bounce=e.bounce??0,n.spin=e.spin??!1,this.tmpColor.setHex(e.color),n.r=this.tmpColor.r,n.gr=this.tmpColor.g,n.b=this.tmpColor.b}flashLight(e,t,n,s,r,a){this.spellLight.color.setHex(s),this.spellLight.position.set(e,t,n),this.lightPeak=r,this.lightMax=a,this.lightLife=a}addFloorRing(e,t,n,s,r,a=!0,l=0){const o=new $i(.76,1,a?8:20),c=new rn({color:n,side:2,transparent:!0,opacity:.9}),d=new Ve(o,c);d.rotation.x=-Math.PI/2,d.position.set(e,.06,t),d.scale.set(.25,.25,1),this.scene.add(d),this.rings.push({mesh:d,life:0,maxLife:r,maxScale:s,rotSpeed:l})}spawnFootstepDust(e,t){for(let n=0;n<3;n++)this.emit({x:e+(Math.random()-.5)*.28,y:.08,z:t+(Math.random()-.5)*.2,vx:(Math.random()-.5)*.8,vy:.6+Math.random()*.7,vz:(Math.random()-.5)*.8,g:-1.5,drag:.9,maxLife:.32+Math.random()*.16,size:.65,color:14271136})}spawnDashBurst(e,t){this.addFloorRing(e,t,9367807,1.15,.28,!0,2.5);for(let n=0;n<12;n++){const s=Math.random()*Math.PI*2;this.emit({x:e,y:.35+Math.random()*.5,z:t,vx:Math.cos(s)*(1.2+Math.random()*2.2),vy:.8+Math.random()*1.6,vz:Math.sin(s)*(1.2+Math.random()*2.2),g:-4,drag:.92,maxLife:.3+Math.random()*.2,size:.85,color:n%2===0?16777215:7923455})}}spawnDanmakuPreview(e,t){this.flashLight(e,1.6,t,7006463,9,.55),this.addFloorRing(e,t,7006463,3.2,.6,!1,4);const n=[7926015,16740518,16770155,12092159];for(let s=0;s<64;s++){const r=s/16*Math.PI*2+s*.14,a=2.4+s%4*1.15;this.emit({x:e,y:.75,z:t,vx:Math.cos(r)*a,vy:.2,vz:Math.sin(r)*a,g:0,drag:.992,maxLife:1.15,size:1.1,color:n[s%n.length]})}}castSpell(e,t,n){switch(e){case"FireBurst":{this.flashLight(t,1.6,n,16742958,14,.55),this.addFloorRing(t,n,16747566,2.2,.42,!1);const s=[16774850,16762954,16739878,14233124];for(let r=0;r<42;r++){const a=Math.random()*Math.PI*2,l=1+Math.random()*3.8;this.emit({x:t+(Math.random()-.5)*.4,y:.25+Math.random()*.4,z:n+(Math.random()-.5)*.4,vx:Math.cos(a)*l,vy:2.4+Math.random()*4.4,vz:Math.sin(a)*l,g:r<16?1.5:-9,drag:.94,maxLife:.45+Math.random()*.45,size:r<14?1.5:.9,bounce:.4,color:s[r%s.length]})}break}case"Lightning":{this.flashLight(t,2.8,n,9368319,18,.36),this.addFloorRing(t,n,9368319,2.1,.36,!0);const s=[];for(let o=0;o<=9;o++){const c=o/9,d=o===0||o===9?0:.7;s.push(new z(t+(Math.random()-.5)*d,7.5*(1-c)+.15,n+(Math.random()-.5)*d))}const r=new on().setFromPoints(s),a=new Ra({color:12122367,transparent:!0,opacity:1}),l=new Cl(r,a);this.scene.add(l),this.bolts.push({line:l,life:0,maxLife:.35});for(let o=0;o<28;o++){const c=Math.random()*Math.PI*2,d=2+Math.random()*4.2;this.emit({x:t,y:.4,z:n,vx:Math.cos(c)*d,vy:2+Math.random()*3.8,vz:Math.sin(c)*d,g:-13,drag:.94,maxLife:.35+Math.random()*.28,size:.85,bounce:.55,color:o%2===0?16777215:7137535})}break}case"FrostNova":{this.flashLight(t,1.4,n,7133439,11,.55),this.addFloorRing(t,n,9629951,3,.55,!0,1.4),this.addFloorRing(t,n,16777215,1.9,.4,!0,-2);for(let s=0;s<32;s++){const r=s/32*Math.PI*2,a=2.6+Math.random()*2.4;this.emit({x:t,y:.35,z:n,vx:Math.cos(r)*a,vy:1+Math.random()*2.2,vz:Math.sin(r)*a,g:-5.5,drag:.93,maxLife:.55+Math.random()*.3,size:1.15,bounce:.3,color:s%3===0?16777215:7529215})}break}case"SwordSlash":{this.flashLight(t,1.4,n,16769154,12,.32),this.addFloorRing(t,n,16769154,2,.3,!1);for(let s=0;s<34;s++){const r=s/34*2-1,a=s%2===0?1:-1;this.emit({x:t+r*1.4,y:.9+r*a*.7,z:n+(Math.random()-.5)*.3,vx:r*3.2,vy:1.6+Math.random()*2,vz:(Math.random()-.5)*2.4,g:-10,drag:.92,maxLife:.3+Math.random()*.25,size:s%3===0?1.3:.85,bounce:.45,color:s%3===0?16777215:16760402})}break}case"MagicCircle":{this.flashLight(t,1.5,n,13208319,12,.85),this.addFloorRing(t,n,13208319,2.4,.95,!0,3.2),this.addFloorRing(t,n,16777215,1.6,.8,!0,-4);for(let s=0;s<30;s++){const r=s/30*Math.PI*2;this.emit({x:t+Math.cos(r)*1.4,y:.12,z:n+Math.sin(r)*1.4,vx:0,vy:2.2+Math.random()*2.6,vz:0,g:.5,drag:.97,maxLife:.65+Math.random()*.35,size:.95,color:s%2===0?14264575:16777215})}break}case"CoinRain":{this.flashLight(t,2,n,16765530,9,.6);for(let s=0;s<36;s++){const r=Math.random()*Math.PI*2,a=1+Math.random()*3;this.emit({x:t+(Math.random()-.5)*1.2,y:1.6+Math.random()*1.5,z:n+(Math.random()-.5)*1.2,vx:Math.cos(r)*a,vy:2.5+Math.random()*3.2,vz:Math.sin(r)*a,g:-13.5,drag:.99,maxLife:1.15+Math.random()*.45,size:1.15,bounce:.58,spin:!0,color:s%3===0?16774584:16106818})}break}case"PixelNuke":{this.flashLight(t,2.2,n,16749624,22,.72),this.addFloorRing(t,n,16739894,4.2,.62,!1),this.addFloorRing(t,n,16773298,2.8,.45,!0,3);const s=[16777215,16770162,16747564,15218732,6037546];for(let r=0;r<80;r++){const a=Math.random()*Math.PI*2,l=1.4+Math.random()*6.4;this.emit({x:t,y:.35,z:n,vx:Math.cos(a)*l,vy:2.8+Math.random()*6.5,vz:Math.sin(a)*l,g:r<24?-3:-12.5,drag:.94,maxLife:.55+Math.random()*.6,size:r<24?1.8:1,bounce:.5,color:s[r%s.length]})}break}default:{this.flashLight(t,1.8,n,16752328,8,.45);const s=[16739211,16765286,6746288,7002367,13208319,16774622];for(let r=0;r<42;r++){const a=Math.random()*Math.PI*2,l=1.2+Math.random()*3.4;this.emit({x:t,y:.9,z:n,vx:Math.cos(a)*l,vy:3+Math.random()*3.8,vz:Math.sin(a)*l,g:-7.5,drag:.96,maxLife:.95+Math.random()*.5,size:1,bounce:.35,spin:!0,color:s[r%s.length]})}break}}}step(e,t){if(this.lightLife>0){this.lightLife=Math.max(0,this.lightLife-e);const s=this.lightLife/this.lightMax;this.spellLight.intensity=this.lightPeak*s*s}else this.spellLight.intensity=0;let n=!1;for(let s=0;s<ti;s++){const r=this.slots[s];if(!r.active)continue;if(n=!0,r.maxLife>=9e3){r.x+=(r.vx+Math.sin(t*.9+s)*.16)*e,r.y+=r.vy*e,r.z+=r.vz*e,r.y>4.6&&(r.y=.25,r.x=(Math.random()-.5)*16,r.z=(Math.random()-.5)*9.5);const o=.55+.45*Math.sin(t*2.5+s*1.7);this.dummy.position.set(r.x,r.y,r.z),this.dummy.rotation.set(0,0,0),this.dummy.scale.setScalar(r.size*o),this.dummy.updateMatrix(),this.inst.setMatrixAt(s,this.dummy.matrix),this.inst.setColorAt(s,this.tmpColor.setRGB(r.r,r.gr,r.b));continue}if(r.life+=e,r.life>=r.maxLife){r.active=!1,this.dummy.position.set(0,-99,0),this.dummy.scale.set(0,0,0),this.dummy.updateMatrix(),this.inst.setMatrixAt(s,this.dummy.matrix);continue}const a=r.life/r.maxLife;r.vx*=r.drag,r.vz*=r.drag,r.vy=r.vy*r.drag+r.g*e,r.x+=r.vx*e,r.y+=r.vy*e,r.z+=r.vz*e,r.y<.07&&(r.y=.07,r.bounce>0&&Math.abs(r.vy)>.6?(r.vy=Math.abs(r.vy)*r.bounce,r.vx*=.8,r.vz*=.8):r.vy=0);const l=r.size*(a>.65?(1-a)/.35:1);this.dummy.position.set(r.x,r.y,r.z),r.spin?this.dummy.rotation.set(t*8+s,t*12+s,0):this.dummy.rotation.set(0,0,0),this.dummy.scale.setScalar(Math.max(.01,l)),this.dummy.updateMatrix(),this.inst.setMatrixAt(s,this.dummy.matrix),this.inst.setColorAt(s,this.tmpColor.setRGB(r.r,r.gr,r.b))}n&&(this.inst.instanceMatrix.needsUpdate=!0,this.inst.instanceColor&&(this.inst.instanceColor.needsUpdate=!0));for(let s=this.rings.length-1;s>=0;s--){const r=this.rings[s];if(r.life+=e,r.life>=r.maxLife){this.scene.remove(r.mesh),r.mesh.geometry.dispose(),r.mesh.material.dispose(),this.rings.splice(s,1);continue}const a=r.life/r.maxLife,l=1-(1-a)*(1-a),o=.25+(r.maxScale-.25)*l;r.mesh.scale.set(o,o,1),r.mesh.rotation.z+=r.rotSpeed*e,r.mesh.material.opacity=Math.max(0,(1-a)*.92)}for(let s=this.bolts.length-1;s>=0;s--){const r=this.bolts[s];if(r.life+=e,r.life>=r.maxLife){this.scene.remove(r.line),r.line.geometry.dispose(),r.line.material.dispose(),this.bolts.splice(s,1);continue}r.line.material.opacity=1-r.life/r.maxLife}}}function $d(i,e){if(i==="liars"){const t=[[-6.4,-.25,3],[-3.2,-.25,2],[-4.8,1.05,1],[-4.8,-1.55,0],[-6.05,.9,3],[-3.55,.9,2]];return t[e%t.length]}if(i==="doudizhu"){const t=[[3.25,0,3],[6.35,0,2],[4.8,-1.5,0]];return t[e%t.length]}if(i==="duel"){const t=[[6.3,-2.95,1],[7.3,-2.95,1]];return t[e%t.length]}if(i==="firepower"){const t=[[-1.45,-.35,3],[1.45,-.35,2],[-.65,.9,1],[.65,.9,1]];return t[e%t.length]}return[0,1.8,1]}const Jd=`
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`,Zd=`
uniform sampler2D tDiffuse;
uniform vec2 uTexel;
uniform float uTime;
uniform float uTrauma;
varying vec2 vUv;

void main() {
  vec2 uv = vUv;

  // Tilt-Shift Depth-of-Field: razor sharp across mid-plane (y ~ 0.48), dreamy HD-2D blur on far wall & near edge
  float distFromFocus = abs(uv.y - 0.49);
  float dofAmount = smoothstep(0.18, 0.50, distFromFocus) * 2.4;

  // Subtle chromatic kick during heavy hit-stop trauma
  float ca = uTrauma * 0.0045;
  vec3 centerCol = vec3(
    texture2D(tDiffuse, uv + vec2(ca, 0.0)).r,
    texture2D(tDiffuse, uv).g,
    texture2D(tDiffuse, uv - vec2(ca, 0.0)).b
  );

  // 8-tap lightweight DoF + selective bright-pass warm Bloom
  vec3 blurCol = centerCol;
  vec3 bloom = vec3(0.0);
  if (dofAmount > 0.02) {
    vec2 o1 = uTexel * dofAmount;
    vec2 o2 = uTexel * dofAmount * 1.7;
    vec3 s0 = texture2D(tDiffuse, uv + vec2( o1.x,  o1.y)).rgb;
    vec3 s1 = texture2D(tDiffuse, uv + vec2(-o1.x,  o1.y)).rgb;
    vec3 s2 = texture2D(tDiffuse, uv + vec2( o1.x, -o1.y)).rgb;
    vec3 s3 = texture2D(tDiffuse, uv + vec2(-o1.x, -o1.y)).rgb;
    vec3 s4 = texture2D(tDiffuse, uv + vec2( o2.x,  0.0 )).rgb;
    vec3 s5 = texture2D(tDiffuse, uv + vec2(-o2.x,  0.0 )).rgb;
    vec3 s6 = texture2D(tDiffuse, uv + vec2( 0.0,   o2.y)).rgb;
    vec3 s7 = texture2D(tDiffuse, uv + vec2( 0.0,  -o2.y)).rgb;
    blurCol = (centerCol * 2.0 + s0 + s1 + s2 + s3 + (s4 + s5 + s6 + s7) * 0.65) / 8.6;
  }

  // Warm pixel-art bloom on bright lights / fire / arcade screens / spells
  vec2 bOff = uTexel * 3.0;
  vec3 b0 = texture2D(tDiffuse, uv + vec2( bOff.x, 0.0)).rgb;
  vec3 b1 = texture2D(tDiffuse, uv + vec2(-bOff.x, 0.0)).rgb;
  vec3 b2 = texture2D(tDiffuse, uv + vec2(0.0,  bOff.y)).rgb;
  vec3 b3 = texture2D(tDiffuse, uv + vec2(0.0, -bOff.y)).rgb;
  vec3 avgB = (centerCol + b0 + b1 + b2 + b3) * 0.2;
  float luma = dot(avgB, vec3(0.299, 0.587, 0.114));
  bloom = avgB * smoothstep(0.68, 1.12, luma) * 0.34;

  vec3 col = mix(centerCol, blurCol, clamp(dofAmount * 0.45, 0.0, 0.72)) + bloom;

  // Bright, lively indoor arcade hall color grading + gentle edge vignette
  vec2 vigUv = (uv - 0.5) * vec2(1.05, 1.12);
  float vig = 1.0 - smoothstep(0.58, 1.08, dot(vigUv, vigUv)) * 0.18;
  col *= vig;
  col = pow(max(col, vec3(0.0)), vec3(0.92)); // crisp warm indoor lift

  gl_FragColor = vec4(col, 1.0);
}
`;class Qd{constructor(e,t){j(this,"container");j(this,"labelsLayer");j(this,"cb");j(this,"renderer");j(this,"scene");j(this,"camera");j(this,"rt");j(this,"postScene");j(this,"postCam");j(this,"postMat");j(this,"vfx");j(this,"hearthLight");j(this,"hearthMesh");j(this,"hearthTex0");j(this,"hearthTex1");j(this,"shadowTex");j(this,"stations",[]);j(this,"barrels",[]);j(this,"actors",new Map);j(this,"myId","");j(this,"currentRoomMode","LiarsDeck");j(this,"isRoomPlaying",!1);j(this,"onlineCount",1);j(this,"tables",[]);j(this,"myTableId",null);j(this,"mySeatIdx",null);j(this,"seatGraceTimer",0);j(this,"moveOutAccum",0);j(this,"keys",new Set);j(this,"joyX",0);j(this,"joyY",0);j(this,"waypoint",null);j(this,"waypointMesh");j(this,"nearestStation",null);j(this,"nearestFriend",null);j(this,"rafId",0);j(this,"lastNow",0);j(this,"elapsed",0);j(this,"hitStopTimer",0);j(this,"cameraTrauma",0);j(this,"lastNetSend",0);j(this,"lastSentMoving",!1);j(this,"disposed",!1);j(this,"BOUND_X",9.2);j(this,"BOUND_Z_MIN",-4.5);j(this,"BOUND_Z_MAX",4.5);j(this,"keyDownHandler");j(this,"keyUpHandler");j(this,"pointerDownHandler");this.container=e,this.cb=t;const n=1160,s=584;this.renderer=new Vd({antialias:!1,alpha:!1,powerPreference:"high-performance"}),this.renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5)),this.renderer.setSize(n,s,!1),this.renderer.shadowMap.enabled=!0,this.renderer.shadowMap.type=2,this.renderer.outputColorSpace=Ot,this.renderer.toneMapping=4,this.renderer.toneMappingExposure=1.32,this.renderer.domElement.className="hd2d-canvas",this.container.innerHTML="",this.container.appendChild(this.renderer.domElement),this.labelsLayer=document.createElement("div"),this.labelsLayer.className="hd2d-labels-layer",this.container.appendChild(this.labelsLayer),this.scene=new Ea,this.scene.background=new Oe(2300715),this.scene.fog=new gr(2497839,.008),this.camera=new Wt(35,n/s,.2,65),this.camera.position.set(0,9.6,12.2),this.camera.lookAt(0,.4,-.5);const r=Math.round(n*Math.min(window.devicePixelRatio||1,1.5)),a=Math.round(s*Math.min(window.devicePixelRatio||1,1.5));this.rt=new Un(r,a,{minFilter:1006,magFilter:1006}),this.postScene=new Ea,this.postCam=new Sr(-1,1,1,-1,0,1),this.postMat=new Rn({vertexShader:Jd,fragmentShader:Zd,uniforms:{tDiffuse:{value:this.rt.texture},uTexel:{value:new Xe(1/r,1/a)},uTime:{value:0},uTrauma:{value:0}}});const l=new Ve(new $t(2,2),this.postMat);this.postScene.add(l),this.shadowTex=jd(),this.vfx=new Kd(this.scene),this.buildTavernWorld(),this.buildWaypointRing(),this.keyDownHandler=o=>this.onKeyDown(o),this.keyUpHandler=o=>this.onKeyUp(o),this.pointerDownHandler=o=>this.onCanvasClick(o),window.addEventListener("keydown",this.keyDownHandler),window.addEventListener("keyup",this.keyUpHandler),this.renderer.domElement.addEventListener("pointerdown",this.pointerDownHandler),this.lastNow=performance.now(),this.rafId=requestAnimationFrame(o=>this.loop(o))}buildTavernWorld(){const e=new Bl(16773596,1.25);this.scene.add(e);const t=new Il(16774885,7033466,1.35);this.scene.add(t);for(const h of[-5.2,0,5.2]){const u=new $n(16769197,9.5,22,.85);u.position.set(h,5.4,.8),this.scene.add(u)}const n=new Nl(16774626,1.25);n.position.set(-5,14,9),n.castShadow=!0,n.shadow.mapSize.set(1024,1024),n.shadow.camera.near=2,n.shadow.camera.far=34,n.shadow.camera.left=-13,n.shadow.camera.right=13,n.shadow.camera.top=9,n.shadow.camera.bottom=-9,n.shadow.bias=-.001,this.scene.add(n);const s=new Ve(new $t(23,12.5),new Dt({map:Wd(),roughness:.82,metalness:.04}));s.rotation.x=-Math.PI/2,s.receiveShadow=!0,this.scene.add(s);const r=new Ve(new $t(6.2,3.8),new Dt({map:qd(),roughness:.9}));r.rotation.x=-Math.PI/2,r.position.set(0,.02,.85),r.receiveShadow=!0,this.scene.add(r);const a=Xd(),l=new Ve(new Tt(23,4.6,.5),new Dt({map:a,roughness:.86}));l.position.set(0,2.3,-5.8),l.receiveShadow=!0,this.scene.add(l);const o=new Dt({color:4535624,roughness:.88}),c=new Ve(new Tt(.5,4.6,12.5),o);c.position.set(-10.8,2.3,0),this.scene.add(c);const d=new Ve(new Tt(.5,4.6,12.5),o);d.position.set(10.8,2.3,0),this.scene.add(d);for(const h of[-3.4,3.4,-8.8,8.8]){const u=new Ve(new Tt(.32,.48,.28),new rn({color:16769674}));u.position.set(h,2.85,-5.42),this.scene.add(u);const p=new $n(16763248,5.5,11,1);p.position.set(h,2.75,-4.9),this.scene.add(p)}this.hearthTex0=mo(0),this.hearthTex1=mo(1),this.hearthMesh=new Ve(new Tt(3,2.3,.95),new Dt({map:this.hearthTex0,roughness:.82})),this.hearthMesh.position.set(0,1.15,-5.15),this.hearthMesh.castShadow=!0,this.hearthMesh.receiveShadow=!0,this.scene.add(this.hearthMesh),this.hearthLight=new $n(16751172,11.5,15,1.1),this.hearthLight.position.set(0,1.4,-4.35),this.hearthLight.castShadow=!0,this.scene.add(this.hearthLight),this.stations=[{id:"liars",label:"骗子酒馆",sub:"2-6人 · 左轮赌桌",x:-4.8,z:-.25,radius:2.35,colHalfW:1.35,colHalfD:1.1,color:16174964},{id:"doudizhu",label:"欢乐斗地主",sub:"3人 · 抢地主方桌",x:4.8,z:-.25,radius:2.35,colHalfW:1.35,colHalfD:1.1,color:6613930},{id:"duel",label:"蓄能对决",sub:"1V1 · 格斗街机",x:6.8,z:-4.1,radius:1.95,colHalfW:.9,colHalfD:.75,color:13673215},{id:"firepower",label:"火力过载",sub:"1-4人 · 合作防线战台",x:0,z:-.35,radius:2.25,colHalfW:1.15,colHalfD:.8,color:16752451},{id:"danmaku",label:"弹幕试炼机",sub:"万级弹幕预览 · 按E体验",x:-6.8,z:-4.1,radius:1.95,colHalfW:.9,colHalfD:.75,color:7794687},{id:"board",label:"车队处刑榜",sub:"战绩排行公告牌",x:0,z:-4.3,radius:1.85,colHalfW:1.4,colHalfD:.5,color:16767093},{id:"mirror",label:"换装穿衣镜",sub:"修改昵称与像素头像",x:-7,z:1.85,radius:1.85,colHalfW:.75,colHalfD:.55,color:9367807}];for(const h of this.stations)this.buildStationProp(h);this.addBarrel(-1.7,2.35),this.addBarrel(1.9,2.25)}buildStationProp(e){const t=new $i(e.radius-.16,e.radius,24),n=new rn({color:e.color,side:2,transparent:!0,opacity:.28}),s=new Ve(t,n);s.rotation.x=-Math.PI/2,s.position.set(e.x,.04,e.z),this.scene.add(s),e.ringMesh=s;const r=new Dt({color:4927263,roughness:.9}),a=new Dt({color:7029547,roughness:.85});if(e.id==="liars"||e.id==="doudizhu"){const o=e.id==="liars"?Lr("#2d5945","#234736","#f2c766"):Lr("#1f6e50","#17573e","#76f5b8"),c=new Ve(new Tt(2.55,.22,1.9),new Dt({map:o,roughness:.82}));c.position.set(e.x,.86,e.z),c.castShadow=!0,c.receiveShadow=!0,this.scene.add(c);const d=new Ve(new Tt(.9,.8,.9),r);d.position.set(e.x,.4,e.z),d.castShadow=!0,this.scene.add(d);const h=e.id==="liars"?[[-1.6,0],[1.6,0],[0,1.3],[0,-1.3],[-1.25,1.15],[1.25,1.15]]:[[-1.55,.25],[1.55,.25],[0,-1.25]];for(const[m,x]of h){const g=new Ve(new Ci(.28,.24,.48,8),a);g.position.set(e.x+m,.24,e.z+x),g.castShadow=!0,this.scene.add(g)}const u=new Ve(new $t(1.15,1.15),new rn({map:Ir(e.id==="liars"?"revolver":"jokers"),transparent:!0,alphaTest:.2,side:2}));u.position.set(e.x,1.85,e.z),this.scene.add(u),e.emblemMesh=u;const p=new $n(e.color,5.5,7.5,1.8);p.position.set(e.x,3,e.z+.2),this.scene.add(p)}else if(e.id==="firepower"){const o=new Dt({color:2503746,roughness:.65,metalness:.35}),c=Lr("#17382e","#112922","#ff9f43"),d=new Ve(new Tt(2.2,.24,1.5),new Dt({map:c,emissive:new Oe(2245688),emissiveIntensity:.55,roughness:.55}));d.position.set(e.x,.88,e.z),d.castShadow=!0,d.receiveShadow=!0,this.scene.add(d);const h=new Ve(new Tt(1.1,.8,.85),o);h.position.set(e.x,.4,e.z),h.castShadow=!0,this.scene.add(h);const u=[[-1.45,0],[1.45,0],[-.65,1.25],[.65,1.25]];for(const[x,g]of u){const f=new Ve(new Ci(.28,.24,.48,8),o);f.position.set(e.x+x,.24,e.z+g),f.castShadow=!0,this.scene.add(f)}const p=new Ve(new Tt(.65,.35,.35),new Dt({color:16752451,emissive:new Oe(16743209),emissiveIntensity:.85,roughness:.3}));p.position.set(e.x,1.75,e.z),this.scene.add(p),e.emblemMesh=p;const m=new $n(16752451,6.2,7.5,1.6);m.position.set(e.x,2.8,e.z+.1),this.scene.add(m)}else if(e.id==="duel"||e.id==="danmaku"){const o=Yd(e.id==="duel"?"#c592ff":"#6ce8ff",e.id==="duel"?"duel":"danmaku"),c=new Dt({color:2103341,roughness:.8}),d=new Dt({map:o,emissive:new Oe(e.color),emissiveIntensity:.42,roughness:.55}),h=new Ve(new Tt(1.45,2.35,1.15),[c,c,c,c,d,c]);h.position.set(e.x,1.18,e.z-.15),h.castShadow=!0,h.receiveShadow=!0,this.scene.add(h);const u=new $n(e.color,8.5,8.5,1);u.position.set(e.x,1.7,e.z+.9),this.scene.add(u)}else if(e.id==="board"){const o=new Ve(new $t(1.45,1.25),new rn({map:Ir("board"),transparent:!0,alphaTest:.2}));o.position.set(e.x,3.05,-5.25),this.scene.add(o),e.emblemMesh=o}else if(e.id==="mirror"){const o=new Ve(new $t(1.15,1.65),new rn({map:Ir("mirror"),transparent:!0,alphaTest:.2,side:2}));o.position.set(e.x,1,e.z),o.rotation.y=.4,this.scene.add(o),e.emblemMesh=o}const l=document.createElement("div");l.className="hd2d-station-tag",l.innerHTML=`<span class="st-title">${e.label}</span><span class="st-sub">${e.sub}</span>`,l.addEventListener("pointerdown",o=>{o.stopPropagation(),this.activateStation(e)}),this.labelsLayer.appendChild(l),e.labelEl=l}addBarrel(e,t){const n=new Ai,s=new Ve(new Ci(.36,.34,.72,10),new Dt({color:7226150,roughness:.88}));s.position.y=.36,s.castShadow=!0;const r=new Ve(new Ci(.375,.375,.08,10),new Dt({color:2893874,metalness:.5,roughness:.5}));r.position.y=.2;const a=r.clone();a.position.y=.54,n.add(s,r,a),n.position.set(e,0,t),this.scene.add(n),this.barrels.push({mesh:n,x:e,z:t,vx:0,vz:0})}buildWaypointRing(){this.waypointMesh=new Ve(new $i(.24,.38,8),new rn({color:16769666,side:2,transparent:!0,opacity:.85})),this.waypointMesh.rotation.x=-Math.PI/2,this.waypointMesh.visible=!1,this.scene.add(this.waypointMesh)}createActorEntity(e,t){const n=new Ai;n.position.set(e.x,0,e.z);const s=new Ve(new $t(1.15,.75),new rn({map:this.shadowTex,transparent:!0,depthWrite:!1}));s.rotation.x=-Math.PI/2,s.position.y=.03,n.add(s);const r=_o(e.avatar,0),a=new Dt({map:r,transparent:!0,alphaTest:.25,roughness:.75,metalness:.04,side:2,emissive:new Oe(3812386),emissiveIntensity:.35}),l=new Ve(new $t(1.18,1.42),a);l.position.y=.74,l.castShadow=!0,n.add(l),this.scene.add(n);const o=document.createElement("div");return o.className=`hd2d-actor-hud ${t?"is-me":""}`,o.innerHTML=`<div class="actor-bubble"></div><div class="actor-name">${this.esc(e.name)}</div>`,t||o.addEventListener("pointerdown",c=>{c.stopPropagation(),this.cb.onPokePlayer(e.device_id)}),this.labelsLayer.appendChild(o),{id:e.device_id,name:e.name,avatar:e.avatar,title:e.title,isMe:t,x:e.x,z:e.z,y:0,vy:0,tx:e.x,tz:e.z,vx:e.vx,vz:e.vz,facing:e.facing,anim:e.anim||"Idle",animClock:Math.random()*4,dashTimer:0,dashCd:0,squashX:1,squashY:1,flashTimer:0,stepAccum:0,group:n,spriteMesh:l,spriteMat:a,labelEl:o,bubbleText:null,bubbleSticker:null,bubbleUntil:0,seatedTable:null,seatIdx:null}}syncSnapshot(e,t){this.myId=t,this.currentRoomMode=e.game_mode||"LiarsDeck",this.isRoomPlaying=!!e.game_view;const n=(e.seats||[]).filter(o=>o.online);this.onlineCount=Math.max(1,n.length),this.tables=Array.isArray(e.tables)?e.tables:[];const s=this.myTableId,r=this.mySeatIdx;this.myTableId=e.my_table_id||null,this.mySeatIdx=typeof e.my_seat_idx=="number"?e.my_seat_idx:null;let a=e.hall_actors||[];!a.length&&n.length&&(a=n.map((o,c)=>({device_id:o.device_id,name:o.name,avatar:o.avatar,title:o.title||"",x:(c%5-Math.min(2,(n.length-1)/2))*1.45,z:2.8,vx:0,vz:0,facing:1,anim:"Idle",station:null}))),this.syncActors(a);const l=new Map;for(const o of this.tables)for(const c of o.seats||[])l.set(c.device_id,{tableId:o.table_id,seatIdx:c.seat_idx});for(const[o,c]of this.actors.entries()){const d=l.get(o);if(d){const[h,u,p]=$d(d.tableId,d.seatIdx),m=c.seatedTable!==d.tableId||c.seatIdx!==d.seatIdx;c.seatedTable=d.tableId,c.seatIdx=d.seatIdx,c.tx=h,c.tz=u,c.facing=p,c.anim="Sit",m&&(c.vy=Math.max(c.vy,4.1),c.squashX=.84,c.squashY=1.24,c.isMe&&(this.seatGraceTimer=.48,this.moveOutAccum=0,this.waypoint=null,this.waypointMesh.visible=!1,this.vfx.spawnFootstepDust(h,u)))}else{const h=c.seatedTable!==null;if(c.seatedTable=null,c.seatIdx=null,h&&(c.anim="Idle",c.vy=Math.max(c.vy,3.6),c.isMe)){const u=a.find(p=>p.device_id===o);u&&(c.x=u.x,c.z=u.z)}}}(s!==this.myTableId||r!==this.mySeatIdx)&&(this.moveOutAccum=0),this.updateStationBadges()}syncActors(e){const t=new Set;for(const n of e){t.add(n.device_id);const s=n.device_id===this.myId;let r=this.actors.get(n.device_id);if(!r)r=this.createActorEntity(n,s),this.actors.set(n.device_id,r);else{r.name=n.name,r.avatar=n.avatar,r.title=n.title,s||(r.tx=n.x,r.tz=n.z,r.vx=n.vx,r.vz=n.vz,r.facing=n.facing,r.anim=n.anim||"Idle");const a=r.labelEl.querySelector(".actor-name");a&&(a.textContent=n.name)}}for(const[n,s]of this.actors.entries())t.has(n)||(this.scene.remove(s.group),s.labelEl.remove(),this.actors.delete(n))}updateStationBadges(){var t,n,s,r;const e=new Map;for(const a of this.tables)e.set(a.table_id,a);for(const a of this.stations){const l=(t=a.labelEl)==null?void 0:t.querySelector(".st-sub");if(!l)continue;const o=e.get(a.id);if(!o)continue;const c=(o.seats||[]).length;if((n=a.labelEl)==null||n.classList.remove("is-live","is-playing"),o.phase==="InGame")l.textContent=`对局中 (${c}/${o.max_seats}) · 按 E 观战`,(s=a.labelEl)==null||s.classList.add("is-playing");else if(c>0){const d=(o.seats||[]).slice(0,2).map(u=>u.name).join("、"),h=c>2?`等${c}人`:"";l.textContent=`等待中 (${c}/${o.max_seats}) · ${d}${h}`,(r=a.labelEl)==null||r.classList.add("is-live")}else l.textContent=`${a.sub} · 按 E 坐下`}}onChatBubble(e,t,n){const s=this.actors.get(e);s&&(s.bubbleText=t,s.bubbleSticker=n,s.bubbleUntil=performance.now()+3600,s.squashX=1.24,s.squashY=.82,this.refreshBubbleDom(s))}onStickerBurst(e){this.onChatBubble(e.device_id,e.label||null,e.sticker);const t=this.actors.get(e.device_id),n=t?t.x:0,s=t?t.z:0;this.vfx.castSpell(e.vfxKind||"Confetti",n,s),t&&(t.vy=4.6,t.flashTimer=.14)}onVfxBurst(e){const t=e.target_id&&this.actors.get(e.target_id)||this.actors.get(e.from_id),n=t?t.x:0,s=t?t.z:0;this.vfx.castSpell(e.kind,n,s),(e.kind==="PixelNuke"||e.kind==="Lightning"||e.kind==="SwordSlash")&&(this.hitStopTimer=e.kind==="PixelNuke"?.065:.042,this.cameraTrauma=Math.min(1,this.cameraTrauma+(e.kind==="PixelNuke"?.85:.45))),t&&(t.flashTimer=.18,t.squashX=1.32,t.squashY=.74,t.vy=Math.max(t.vy,3.6))}onActionBurst(e){const t=this.actors.get(e.device_id);e.kind==="Dash"?(this.vfx.spawnDashBurst(e.x,e.z),t&&(t.squashX=1.35,t.squashY=.78)):e.kind==="Hop"?(this.vfx.castSpell("Confetti",e.x,e.z),t&&(t.vy=5.4,t.squashX=.82,t.squashY=1.28)):e.kind==="KickProp"?(this.vfx.spawnFootstepDust(e.x,e.z),this.cameraTrauma=Math.min(1,this.cameraTrauma+.22)):e.kind==="Wave"?(this.vfx.castSpell("MagicCircle",e.x,e.z),t&&(t.vy=4.6,t.squashX=.85,t.squashY=1.25,this.onChatBubble(e.device_id,"招手！快来坐！",null))):e.kind==="TableSlam"?(this.vfx.castSpell("FireBurst",e.x,e.z),this.hitStopTimer=.032,this.cameraTrauma=Math.min(1,this.cameraTrauma+.42),t&&(t.vy=3.8,t.squashX=1.42,t.squashY=.68,t.flashTimer=.12,this.onChatBubble(e.device_id,"拍桌！搞快点！",null))):e.kind==="Toast"?(this.vfx.castSpell("CoinRain",e.x,e.z),this.vfx.castSpell("Confetti",e.x,e.z),t&&(t.vy=5,t.squashX=.86,t.squashY=1.24,this.onChatBubble(e.device_id,"干杯！这把必赢！",null))):e.kind==="SitDown"?(this.vfx.spawnFootstepDust(e.x,e.z),t&&(t.vy=Math.max(t.vy,3.8),t.squashX=1.24,t.squashY=.8,this.onChatBubble(e.device_id,"入座！",null))):e.kind==="StandUp"&&(this.vfx.spawnFootstepDust(e.x,e.z),t&&(t.vy=Math.max(t.vy,3.6),t.squashX=.86,t.squashY=1.22))}triggerTableAction(e){const t=this.actors.get(this.myId),n=this.myTableId?this.stations.find(a=>a.id===this.myTableId):null,s=e==="Wave"?(t==null?void 0:t.x)??0:(n==null?void 0:n.x)??(t==null?void 0:t.x)??0,r=e==="Wave"?(t==null?void 0:t.z)??0:(n==null?void 0:n.z)??(t==null?void 0:t.z)??0;this.onActionBurst({device_id:this.myId,kind:e,x:s,z:r}),this.cb.onSound(e==="TableSlam"?"slam":e==="Toast"?"spell":"hop"),this.cb.onAction(e,s,r)}refreshBubbleDom(e){const t=e.labelEl.querySelector(".actor-bubble");if(!t)return;if(!e.bubbleText&&!e.bubbleSticker){t.style.display="none",t.innerHTML="";return}t.style.display="inline-flex";const n=e.bubbleSticker&&this.cb.getStickerHtml?this.cb.getStickerHtml(e.bubbleSticker):"",s=e.bubbleText?`<span>${this.esc(e.bubbleText)}</span>`:"";t.innerHTML=n+s}setJoystick(e,t){this.joyX=Math.max(-1,Math.min(1,e)),this.joyY=Math.max(-1,Math.min(1,t)),Math.hypot(this.joyX,this.joyY)>.15&&(this.waypoint=null)}triggerDash(){const e=this.actors.get(this.myId);if(!(!e||e.dashCd>0)){if(e.seatedTable){this.triggerHop();return}e.dashTimer=.18,e.dashCd=.55,e.squashX=1.36,e.squashY=.76,this.vfx.spawnDashBurst(e.x,e.z),this.cameraTrauma=Math.min(1,this.cameraTrauma+.18),this.cb.onSound("dash"),this.cb.onAction("Dash",e.x,e.z)}}triggerHop(){const e=this.actors.get(this.myId);!e||e.y>.05||(e.vy=5.6,e.squashX=.8,e.squashY=1.3,this.vfx.castSpell("Confetti",e.x,e.z),this.cb.onSound("hop"),this.cb.onAction("Hop",e.x,e.z))}triggerInteract(){if(this.nearestStation){this.activateStation(this.nearestStation);return}if(this.nearestFriend){this.cb.onPokePlayer(this.nearestFriend.id);return}this.triggerHop()}activateStation(e){this.cb.onSound("interact"),e.id==="liars"||e.id==="doudizhu"||e.id==="duel"||e.id==="firepower"?this.cb.onSitTable(e.id):e.id==="board"?this.cb.onOpenLeaderboard():e.id==="mirror"?this.cb.onOpenProfile():e.id==="danmaku"&&(this.vfx.spawnDanmakuPreview(e.x,e.z+1),this.hitStopTimer=.04,this.cameraTrauma=Math.min(1,this.cameraTrauma+.3),this.cb.onToast("万级弹幕引擎已就绪 · M5 即将开放弹幕生存街机！"))}onKeyDown(e){var s;const t=(s=e.target)==null?void 0:s.tagName;if(t==="INPUT"||t==="TEXTAREA"||document.querySelector(".modal-backdrop"))return;const n=e.key.toLowerCase();["w","a","s","d","arrowup","arrowdown","arrowleft","arrowright"].includes(n)?(this.keys.add(n),this.waypoint=null):n===" "||n==="shift"?e.repeat||(e.preventDefault(),this.triggerDash()):n==="j"||n==="f"?e.repeat||this.triggerHop():n==="e"&&(e.repeat||this.triggerInteract())}onKeyUp(e){this.keys.delete(e.key.toLowerCase())}onCanvasClick(e){if(this.myTableId)return;const t=this.renderer.domElement.getBoundingClientRect(),n=document.getElementById("stage-scaler"),s=n==null?void 0:n.classList.contains("is-rotated");let r,a;s?(r=(e.clientY-t.top)/t.height,a=1-(e.clientX-t.left)/t.width):(r=(e.clientX-t.left)/t.width,a=(e.clientY-t.top)/t.height);const l=new Xe(r*2-1,-(a*2-1)),o=new kl;o.setFromCamera(l,this.camera);const c=new Gn(new z(0,1,0),0),d=new z;if(o.ray.intersectPlane(c,d)){const h=Math.max(-this.BOUND_X,Math.min(this.BOUND_X,d.x)),u=Math.max(this.BOUND_Z_MIN,Math.min(this.BOUND_Z_MAX,d.z));this.waypoint={x:h,z:u},this.waypointMesh.position.set(h,.06,u),this.waypointMesh.visible=!0,this.vfx.spawnFootstepDust(h,u)}}loop(e){if(this.disposed||(this.rafId=requestAnimationFrame(s=>this.loop(s)),e-this.lastNow<15.8))return;const t=Math.min(.05,(e-this.lastNow)/1e3);if(this.lastNow=e,document.hidden)return;if(this.hitStopTimer>0){this.hitStopTimer=Math.max(0,this.hitStopTimer-t),this.renderFrame();return}const n=t;this.elapsed+=n,this.stepLocalPlayer(n,e),this.stepActors(n,e),this.stepBarrels(n),this.stepEnvironment(n),this.vfx.step(n,this.elapsed),this.stepCamera(n),this.renderFrame(),this.projectHudLabels()}stepLocalPlayer(e,t){const n=this.actors.get(this.myId);if(!n)return;let s=this.joyX,r=this.joyY;if((this.keys.has("w")||this.keys.has("arrowup"))&&(r-=1),(this.keys.has("s")||this.keys.has("arrowdown"))&&(r+=1),(this.keys.has("a")||this.keys.has("arrowleft"))&&(s-=1),(this.keys.has("d")||this.keys.has("arrowright"))&&(s+=1),n.seatedTable){this.seatGraceTimer>0?this.seatGraceTimer=Math.max(0,this.seatGraceTimer-e):Math.hypot(s,r)>.35?(this.moveOutAccum+=e,this.moveOutAccum>.28&&(this.moveOutAccum=0,this.cb.onLeaveTable())):this.moveOutAccum=0;const g=1-Math.exp(-15*e);n.x+=(n.tx-n.x)*g,n.z+=(n.tz-n.z)*g,n.vx=0,n.vz=0,n.anim="Sit",this.nearestStation=this.stations.find(f=>f.id===n.seatedTable)||null;return}if(Math.hypot(s,r)<.08&&this.waypoint){const g=this.waypoint.x-n.x,f=this.waypoint.z-n.z,v=Math.hypot(g,f);v<.35?(this.waypoint=null,this.waypointMesh.visible=!1):(s=g/v,r=f/v)}const a=Math.hypot(s,r);a>1&&(s/=a,r/=a),n.dashCd>0&&(n.dashCd=Math.max(0,n.dashCd-e));const l=n.dashTimer>0;l&&(n.dashTimer=Math.max(0,n.dashTimer-e));const o=l?12.6:5.4;if(a>.08)n.vx=s*o,n.vz=r*o,Math.abs(s)>Math.abs(r)?n.facing=s<0?2:3:n.facing=r<0?1:0,n.anim=l?"Dash":"Walk";else if(l){const g=n.facing===2?-1:n.facing===3?1:0,f=n.facing===1?-1:n.facing===0?1:0;n.vx=g*o,n.vz=f*o,n.anim="Dash"}else n.vx*=Math.pow(.001,e),n.vz*=Math.pow(.001,e),n.anim=n.y>.05?"Hop":"Idle";let c=Math.max(-this.BOUND_X,Math.min(this.BOUND_X,n.x+n.vx*e)),d=Math.max(this.BOUND_Z_MIN,Math.min(this.BOUND_Z_MAX,n.z+n.vz*e));for(const g of this.stations){const f=g.colHalfW+.36,v=g.colHalfD+.32,S=c-g.x,y=d-g.z;if(Math.abs(S)<f&&Math.abs(y)<v){const A=f-Math.abs(S),b=v-Math.abs(y);A<b?c=g.x+(S>=0?f:-f):d=g.z+(y>=0?v:-v)}}n.x=c,n.z=d;let h=null,u=99;for(const g of this.stations){const f=Math.hypot(n.x-g.x,n.z-g.z);f<=g.radius+.35&&f<u&&(u=f,h=g)}this.nearestStation=h;let p=null,m=2;for(const g of this.actors.values()){if(g.isMe)continue;const f=Math.hypot(n.x-g.x,n.z-g.z);f<m&&(m=f,p=g)}this.nearestFriend=p;const x=Math.hypot(n.vx,n.vz)>.15||n.y>.05;(x||this.lastSentMoving)&&t-this.lastNetSend>=50&&(this.lastNetSend=t,this.lastSentMoving=x,this.cb.onMove({x:Math.round(n.x*100)/100,z:Math.round(n.z*100)/100,vx:Math.round(n.vx*100)/100,vz:Math.round(n.vz*100)/100,facing:n.facing,anim:n.anim,station:h?h.id:null}))}stepActors(e,t){for(const n of this.actors.values()){if(!n.isMe){const u=1-Math.exp(-14*e);n.x+=(n.tx-n.x)*u,n.z+=(n.tz-n.z)*u}(n.y>0||n.vy!==0)&&(n.vy-=17.5*e,n.y+=n.vy*e,n.y<=0&&(n.y=0,n.vy=0,n.squashX=1.24,n.squashY=.78,this.vfx.spawnFootstepDust(n.x,n.z)));const s=1-Math.exp(-12*e);n.squashX+=(1-n.squashX)*s,n.squashY+=(1-n.squashY)*s,n.flashTimer>0&&(n.flashTimer=Math.max(0,n.flashTimer-e),n.flashTimer>0?(n.spriteMat.emissive.setHex(16777215),n.spriteMat.emissiveIntensity=1.6):(n.spriteMat.emissive.setHex(3812386),n.spriteMat.emissiveIntensity=.35));const r=Math.hypot(n.vx,n.vz);n.animClock+=e*(r>.35?9.5:2.6);const a=r>.35?2+Math.floor(n.animClock)%2:Math.floor(n.animClock)%2,l=_o(n.avatar,a);n.spriteMat.map!==l&&(n.spriteMat.map=l,n.spriteMat.needsUpdate=!0),r>1.2&&n.y<.05&&(n.stepAccum+=e*r,n.stepAccum>1.85&&(n.stepAccum=0,this.vfx.spawnFootstepDust(n.x,n.z)));const o=n.seatedTable!==null,c=o?n.seatedTable==="duel"?.04:.26:0,d=o&&n.y<.02?Math.sin(this.elapsed*3.4+(n.seatIdx||0)*1.4)*.035:0,h=n.facing===2?-1:1;n.group.position.set(n.x,0,n.z),n.spriteMesh.position.y=.72*n.squashY+n.y+c+d,n.spriteMesh.scale.set(n.squashX*h,n.squashY,1),n.bubbleUntil>0&&t>=n.bubbleUntil&&(n.bubbleUntil=0,n.bubbleText=null,n.bubbleSticker=null,this.refreshBubbleDom(n))}}stepBarrels(e){const t=this.actors.get(this.myId);for(const n of this.barrels){if(t){const s=n.x-t.x,r=n.z-t.z,a=Math.hypot(s,r);if(a<.78&&a>.01){const l=Math.max(4.5,Math.hypot(t.vx,t.vz)*1.15);n.vx=s/a*l,n.vz=r/a*l,this.vfx.spawnFootstepDust(n.x,n.z),this.cameraTrauma=Math.min(1,this.cameraTrauma+.12),this.cb.onAction("KickProp",n.x,n.z)}}n.vx*=Math.pow(.06,e),n.vz*=Math.pow(.06,e),n.x+=n.vx*e,n.z+=n.vz*e,Math.abs(n.x)>this.BOUND_X-.5&&(n.x=Math.sign(n.x)*(this.BOUND_X-.5),n.vx*=-.6),(n.z<this.BOUND_Z_MIN+.5||n.z>this.BOUND_Z_MAX-.3)&&(n.z=Math.max(this.BOUND_Z_MIN+.5,Math.min(this.BOUND_Z_MAX-.3,n.z)),n.vz*=-.6),n.mesh.position.set(n.x,0,n.z),n.mesh.rotation.z-=n.vx*e*.4}}stepEnvironment(e){var r;const t=9.5+Math.sin(this.elapsed*13)*1.1+Math.cos(this.elapsed*21)*.8;this.hearthLight.intensity=t;const n=Math.floor(this.elapsed*6)%2===0?this.hearthTex0:this.hearthTex1,s=this.hearthMesh.material;s.map!==n&&(s.map=n,s.needsUpdate=!0);for(const a of this.stations){const l=((r=this.nearestStation)==null?void 0:r.id)===a.id;if(a.ringMesh){const o=a.ringMesh.material;o.opacity=l?.65+.25*Math.sin(this.elapsed*8):.22,a.ringMesh.rotation.z+=e*(l?1.2:.25)}if(a.emblemMesh){const o=a.id==="board"?3.05:a.id==="mirror"?1:1.85;a.emblemMesh.position.y=o+Math.sin(this.elapsed*3+a.x)*.1}a.labelEl&&a.labelEl.classList.toggle("is-near",l&&this.myTableId!==a.id)}this.waypointMesh.visible&&(this.waypointMesh.rotation.z+=e*3.5)}stepCamera(e){const t=this.actors.get(this.myId);let n,s;const r=this.myTableId&&this.stations.find(d=>d.id===this.myTableId)||null;if(r)r.id==="duel"?(n=new z(r.x-.15,5.2,r.z+6.4),s=new z(r.x-.15,.85,r.z+.55)):(n=new z(r.x,6.1,r.z+7.2),s=new z(r.x,.35,r.z+.55));else{const d=t?t.x*.42:0,h=t?t.z*.34:0,u=this.nearestStation?-.9:0;n=new z(d,9.8+u*.45,12.5+h+u*.75),s=new z(d,.35,h-.65)}const a=1-Math.exp(-5.5*e);this.camera.position.lerp(n,a),this.cameraTrauma=Math.max(0,this.cameraTrauma-e*1.9);const l=this.cameraTrauma*this.cameraTrauma,o=(Math.random()-.5)*l*.55,c=(Math.random()-.5)*l*.45;this.camera.lookAt(s.x+o,s.y+c,s.z),this.postMat.uniforms.uTime.value=this.elapsed,this.postMat.uniforms.uTrauma.value=l}renderFrame(){this.renderer.setRenderTarget(this.rt),this.renderer.render(this.scene,this.camera),this.renderer.setRenderTarget(null),this.renderer.render(this.postScene,this.postCam)}projectHudLabels(){const e=new z;for(const t of this.stations){if(!t.labelEl)continue;if(this.myTableId&&t.id!==this.myTableId){t.labelEl.style.display="none";continue}const n=t.id==="board"?2.55:t.id==="duel"||t.id==="danmaku"?2.15:2.25;if(e.set(t.x,n,t.z).project(this.camera),e.z>1){t.labelEl.style.display="none";continue}t.labelEl.style.display="";const s=Math.max(7,Math.min(93,(e.x*.5+.5)*100)),r=Math.max(8.5,Math.min(92,(-e.y*.5+.5)*100));t.labelEl.style.left=`${s.toFixed(2)}%`,t.labelEl.style.top=`${r.toFixed(2)}%`}for(const t of this.actors.values()){const n=t.seatedTable?t.seatedTable==="duel"?.04:.26:0;if(e.set(t.x,1.65+t.y+n,t.z).project(this.camera),e.z>1||e.x<-1.15||e.x>1.15||e.y<-1.15||e.y>1.15){t.labelEl.style.display="none";continue}t.labelEl.style.display="";const s=(e.x*.5+.5)*100,r=(-e.y*.5+.5)*100;t.labelEl.style.left=`${s.toFixed(2)}%`,t.labelEl.style.top=`${r.toFixed(2)}%`}}esc(e){return e.replace(/[&<>"']/g,t=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[t]||t)}dispose(){this.disposed=!0,cancelAnimationFrame(this.rafId),window.removeEventListener("keydown",this.keyDownHandler),window.removeEventListener("keyup",this.keyUpHandler),this.renderer.domElement.removeEventListener("pointerdown",this.pointerDownHandler),this.rt.dispose(),this.renderer.dispose(),this.container.innerHTML=""}}const ln={B01:{name:"机枪",shop:"物品",source:"建筑",min:0,max:3,day:1,size:2,target:"",price:0,desc:["5s · 连射 4 发，每发 5 伤。","5s · 连射 6 发，每发 5 伤。","5s · 连射 8 发，每发 6 伤。","5s · 连射 12 发，每发 6 伤。"]},B02:{name:"连弩",shop:"物品",source:"建筑",min:0,max:3,day:1,size:1,target:"",price:0,desc:["3s · 射最前面的敌人，造成 12 伤害。","3s · 射最前面的敌人，造成 16 伤害。","3s · 射最前面的敌人，造成 23 伤害。","3s · 射最前面的敌人，造成 32 伤害。"]},B03:{name:"重炮",shop:"物品",source:"建筑",min:1,max:3,day:2,size:2,target:"",price:0,desc:["—","5s · 轰击中排 70 伤，周围 1.5 格半伤。","5s · 轰击中排 110 伤，周围 1.8 格半伤。","5s · 轰击中排 160 伤，周围 2.2 格半伤。"]},B04:{name:"火箭架",shop:"物品",source:"建筑",min:0,max:3,day:1,size:2,target:"",price:0,desc:["3s · 齐射 1 枚追踪火箭，每枚 12 伤，周围 1 格半伤。","3s · 齐射 2 枚追踪火箭，每枚 12 伤，周围 1 格半伤。","3s · 齐射 3 枚追踪火箭，每枚 12 伤，周围 1 格半伤。","3s · 齐射 4 枚追踪火箭，每枚 12 伤，周围 1 格半伤。"]},B06:{name:"轨道炮",shop:"物品",source:"建筑",min:1,max:3,day:2,size:3,target:"",price:0,desc:["—","5s · 贯穿 6 个敌人，各 65 伤。 贯穿后续目标伤害 +50%。","5s · 贯穿 6 个敌人，各 145 伤。 贯穿后续目标伤害 +50%。","5s · 贯穿 6 个敌人，各 260 伤。 贯穿后续目标伤害 +50%。"]},B07:{name:"回旋镖",shop:"物品",source:"建筑",min:0,max:3,day:1,size:2,target:"",price:0,desc:["4s · 来回各打一次，每次 16 伤。","4s · 来回各打一次，每次 24 伤。","4s · 来回各打一次，每次 32 伤。","4s · 来回各打一次，每次 40 伤。"]},B08:{name:"导弹井",shop:"物品",source:"建筑",min:2,max:3,day:4,size:2,target:"",price:0,desc:["—","—","直击 · 其他武器每直击 12 次，发射 1 枚 32 伤范围导弹。","直击 · 其他武器每直击 8 次，发射 2 枚 32 伤范围导弹。"]},B09:{name:"加特林",shop:"物品",source:"建筑",min:1,max:3,day:2,size:2,target:"",price:0,desc:["—","加速 · 每有一件装备加速，射 1 发，每发 16 伤。","加速 · 每有一件装备加速，射 2 发，每发 16 伤。","加速 · 每有一件装备加速，射 3 发，每发 18 伤。"]},B10:{name:"激光笔",shop:"物品",source:"建筑",min:1,max:3,day:2,size:1,target:"",price:0,desc:["—","2s · 照射最前面的敌人，造成 5 伤害。","2s · 照射最前面的敌人，造成 8 伤害。","2s · 照射最前面的敌人，造成 12 伤害。"]},B11:{name:"油桶炮",shop:"物品",source:"建筑",min:0,max:3,day:1,size:2,target:"",price:0,desc:["4s · 在落点生成半径 1.8 格油池，持续 3 秒，每 0.5 秒使池内敌人浸油 4 秒。","4s · 在落点生成半径 2.5 格油池，持续 3 秒，每 0.5 秒使池内敌人浸油 4 秒。","4s · 在落点生成半径 3 格油池，持续 3 秒，每 0.5 秒使池内敌人浸油 4 秒。","4s · 在落点生成半径 3.5 格油池，持续 3 秒，每 0.5 秒使池内敌人浸油 4 秒。"]},B12:{name:"打火机",shop:"物品",source:"建筑",min:1,max:3,day:2,size:1,target:"",price:0,desc:["—","2s · 点燃一个敌人，灼烧 +6，优先点油。","2s · 点燃一个敌人，灼烧 +9，优先点油。","2s · 点燃一个敌人，灼烧 +14，优先点油。"]},B13:{name:"洒水机",shop:"物品",source:"建筑",min:1,max:3,day:2,size:1,target:"",price:0,desc:["—","3s · 淋湿一排最多 6 个敌人，持续 5 秒。","2s · 淋湿宽 5 格内最多 9 个敌人，持续 5 秒。","2s · 淋湿宽 5 格内最多 12 个敌人，持续 5 秒。"]},B14:{name:"电塔",shop:"物品",source:"建筑",min:1,max:3,day:2,size:2,target:"",price:0,desc:["—","2s · 电击 18 伤并附加 2 秒导电，击中潮湿目标时，向附近最多 3 个其他潮湿目标导电。","2s · 电击 48 伤并附加 2 秒导电，击中潮湿目标时，向附近最多 3 个其他潮湿目标导电。","2s · 电击 90 伤并附加 2 秒导电，击中潮湿目标时，向附近最多 3 个其他潮湿目标导电。"]},B15:{name:"油壶",shop:"物品",source:"建筑",min:0,max:3,day:1,size:1,target:"",price:0,desc:["3s · 给最前面的敌人浸油 2 秒。","3s · 给最前面的敌人浸油 3 秒。","3s · 给最前面的敌人浸油 4 秒。","3s · 给最前面的敌人浸油 6 秒。"]},B16:{name:"节拍器",shop:"物品",source:"建筑",min:1,max:3,day:2,size:1,target:"",price:0,desc:["—","发动 · 任一侧物品发动，另一侧读条物品加速 0.5 秒。","发动 · 任一侧物品发动，另一侧读条物品加速 1 秒。","发动 · 任一侧物品发动，另一侧读条物品加速 1.5 秒。"]},B17:{name:"弹鼓",shop:"物品",source:"建筑",min:1,max:3,day:2,size:1,target:"",price:0,desc:["—","发射 · 左侧每射出 6 发，右侧充能 1 秒。激光笔、电塔、轨道炮每束计 1 发。","发射 · 左侧每射出 4 发，右侧充能 1 秒。激光笔、电塔、轨道炮每束计 1 发。","发射 · 左侧每射出 3 发，右侧充能 1 秒。激光笔、电塔、轨道炮每束计 1 发。"]},B18:{name:"闹钟",shop:"物品",source:"建筑",min:0,max:3,day:1,size:1,target:"",price:0,desc:["4s · 左邻读条装备加速 1 秒。","4s · 左邻读条装备加速 2 秒。","4s · 左邻读条装备加速 3 秒。","4s · 左邻读条装备加速 4 秒。"]},B20:{name:"电池",shop:"物品",source:"建筑",min:1,max:3,day:2,size:1,target:"",price:0,desc:["—","开战 · 右侧读条武器立即开火 2 次。 水炮除外。","开战 · 右侧读条武器立即开火 3 次。 水炮除外。","开战 · 右侧读条武器立即开火 4 次。 水炮除外。"]},B22:{name:"汽轮机",shop:"物品",source:"建筑",min:2,max:3,day:4,size:2,target:"",price:0,desc:["—","—","2s · 其他读条装备全部加速 1.25 秒。","1.5s · 其他读条装备全部加速 1.25 秒。"]},B24:{name:"放大镜",shop:"物品",source:"建筑",min:0,max:3,day:1,size:1,target:"",price:0,desc:["常驻 · 左邻武器单发伤害 +20。","常驻 · 左邻武器单发伤害 +30。","常驻 · 左邻武器单发伤害 +40。","常驻 · 左邻武器单发伤害 +55。"]},B25:{name:"双枪管",shop:"物品",source:"建筑",min:1,max:3,day:2,size:1,target:"",price:0,desc:["—","常驻 · 右邻武器每轮多射 1 发。","常驻 · 右邻武器每轮多射 2 发。","常驻 · 右邻武器每轮多射 3 发。"]},B27:{name:"破甲锤",shop:"物品",source:"建筑",min:0,max:3,day:1,size:1,target:"",price:0,desc:["常驻 · 全部武器无视 5 个百分点护甲。","常驻 · 全部武器无视 10 个百分点护甲。","常驻 · 全部武器无视 15 个百分点护甲。","常驻 · 全部武器无视 25 个百分点护甲。"]},B28:{name:"喷火器",shop:"物品",source:"建筑",min:1,max:3,day:2,size:2,target:"",price:0,desc:["—","2s · 对前方 5 个敌人各施加 3 层灼烧。","2s · 对前方 5 个敌人各施加 10 层灼烧。","2s · 对前方 5 个敌人各施加 18 层灼烧。"]},B29:{name:"风箱",shop:"物品",source:"建筑",min:0,max:3,day:1,size:1,target:"",price:0,desc:["常驻 · 左侧装备每次灼烧多加 1 层。","常驻 · 左侧装备每次灼烧多加 2 层。","常驻 · 左侧装备每次灼烧多加 3 层。","常驻 · 左侧装备每次灼烧多加 5 层。"]},B30:{name:"火把",shop:"物品",source:"建筑",min:0,max:3,day:1,size:1,target:"",price:0,desc:["3s · 对最前面的敌人施加 4 层灼烧。每次引发爆燃，本夜火把灼烧 +1，充能 1 秒。","3s · 对最前面的敌人施加 6 层灼烧。每次引发爆燃，本夜火把灼烧 +2，充能 1 秒。","3s · 对最前面的敌人施加 9 层灼烧。每次引发爆燃，本夜火把灼烧 +3，充能 1 秒。","3s · 对最前面的敌人施加 12 层灼烧。每次引发爆燃，本夜火把灼烧 +4，充能 1 秒。"]},B31:{name:"火炉",shop:"物品",source:"建筑",min:2,max:3,day:4,size:3,target:"",price:0,desc:["—","—","3s · 对每个燃烧目标造成 60 伤，另加全队在该目标上的灼烧层数 ×2，保留灼烧。","3s · 对每个燃烧目标造成 100 伤，另加全队在该目标上的灼烧层数 ×3，保留灼烧。"]},B32:{name:"毒针",shop:"物品",source:"建筑",min:2,max:3,day:6,size:1,target:"",price:0,desc:["—","—","3s · 单发 6 伤。基础毒素 0，额外施加等于当前单发面板伤害的毒素。","2s · 单发 12 伤。基础毒素 0，额外施加等于当前单发面板伤害的毒素。"]},B33:{name:"毒气罐",shop:"物品",source:"建筑",min:0,max:3,day:1,size:2,target:"",price:0,desc:["4s · 在落点生成半径 1.6 格的毒雾，持续 3 秒，每 0.5 秒施加 2 层毒。","4s · 在落点生成半径 1.6 格的毒雾，持续 3 秒，每 0.5 秒施加 3 层毒。","2.5s · 在落点生成半径 1.6 格的毒雾，持续 3 秒，每 0.5 秒施加 12 层毒。","2.5s · 在落点生成半径 1.6 格的毒雾，持续 3 秒，每 0.5 秒施加 24 层毒。"]},B34:{name:"毒牙",shop:"物品",source:"建筑",min:0,max:3,day:1,size:1,target:"",price:0,desc:["常驻 · 左侧武器直击中毒敌人时多打 4 伤。每层毒再加 1 伤，最多再加 8 伤。","常驻 · 左侧武器直击中毒敌人时多打 7 伤。每层毒再加 1 伤，最多再加 14 伤。","常驻 · 左侧武器直击中毒敌人时多打 11 伤。每层毒再加 1 伤，最多再加 22 伤。","常驻 · 左侧武器直击中毒敌人时多打 16 伤。每层毒再加 1 伤，最多再加 32 伤。"]},B35:{name:"火药桶",shop:"物品",source:"建筑",min:1,max:3,day:2,size:2,target:"",price:0,desc:["—","开战 · 炸中排，周围 2 格各受 48 伤。本人引发爆燃时追加一桶。","开战 · 炸中排，周围 2 格各受 120 伤。本人引发爆燃时追加一桶。","开战 · 炸中排，周围 2 格各受 240 伤。本人引发爆燃时追加一桶。"]},B36:{name:"冰枪",shop:"物品",source:"建筑",min:1,max:3,day:2,size:1,target:"",price:0,desc:["—","3s · 给最前面的敌人造成 11 伤，施加潮湿 2 秒。","3s · 给最前面的敌人造成 16 伤，施加潮湿 2 秒。","3s · 给最前面的敌人造成 24 伤，施加潮湿 2 秒。"]},B37:{name:"冰锤",shop:"物品",source:"建筑",min:1,max:3,day:2,size:2,target:"",price:0,desc:["—","蓄冰 · 左邻读条装备每发动一次存 1 层，最多 3 层。右邻读条装备发动时全部释放，每层砸 1 次，满层砸 6 次。每次对 1.6 格内造成 18 伤。","蓄冰 · 左邻读条装备每发动一次存 1 层，最多 3 层。右邻读条装备发动时全部释放，每层砸 1 次，满层砸 6 次。每次对 1.6 格内造成 48 伤。","蓄冰 · 左邻读条装备每发动一次存 1 层，最多 3 层。右邻读条装备发动时全部释放，每层砸 1 次，满层砸 6 次。每次对 1.6 格内造成 95 伤。"]},B38:{name:"冰箱",shop:"物品",source:"建筑",min:1,max:3,day:2,size:2,target:"",price:0,desc:["—","4s · 冻结最多 4 个潮湿敌人 1 秒。","2.5s · 冻结最多 7 个潮湿敌人 1 秒。","2.5s · 冻结最多 10 个潮湿敌人 1 秒。"]},B39:{name:"避雷针",shop:"物品",source:"建筑",min:1,max:3,day:2,size:1,target:"",price:0,desc:["—","集电 · 本人每有 3 种装备完成读条，对生命最高者落雷 16 伤，右邻读条武器额外开火一次。同名只计一种，额外开火不计。","集电 · 本人每有 3 种装备完成读条，对生命最高者落雷 45 伤，右邻读条武器额外开火一次。同名只计一种，额外开火不计。","集电 · 本人每有 3 种装备完成读条，对生命最高者落雷 90 伤，右邻读条武器额外开火一次。同名只计一种，额外开火不计。"]},B40:{name:"狙击枪",shop:"物品",source:"建筑",min:1,max:3,day:2,size:2,target:"",price:0,desc:["—","5s · 瞄准血量最高的敌人，面板 20 伤，造成面板伤害的 5 倍。","5s · 瞄准血量最高的敌人，面板 20 伤，造成面板伤害的 10 倍。","5s · 瞄准血量最高的敌人，面板 20 伤，造成面板伤害的 15 倍。"]},B42:{name:"瞄准镜",shop:"物品",source:"建筑",min:0,max:3,day:1,size:1,target:"",price:0,desc:["常驻 · 左右物品暴击率 +10%。","常驻 · 左右物品暴击率 +20%。","常驻 · 左右物品暴击率 +30%。","常驻 · 左右物品暴击率 +40%。"]},B43:{name:"礼炮",shop:"物品",source:"建筑",min:1,max:3,day:2,size:2,target:"",price:0,desc:["—","暴击 · 非礼炮物品暴击时，射出一发 9 伤礼花。","暴击 · 非礼炮物品暴击时，射出一发 24 伤礼花。","暴击 · 非礼炮物品暴击时，射出一发 42 伤礼花。"]},B46:{name:"复读机",shop:"物品",source:"建筑",min:2,max:3,day:4,size:2,target:"",price:0,desc:["—","—","发动 · 右侧读条武器每发动 3 次，额外开火一次。","发动 · 右侧读条武器每发动 2 次，额外开火一次。"]},B52:{name:"长弓",shop:"物品",source:"建筑",min:0,max:3,day:1,size:1,target:"",price:0,desc:["3s · 贯穿 3 个敌人，各 7 伤。 贯穿后续目标伤害 +50%。","3s · 贯穿 3 个敌人，各 11 伤。 贯穿后续目标伤害 +50%。","3s · 贯穿 3 个敌人，各 23 伤。 贯穿后续目标伤害 +50%。","3s · 贯穿 3 个敌人，各 40 伤。 贯穿后续目标伤害 +50%。"]},B53:{name:"弹力球",shop:"物品",source:"建筑",min:0,max:3,day:1,size:2,target:"",price:0,desc:["3s · 在 4 个敌人之间弹跳，每次 12 伤。","3s · 在 4 个敌人之间弹跳，每次 18 伤。","3s · 在 4 个敌人之间弹跳，每次 42 伤。","3s · 在 4 个敌人之间弹跳，每次 75 伤。"]},B54:{name:"手枪",shop:"物品",source:"建筑",min:0,max:3,day:1,size:1,target:"",price:0,desc:["3s · 每发 8 伤，距墙 3 格内翻倍。","3s · 每发 12 伤，距墙 3 格内翻倍。","3s · 每发 25 伤，距墙 3 格内翻倍。","3s · 每发 44 伤，距墙 3 格内翻倍。"]},B55:{name:"迫击炮",shop:"物品",source:"建筑",min:2,max:3,day:4,size:3,target:"",price:0,desc:["—","—","4s · 开战先射，自动轰击最密集处，周围 3 格各受 155 伤。","4s · 开战先射，自动轰击最密集处，周围 3.5 格各受 265 伤。"]},B63:{name:"工具箱",shop:"物品",source:"建筑",min:1,max:3,day:2,size:1,target:"",price:0,desc:["—","战后 · 炮架或背包，每夜获得 1 件随机青铜战利品。","战后 · 炮架或背包，每夜获得 1 件随机白银战利品。","战后 · 炮架或背包，每夜获得 1 件随机黄金战利品。"]},B64:{name:"砂轮",shop:"物品",source:"建筑",min:1,max:3,day:2,size:1,target:"",price:0,desc:["—","战后 · 每夜结束，左侧武器本局伤害 +1。","战后 · 每夜结束，左侧武器本局伤害 +2。","战后 · 每夜结束，左侧武器本局伤害 +3。"]},B65:{name:"钉枪",shop:"物品",source:"建筑",min:1,max:3,day:2,size:2,target:"",price:0,desc:["—","3s · 每发 18 伤，每用一件战利品强化它就多射 1 发。","3s · 每发 42 伤，每用一件战利品强化它就多射 1 发。","2s · 每发 80 伤，每用一件战利品强化它就多射 1 发。"]},B66:{name:"煤炉",shop:"物品",source:"建筑",min:1,max:3,day:2,size:1,target:"",price:0,desc:["—","战后 · 每夜结束，左侧装备本局灼烧 +1。","战后 · 每夜结束，左侧装备本局灼烧 +2。","战后 · 每夜结束，左侧装备本局灼烧 +3。"]},B67:{name:"存钱罐",shop:"物品",source:"建筑",min:0,max:3,day:1,size:1,target:"",price:0,desc:["战后 · 炮架或背包，每夜存入 1 金，卖掉时取出。","战后 · 炮架或背包，每夜存入 2 金，卖掉时取出。","战后 · 炮架或背包，每夜存入 3 金，卖掉时取出。","战后 · 炮架或背包，每夜存入 4 金，卖掉时取出。"]},B68:{name:"轰鸣列车",shop:"物品",source:"建筑",min:2,max:3,day:6,size:3,target:"",price:0,desc:["—","—","6s · 其余读条装备各充能 1 秒。你的其他装备每发动一次，列车充能 1 秒。","5s · 其余读条装备各充能 1 秒。你的其他装备每发动一次，列车充能 1 秒。"]},B69:{name:"最终兵器",shop:"物品",source:"建筑",min:2,max:3,day:6,size:3,target:"",price:0,desc:["—","—","最快读条 · 复制其他物品最快读条（无读条时 3 秒）、最高单发伤害、最多弹丸与最高灼烧。","最快读条 · 复制其他物品最快读条（无读条时 3 秒）、最高单发伤害、最多弹丸与最高灼烧。除冷却外，伤害、弹丸、灼烧翻倍。"]},B70:{name:"发条蜂鸟",shop:"物品",source:"建筑",min:2,max:3,day:4,size:1,target:"",price:0,desc:["—","—","3s · 每发 5 伤，每第 3 次攻击额外发动一次。","2s · 每发 8 伤，每第 3 次攻击额外发动一次。"]},B71:{name:"蜂巢弹仓",shop:"物品",source:"建筑",min:2,max:3,day:4,size:2,target:"",price:0,desc:["—","—","4s · 初始 4 发，每发 8 伤，每次发动后本夜每轮多射 1 发。","4s · 初始 4 发，每发 12 伤，每次发动后本夜每轮多射 1 发。"]},B72:{name:"熔芯炮",shop:"物品",source:"建筑",min:2,max:3,day:4,size:2,target:"",price:0,desc:["—","—","6s · 炮击造成 145 伤，每发施加 16 层灼烧。","6s · 炮击造成 235 伤，每发施加 28 层灼烧。"]},B73:{name:"调度站",shop:"物品",source:"建筑",min:3,max:3,day:7,size:2,target:"",price:0,desc:["—","—","—","联动 · 左邻发动令右邻下次发动两次，右邻发动也令左邻下次发动两次。待触发次数不叠加。"]},B74:{name:"毒性核心",shop:"物品",source:"建筑",min:2,max:3,day:4,size:3,target:"",price:0,desc:["—","—","5s · 对每名敌人造成其毒层数 ×3 的伤害。左侧任一装备发动时充能 1 秒，右侧任一装备发动时给最前方敌人施加 6 层毒。","5s · 对每名敌人造成其毒层数 ×5 的伤害。左侧任一装备发动时充能 1 秒，右侧任一装备发动时给最前方敌人施加 6 层毒。"]},B75:{name:"冰虫",shop:"物品",source:"建筑",min:1,max:3,day:2,size:1,target:"",price:0,desc:["—","6s · 冻结最前方敌人 1 秒。 每夜首次施加潮湿或冻结时，两侧相邻施毒装备本夜毒素 +2。","6s · 冻结最前方敌人 1 秒。 每夜首次施加潮湿或冻结时，两侧相邻施毒装备本夜毒素 +4。","6s · 冻结最前方敌人 1 秒。 每夜首次施加潮湿或冻结时，两侧相邻施毒装备本夜毒素 +6。"]},J01:{name:"磨刀石",shop:"战利品",source:"战利品",min:0,max:3,day:1,size:1,target:"直击武器",price:1,desc:["每发直击 +1","每发直击 +2","每发直击 +3","每发直击 +4"]},J02:{name:"发条油",shop:"战利品",source:"战利品",min:0,max:3,day:1,size:1,target:"读条建筑",price:2,desc:["基础读条 −0.05s","基础读条 −0.1s","基础读条 −0.15s","基础读条 −0.2s"]},J03:{name:"准星片",shop:"战利品",source:"战利品",min:0,max:3,day:1,size:1,target:"任意建筑",price:1,desc:["暴击率 +4 个百分点","暴击率 +7 个百分点","暴击率 +10 个百分点","暴击率 +15 个百分点"]},J04:{name:"火绒",shop:"战利品",source:"战利品",min:1,max:3,day:2,size:1,target:"已有灼烧",price:1,desc:["—","每次施加灼烧 +1 层","每次施加灼烧 +2 层","每次施加灼烧 +3 层"]},J05:{name:"毒囊",shop:"战利品",source:"战利品",min:1,max:3,day:2,size:1,target:"已有中毒",price:1,desc:["—","每次施加中毒 +1 层","每次施加中毒 +2 层","每次施加中毒 +3 层"]},J06:{name:"黄铜摆锤",shop:"战利品",source:"战利品",min:1,max:3,day:2,size:1,target:"给予加速",price:2,desc:["—","每次加速时长 +0.1s","每次加速时长 +0.15s","每次加速时长 +0.2s"]},J07:{name:"蓄电珠",shop:"战利品",source:"战利品",min:1,max:3,day:2,size:1,target:"固定秒数充能",price:2,desc:["—","每次充能 +0.05s","每次充能 +0.1s","每次充能 +0.15s"]},J08:{name:"扩口环",shop:"战利品",source:"战利品",min:0,max:3,day:1,size:1,target:"原生圆形范围",price:1,desc:["半径 +0.1 格","半径 +0.2 格","半径 +0.3 格","半径 +0.4 格"]},J09:{name:"破甲钉",shop:"战利品",source:"战利品",min:0,max:3,day:1,size:1,target:"直击武器",price:1,desc:["每发忽略 5 个百分点护甲","每发忽略 10 个百分点护甲","每发忽略 15 个百分点护甲","每发忽略 20 个百分点护甲"]},J10:{name:"引燃粉",shop:"战利品",source:"战利品",min:0,max:3,day:1,size:1,target:"读条武器",price:1,desc:["每轮首个直击额外 +3 伤害","每轮首个直击额外 +5 伤害","每轮首个直击额外 +8 伤害","每轮首个直击额外 +12 伤害"]},J11:{name:"冷媒瓶",shop:"战利品",source:"战利品",min:1,max:3,day:2,size:1,target:"能真正冻结",price:2,desc:["—","冻结时长 +0.05s","冻结时长 +0.1s","冻结时长 +0.15s"]},J13:{name:"贯穿芯",shop:"战利品",source:"战利品",min:2,max:3,day:4,size:1,target:"已有贯穿",price:2,desc:["—","—","可命中目标数 +1","可命中目标数 +2"]},J14:{name:"余温罐",shop:"战利品",source:"战利品",min:0,max:3,day:1,size:1,target:"已有浸油",price:1,desc:["浸油时长 +0.5s","浸油时长 +1s","浸油时长 +1.5s","浸油时长 +2s"]},J15:{name:"雾化片",shop:"战利品",source:"战利品",min:0,max:3,day:1,size:1,target:"已有潮湿",price:1,desc:["潮湿时长 +0.5s","潮湿时长 +1s","潮湿时长 +1.5s","潮湿时长 +2s"]},J16:{name:"传导丝",shop:"战利品",source:"战利品",min:2,max:3,day:4,size:1,target:"电塔的潮湿电弧",price:2,desc:["—","—","传导目标上限 +1","传导目标上限 +2"]},E01:{name:"炽焰",shop:"附魔",source:"附魔",min:0,max:3,day:2,size:1,target:"任意建筑",price:0,desc:["灼烧翻倍。没有灼烧时，附加等量毒素值的灼烧，普通武器改为单发伤害的 20%，向上取整。 无发动能力的辅助建筑每 4 秒触发附魔。","灼烧翻倍。没有灼烧时，附加等量毒素值的灼烧，普通武器改为单发伤害的 20%，向上取整。 无发动能力的辅助建筑每 4 秒触发附魔。","灼烧翻倍。没有灼烧时，附加等量毒素值的灼烧，普通武器改为单发伤害的 20%，向上取整。 无发动能力的辅助建筑每 4 秒触发附魔。","灼烧翻倍。没有灼烧时，附加等量毒素值的灼烧，普通武器改为单发伤害的 20%，向上取整。 无发动能力的辅助建筑每 4 秒触发附魔。"]},E02:{name:"剧毒",shop:"附魔",source:"附魔",min:0,max:3,day:2,size:1,target:"任意建筑",price:0,desc:["毒素翻倍。没有毒素时，附加等量灼烧值的毒素，普通武器改为单发伤害的 20%，向上取整。 无发动能力的辅助建筑每 4 秒触发附魔。","毒素翻倍。没有毒素时，附加等量灼烧值的毒素，普通武器改为单发伤害的 20%，向上取整。 无发动能力的辅助建筑每 4 秒触发附魔。","毒素翻倍。没有毒素时，附加等量灼烧值的毒素，普通武器改为单发伤害的 20%，向上取整。 无发动能力的辅助建筑每 4 秒触发附魔。","毒素翻倍。没有毒素时，附加等量灼烧值的毒素，普通武器改为单发伤害的 20%，向上取整。 无发动能力的辅助建筑每 4 秒触发附魔。"]},E03:{name:"锋锐",shop:"附魔",source:"附魔",min:0,max:3,day:2,size:1,target:"任意建筑",price:0,desc:["直接伤害翻倍。纯火焰或毒素物品每次施加效果时额外造成对应层数 5 倍的伤害。 无发动能力的辅助建筑每 4 秒触发附魔。","直接伤害翻倍。纯火焰或毒素物品每次施加效果时额外造成对应层数 5 倍的伤害。 无发动能力的辅助建筑每 4 秒触发附魔。","直接伤害翻倍。纯火焰或毒素物品每次施加效果时额外造成对应层数 5 倍的伤害。 无发动能力的辅助建筑每 4 秒触发附魔。","直接伤害翻倍。纯火焰或毒素物品每次施加效果时额外造成对应层数 5 倍的伤害。 无发动能力的辅助建筑每 4 秒触发附魔。"]},E06:{name:"潮湿",shop:"附魔",source:"附魔",min:0,max:3,day:2,size:1,target:"任意建筑",price:0,desc:["每次攻击使目标潮湿并减速 20%，持续 1 秒。 无发动能力的辅助建筑每 4 秒触发附魔。","每次攻击使目标潮湿并减速 20%，持续 1 秒。 无发动能力的辅助建筑每 4 秒触发附魔。","每次攻击使目标潮湿并减速 20%，持续 1 秒。 无发动能力的辅助建筑每 4 秒触发附魔。","每次攻击使目标潮湿并减速 20%，持续 1 秒。 无发动能力的辅助建筑每 4 秒触发附魔。"]},E07:{name:"燃油",shop:"附魔",source:"附魔",min:0,max:3,day:2,size:1,target:"任意建筑",price:0,desc:["每次攻击使目标浸油并减速 20%，持续 1 秒。 无发动能力的辅助建筑每 4 秒触发附魔。","每次攻击使目标浸油并减速 20%，持续 1 秒。 无发动能力的辅助建筑每 4 秒触发附魔。","每次攻击使目标浸油并减速 20%，持续 1 秒。 无发动能力的辅助建筑每 4 秒触发附魔。","每次攻击使目标浸油并减速 20%，持续 1 秒。 无发动能力的辅助建筑每 4 秒触发附魔。"]},E09:{name:"急速",shop:"附魔",source:"附魔",min:0,max:3,day:2,size:1,target:"任意建筑",price:0,desc:["发动时随机加速一件己方其他读条装备 1 秒。 无发动能力的辅助建筑每 4 秒触发附魔。","发动时随机加速一件己方其他读条装备 1 秒。 无发动能力的辅助建筑每 4 秒触发附魔。","发动时随机加速一件己方其他读条装备 1 秒。 无发动能力的辅助建筑每 4 秒触发附魔。","发动时随机加速一件己方其他读条装备 1 秒。 无发动能力的辅助建筑每 4 秒触发附魔。"]},E12:{name:"回响",shop:"附魔",source:"附魔",min:0,max:3,day:7,size:1,target:"任意建筑",price:0,desc:["每次发动额外发动一次。额外轮不会再次触发回响。 无发动能力的辅助建筑每 4 秒触发附魔。","每次发动额外发动一次。额外轮不会再次触发回响。 无发动能力的辅助建筑每 4 秒触发附魔。","每次发动额外发动一次。额外轮不会再次触发回响。 无发动能力的辅助建筑每 4 秒触发附魔。","每次发动额外发动一次。额外轮不会再次触发回响。 无发动能力的辅助建筑每 4 秒触发附魔。"]},K01:{name:"孤注一掷",shop:"技能",source:"技能",min:0,max:0,day:1,size:1,target:"",price:0,desc:["场上只有一把武器时，该武器直击伤害翻倍，每轮弹丸总数翻倍，包含本夜新增的弹丸。"]},K02:{name:"蜂群战术",shop:"技能",source:"技能",min:0,max:0,day:1,size:1,target:"",price:0,desc:["场上每有一件小型建筑，己方全部建筑伤害 +4、暴击率 +5%。"]},K03:{name:"重工业",shop:"技能",source:"技能",min:0,max:0,day:1,size:1,target:"",price:0,desc:["大型读条建筑开战发动一次。每次读条完成，其他大型建筑充能 1 秒。"]},K04:{name:"首尾相连",shop:"技能",source:"技能",min:0,max:0,day:1,size:1,target:"",price:0,desc:["首尾视为相邻。相邻常驻的伤害、弹数、暴击与元素加成、相邻触发的加速时长翻倍。"]},K05:{name:"中央枢纽",shop:"技能",source:"技能",min:0,max:0,day:1,size:1,target:"",price:0,desc:["最靠近已解锁格中心的读条建筑为核心（同距取左）。邻居发动时核心充能 1 秒，核心发动时两侧加速 2 秒。"]},K06:{name:"对称美学",shop:"技能",source:"技能",min:0,max:0,day:1,size:1,target:"",price:0,desc:["从两端逐件配对。同尺寸时，一方完成读条，另一方加速 2 秒。"]},K07:{name:"火力倾泻",shop:"技能",source:"技能",min:0,max:0,day:1,size:1,target:"",price:0,desc:["每射出 3 发武器弹丸，全部武器本夜伤害 +2。"]},K08:{name:"一击必杀",shop:"技能",source:"技能",min:0,max:0,day:1,size:1,target:"",price:0,desc:["基础冷却至少 2 秒的武器，每秒基础冷却使直击伤害 +20%。"]},K09:{name:"弹药生产线",shop:"技能",source:"技能",min:0,max:0,day:1,size:1,target:"",price:0,desc:["每把弹丸武器每次完成读条后，本夜每轮多射 1 发。"]},K10:{name:"致命节奏",shop:"技能",source:"技能",min:0,max:0,day:1,size:1,target:"",price:0,desc:["每次直击命中，本夜暴击率 +1%。每溢出 1% 暴击率转为 2% 暴击伤害。"]},K11:{name:"穿甲弹头",shop:"技能",source:"技能",min:0,max:0,day:1,size:1,target:"",price:0,desc:["直击无视一半护甲，命中后削减目标 5 个百分点护甲，全队受益。对零甲敌人直击伤害 +30%。"]},K12:{name:"弹射理论",shop:"技能",source:"技能",min:0,max:0,day:1,size:1,target:"",price:0,desc:["每发弹丸命中后弹射至另一个敌人，造成等量伤害。无其他目标则对原目标追加 50%。"]},K13:{name:"热失控",shop:"技能",source:"技能",min:0,max:0,day:1,size:1,target:"",price:0,desc:["每次爆燃，本夜全场灼烧 +2。爆燃击杀会扩散剩余灼烧至附近敌人。"]},K14:{name:"瘟疫传播",shop:"技能",source:"技能",min:0,max:0,day:1,size:1,target:"",price:0,desc:["死亡敌人的毒素按 50% 传给附近至多 3 名敌人。仅剩一名敌人时施毒翻倍。"]},K15:{name:"冰封反应",shop:"技能",source:"技能",min:0,max:0,day:1,size:1,target:"",price:0,desc:["每施加 5 次潮湿，冻结最前方至多 2 名潮湿敌人 1 秒。每成功冻结一名敌人，本夜武器伤害 +3。"]},K16:{name:"超导体",shop:"技能",source:"技能",min:0,max:0,day:1,size:1,target:"",price:0,desc:["直击潮湿目标时向附近最多 2 个潮湿敌人各传导 80% 伤害。无其他目标时追加 50%。"]},K17:{name:"化学反应",shop:"技能",source:"技能",min:0,max:0,day:1,size:1,target:"",price:0,desc:["施毒时附加等量灼烧，施加灼烧时附加等量毒素。转化只计算一次。"]},K18:{name:"绝对零度",shop:"技能",source:"技能",min:0,max:0,day:1,size:1,target:"",price:0,desc:["对冻结目标伤害 +200%。解冻时追加冻结期间全队累计伤害的 30%。"]},K19:{name:"永动机",shop:"技能",source:"技能",min:0,max:0,day:1,size:1,target:"",price:0,desc:["每有 4 种不同建筑完成读条，全场充能 1 秒，本夜武器伤害 +5。"]},K20:{name:"时间回溯",shop:"技能",source:"技能",min:0,max:0,day:1,size:1,target:"",price:0,desc:["每件读条建筑首次发动后立即充满下一轮。"]},K21:{name:"超频运转",shop:"技能",source:"技能",min:0,max:0,day:1,size:1,target:"",price:0,desc:["每次加速一件建筑，该建筑本夜攻击力 +5。"]},K22:{name:"精密调度",shop:"技能",source:"技能",min:0,max:0,day:1,size:1,target:"",price:0,desc:["最左读条建筑每发动两次，最右读条建筑额外发动一次。最右完成读条时，最左加速 2 秒。"]},K23:{name:"战争工厂",shop:"技能",source:"技能",min:0,max:0,day:1,size:1,target:"",price:0,desc:["每晚结束获得 2 件战利品。战利品提供的永久数值翻倍。"]},B76:{name:"水炮",shop:"物品",source:"建筑",min:2,max:3,day:6,size:3,target:"",price:0,desc:["—","—","8s · 启动后持续发射水束，每 0.5 秒无限贯穿，造成 45 伤害并使目标潮湿 2 秒。","8s · 启动后持续发射水束，每 0.5 秒无限贯穿，造成 85 伤害并使目标潮湿 2 秒。"]},B77:{name:"阵列",shop:"物品",source:"建筑",min:2,max:3,day:6,size:3,target:"",price:0,desc:["—","—","12s · 己方其他物品每次暴击充能 2 秒。齐射 6 束，每束 34 伤。","12s · 己方其他物品每次暴击充能 2 秒。齐射 9 束，每束 58 伤。"]},B78:{name:"鬼面",shop:"物品",source:"建筑",min:1,max:3,day:2,size:2,target:"",price:0,desc:["—","暴击 · 己方暴击时，两侧火焰物品本夜灼烧 +1。","暴击 · 己方暴击时，两侧火焰物品本夜灼烧 +2。","暴击 · 己方暴击时，两侧火焰物品本夜灼烧 +3。"]},B79:{name:"军刀",shop:"物品",source:"建筑",min:1,max:3,day:2,size:2,target:"",price:0,desc:["—","3s · 造成 12 伤。己方暴击时，己方全部建筑本夜伤害 +2。","3s · 造成 20 伤。己方暴击时，己方全部建筑本夜伤害 +4。","3s · 造成 36 伤。己方暴击时，己方全部建筑本夜伤害 +6。"]},B80:{name:"引星仪",shop:"物品",source:"建筑",min:1,max:3,day:2,size:1,target:"",price:0,desc:["—","常驻 · 全部物品暴击率 +15%。","常驻 · 全部物品暴击率 +25%。","常驻 · 全部物品暴击率 +35%。"]},B81:{name:"焰轮",shop:"物品",source:"建筑",min:1,max:3,day:2,size:2,target:"",price:0,desc:["—","3s · 施加 5 层灼烧。自身暴击率 +15%。","3s · 施加 10 层灼烧。自身暴击率 +30%。","3s · 施加 15 层灼烧。自身暴击率 +45%。"]},B83:{name:"雷鼓",shop:"物品",source:"建筑",min:2,max:3,day:6,size:1,target:"",price:0,desc:["—","—","暴击 · 每次己方暴击，随机使一件可读条物品加速 1 秒。","暴击 · 每次己方暴击，随机使一件可读条物品加速 1 秒。"]},B84:{name:"断头台",shop:"物品",source:"建筑",min:2,max:3,day:6,size:2,target:"",price:0,desc:["—","—","4s · 对生命最高者发射 2 发弹丸，每发 140 伤。暴击伤害为 200%。","4s · 对生命最高者发射 2 发弹丸，每发 210 伤。暴击伤害为 300%。"]},B85:{name:"校准器",shop:"物品",source:"建筑",min:1,max:3,day:2,size:1,target:"",price:0,desc:["—","暴击 · 左邻暴击时，右邻充能 0.5 秒。","暴击 · 左邻暴击时，右邻充能 1 秒。","暴击 · 左邻暴击时，右邻充能 1.5 秒。"]},B86:{name:"碎星弩",shop:"物品",source:"建筑",min:1,max:3,day:2,size:2,target:"",price:0,desc:["—","4s · 发射 3 发，每发 6 伤。自身首次暴击后，本夜每轮多射 2 发。","4s · 发射 4 发，每发 12 伤。自身首次暴击后，本夜每轮多射 3 发。","4s · 发射 5 发，每发 18 伤。自身首次暴击后，本夜每轮多射 4 发。"]},B87:{name:"棱镜",shop:"物品",source:"建筑",min:2,max:3,day:6,size:1,target:"",price:0,desc:["—","—","常驻 · 右邻每 1% 暴击率额外提供 2% 暴击伤害。","常驻 · 右邻每 1% 暴击率额外提供 3% 暴击伤害。"]},B88:{name:"暗潮瓶",shop:"物品",source:"建筑",min:1,max:3,day:2,size:1,target:"",price:0,desc:["—","3s · 对最前方施加 4 层毒，潮湿目标额外施加 3 层。自身暴击率 +25%。","3s · 对最前方施加 8 层毒，潮湿目标额外施加 6 层。自身暴击率 +25%。","3s · 对最前方施加 12 层毒，潮湿目标额外施加 9 层。自身暴击率 +25%。"]},B89:{name:"破城锥",shop:"物品",source:"建筑",min:1,max:3,day:2,size:2,target:"",price:0,desc:["—","3s · 造成 24 伤，自身暴击率 +20%。暴击时削减目标 3 个百分点护甲。","3s · 造成 48 伤，自身暴击率 +20%。暴击时削减目标 6 个百分点护甲。","3s · 造成 72 伤，自身暴击率 +20%。暴击时削减目标 9 个百分点护甲。"]},B90:{name:"猎隼",shop:"物品",source:"建筑",min:0,max:3,day:1,size:1,target:"",price:0,desc:["3s · 造成 9 伤。自身未暴击时本夜暴击率 +10%。","3s · 造成 15 伤。自身未暴击时本夜暴击率 +15%。","3s · 造成 24 伤。自身未暴击时本夜暴击率 +20%。","3s · 造成 38 伤。自身未暴击时本夜暴击率 +25%。"]},B91:{name:"弹跳枪管",shop:"物品",source:"建筑",min:2,max:3,day:8,size:2,target:"",price:0,desc:["—","—","左邻武器每轮每 4 发合成 1 枚重弹，伤害 ×7，弹射 3 次。余弹正常发射。","左邻武器每轮每 4 发合成 1 枚重弹，伤害 ×9，弹射 5 次。余弹正常发射。"]},B92:{name:"超级计算机",shop:"物品",source:"建筑",min:3,max:3,day:11,size:3,target:"",price:0,desc:["—","—","—","其他物品每有一种不同的基础冷却，全场冷却缩短 6%，上限 36%。满 6 种时全场开战充能 2 秒。"]},B93:{name:"引信盘",shop:"物品",source:"建筑",min:2,max:3,day:8,size:2,target:"",price:0,desc:["—","—","自己施加的浸油被任意人点燃时，右邻充能 1 秒。","自己施加的浸油被任意人点燃时，两邻充能 1 秒。"]},B94:{name:"万能弹匣",shop:"物品",source:"建筑",min:2,max:3,day:8,size:2,target:"",price:0,desc:["—","—","左邻武器增加右邻武器基础弹数的 50%，向上取整。","左邻武器增加右邻武器的基础弹数。"]},B95:{name:"死亡熔炉",shop:"物品",source:"建筑",min:2,max:3,day:10,size:3,target:"",price:0,desc:["—","—","6s · 对全体施加 20 灼烧。敌人阵亡时，将其剩余灼烧的 50% 存入熔炉，下一轮一并释放。","6s · 对全体施加 20 灼烧。敌人阵亡时，将其剩余灼烧的 100% 存入熔炉，下一轮一并释放。"]},B96:{name:"瘟疫母体",shop:"物品",source:"建筑",min:3,max:3,day:11,size:3,target:"",price:0,desc:["—","—","—","8s · 对全体施加 15 毒，单个敌人时 ×5。己方每次施毒使本物品本夜毒素 +1。"]},B97:{name:"极寒反应堆",shop:"物品",source:"建筑",min:2,max:3,day:8,size:3,target:"",price:0,desc:["—","—","6s · 己方施加潮湿或冻结时积 1 层寒气。消耗全部寒气，每层加射 1 枚 30 伤冰晶，命中潮湿目标伤害翻倍。","6s · 己方施加潮湿或冻结时积 1 层寒气。消耗全部寒气，每层加射 1 枚 60 伤冰晶，命中潮湿目标伤害翻倍。"]},B98:{name:"卫星轨道炮",shop:"物品",source:"建筑",min:3,max:3,day:11,size:3,target:"",price:0,desc:["—","—","—","15s · 打击最高生命目标，500 伤无视护甲，3 格溅射半伤。其他物品完成读条时本夜 +100 伤，获得充能时本炮充能 0.5 秒。"]},B99:{name:"军火大亨",shop:"物品",source:"建筑",min:2,max:3,day:10,size:2,target:"",price:0,desc:["—","—","每持有 5 金，己方全场 +3 伤、+2% 暴击率。","每持有 5 金，己方全场 +5 伤、+3% 暴击率。"]},B100:{name:"引雷针",shop:"物品",source:"建筑",min:1,max:3,day:2,size:1,target:"",price:0,desc:["—","3s · 使前方 2 个敌人导电 2 秒，若已潮湿则延长至 4 秒。任意人直击导电目标会向另一敌人额外弹射一次。","3s · 使前方 4 个敌人导电 2 秒，若已潮湿则延长至 4 秒。任意人直击导电目标会向另一敌人额外弹射一次。","3s · 使前方 6 个敌人导电 2 秒，若已潮湿则延长至 4 秒。任意人直击导电目标会向另一敌人额外弹射一次。"]},B101:{name:"雷暴线圈",shop:"物品",source:"建筑",min:2,max:3,day:6,size:2,target:"",price:0,desc:["—","—","全队对你打湿的敌人每累计 20 次直击，释放全场雷暴，造成 60 伤并附加 2 秒导电。雷暴本身不计数。","全队对你打湿的敌人每累计 20 次直击，释放全场雷暴，造成 120 伤并附加 2 秒导电。雷暴本身不计数。"]},B102:{name:"暴雨云",shop:"物品",source:"建筑",min:1,max:3,day:2,size:2,target:"",price:0,desc:["—","4s · 对前方 4 个敌人施加 3 秒潮湿，已潮湿的敌人额外导电 2 秒。","4s · 对前方 7 个敌人施加 3 秒潮湿，已潮湿的敌人额外导电 2 秒。","4s · 对前方 10 个敌人施加 3 秒潮湿，已潮湿的敌人额外导电 2 秒。"]},B103:{name:"潮汐弩",shop:"物品",source:"建筑",min:1,max:3,day:4,size:2,target:"",price:0,desc:["—","3s · 射出 3 枚 12 伤水箭，命中附加 2 秒潮湿。命中已导电的目标时本物品充能 0.5 秒。","3s · 射出 3 枚 26 伤水箭，命中附加 2 秒潮湿。命中已导电的目标时本物品充能 0.5 秒。","3s · 射出 3 枚 48 伤水箭，命中附加 2 秒潮湿。命中已导电的目标时本物品充能 0.5 秒。"]},B104:{name:"冰晶棱镜",shop:"物品",source:"建筑",min:2,max:3,day:6,size:1,target:"",price:0,desc:["—","—","己方冻结敌人或触发冰裂时，使附近 3 个其他敌人潮湿 2 秒并导电 2 秒。","己方冻结敌人或触发冰裂时，使附近 5 个其他敌人潮湿 2 秒并导电 2 秒。"]},E13:{name:"导电",shop:"附魔",source:"附魔",min:0,max:3,day:2,size:1,target:"任意建筑",price:0,desc:["每次攻击附加 2 秒导电。任意人直击导电敌人时等伤弹射至另一敌人一次。被动辅助每 4 秒施加。","每次攻击附加 2 秒导电。任意人直击导电敌人时等伤弹射至另一敌人一次。被动辅助每 4 秒施加。","每次攻击附加 2 秒导电。任意人直击导电敌人时等伤弹射至另一敌人一次。被动辅助每 4 秒施加。","每次攻击附加 2 秒导电。任意人直击导电敌人时等伤弹射至另一敌人一次。被动辅助每 4 秒施加。"]},E14:{name:"鹰眼",shop:"附魔",source:"附魔",min:0,max:3,day:2,size:1,target:"任意建筑",price:0,desc:["本物品暴击率 +30%。无伤害、火焰和毒素的辅助改为给相邻物品各 +15% 暴击率。","本物品暴击率 +30%。无伤害、火焰和毒素的辅助改为给相邻物品各 +15% 暴击率。","本物品暴击率 +30%。无伤害、火焰和毒素的辅助改为给相邻物品各 +15% 暴击率。","本物品暴击率 +30%。无伤害、火焰和毒素的辅助改为给相邻物品各 +15% 暴击率。"]},E15:{name:"预热",shop:"附魔",source:"附魔",min:0,max:3,day:2,size:1,target:"任意建筑",price:0,desc:["开战时充能自身冷却的 50%。无冷却的物品改为给相邻读条物品各充能 1 秒。","开战时充能自身冷却的 50%。无冷却的物品改为给相邻读条物品各充能 1 秒。","开战时充能自身冷却的 50%。无冷却的物品改为给相邻读条物品各充能 1 秒。","开战时充能自身冷却的 50%。无冷却的物品改为给相邻读条物品各充能 1 秒。"]}},eu=[["工虫","14–16s","2","追上前排，吸引自动火力。","趁工虫密集时用范围武器。"],["铁盾虫","18s","3","3.5 格内就近保护两只非盾同伴，所受直击伤害降低 40%。","冻结铁盾虫可暂停保护。溅射能绕过保护。"],["蜜蜂医师","16s","2","每 3 秒治疗 4 格内缺血最多的一名同伴，最多回复 {heal} 点（每位玩家 25 点）。","看绿十字，尽量在下次治疗前击破。"],["战鼓虫","15s","2","每 4 秒令 3.75 格内其他同伴提速 50%，持续 2 秒。","留意金环与下一次鼓舞倒计时。"],["撞锤虫","约 8.5s","6","距墙 5 格时蓄力 1.5 秒，随后移速翻倍。","浸油拖慢冲锋，接近红线前集中火力。"],["破门牛","约 26s","16","距墙 6 格开始冲锋。冲锋前打掉 30% 生命可破角，撞墙伤害降至 8。剩余生命 ≤30% 时只扣 4。","第 4 夜 · 尽早启动，冲锋前浸油。"],["山背龟","42s","28","初始护甲 60%，每 8 秒恢复 15 个百分点，最高 60%。","第 7 夜 · 多叠几轮毒素或弹丸，别只看第一轮。"],["蜂后","40s","32","每 6 秒召两只医师，每只存活医师提供 5% 护甲。半血召两只战鼓虫。","第 10 夜 · 优先击杀医师，削弱蜂后护甲与回复。"],["熔岩巨像","≤50s","25 / 2s","70% 生命召两枚核心，各每 3 秒打墙 2 点。40% 生命移速翻倍，护甲降至 15%。抵墙后每 2 秒砸 25，必须击杀。","第 12 夜 · 核心会随巨像一起消失。"]],tu={5:["裂蹄兽","30s","16","半血时召两只撞锤虫。","第 4 夜 · 留意冲锋红线，提前切换集火。"],6:["孵化巨龟","42s","28","生命每降 25% 放出三只工虫，共三批。","第 7 夜 · 可用弹射或范围伤害清理工虫。"],7:["战鼓女王","40s","32","每 6 秒召战鼓虫和撞锤虫各一只，半血召两只铁盾虫。","第 10 夜 · 铁盾虫会保护女王，优先击破。"],8:["攻城母舰","50s","25 / 2s","每 6 秒炮击城墙 2 点，生命降至 70% 和 40% 时分别召 2 和 3 只撞锤虫。抵墙后每 2 秒打墙 25。","第 12 夜 · 击毁母舰并清理残余虫群。"]},Hn=(i,e)=>e&&tu[i]||eu[i],Fs="#121328",Ft="#302e4c",ot="#fff8d8",Ii=["#6bddec","#ff8a77","#83e09f","#fec867"],vo={E01:"#ff763d",E02:"#a7fa47",E03:"#ffc452",E06:"#5ac2ff",E07:"#bd81fa",E09:"#59ffd9",E12:"#d393ff",E13:"#ffe967",E14:"#ff8979",E15:"#92d5ff"};function ni(i,e){const t=document.createElement("canvas");return t.width=i,t.height=e,t}function Ur(i){const e=(r,a,l,o,c=Fs)=>{i.fillStyle=c,i.fillRect(r,a,l,o)},t=(r,a,l,o,c)=>{e(r-1,a-1,l+2,o+2),e(r,a,l,o,c)},n=(r,a,l,o,c=Fs)=>{for(let d=-o;d<=o;d++){const h=Math.round(l*Math.sqrt(1-d*d/(o+.25)**2));e(r-h,a+d,2*h+1,1,c)}};return{box:e,block:t,oval:n,gem:(r,a,l,o,c,d,h)=>{n(r,a,l+1,o+1),n(r,a,l,o,c),n(r,a-1,l-1,o-1,d),e(r-l+2,a-o+2,Math.max(2,l-2),1,h),e(r-l+3,a-o+1,2,1,h)}}}const xo=new Map;function Fr(i,e,t=!1){const n=t&&i>=5,s=(n?i+4:i)*4+e,r=xo.get(s);if(r)return r;const a=i>=5,l=ni(a?60:30,a?52:28),o=l.getContext("2d"),{box:c,block:d,oval:h,gem:u}=Ur(o);o.translate(l.width/2,l.height/2);const p=e%2,m=[0,1,0,-1][e],x=(f,v,S="#ffe095")=>{c(f-1,v-1,4,4),c(f,v,2,2,S),c(f,v,1,1,"#fff")},g=(f,v)=>{h(f,v,4,2),h(f,v,3,1,"#91ccc4"),c(f-2,v-1,4,1,"#d7fff3")};if(i!==2&&!a)for(let f=-1;f<=1;f++){const v=f*5,S=f?m:-m;c(v,4,2,4),c(v+S-1,7,3,2),c(v+S,6,1,2,"#736194")}switch(o.translate(0,-p),n?i+4:i){case 9:for(const f of[-1,1])for(const v of[-1,1]){const S=f*10+v*(3+2*m*f);d(S-3,5,5,10,"#30425b"),d(S-4,14,8,4,"#672d5d"),c(S,15,1,4,ot)}u(4,-1,17,12,"#313754","#4f5678","#94b8b8");for(const f of[-5,4,13])d(f,-12,6,15,"#774e91"),c(f+1,-11,2,12,"#be9cfa");u(-14,0,10,9,"#383356","#7668a6","#d6c4ff");for(const f of[-21,-10])d(f,-14,4,9,"#c3cce3"),d(f-3,-19,4,6,"#faffdf");d(-24,3,13,5,Ft),x(-20,-2,"#73ffed");break;case 10:for(const f of[-1,1])d(f*12+m*f-3,6,6,10,"#375755"),d(f*12+m*f-5,14,9,3,"#629764");u(-17,4,9,7,"#285449","#52ad7b","#aeebb0"),x(-23,2),u(4,-1,19,12,"#4f3a49","#93576f","#edaba1");for(const[f,v]of[[-8,-6],[1,-12],[12,-9],[17,0],[-1,-2]])u(f,v,5,7,"#856a51","#f1bf7b",ot),c(f-2,v,3,2,"#ac7459");d(-13,5,36,4,"#6f4f48"),c(-12,5,34,1,"#c9a370");break;case 11:for(const f of[-1,1])u(8,f*(12+m*3),12,5,"#8a536a","#e69392","#ffeab2"),u(-1,f*13,6,5,"#b83447","#fa885e",ot);u(2,0,15,9,"#8f2d4b","#d64937","#ffaf52"),u(-13,0,8,8,"#5f2341","#973d53","#ffc277"),d(-19,-10,13,3,"#eb953b");for(const f of[-19,-14,-9])d(f,-15,2,6,"#ffcf4b");x(-18,-2),x(-13,-2),d(-6,-5,17,13,"#b63930");for(const f of[-4,0,4,8])c(f,-4,1,12,"#ffda80");u(2,-5,9,3,"#da612b","#ffb255",ot);for(const f of[-1,1]){const v=2+f*11;d(v,-11+m*f*3,1,9,"#ffe09a"),h(v,-12+m*f*3,2,2,ot)}break;case 12:for(const f of[-17,0,17])d(f-3,6,6,6,"#224867"),u(f,12+p,3,3,"#4d9bff","#5ff5ff",ot);u(1,-3,19,12,"#232957","#38477c","#70a3e3"),d(-15,-8,22,6,"#171b38");for(let f=-13;f<6;f+=4)c(f,-7,2,3,"#84fcfd");d(1,-19,12,5,"#395485"),u(7,-20,3,2,"#2a83ce","#50c7e5",ot),u(0,2,26,6,"#222341","#64649b","#a5a1da");for(let f=-21;f<=21;f+=7)c(f,2,4,2,"#f9a546");d(-26,7,20,4,"#28254d"),d(-28,6,5,6,"#7789b6"),c(-28,7,2,4,"#fe6674");break;case 0:c(-9,-6+m,2,6),c(-11,-7+m,3,2),c(3,-6-m,4,3),u(1,0,7,5,"#65377b","#ab63d1","#ffb3f9"),c(1,-4,1,6,"#854095"),c(3,-3,2,1,"#f9afff"),h(-5,1,4,4),c(-8,-1,6,3,Ft),c(-10,4,4,1),x(-7,0);break;case 1:u(2,0,8,6,"#284788","#3a87ce","#71d9ff");for(let f=-2;f<=5;f+=4)c(f,-6,1,11,"#233969"),c(f+1,-5,1,3,"#84dbfd");d(-6,-4,7,6,"#25345d"),x(-4,-2,"#ffbc3c"),d(-11,-8,4,15,"#457eb0"),d(-10,-9,5,4,"#6bc9fb"),c(-11,-7,2,14,"#a4ecff"),c(-9,2,2,5,"#29527d"),d(-12,-2,6,3,"#e6a24b"),c(-12,-2,6,1,ot);break;case 2:g(-3,-6+m*2),g(4,-7+m*2),c(7,0,6,2),u(2,0,8,5,"#15796e","#38d198","#cbffe5"),c(7,-4,2,8,"#195866"),h(-6,1,4,4),x(-8,0,"#75ffd2"),c(1,-3,2,8,ot),c(-2,0,8,2,ot),g(5,5-m*2);break;case 3:u(1,0,8,6,"#963124","#f17e31","#ffd872"),h(-6,0,4,4),x(-8,-1),d(-2,-5,10,9,"#bb5039");for(let f=0;f<3;f++)c(f*3,-4,1,8,"#ff9754");c(-3,-5,12,2,"#ffbe37"),c(-3,3,12,2,"#ffbe37"),h(2,-5,6,2),h(2,-5,5,1,"#ffe6ab");for(let f of[-1,1]){const v=-8+f*m*2;c(2+f*7,v,1,-v,"#ffcd6e"),c(2+f*6,v,2,1,"#ffcd6e"),h(2+f*5,v-1,2,2),h(2+f*5,v-1,1,1,ot)}break;case 4:u(2,0,8,6,"#862c4b","#e04552","#ff9a68"),c(3,-5,2,10,"#bc334e"),c(6,-3,1,7,"#ff8255"),d(-7,-3,6,7,Ft),x(-6,-2,"#ff4848"),d(-12,-1,6,4,"#c3a490"),d(-13,-6,3,12,"#b25e44"),c(-13,-6,1,12,ot),c(-12,-5,2,5,"#ffae6d");break;case 5:c(14,-8,10,2),c(22,-11+m,2,5),h(23,-13+m,2,3,"#fb663b");for(let f of[-1,1])for(let v of[-1,1]){const S=4+f*10+v*(3+3*m*f);d(S-3,6-p,5,11,v===1?"#8e423a":"#4a2b41"),d(S-4,15-p,7,3,Ft),c(S-4,15-p,6,1,"#c87746")}u(3,-1,15,12,"#632938","#ab4333","#ff9652");for(let f=0;f<3;f++){const v=-8+f*7;d(v,-13,6,9,"#492c46"),c(v,-13,6,2,"#ff8340"),c(v,-11,1,7,"#cc4a2c"),c(v+2,-15,2,4,"#ffce66")}u(-12,0,10,10,"#5b2a31","#a33c24","#fe7952"),d(-22,4,12,6,"#814441"),c(-22,6,2,2),c(-17,6,2,2);for(let f of[-23,-9])d(f,-9,5,7,"#d79461"),d(f-3,-13,5,7,"#e6aa7b"),c(f-4,-15,2,6,ot),c(f-4,-12,5,2,ot);d(-20,-3,10,4,"#4b2335"),c(-20,-2,7,2,"#ff5b22"),c(-19,-2,3,2,ot),c(-15,-4,7,2,"#ffae2b"),c(-20,9,1,4,"#ffb12c"),c(-16,9,1,4,"#ffb12c"),c(-20,12,5,2,ot);break;case 6:for(let f of[-1,1]){const v=f*12+m*f;d(v-2,6,7,9,"#307873"),d(v-5,12-p,10,4,"#205867");for(let S=0;S<3;S++)c(v-5+3*S,15-p,2,2,"#f6c988")}u(-16,4,9,7,"#205465","#3fab94","#bcffad"),x(-22,3),c(-25,8,10,1),u(4,-2,18,13,"#253858","#316284","#84cec8");for(let f=-1;f<=1;f++){const v=4+f*10,S=-6+Math.abs(f)*5;u(v,S,5,7,"#2f5975","#408891","#a6e7be"),d(v-4,S-8,9,4,"#379865"),c(v-4,S-8,9,2,"#9edd76");for(let y=0;y<3;y++)c(v+2*y-3,S-10-y%2,2,3,"#75be63")}d(-14,5,36,4,"#b68950"),c(-14,5,36,2,"#ffe1a0");for(let f=0;f<6;f++)c(f*6-10,6,1,3,"#704f42");break;case 7:for(let f of[-1,1]){const v=f*(12+m*4);u(7,v,11,5,"#5180a5","#97dce0","#f6fff0"),u(1,v+f*3,6,4,"#5685ac","#75bace","#bdfff9")}d(16,-1,10,2,"#ec9a5b"),u(5,0,14,9,"#a25436","#f6ae2c","#ffeba1");for(let f=2;f<15;f+=6)c(f,-8,3,17,Ft),c(f,-6,1,6,"#60566c");u(-10,0,8,8,"#542c57","#a9487a","#ff94a3"),d(-17,-2,12,5,Ft),x(-16,-1,"#83ffe5"),x(-10,-1,"#83ffe5"),d(-17,-10,14,4,"#ed7a36");for(let f of[-17,-11,-5]){const v=f===-11?-16:-14;d(f,v,2,-8-v,"#ffd34f"),c(f,v,2,2,ot)}c(-17,-9,14,2,"#ffcd2e"),u(-10,-8,2,2,"#41a493","#59fddd",ot);for(let f of[-1,1])c(-10,6,2,6),c(-10,10,5*f,2),h(-10+f*5,11,2,2);break;case 8:for(let f of[-1,1]){const v=f*7+m*f*3;d(v-3,7,8,13,"#8e4352"),d(v-6,15-p,11,6,Ft),c(v-5,15-p,8,2,"#ff8844"),c(v,9,2,5,"#ff5d29")}u(0,-1,14,14,"#382844","#873548","#ff8240"),u(0,0,7,8,"#a8311c","#f85821","#ffc334"),u(0,1,4,5,"#ff8d24","#ffd044",ot);for(let f of[-1,1]){const v=15*f,S=f*m*3;d(v-5,S-10,10,17,"#e34322"),u(v,S-8,7,7,"#422944","#743c55","#d77855"),d(v-5,S+3,10,10,Ft),c(v-5,S+4,10,2,"#fc6e29");for(let y=-1;y<=1;y++)c(v+3*y-1,S+8,2,5,"#803746");c(v,S-18,2,9,"#ff6123"),c(v,S-16,1,6,"#ffe045")}d(-9,-19,13,12,Ft),c(-9,-19,11,2,"#ac5150"),c(-10,-14,10,3,"#fa5423"),c(-9,-13,6,1,ot),c(-8,-8,9,2,"#ff8136");break}return xo.set(s,l),l}const Nr=new Map;function Mo(i,e=!1){const t=e&&i>=5?i+4:i;return Nr.has(t)||Nr.set(t,Fr(i,0,e).toDataURL()),Nr.get(t)}const nu=["#cf8761","#bad7f8","#ffce4d","#86fff4"],Ns=new Map;function Br(i){return[3,5,35,55].includes(i)?"howitzer":[2,7,52,103].includes(i)?"bow":[4,8,43].includes(i)?"rockets":[6,10,14,36,40,77,97,98,100,101].includes(i)?"rail":[11,12,13,15,28,30,31,32,33,38,74,76,88,95,96,102].includes(i)?"chemical":[1,9,53,54,65].includes(i)?"gatling":"support"}function yo(i,e){var U,N,W;const t=i.map(B=>({id:+B.code.slice(1),rank:B.rank,slot:B.slot})),n=t.sort((B,H)=>H.rank-B.rank||B.slot-H.slot).map(B=>Br(B.id)),s=n.find(B=>B!=="support")||"gatling",r=nu[((U=t.find(B=>Br(B.id)===s))==null?void 0:U.rank)??0],a=Ii[e],l=n.includes("rockets")||n.includes("howitzer")&&s!=="howitzer",o=n.includes("rail")||t.some(B=>[18,19,20,22].includes(B.id)),c=(N=t.find(B=>Br(B.id)==="chemical"))==null?void 0:N.id,d=(W=i.find(B=>B.enchant))==null?void 0:W.enchant,h=c?[13,38,76,102].includes(c)?"#56daff":[32,33,74,88,96].includes(c)?"#bbfa54":[11,15].includes(c)?"#ce92ff":"#ff8045":vo[d??""],u=n.filter(B=>B===s).length>1||t.some(B=>B.id===25),p=[e,s,r,l,o,h,u].join("-"),m=Ns.get(p);if(m)return m;const x=ni(40,36),g=ni(44,34),f=x.getContext("2d");f.translate(20,18);const v="#7588a3",S="#c7ddee",y="#384664";{const{box:B,block:H,gem:se}=Ur(f);H(-14,-10,23,21,Ft);for(const X of[-11,8]){H(-12,X,20,5,y),B(-11,X,17,1,v);for(let k=-11;k<7;k+=4)B(k,X+1,2,4,Fs)}H(-11,-9,20,17,v),B(-11,-7,20,14,y),B(-11,5,20,3,Ft);for(let X=-8;X<=5;X+=5)B(X,-9,2,1,S);if(l){H(-8,-14,15,6,"#99404b");for(let X=-7;X<5;X+=4)H(X,-13,2,4,"#ffb045");B(-8,-14,15,1,ot)}if(o){H(-13,-5,5,10,Ft);for(let X=-4;X<=3;X+=3)B(-13,X,4,2,"#7dfafa")}h&&(H(-11,6,7,8,y),B(-10,7,5,6,h),B(-10,7,2,4,ot),B(-11,12,7,1,Ft)),se(-1,0,9,8,y,v,S),B(-7,4,14,1,r)}const A=g.getContext("2d");A.translate(12,17);const{box:b,block:T,gem:D}=Ur(A),M=s==="rail"?28:s==="rockets"?19:24,_=(B,H,se)=>{T(3,B,H-4,se,y),b(3,B,H-4,1,S),T(H-6,B-1,6,se+2,v),b(H-1,B-1,1,se+2,Fs),b(H-5,B-1,4,1,ot)};switch(s){case"bow":T(3,-2,16,4,"#9b5949");for(let B of[-1,1])for(let H=0;H<5;H++)T(14-H*2,B*(H*2+3)-1,3,3,r),b(6+H,-B*(H*2+2),1,2,"#e2ded1");b(7,-1,16,2,ot),b(19,-2,3,4,a);break;case"rail":_(-6,M,3),_(3,M,3),b(4,-1,M-2,2,"#bcfffd");for(let B=9;B<19;B+=3)b(B,-6,1,12,"#529acf"),b(B,-4,1,8,"#69f9ff");break;case"rockets":T(3,-9,14,18,"#913849");for(const B of[-7,-1,5])T(6,B-1,12,4,"#ce5952"),b(6,B-1,11,1,"#ffb350"),b(16,B,4,2,ot);break;case"howitzer":_(-5,M,10),T(4,-6,10,12,v),b(5,-6,7,2,S);for(let B=7;B<=11;B+=3)b(B,-3,2,8,y);b(19,-6,2,12,r);break;case"chemical":_(-3,M,6),T(4,-5,12,10,y),b(5,-4,10,7,h),b(6,-3,8,2,ot);for(let B=7;B<=14;B+=4)b(B,-5,1,10,Ft);b(19,-4,1,8,h);break;case"gatling":for(const B of[-5,0,5])_(B-1,M-(B?2:0),2);T(8,-7,6,14,y),b(9,-6,2,12,v),b(11,-7,2,14,r);break}u&&(_(-10,M-4,2),_(8,M-4,2)),D(0,0,7,7,Ft,v,S),T(-5,-4,10,8,a),b(-5,-4,9,1,ot),b(-5,3,10,1,y),T(-3,-2,5,4,y),b(-3,-2,3,3,a),b(-3,-2,2,1,ot);const L={body:x,barrel:g,reach:M,color:a,rank:r};return Ns.size>96&&Ns.clear(),Ns.set(p,L),L}const So=new WeakMap;function iu(i,e){const t=yo(i,e),n=So.get(t);if(n)return n;const s=ni(50,36),r=s.getContext("2d");r.drawImage(t.body,-3,0),r.drawImage(t.barrel,5,1);const a=s.toDataURL();return So.set(t,a),a}const Vn=1160,ii=420,mt=64,Xt=28,Lt=44,wt=(ii-Xt*2)/12;function su(i,e){const t=ni(Vn/2,ii/2),n=t.getContext("2d"),s=t.width,r=t.height;let a=201+i;const l=h=>(a=1664525*a+1013904223>>>0,Math.floor(h*a/4294967296)),o=(h,u,p,m,x)=>{n.fillStyle=x,n.fillRect(h,u,p,m)},c=i>=10,d=n.createLinearGradient(0,0,0,r);d.addColorStop(0,"#17263c"),d.addColorStop(.5,c?"#3f374d":"#25484a"),d.addColorStop(1,"#152137"),n.fillStyle=d,n.fillRect(0,0,s,r);for(let h=0;h<165;h++){const u=l(s),p=l(r),m=14+l(30),x=h%2?"#89b99a09":"#0c13301a";o(u,p,m,2,x),o(u-5,p+2,m+13,4,x),o(u+6,p+6,m-9,2,x)}for(let h=0;h<840;h++){const u=l(s),p=l(r);o(u,p,2+l(4),1,h%2?"#08173545":"#bafeeb16"),h%4||(o(u,p-1,1,1,"#90cb9f43"),o(u+2,p-2,1,2,"#91ca9c3a"))}for(let h=0;h<220;h++){const u=l(s),p=h%2?l(14)-7:r-l(14),m=l(6)+3;o(u-m,p-m,m*2,m*2,"#11243a"),o(u-m+1,p-m,m*2-2,m,"#1d3944"),o(u-m+3,p-m-2,m,m,"#284347"),o(u+1,p-m-2,2,1,"#447264"),h%5===1&&o(u,p-m,1,1,"#d19f75")}for(let h=1;h<=6;h++){const u=(mt+h*4*Lt)/2;for(const p of[8,r-10])o(u-3,p-1,7,4,"#192737"),o(u-2,p,5,1,"#70877b"),o(u,p-1,1,3,"#c1b781")}o(0,0,47,r,"#0d132853"),o(0,0,42,r,"#0c1930");for(let h=0;h<15;h++){const u=h*15;if(o(1,u,32,14,"#424962"),o(1,u,31,2,"#606883"),o(1,u+2,3,11,"#535a70"),o(31,u,7,14,"#768396"),o(32,u+1,5,11,"#4d566d"),o(33,u+3,2,1,"#9ca1a5"),o(38,u+1,3,12,"#25314a"),h%3===1&&(o(30,u-2,9,4,"#241e32"),o(30,u-2,9,1,"#b97744"),o(36,u-1,2,2,"#93623d")),e>0&&h%3<e){for(let p=0;p<4;p++)o(29-p*2,u+4+p*2+l(2),4,2,"#222439");o(28,u+4,3,1,"#ff6a33")}}o(7,0,3,r,"#212339"),o(8,0,1,r,"#975943");for(let h=0;h<5;h++){const u=Math.round((Xt+h*wt*3)/2);o(3,u-5,11,10,"#17182a"),o(4,u-5,9,8,"#a56435"),o(5,u-4,7,7,"#522b39"),o(6,u-3,5,5,"#ffad44"),o(7,u-3,3,4,"#fff5bb");const p=n.createRadialGradient(8,u,0,8,u,22);p.addColorStop(0,"#ff9e4070"),p.addColorStop(1,"#ff9e4000"),n.fillStyle=p,n.fillRect(0,u-22,32,44)}return t}const Ui=2*Math.PI,vn=(i,e,t)=>Math.max(e,Math.min(i,t)),xn=(i,e,t)=>i+(e-i)*t,Bs=(i,e)=>Xt+wt*12*(i+.5)/e,ru={2:"#d9ff94",3:"#ff8d46",4:"#fb6857",6:"#6bf5ff",7:"#ffd84c",8:"#ff6652",10:"#ff69a2",11:"#d5a0ff",12:"#ff9333",13:"#62cdff",14:"#6bf5ff",15:"#b283ff",28:"#ff6431",30:"#ffaa41",31:"#ff7053",32:"#90fc65",33:"#b3ec3e",35:"#ffa045",36:"#8cf7ff",37:"#86dbff",38:"#6fcaff",39:"#bcabff",40:"#ffd4a6",43:"#ff74c4",52:"#6cffdf",53:"#ff90ff",55:"#ffae38",74:"#afff69",97:"#7ce8ff",98:"#ffac63",100:"#ffec78",101:"#ffe961",102:"#58d9ff",103:"#75f4ff",69:"#7cf7ff",70:"#66ffb1",71:"#ffae31",72:"#ff5625"},Or=new Map;function au(i){if(!Or.has(i)){const e=ni(48,48),t=e.getContext("2d"),n=t.createRadialGradient(24,24,0,24,24,24);n.addColorStop(0,i+"ab"),n.addColorStop(.45,i+"52"),n.addColorStop(1,i+"00"),t.fillStyle=n,t.fillRect(0,0,48,48),Or.set(i,e)}return Or.get(i)}class ou{constructor(e,t){j(this,"canvas");j(this,"g");j(this,"cb");j(this,"bg");j(this,"sceneryKey","");j(this,"view",null);j(this,"frame",null);j(this,"received",0);j(this,"actors",new Map);j(this,"skins",[]);j(this,"colors",[]);j(this,"recoil",[]);j(this,"flashes",[]);j(this,"angles",[]);j(this,"effects",[]);j(this,"lastImpact",[]);j(this,"shaken",0);j(this,"reduced",matchMedia("(prefers-reduced-motion: reduce)").matches);j(this,"raf",0);j(this,"next",0);j(this,"last",0);j(this,"cursor",{x:16,y:6});j(this,"pointer",null);j(this,"dragging",!1);j(this,"locked",!1);j(this,"lastAim",0);j(this,"aimChanged",!1);j(this,"hovered",null);j(this,"press",e=>{var n,s,r,a;if(!e.isPrimary||e.button!==0||this.pointer)return;const t=this.point(e);if(t.x<mt+8&&this.view){const l=this.view.seats,o=l.findIndex((c,d)=>Math.abs(t.y-Bs(d,l.length))<42);o>=0&&((s=(n=this.cb).onSelectSeat)==null||s.call(n,l[o].seat_idx));return}((r=this.view)==null?void 0:r.me)==null||(a=this.frame)!=null&&a.done||(this.pointer={...t,id:e.pointerId},this.canvas.setPointerCapture(e.pointerId),this.move(e))});j(this,"move",e=>{var n,s;if(!e.isPrimary||((n=this.view)==null?void 0:n.me)==null||(s=this.frame)!=null&&s.done)return;const t=this.point(e);this.cursor={x:vn((t.x-mt)/Lt,.05,24),y:vn((t.y-Xt)/wt,0,12)},this.pointer&&!this.manual()&&Math.hypot(t.x-this.pointer.x,t.y-this.pointer.y)>7&&(this.dragging=!0,this.sendAim(performance.now())),this.hovered=this.manual()?null:this.closest(t),this.canvas.style.cursor=this.manual()?"none":this.hovered!=null?"pointer":"crosshair",this.aimChanged=this.manual()});j(this,"release",e=>{var t,n,s,r,a;if(((t=this.pointer)==null?void 0:t.id)===e.pointerId){if(this.move(e),!this.manual()){const l=this.closest(this.point(e)),o=(s=(n=this.frame)==null?void 0:n.turrets.find(c=>{var d;return c.seat===((d=this.view)==null?void 0:d.me)}))==null?void 0:s.focus;(a=(r=this.cb).onFocus)==null||a.call(r,l===o?null:l)}this.cancel()}});j(this,"leave",()=>{this.hovered=null});j(this,"cancel",()=>{this.pointer=null,this.dragging&&this.setManual(!1)});j(this,"animate",e=>{var t;if(this.raf=0,!document.hidden){if(e>=this.next-.6){const n=16.666666666666668;this.next=this.next<=e-n?e+n:this.next+n,this.aimChanged&&e-this.lastAim>=50&&this.sendAim(e),this.draw(e,vn(e-this.last,0,50)),this.last=e}(!((t=this.frame)!=null&&t.done)||e-this.received<650)&&(this.raf=requestAnimationFrame(this.animate))}});this.canvas=e,this.g=e.getContext("2d",{alpha:!1}),this.cb=t,this.resize(),e.style.touchAction="none",e.addEventListener("pointerdown",this.press),e.addEventListener("pointermove",this.move),e.addEventListener("pointerup",this.release),e.addEventListener("pointercancel",this.cancel),e.addEventListener("pointerleave",this.leave),window.addEventListener("blur",this.cancel)}resize(){this.canvas.width=Vn,this.canvas.height=ii,this.g.imageSmoothingEnabled=!1}reset(){this.frame=null,this.recoil=[],this.angles=[],this.effects=[],this.actors.clear(),this.lastImpact=[],this.hovered=null,this.shaken=0,this.pointer=null,this.locked=this.dragging=this.aimChanged=!1,this.canvas.style.cursor="",cancelAnimationFrame(this.raf),this.raf=0}setView(e){var n,s,r;const t=((n=this.view)==null?void 0:n.stage)!==e.stage||((s=this.view)==null?void 0:s.day)!==e.day||((r=this.view)==null?void 0:r.me)!==e.me;t&&this.reset(),this.view=e,(e.stage==="Battle"||e.stage==="Practice")&&(this.skins=e.seats.map(a=>yo(a.deck,a.seat_idx)),this.colors=e.seats.map(a=>{const l=new Map;for(const o of a.deck)o.enchant&&l.set(+o.code.slice(1),vo[o.enchant]);return l}),this.raf||(this.raf=requestAnimationFrame(this.animate)),t&&(this.cursor={x:16,y:6},this.locked=!1,this.canvas.style.cursor=this.locked?"none":"crosshair"))}onBattleFrame(e){var r,a,l,o;if(((r=this.view)==null?void 0:r.stage)!=="Battle"&&((a=this.view)==null?void 0:a.stage)!=="Practice"||(this.frame&&e.time<this.frame.time&&this.reset(),this.frame&&e.time===this.frame.time))return;this.frame=e;const t=performance.now();this.received=t;const n=new Map;for(const c of e.enemies){const d=this.actors.get(c.id),h=(d==null?void 0:d.current)??c;n.set(c.id,{current:c,from:h,x:mt+Lt*h.x,y:Xt+wt*h.y,hit:h.hp>c.hp?t:(d==null?void 0:d.hit)??-1e3})}const s=this.actors;if(this.actors=n,!document.hidden){let c=0;for(const d of e.fx){const h=d.seat,u=d.kind,p=u===4?"#75ffa5":u===5?"#ffca65":u===7?"#ff6451":u===8?"#ff8f32":u===9?"#a3ed4e":d.crit?"#ffbd3c":((l=this.colors[h])==null?void 0:l.get(d.weapon))||ru[d.weapon]||Ii[h]||"#ffd275",m=mt+Lt*d.x,x=Xt+wt*d.y,f=(u===3?this.lastImpact[h]:void 0)??{x:mt,y:Bs(h,Math.max(1,this.skins.length))};u===0?(this.recoil[h]=t,this.flashes[h]=p):u===1||u===3?(this.lastImpact[h]={x:m,y:x},u===1&&((o=e.turrets[h])!=null&&o.manual)&&this.stopAtHit(h,d.weapon,m,x,t)):(u===7||u===2)&&(this.shaken=Math.max(this.shaken,t+(u===7?175:80)));const v=u===0?Math.max(120,50*d.value):u===1?d.crit?450:170:u===2?380:u===3?160:u===5?600:u===6?330:450,S=u===0?[0,-1,1,-2,2,-3,3][c++%7]:0,y=Math.random()*Ui,A=u===6&&d.target!=null?s.get(d.target):void 0,b=A?Fr(A.current.kind,2,!!(A.current.flags&256)):void 0;this.effects.push({...d,x:m,y:x,source:f,start:t,duration:v,color:p,spread:S,seed:y,remains:b})}this.effects.length>480&&this.effects.splice(0,this.effects.length-480)}this.raf||(this.raf=requestAnimationFrame(this.animate))}stopAtHit(e,t,n,s,r){let a,l=1/0;for(const o of this.effects){if(o.kind!==0||o.target!=null||o.seat!==e||o.weapon!==t||o.value===1||o.start>=r||o.duration===0)continue;const c=o.x-o.source.x,d=o.y-o.source.y,h=(n-o.source.x)/Math.max(1,c),u=Math.abs(o.source.y+d*h-s),p=Math.abs(o.start+o.duration*h-r);u<42&&p<110&&p+u<l&&(l=p+u,a=o)}a&&(a.duration=0)}manual(){return this.locked||this.dragging}setManual(e){this.locked=e,this.dragging=!1,this.canvas.style.cursor=e?"none":"crosshair",this.sendAim(performance.now())}sendAim(e){var t,n;((t=this.view)==null?void 0:t.me)!=null&&!((n=this.frame)!=null&&n.done)&&this.cb.onAimChange(this.manual(),this.cursor.x,this.cursor.y),this.aimChanged=!1,this.lastAim=e}point(e){const t=this.canvas.getBoundingClientRect(),n=(e.clientX-t.left)/t.width,s=(e.clientY-t.top)/t.height;return t.height>t.width?{x:s*Vn,y:(1-n)*ii}:{x:n*Vn,y:s*ii}}closest(e){let t=null,n=1/0;for(const[s,r]of this.actors){const a=Math.hypot(r.x-e.x,r.y-e.y);a<n&&a<(r.current.kind>=5?68:24)&&(t=s,n=a)}return t}dispose(){const e=this.canvas;this.reset(),this.view=null,e.removeEventListener("pointerdown",this.press),e.removeEventListener("pointermove",this.move),e.removeEventListener("pointerup",this.release),e.removeEventListener("pointercancel",this.cancel),e.removeEventListener("pointerleave",this.leave),window.removeEventListener("blur",this.cancel)}draw(e,t){var x,g;const n=this.g,s=this.frame,r=((x=this.view)==null?void 0:x.day)??1,a=(s==null?void 0:s.wall)??((g=this.view)==null?void 0:g.wall)??100,l=a<25?2:a<60?1:0,o=r+"-"+l;if((o!==this.sceneryKey||!this.bg)&&(this.bg=su(r,l),this.sceneryKey=o),n.save(),this.shaken>e&&!this.reduced){const f=(this.shaken-e)*.024;n.translate(Math.round(f*Math.sin(e/8)),Math.round(f*Math.cos(e/11)))}n.drawImage(this.bg,0,0,Vn,ii);for(let f=0;f<25;f++){const v=Vn-(e*.016+f*119)%(Vn-mt),S=f*173%ii+Math.sin(e*.002+f)*9;n.fillStyle=f%4?"#beffdf36":"#ffda825b",n.fillRect(Math.floor(v),Math.floor(S),f%4?7:3,2)}const c=vn((e-this.received)/50,0,1);for(const[f,v,S]of(s==null?void 0:s.oil_zones)??[]){const y=mt+f*Lt,A=Xt+v*wt;Nt(n,y,A,S*Lt,S*wt,"#231c38b8"),n.strokeStyle="#ffb456",n.lineWidth=2,n.stroke();for(let b=0;b<5;b++){const T=this.reduced?.5:(e/800+b*.23)%1;Nt(n,y+Math.cos(b*7)*S*Lt*.6,A+(T-.5)*S*wt,7,3,"#ffb14f9c")}}for(const[f,v,S]of(s==null?void 0:s.poison_zones)??[]){const y=mt+f*Lt,A=Xt+v*wt;n.beginPath(),n.ellipse(y,A,S*Lt,S*wt,0,0,Math.PI*2),n.fillStyle="#75e13c42",n.fill(),n.strokeStyle="#b7ff6fa6",n.lineWidth=2,n.stroke();for(let b=0;b<9;b++){const T=this.reduced?.5:(e/1100+b*.3)%1;Nt(n,y+Math.sin(b*7)*S*Lt*.72,A+(.5-T)*S*wt,3,3,"#c2ff7299")}}const d=[...this.actors.values()];for(const f of d)f.x=Math.round(mt+Lt*xn(f.from.x,f.current.x,c)),f.y=Math.round(Xt+wt*xn(f.from.y,f.current.y,c));d.sort((f,v)=>f.y-v.y);for(const f of d){const v=f.current.heal_target&&this.actors.get(f.current.heal_target);v&&(lt(n,f.x,f.y,v.x,v.y,"#1a5542",5),lt(n,f.x,f.y,v.x,v.y,"#75ffad",2)),f.current.kind===3&&f.current.timer<1&&Nt(n,f.x,f.y,3.75*Lt,3.75*wt,"#ffbe4d25"),f.current.kind===4&&f.current.flags&32&&f.current.timer>0&&(lt(n,mt,f.y,f.x,f.y,"#ff3e4580",9),lt(n,mt,f.y,f.x,f.y,"#ffae6b",2));const S=f.current.guard!=null&&this.actors.get(f.current.guard);S&&(lt(n,f.x,f.y,S.x,S.y,"#183462",5),lt(n,f.x,f.y,S.x,S.y,"#79d8ff",2))}for(const f of(s==null?void 0:s.turrets)??[]){if(!f.beam)continue;const v=Bs(f.seat,this.skins.length),S=mt+Lt*f.beam[0],y=Xt+wt*f.beam[1];lt(n,mt,v,S,y,"#0086d483",38),lt(n,mt,v,S,y,"#3cdfffdb",21),lt(n,mt,v,S,y,"#dffeff",8+Math.sin(e/75)*2)}const h=s==null?void 0:s.turrets.find(f=>{var v;return f.seat===((v=this.view)==null?void 0:v.me)}),u=this.manual()?null:h==null?void 0:h.focus;for(const f of d)this.drawEnemy(f,e);this.skins.forEach((f,v)=>this.drawTower(f,v,s==null?void 0:s.turrets[v],e,t));let p=0;const m=new Set;for(const f of this.effects){if(!f.duration)continue;const v=(e-f.start)/f.duration;if(!(v>=1))if(this.effects[p++]=f,f.kind===0)this.projectile(f,Math.max(0,v));else{const S=f.target??-1,y=f.kind===7||f.kind===4||f.crit&&m.size<8&&!m.has(S);y&&m.add(S),this.impact(f,Math.max(0,v),y)}}this.effects.length=p;for(const f of(s==null?void 0:s.turrets)??[]){const v=f.focus&&this.actors.get(f.focus);if(v){const S=v.x-15+f.seat*10,y=v.y+(v.current.kind>=5?60:24);Nt(n,S,y,5,5,"#171525"),Nt(n,S,y,3,3,Ii[f.seat])}}if(this.manual())bo(n,mt+Lt*this.cursor.x,Xt+wt*this.cursor.y,17,"#82ffdf");else for(const f of d){const v=f.current.id;(v===u||v===this.hovered)&&bo(n,f.x,f.y,f.current.kind>=5?62:24,v===u?"#ffcb57":"#eeffee")}n.restore()}drawEnemy(e,t){const n=this.g,s=e.current,r=s.kind,a=s.flags,l=e.x,o=e.y,c=r>=5,d=!!(a&64),h=!!s.guard,u=!!(a&8),p=!!(a&48),m=t/(p?53:c?138:94)+s.id,x=r===2||r===7?Math.round(Math.sin(m*.45)*(c?5:2)):0,g=c?3:d?2:r===0?1.55:1.8,f=c?56:d?20:r===0?14:18,v=o+f*.78,S=Fr(r,u?0:Math.floor(m)%4,!!(a&256)),y=vn(1-(t-e.hit)/115,0,1)*(this.reduced?.3:1),A=Math.round(S.width*g*(1-y*.12)),b=Math.round(S.height*g*(1+y*.1)),T=Math.round(l-A/2+y*5),D=Math.round(o-b/2+x);if(Nt(n,l,v,f*1.12,f*.35,"#0914269e"),(s.burn>0||s.poison>0||r===8)&&cn(n,l,o,3.3*f,s.burn>0||r===8?"#ff6229":"#88ee3a"),a&1&&Nt(n,l,v,f,.32*f,"#1d1039"),a&2&&Nt(n,l,v,f,.28*f,"#46c5ff86"),a&4&&(n.lineWidth=3,n.strokeStyle="#15335a",n.strokeRect(l-f-2,o-f-2,f*2+4,f*2+4),n.lineWidth=2,n.strokeStyle="#76eaff",n.strokeRect(l-f-2,o-f-2,f*2+4,f*2+4),lt(n,l-5,v+3,l,v+7,"#76eaff",3),lt(n,l,v+7,l+5,v+3,"#76eaff",3)),p&&!u){a&32&&!(a&16)&&(n.fillStyle="#ff704c99",n.fillRect(mt+18,o-9,3,18),n.fillRect(mt+23,o-6,2,12)),n.fillStyle=a&32?"#ff8656c3":"#fcd55493";for(let U=0;U<3;U++)n.fillRect(l+f*.6,o-7+U*6,13+(m+U)*13%23,2)}if(h&&hn(n,l,o,f+3,"#78cfffad",2),a&1024?(cn(n,l,o,55,"#ff641a"),Nt(n,l,o,14,15,"#811e30"),Nt(n,l,o,10,11,"#ff932f"),Nt(n,l,o,5,8,"#fff381")):n.drawImage(S,T,D,A,b),a&512&&hn(n,l,o,f+4,"#bcecff",3),a&128){hn(n,l,o,f+2,"#ffe967",2);const U=l-f-4;lt(n,U+3,o-10,U-4,o,"#fff178",4),lt(n,U-4,o,U+4,o,"#fff178",4),lt(n,U+4,o,U-3,o+10,"#fff178",4)}if(y>0&&!(a&1024)&&(n.globalAlpha=y*.8,n.drawImage(lu(S),T,D,A,b),n.globalAlpha=1),u&&(n.fillStyle="#76ddff85",n.fillRect(l-f,o-f,2*f,2*f),n.strokeStyle="#bdffff",n.lineWidth=2,n.strokeRect(l-f,o-f,2*f,2*f),lt(n,l-f+1,o+1,l,o-f+1,"#efffff",2)),s.burn>0||r===8&&!(a&256))for(let U=0;U<(c?8:3);U++){const N=(m*3+U*5)%15,W=l+Math.round(f*Math.sin(U*5+1));n.fillStyle=U%2?"#ffb52c":"#ff681e",n.fillRect(W,o-f*.6-N,4,4+N*.3),n.fillStyle="#fff995",n.fillRect(W+1,o-f*.6-N+3,2,3)}s.poison>0&&(hn(n,l+f*.7,o-m*2%f,3,"#b1fa52",2),hn(n,l+f*.9+2,o-f+4,2,"#aafe50",2));const M=Math.max(6,Math.round(o-f-(c?17:5))),_=c?145:d?41:31,L=vn(Math.round(l-_/2),4,Vn-_-4);if(c||d||s.hp<s.max_hp||s.id===this.hovered){const U=c?8:3;n.fillStyle="#0c1123",n.fillRect(L-2,M-2,_+4,U+4),n.fillStyle="#702e42",n.fillRect(L,M,_,U);const N=Math.max(1,Math.round(_*s.hp/Math.max(1,s.max_hp)));if(n.fillStyle=h?"#68c5f6":c?"#ff944a":d?"#ffdb64":"#ff6676",n.fillRect(L,M,N,U),c){n.fillStyle="#ffdc77",n.fillRect(L,M,N,2);for(let W=1;W<5;W++)n.fillStyle="#1a15387a",n.fillRect(L+Math.round(W*_/5),M,2,U)}}if(s.timer>0){const U=r===4?1.5:r===6?8:r===8&&s.x===0?2:r>=7?6:r===3?4:3,N=vn(1-s.timer/U,0,1),W=M+(c?12:6);n.fillStyle="#0e1427",n.fillRect(L,W,_,3),n.fillStyle=r===3?"#ffce49":r===4||r===8||a&1024?"#ff7374":"#82ffb2",n.fillRect(L,W,Math.round(_*N),3)}if(s.armor&&(c||d||s.id===this.hovered||s.hp<s.max_hp)&&(n.save(),n.fillStyle="#162942",n.fillRect(L+_+1,M-4,32,15),n.fillStyle="#bdeaff",n.font="bold 13px sans-serif",n.textAlign="center",n.fillText(s.armor+"%",L+_+16,M+8),n.restore()),d){const U=l-8;n.fillStyle="#382136",n.fillRect(U-2,M-17,20,13),n.fillStyle="#ffba31",n.fillRect(U,M-12,16,6);for(let N=0;N<3;N++)n.fillRect(U+6*N,M-15,4,5);n.fillStyle="#fff5be",n.fillRect(U+6,M-10,4,3)}}drawTower(e,t,n,s,r){var v;const a=this.g,l=t===((v=this.view)==null?void 0:v.me),o=l&&this.manual(),c=mt,d=Bs(t,this.skins.length),h=o?this.cursor:n,u=h?Math.atan2(Xt+wt*h.y-d,Math.max(1,Lt*h.x)):0,p=o||this.reduced?u:xn(this.angles[t]??u,u,1-Math.exp(-r*.029));this.angles[t]=p;const m=vn(1-(s-(this.recoil[t]??-1e3))/150,0,1),x=m*m,g=n==null?void 0:n.haste.some(Boolean),f=e.reach*2-x*9;o&&(a.setLineDash([6,6]),lt(a,c,d,mt+Lt*this.cursor.x,Xt+wt*this.cursor.y,"#85ffe29a",2),a.setLineDash([])),a.save(),a.translate(c,d),Nt(a,0,8,38,28,"#081126b3"),g&&(cn(a,0,0,112,"#73fff3"),hn(a,0,0,32+s/40%10,"#a8fff6ab",2)),a.drawImage(e.body,-40,-36,80,72),a.fillStyle="#101222",a.fillRect(-52,-13,13,26),a.fillStyle=e.color,a.fillRect(-50,-11,8,22),l&&(a.fillStyle="#fff3c2",a.fillRect(-49,-7,3,14),a.fillRect(-46,-4,3,8),a.fillRect(-43,-2,3,4)),a.rotate(p),a.drawImage(e.barrel,-24-x*9,-34,88,68),m>0&&(cn(a,f+6,0,65*m,this.flashes[t]),a.globalAlpha=m,a.fillStyle=this.flashes[t],a.fillRect(f-2,-7,12*m,14),a.fillRect(f+4,-4,22*m,8),a.fillStyle="#fffece",a.fillRect(f-2,-3,14*m,6),a.fillRect(f,-5,7*m,10)),a.restore()}projectile(e,t){const n=this.g,s=e.weapon,r=e.color,a=e.target!=null?this.actors.get(e.target):null,l=(a==null?void 0:a.x)??e.x,o=(a==null?void 0:a.y)??e.y,{x:c,y:d}=e.source,h=Math.atan2(o-d,l-c),u=Math.min(Math.hypot(l-c,o-d),44),p=c+Math.cos(h)*u,m=d+Math.sin(h)*u;if(e.heavy){const U=xn(p,l,t),N=xn(m,o,t);cn(n,U,N,50,"#ffb033"),Nt(n,U,N,8,8,"#e25e32"),Nt(n,U,N,5,5,"#fff39f");return}if(e.value===1){if(s===39&&e.target!=null){n.globalAlpha=1-t,kr(n,l,0,l,o,r,e.seed+t*20),cn(n,l,o,40,r),n.globalAlpha=1;return}if(s===37&&e.target!=null){n.globalAlpha=1-t;const B=o-48*(1-t);lt(n,l,B-32,l,B,r,7),lt(n,l-13,B,l+13,B,r,13),lt(n,l-11,B-3,l+11,B-3,"#e9fbff",3),n.globalAlpha=1;return}const U=s===6?2:1,N=s===6?p+(l-p)*3:l,W=s===6?m+(o-m)*3:o;n.globalAlpha=1-t,lt(n,p,m,N,W,r+"66",12*U),s===14?kr(n,p,m,l,o,r,e.seed+t*20):(lt(n,p,m,N,W,r,5*U),lt(n,p,m,N,W,"#fffadb",2*U)),n.globalAlpha=1;return}const x=s===4||s===8||s===43||s===71,g=s===3||s===11||s===33||s===35||s===55||s===72,f=s===2||s===32||s===52||s===65||s===70,v=x?Math.sin(e.seed)*65:0,S=vn(g?-Math.min(m,o)*.54:0,-92,0),y=e.target==null?e.spread*3:v+S+e.spread*(s===5||s===69?17:7),A=U=>xn(m,o,U)+4*y*U*(1-U),b=xn(p,l,t),T=A(t),D=Math.max(0,t-(x?.2:g?.1:.085)),M=xn(p,l,D),_=A(D),L=Math.atan2(o-m+4*y*(1-2*t),l-p);if(lt(n,M,_,b,T,r+"38",g||x?9:6),lt(n,M,_,b,T,r+"be",g||x?4:2),(x||g||s===12||s===28)&&cn(n,b,T,x?35:27,r),n.save(),n.translate(Math.floor(b),Math.floor(T)),n.rotate(s===7?t*20:L),n.fillStyle="#19182b",s===69){const U=e.spread%2===0?"#ef8eff":"#ff923f";n.fillStyle=U,n.fillRect(-15,-2,18,4),n.fillStyle=r,n.fillRect(-8,-4,12,8),n.fillStyle="#ffffff",n.fillRect(-10,-1,18,2),n.fillRect(-2,-3,4,6)}else x?(n.fillRect(-9,-4,17,8),n.fillStyle=r,n.fillRect(-8,-5,4,10),n.fillRect(5,-3,5,6),n.fillStyle="#fffcde",n.fillRect(-6,-3,11,6),n.fillRect(-17,-2,8,4)):s===72?(n.fillRect(-9,-6,18,12),n.fillStyle=r,n.fillRect(-8,-8,16,16),n.fillRect(-17,-3,12,6),n.fillStyle="#ffbb36",n.fillRect(-6,-5,12,10),n.fillStyle="#fff9a5",n.fillRect(-2,-3,7,6)):g||s===53||s===28||s===12?(n.fillRect(-7,-5,14,10),n.fillStyle=g?"#403b59":r,n.fillRect(-6,-6,12,12),n.fillStyle=r,n.fillRect(2,-6,3,12),n.fillStyle="#fffbe6",n.fillRect(-4,-5,6,3)):s===7?(n.fillStyle=r,n.fillRect(-7,-7,14,4),n.fillRect(3,-3,4,11)):f?(n.fillStyle=r,n.fillRect(-11,-1,18,2),n.fillRect(-11,-3,4,6),n.fillStyle="#fffeed",n.fillRect(5,-3,4,6),n.fillRect(9,-1,3,2)):(n.fillStyle=r,n.fillRect(-8,-3,14,6),n.fillStyle="#fffbd1",n.fillRect(-6,-1,13,2),n.fillRect(2,-2,3,4));n.restore()}impact(e,t,n){const s=this.g,{x:r,y:a,kind:l,color:o}=e,c=1-t,d=1-c*c;switch(s.globalAlpha=vn(c*2,0,1),l){case 1:cn(s,r,a,e.crit?65:34,o),e.weapon===72&&this.sparks(e,t,7,35),e.weapon===69&&hn(s,r,a,4+d*15,"#ffe1a4",2);for(let h=0;h<4;h++){const u=h*Ui/4+e.seed,p=Math.cos(u),m=Math.sin(u);lt(s,r+p*d*10,a+m*d*10,r+p*d*22,a+m*d*22,o,3)}s.fillStyle="#fff7da",s.fillRect(r-5,a-2,10,4),s.fillRect(r-2,a-5,4,10);break;case 2:cn(s,r,a,138*c+72,o),hn(s,r,a,5+d*59,o,2+c*6),t<.55&&hn(s,r,a,4+t*65,"#fff4bb",4),this.sparks(e,t,14,56);break;case 3:kr(s,e.source.x,e.source.y,r,a,o,e.seed);break;case 4:cn(s,r,a,55,"#66ffbb"),s.fillStyle="#72ffbc",s.fillRect(r-10,a-3-24*t,20,6),s.fillRect(r-3,a-10-24*t,6,20);break;case 5:hn(s,r,a,20+d*128,o,2),hn(s,r,a,5+d*123,o+"85",3);break;case 6:if(e.remains&&!this.reduced&&t<.61){const u=(e.remains.width>30?3:1.75)*(1-t);s.save(),s.translate(r+18*t,a-38*t+45*t*t),s.rotate(t*(e.seed>3?1:-1)),s.globalAlpha=1-t/.61,s.scale(u,u),s.drawImage(e.remains,-e.remains.width/2,-e.remains.height/2),s.restore()}this.sparks(e,t,9,31);break;case 7:cn(s,r,a,130,o),s.fillStyle="#ff562988",s.fillRect(r-27,a-26,14,52),this.sparks(e,t,18,65);break;case 8:case 9:s.fillStyle=o,s.fillRect(r+Math.sin(e.seed)*12,a-22*t,4,5);break}if(n&&e.value>0){s.fillStyle=o,s.font="bold 19px monospace",s.textAlign="center",s.strokeStyle="#131124",s.lineWidth=4;const h=(e.crit?"✦":l===7?"−":"+")+e.value,u=Math.max(21,a-22-d*30);s.strokeText(h,r,u),s.fillText(h,r,u)}s.globalAlpha=1}sparks(e,t,n,s){const r=this.g;for(let a=0;a<n;a++){const l=a*2.4+e.seed,o=t*s*(1+Math.sin(a)*.28),c=Math.cos(l)*o,d=Math.sin(l)*o+20*t*t,h=a%3===0?"#fff3b2":a%3===1?e.color:e.kind===6?"#36273d":"#ef7637",u=2+Math.round((1-t)*4);r.fillStyle=h,r.fillRect(Math.round(e.x+c),Math.round(e.y+d),u,u)}}}function cn(i,e,t,n,s){i.drawImage(au(s),e-n/2,t-n/2,n,n)}function lt(i,e,t,n,s,r,a){i.strokeStyle=r,i.lineWidth=a,i.beginPath(),i.moveTo(e,t),i.lineTo(n,s),i.stroke()}function hn(i,e,t,n,s,r){i.strokeStyle=s,i.lineWidth=r,i.beginPath(),i.arc(e,t,n,0,Ui),i.stroke()}function Nt(i,e,t,n,s,r){i.fillStyle=r,i.beginPath(),i.ellipse(e,t,n,s,0,0,Ui),i.fill()}function kr(i,e,t,n,s,r,a){const l=Math.ceil(Math.hypot(n-e,s-t)/18);i.beginPath(),i.moveTo(e,t);for(let o=1;o<l;o++)i.lineTo(xn(e,n,o/l)+Math.sin(o*a)*6,xn(t,s,o/l)+Math.cos(a+o*17)*8);i.lineTo(n,s),i.lineWidth=6,i.strokeStyle=r,i.stroke(),i.lineWidth=2,i.strokeStyle="#fffbdf",i.stroke()}function bo(i,e,t,n,s){for(let r=0;r<4;r++){const a=r*Ui/4,l=Math.cos(a),o=Math.sin(a);lt(i,e+l*(n-6),t+o*(n-6),e+l*(n+6),t+o*(n+6),"#102137",5),lt(i,e+l*(n-5),t+o*(n-5),e+l*(n+5),t+o*(n+5),s,3),i.strokeStyle=s,i.lineWidth=2,i.beginPath(),i.arc(e,t,n,a+.16,a+Ui/4-.16),i.stroke()}}const zr=new WeakMap;function lu(i){if(!zr.has(i)){const e=ni(i.width,i.height),t=e.getContext("2d");t.drawImage(i,0,0),t.globalCompositeOperation="source-in",t.fillStyle="#fff5d6",t.fillRect(0,0,e.width,e.height),zr.set(i,e)}return zr.get(i)}const re="#141525";function Gr(i,e,t){i.width=e,i.height=t;const n=i.getContext("2d");function s(c,d,h,u,p){n.fillStyle=p,n.fillRect(Math.round(c),Math.round(d),h,u)}function r(c,d){let h=c.map(u=>u[1]);for(let u=Math.floor(Math.min(...h));u<=Math.ceil(Math.max(...h));u++){let p=[];c.forEach(([m,x],g)=>{let[f,v]=c[(g+1)%c.length];x>u!=v>u&&p.push(m+(f-m)*(u-x)/(v-x))}),p.sort((m,x)=>m-x);for(let m=0;m<p.length;m+=2)s(Math.round(p[m]),u,Math.round(p[m+1])-Math.round(p[m]),1,d)}}function a(c,d,h,u,p){for(let m=-u;m<=u;m++){let x=Math.round(h*Math.sqrt(1-m*m/(u*u)));s(c-x,d+m,x*2+1,1,p)}}function l(c,d,h,u,p,m=1){let x=Math.max(1,Math.abs(h-c),Math.abs(u-d));for(let g=0;g<=x;g++)s(c+(h-c)*g/x,d+(u-d)*g/x,m,m,p)}function o(c,d,h){let u=n.createLinearGradient(0,c,0,d);h.forEach((p,m)=>u.addColorStop(m/(h.length-1),p)),s(0,c,e,d-c,u)}return{c:n,box:s,poly:r,oval:a,line:l,grad:o}}function cu(i){let{box:e,poly:t,oval:n,line:s,grad:r}=Gr(i,400,112);r(0,94,["#454065","#a86268","#ed8b59","#ffc875"]),n(291,38,19,19,"#ffdc91"),n(291,38,15,15,"#fff2b2");for(let a=0;a<38;a++){let l=a*71%400,o=13+a*9%39;e(l,o,4+a%13,1,"#f8ac7e88"),e(l+7,o-1,4,1,"#ffde9d66")}for(let a=0;a<16;a++){let l=a*30-26,o=36+a*19%27;t([[l-20,86],[l+11,o],[l+27,o+14],[l+47,86]],"#995765"),t([[l+11,o],[l+27,o+14],[l+32,80]],"#b86967")}for(let a=0;a<31;a++){let l=a*17%401,o=45+a*17%19;e(l,o,15,43,"#523951"),e(l+4,o-a%5*4,4,24,"#523951");for(let c=0;c<4;c++)e(l+c*3,o+4,1,3,"#ed934d")}for(let a of[0,76,335,381]){e(a,0,10,100,"#231e30"),e(a+2,0,4,100,"#7e4138"),e(a+2,0,1,100,"#d37241");for(let l of[8,26,78])e(a-2,l,14,5,"#251f30"),e(a,l,10,2,"#956448")}for(let a=0;a<2;a++){let l=a?242:82;for(let o=0;o<96;o++){let c=6+Math.round(Math.sin(o*Math.PI/95)*10);e(l+o,c,2,1,"#292437"),o%19==10&&(e(l+o,c,1,4,re),n(l+o,c+5,4,4,"#ff943341"),e(l+o-1,c+3,3,4,"#ffcf64"),e(l+o,c+3,1,3,"#fff9cc"))}}for(let a=0;a<416;a+=16){let l=a%32?"#a84a38":"#e39b56";e(a,0,16,6,"#562736"),e(a,0,15,4,l),e(a+2,4,11,2,l)}for(let a of[8,70,331])e(a,4,1,13,"#271e23"),e(a-3,16,7,11,"#4e3030"),e(a-2,17,5,8,"#ffb736"),e(a-1,17,3,7,"#fff4a8"),e(a-4,15,9,2,"#372636");e(0,76,400,36,"#291e2a"),e(0,78,400,9,"#a14d31"),e(0,78,400,2,"#f5a852"),e(0,84,400,2,"#db8140"),e(0,87,400,2,re),r(89,112,["#603434","#281d29"]);for(let a=0;a<48;a++)e(a*33%400,90+a*7%20,3+a%16,1,"#7e463655");for(let a of[80,326,360])e(a,77,4,35,"#201b28"),e(a,78,3,7,"#cc853b"),e(a+1,80,1,2,"#ffcf73");t([[6,90],[10,66],[27,57],[61,57],[77,68],[82,96],[4,96]],re),t([[10,90],[14,67],[33,58],[65,62],[76,91]],"#346077"),t([[11,77],[18,67],[31,66],[25,82],[12,85]],"#5793a1"),e(24,66,5,20,"#b46b40"),e(57,66,5,23,"#bb7247"),e(27,72,33,17,"#633744"),e(31,75,25,13,"#9c5141"),e(31,75,25,1,"#ea9151"),e(44,76,10,2,"#542f36");for(let a of[27,59])n(a,72,2,2,"#ffc969");t([[17,42],[14,16],[20,12],[37,23],[54,22],[68,13],[73,18],[70,42]],re),t([[19,36],[17,17],[21,15],[34,25]],"#ffb767"),t([[55,25],[69,16],[69,40]],"#ffb767"),t([[21,32],[20,20],[29,29]],"#863f37"),t([[60,28],[67,21],[66,32]],"#863f37"),n(44,43,27,23,re),n(44,42,25,21,"#bc5032"),n(44,40,24,19,"#ef813b"),t([[19,39],[12,47],[18,47],[13,51],[26,59],[46,64],[62,58],[75,49],[70,48],[75,43],[66,35]],re),t([[20,40],[16,45],[23,44],[17,50],[26,56],[44,62],[62,56],[71,49],[66,47],[71,44],[60,36]],"#ffdda1"),t([[22,38],[32,32],[45,36],[61,33],[67,43],[59,49],[54,49],[47,45],[38,48],[31,49],[22,43]],"#672e31"),n(35,42,3,4,re),n(56,42,3,4,re),e(35,40,2,2,"#fffcdc"),e(56,40,2,2,"#fffcdc"),s(29,37,35,36,"#fff1c3",2),s(54,36,60,37,"#fff1c3",2),n(46,50,9,6,"#fff5cc"),e(42,46,8,3,re),e(44,49,4,2,re),e(45,51,1,2,re),s(46,53,50,52,re),s(46,53,42,52,re),e(17,28,52,6,re),e(18,29,51,2,"#82503b");for(let a of[32,55])n(a,27,11,10,re),n(a,27,9,8,"#be7337"),n(a,26,8,7,"#ffcd5c"),n(a,27,7,6,re),n(a,27,6,5,"#216076"),n(a,25,5,3,"#4195a1"),s(a-4,27,a,23,"#c0fff1",2),e(a+3,27,1,2,"#64ddd0");t([[19,55],[44,61],[65,55],[63,65],[36,71],[24,65]],re),t([[21,57],[43,63],[64,57],[60,64],[37,68],[25,63]],"#df5435"),s(27,60,44,64,"#ff9560");for(let a of[14,73]){n(a,83,9,7,re),n(a,82,7,5,"#b85c38");for(let l=-1;l<=1;l++)e(a+l*4-1,81,3,5,"#f18a42"),e(a+l*4-1,85,3,2,"#ffe0ac")}}function hu(i){const{box:e,poly:t,line:n}=Gr(i,36,29),s="#ffbf53",r="#fff2a1",a="#b95c2b",l="#773923",o="#201b2b",c=i.dataset.open==="1";if(e(1,25,34,3,"#16132090"),c){e(3,1,30,15,o),e(5,2,26,12,a),e(6,3,24,1,s),e(7,5,22,7,l),e(4,10,28,5,o);for(let d of[6,25])e(d,2,3,9,s);for(let d=5;d<32;d+=3){let h=10+d%3+d%4;e(d,h-2,3,6,s),e(d,h-2,3,1,r)}t([[17,5],[21,9],[17,14],[13,9]],"#42bfce"),n(14,9,17,6,"#c2fcff",2)}else e(2,10,32,6,o),e(4,7,28,6,o),e(6,5,24,5,o),e(5,9,26,5,a),e(7,7,22,5,"#e88932"),e(7,7,21,1,r),e(5,11,26,1,l);e(2,14,32,12,o),e(4,16,28,8,a),e(4,19,28,2,l),e(4,23,28,1,l),e(3,14,30,2,s);for(let d of[6,26])e(d-1,15,5,10,o),e(d,15,3,9,s),e(d,17,2,1,r),e(d+1,21,1,2,l),c||(e(d,7,3,6,s),e(d,8,1,5,r));e(13,13,10,9,o),e(14,14,8,7,s),e(14,14,8,1,r),e(17,16,2,4,o),e(16,16,4,2,o)}const fu=[["#ffae72","#854030","#ffda9e"],["#c6e0f3","#57728d","#f5ffff"],["#ffc543","#ac5c17","#fff2a6"],["#53f5ff","#2772b2","#ecffff"]],du={K:"wolf four hammer chain motor two bullet clock belt sight steel bounce flame poison ice wire keg blast cell sunrise speed bolt wrench",D:"wolf gust sight keg wing",W:"left right speed clock one two three bolt gem steel wolf four",T:"wing bolt star flame blast ice skull bullet",R:"wing bolt star bullet skull clock",O:"left right clock one two three",X:"flame poison blast wire ice oil speed cell sunrise sight skull crown coin chest hammer wrench two wing motor flame ice wall",P:"wrench belt motor flame keg cell bolt poison sight",S:"speed bullet heal drum chain flame bounce flame",L:"shell heal skull",F:"two wrench blast"},uu={K:"dmg plus bolt wings spark clock dmg clock plus crit pierce spark fire skull snow bolt fire snow bolt clock dmg wings plus",X:"plus plus fire bolt clock slow clock plus dmg crit dmg dmg plus crit fire plus dmg crit bolt sun snow plus",P:"none none none wood dmg bolt spark skull clock",S:"flag pierce slash wings slow oil spark wing",L:"guard plus rage",F:"spark spark plus"},Hr=new Map;function pu(i,e){var k,ee;const t=i+e;if(Hr.has(t))return Hr.get(t);const n=i[0],s=+i.slice(1)-(n==="P"?0:1),r=n==="T"?s+1:s;let a=n==="T"?4:n==="R"?3:"OW".includes(n)?2:1;const l=du[n].split(" ")[Math.floor(r/a)],o=((k=uu[n])==null?void 0:k.split(" ")[s])||((ee={T:[r===4?"wings":"bolt","dmg","crit","guard"],W:["dmg","crit"],R:["crit","fire","guard"],O:["bolt","wings"]}[n])==null?void 0:ee[r%a]),c=document.createElement("canvas");c.width=c.height=32;const d=c.getContext("2d"),h=(P,Q,ve,K,J)=>{d.fillStyle=J,d.fillRect(P,Q,ve,K)},u=(P,Q,ve,K)=>{for(let J=-ve;J<=ve;J++){let me=Math.round(Math.sqrt(ve*ve-J*J));h(P-me,Q+J,2*me+1,1,K)}};function p(P,...Q){for(let ve=-1;ve<33;ve++){let K=[];for(let J=0,me=Q.length;J<me;J+=2){let ce=Q[J],Te=Q[J+1],Ye=Q[(J+2)%me],C=Q[(J+3)%me];Te>ve!=C>ve&&K.push(Math.round(ce+(Ye-ce)*(ve-Te)/(C-Te)))}K.sort((J,me)=>J-me);for(let J=0;J<K.length;J+=2)h(K[J],ve,K[J+1]-K[J],1,P)}}const[m,x,g]=fu[e],f="#101327",v="#fff7d4",S="#fd5239",y="#ffbd47",A="#ab4529",b="#7394bf",T="#dbf8ff",D="#4bffd6",M="#3a9be9",_="#cc91ff",L="#243859",U="#ff7a98";let N="fire flame blast keg sunrise motor drum skull star".includes(l)?"#963934":"bolt wing gust speed poison wire cell heal".includes(l)?"#147767":"sight gem crown".includes(l)?"#783d78":"#365983";function W(P,Q,ve){h(P+Q,P,32-2*(P+Q),32-2*P,ve),h(P,P+Q,32-2*P,32-2*(P+Q),ve),Q>=2&&h(P+1,P+1,30-2*P,30-2*P,ve)}W(0,2,f),W(1,2,x),W(2,1,m),W(3,1,f);let B=d.createRadialGradient(15,14,1,16,15,15);B.addColorStop(0,N),B.addColorStop(1,f),W(4,1,B),h(4,1,23,1,g),h(1,4,1,17,m),h(4,29,24,1,x),h(5,30,22,1,m);for(let[P,Q]of[[2,2],[27,2],[2,27],[27,27]])h(P,Q,3,3,x),h(P,Q,2,2,m),h(P,Q,1,1,g);for(let P=0;P<17;P++)h(5+(P*11+s)%22,5+(P*7+r)%21,1,1,m+"52");if(n==="R"&&(h(6,8,2,16,"#3ec28a"),h(5,8,4,2,D),h(6,6,2,2,v)),n==="O")for(let P=6;P<=24;P+=4)h(P,23,2,2,P%8===6?v:b);function H(P,Q,ve){h(P-2,Q,5,1,ve),h(P,Q-2,1,5,ve),h(P,Q,1,1,v)}function se(P,Q,ve=1){h(P-2,Q-5,5,13,f),h(P-1,Q-7,3,2,f),h(P,Q-6,1,2,v),h(P-1,Q-4,3,9,y),h(P-1,Q-4,1,7,v),h(P+1,Q-4,1,9,A),h(P-1,Q+2,3,2,ve?S:M),h(P-2,Q+6,5,1,y)}switch(l){case"wolf":p(b,5,5,12,10,19,10,26,5,24,17,27,19,20,21,16,27,10,22,5,20,7,16),p(T,5,5,14,11,16,15,21,10,26,5,22,15,16,21,8,15),p(L,8,10,15,15,16,20,18,14,24,10,22,19,16,25,9,19),p(S,8,13,14,15,14,18,10,17),p(S,23,13,17,15,17,18,21,17),h(11,15,2,1,v),h(18,15,2,1,v),p(T,16,16,20,22,16,26,12,22),h(14,21,4,2,f);break;case"gust":case"wing":for(let P=0;P<3;P++){let Q=7+P*5,ve=5+P*2;p(P?M:D,ve,Q,25-P*2,Q+1,18-P,Q+6,ve+4,Q+4),h(ve,Q,15-3*P,1,T)}if(l==="gust")for(let P=0;P<3;P++){let Q=15+P*5;p(P?U:v,Q,5,Q-3,16,Q-11,26,Q-4,21,Q,15)}else p(y,20,8,27,8,20,16,25,16,13,27,16,19,12,19),p(v,21,9,24,9,17,16);break;case"sight":for(let[P,Q]of[[10,f],[9,S],[8,U],[7,L],[5,f],[3,y],[1,v]])u(16,16,P,Q);for(let P=0;P<4;P++)d.translate(16,16),d.rotate(Math.PI/2),d.translate(-16,-16),h(15,4,2,8,T),h(16,6,1,6,b);break;case"keg":case"drum":h(9,9,14,16,A);for(let P of[10,15,20])h(P,10,2,15,S),h(P+2,10,1,14,"#642533");for(let P of[9,21])h(8,P,16,4,L),h(8,P,16,2,b),h(10,P,7,1,T);l==="keg"?(h(15,7,7,2,y),H(22,7,y),p(y,16,12,18,15,21,16,17,18,16,21,14,18,11,16,14,15),h(15,15,2,3,v)):(p(y,4,6,6,5,24,17,22,19),p(v,26,5,27,7,10,19,8,17));break;case"wrench":case"hammer":p(L,5,23,18,10,23,14,10,27,5,27),p(y,5,22,19,9,22,13,9,26,5,26),p(v,5,22,19,9,20,10,5,25),h(7,22,2,2,A),l==="wrench"?(u(20,11,6,b),u(19,10,5,T),p(f,22,4,18,10,21,13,27,8,27,4),h(16,12,2,2,M)):p(T,11,8,16,5,26,15,21,20);break;case"motor":case"cell":if(h(9,8,14,17,L),h(12,6,8,2,T),h(10,8,12,17,b),h(12,10,8,13,f),l==="motor"){for(let P of[6,22])for(let Q of[11,15,19])h(P,Q,4,3,b),h(P,Q,4,1,T);for(let P=0;P<3;P++)h(13,11+P*4,6,3,[S,"#ff8830",y][P]),h(13,11+P*4,3,1,v);p(y,15,10,18,4,19,10)}else for(let P of[12,16,20])h(13,P,6,2,D);break;case"one":case"two":case"three":case"four":case"belt":{let P=["","one","two","three","four","belt"].indexOf(l);P===5&&(h(4,13,24,7,A),h(4,14,24,1,y));for(let Q=0;Q<P;Q++)se(16-Math.floor((P-1)*2.5)+5*Q,15+(P===5?2-Math.abs(Q-2)*2:0),Q%2);break}case"bullet":case"bounce":l==="bounce"&&p(D,5,23,13,7,24,20,12,14),p(A,5,20,18,7,25,6,24,14,11,26),p(y,5,19,17,7,24,6,22,12,10,24),p(v,8,17,18,7,22,7,10,19),p(S,11,13,17,19,15,21,9,15);break;case"left":case"right":case"speed":l==="left"&&(d.translate(32,0),d.scale(-1,1));for(let P of[6,15])p(M,P,7,P+5,7,P+11,15,P+4,23,P-1,23,P+5,15),p(D,P,7,P+4,7,P+10,15,P+5,15),h(P,7,5,1,T);l==="speed"&&(h(4,13,8,1,v),h(5,16,12,2,y),h(5,20,5,1,v)),d.resetTransform();break;case"clock":u(15,16,10,A),u(15,16,9,y),u(15,16,7,L),h(14,9,2,8,T),h(15,15,6,2,T),h(14,15,3,3,S),h(11,5,8,2,v);break;case"bolt":case"wire":if(l==="wire")for(let P of[10,14,18,22])u(P,16,6,A),u(P,16,4,f);p(M,15,6,24,6,17,14,24,14,9,28,13,18,6,18),p(D,15,5,22,5,15,13,22,13,10,26,14,16,8,16),p(T,16,6,19,6,11,15),H(8,9,y);break;case"gem":case"ice":if(l==="gem")p(_,5,13,10,7,22,7,27,13,16,26),p("#8c50e2",6,13,26,13,16,25),p(T,10,13,16,7,21,13),p(U,10,13,21,13,16,25),H(23,8,v);else{for(let P=0;P<4;P++)d.translate(16,16),d.rotate(Math.PI/2),d.translate(-16,-16),h(15,5,2,12,T),h(11,8,10,2,M),p(D,6,6,11,8,16,16,9,12);u(16,16,3,M),u(16,16,1,v),d.resetTransform()}break;case"steel":for(let P of[8,14,20])p(b,7,P,21,P,25,P+5,5,P+5),h(8,P,12,2,T),h(6,P+3,5,1,v);break;case"flame":case"oil":case"poison":p(l==="flame"?S:l==="oil"?b:"#8adb38",6,20,8,11,11,15,17,4,19,11,24,15,24,22,19,26,10,25),p(l==="flame"?y:l==="oil"?f:"#318b56",10,21,16,11,21,21,18,26,13,26),p(v,13,23,16,17,18,24,15,26),H(23,9,y);break;case"star":case"blast":for(let P=0;P<4;P++)d.translate(16,16),d.rotate(Math.PI/2),d.translate(-16,-16),p(l==="star"?U:S,16,4,18,12,25,7,20,16,11,16),p(y,16,7,19,16,12,16);d.resetTransform(),u(16,16,4,v);break;case"skull":u(15,14,9,b),u(15,13,8,v),h(10,19,10,5,T);for(let P of[9,17])h(P,12,4,5,f),h(P,14,3,2,S);for(let P of[12,16])h(P,21,2,3,L);break;case"crown":p(y,5,8,11,14,16,6,21,14,27,8,23,23,9,23),h(8,20,16,3,A),u(16,16,3,S),H(16,6,v);break;case"coin":u(15,15,10,A),u(15,14,9,y),u(15,14,6,A),h(13,10,4,9,y),H(10,8,v);break;case"chest":h(6,9,20,14,A),h(6,9,20,3,y),h(6,15,20,2,f),h(13,14,6,5,y),h(15,15,2,3,f),H(9,9,v);break;case"heal":h(6,12,20,7,S),h(12,6,7,19,S),h(7,12,17,5,T),h(13,6,5,18,T);break;case"chain":for(let P=0;P<3;P++)u(9+6*P,21-6*P,5,b),u(9+6*P,21-6*P,3,f),h(7+6*P,16-6*P,4,1,v);break;case"sunrise":u(16,17,9,S),u(16,17,7,y),h(5,18,22,8,f),h(5,19,22,1,v),h(9,22,14,1,S),H(9,9,v);break;case"shell":case"wall":p(b,6,9,16,5,26,9,24,19,16,26,8,19),p(M,8,10,16,7,24,10,22,18,16,24,10,18),p(T,8,10,16,7,16,23,10,18);break;default:throw Error(i)}if(o&&o!=="none")switch(u(23,22,6,f),u(23,22,5,L),o){case"crit":u(23,22,4,U),u(23,22,3,f),h(22,21,3,3,T);break;case"guard":p(D,19,19,27,19,26,24,23,27,20,24),h(20,19,6,1,T);break;case"dmg":case"pierce":p(y,19,24,25,18,28,18,28,21,22,27),h(24,20,2,2,v);break;case"wings":case"slow":case"wing":for(let P of[19,23])p(o==="slow"?U:D,P,19,P+2,19,P+5,22,P+2,26,P,26,P+3,22);break;case"plus":h(22,18,3,9,D),h(19,21,9,3,D);break;case"bolt":p(y,23,18,27,18,24,21,27,21,20,28,22,23,19,23);break;case"fire":case"rage":p(S,19,24,24,17,27,24,24,27),h(22,22,2,4,y);break;case"wood":case"slash":p(o==="wood"?y:S,19,24,25,18,27,20,21,26),p(A,19,20,21,18,27,24,25,26);break;case"clock":u(23,22,4,T),h(22,19,2,4,L),h(22,22,4,1,L);break;case"oil":p(_,19,24,23,17,27,24,23,27);break;case"skull":u(23,22,4,T),h(20,21,2,2,f),h(24,21,2,2,f);break;case"sun":case"snow":u(23,22,4,o==="snow"?M:S),H(23,22,v);break;case"flag":h(20,18,2,9,T),h(22,18,5,5,S);break;default:H(23,22,y),H(21,20,v)}for(let P=0;P<=e;P++){let Q=15-2*e+4*P;h(Q-1,27,4,4,f),h(Q,28,2,2,g)}let X=c.toDataURL();return Hr.set(t,X),X}const mu=[["#2b202e","#733d3c","#d57c43","#ffca73"],["#1a243a","#465e7d","#86abc4","#e2f6ed"],["#342030","#a45527","#ec9e34","#fff2a3"],["#182346","#225586","#30c9db","#ccfff5"]];function gu(i,e,t,n){const s=[1,2,3,9,16,4,14,11,13,6,64,8,18,22,20,12].indexOf(e),r=n*40,a=54,{c:l,box:o,oval:c,poly:d,line:h,grad:u}=Gr(i,r,a);let[p,m,x,g]=mu[t],f=r>>1,v=Math.round(a*.414);u(0,a,[p,m,p]);for(let k=0;k<11;k++)h(f,v,k*r/10,-4,x+"3d",2),h(f,v,k*r/10,a,m+"aa",2);for(let k=0;k<41;k++)o(k*83%r,(k*29+11)%a,1,1,g+"68");c(f,v+12,Math.round(r*.33),3,"#0d101c75");let y=["#7af0cf","#ffbb54","#ff855e","#f29054","#74e2ff","#ff7072","#86d8f6","#ffac49","#8afaab","#ffe978","#91f7f2","#ef8e66","#c9aaff","#ffca45"][s]||"#ffb154",A="#313d56",b="#748ba3",T="#d9efe5",D="#9f512f",M="#ffb84d";function _(k,ee,P,Q,ve,K,J=re){o(k-1,ee-1,P+2,Q+2,re),o(k,ee,P,Q,ve),o(k,ee,P,1,K),o(k,ee+Q-1,P,1,J),o(k,ee,1,Q-1,K)}function L(k,ee,P){c(k,ee,P+1,P+1,re),c(k,ee,P,P,b),c(k-1,ee-1,P-1,P-1,T),c(k,ee,P-1,P-1,A),o(k-1,ee-1,3,3,y)}function U(k,ee,P,Q){_(k,ee,P,Q,A,b),o(k+1,ee,P-2,1,T),_(k+P-4,ee-1,5,Q+2,b,T),o(k+P-1,ee,2,Q,re)}function N(){_(-10,8,19,5,A,b),_(-7,5,13,4,b,T,A),o(-5,10,10,1,y)}function W(){if(s<0){const k="#64e6ff",ee="#83ec75",P="#ff5e3e",Q="#ed87fc",ve="#57efcb",K=(C,he)=>{d([[C-6,he],[C-6,he-7],[C-3,he-4],[C,he-13],[C+5,he-4],[C+6,he],[C+1,he+3]],P),d([[C-3,he+1],[C,he-7],[C+3,he+1]],M)},J=(C,he,Le)=>{o(C-3,he,7,1,Le),o(C,he-3,1,7,Le),o(C,he,1,1,T)},me=()=>{c(0,0,11,11,re),c(0,0,9,9,P),c(0,0,7,7,A);for(let C of[-1,1])o(6*C-3,-1,7,2,T),o(-1,6*C-3,2,7,T);c(0,0,1,1,P)},ce=C=>{c(0,3,10,9,re),_(-4,-10,8,10,b,T),_(-5,-12,10,4,D,M),c(0,3,8,7,b),c(0,4,7,6,C),o(-7,1,15,1,T),o(-5,3,2,4,T),J(8,-7,C)},Te=()=>{c(0,0,11,11,re),c(0,0,10,10,D),c(-1,-1,9,9,M),c(0,0,6,6,re),h(-7,-6,-4,-8,T,2)},Ye=C=>{h(-9,8,6,-7,re,6),h(-8,9,7,-6,D,3),h(-8,8,6,-6,M),d([[-7,-9],[-1,-15],[14,0],[7,7]],re),d([[-5,-9],[-1,-13],[12,0],[7,4]],C),h(-4,-10,9,2,T,2),o(-7,10,3,1,M)};switch(e){case-1:d([[-12,2],[-1,-9],[7,-9],[13,-3],[13,2],[2,11],[-7,11],[-12,6]],re),d([[-10,2],[0,-7],[6,-7],[11,-3],[1,6],[-7,6]],b),h(-6,4,4,-5,T,2),o(-7,7,8,2,A),J(-8,-8,M);break;case-2:ce(ve);break;case-3:case 42:me();break;case-4:K(0,3),_(-9,6,18,4,D,M);break;case-5:ce(ee),o(-2,4,5,1,re),o(-2,2,1,5,re);break;case-6:h(-7,-12,1,3,re,4),h(-6,-12,2,3,M,2),l.translate(2,4),l.scale(.7,.7),Te();break;case-7:c(0,0,10,10,A),c(0,0,8,8,k),d([[1,-7],[-5,1],[0,0],[-2,7],[5,-2],[2,-2]],T),J(7,-8,T);break;case-8:Te();break;case-9:case 32:case-13:h(-10,9,9,-10,re,4),h(-9,9,9,-9,T,2),h(-8,9,3,-2,e===32?ee:e===-9?b:M,3),h(-12,5,-5,12,re,3),h(-11,5,-5,11,D,2),J(10,-10,M),e===32&&_(-6,0,6,5,"#328453",ee);break;case-10:ce(P);break;case-11:ce(k);break;case-14:ce(M);break;case-15:ce("#3d9ddb");break;case-16:for(let C of[-6,0,6])h(-10,C-4,0,C+4,re,4),h(0,C+4,10,C-5,re,4),h(-10,C-4,0,C+4,M,2),h(0,C+4,10,C-5,k,2);break;case 10:case 28:case 36:case 40:case 54:case 65:{const C=e===10?P:e===28?"#ff7d33":e===36?k:e===40?ve:M;if(N(),U(-4,-6,e===40?21:15,5),_(-12,-5,13,9,A,b),_(-10,-3,8,4,D,C),L(-4,5,3),e===40&&(_(-5,-11,15,5,A,ve),o(8,-10,2,3,k)),e===36&&J(11,-5,C),e===28&&K(14,-2),e===65)for(let he=0;he<7;he+=2)o(he,2,1,6,T);e===54&&_(-9,1,7,8,D,M);break}case 7:d([[-13,6],[-1,-11],[4,-11],[13,7],[9,11],[0,-1],[-10,10]],re),d([[-11,6],[0,-9],[3,-9],[11,6],[9,8],[1,-4],[-9,7]],M),h(-3,-6,5,-6,P,2);break;case 15:ce("#aa70d2");break;case 17:for(let C=-2;C<3;C++)_(C*5-2,-6,4,15,D,M),o(C*5-1,-9,2,4,T);_(-13,-1,26,6,A,b);break;case 24:h(-10,8,0,-2,re,6),h(-9,9,1,-1,D,4),c(4,-5,9,9,re),c(4,-5,7,7,k),h(0,-6,4,-10,T,2);break;case 25:U(-10,-7,20,5),U(-10,1,20,5),_(-6,-8,4,16,A,M);break;case 27:case 37:Ye(e===27?b:k);break;case 29:d([[-11,-9],[9,-3],[12,0],[9,3],[-11,10]],D);for(let C of[-1,1])h(-11,C*9,9,C*2,M,2);for(let C=-7;C<5;C+=3)o(C,-4,2,9,re);break;case 30:_(-2,-3,5,15,D,M),K(0,-1);break;case 31:case 66:if(_(-10,-7,20,18,A,b),_(-5,-12,10,5,A,b),_(-8,-1,16,11,re,D),K(0,6),e===66)for(let C=-6;C<7;C+=4)o(C,-1,2,11,b);break;case 33:case 35:_(-9,-10,19,21,e===33?"#2e8548":D,e===33?ee:P);for(let C of[-10,6])_(-10,C,21,4,A,b);for(let C of[-1,1])h(-4,C*4,4,C*-4,T,2);e===35&&J(6,-13,M);break;case 34:d([[-9,-9],[8,-9],[10,-2],[3,8],[-5,12],[-2,4],[-4,-3]],re),d([[-6,-7],[7,-7],[8,-2],[0,8],[0,2]],T),o(-5,-7,12,4,ee);break;case 38:_(-9,-12,18,24,b,T),_(-9,-12,18,9,k,T),o(-6,0,2,6,re),J(4,-7,T);break;case 39:N(),o(-2,-10,4,18,b),o(-1,-12,1,12,T);for(let C of[-5,0,5])_(-5,C,11,3,D,M);J(0,-11,k);break;case 43:case 55:N(),l.rotate(-.92),U(-9,-6,23,11),_(-9,-7,6,13,D,e===43?P:M),e===43&&J(15,-2,Q);break;case 46:_(-13,-10,26,20,A,b);for(let C of[-6,6])L(C,-3,5);_(-9,4,19,4,re,M);break;case 52:h(-10,10,11,-11,T,2),h(-10,-7,6,-7,D,3),h(6,-7,6,10,M,3),h(-10,-7,-7,7,T),h(-7,7,7,10,T);break;case 53:c(0,0,12,12,re),c(0,0,10,10,Q),c(-2,-2,7,7,"#a759c7"),c(-5,-6,3,2,T);break;case 63:_(-6,-10,12,6,A,b),_(-12,-5,24,16,"#d04a30",M),_(-12,0,24,3,A,b),_(-2,-2,5,6,D,M);break;case 67:c(0,1,11,9,re),c(0,1,10,8,"#e8808c"),_(-12,1,6,5,"#c95b6f","#ffbcb3"),o(-6,-2,2,2,re),o(0,-7,5,2,re),c(2,-11,3,3,M);for(let C of[-6,4])o(C,7,4,4,"#ffbcb3");break;case 68:{for(const[C,he,Le]of[[10,-14,1],[5,-14,2],[-1,-13,3],[-9,-14,2]])c(C,he,Le+1,Le,b),c(C,he-1,Le,1,T);_(-27,-9,14,14,"#ae3632",M),_(-29,-11,18,3,A,b);for(const C of[-25,-19])_(C,-6,4,6,M,T,D);_(-12,-9,4,6,D,M),_(-5,-8,6,4,M,T),_(10,-11,6,7,A,b),_(8,-12,10,3,D,M),_(-13,-6,34,12,A,b),o(-12,-4,30,2,"#4c6b84");for(const C of[-11,-2,7,16])_(C,-6,3,12,D,M);_(20,-5,4,11,A,b),_(23,-4,4,5,M,T),J(27,-3,"#fff3a4"),_(-29,4,55,4,"#a6312d",P);for(const C of[-22,-11,0,11,20])L(C,8,C===20?3:5);o(-12,8,25,2,D),o(-12,8,25,1,M);for(const C of[-11,0,11])o(C-1,7,2,2,T);for(const C of[24,28])h(C,6,C+4,11,P,2);o(-32,13,68,1,b);break}case 69:{_(-19,9,36,4,A,b),_(-13,5,23,5,b,T);for(const C of[-1,1]){const he=C*6-2;U(-4,he-2,33,5),o(5,he,19,2,C<0?k:Q);for(let Le=-28;Le<=-17;Le+=5)_(Le,he-3,4,8,A,M)}_(-22,-8,24,13,A,T);for(const[C,he]of[k,M,P,Q].entries())o(-20+C*3,-6,2,9,he);h(2,-2,35,-2,k,2),o(3,-2,32,1,T),c(-4,-1,11,11,re),c(-4,-1,10,10,b),c(-4,-1,9,9,A);for(const C of[-12,7])o(-6,C,5,4,M);for(const C of[-15,4])o(C,-3,4,5,M);d([[-11,-1],[-4,-9],[4,-1],[-4,7]],k),d([[-8,-1],[-4,-6],[1,-1],[-4,4]],"#ffffff"),J(34,-2,T);break}case 70:d([[-5,1],[-15,5],[-9,6],[-13,12],[-1,5]],re),h(-11,9,-4,3,M,2),h(-13,5,-4,2,ve),d([[-3,3],[-15,-12],[-6,-11],[0,-5],[0,2]],re);for(let C=0;C<3;C++)h(-12+C*3,-10,-3+C,-2,C===1?T:ve,2);c(4,-4,5,5,re),c(4,-4,4,4,M),o(5,-6,2,2,re),h(8,-4,15,-2,re,2),h(8,-4,15,-2,T),c(-1,2,6,6,re),c(-1,2,5,5,D),c(-1,2,4,4,M),c(-1,2,3,3,A),h(-1,2,-1,0,T),h(-1,2,1,3,T),o(3,-1,3,2,P);break;case 71:N(),_(-17,-7,32,12,A,b);for(const C of[-1,1])_(C*16-2,-6,5,11,D,M),o(C*16,-3,2,5,P);for(let C=-1;C<=1;C++){const he=C===0?9:6;for(let Le=-he;Le<=he;Le+=6){const Ge=C*6-2;c(Le,Ge,3,4,re),c(Le,Ge,2,3,M),c(Le,Ge,1,2,re),o(Le,Ge-1,1,2,P),o(Le,Ge-1,1,1,T)}}break;case 72:N(),U(-2,-10,21,11);for(let C=2;C<14;C+=4)_(C,-9,3,9,D,P);o(1,-5,14,2,M),o(18,-8,3,7,P),o(19,-7,2,5,"#fff19a"),c(-6,-1,12,12,re),c(-6,-1,11,11,b),c(-6,-1,10,10,A),c(-6,-1,8,8,D),K(-6,3),o(-7,1,3,4,"#fff4b4");for(const C of[-16,3])o(C,-2,2,3,M);break;case 74:N();for(const C of[-1,1])_(C*16-3,-8,7,18,A,b),_(C*16-2,-5,5,11,"#34875a","#bbfc58"),h(C*15,-7,C*8,-12,re,4),h(C*15,-7,C*8,-12,ve,1);c(0,-2,13,13,re),c(0,-2,11,11,b),c(0,-2,10,10,"#184448"),c(0,-2,8,8,"#67d240"),c(-2,-4,5,5,"#d6ff69"),o(-4,-7,3,2,T);for(const C of[-6,0,6])o(C-1,6,3,4,M);break;case 77:_(-22,4,44,8,A,b);for(const C of[-17,-6,5,16])_(C-4,-9,9,15,A,b),c(C,-7,5,5,re),c(C,-7,3,3,k),o(C-1,-9,2,2,T);break;case 78:d([[-12,-14],[-4,-8],[4,-8],[12,-14],[10,4],[0,13],[-10,4]],re),d([[-10,-10],[0,-5],[10,-10],[7,4],[0,10],[-7,4]],"#db4936");for(const C of[-1,1])h(C*2,0,C*7,-3,M,3),o(C*4-1,4,2,5,T);break;case 79:case 84:h(-9,10,10,-10,re,8),h(-9,10,10,-10,b,5),h(-7,6,10,-11,T,2),h(-10,-1,2,10,M,3),e===84&&_(-13,-12,9,20,A,b);break;case 80:case 85:c(0,0,12,12,re),c(0,0,10,10,b),c(0,0,8,8,A),h(0,-12,0,12,M,2),h(-12,0,12,0,M,2),J(0,0,e===80?T:k),e===85&&h(0,0,7,-5,k,3);break;case 81:case 83:c(0,0,15,13,re),c(0,0,13,11,b),c(0,0,11,9,e===81?"#ce4323":"#22447b");for(const C of[-1,1])h(-8,C*6,8,-C*6,M,2);J(0,0,e===81?M:k);break;case 86:h(-11,-10,8,0,re,6),h(-11,10,8,0,re,6),h(-11,-10,8,0,k,3),h(-11,10,8,0,k,3),h(-10,-10,-10,10,T,1),h(-13,0,14,0,M,3),J(12,0,T);break;case 87:d([[0,-14],[12,9],[-12,9]],re),d([[0,-10],[9,7],[-9,7]],k),d([[0,-8],[0,6],[-7,6]],T);break;case 88:_(-4,-12,8,8,A,b),c(0,2,10,10,re),c(0,2,8,8,"#429075"),o(-6,2,12,5,"#85f667"),o(-5,-3,3,3,T),o(-5,-13,10,3,M);break;case 89:_(-16,-6,17,12,A,b),d([[1,-8],[18,0],[1,8]],M);for(const C of[0,4,8])h(C,5,C+3,-5,re,2);break;case 91:U(-23,-5,34,12);for(const C of[-20,-13,-6,1])_(C,-6,4,14,D,M);h(11,-2,17,-10,k,2),h(17,-10,24,-3,T,2);for(const[C,he]of[[12,-2],[17,-10],[24,-3]])c(C,he,3,3,M);break;case 92:for(const C of[-25,-8,9]){_(C,-13,15,27,A,b);for(let he=-9;he<11;he+=6)_(C+2,he,11,4,"#1d405f",k),o(C+4,he+1,2,2,ve)}break;case 93:_(-17,4,34,8,D,M);for(const C of[-12,0,12])_(C-3,-1,7,8,A,b),K(C,-3);break;case 94:_(-18,-6,36,18,A,b);for(let C=-13;C<18;C+=7)_(C-2,-10,5,16,D,M),d([[C-2,-10],[C,-15],[C+3,-10]],M);_(-18,4,36,5,b,T);break;case 95:for(const C of[-19,9])_(C,-13,10,23,D,M);_(-23,-4,46,18,A,b),_(-15,-6,30,17,"#78212c",P);for(const C of[-9,0,9])K(C,6);for(const C of[-12,-4,4,12])o(C,1,2,10,re);break;case 96:for(const C of[-23,-11,1,13])_(C,-9,10,20,"#346164",ve),c(C+5,0,4,5,ee),o(C+2,-4,2,3,T);for(const C of[-12,10])_(-25,C,50,4,A,b);break;case 97:case 104:if(e===97){_(-27,6,54,7,A,b);for(const C of[-19,19]){_(C-5,-9,10,17,"#3468ad",k);for(let he=-6;he<7;he+=4)o(C-3,he,6,1,T)}}d([[0,-15],[11,-2],[0,13],[-11,-2]],re),d([[0,-13],[9,-2],[0,11],[-9,-2]],k),d([[0,-13],[0,8],[-7,-2]],T),d([[0,-2],[9,-2],[0,11]],"#2893bb"),J(6,-8,T);break;case 98:U(-20,-5,44,11);for(const C of[-24,9])for(const he of[-13,6]){_(C,he,15,8,"#2968a4",k);for(let Le=3;Le<15;Le+=4)o(C+Le,he,1,8,b)}L(-3,0,9),J(28,0,M);break;case 99:_(-16,-7,32,19,D,M),_(-7,-12,14,5,A,b);for(const C of[-12,10])_(C,-7,4,19,M,T);for(const C of[-5,2,9,16])c(C,7,4,5,M);break;case 100:case 101:N();for(const C of e===100?[0]:[-13,13]){_(C-2,-11,5,19,A,b);for(let he=-8;he<6;he+=4)_(C-5,he,11,3,D,M);c(C,-12,4,4,k),J(C,-12,T)}e===101&&(h(-9,-11,0,-3,k,3),h(0,-3,9,-11,T,3));break;case 102:for(const[C,he]of[[-13,-1],[0,-6],[13,-1]])c(C,he,11,8,b),c(C,he-2,9,6,T);for(let C=-15;C<=15;C+=6)h(C,7,C-3,13,k,2);break;case 103:h(-11,-13,12,0,k,4),h(-11,13,12,0,k,4),h(-11,13,-11,-13,T,1),U(-21,-3,38,6),d([[14,-6],[25,0],[14,6]],k),L(-7,0,5);break;case 90:d([[-12,-5],[-3,-11],[6,-9],[12,0],[3,3],[-6,12]],b),d([[4,-3],[12,0],[5,5]],M),o(0,-6,5,4,re),o(2,-6,2,2,T);break;case 76:o(-23,8,46,6,re),o(-20,8,40,3,"#3987bf");for(const C of[-18,-5,8])o(C,-11,11,20,re),o(C+2,-9,7,15,"#2068c6"),o(C+2,-8,7,5,k),o(C+3,-8,5,2,T);o(-4,-5,30,10,re),o(-3,-3,31,6,k),o(-2,-2,32,2,T),c(20,0,6,9,re),c(20,0,4,7,k),c(21,0,2,5,T),J(28,-6,T);break;case 75:for(const[C,he]of[[-11,6],[-7,3],[-3,6],[2,5],[6,1],[6,-5]])c(C,he,5,5,re),c(C,he,4,4,"#5286e8"),c(C,he-1,3,3,k),o(C-2,he-3,2,2,T);h(3,-8,0,-13,k,2),h(8,-8,11,-12,k,2),o(6,-7,5,4,re),o(8,-6,2,2,"#cbff74"),J(-7,-6,T);break;case 73:_(-3,-12,5,23,A,b),_(-10,7,20,6,D,M);for(let C=-6;C<=6;C+=4)o(C,9,2,2,re);_(-13,-9,13,5,"#c83032",P),o(-10,-9,3,4,T),_(0,-1,13,5,"#20886f",ve),o(7,-1,3,4,T);for(const C of[-7,1])L(-1,C,4),c(-1,C,2,2,C<0?P:ve),o(-2,C-1,2,1,T);break}return}if([0,1,2,3,5,9,11].includes(s))if(N(),s===1)U(-7,-5,18,3),h(-7,2,6,-12,re,3),h(-6,3,6,-10,M,1),h(-5,3,-10,-5,T),h(-9,-5,7,-10,T),_(-8,-4,11,7,D,M),L(-3,3,3);else if(s===5){for(let k=0;k<3;k++){let ee=-10+k*7;_(ee,-10,5,14,b,T),d([[ee,-10],[ee+2,-14],[ee+5,-10]],y),o(ee+1,-7,3,3,"#ba4333"),o(ee+1,2,3,3,M)}_(-10,0,21,6,A,b),o(-8,2,17,2,y)}else if(s===11){_(-10,-8,19,14,D,M);for(let k=0;k<3;k++)for(let ee=0;ee<2;ee++)c(-7+k*6,-5+ee*6,2,2,re),o(-8+k*6,-6+ee*6,2,2,y)}else{let k=s===0?2:s===3?3:1,ee=s===9?23:19;for(let P=0;P<k;P++)U(-2,-6+P*4,ee,s===2?8:s===9?6:3);_(-14,-6,14,11,A,b),_(-12,-8,9,4,b,T),_(-11,-4,7,7,s===0?"#22736b":D,y);for(let P=0;P<3;P++)o(-10+P*2,-2,1,4,re);if(_(0,-7,4,k===3?14:10,A,b),L(-4,4,4),o(-12,-8,5,1,y),s===9&&(o(6,-4,13,2,y),_(-16,-10,6,15,b,T),o(-15,-9,2,10,y)),s===3){_(10,-7,3,14,D,M);for(let P=0;P<4;P++)o(-14+P*3,5,2,4,M),o(-14+P*3,8,2,1,D)}}else if(s===4)d([[-11,11],[-6,-12],[-4,-14],[4,-14],[10,11]],re),d([[-9,10],[-5,-11],[4,-11],[8,10]],D),d([[-6,8],[-3,-10],[2,-10],[6,8]],p),h(-5,-10,-9,10,M),h(2,-10,7,10,M),h(0,6,6,-12,T,2),_(2,-6,5,4,"#268fa0",y),_(-10,8,20,4,D,M),o(-3,9,6,1,y);else if(s===12){for(let k of[-1,1])h(k*4,4,k*8,11,re,3),c(k*7,-10,5,4,re),c(k*7,-10,4,3,M);c(0,0,11,11,re),c(0,0,10,10,D),c(0,0,8,8,"#fff0c2"),h(0,0,0,-6,A,2),h(0,0,5,2,A,2),c(0,0,1,1,D)}else if(s===14)_(-4,-14,8,3,b,T),_(-8,-10,16,22,"#25826b",T),_(-8,-10,16,5,D,M),d([[0,-4],[-5,4],[0,3],[-2,10],[5,0],[1,1],[3,-4]],"#ffff9f");else if(s===15)_(-8,-1,16,14,"#c64632",M),_(-8,-5,13,5,b,T),L(5,-4,3),d([[-6,-5],[-8,-10],[-3,-15],[-1,-10],[-2,-5]],"#ff7424"),o(-5,-9,2,4,"#fff88c"),o(-5,2,3,7,M);else if(s===6){N(),_(-6,-9,12,15,A,b);for(let k=-7;k<=4;k+=4)_(-8,k,16,3,m,g),o(-6,k+1,12,1,y);c(0,-11,5,5,re),c(0,-11,4,4,y),o(-2,-13,3,2,"#ffffff"),h(-7,-14,-10,-8,y),h(-10,-8,-7,-9,y),h(7,-14,11,-10,y)}else if(s===7||s===8)N(),U(-4,-7,18,6),_(-11,-8,14,14,s===7?"#ad602f":"#2f8888",y),_(-12,-10,16,4,A,b),_(-12,2,16,4,A,b),c(-4,-2,4,4,re),d([[-7,-1],[-4,-5],[-1,-1],[-3,1],[-6,1]],y),L(6,2,3);else if(s===10){N(),c(0,-3,11,11,re),c(0,-3,10,10,b),c(0,-3,8,8,T),c(0,-3,7,7,b),L(0,-3,4);for(let k=0;k<3;k++)h(6,-9,11+k,-13+4*k,M)}else{N(),c(0,-2,12,12,re),c(0,-2,11,11,x),c(0,-2,9,9,p);for(let k=0;k<8;k++){let ee=k*Math.PI/4;h(0,-2,8*Math.cos(ee),8*Math.sin(ee)-2,b,2)}L(0,-2,4),o(-1,-3,3,3,y)}}let B=document.createElement("canvas");B.width=r,B.height=a;let H=l.getImageData(0,0,r,a);l.clearRect(0,0,r,a),l.save(),l.translate(f,v+1),W(),l.restore();let se=l.getImageData(0,0,r,a);B.getContext("2d").putImageData(se,0,0),l.putImageData(H,0,0),l.imageSmoothingEnabled=!1;let X=Math.min((r-3)/([0,2,3,9].includes(s)?40:31),(a-12)/30,1.58);l.translate(f,v),[0,2,3,9].includes(s)&&l.rotate(-.18),l.scale(X,X),l.drawImage(B,-f,-v)}const Eo={fire:'<path fill="#fa7139" d="M12 1h3v4h3v5h3v10h-3v2H6v-2H3v-8h3V8h2v3h2V6h2z"/><path fill="#ffda72" d="M12 10h2v4h2v6h-2v2h-4v-2H8v-4h2v-3h2z"/>',shot:'<path fill="#ffca6e" d="M3 15 15 3h6v6L9 21z"/><path fill="#fff3ca" d="M8 13 16 5h3l-9 10z"/><path fill="#dc8751" d="m1 18 5 5 2-2-5-5z"/>',logo:'<path fill="#ffab48" d="M0 5h7l3 4V2h4v7l3-4h7l-6 8h-4v7l-2 3-2-3v-7H6z"/><path fill="#ffdf8e" d="M3 14h5v5H6zm13 0h5l-3 5h-2z"/>',coin:'<path fill="#d57d24" d="M7 1h10v2h4v4h2v10h-2v4h-4v2H7v-2H3v-4H1V7h2V3h4z"/><path fill="#ffd455" d="M7 2h10v2h3v3h2v8h-2v3h-3v2H7v-2H4v-3H2V7h2V4h3z"/><path fill="#b96323" d="M8 5h8v2h2v8h-2v2H8v-2H6V7h2z"/><path fill="#ffe376" d="M10 7h4v8h-4z"/><path fill="#fff6b0" d="M6 3h7v2H6z"/>',wall:'<path fill="currentColor" d="M1 3h5v4h4V3h4v4h4V3h5v7h-2v9h2v3H1v-3h2v-9H1z"/><path fill="#244151" d="M3 10h18v2H3zM9 22v-6h2v-2h2v2h2v6zM5 14h2v3H5zm12 0h2v3h-2z"/>',bag:"M2 7h20v14H2z M8 7V3h8v4 M2 12h8v3h4v-3h8",undo:"M4 10h11a6 6 0 1 1 0 12h-5 M4 10l6-6 M4 10l6 6",next:"M4 12h15m-7-7 7 7-7 7",sell:"M3 4h9l10 10-8 8L3 11z M8 8h1v1H8z",refresh:"M21 11a9 9 0 0 0-16-5L3 9m0-6v6h6m-6 4a9 9 0 0 0 16 5l2-3m0 6v-6h-6",gun:"M4 20h16v-4H4z M8 16V9h8v7 M6 9V4h12v5z M10 4V1m4 3V1",bolt:"M13 2 4 14h7l-1 8 10-13h-8z",help:"M12 1a11 11 0 1 1 0 22 11 11 0 1 1 0-22 M8 9a4 4 0 1 1 7 3l-3 2v1m0 2v2",sword:"M2 2l5 1 12 13-3 3L3 7z M14 20l6-6m-2 4 4 4 M2 22l7-7m6-6 6-6-1 5-4 4 M3 14l7 7",time:"M12 2a10 10 0 1 1 0 20 10 10 0 1 1 0-20 M12 5v7l4 2",crown:"M2 5l5 6 5-8 5 8 5-6-3 13H5z M5 21h14",bug:"M9 3l1 3h4l1-3 M6 12a6 6 0 1 1 12 0v3a6 6 0 1 1-12 0zM6 11h12 M2 13h3m14 0h3M6 7 3 5m15 2 3-2M6 18 3 21m15-3 3 3M12 11v9",aim:"M12 3a9 9 0 1 1 0 18 9 9 0 1 1 0-18M12 1v6m0 10v6M1 12h6m10 0h6M11 11h2v2h-2z",heart:'<path fill="#ff7967" d="M2 6h3V4h5v2h4V4h5v2h3v7l-10 9L2 13z"/><path fill="#ffcec2" d="M5 8h4v2H7v2H5z"/>',boltUp:"M2 18l10-10 10 10M2 12l10-10 10 10",lock:"M6 10V7a6 6 0 1 1 12 0v3M4 10h16v11H4zM12 14v3",shop:"M4 10v11h16V10M3 4h18l2 6a4 4 0 0 1-7 0 5 5 0 0 1-8 0 4 4 0 0 1-7 0zM10 21v-6h4v6",check:"M3 13l6 6L21 5",close:"M4 4l16 16M20 4 4 20",plus:"M4 12h16M12 4v16",haste:"M2 6l7 6-7 6m10-12 7 6-7 6",exit:"M12 3H3v18h9m3-14 6 5-6 5m-7-5h12",drop:"M12 2q-7 9-7 13a7 7 0 1 0 14 0q0-4-7-13M8 15q0 3 4 3",snow:"M12 1v22M2 7l20 10M2 17 22 7M9 3l3 3 3-3M9 21l3-3 3 3",poison:"M6 17a9 9 0 1 1 12 0v4H6zM7 10h2v2H7zm8 0h2v2h-2zm-5 8v3m4-3v3",burst:"M2 4l7 3 4-6 1 7 8-2-5 6 6 5-8-1 1 6-6-5-7 5 3-8-5-3 5-1z",gear:"M8 4l1-2h6l1 2 4 3 2 1v8l-3 1-3 3-1 2H9l-1-3-4-2-2-1V8l3-1zM12 8a4 4 0 1 1 0 8 4 4 0 1 1 0-8",star:"M12 2l3 6 7 1-5 5 2 7-7-4-7 4 2-7-5-5 7-1z",rune:"M12 1l10 10-10 12L2 11zM12 6l4 5-4 6-4-6z",repeat:"M2 10l5-5 5 5M7 5v13h13m-5-5 5 5-5 5M14 5h6v5",left:"M20 12H4m8-8-8 8 8 8",expand:"M3 10V3h7M14 3h7v7M21 14v7h-7M10 21H3v-7"},To=new Map;function Os(i,e=0,t=1){const n=i+"-"+e+"-"+t,s=To.get(n);if(s)return s;const r=document.createElement("canvas");i==="scene"?cu(r):i.startsWith("chest")?(r.dataset.open=String(e),hu(r)):gu(r,(i[0]==="J"?-1:1)*Number(i.slice(1)),e,t);const a=r.toDataURL();return To.set(n,a),a}function le(i){const e=Eo[i]??Eo.star;return'<svg viewBox="0 0 24 24" aria-hidden="true">'+(e[0]==="<"?e:'<path fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" d="'+e+'"/>')+"</svg>"}const fn=["#ffac77","#bcdaf8","#ffcc50","#6cfff3"],Pn=["青铜","白银","黄金","钻石"],_u={E01:["fire","#ff7750"],E02:["poison","#95ef78"],E03:["shot","#ffca58"],E06:["drop","#5fbffa"],E07:["drop","#dda1ff"],E09:["haste","#7bffd0"],E12:["repeat","#e19aff"],E13:["bolt","#ffea6b"],E14:["aim","#ffa195"],E15:["time","#93dfff"]},Pe=i=>String(i??"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;"),Dn=i=>Pe(i).replace(/[+−-]?\d+(?:\.\d+)?%?/g,"<em>$&</em>"),Fi=i=>!["B","J","E"].includes(i[0]),_t=i=>{var e;return Math.max(1,(((e=ln[i.code])==null?void 0:e.size)??1)-+!!i.compact)},St=i=>{var e;return((e=ln[i.code])==null?void 0:e.name)??i.code},Ni=i=>{var e;return((e=ln[i.code])==null?void 0:e.desc[i.rank])??""},wo=i=>i.reduce((e,t)=>e+_t(t),0),si=i=>'<img draggable="false" alt="" src="'+i+'">',dn=i=>Fi(i.code)?si(pu(i.code,i.rank)):i.code[0]==="E"?Bi(i.code):si(Os(i.code,i.rank,_t(i))),Bi=i=>{const[e,t]=_u[i]??["rune","#ffca68"];return'<span class="fp-rune" style="color:'+t+'">'+le(e)+"</span>"},ri=i=>' data-hint="'+Pe(i)+'" aria-label="'+Pe(i)+'" ',qe=(i,e,t,n="",s="")=>'<button type="button" class="fp-btn '+n+'" data-act="'+i+'" '+ri(t)+s+">"+e+"</button>",Mn=i=>'<span class="fp-price">'+le("coin")+i+"</span>",ks=(i,e,t="")=>'<button type="button" class="'+e+'" style="--rim:'+fn[i.rank]+'" data-ref="'+Pe(i.code)+'" data-q="'+i.rank+'" aria-label="'+Pe(St(i))+'" '+t+">"+dn(i)+"</button>",yn=i=>'<strong style="color:'+fn[i.rank]+'">'+Pe(St(i))+"<small>"+(i.code[0]==="E"?"附魔":Fi(i.code)?"技能":Pn[i.rank])+"</small></strong><div>"+Dn(Ni(i))+"</div>",vu=[1,2,3,4,6,7,8,9,10,14,32,36,37,39,40,43,52,53,54,55,65,69,70,71,72,76,77,79,84,86,89,90,97,98,101,103],zs=[12,28,30,72,81,95],xu=[3,4,8,11,33,35,37,55,98],un=i=>i!=null&&i.code.startsWith("B")?Number(i.code.slice(1)):NaN,Mu=i=>Number(i.toFixed(2)),Et=i=>vu.includes(un(i)),yu=i=>Et(i)&&un(i)!==37,Ao=i=>{var e;return i?Number(((e=Ni(i).match(/^([\d.]+)s/))==null?void 0:e[1])??0):0},qt=i=>un(i)===69||Ao(i)>0,Qi=i=>Et(i)&&qt(i),Ro=i=>new Set(i.filter(qt).map(e=>e.code)).size;function Su(i,e){if(!e.code.startsWith("B")||i.startsWith("J")&&e.loot.length>=3||e.enchant===i)return!1;const t=un(e),n=e.enchant;switch(i){case"E01":case"E02":case"E03":case"E06":case"E07":case"E09":case"E12":case"E13":case"E14":case"E15":return!0;case"J03":return!0;case"J01":case"J09":return Et(e);case"J02":return t!==69&&qt(e);case"J04":return zs.includes(t)||n==="E01";case"J05":return[32,33,74,88,96].includes(t)||n==="E02";case"J06":return[16,18,22].includes(t)||n==="E09";case"J07":return[17,68].includes(t);case"J08":return xu.includes(t);case"J10":return Qi(e);case"J11":return t===38||t===75;case"J13":return t===6||t===52;case"J14":return t===11||t===15||n==="E07";case"J15":return t===13||t===36||t===76||t===102||t===103||n==="E06";case"J16":return t===14;default:return!1}}function Vr(i,e){var r;const t=e.find(a=>a.slot+_t(a)===i.slot),n=e.find(a=>i.slot+_t(i)===a.slot),s=((r=i.links)==null?void 0:r.includes("首尾"))&&e.length>1;return[t??(s&&e[0]===i?e.at(-1):void 0),n??(s&&e.at(-1)===i?e[0]:void 0)]}function Co(i,e){const[t,n]=Vr(i,e),s=un(t),r=un(n);switch(un(i)){case 16:return[!!t&&qt(n),!!n&&qt(t)];case 17:{const a=(Et(t)||[11,12,13,15,28,30,33,35].includes(s))&&qt(n);return[a,a]}case 18:return[qt(t),!1];case 20:return[!1,Qi(n)&&r!==76];case 91:return[Et(t),!1];case 93:return[i.rank===3&&qt(t),qt(n)];case 94:return[Et(t),Et(n)];case 78:return[zs.includes(s),zs.includes(r)];case 85:return[!!t,qt(n)];case 87:return[!1,!!n];case 46:return[!1,Qi(n)];case 24:return[Et(t),!1];case 34:return[yu(t),!1];case 64:return[Et(t),!1];case 25:return[!1,Et(n)];case 42:return[Et(t),Et(n)];case 29:case 66:return[zs.includes(s)||(t==null?void 0:t.enchant)==="E01",!1];case 37:{const a=qt(t)&&qt(n);return[a,a]}case 39:return[!1,Qi(n)&&Ro(e)>=3];case 73:{const a=o=>Et(o)||qt(o)||[16,17,35,46,83,85].includes(un(o)),l=a(t)&&a(n);return[l,l]}case 74:return[!!t,!!n];case 75:return[[32,33,74,88,96].includes(s)||(t==null?void 0:t.enchant)==="E02",[32,33,74,88,96].includes(r)||(n==null?void 0:n.enchant)==="E02"];default:return[!1,!1]}}const bu={11:["drop","#e8a8f4"],12:["fire","#ff9950"],13:["drop","#6bccfe"],15:["drop","#e8a8f4"],16:["haste","#75f2df"],17:["bolt","#74e8ff"],18:["haste","#75f2df"],20:["bolt","#74e8ff"],22:["haste","#75f2df"],24:["shot","#ffe3a8"],25:["shot","#ffe3a8"],27:["sword","#ffba73"],28:["fire","#ff9950"],29:["fire","#ff9950"],30:["fire","#ff9950"],31:["fire","#ff9950"],33:["poison","#a5e872"],34:["poison","#a5e872"],35:["burst","#ff864e"],37:["snow","#bdeaff"],38:["snow","#bdeaff"],39:["bolt","#74e8ff"],42:["aim","#ff9baf"],46:["repeat","#83f4eb"],63:["bag","#ffe3a8"],64:["shot","#ffe3a8"],66:["fire","#ff9950"],67:["coin","#ffe3a8"],68:["bolt","#74e8ff"],73:["repeat","#83f4eb"],74:["poison","#a5e872"],75:["snow","#bdeaff"],78:["fire","#ff9950"],80:["aim","#ff9baf"],81:["fire","#ff9950"],83:["haste","#83f4eb"],85:["bolt","#74e8ff"],87:["aim","#ff9baf"],88:["poison","#a5e872"],91:["repeat","#ffc966"],92:["time","#75f2df"],93:["fire","#ff9950"],94:["shot","#ffdc82"],95:["fire","#ff9950"],96:["poison","#a5e872"],99:["coin","#ffe3a8"],100:["bolt","#ffe363"],101:["bolt","#ffe363"],102:["drop","#6bccfe"],104:["snow","#bdeaff"]},Eu={J01:"shot",J02:"time",J03:"aim",J04:"fire",J05:"poison",J06:"haste",J07:"bolt",J08:"expand",J09:"sword",J10:"burst",J11:"snow",J13:"next",J14:"drop",J15:"drop",J16:"bolt"};function Po(i,e){var S,y,A;const t=un(i),n=i.rank,s=Ni(i),r="loot"in i?i:void 0,a=(b,T=D=>D+1)=>(r==null?void 0:r.loot.filter(D=>D.code===b).reduce((D,M)=>D+T(M.rank),0))??0,[l,o]=r&&e?Vr(r,e.deck):[],c=i.enchant,d=r==null?void 0:r.ultimate;if(d&&(d.damage||d.fire||d.poison)){const b=d.cooldown?le("time")+Mu(d.cooldown)+"s":le("bolt");let T=d.damage?le("shot")+d.damage+(d.shots>1?"×"+d.shots:""):"";return d.fire&&(T+=le("fire")+d.fire),d.poison&&(T+=le("poison")+d.poison),{top:b,bottom:T+(c?Bi(c):"")}}if(t===76)return{top:le("time")+"8s",bottom:le("shot")+(n===2?"45":"85")+(c?Bi(c):"")};if(t===69)return{top:le("time")+"最快",bottom:le("star")+(n===3?"复制 ×2":"复制")+(c?Bi(c):"")};const h=Math.round(Ao(i)*(r!=null&&r.machined?16:20)),u=(d==null?void 0:d.cooldown)??Math.max(Math.ceil(h*.7),h-a("J02"))/20,p=s.split(" · ")[0],m=u?le("time")+u+"s":le({常驻:"gear",开战:"sword",战后:"bag",暴击:"aim",冻结:"snow"}[p]??"bolt");if(i.code[0]==="J"){let b=((S=s.match(/[+−]?\d+(?:\.\d+)?s?/))==null?void 0:S[0])??"";return i.code==="J03"&&(b+="%"),{top:"",bottom:le(Eu[i.code])+b}}const[x,g]=bu[t]??["shot","#ffe3a8"];let f=((y=s.split(" · ").at(-1).match(/[+−]?\d+(?:\.\d+)?%?/))==null?void 0:y[0])??"";if(Et(i)){let b=Number(((A=s.match(/(\d+)\s*伤/))==null?void 0:A[1])??0),T={1:[4,6,8,12][n],4:n+1,8:n-1,9:n,65:1+((r==null?void 0:r.loot.length)??0),71:4,77:n*3,84:2,86:n+2,103:3}[t]??1;if(T+=(r==null?void 0:r.extra_shots)??0,b+=((r==null?void 0:r.damage)??0)+((e==null?void 0:e.bonus)??0)+a("J01"),l&&un(l)===25&&(T+=l.rank),o&&un(o)===24&&(b+=[20,30,40,55][o.rank]),c==="E03"&&(b*=2),f=String(b)+(T>1?"×"+T:""),t===32&&(f+=le("poison")+b),t===72){const D=(o==null?void 0:o.code)==="B29"?[1,2,3,5][o.rank]:0,M=(n===3?28:16)+((r==null?void 0:r.burn)??0)+a("J04",_=>_)+D;f+=le("fire")+M*(c==="E01"?2:1)}}else[12,28,30].includes(t)?f=String((t===28?[2,3,10,18][n]:t===30?[4,6,9,12][n]:[4,6,9,14][n])+((r==null?void 0:r.burn)??0)+a("J04",b=>b)):t===33?f=String([2,3,12,24][n]+a("J05",b=>b)):t===63?f=Pn[n-1]:t===67?f="+"+(n+1):t===68?f="+"+(1+a("J07",b=>b)/20)+"s":t===73?f="×2":t===74?f="6":t===75?f="+"+2*n:t===17?f="+1s":t===22?f="1.25s":t===35?f=String([0,48,120,240][n]):t===81?f=String(n*5):t===83?f="1s":t===85?f=n/2+"s":t===87?f="+"+n+"%":t===88?f=String(n*4):t===91?f="×"+(2*n+3):t===92?f="−6%":t===93?f="+1s":t===94?f=n===2?"50%":"100%":t===95?f="20":t===96?f="15":t===99?f="+"+(2*n-1):t===100?f="×"+n*2:t===102?f="×"+(3*n+1):t===104?f="×"+(2*n-1):[15,16,18].includes(t)&&(f+="s");const v='<span style="color:'+g+'">'+le(x)+f+"</span>"+(c?Bi(c):"");return{top:m,bottom:v}}function Wr(i,e,t){var h;const{top:n,bottom:s}=Po(i,e==="deck"?t:void 0),r="price"in i?Mn(i.price):"",a=i.rank,l=_t(i),o="slot"in i&&e!=="tray"?"grid-column:"+(i.slot+1)+" / span "+l+";":"",c="loot"in i?i.loot.map(u=>'<i style="background:'+fn[u.rank]+'"></i>').join(""):"",d=e==="deck"&&"slot"in i&&t?Co(i,t.deck).map((u,p)=>u?'<i class="fp-link '+(p?"right":"left")+'"></i>':"").join(""):"";return'<button type="button" class="fp-card '+(i.code[0]==="J"?"fp-loot":"")+'" style="--rim:'+fn[a]+";"+o+'" data-zone="'+e+'" data-id="'+i.id+'" aria-label="'+Pe(St(i))+'" data-size="'+l+'">'+dn(i)+("links"in i&&((h=i.links)!=null&&h.length)?'<span class="fp-role'+(i.links.includes("核心")?" hub":"")+'">'+Pe(i.links[0])+(i.links.length>1?" +"+(i.links.length-1):"")+"</span>":"")+(n?'<span class="fp-cd">'+n+"</span>":"")+'<span class="fp-dots">'+c+'</span><span class="fp-stat">'+s+'</span><i class="fp-progress"></i>'+d+r+"</button>"}function es(i){var e;typeof FirepowerAudio<"u"&&((e=FirepowerAudio.firepower)==null||e.call(FirepowerAudio,i))}function ts(i){return[i.damage&&i.damage+"伤"+(i.shots>1?" ×"+i.shots:""),i.fire&&"火 "+i.fire,i.poison&&"毒 "+i.poison,i.cooldown&&i.cooldown+"s",i.crit&&"暴击 "+i.crit+"%",i.ignore&&"穿甲 "+i.ignore+"%"].filter(Boolean).join(" · ")}const Do=i=>si(iu(i.deck,i.seat_idx)),Gs=i=>i.reduce((e,t)=>e+t,0),Tu=i=>'<span class="fp-way">'+[1,2,3,4,5].map(e=>'<i class="'+(e<i.stop?"done":e===i.stop?"here":"")+'"></i>').join("")+le("sword")+"</span>";function Lo(i,e){return'<div class="fp-track"><i style="width:'+Math.min(100,Math.max(0,i/e*100))+'%"></i></div>'}function Io(i,e,t,n){const s=Array.from({length:10},(r,a)=>{const l=a>=t,o=a<4?1:a<6?2:a<8?4:6;return'<span class="fp-slot '+(l?"locked":"")+'" style="grid-column:'+(1+a)+'" data-spot="'+a+'" '+(l?ri(a===9&&(n!=null&&n.skills.some(c=>c.code==="F02"))?"极限改装占用此格":"第 "+o+" 天开启"):"")+">"+(l?le("lock"):"")+"</span>"}).join("");return'<div class="fp-rack" data-rack="'+i+'">'+s+e.map(r=>Wr(r,i,n)).join("")+"</div>"}function Uo(i,e,t=!1){const n=i.seat_idx;return'<button class="fp-hero '+(i.seat_idx===e?"own ":"")+(i.ready?"ready ":"")+(i.online?"":"offline")+'" data-seat="'+n+'" style="--team:'+Ii[n]+'" aria-label="'+Pe(i.name)+'">'+(t?'<span class="fp-player">'+Pe(i.name)+'</span><span class="fp-meter"><small>DPS</small><b data-live="rate-'+n+'">0</b>'+le("burst")+'<b data-live="total-'+n+'">0</b></span>':Do(i))+(i.ready?le("check"):"")+"</button>"}function Xr(i){return i.map(e=>ks(e,"fp-skill")).join("")}function Fo(i,e){const t=i.turrets.find(n=>n.seat===e.seat_idx);return t?le("shot")+t.shots+le("burst")+t.damage+le("bug")+t.kills+le("bolt")+t.reactions:""}function No(i){const e=(...s)=>i.deck.some(r=>s.includes(r.code)||s.includes(r.enchant)),t=[e("B13","B36","B76","B102","B103","B104","E06")&&"潮湿",e("B14","B100","B101","B102","B104","E13")&&"导电",(e("B11","B15","E07")||i.oil_start)&&"浸油",e("B12","B28","B30","B72","B81","B95","E01")&&"点火"].filter(Boolean),n=[e("B14","B38","B88","B97","B100")&&"潮湿",e("B103")&&"导电",e("B93")&&"点火",e("B35")&&"浸油"].filter(Boolean);return[t.length&&"提供 "+t.join("、"),n.length&&"配合 "+n.join("、")].filter(Boolean).join(" · ")}function qr(i,e,t=!1,n=!0){if(!i)return"";const s=i==="直击",r=s?30:10,a=(s?e==null?void 0:e.hits:e==null?void 0:e.hastes)??0,l=i+" "+a+"/"+r;return t?n?l+(a>=r?" 达成 +8金":" 未达成"):l+" 失守未结算":l}function Bo(i,e){var t;return'<strong style="color:'+Ii[i.seat_idx]+'">'+Pe(i.name)+"<small>"+(i.online?i.ready?"已就绪":e?"":"第 "+Math.min(5,i.stop)+" 站":"离线")+'</small></strong><div class="fp-inspect">'+i.deck.map(n=>'<div style="--rim:'+fn[n.rank]+";flex:"+_t(n)+'">'+dn(n)+"</div>").join("")+'</div><div class="fp-mini">'+Xr(i.skills)+((t=i.choices)!=null&&t.length?" 候选 "+Xr(i.choices):"")+"</div>"+(No(i)?"<small>"+No(i)+"</small>":"")+(e?'<div class="fp-totals">'+Fo(e,i)+"</div>":"")}const ai={战场搜刮:"三件青铜战利品选一件",军需预订:"选定下一站的商店类型",应急改装:"一件武器今夜多射 1 发",战术演习:"一件读条建筑今夜首次发动时再发动一次",废弃实验室:"获得白银火焰或毒素建筑和配套战利品",装备展示会:"三件黄金建筑选一件",精密装填:"永久多射 2 发，每件限一次",遗迹锻炉:"将一件黄金建筑升至钻石",军械拍卖会:"三件钻石建筑，选一件七折购买",最后一搏:"今夜己方每件物品首次发动后充能 50%",决战补给:"获得三件钻石战利品",搬运:"立即获得 3 金",押运:"立即获得 4 金",战利品:"获得一件同品质战利品",商会投资:"从明天起每天收入 +2 金",战争贷款:"立即 +7 金，以后每天收入 −1 金",旧城遗产:"获得一件同品质建筑",极寒仓库:"获得冰冻或潮湿建筑",燃料仓库:"获得火焰或浸油建筑",军械仓库:"获得一件直击武器",军工流水线:"青铜或白银建筑升一级",熟练铁匠:"青铜建筑升至白银",精密车床:"读条缩短 20%，每件限一次",微型化技术:"中大型建筑缩小一格，本局仅出现一次",废品回收站:"以双倍售价卖掉一件建筑",武器重铸:"同尺寸同品质二选一，清除原强化",零件拆解:"拆毁建筑，转移全部战利品",弹道研究所:"一件武器永久多射 1 发",危险化学品:"己方施毒和灼烧永久各 +2",军备演习:"今夜武器 +20 伤或全场浸油 2 秒",猎杀委托:"加一只精英撞锤虫，击杀得黄金建筑",军火订单:"完成直击或加速任务得 8 金",战地维修:"修复 8 点城墙或拿 4 金",临时工事:"今夜城墙获得 15 护盾"},ns={黑市军火商:"四件黄金或钻石建筑",传奇商人:"四件钻石建筑",遗迹收藏家:"四件自带附魔的建筑"},wu={黑市军火商:"B98",传奇商人:"B92",遗迹收藏家:"E13",战场搜刮:"J03",军需预订:"B99",应急改装:"B91",战术演习:"B73",废弃实验室:"B96",装备展示会:"B97",精密装填:"B94",遗迹锻炉:"B95",军械拍卖会:"B98",最后一搏:"B92",决战补给:"J16",全物品店:"B03",小型店:"B52",中型店:"B01",武器店:"B40",化工店:"B33",机械店:"B68",战利品店:"J01",极寒仓库:"B75",燃料仓库:"B11",军械仓库:"B04",危险化学品:"B74",弹道研究所:"B71",微型化技术:"B80",熟练铁匠:"B27",军工流水线:"B65",精密车床:"B46",武器重铸:"B64",军备演习:"B55",零件拆解:"B63"},Oo=i=>Pn[i.rank]+" · "+St(i)+" "+Ni(i);function Yr(i,e=0){return i==="补给"?"补给 +"+(2+2*e)+" 金":i==="附魔"?"附魔":i==="武器"?"武器店":i}function Au(i,e){if(["搬运","押运","补给","商会投资","战争贷款","废品回收站"].includes(i))return le("coin");if(i==="猎杀委托")return si(Mo(4));const t=wu[i];return!t&&!e.length?si(Os("chest",0)):(e.length?e:[{code:t,rank:ln[t].min}]).map(s=>'<span style="--rim:'+fn[s.rank]+'">'+dn(s)+"</span>").join("")}function ko(i){return i==="搬运"||i==="押运"||i==="补给"?"完成工作，金币立即到账。":ai[i]||ns[i]?ai[i]||ns[i]:i==="战利品店"?"随机四件战利品，可存放或直接强化。":"随机四件物品。同名按已有品质出售，购买直接升品。"}class Ru{constructor(e,t){j(this,"renderer");j(this,"view");j(this,"frame");j(this,"audioAt",0);j(this,"livePanels",[]);j(this,"top");j(this,"panel");j(this,"board");j(this,"shell");j(this,"tip");j(this,"modal");j(this,"ghost");j(this,"toasts");j(this,"timer");j(this,"deferred");j(this,"drag");j(this,"pick");j(this,"bag",!1);j(this,"intel",!1);j(this,"tab","team");j(this,"reportSeat",0);j(this,"group",!1);j(this,"armor",0);j(this,"manual",!1);j(this,"pinned",!1);j(this,"tipAnchor");j(this,"lastKey","");j(this,"suppress",0);j(this,"tipAfter",0);j(this,"pending");j(this,"cleanup",new AbortController);j(this,"anchor",e=>{var t;return(t=e.target)==null?void 0:t.closest("button,[data-hint]")});j(this,"over",e=>{if(e.pointerType==="touch"||performance.now()<this.tipAfter||this.tip.contains(e.target))return;const t=this.anchor(e);t&&!t.contains(e.relatedTarget)&&this.show(t)});j(this,"out",e=>{const t=this.anchor(e);t&&!t.contains(e.relatedTarget)&&!this.pinned&&this.hide()});j(this,"focus",e=>{const t=this.anchor(e);t!=null&&t.matches(":focus-visible")&&!this.tip.contains(t)&&!this.drag&&this.show(t)});j(this,"click",e=>{var o,c;if(e.stopPropagation(),!this.view||performance.now()<this.suppress)return;const t=this.anchor(e);if(!t){if(e.target===this.modal)return this.close();const d=e.target.closest("[data-spot]");if(this.editable&&d&&this.pick&&!d.classList.contains("locked")&&!Fi(this.pick.item.code))return this.place(this.pick,((o=d.closest("[data-rack]"))==null?void 0:o.dataset.rack)==="bag",Number(d.dataset.spot));this.tip.contains(e.target)||this.clearPick();return}const{act:n,index:s,seat:r,zone:a}=t.dataset,l=this.pick;if(r)return this.inspect(+r);if(a){const d=this.from(t);if(!d)return;if(this.editable){if(l&&"slot"in d.item&&this.valid(l,d.item))return this.enhance(l,d.item);if(l&&l.item.id===d.item.id&&this.pinned)return this.clearPick();this.clearPick(),this.pick=d,this.light(d),(c=this.board.querySelector(".fp-actions .fp-flex"))==null||c.insertAdjacentHTML("afterend",qe("cancel",dn(d.item)+le("close"),"取消选择","fp-cancel"))}return this.show(t,!0)}if(!n){this.pinned&&this.tipAnchor===t?this.hide():(this.tipAnchor=t,this.show(t,!0));return}switch(this.hide(),n){case"fp-audio":FirepowerAudio.toggleMute(),this.top.innerHTML=this.header();break;case"group":case"armor":n==="group"?this.group=!this.group:this.armor=(this.armor+20)%100,this.top.innerHTML=this.header(),this.livePanels=[],this.send({Range:{group:this.group,armor:this.armor}});break;case"tab":this.tab=s??"team",this.panel.innerHTML=this.report();break;case"report-player":this.hide(),this.reportSeat=(this.reportSeat+1)%this.view.seats.length,this.panel.innerHTML=this.report();break;case"test":this.send({Practice:{active:!0}});break;case"end":this.send({Practice:{active:!1}});break;case"aim":this.manual=!this.manual,this.renderer.setManual(this.manual),this.top.innerHTML=this.header(),this.frame&&this.updateCounters(this.frame);break;case"help":this.help();break;case"close":this.close();break;case"confirm":{const d=this.pending;this.close(),d==null||d();break}case"cancel":this.clearPick();break;case"draft":this.send({Event:{choice:Number(s)}});break;case"resolve":{const d=Number(t.dataset.item)||void 0,h=()=>this.send({Event:{choice:Number(s),target:d}});if(this.shop.location==="废品回收站"||this.shop.location==="零件拆解"&&this.shop.event_source||this.shop.location==="武器重铸"&&this.shop.event_source){const u=[...this.seat.deck,...this.shop.bag].find(m=>m.id===(this.shop.event_source||d)),p=u&&this.shop.location==="废品回收站"?this.saleText(u,2):(u?Pn[u.rank]+" · "+St(u)+" · ":"")+ai[this.shop.location];this.confirm(this.shop.location,Pe(p)+"，确认执行？",h)}else h();break}case"visit":this.send({Visit:{index:Number(s)}});break;case"next":this.send("Next");break;case"roll":this.send("Reroll");break;case"equip":case"stash":l&&this.place(l,n==="stash");break;case"learn":l&&this.buy(l);break;case"sell":l&&this.sell(l);break;case"chest":this.bag=!this.bag,this.intel=!1,this.render();break;case"intel":this.intel=!this.intel,this.bag=!1,this.clearPick(),this.render();break;case"ready":if(this.shop.tray.length)return this.note("先取走或出售托盘物品");this.send({Ready:{ready:!this.seat.ready}});break;case"continue":this.send("Continue");break;case"leave":this.player?this.confirm("返回酒馆","结束本桌所有人的对局？本局进度会丢失。",()=>this.cb.onReturnToHall()):this.cb.onReturnToHall();break;case"exit":this.cb.onReturnToHall();break}});j(this,"key",e=>{if(!(!this.view||this.drag&&e.key!=="Escape"||e.repeat||e.altKey||e.ctrlKey||e.metaKey||e.target instanceof HTMLInputElement)){if(e.key==="Escape")if(this.practice)this.send({Practice:{active:!1}});else if(this.drag)this.cancel();else if(!this.modal.hidden)this.close();else if(this.pinned||this.pick)this.clearPick();else if(this.bag||this.intel)this.bag=this.intel=!1,this.render();else return;else if(e.code==="KeyB"&&this.view.stage==="Prep"&&this.modal.hidden&&this.player)this.bag=!this.bag,this.intel=!1,this.render();else return;e.preventDefault(),e.stopPropagation()}});j(this,"down",e=>{if(!this.editable||this.drag||e.button!==0||!e.isPrimary||!this.modal.hidden)return;const t=this.anchor(e);if(!(t!=null&&t.dataset.zone))return;const n=this.from(t);if(!n||Fi(n.item.code))return;const s=this.map(e.clientX,e.clientY),r=this.bounds(t);this.drag={...n,pointer:e.pointerId,origin:s,anchor:t,ratio:(s.x-r.x)/r.w}});j(this,"move",e=>{var o,c;const t=this.drag;if(!t||t.pointer!==e.pointerId)return;const n=this.map(e.clientX,e.clientY);if(!t.clone){if(Math.hypot(n.x-t.origin.x,n.y-t.origin.y)<7)return;if(this.clearPick(),t.clone=t.anchor.cloneNode(!0),t.clone.removeAttribute("data-zone"),t.clone.style.width=this.bounds(t.anchor).w+"px",t.clone.style.height=this.bounds(t.anchor).h+"px",this.ghost.replaceChildren(t.clone),this.light(t),this.shell.classList.add("dragging"),t.zone!=="shop"){this.panel.classList.add("selling"),this.panel.dataset.amount="出售  "+("sale"in t.item?this.saleText(t.item):"");const d=this.panel.querySelector("[data-sale]");d&&(d.textContent=this.panel.dataset.amount)}}this.ghost.style.transform="translate("+Math.round(n.x-t.ratio*t.clone.offsetWidth)+"px,"+Math.round(n.y-t.clone.offsetHeight*.5)+"px)",this.clearDrop();const s=this.target(e,t);s==null||s.targets.forEach(d=>d.classList.add("fp-drop"));const r=s==null?void 0:s.targets[0],a=r!=null&&r.dataset.zone?(o=this.from(r))==null?void 0:o.item:void 0,l=a&&"slot"in a&&this.valid(t,a)?this.comparison(t.item,a):s&&"trial"in s?(c=s.trial)==null?void 0:c.html:void 0;if(r&&l){this.tip.className="fp-tip fp-preview",this.tip.innerHTML=l,this.tip.hidden=!1;const d=this.bounds(r);this.tip.style.left=Math.max(6,Math.min(d.x,this.shell.clientWidth-this.tip.offsetWidth-6))+"px",this.tip.style.top=Math.max(6,d.y-this.tip.offsetHeight-10)+"px"}else this.tip.hidden=!0});j(this,"up",e=>{const t=this.drag;if(!t||t.pointer!==e.pointerId)return;if(this.drag=void 0,!t.clone){this.flush();return}this.suppress=performance.now()+105;const n=this.target(e,t);this.cancel(),n==null||n.drop()});j(this,"cancel",()=>{this.drag=void 0,this.ghost.replaceChildren(),this.tip.classList.contains("fp-preview")&&(this.tip.hidden=!0),this.panel.classList.remove("selling");const e=this.panel.querySelector("[data-sale]");e&&(e.textContent="拖到此处出售"),this.shell.classList.remove("dragging"),this.clearDrop(),this.glowOff(),this.flush()});this.container=e,this.cb=t,e.innerHTML='<div class="fp-shell"><header class="fp-top"></header><div class="fp-stage"><canvas class="fp-canvas"></canvas><div class="fp-panel"></div></div><div class="fp-board"></div><div class="fp-modal" hidden></div><div class="fp-tip" role="tooltip" hidden></div><div class="fp-float"></div><div class="fp-toast" role="status" hidden></div></div>';const n=r=>e.querySelector(".fp-"+r);this.shell=n("shell"),this.top=n("top"),this.board=n("board"),this.panel=n("panel"),this.tip=n("tip"),this.modal=n("modal"),this.toasts=n("toast"),this.ghost=n("float"),this.renderer=new ou(n("canvas"),{onAimChange:(r,a,l)=>{this.player&&this.battle&&this.cb.sendAim(r,a,l)},onFocus:r=>{this.player&&this.battle&&this.cb.sendAction({Focus:{id:r}})},onSelectSeat:r=>this.inspect(r)});const s={signal:this.cleanup.signal};e.addEventListener("click",this.click,s),e.addEventListener("pointerover",this.over,s),e.addEventListener("pointerout",this.out,s),e.addEventListener("focusin",this.focus,s),e.addEventListener("focusout",()=>{this.pinned||this.hide()},s),e.addEventListener("pointerdown",this.down,s),window.addEventListener("pointermove",this.move,s),window.addEventListener("pointerup",this.up,s),window.addEventListener("pointercancel",this.cancel,s),window.addEventListener("blur",this.cancel,s),window.addEventListener("keydown",this.key,{...s,capture:!0})}get player(){return this.view.seats.find(e=>e.seat_idx===this.view.me)}get seat(){return this.player??this.view.seats[0]}get shop(){return this.view.personal}get practice(){return this.view.stage==="Practice"}get battle(){return this.view.stage==="Battle"||this.practice}get editable(){var e;return((e=this.view)==null?void 0:e.stage)==="Prep"&&!!this.player&&!this.player.ready&&!!this.view.personal}dispose(){this.cleanup.abort(),clearTimeout(this.timer),this.renderer.dispose(),this.container.replaceChildren()}syncView(e){var a,l,o;if(!(e!=null&&e.seats.length))return;const t=this.view,n=!t||t.stage!==e.stage||t.day!==e.day||t.me!==e.me,s=t?(a=this.player)==null?void 0:a.stop:void 0;if(this.drag&&!n&&s===((l=e.seats.find(c=>c.seat_idx===e.me))==null?void 0:l.stop)){this.deferred=e;return}this.deferred=void 0,this.view=e,(n||s!==((o=this.player)==null?void 0:o.stop))&&(this.cancel(),this.close(),this.frame=void 0,this.livePanels=[],this.bag=this.intel=!1,this.pick=void 0,this.manual=!1,this.tab="team",this.reportSeat=this.seat.seat_idx,this.group=!1,this.armor=0),this.shell.classList.toggle("fighting",this.battle),this.renderer.setView(e);const r=JSON.stringify([e.stage,e.day,e.me,this.battle?0:e.wall,this.battle?null:this.seat,e.personal,e.won,e.ascension,e.wave,e.wave_hp]);if(this.lastKey===r){const c=this.top.querySelector(".fp-squad");c&&t&&JSON.stringify(t.seats.map(d=>[d.seat_idx,d.ready,d.online,d.deck]))!==JSON.stringify(e.seats.map(d=>[d.seat_idx,d.ready,d.online,d.deck]))&&(c.innerHTML=e.seats.map(d=>Uo(d,e.me,e.stage==="Battle")).join("")),e.stage==="Report"&&t&&t.seats.some((d,h)=>{var u;return d.ready!==((u=e.seats[h])==null?void 0:u.ready)})&&(this.panel.innerHTML=this.report());return}this.lastKey=r,this.pick&&(this.pick=this.piece(this.pick.zone,this.pick.item.id)),this.editable||(this.pick=void 0),this.render()}onBattleFrame(e){if(!this.view||!this.battle)return;const t=performance.now();if(t>=this.audioAt){const n=e.fx.filter(r=>r.seat===this.view.me||r.kind===7),s=n.some(r=>r.kind===7)?"wall":n.some(r=>r.crit)?"crit":n.some(r=>r.kind===2)?"burst":n.some(r=>r.kind===9)?"poison":n.some(r=>r.kind===8)?"fire":n.some(r=>r.kind===0)?"shot":e.turrets.some(r=>r.seat===this.view.me&&r.beam)?"water":"";s&&(es(s),this.audioAt=t+(s==="water"?210:95))}this.frame=e,this.renderer.onBattleFrame(e),this.updateCounters(e)}updateCounters(e){var o,c;const t=(d,h)=>{const u=this.top.querySelector('[data-live="'+d+'"]');u&&u.textContent!==String(h)&&(u.textContent=String(h))};if(!this.practice)for(const d of e.turrets)t("rate-"+d.seat,d.dps),t("total-"+d.seat,d.damage);t("time",e.time.toFixed(1)+"s"),t("wall",e.shield?e.wall+" +"+e.shield:e.wall),t("count",e.enemies.length);const n=e.enemies.filter(d=>d.kind>=5);t("boss",n.length?n.map(d=>d.hp).join(" · "):"已击破");const s=this.top.querySelector(".fp-life i");s&&(s.style.width=Math.max(0,e.wall)+"%");const r=e.turrets.find(d=>d.seat===this.seat.seat_idx);if(!r)return;const a=this.board.querySelector("[data-order]");a&&(a.textContent=qr((o=this.view.personal)==null?void 0:o.order,r)),(c=this.top.querySelector(".fp-life"))==null||c.classList.toggle("danger",e.wall<=25),this.board.querySelectorAll('[data-zone="deck"]').forEach((d,h)=>{var g,f,v;const u=d.querySelector(".fp-progress");u.style.transform="scaleX("+(r.progress[h]||0)+")";const p=(g=r.panels)==null?void 0:g[h],m=this.seat.deck[h],x=d.querySelector(".fp-stat");if(p&&m&&x){this.livePanels[h]=p;const S=ts(p);if(x.dataset.livePanel!==S){x.dataset.livePanel=S;const y=m.code==="B71"?"下轮 ":"";x.innerHTML=y+Po({...m,ultimate:p},this.seat).bottom;const A=this.tip.querySelector('[data-panel-id="'+m.id+'"]');A&&(A.innerHTML=Dn(y+S)),x.style.fontSize="",x.scrollWidth>x.clientWidth&&(x.style.fontSize="12px")}}if(d.classList.toggle("haste",!!r.haste[h]),(v=(f=m==null?void 0:m.links)==null?void 0:f[0])!=null&&v.includes("重弹")&&p){const S=d.querySelector(".fp-role"),y=m.links.length>1?" +"+(m.links.length-1):"";S&&(S.textContent=Math.floor(p.shots/4)+" 重弹 · "+p.shots%4+" 余弹"+y)}d.classList.toggle("charged",!!((r.charged??0)&1<<h))});const l=this.board.querySelector('[data-live="stats"]');l&&(l.innerHTML=Fo(e,this.seat))}difficulty(){const e=this.view.ascension??+!!this.view.advanced,t=e?"进阶 "+e:"普通";return'<span class="fp-row" data-difficulty="'+e+'" '+ri(t+" · 每阶生命 +3%、移速 +1%。2、7 阶各减 1 日收，3、8 阶加怪，5 阶起后期护卫，10 阶双首领")+">"+le(e?"boltUp":"rune")+t+"</span>"}header(){var l;const e=this.view,t=e.wall,n=this.seat,s=e.wave.findIndex((o,c)=>c>=5&&o>0),r=this.practice?'<div class="fp-clock">'+le("time")+'<span data-live="time">0.0s</span> / 30s</div><span class="fp-count">'+le("aim")+" 试射</span>"+qe("group",this.group?"群体":"单体","切换木桩数量，重新计时")+qe("armor","护甲 "+this.armor+"%","切换木桩护甲，重新计时"):this.battle?'<div class="fp-clock">'+le("time")+'<span data-live="time">0.0s</span></div>'+(s<0?'<span class="fp-count">'+le("bug")+'<span data-live="count">'+Gs(e.wave)+"</span></span>":'<span class="fp-count boss">'+le("crown")+"<span>"+Hn(s,e.alternate)[0]+'</span><span data-live="boss"></span></span>'):'<div class="fp-brand">'+le("logo")+'火力过载</div><span class="fp-day">第 '+e.day+" 天</span>"+Tu(n),a=this.practice?qe("end",le("close")+" 结束试射","结束试射","on"):this.battle?this.player?qe("aim",le("aim")+(this.manual?"手动":"自动"),this.manual?"移动准星控制炮口，点击切回自动":"点击敌人集火，按住拖动手控。点此锁定手动模式",this.manual?"on":""):qe("leave",le("exit"),"退出观战"):Mn(n.gold)+(n.income?"<small>"+(n.income>0?"+":"")+n.income+"/日</small>":"")+qe("help",le("help"),"操作帮助")+(e.stage!=="Finished"?qe("leave",le("exit"),this.player?"结束整桌对局":"退出观战"):"");return r+this.difficulty()+(typeof FirepowerAudio<"u"?qe("fp-audio",FirepowerAudio.isMuted()?"静音":"音效","切换音效"):"")+'<div class="fp-squad'+(e.stage==="Battle"?" fp-scoreboard":"")+'">'+e.seats.map(o=>Uo(o,e.me,e.stage==="Battle")).join("")+'</div><div class="fp-life" '+ri("共用城墙 · 耐久归零则防守失败")+">"+le("wall")+'<div><span data-live="wall">'+t+((l=this.frame)!=null&&l.shield?" + "+this.frame.shield:"")+"</span> / 100"+Lo(t,100)+"</div></div>"+a}rack(){const e=this.seat,t=this.view.personal,n=wo(e.deck)+" / "+e.capacity,s=(t==null?void 0:t.tray.map(a=>Wr(a,"tray")).join(""))??"";let r="";return t&&this.view.stage==="Prep"&&(r=qe("chest",si(Os("chest",+this.bag))+wo(t.bag)+" / 10<kbd>B</kbd>","装备箱 · 拖到箱子上存放，按 B 打开","fp-chest "+(this.bag?"on":""))+'<div class="fp-tray">'+s+'</div><div class="fp-flex"></div>'+(this.pick?qe("cancel",dn(this.pick.item)+le("close"),"取消选择","fp-cancel"):"")+(this.player&&e.deck.length?qe("test",le("aim"),"木桩试射 · 30 秒，可调数量和护甲"):"")+qe("intel",this.bossName()?le("crown")+this.bossName():le("bug")+Gs(this.view.wave),"查看今晚敌情",this.intel?"on":"")+(e.stop>5?qe("ready",le("sword")+(e.ready?"取消就绪":"就绪"),e.ready?"撤回就绪继续整理":"全员就绪后开始战斗",e.ready?"on":"gold"):"")),'<div class="fp-skills"><div>'+Xr(e.skills)+(t!=null&&t.order&&(this.view.stage==="Prep"||this.view.stage==="Battle")?"<small data-order>"+qr(t.order)+"</small>":"")+(e.last_stand?"<small>最后一搏</small>":"")+(e.skills.some(a=>a.code==="K01")&&e.deck.filter(Et).length!==1?'<small class="fp-offline">孤注一掷未生效 · 需恰好一把武器</small>':"")+"</div>"+(this.battle?'<span class="fp-totals" data-live="stats"></span>':"")+'<span class="fp-space">'+le("gun")+n+"</span></div>"+Io("deck",e.deck,e.capacity,e)+(r?'<div class="fp-actions">'+r+"</div>":"")}bossName(){const e=this.view.wave.findIndex((t,n)=>n>=5&&t>0);return e<0?"":Hn(e,this.view.alternate)[0]}intelList(){const e=this.view;return'<div class="fp-enemies">'+e.wave.map((t,n)=>{var s,r;return t?'<button class="fp-enemy" data-enemy="'+n+'" aria-label="'+Hn(n,e.alternate)[0]+'">'+(n===e.elite?le("crown"):"")+((s=e.armor)!=null&&s[n]?'<small class="fp-armor">护甲 '+e.armor[n]+"%</small>":"")+si(Mo(n,e.alternate))+"<div>×"+t+(((r=e.wave_hp)==null?void 0:r[n])==null?"":"<span>"+le("heart")+e.wave_hp[n]+"</span>")+"</div></button>":""}).join("")+"</div>"}station(){var d,h;const e=this.shop,t=this.seat;if(this.bag)return'<div class="fp-storage"><div class="fp-sell" data-sell>'+le("sell")+"<span data-sale>拖到此处出售</span>"+qe("chest",le("close"),"收起装备箱")+"</div>"+Io("bag",e.bag,10)+"</div>";if(this.intel||t.stop>5||!this.view.personal){const u=[3,6,9].includes(this.view.day)?"精英来袭":this.view.wave.slice(5).some(Boolean)?"首领来袭 · "+this.bossName():"今晚敌情",p=this.intel?qe("intel",le("close"),"返回"):"";return'<div class="fp-counter"><div class="fp-heading">'+le("sword")+u+p+"</div>"+this.intelList()+'<div class="fp-foot">'+(this.bossName()?'<small class="fp-plan">'+Pe(Hn(this.view.wave.findIndex((m,x)=>x>=5&&m>0),this.view.alternate)[3])+"</small>":"")+(t.ready?'<span class="fp-waiting">'+le("check")+" 等待队友</span>":"")+"</div></div>"}const n=this.view.forecast,s=n&&n[0]>this.view.day?'<span class="fp-forecast" '+ri(Hn(n[1],n[2])[3])+">"+le("crown")+" 第 "+n[0]+" 夜 · "+Hn(n[1],n[2])[0]+"</span>":"";if((d=t.choices)!=null&&d.length){const u=t.stop===1&&this.view.day>1&&!t.skills.some(m=>m.code==="K15")&&!t.deck.some(m=>["B38","B75"].includes(m.code)),p=t.choices.map((m,x)=>'<button class="fp-route fp-draft" data-act="draft" data-index="'+x+'">'+dn(m)+"<b>"+Pe(St(m))+"</b><small>"+Dn(Ni(m))+"</small>"+(u&&m.code==="K18"?'<small class="fp-choice-note">当前缺少冻结来源</small>':"")+"</button>").join("");return'<div class="fp-counter"><div class="fp-heading">选择技能 · 第 '+(t.skills.length+1)+" / 3 次"+s+'</div><div class="fp-routes">'+p+"</div></div>"}if((h=e.event_options)!=null&&h.length){const u=[...t.deck,...e.bag].filter(m=>{var x;return(x=e.event_targets)==null?void 0:x.includes(m.id)}),p=u.length?u.map(m=>qe("resolve",dn(m)+Pe(St(m)),this.eventPreview(e.location,m),"",' data-index="0" data-item="'+m.id+'" style="border-color:'+fn[m.rank]+'"')).join(""):e.event_options.map((m,x)=>{var y;const g=e.location==="军械拍卖会",f=g?3:e.location==="装备展示会"?2:((y=[...t.deck,...e.bag].find(A=>A.id===e.event_source))==null?void 0:y.rank)??0,v={code:m,rank:f},S=g?Mn(Math.ceil([0,16,22,28][_t(v)]*7/10)):"";return qe("resolve",ln[m]?dn(v)+Pe(St(v))+S:Pe(m),ln[m]?Oo(v):m,"",' data-index="'+x+'"')}).join("");return'<div class="fp-counter"><div class="fp-heading">'+Pe(e.location)+" · "+Pe(e.location==="零件拆解"&&e.event_source?"选择接收建筑":ai[e.location])+'</div><div class="fp-services">'+p+'</div><div class="fp-foot">'+qe("next","放弃并离开","下一站")+"</div></div>"}if(!e.location){const u=e.routes.map((p,m)=>{const x=!p.name.endsWith("店")&&!ns[p.name],g=p.quality??0,f=p.name==="附魔"&&p.preview.length?St(p.preview[0])+"附魔":Yr(p.name,g);return'<button type="button" class="fp-route'+(x?" fp-event":"")+'" data-act="visit" data-index="'+m+'" '+ri(f)+(x?' style="border-color:'+fn[g]+'"':"")+'><div class="fp-poster">'+(x?'<b class="fp-event-grade" style="color:'+fn[g]+'">'+Pn[g]+"</b>":"")+Au(p.name,p.preview)+"</div><span>"+Pe(f)+le("next")+"</span>"+(ai[p.name]||ns[p.name]?"<small>"+Pe(ko(p.name))+"</small>":"")+"</button>"}).join("");return'<div class="fp-counter"><div class="fp-heading">'+le("shop")+" 第 "+t.stop+" 站"+s+'</div><div class="fp-routes">'+u+"</div></div>"}const r=e.location==="补给"?"补给金已到账":e.bought&&ai[e.location]?e.location+" · 已完成":ai[e.location],a=e.location==="武器"||e.location.endsWith("店")||!!ns[e.location],o=(a?Array.from({length:4},(u,p)=>e.offers.find((m,x)=>(m.shelf??x)===p)):e.offers).map(u=>{if(!u)return'<div class="fp-sold">'+le("check")+" 已售出</div>";const p=t.gold<u.price?" poor":"";return Fi(u.code)||u.code[0]==="E"?'<button type="button" class="fp-talent'+p+'" data-zone="shop" data-id="'+u.id+'" aria-label="'+Pe(St(u))+'" style="--rim:'+fn[u.rank]+'">'+dn(u)+"<span>"+Pe(St(u))+"</span>"+Mn(u.price)+"</button>":'<div class="fp-product'+p+'" style="--size:'+_t(u)+'">'+Wr(u,"shop")+(u.code.startsWith("B")&&u.targets.length?'<b class="fp-merge">升至'+Pn[u.rank+1]+"</b>":"")+"</div>"}).join(""),c=r?'<div class="fp-receipt">'+le("check")+(e.reward.length>1?e.reward.map(u=>ks(u,"fp-skill")+Pe(St(u))).join(" "):e.reward.length?e.reward.map(u=>dn(u)+"<div>"+yn(u)+"</div>").join("")+(e.location==="拆箱"?"+1 金":""):Pe(r))+"</div>":"";return'<div class="fp-counter"><div class="fp-heading">'+le(r?"bag":"shop")+(r?"已领取":Pe(Yr(e.location)))+'</div><div class="fp-offers'+(a?" fp-shelves":"")+'">'+(c||o||'<div class="fp-empty">'+le("check")+" 已售完</div>")+'</div><div class="fp-foot">'+(e.reroll?qe("roll",le("refresh")+Mn(2),"换一批 · 每店一次"):"")+'<div class="fp-flex"></div>'+qe("next",(t.stop===5?"迎战":"下一站")+le("next"),r?"结束这一站":"离开后不再保留本次选择","gold")+"</div></div>"}reviewRows(e){var d,h;const t=(u,p)=>'<div class="fp-breakdown"><table><thead><tr>'+u.map(m=>"<th>"+m+"</th>").join("")+"</tr></thead><tbody>"+p.map(m=>"<tr>"+m.map(x=>"<td>"+x+"</td>").join("")+"</tr>").join("")+"</tbody></table></div>";if(this.tab==="links"){const u=[...e.links??[]].sort((p,m)=>m.count-p.count);return t(["提供状态","触发联动","效果","次数"],u.map(p=>[Pe(this.view.seats[p.source].name),Pe(this.view.seats[p.partner].name),Pe(p.effect),String(p.count)]))}if(this.tab==="wall")return(d=e.breaches)!=null&&d.length?t(["时间","攻击来源","剩余生命","护盾抵挡","墙损"],e.breaches.map(u=>[u.time.toFixed(1)+"s",u.core?"熔岩核心":Hn(u.kind,this.view.alternate)[0],String(u.hp),String(u.blocked),"<em>−"+u.lost+"</em>"])):'<div class="fp-clean">'+le("wall")+" 本夜无敌人击中城墙</div>";const n=this.view.seats[this.reportSeat],s=e.turrets.find(u=>u.seat===n.seat_idx);if(!((h=s==null?void 0:s.cards)!=null&&h.length))return'<div class="fp-clean">本夜没有建筑记录</div>';const r=s.cards.map((u,p)=>({c:u,item:n.deck[p]})).filter(u=>u.item).sort((u,p)=>p.c.damage-u.c.damage),a=u=>Math.round(1e3*u/Math.max(1,s.damage))/10+"%",l=r.map(({c:u,item:p})=>['<b style="color:'+fn[p.rank]+'">'+Pe(St(p))+"</b>",String(u.damage),a(u.damage),String(u.uses),String(u.crits),String(u.support)]),o=s.damage-Gs(r.map(({c:u})=>u.damage));o>0&&l.push(["技能伤害",String(o),a(o),"—","—","—"]);const c="<span "+ri("统计充能、加速、导电等辅助触发次数。常驻增伤计入受益建筑的伤害。")+">辅助次数</span>";return t(["建筑","有效伤害","个人占比","发动","暴击",c],l)}report(){var m,x,g,f;const e=this.view,t=e.report,n=e.stage==="Finished",s=this.player,r=n?e.won?"十二夜 · 胜利":"城墙失守":"第 "+e.day+" 夜 · 守住了",a=Math.max(1,...(t==null?void 0:t.turrets.map(v=>v.damage))??[]),l=e.seats.map(v=>{const S=t==null?void 0:t.turrets.find(y=>y.seat===v.seat_idx);return'<div class="fp-result" style="--team:'+Ii[v.seat_idx]+'">'+Do(v)+"<span>"+Pe(v.name)+"</span>"+Lo((S==null?void 0:S.damage)??0,a)+'<b class="fp-avg">'+Math.round(((S==null?void 0:S.damage)??0)/Math.max(.05,(t==null?void 0:t.time)??0))+" DPS</b>"+le("burst")+((S==null?void 0:S.damage)??0)+le("bug")+((S==null?void 0:S.kills)??0)+"<small>冻结 "+((S==null?void 0:S.controls)??0)+" · 联动 "+((S==null?void 0:S.reactions)??0)+"</small>"+(v.ready?le("check"):"")+"</div>"}).join(""),o=[["team","队伍"],["cards","建筑"],["wall","墙损"]];(m=t==null?void 0:t.links)!=null&&m.length&&o.push(["links","联动"]);const c=o.map(([v,S])=>qe("tab",S,S,this.tab===v?"on":"",' data-index="'+v+'"')).join(""),d=qr((x=e.personal)==null?void 0:x.order,t==null?void 0:t.turrets.find(v=>v.seat===e.me),!0,e.wall>0),h=(g=t==null?void 0:t.links)==null?void 0:g.reduce((v,S)=>v.count>S.count?v:S,t.links[0]),u=h&&this.tab==="team"?'<small class="fp-synergy">'+Pe(e.seats[h.source].name)+" → "+Pe(e.seats[h.partner].name)+" · "+Pe(h.effect)+" ×"+h.count+"</small>":"",p=n?qe("exit",le("exit")+" 回酒馆","返回酒馆","gold"):s?qe("continue",s.ready?le("check")+" 等待队友":"下一天 "+le("next"),"查看下一天","gold",s.ready?" disabled":""):"";return'<div class="fp-counter"><div class="fp-heading">'+le(n&&e.won?"crown":"sword")+r+u+'<div class="fp-flex"></div>'+le("time")+((t==null?void 0:t.time.toFixed(1))??0)+"s "+le("wall")+"−"+e.lost+(e.repaired?" +"+e.repaired:"")+'</div><div class="fp-recap">'+(this.tab==="team"||!t?l:this.reviewRows(t))+'</div><div class="fp-foot">'+c+(this.tab==="cards"&&e.seats.length>1?qe("report-player",Pe(e.seats[this.reportSeat].name)+le("next"),"切换玩家"):"")+(d?"<small>"+Pe(d)+"</small>":"")+(((f=e.personal)==null?void 0:f.reward.map(v=>ks(v,"fp-skill")).join(""))||"")+'<div class="fp-flex"></div>'+p+"</div></div>"}render(){this.tipAfter=performance.now()+60,this.hide(),this.top.innerHTML=this.header(),this.panel.style.backgroundImage=this.battle?"":"url("+Os("scene")+")",this.panel.innerHTML=this.battle?"":this.view.stage==="Prep"?this.station():this.report(),this.board.innerHTML=this.rack(),this.battle&&this.frame&&this.updateCounters(this.frame),this.pick&&this.light(this.pick)}piece(e,t){var r;const n=this.view.personal,s=e==="deck"?this.seat.deck.find(a=>a.id===t):(r=e==="shop"?n==null?void 0:n.offers:e==="bag"?n==null?void 0:n.bag:n==null?void 0:n.tray)==null?void 0:r.find(a=>a.id===t);return s?{zone:e,item:s}:void 0}from(e){return this.piece(e.dataset.zone,Number(e.dataset.id))}valid(e,t){const n=e.item;return n.id===t.id?!1:"targets"in n?n.targets.includes(t.id):n.code[0]==="J"?Su(n.code,t):n.code===t.code&&n.rank===t.rank&&n.rank<ln[n.code].max&&!n.enchant&&!n.loot.length&&!n.burn&&!n.bank&&!n.damage}glowOff(){this.shell.querySelectorAll(".fp-lit,.fp-chosen").forEach(e=>e.classList.remove("fp-lit","fp-chosen"))}light(e){this.glowOff(),this.shell.querySelectorAll(".fp-card,.fp-talent").forEach(t=>{const n=this.from(t);n&&(n.item.id===e.item.id?t.classList.add("fp-chosen"):"slot"in n.item&&this.valid(e,n.item)&&t.classList.add("fp-lit"))})}eventPreview(e,t){if(e==="废品回收站")return this.saleText(t,2);const n=["熟练铁匠","军工流水线","遗迹锻炉"].includes(e),s=n?{...t,rank:t.rank+1}:t;return(n?"升至"+Pn[s.rank]+" · ":"")+Oo(s)+this.previewText(0,t.id)}previewText(e,t){var a,l;const n=(l=(a=this.shop)==null?void 0:a.previews)==null?void 0:l.find(o=>o.source===e&&o.target===t);if(!n)return"";const s=ts(n.before),r=ts(n.after);return s!==r?" "+(s||"无基础数值")+" → "+(r||"无基础数值"):""}comparison(e,t){const n=e.code.startsWith("B"),s=yn(n?{code:t.code,rank:t.rank+1}:e),r=e.code.startsWith("E")&&t.enchant?"替换 "+Pe(ln[t.enchant].name)+" · ":"";return"<strong>"+Pe(St(t))+" · "+r+(n?"升品":"强化")+"</strong>"+s+'<div class="fp-good">'+Dn(this.previewText(e.id,t.id))+"</div>"}send(e){var t;typeof e=="object"&&e?(("Buy"in e||"TradeIn"in e)&&es("buy"),"Visit"in e&&es("shop"),("Apply"in e||"Event"in e)&&es("upgrade")):e==="Reroll"&&es("shop"),this.hide(),this.pick=void 0,this.glowOff(),(t=this.board.querySelector(".fp-cancel"))==null||t.remove(),this.cb.sendAction(e)}buy(e,t=!1,n,s){if("price"in e.item){if(e.item.price>this.seat.gold)return this.note("还差 "+(e.item.price-this.seat.gold)+" 金");this.send({Buy:{id:e.item.id,bag:t,slot:n,target:s}})}}enhance(e,t){const n=()=>e.zone==="shop"?this.buy(e,!1,void 0,t.id):this.send({Apply:{id:e.item.id,target:t.id}});e.item.code.startsWith("E")&&t.enchant?this.confirm("替换附魔",yn({code:t.enchant,rank:0})+"<hr>"+yn(e.item),n):e.item.code.startsWith("B")?this.confirm("合并升品",yn({...t,rank:t.rank+1})+("price"in e.item?Mn(e.item.price):""),n):n()}tradePreview(e,t){if(!("price"in e)||!e.code.startsWith("B")||e.targets.length||t<0||t+_t(e)>this.seat.capacity)return;const n=this.seat.deck.filter(u=>u.slot<t+_t(e)&&u.slot+_t(u)>t),s=e.price-Gs(n.map(u=>u.sale)),r=this.seat.deck.filter(u=>!n.includes(u)),a=this.seat.deck.filter(Et).length,l=r.filter(Et).length+Number(Et(e)),o=this.seat.skills.some(u=>u.code==="K01")&&a===1!=(l===1)?'<div class="fp-warn">孤注一掷'+(l===1?"生效 · 弹数和直击翻倍":"失效 · 取消弹数和直击翻倍")+"</div>":"",c=n.map(u=>"<div>出售 "+Pe(this.saleText(u))+"</div>").join(""),d=s>=0?"净花费 "+s+" 金":"净收入 "+-s+" 金";return{html:"<strong>试摆 · "+Pe(St(e))+" · "+_t(e)+" 格</strong>"+c+'<div class="fp-good">'+d+" · 余额 "+(this.seat.gold-s)+"</div>"+o,net:s,sell:n.map(u=>u.id)}}place(e,t,n,s){if("targets"in e.item&&e.item.code[0]==="B"&&e.item.targets.length)return this.buy(e);if(s&&this.valid(e,s))return this.enhance(e,s);const{item:r}=e,a=r.id,l=r.code[0];if(l==="E"||l==="J"&&(!t||s&&s.code[0]==="B"))return this.note("请放到亮起的装备上");const o=t?this.shop.bag:this.seat.deck,c=_t(r),d=t?10:this.seat.capacity;if(n===void 0&&(n=Array.from({length:d},(h,u)=>u).find(h=>h+c<=d&&o.every(u=>u.id===a||h+c<=u.slot||h>=u.slot+_t(u)))),n===void 0||n+c>d||n<0)return this.note("需要 "+c+" 个相连的空格");if(e.zone==="shop"){const h=t?void 0:this.tradePreview(r,n);return h!=null&&h.sell.length?h.net>this.seat.gold?this.note("还差 "+(h.net-this.seat.gold)+" 金"):this.confirm("换阵购买",h.html,()=>this.send({TradeIn:{id:a,slot:n,sell:h.sell}})):o.some(u=>n<u.slot+_t(u)&&n+c>u.slot)?this.note("请放入空格，或拖到同级装备升品"):this.buy(e,t,n)}this.send({Move:{id:a,bag:t,slot:n}})}saleText(e,t=1){const n=e.enchant?" · "+ln[e.enchant].name+"附魔":"";return Pn[e.rank]+" · "+St(e)+n+" · +"+e.sale*t+" 金"}sell(e){const t=e.item;"sale"in t&&this.send({Sell:{id:t.id}})}note(e){clearTimeout(this.timer),this.toasts.textContent=e,this.toasts.hidden=!1,this.timer=window.setTimeout(()=>this.toasts.hidden=!0,1700)}close(){this.pending=void 0,this.modal.hidden=!0,this.modal.replaceChildren(),this.hide()}confirm(e,t,n){var s;this.hide(),this.pending=n,this.modal.innerHTML='<div role="dialog" aria-modal="true" class="fp-box"><div class="fp-heading">'+e+qe("close",le("close"),"关闭")+'</div><div class="fp-body">'+t+"</div>"+(n?'<div class="fp-foot">'+qe("close","取消","取消")+qe("confirm","确认","确认","gold")+"</div>":"")+"</div>",this.modal.hidden=!1,(s=this.modal.querySelector("button"))==null||s.focus()}inspect(e){const t=this.view.seats.find(n=>n.seat_idx===e);t&&this.confirm("出战阵容",'<div class="fp-roster">'+Bo(t,this.frame)+'</div><div class="fp-badges">'+t.deck.map(n=>ks(n,"fp-skill")).join("")+"</div>")}help(){this.confirm("火力过载",[["shop","首站选武器，之后每天五站，选商店或事件。全员就绪后迎战，守住十二夜获胜。"],["gun","拖到炮架空位上阵，同排拖动自动让位。把商品拖到已占用的格子可试摆，确认后卖掉覆盖的建筑并购买。"],["boltUp","购买同款自动升品，背包也算。钻石满级后退出商店。"],["bag","按 B 开箱，拖入收纳。拖到上方出售。战利品拖至亮起的装备上使用。"],["bag","存钱罐和工具箱放在箱里也会结算。箱满时在托盘领取战利品。"],["shop","物品店第 7 天起至少一件黄金或更高，第 10 天起至少一件钻石。"],["aim","点击敌人集火，按住拖动接管炮台，准星按钮锁定手动模式。"],["fire","灼烧每 0.5 秒、毒素每秒结算。每个来源独立暴击、计入直击，每跳扣除 10% 层数，向上取整。"],["poison","护甲按百分比减免子弹与灼烧伤害，毒素无视护甲。潮湿使敌人减速 20%，受到的直击伤害增加 10%。"],["bolt","黄圈闪电表示导电。全队直击含火毒跳伤，等伤弹射 1 次，单体不回弹。首领每受 3 次冻结触发 1 秒冰裂，间隔 4 秒。"],["burst","DPS 取最近 3 秒的实际伤害，旁边是本夜总伤害。战报显示本夜平均 DPS。"],["heart","共用 100 点耐久。开局、第 5 和第 10 夜后各选一项技能。"]].map(([e,t])=>'<div class="fp-row">'+le(e)+t+"</div>").join(""))}hide(){this.tip.hidden=!0,this.pinned=!1,this.tipAnchor=void 0,!this.drag&&!this.pick&&this.glowOff()}map(e,t){const n=this.shell.getBoundingClientRect();return document.body.dataset.stageRotated==="1"?{x:(t-n.top)/n.height*this.shell.clientWidth,y:(n.right-e)/n.width*this.shell.clientHeight}:{x:(e-n.left)/n.width*this.shell.clientWidth,y:(t-n.top)/n.height*this.shell.clientHeight}}bounds(e){const t=e.getBoundingClientRect(),n=this.map(t.left,t.top),s=this.map(t.right,t.bottom);return{x:Math.min(n.x,s.x),y:Math.min(n.y,s.y),w:Math.abs(s.x-n.x),h:Math.abs(s.y-n.y)}}explain(e,t){var l;const n=e.item,s=ln[n.code];let r=yn(n),a="";if(["B14","B100","B101","B102","B103","B104"].includes(n.code)&&(r+='<small class="fp-good">导电 · 全队直击含火毒跳伤，额外弹射 1 次。单体不回弹，弹射不连锁。</small>'),s.target&&(r+="<small>"+Pe(s.target)+"</small>"),"slot"in n){(l=n.links)!=null&&l.length&&(r+='<small class="fp-good">'+Pe(n.links.join(" · "))+"</small>");const o=this.livePanels[this.seat.deck.findIndex(c=>c.id===n.id)]??n.ultimate;if(o&&ts(o)){const c=this.battle&&n.code==="B71"?"下轮 ":"";r+='<small class="fp-good" data-panel-id="'+n.id+'">'+Dn(c+ts(o))+"</small>"}if(n.extra_round&&(r+="<small>战术演习 · 今夜首轮连发</small>"),n.drill_shot&&(r+="<small>应急改装 · 今夜多射 1 发</small>"),n.precision&&(r+="<small>已精密装填</small>"),n.compact&&(r+="<small>已微型化</small>"),n.machined&&(r+="<small>精密车床 · 读条 −20%</small>"),n.extra_shots&&(r+="<small>额外弹丸 +"+n.extra_shots+"</small>"),n.enchant&&(r+="<hr>"+Bi(n.enchant)+Pe(St({code:n.enchant}))+" "+Dn(ln[n.enchant].desc[0])),(n.damage||n.burn||n.bank)&&(r+="<hr>"+(n.damage?le("shot")+" +"+n.damage:"")+(n.burn?le("fire")+" +"+n.burn:"")+(n.bank?Mn(n.bank):"")),n.loot.length&&(r+="<hr>"+n.loot.map(c=>"<small>"+Pe(St(c))+" · "+Dn(Ni(c))+"</small>").join("")),n.code[0]==="B"&&e.zone==="deck"){const c=Vr(n,this.seat.deck),d=Co(n,this.seat.deck);if(n.code==="B69"&&n.ultimate){const{damage:h,shots:u,fire:p,cooldown:m}=n.ultimate;r+='<small class="fp-good">'+Dn(`开战时每轮 ${u} 发，每发 ${h} 伤、${p} 层灼烧，冷却 ${m}s。`)+"</small>"}if(n.code==="B73"&&!d[0]&&(r+='<small class="fp-warn">两侧各紧挨一件能发动的装备，互相提供双发。</small>'),n.code==="B37"&&!d[0]&&(r+='<small class="fp-warn">两侧都要紧挨读条装备。左边越快，越容易攒满。</small>'),n.code==="B39"){const h=3-Ro(this.seat.deck);h>0?r+='<small class="fp-warn">还缺 '+h+" 种不同的读条装备。</small>":Qi(c[1])||(r+='<small class="fp-warn">右边紧挨读条武器可让它额外开火。</small>')}d.some(Boolean)&&(r+='<small class="fp-good">'+d.map((h,u)=>h?le(u?"next":"left")+Pe(St(c[u])):"").join(" ")+"</small>")}this.editable&&(e.zone!=="deck"&&n.code[0]!=="J"&&(a+=qe("equip","上阵","上阵","gold")),e.zone!=="bag"&&(a+=qe("stash",le("bag"),"存放")),a+=qe("sell",le("sell")+Mn(n.sale),"出售"))}else{if(n.code.startsWith("B")&&n.targets.length){const o=[...this.seat.deck,...this.shop.bag].find(c=>c.id===n.targets[0]);o&&(r+="<hr>"+this.comparison(n,o))}if(n.enchant&&(r+="<hr>"+yn({code:n.enchant,rank:0})),Fi(n.code))a=qe("learn",le("plus")+" 学习 "+Mn(n.price),"学习","gold");else{const o=n.code[0]==="B"&&n.targets.length>0;o?a=qe("equip","升至"+Pn[n.rank+1]+Mn(n.price),"原地合成","gold"):n.code[0]==="B"&&(a+=qe("equip",le("gun")+" 上阵","购买并上阵","gold")),!o&&n.code[0]!=="E"&&(a+=qe("stash",le("bag")+" 存放","购买并存放")),n.targets.length&&(r+='<small class="fp-good">'+(n.code[0]==="B"?"购买后原地升品，保留附魔与战利品":"点选或拖到亮起的装备上")+"</small>"),n.code[0]==="E"&&!n.targets.length&&(r+="<small>没有合适的装备</small>")}n.price>this.seat.gold&&(r+='<small class="fp-warn">还差 '+(n.price-this.seat.gold)+" 金</small>")}return r+(a&&t&&this.editable?'<div class="fp-foot">'+a+"</div>":"")}show(e,t=!1){var c,d,h,u;if(!this.view||(c=this.drag)!=null&&c.clone)return;const n=e.dataset;if(this.pinned&&!t){const p=n.zone&&this.pick?(d=this.from(e))==null?void 0:d.item:void 0;if(!this.pick||!p||!("slot"in p)||!this.valid(this.pick,p))return}let s="";if(n.zone){const p=this.from(e);if(!p)return;this.editable&&!this.pick&&this.light(p),s=this.pick&&"slot"in p.item&&this.valid(this.pick,p.item)?this.comparison(this.pick.item,p.item):this.explain(p,t)}else if(n.ref)s=yn({code:n.ref,rank:Number(n.q)});else if(n.seat){const p=this.view.seats.find(m=>m.seat_idx===Number(n.seat));p&&(s=Bo(p,this.frame))}else if(n.enemy){const p=Number(n.enemy),[m,x,g,f,v]=Hn(p,this.view.alternate),S=25*this.view.seats.length;s="<strong>"+m+"<small>"+le("haste")+x+" "+le("wall")+" −"+g+"</small></strong>护甲 "+(((h=this.view.armor)==null?void 0:h[p])??0)+"% · 子弹和灼烧按比例减伤，毒素无视护甲。<hr>"+Dn(f.replace("{heal}",String(S)))+"<hr>"+Pe(v)}else if(n.act==="visit"){const p=this.shop.routes[Number(n.index)];s=p.preview.length?p.preview.map(yn).join("<hr>"):"<strong>"+Pe(Yr(p.name,p.quality))+"</strong>"+ko(p.name)}else n.hint&&n.hint!==((u=e.textContent)==null?void 0:u.trim())&&(s=Pe(n.hint));if(!s)return;this.tip.className="fp-tip"+(t?" pinned":"")+(n.seat?" wide":""),this.tip.innerHTML=s,this.tip.hidden=!1,this.pinned=t;const r=this.bounds(e),a=this.tip.offsetWidth,l=this.tip.offsetHeight,o=r.x+r.w+a+14<=this.shell.clientWidth?r.x+r.w+10:r.x-a-10;this.tip.style.left=Math.max(6,Math.min(this.shell.clientWidth-a-6,o))+"px",this.tip.style.top=Math.max(6,Math.min(this.shell.clientHeight-l-6,r.y+r.h/2-l/2))+"px"}clearPick(){var e;this.pick=void 0,this.hide(),this.glowOff(),(e=this.board.querySelector(".fp-cancel"))==null||e.remove()}clearDrop(){this.shell.querySelectorAll(".fp-drop").forEach(e=>e.classList.remove("fp-drop"))}target(e,t){var a;const n=document.elementFromPoint(e.clientX,e.clientY),s=n==null?void 0:n.closest("[data-rack]");if(s){const l=s.dataset.rack==="bag",o=this.bounds(s),c=this.map(e.clientX,e.clientY).x,d=n==null?void 0:n.closest("[data-zone]"),h=d?(a=this.from(d))==null?void 0:a.item:void 0,u=h&&"slot"in h&&h.id!==t.item.id?h:void 0,p=u&&_t(u)===_t(t.item)?u.slot:Math.min((l?10:this.seat.capacity)-_t(t.item),Math.max(0,Math.round((c-o.x)/o.w*10-t.ratio*_t(t.item))));return{targets:u&&this.valid(t,u)&&d?[d]:Array.from(s.querySelectorAll("[data-spot]")).slice(p,p+_t(t.item)),trial:!l&&t.zone==="shop"?this.tradePreview(t.item,p):void 0,drop:()=>this.place(t,l,p,u)}}const r=n==null?void 0:n.closest('[data-act="chest"]');if(r&&t.zone!=="bag")return{targets:[r],drop:()=>this.place(t,!0)};if(t.zone!=="shop"&&n&&(this.panel.contains(n)&&!this.bag||n.closest("[data-sell]")))return{targets:[this.panel],drop:()=>this.sell(t)}}flush(){this.deferred&&this.syncView(this.deferred)}}let ze=null,jr=null,Yt=null,Kr=null;function Cu(i,e){return ze&&jr===i&&i.querySelector("canvas.hd2d-canvas")||(zo(),jr=i,ze=new Qd(i,e)),ze}function zo(){ze&&(ze.dispose(),ze=null),jr=null}function Pu(i,e){return Yt&&Kr===i&&i.querySelector("canvas.fp-canvas")||(Go(),Kr=i,Yt=new Ru(i,e)),Yt}function Go(){Yt&&(Yt.dispose(),Yt=null),Kr=null}function Du(i){Yt==null||Yt.syncView(i)}function Lu(i){Yt==null||Yt.onBattleFrame(i)}function Iu(i,e){ze==null||ze.syncSnapshot(i,e)}function Uu(i){ze==null||ze.syncActors(i)}function Fu(i,e,t){ze==null||ze.onChatBubble(i,e,t)}function Nu(i){ze==null||ze.onStickerBurst(i)}function Bu(i){ze==null||ze.onVfxBurst(i)}function Ou(i){ze==null||ze.onActionBurst(i)}function ku(i,e){ze==null||ze.setJoystick(i,e)}function zu(){ze==null||ze.triggerDash()}function Gu(){ze==null||ze.triggerHop()}function Hu(){ze==null||ze.triggerInteract()}function Vu(i){ze==null||ze.triggerTableAction(i)}return ht.mount=Cu,ht.mountFirepower=Pu,ht.onActionBurst=Ou,ht.onChatBubble=Fu,ht.onFirepowerFrame=Lu,ht.onStickerBurst=Nu,ht.onVfxBurst=Bu,ht.setJoystick=ku,ht.syncActors=Uu,ht.syncFirepowerView=Du,ht.syncSnapshot=Iu,ht.triggerDash=zu,ht.triggerHop=Gu,ht.triggerInteract=Hu,ht.triggerTableAction=Vu,ht.unmount=zo,ht.unmountFirepower=Go,Object.defineProperty(ht,Symbol.toStringTag,{value:"Module"}),ht})({});
