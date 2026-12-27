var QueueHD2D=(function(lt){"use strict";var Xu=Object.defineProperty;var qu=(lt,Dn,Bi)=>Dn in lt?Xu(lt,Dn,{enumerable:!0,configurable:!0,writable:!0,value:Bi}):lt[Dn]=Bi;var K=(lt,Dn,Bi)=>qu(lt,typeof Dn!="symbol"?Dn+"":Dn,Bi);/**
 * @license
 * Copyright 2010-2025 Three.js Authors
 * SPDX-License-Identifier: MIT
 */const Ut="srgb",li="srgb-linear",ns="linear",st="srgb",jr="300 es";class ci{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});const n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){const n=this._listeners;return n===void 0?!1:n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){const n=this._listeners;if(n===void 0)return;const s=n[e];if(s!==void 0){const r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){const t=this._listeners;if(t===void 0)return;const n=t[e.type];if(n!==void 0){e.target=this;const s=n.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,e);e.target=null}}}const Et=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],ks=Math.PI/180,Gs=180/Math.PI;function Oi(){const i=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(Et[i&255]+Et[i>>8&255]+Et[i>>16&255]+Et[i>>24&255]+"-"+Et[e&255]+Et[e>>8&255]+"-"+Et[e>>16&15|64]+Et[e>>24&255]+"-"+Et[t&63|128]+Et[t>>8&255]+"-"+Et[t>>16&255]+Et[t>>24&255]+Et[n&255]+Et[n>>8&255]+Et[n>>16&255]+Et[n>>24&255]).toLowerCase()}function Ve(i,e,t){return Math.max(e,Math.min(t,i))}function Xo(i,e){return(i%e+e)%e}function Hs(i,e,t){return(1-t)*i+t*e}function zi(i,e){switch(e.constructor){case Float32Array:return i;case Uint32Array:return i/4294967295;case Uint16Array:return i/65535;case Uint8Array:return i/255;case Int32Array:return Math.max(i/2147483647,-1);case Int16Array:return Math.max(i/32767,-1);case Int8Array:return Math.max(i/127,-1);default:throw new Error("Invalid component type.")}}function Ft(i,e){switch(e.constructor){case Float32Array:return i;case Uint32Array:return Math.round(i*4294967295);case Uint16Array:return Math.round(i*65535);case Uint8Array:return Math.round(i*255);case Int32Array:return Math.round(i*2147483647);case Int16Array:return Math.round(i*32767);case Int8Array:return Math.round(i*127);default:throw new Error("Invalid component type.")}}class We{constructor(e=0,t=0){We.prototype.isVector2=!0,this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){const t=this.x,n=this.y,s=e.elements;return this.x=s[0]*t+s[3]*n+s[6],this.y=s[1]*t+s[4]*n+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=Ve(this.x,e.x,t.x),this.y=Ve(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=Ve(this.x,e,t),this.y=Ve(this.y,e,t),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Ve(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const n=this.dot(e)/t;return Math.acos(Ve(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){const n=Math.cos(t),s=Math.sin(t),r=this.x-e.x,a=this.y-e.y;return this.x=r*n-a*s+e.x,this.y=r*s+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class Fe{constructor(e,t,n,s,r,a,o,l,c){Fe.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,a,o,l,c)}set(e,t,n,s,r,a,o,l,c){const f=this.elements;return f[0]=e,f[1]=s,f[2]=o,f[3]=t,f[4]=r,f[5]=l,f[6]=n,f[7]=a,f[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){const t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){const t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const n=e.elements,s=t.elements,r=this.elements,a=n[0],o=n[3],l=n[6],c=n[1],f=n[4],h=n[7],d=n[2],p=n[5],_=n[8],g=s[0],m=s[3],u=s[6],b=s[1],A=s[4],M=s[7],R=s[2],S=s[5],E=s[8];return r[0]=a*g+o*b+l*R,r[3]=a*m+o*A+l*S,r[6]=a*u+o*M+l*E,r[1]=c*g+f*b+h*R,r[4]=c*m+f*A+h*S,r[7]=c*u+f*M+h*E,r[2]=d*g+p*b+_*R,r[5]=d*m+p*A+_*S,r[8]=d*u+p*M+_*E,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){const e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],f=e[8];return t*a*f-t*o*c-n*r*f+n*o*l+s*r*c-s*a*l}invert(){const e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],f=e[8],h=f*a-o*c,d=o*l-f*r,p=c*r-a*l,_=t*h+n*d+s*p;if(_===0)return this.set(0,0,0,0,0,0,0,0,0);const g=1/_;return e[0]=h*g,e[1]=(s*c-f*n)*g,e[2]=(o*n-s*a)*g,e[3]=d*g,e[4]=(f*t-s*l)*g,e[5]=(s*r-o*t)*g,e[6]=p*g,e[7]=(n*l-c*t)*g,e[8]=(a*t-n*r)*g,this}transpose(){let e;const t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){const t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,s,r,a,o){const l=Math.cos(r),c=Math.sin(r);return this.set(n*l,n*c,-n*(l*a+c*o)+a+e,-s*c,s*l,-s*(-c*a+l*o)+o+t,0,0,1),this}scale(e,t){return this.premultiply(Vs.makeScale(e,t)),this}rotate(e){return this.premultiply(Vs.makeRotation(-e)),this}translate(e,t){return this.premultiply(Vs.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){const t=this.elements,n=e.elements;for(let s=0;s<9;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){const n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}}const Vs=new Fe;function $r(i){for(let e=i.length-1;e>=0;--e)if(i[e]>=65535)return!0;return!1}function is(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function qo(){const i=is("canvas");return i.style.display="block",i}const Jr={};function Vn(i){i in Jr||(Jr[i]=!0,console.warn(i))}function Yo(i,e,t){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(e,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:n()}}setTimeout(r,t)})}function Ko(i){const e=i.elements;e[2]=.5*e[2]+.5*e[3],e[6]=.5*e[6]+.5*e[7],e[10]=.5*e[10]+.5*e[11],e[14]=.5*e[14]+.5*e[15]}function jo(i){const e=i.elements;e[11]===-1?(e[10]=-e[10]-1,e[14]=-e[14]):(e[10]=-e[10],e[14]=-e[14]+1)}const Zr=new Fe().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Qr=new Fe().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function $o(){const i={enabled:!0,workingColorSpace:li,spaces:{},convert:function(s,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===st&&(s.r=_n(s.r),s.g=_n(s.g),s.b=_n(s.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===st&&(s.r=hi(s.r),s.g=hi(s.g),s.b=hi(s.b))),s},fromWorkingColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},toWorkingColorSpace:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===""?ns:this.spaces[s].transfer},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,a){return s.copy(this.spaces[r].toXYZ).multiply(this.spaces[a].fromXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[li]:{primaries:e,whitePoint:n,transfer:ns,toXYZ:Zr,fromXYZ:Qr,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:Ut},outputColorSpaceConfig:{drawingBufferColorSpace:Ut}},[Ut]:{primaries:e,whitePoint:n,transfer:st,toXYZ:Zr,fromXYZ:Qr,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:Ut}}}),i}const Ze=$o();function _n(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function hi(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}let fi;class Jo{static getDataURL(e){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let t;if(e instanceof HTMLCanvasElement)t=e;else{fi===void 0&&(fi=is("canvas")),fi.width=e.width,fi.height=e.height;const n=fi.getContext("2d");e instanceof ImageData?n.putImageData(e,0,0):n.drawImage(e,0,0,e.width,e.height),t=fi}return t.toDataURL("image/png")}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){const t=is("canvas");t.width=e.width,t.height=e.height;const n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);const s=n.getImageData(0,0,e.width,e.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=_n(r[a]/255)*255;return n.putImageData(s,0,0),t}else if(e.data){const t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(_n(t[n]/255)*255):t[n]=_n(t[n]);return{data:t,width:e.width,height:e.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}}let Zo=0;class Ws{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:Zo++}),this.uuid=Oi(),this.data=e,this.dataReady=!0,this.version=0}set needsUpdate(e){e===!0&&this.version++}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];const n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push(Xs(s[a].image)):r.push(Xs(s[a]))}else r=Xs(s);n.url=r}return t||(e.images[this.uuid]=n),n}}function Xs(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?Jo.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}let Qo=0;class Tt extends ci{constructor(e=Tt.DEFAULT_IMAGE,t=Tt.DEFAULT_MAPPING,n=1001,s=1001,r=1006,a=1008,o=1023,l=1009,c=Tt.DEFAULT_ANISOTROPY,f=""){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Qo++}),this.uuid=Oi(),this.name="",this.source=new Ws(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new We(0,0),this.repeat=new We(1,1),this.center=new We(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Fe,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=f,this.userData={},this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.pmremVersion=0}get image(){return this.source.data}set image(e=null){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];const n={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==300)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case 1e3:e.x=e.x-Math.floor(e.x);break;case 1001:e.x=e.x<0?0:1;break;case 1002:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case 1e3:e.y=e.y-Math.floor(e.y);break;case 1001:e.y=e.y<0?0:1;break;case 1002:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}}Tt.DEFAULT_IMAGE=null,Tt.DEFAULT_MAPPING=300,Tt.DEFAULT_ANISOTROPY=1;class rt{constructor(e=0,t=0,n=0,s=1){rt.prototype.isVector4=!0,this.x=e,this.y=t,this.z=n,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,s){return this.x=e,this.y=t,this.z=n,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){const t=this.x,n=this.y,s=this.z,r=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*s+a[12]*r,this.y=a[1]*t+a[5]*n+a[9]*s+a[13]*r,this.z=a[2]*t+a[6]*n+a[10]*s+a[14]*r,this.w=a[3]*t+a[7]*n+a[11]*s+a[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);const t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,s,r;const l=e.elements,c=l[0],f=l[4],h=l[8],d=l[1],p=l[5],_=l[9],g=l[2],m=l[6],u=l[10];if(Math.abs(f-d)<.01&&Math.abs(h-g)<.01&&Math.abs(_-m)<.01){if(Math.abs(f+d)<.1&&Math.abs(h+g)<.1&&Math.abs(_+m)<.1&&Math.abs(c+p+u-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;const A=(c+1)/2,M=(p+1)/2,R=(u+1)/2,S=(f+d)/4,E=(h+g)/4,P=(_+m)/4;return A>M&&A>R?A<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(A),s=S/n,r=E/n):M>R?M<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(M),n=S/s,r=P/s):R<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(R),n=E/r,s=P/r),this.set(n,s,r,t),this}let b=Math.sqrt((m-_)*(m-_)+(h-g)*(h-g)+(d-f)*(d-f));return Math.abs(b)<.001&&(b=1),this.x=(m-_)/b,this.y=(h-g)/b,this.z=(d-f)/b,this.w=Math.acos((c+p+u-1)/2),this}setFromMatrixPosition(e){const t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=Ve(this.x,e.x,t.x),this.y=Ve(this.y,e.y,t.y),this.z=Ve(this.z,e.z,t.z),this.w=Ve(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=Ve(this.x,e,t),this.y=Ve(this.y,e,t),this.z=Ve(this.z,e,t),this.w=Ve(this.w,e,t),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Ve(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class el extends ci{constructor(e=1,t=1,n={}){super(),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=1,this.scissor=new rt(0,0,e,t),this.scissorTest=!1,this.viewport=new rt(0,0,e,t);const s={width:e,height:t,depth:1};n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:1006,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1},n);const r=new Tt(s,n.mapping,n.wrapS,n.wrapT,n.magFilter,n.minFilter,n.format,n.type,n.anisotropy,n.colorSpace);r.flipY=!1,r.generateMipmaps=n.generateMipmaps,r.internalFormat=n.internalFormat,this.textures=[];const a=n.count;for(let o=0;o<a;o++)this.textures[o]=r.clone(),this.textures[o].isRenderTargetTexture=!0,this.textures[o].renderTarget=this;this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),e!==null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=e,this.textures[s].image.height=t,this.textures[s].image.depth=n;this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;const s=Object.assign({},e.textures[t].image);this.textures[t].source=new Ws(s)}return this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,e.depthTexture!==null&&(this.depthTexture=e.depthTexture.clone()),this.samples=e.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}}class Ln extends el{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}}class ea extends Tt{constructor(e=null,t=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=1003,this.minFilter=1003,this.wrapR=1001,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}}class tl extends Tt{constructor(e=null,t=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=1003,this.minFilter=1003,this.wrapR=1001,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class ki{constructor(e=0,t=0,n=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=s}static slerpFlat(e,t,n,s,r,a,o){let l=n[s+0],c=n[s+1],f=n[s+2],h=n[s+3];const d=r[a+0],p=r[a+1],_=r[a+2],g=r[a+3];if(o===0){e[t+0]=l,e[t+1]=c,e[t+2]=f,e[t+3]=h;return}if(o===1){e[t+0]=d,e[t+1]=p,e[t+2]=_,e[t+3]=g;return}if(h!==g||l!==d||c!==p||f!==_){let m=1-o;const u=l*d+c*p+f*_+h*g,b=u>=0?1:-1,A=1-u*u;if(A>Number.EPSILON){const R=Math.sqrt(A),S=Math.atan2(R,u*b);m=Math.sin(m*S)/R,o=Math.sin(o*S)/R}const M=o*b;if(l=l*m+d*M,c=c*m+p*M,f=f*m+_*M,h=h*m+g*M,m===1-o){const R=1/Math.sqrt(l*l+c*c+f*f+h*h);l*=R,c*=R,f*=R,h*=R}}e[t]=l,e[t+1]=c,e[t+2]=f,e[t+3]=h}static multiplyQuaternionsFlat(e,t,n,s,r,a){const o=n[s],l=n[s+1],c=n[s+2],f=n[s+3],h=r[a],d=r[a+1],p=r[a+2],_=r[a+3];return e[t]=o*_+f*h+l*p-c*d,e[t+1]=l*_+f*d+c*h-o*p,e[t+2]=c*_+f*p+o*d-l*h,e[t+3]=f*_-o*h-l*d-c*p,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,s){return this._x=e,this._y=t,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){const n=e._x,s=e._y,r=e._z,a=e._order,o=Math.cos,l=Math.sin,c=o(n/2),f=o(s/2),h=o(r/2),d=l(n/2),p=l(s/2),_=l(r/2);switch(a){case"XYZ":this._x=d*f*h+c*p*_,this._y=c*p*h-d*f*_,this._z=c*f*_+d*p*h,this._w=c*f*h-d*p*_;break;case"YXZ":this._x=d*f*h+c*p*_,this._y=c*p*h-d*f*_,this._z=c*f*_-d*p*h,this._w=c*f*h+d*p*_;break;case"ZXY":this._x=d*f*h-c*p*_,this._y=c*p*h+d*f*_,this._z=c*f*_+d*p*h,this._w=c*f*h-d*p*_;break;case"ZYX":this._x=d*f*h-c*p*_,this._y=c*p*h+d*f*_,this._z=c*f*_-d*p*h,this._w=c*f*h+d*p*_;break;case"YZX":this._x=d*f*h+c*p*_,this._y=c*p*h+d*f*_,this._z=c*f*_-d*p*h,this._w=c*f*h-d*p*_;break;case"XZY":this._x=d*f*h-c*p*_,this._y=c*p*h-d*f*_,this._z=c*f*_+d*p*h,this._w=c*f*h+d*p*_;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){const n=t/2,s=Math.sin(n);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){const t=e.elements,n=t[0],s=t[4],r=t[8],a=t[1],o=t[5],l=t[9],c=t[2],f=t[6],h=t[10],d=n+o+h;if(d>0){const p=.5/Math.sqrt(d+1);this._w=.25/p,this._x=(f-l)*p,this._y=(r-c)*p,this._z=(a-s)*p}else if(n>o&&n>h){const p=2*Math.sqrt(1+n-o-h);this._w=(f-l)/p,this._x=.25*p,this._y=(s+a)/p,this._z=(r+c)/p}else if(o>h){const p=2*Math.sqrt(1+o-n-h);this._w=(r-c)/p,this._x=(s+a)/p,this._y=.25*p,this._z=(l+f)/p}else{const p=2*Math.sqrt(1+h-n-o);this._w=(a-s)/p,this._x=(r+c)/p,this._y=(l+f)/p,this._z=.25*p}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<Number.EPSILON?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(Ve(this.dot(e),-1,1)))}rotateTowards(e,t){const n=this.angleTo(e);if(n===0)return this;const s=Math.min(1,t/n);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){const n=e._x,s=e._y,r=e._z,a=e._w,o=t._x,l=t._y,c=t._z,f=t._w;return this._x=n*f+a*o+s*c-r*l,this._y=s*f+a*l+r*o-n*c,this._z=r*f+a*c+n*l-s*o,this._w=a*f-n*o-s*l-r*c,this._onChangeCallback(),this}slerp(e,t){if(t===0)return this;if(t===1)return this.copy(e);const n=this._x,s=this._y,r=this._z,a=this._w;let o=a*e._w+n*e._x+s*e._y+r*e._z;if(o<0?(this._w=-e._w,this._x=-e._x,this._y=-e._y,this._z=-e._z,o=-o):this.copy(e),o>=1)return this._w=a,this._x=n,this._y=s,this._z=r,this;const l=1-o*o;if(l<=Number.EPSILON){const p=1-t;return this._w=p*a+t*this._w,this._x=p*n+t*this._x,this._y=p*s+t*this._y,this._z=p*r+t*this._z,this.normalize(),this}const c=Math.sqrt(l),f=Math.atan2(c,o),h=Math.sin((1-t)*f)/c,d=Math.sin(t*f)/c;return this._w=a*h+this._w*d,this._x=n*h+this._x*d,this._y=s*h+this._y*d,this._z=r*h+this._z*d,this._onChangeCallback(),this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){const e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(e),s*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class z{constructor(e=0,t=0,n=0){z.prototype.isVector3=!0,this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(ta.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(ta.setFromAxisAngle(e,t))}applyMatrix3(e){const t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6]*s,this.y=r[1]*t+r[4]*n+r[7]*s,this.z=r[2]*t+r[5]*n+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){const t=this.x,n=this.y,s=this.z,r=e.elements,a=1/(r[3]*t+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*n+r[8]*s+r[12])*a,this.y=(r[1]*t+r[5]*n+r[9]*s+r[13])*a,this.z=(r[2]*t+r[6]*n+r[10]*s+r[14])*a,this}applyQuaternion(e){const t=this.x,n=this.y,s=this.z,r=e.x,a=e.y,o=e.z,l=e.w,c=2*(a*s-o*n),f=2*(o*t-r*s),h=2*(r*n-a*t);return this.x=t+l*c+a*h-o*f,this.y=n+l*f+o*c-r*h,this.z=s+l*h+r*f-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){const t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*n+r[8]*s,this.y=r[1]*t+r[5]*n+r[9]*s,this.z=r[2]*t+r[6]*n+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=Ve(this.x,e.x,t.x),this.y=Ve(this.y,e.y,t.y),this.z=Ve(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=Ve(this.x,e,t),this.y=Ve(this.y,e,t),this.z=Ve(this.z,e,t),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Ve(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){const n=e.x,s=e.y,r=e.z,a=t.x,o=t.y,l=t.z;return this.x=s*l-r*o,this.y=r*a-n*l,this.z=n*o-s*a,this}projectOnVector(e){const t=e.lengthSq();if(t===0)return this.set(0,0,0);const n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return qs.copy(this).projectOnVector(e),this.sub(qs)}reflect(e){return this.sub(qs.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const n=this.dot(e)/t;return Math.acos(Ve(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,n=this.y-e.y,s=this.z-e.z;return t*t+n*n+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){const s=Math.sin(t)*e;return this.x=s*Math.sin(n),this.y=Math.cos(t)*e,this.z=s*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){const t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){const t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}const qs=new z,ta=new ki;class Wn{constructor(e=new z(1/0,1/0,1/0),t=new z(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(Jt.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(Jt.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){const n=Jt.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);const n=e.geometry;if(n!==void 0){const r=n.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0)for(let a=0,o=r.count;a<o;a++)e.isMesh===!0?e.getVertexPosition(a,Jt):Jt.fromBufferAttribute(r,a),Jt.applyMatrix4(e.matrixWorld),this.expandByPoint(Jt);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),ss.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),ss.copy(n.boundingBox)),ss.applyMatrix4(e.matrixWorld),this.union(ss)}const s=e.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,Jt),Jt.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(Gi),rs.subVectors(this.max,Gi),di.subVectors(e.a,Gi),ui.subVectors(e.b,Gi),pi.subVectors(e.c,Gi),In.subVectors(ui,di),Un.subVectors(pi,ui),Xn.subVectors(di,pi);let t=[0,-In.z,In.y,0,-Un.z,Un.y,0,-Xn.z,Xn.y,In.z,0,-In.x,Un.z,0,-Un.x,Xn.z,0,-Xn.x,-In.y,In.x,0,-Un.y,Un.x,0,-Xn.y,Xn.x,0];return!Ys(t,di,ui,pi,rs)||(t=[1,0,0,0,1,0,0,0,1],!Ys(t,di,ui,pi,rs))?!1:(as.crossVectors(In,Un),t=[as.x,as.y,as.z],Ys(t,di,ui,pi,rs))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,Jt).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(Jt).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(vn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),vn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),vn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),vn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),vn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),vn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),vn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),vn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(vn),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}}const vn=[new z,new z,new z,new z,new z,new z,new z,new z],Jt=new z,ss=new Wn,di=new z,ui=new z,pi=new z,In=new z,Un=new z,Xn=new z,Gi=new z,rs=new z,as=new z,qn=new z;function Ys(i,e,t,n,s){for(let r=0,a=i.length-3;r<=a;r+=3){qn.fromArray(i,r);const o=s.x*Math.abs(qn.x)+s.y*Math.abs(qn.y)+s.z*Math.abs(qn.z),l=e.dot(qn),c=t.dot(qn),f=n.dot(qn);if(Math.max(-Math.max(l,c,f),Math.min(l,c,f))>o)return!1}return!0}const nl=new Wn,Hi=new z,Ks=new z;class mi{constructor(e=new z,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){const n=this.center;t!==void 0?n.copy(t):nl.setFromPoints(e).getCenter(n);let s=0;for(let r=0,a=e.length;r<a;r++)s=Math.max(s,n.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){const t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){const n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;Hi.subVectors(e,this.center);const t=Hi.lengthSq();if(t>this.radius*this.radius){const n=Math.sqrt(t),s=(n-this.radius)*.5;this.center.addScaledVector(Hi,s/n),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(Ks.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(Hi.copy(e.center).add(Ks)),this.expandByPoint(Hi.copy(e.center).sub(Ks))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}}const xn=new z,js=new z,os=new z,Fn=new z,$s=new z,ls=new z,Js=new z;class Zs{constructor(e=new z,t=new z(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,xn)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);const n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){const t=xn.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(xn.copy(this.origin).addScaledVector(this.direction,t),xn.distanceToSquared(e))}distanceSqToSegment(e,t,n,s){js.copy(e).add(t).multiplyScalar(.5),os.copy(t).sub(e).normalize(),Fn.copy(this.origin).sub(js);const r=e.distanceTo(t)*.5,a=-this.direction.dot(os),o=Fn.dot(this.direction),l=-Fn.dot(os),c=Fn.lengthSq(),f=Math.abs(1-a*a);let h,d,p,_;if(f>0)if(h=a*l-o,d=a*o-l,_=r*f,h>=0)if(d>=-_)if(d<=_){const g=1/f;h*=g,d*=g,p=h*(h+a*d+2*o)+d*(a*h+d+2*l)+c}else d=r,h=Math.max(0,-(a*d+o)),p=-h*h+d*(d+2*l)+c;else d=-r,h=Math.max(0,-(a*d+o)),p=-h*h+d*(d+2*l)+c;else d<=-_?(h=Math.max(0,-(-a*r+o)),d=h>0?-r:Math.min(Math.max(-r,-l),r),p=-h*h+d*(d+2*l)+c):d<=_?(h=0,d=Math.min(Math.max(-r,-l),r),p=d*(d+2*l)+c):(h=Math.max(0,-(a*r+o)),d=h>0?r:Math.min(Math.max(-r,-l),r),p=-h*h+d*(d+2*l)+c);else d=a>0?-r:r,h=Math.max(0,-(a*d+o)),p=-h*h+d*(d+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,h),s&&s.copy(js).addScaledVector(os,d),p}intersectSphere(e,t){xn.subVectors(e.center,this.origin);const n=xn.dot(this.direction),s=xn.dot(xn)-n*n,r=e.radius*e.radius;if(s>r)return null;const a=Math.sqrt(r-s),o=n-a,l=n+a;return l<0?null:o<0?this.at(l,t):this.at(o,t)}intersectsSphere(e){return this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){const t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;const n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){const n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){const t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,s,r,a,o,l;const c=1/this.direction.x,f=1/this.direction.y,h=1/this.direction.z,d=this.origin;return c>=0?(n=(e.min.x-d.x)*c,s=(e.max.x-d.x)*c):(n=(e.max.x-d.x)*c,s=(e.min.x-d.x)*c),f>=0?(r=(e.min.y-d.y)*f,a=(e.max.y-d.y)*f):(r=(e.max.y-d.y)*f,a=(e.min.y-d.y)*f),n>a||r>s||((r>n||isNaN(n))&&(n=r),(a<s||isNaN(s))&&(s=a),h>=0?(o=(e.min.z-d.z)*h,l=(e.max.z-d.z)*h):(o=(e.max.z-d.z)*h,l=(e.min.z-d.z)*h),n>l||o>s)||((o>n||n!==n)&&(n=o),(l<s||s!==s)&&(s=l),s<0)?null:this.at(n>=0?n:s,t)}intersectsBox(e){return this.intersectBox(e,xn)!==null}intersectTriangle(e,t,n,s,r){$s.subVectors(t,e),ls.subVectors(n,e),Js.crossVectors($s,ls);let a=this.direction.dot(Js),o;if(a>0){if(s)return null;o=1}else if(a<0)o=-1,a=-a;else return null;Fn.subVectors(this.origin,e);const l=o*this.direction.dot(ls.crossVectors(Fn,ls));if(l<0)return null;const c=o*this.direction.dot($s.cross(Fn));if(c<0||l+c>a)return null;const f=-o*Fn.dot(Js);return f<0?null:this.at(f/a,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class at{constructor(e,t,n,s,r,a,o,l,c,f,h,d,p,_,g,m){at.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,a,o,l,c,f,h,d,p,_,g,m)}set(e,t,n,s,r,a,o,l,c,f,h,d,p,_,g,m){const u=this.elements;return u[0]=e,u[4]=t,u[8]=n,u[12]=s,u[1]=r,u[5]=a,u[9]=o,u[13]=l,u[2]=c,u[6]=f,u[10]=h,u[14]=d,u[3]=p,u[7]=_,u[11]=g,u[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new at().fromArray(this.elements)}copy(e){const t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){const t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){const t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){const t=this.elements,n=e.elements,s=1/gi.setFromMatrixColumn(e,0).length(),r=1/gi.setFromMatrixColumn(e,1).length(),a=1/gi.setFromMatrixColumn(e,2).length();return t[0]=n[0]*s,t[1]=n[1]*s,t[2]=n[2]*s,t[3]=0,t[4]=n[4]*r,t[5]=n[5]*r,t[6]=n[6]*r,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){const t=this.elements,n=e.x,s=e.y,r=e.z,a=Math.cos(n),o=Math.sin(n),l=Math.cos(s),c=Math.sin(s),f=Math.cos(r),h=Math.sin(r);if(e.order==="XYZ"){const d=a*f,p=a*h,_=o*f,g=o*h;t[0]=l*f,t[4]=-l*h,t[8]=c,t[1]=p+_*c,t[5]=d-g*c,t[9]=-o*l,t[2]=g-d*c,t[6]=_+p*c,t[10]=a*l}else if(e.order==="YXZ"){const d=l*f,p=l*h,_=c*f,g=c*h;t[0]=d+g*o,t[4]=_*o-p,t[8]=a*c,t[1]=a*h,t[5]=a*f,t[9]=-o,t[2]=p*o-_,t[6]=g+d*o,t[10]=a*l}else if(e.order==="ZXY"){const d=l*f,p=l*h,_=c*f,g=c*h;t[0]=d-g*o,t[4]=-a*h,t[8]=_+p*o,t[1]=p+_*o,t[5]=a*f,t[9]=g-d*o,t[2]=-a*c,t[6]=o,t[10]=a*l}else if(e.order==="ZYX"){const d=a*f,p=a*h,_=o*f,g=o*h;t[0]=l*f,t[4]=_*c-p,t[8]=d*c+g,t[1]=l*h,t[5]=g*c+d,t[9]=p*c-_,t[2]=-c,t[6]=o*l,t[10]=a*l}else if(e.order==="YZX"){const d=a*l,p=a*c,_=o*l,g=o*c;t[0]=l*f,t[4]=g-d*h,t[8]=_*h+p,t[1]=h,t[5]=a*f,t[9]=-o*f,t[2]=-c*f,t[6]=p*h+_,t[10]=d-g*h}else if(e.order==="XZY"){const d=a*l,p=a*c,_=o*l,g=o*c;t[0]=l*f,t[4]=-h,t[8]=c*f,t[1]=d*h+g,t[5]=a*f,t[9]=p*h-_,t[2]=_*h-p,t[6]=o*f,t[10]=g*h+d}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(il,e,sl)}lookAt(e,t,n){const s=this.elements;return kt.subVectors(e,t),kt.lengthSq()===0&&(kt.z=1),kt.normalize(),Nn.crossVectors(n,kt),Nn.lengthSq()===0&&(Math.abs(n.z)===1?kt.x+=1e-4:kt.z+=1e-4,kt.normalize(),Nn.crossVectors(n,kt)),Nn.normalize(),cs.crossVectors(kt,Nn),s[0]=Nn.x,s[4]=cs.x,s[8]=kt.x,s[1]=Nn.y,s[5]=cs.y,s[9]=kt.y,s[2]=Nn.z,s[6]=cs.z,s[10]=kt.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const n=e.elements,s=t.elements,r=this.elements,a=n[0],o=n[4],l=n[8],c=n[12],f=n[1],h=n[5],d=n[9],p=n[13],_=n[2],g=n[6],m=n[10],u=n[14],b=n[3],A=n[7],M=n[11],R=n[15],S=s[0],E=s[4],P=s[8],x=s[12],v=s[1],D=s[5],F=s[9],O=s[13],q=s[2],N=s[6],H=s[10],se=s[14],W=s[3],G=s[7],ee=s[11],C=s[15];return r[0]=a*S+o*v+l*q+c*W,r[4]=a*E+o*D+l*N+c*G,r[8]=a*P+o*F+l*H+c*ee,r[12]=a*x+o*O+l*se+c*C,r[1]=f*S+h*v+d*q+p*W,r[5]=f*E+h*D+d*N+p*G,r[9]=f*P+h*F+d*H+p*ee,r[13]=f*x+h*O+d*se+p*C,r[2]=_*S+g*v+m*q+u*W,r[6]=_*E+g*D+m*N+u*G,r[10]=_*P+g*F+m*H+u*ee,r[14]=_*x+g*O+m*se+u*C,r[3]=b*S+A*v+M*q+R*W,r[7]=b*E+A*D+M*N+R*G,r[11]=b*P+A*F+M*H+R*ee,r[15]=b*x+A*O+M*se+R*C,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){const e=this.elements,t=e[0],n=e[4],s=e[8],r=e[12],a=e[1],o=e[5],l=e[9],c=e[13],f=e[2],h=e[6],d=e[10],p=e[14],_=e[3],g=e[7],m=e[11],u=e[15];return _*(+r*l*h-s*c*h-r*o*d+n*c*d+s*o*p-n*l*p)+g*(+t*l*p-t*c*d+r*a*d-s*a*p+s*c*f-r*l*f)+m*(+t*c*h-t*o*p-r*a*h+n*a*p+r*o*f-n*c*f)+u*(-s*o*f-t*l*h+t*o*d+s*a*h-n*a*d+n*l*f)}transpose(){const e=this.elements;let t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){const s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=n),this}invert(){const e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],f=e[8],h=e[9],d=e[10],p=e[11],_=e[12],g=e[13],m=e[14],u=e[15],b=h*m*c-g*d*c+g*l*p-o*m*p-h*l*u+o*d*u,A=_*d*c-f*m*c-_*l*p+a*m*p+f*l*u-a*d*u,M=f*g*c-_*h*c+_*o*p-a*g*p-f*o*u+a*h*u,R=_*h*l-f*g*l-_*o*d+a*g*d+f*o*m-a*h*m,S=t*b+n*A+s*M+r*R;if(S===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const E=1/S;return e[0]=b*E,e[1]=(g*d*r-h*m*r-g*s*p+n*m*p+h*s*u-n*d*u)*E,e[2]=(o*m*r-g*l*r+g*s*c-n*m*c-o*s*u+n*l*u)*E,e[3]=(h*l*r-o*d*r-h*s*c+n*d*c+o*s*p-n*l*p)*E,e[4]=A*E,e[5]=(f*m*r-_*d*r+_*s*p-t*m*p-f*s*u+t*d*u)*E,e[6]=(_*l*r-a*m*r-_*s*c+t*m*c+a*s*u-t*l*u)*E,e[7]=(a*d*r-f*l*r+f*s*c-t*d*c-a*s*p+t*l*p)*E,e[8]=M*E,e[9]=(_*h*r-f*g*r-_*n*p+t*g*p+f*n*u-t*h*u)*E,e[10]=(a*g*r-_*o*r+_*n*c-t*g*c-a*n*u+t*o*u)*E,e[11]=(f*o*r-a*h*r-f*n*c+t*h*c+a*n*p-t*o*p)*E,e[12]=R*E,e[13]=(f*g*s-_*h*s+_*n*d-t*g*d-f*n*m+t*h*m)*E,e[14]=(_*o*s-a*g*s-_*n*l+t*g*l+a*n*m-t*o*m)*E,e[15]=(a*h*s-f*o*s+f*n*l-t*h*l-a*n*d+t*o*d)*E,this}scale(e){const t=this.elements,n=e.x,s=e.y,r=e.z;return t[0]*=n,t[4]*=s,t[8]*=r,t[1]*=n,t[5]*=s,t[9]*=r,t[2]*=n,t[6]*=s,t[10]*=r,t[3]*=n,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){const e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,s))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){const t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){const n=Math.cos(t),s=Math.sin(t),r=1-n,a=e.x,o=e.y,l=e.z,c=r*a,f=r*o;return this.set(c*a+n,c*o-s*l,c*l+s*o,0,c*o+s*l,f*o+n,f*l-s*a,0,c*l-s*o,f*l+s*a,r*l*l+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,s,r,a){return this.set(1,n,r,0,e,1,a,0,t,s,1,0,0,0,0,1),this}compose(e,t,n){const s=this.elements,r=t._x,a=t._y,o=t._z,l=t._w,c=r+r,f=a+a,h=o+o,d=r*c,p=r*f,_=r*h,g=a*f,m=a*h,u=o*h,b=l*c,A=l*f,M=l*h,R=n.x,S=n.y,E=n.z;return s[0]=(1-(g+u))*R,s[1]=(p+M)*R,s[2]=(_-A)*R,s[3]=0,s[4]=(p-M)*S,s[5]=(1-(d+u))*S,s[6]=(m+b)*S,s[7]=0,s[8]=(_+A)*E,s[9]=(m-b)*E,s[10]=(1-(d+g))*E,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,n){const s=this.elements;let r=gi.set(s[0],s[1],s[2]).length();const a=gi.set(s[4],s[5],s[6]).length(),o=gi.set(s[8],s[9],s[10]).length();this.determinant()<0&&(r=-r),e.x=s[12],e.y=s[13],e.z=s[14],Zt.copy(this);const c=1/r,f=1/a,h=1/o;return Zt.elements[0]*=c,Zt.elements[1]*=c,Zt.elements[2]*=c,Zt.elements[4]*=f,Zt.elements[5]*=f,Zt.elements[6]*=f,Zt.elements[8]*=h,Zt.elements[9]*=h,Zt.elements[10]*=h,t.setFromRotationMatrix(Zt),n.x=r,n.y=a,n.z=o,this}makePerspective(e,t,n,s,r,a,o=2e3){const l=this.elements,c=2*r/(t-e),f=2*r/(n-s),h=(t+e)/(t-e),d=(n+s)/(n-s);let p,_;if(o===2e3)p=-(a+r)/(a-r),_=-2*a*r/(a-r);else if(o===2001)p=-a/(a-r),_=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return l[0]=c,l[4]=0,l[8]=h,l[12]=0,l[1]=0,l[5]=f,l[9]=d,l[13]=0,l[2]=0,l[6]=0,l[10]=p,l[14]=_,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(e,t,n,s,r,a,o=2e3){const l=this.elements,c=1/(t-e),f=1/(n-s),h=1/(a-r),d=(t+e)*c,p=(n+s)*f;let _,g;if(o===2e3)_=(a+r)*h,g=-2*h;else if(o===2001)_=r*h,g=-1*h;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return l[0]=2*c,l[4]=0,l[8]=0,l[12]=-d,l[1]=0,l[5]=2*f,l[9]=0,l[13]=-p,l[2]=0,l[6]=0,l[10]=g,l[14]=-_,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(e){const t=this.elements,n=e.elements;for(let s=0;s<16;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){const n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}}const gi=new z,Zt=new at,il=new z(0,0,0),sl=new z(1,1,1),Nn=new z,cs=new z,kt=new z,na=new at,ia=new ki;class fn{constructor(e=0,t=0,n=0,s=fn.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,s=this._order){return this._x=e,this._y=t,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){const s=e.elements,r=s[0],a=s[4],o=s[8],l=s[1],c=s[5],f=s[9],h=s[2],d=s[6],p=s[10];switch(t){case"XYZ":this._y=Math.asin(Ve(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-f,p),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(d,c),this._z=0);break;case"YXZ":this._x=Math.asin(-Ve(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(o,p),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-h,r),this._z=0);break;case"ZXY":this._x=Math.asin(Ve(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-h,p),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-Ve(h,-1,1)),Math.abs(h)<.9999999?(this._x=Math.atan2(d,p),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(Ve(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-f,c),this._y=Math.atan2(-h,r)):(this._x=0,this._y=Math.atan2(o,p));break;case"XZY":this._z=Math.asin(-Ve(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-f,p),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return na.makeRotationFromQuaternion(e),this.setFromRotationMatrix(na,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return ia.setFromEuler(this),this.setFromQuaternion(ia,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}fn.DEFAULT_ORDER="XYZ";class Qs{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}}let rl=0;const sa=new z,_i=new ki,Mn=new at,hs=new z,Vi=new z,al=new z,ol=new ki,ra=new z(1,0,0),aa=new z(0,1,0),oa=new z(0,0,1),la={type:"added"},ll={type:"removed"},vi={type:"childadded",child:null},er={type:"childremoved",child:null};class _t extends ci{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:rl++}),this.uuid=Oi(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=_t.DEFAULT_UP.clone();const e=new z,t=new fn,n=new ki,s=new z(1,1,1);function r(){n.setFromEuler(t,!1)}function a(){t.setFromQuaternion(n,void 0,!1)}t._onChange(r),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new at},normalMatrix:{value:new Fe}}),this.matrix=new at,this.matrixWorld=new at,this.matrixAutoUpdate=_t.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=_t.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Qs,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return _i.setFromAxisAngle(e,t),this.quaternion.multiply(_i),this}rotateOnWorldAxis(e,t){return _i.setFromAxisAngle(e,t),this.quaternion.premultiply(_i),this}rotateX(e){return this.rotateOnAxis(ra,e)}rotateY(e){return this.rotateOnAxis(aa,e)}rotateZ(e){return this.rotateOnAxis(oa,e)}translateOnAxis(e,t){return sa.copy(e).applyQuaternion(this.quaternion),this.position.add(sa.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(ra,e)}translateY(e){return this.translateOnAxis(aa,e)}translateZ(e){return this.translateOnAxis(oa,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Mn.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?hs.copy(e):hs.set(e,t,n);const s=this.parent;this.updateWorldMatrix(!0,!1),Vi.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Mn.lookAt(Vi,hs,this.up):Mn.lookAt(hs,Vi,this.up),this.quaternion.setFromRotationMatrix(Mn),s&&(Mn.extractRotation(s.matrixWorld),_i.setFromRotationMatrix(Mn),this.quaternion.premultiply(_i.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(la),vi.child=e,this.dispatchEvent(vi),vi.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}const t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(ll),er.child=e,this.dispatchEvent(er),er.child=null),this}removeFromParent(){const e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Mn.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Mn.multiply(e.parent.matrixWorld)),e.applyMatrix4(Mn),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(la),vi.child=e,this.dispatchEvent(vi),vi.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,s=this.children.length;n<s;n++){const a=this.children[n].getObjectByProperty(e,t);if(a!==void 0)return a}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);const s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Vi,e,al),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Vi,ol,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);const t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);const t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);const t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverseVisible(e)}traverseAncestors(e){const t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);const t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t){const n=this.parent;if(e===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),t===!0){const s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].updateWorldMatrix(!1,!0)}}toJSON(e){const t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});const s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.visibility=this._visibility,s.active=this._active,s.bounds=this._bounds.map(o=>({boxInitialized:o.boxInitialized,boxMin:o.box.min.toArray(),boxMax:o.box.max.toArray(),sphereInitialized:o.sphereInitialized,sphereRadius:o.sphere.radius,sphereCenter:o.sphere.center.toArray()})),s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.geometryCount=this._geometryCount,s.matricesTexture=this._matricesTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere={center:s.boundingSphere.center.toArray(),radius:s.boundingSphere.radius}),this.boundingBox!==null&&(s.boundingBox={min:s.boundingBox.min.toArray(),max:s.boundingBox.max.toArray()}));function r(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(e)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);const o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){const l=o.shapes;if(Array.isArray(l))for(let c=0,f=l.length;c<f;c++){const h=l[c];r(e.shapes,h)}else r(e.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(r(e.materials,this.material[l]));s.material=o}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){const l=this.animations[o];s.animations.push(r(e.animations,l))}}if(t){const o=a(e.geometries),l=a(e.materials),c=a(e.textures),f=a(e.images),h=a(e.shapes),d=a(e.skeletons),p=a(e.animations),_=a(e.nodes);o.length>0&&(n.geometries=o),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),f.length>0&&(n.images=f),h.length>0&&(n.shapes=h),d.length>0&&(n.skeletons=d),p.length>0&&(n.animations=p),_.length>0&&(n.nodes=_)}return n.object=s,n;function a(o){const l=[];for(const c in o){const f=o[c];delete f.metadata,l.push(f)}return l}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){const s=e.children[n];this.add(s.clone())}return this}}_t.DEFAULT_UP=new z(0,1,0),_t.DEFAULT_MATRIX_AUTO_UPDATE=!0,_t.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;const Qt=new z,yn=new z,tr=new z,Sn=new z,xi=new z,Mi=new z,ca=new z,nr=new z,ir=new z,sr=new z,rr=new rt,ar=new rt,or=new rt;class en{constructor(e=new z,t=new z,n=new z){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,s){s.subVectors(n,t),Qt.subVectors(e,t),s.cross(Qt);const r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,t,n,s,r){Qt.subVectors(s,t),yn.subVectors(n,t),tr.subVectors(e,t);const a=Qt.dot(Qt),o=Qt.dot(yn),l=Qt.dot(tr),c=yn.dot(yn),f=yn.dot(tr),h=a*c-o*o;if(h===0)return r.set(0,0,0),null;const d=1/h,p=(c*l-o*f)*d,_=(a*f-o*l)*d;return r.set(1-p-_,_,p)}static containsPoint(e,t,n,s){return this.getBarycoord(e,t,n,s,Sn)===null?!1:Sn.x>=0&&Sn.y>=0&&Sn.x+Sn.y<=1}static getInterpolation(e,t,n,s,r,a,o,l){return this.getBarycoord(e,t,n,s,Sn)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,Sn.x),l.addScaledVector(a,Sn.y),l.addScaledVector(o,Sn.z),l)}static getInterpolatedAttribute(e,t,n,s,r,a){return rr.setScalar(0),ar.setScalar(0),or.setScalar(0),rr.fromBufferAttribute(e,t),ar.fromBufferAttribute(e,n),or.fromBufferAttribute(e,s),a.setScalar(0),a.addScaledVector(rr,r.x),a.addScaledVector(ar,r.y),a.addScaledVector(or,r.z),a}static isFrontFacing(e,t,n,s){return Qt.subVectors(n,t),yn.subVectors(e,t),Qt.cross(yn).dot(s)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,s){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,n,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return Qt.subVectors(this.c,this.b),yn.subVectors(this.a,this.b),Qt.cross(yn).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(.3333333333333333)}getNormal(e){return en.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return en.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,n,s,r){return en.getInterpolation(e,this.a,this.b,this.c,t,n,s,r)}containsPoint(e){return en.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return en.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){const n=this.a,s=this.b,r=this.c;let a,o;xi.subVectors(s,n),Mi.subVectors(r,n),nr.subVectors(e,n);const l=xi.dot(nr),c=Mi.dot(nr);if(l<=0&&c<=0)return t.copy(n);ir.subVectors(e,s);const f=xi.dot(ir),h=Mi.dot(ir);if(f>=0&&h<=f)return t.copy(s);const d=l*h-f*c;if(d<=0&&l>=0&&f<=0)return a=l/(l-f),t.copy(n).addScaledVector(xi,a);sr.subVectors(e,r);const p=xi.dot(sr),_=Mi.dot(sr);if(_>=0&&p<=_)return t.copy(r);const g=p*c-l*_;if(g<=0&&c>=0&&_<=0)return o=c/(c-_),t.copy(n).addScaledVector(Mi,o);const m=f*_-p*h;if(m<=0&&h-f>=0&&p-_>=0)return ca.subVectors(r,s),o=(h-f)/(h-f+(p-_)),t.copy(s).addScaledVector(ca,o);const u=1/(m+g+d);return a=g*u,o=d*u,t.copy(n).addScaledVector(xi,a).addScaledVector(Mi,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}}const ha={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Bn={h:0,s:0,l:0},fs={h:0,s:0,l:0};function lr(i,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<.16666666666666666?i+(e-i)*6*t:t<.5?e:t<.6666666666666666?i+(e-i)*6*(.6666666666666666-t):i}class Be{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){const s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=Ut){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,Ze.toWorkingColorSpace(this,t),this}setRGB(e,t,n,s=Ze.workingColorSpace){return this.r=e,this.g=t,this.b=n,Ze.toWorkingColorSpace(this,s),this}setHSL(e,t,n,s=Ze.workingColorSpace){if(e=Xo(e,1),t=Ve(t,0,1),n=Ve(n,0,1),t===0)this.r=this.g=this.b=n;else{const r=n<=.5?n*(1+t):n+t-n*t,a=2*n-r;this.r=lr(a,r,e+.3333333333333333),this.g=lr(a,r,e),this.b=lr(a,r,e-.3333333333333333)}return Ze.toWorkingColorSpace(this,s),this}setStyle(e,t=Ut){function n(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r;const a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,t);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:console.warn("THREE.Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){const r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(a===6)return this.setHex(parseInt(r,16),t);console.warn("THREE.Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=Ut){const n=ha[e.toLowerCase()];return n!==void 0?this.setHex(n,t):console.warn("THREE.Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=_n(e.r),this.g=_n(e.g),this.b=_n(e.b),this}copyLinearToSRGB(e){return this.r=hi(e.r),this.g=hi(e.g),this.b=hi(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=Ut){return Ze.fromWorkingColorSpace(At.copy(this),e),Math.round(Ve(At.r*255,0,255))*65536+Math.round(Ve(At.g*255,0,255))*256+Math.round(Ve(At.b*255,0,255))}getHexString(e=Ut){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=Ze.workingColorSpace){Ze.fromWorkingColorSpace(At.copy(this),t);const n=At.r,s=At.g,r=At.b,a=Math.max(n,s,r),o=Math.min(n,s,r);let l,c;const f=(o+a)/2;if(o===a)l=0,c=0;else{const h=a-o;switch(c=f<=.5?h/(a+o):h/(2-a-o),a){case n:l=(s-r)/h+(s<r?6:0);break;case s:l=(r-n)/h+2;break;case r:l=(n-s)/h+4;break}l/=6}return e.h=l,e.s=c,e.l=f,e}getRGB(e,t=Ze.workingColorSpace){return Ze.fromWorkingColorSpace(At.copy(this),t),e.r=At.r,e.g=At.g,e.b=At.b,e}getStyle(e=Ut){Ze.fromWorkingColorSpace(At.copy(this),e);const t=At.r,n=At.g,s=At.b;return e!==Ut?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(e,t,n){return this.getHSL(Bn),this.setHSL(Bn.h+e,Bn.s+t,Bn.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(Bn),e.getHSL(fs);const n=Hs(Bn.h,fs.h,t),s=Hs(Bn.s,fs.s,t),r=Hs(Bn.l,fs.l,t);return this.setHSL(n,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){const t=this.r,n=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*n+r[6]*s,this.g=r[1]*t+r[4]*n+r[7]*s,this.b=r[2]*t+r[5]*n+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const At=new Be;Be.NAMES=ha;let cl=0;class yi extends ci{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:cl++}),this.uuid=Oi(),this.name="",this.type="Material",this.blending=1,this.side=0,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=204,this.blendDst=205,this.blendEquation=100,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Be(0,0,0),this.blendAlpha=0,this.depthFunc=3,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=519,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=7680,this.stencilZFail=7680,this.stencilZPass=7680,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(const t in e){const n=e[t];if(n===void 0){console.warn(`THREE.Material: parameter '${t}' has value of undefined.`);continue}const s=this[t];if(s===void 0){console.warn(`THREE.Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[t]=n}}toJSON(e){const t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});const n={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==1&&(n.blending=this.blending),this.side!==0&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==204&&(n.blendSrc=this.blendSrc),this.blendDst!==205&&(n.blendDst=this.blendDst),this.blendEquation!==100&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==3&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==519&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==7680&&(n.stencilFail=this.stencilFail),this.stencilZFail!==7680&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==7680&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){const a=[];for(const o in r){const l=r[o];delete l.metadata,a.push(l)}return a}if(t){const r=s(e.textures),a=s(e.images);r.length>0&&(n.textures=r),a.length>0&&(n.images=a)}return n}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;const t=e.clippingPlanes;let n=null;if(t!==null){const s=t.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}onBuild(){console.warn("Material: onBuild() has been removed.")}}class tn extends yi{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Be(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new fn,this.combine=0,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}}const pt=new z,ds=new We;let hl=0;class nn{constructor(e,t,n=!1){if(Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:hl++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=35044,this.updateRanges=[],this.gpuType=1015,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[n+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)ds.fromBufferAttribute(this,t),ds.applyMatrix3(e),this.setXY(t,ds.x,ds.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)pt.fromBufferAttribute(this,t),pt.applyMatrix3(e),this.setXYZ(t,pt.x,pt.y,pt.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)pt.fromBufferAttribute(this,t),pt.applyMatrix4(e),this.setXYZ(t,pt.x,pt.y,pt.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)pt.fromBufferAttribute(this,t),pt.applyNormalMatrix(e),this.setXYZ(t,pt.x,pt.y,pt.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)pt.fromBufferAttribute(this,t),pt.transformDirection(e),this.setXYZ(t,pt.x,pt.y,pt.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=zi(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=Ft(n,this.array)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=zi(t,this.array)),t}setX(e,t){return this.normalized&&(t=Ft(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=zi(t,this.array)),t}setY(e,t){return this.normalized&&(t=Ft(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=zi(t,this.array)),t}setZ(e,t){return this.normalized&&(t=Ft(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=zi(t,this.array)),t}setW(e,t){return this.normalized&&(t=Ft(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=Ft(t,this.array),n=Ft(n,this.array)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,s){return e*=this.itemSize,this.normalized&&(t=Ft(t,this.array),n=Ft(n,this.array),s=Ft(s,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e*=this.itemSize,this.normalized&&(t=Ft(t,this.array),n=Ft(n,this.array),s=Ft(s,this.array),r=Ft(r,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(e.name=this.name),this.usage!==35044&&(e.usage=this.usage),e}}class fa extends nn{constructor(e,t,n){super(new Uint16Array(e),t,n)}}class da extends nn{constructor(e,t,n){super(new Uint32Array(e),t,n)}}class Nt extends nn{constructor(e,t,n){super(new Float32Array(e),t,n)}}let fl=0;const qt=new at,cr=new _t,Si=new z,Gt=new Wn,Wi=new Wn,yt=new z;class sn extends ci{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:fl++}),this.uuid=Oi(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new($r(e)?da:fa)(e,1):this.index=e,this}setIndirect(e){return this.indirect=e,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){const t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);const n=this.attributes.normal;if(n!==void 0){const r=new Fe().getNormalMatrix(e);n.applyNormalMatrix(r),n.needsUpdate=!0}const s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(e){return qt.makeRotationFromQuaternion(e),this.applyMatrix4(qt),this}rotateX(e){return qt.makeRotationX(e),this.applyMatrix4(qt),this}rotateY(e){return qt.makeRotationY(e),this.applyMatrix4(qt),this}rotateZ(e){return qt.makeRotationZ(e),this.applyMatrix4(qt),this}translate(e,t,n){return qt.makeTranslation(e,t,n),this.applyMatrix4(qt),this}scale(e,t,n){return qt.makeScale(e,t,n),this.applyMatrix4(qt),this}lookAt(e){return cr.lookAt(e),cr.updateMatrix(),this.applyMatrix4(cr.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Si).negate(),this.translate(Si.x,Si.y,Si.z),this}setFromPoints(e){const t=this.getAttribute("position");if(t===void 0){const n=[];for(let s=0,r=e.length;s<r;s++){const a=e[s];n.push(a.x,a.y,a.z||0)}this.setAttribute("position",new Nt(n,3))}else{const n=Math.min(e.length,t.count);for(let s=0;s<n;s++){const r=e[s];t.setXYZ(s,r.x,r.y,r.z||0)}e.length>t.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Wn);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new z(-1/0,-1/0,-1/0),new z(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,s=t.length;n<s;n++){const r=t[n];Gt.setFromBufferAttribute(r),this.morphTargetsRelative?(yt.addVectors(this.boundingBox.min,Gt.min),this.boundingBox.expandByPoint(yt),yt.addVectors(this.boundingBox.max,Gt.max),this.boundingBox.expandByPoint(yt)):(this.boundingBox.expandByPoint(Gt.min),this.boundingBox.expandByPoint(Gt.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new mi);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new z,1/0);return}if(e){const n=this.boundingSphere.center;if(Gt.setFromBufferAttribute(e),t)for(let r=0,a=t.length;r<a;r++){const o=t[r];Wi.setFromBufferAttribute(o),this.morphTargetsRelative?(yt.addVectors(Gt.min,Wi.min),Gt.expandByPoint(yt),yt.addVectors(Gt.max,Wi.max),Gt.expandByPoint(yt)):(Gt.expandByPoint(Wi.min),Gt.expandByPoint(Wi.max))}Gt.getCenter(n);let s=0;for(let r=0,a=e.count;r<a;r++)yt.fromBufferAttribute(e,r),s=Math.max(s,n.distanceToSquared(yt));if(t)for(let r=0,a=t.length;r<a;r++){const o=t[r],l=this.morphTargetsRelative;for(let c=0,f=o.count;c<f;c++)yt.fromBufferAttribute(o,c),l&&(Si.fromBufferAttribute(e,c),yt.add(Si)),s=Math.max(s,n.distanceToSquared(yt))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const n=t.position,s=t.normal,r=t.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new nn(new Float32Array(4*n.count),4));const a=this.getAttribute("tangent"),o=[],l=[];for(let P=0;P<n.count;P++)o[P]=new z,l[P]=new z;const c=new z,f=new z,h=new z,d=new We,p=new We,_=new We,g=new z,m=new z;function u(P,x,v){c.fromBufferAttribute(n,P),f.fromBufferAttribute(n,x),h.fromBufferAttribute(n,v),d.fromBufferAttribute(r,P),p.fromBufferAttribute(r,x),_.fromBufferAttribute(r,v),f.sub(c),h.sub(c),p.sub(d),_.sub(d);const D=1/(p.x*_.y-_.x*p.y);isFinite(D)&&(g.copy(f).multiplyScalar(_.y).addScaledVector(h,-p.y).multiplyScalar(D),m.copy(h).multiplyScalar(p.x).addScaledVector(f,-_.x).multiplyScalar(D),o[P].add(g),o[x].add(g),o[v].add(g),l[P].add(m),l[x].add(m),l[v].add(m))}let b=this.groups;b.length===0&&(b=[{start:0,count:e.count}]);for(let P=0,x=b.length;P<x;++P){const v=b[P],D=v.start,F=v.count;for(let O=D,q=D+F;O<q;O+=3)u(e.getX(O+0),e.getX(O+1),e.getX(O+2))}const A=new z,M=new z,R=new z,S=new z;function E(P){R.fromBufferAttribute(s,P),S.copy(R);const x=o[P];A.copy(x),A.sub(R.multiplyScalar(R.dot(x))).normalize(),M.crossVectors(S,x);const D=M.dot(l[P])<0?-1:1;a.setXYZW(P,A.x,A.y,A.z,D)}for(let P=0,x=b.length;P<x;++P){const v=b[P],D=v.start,F=v.count;for(let O=D,q=D+F;O<q;O+=3)E(e.getX(O+0)),E(e.getX(O+1)),E(e.getX(O+2))}}computeVertexNormals(){const e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new nn(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let d=0,p=n.count;d<p;d++)n.setXYZ(d,0,0,0);const s=new z,r=new z,a=new z,o=new z,l=new z,c=new z,f=new z,h=new z;if(e)for(let d=0,p=e.count;d<p;d+=3){const _=e.getX(d+0),g=e.getX(d+1),m=e.getX(d+2);s.fromBufferAttribute(t,_),r.fromBufferAttribute(t,g),a.fromBufferAttribute(t,m),f.subVectors(a,r),h.subVectors(s,r),f.cross(h),o.fromBufferAttribute(n,_),l.fromBufferAttribute(n,g),c.fromBufferAttribute(n,m),o.add(f),l.add(f),c.add(f),n.setXYZ(_,o.x,o.y,o.z),n.setXYZ(g,l.x,l.y,l.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let d=0,p=t.count;d<p;d+=3)s.fromBufferAttribute(t,d+0),r.fromBufferAttribute(t,d+1),a.fromBufferAttribute(t,d+2),f.subVectors(a,r),h.subVectors(s,r),f.cross(h),n.setXYZ(d+0,f.x,f.y,f.z),n.setXYZ(d+1,f.x,f.y,f.z),n.setXYZ(d+2,f.x,f.y,f.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){const e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)yt.fromBufferAttribute(e,t),yt.normalize(),e.setXYZ(t,yt.x,yt.y,yt.z)}toNonIndexed(){function e(o,l){const c=o.array,f=o.itemSize,h=o.normalized,d=new c.constructor(l.length*f);let p=0,_=0;for(let g=0,m=l.length;g<m;g++){o.isInterleavedBufferAttribute?p=l[g]*o.data.stride+o.offset:p=l[g]*f;for(let u=0;u<f;u++)d[_++]=c[p++]}return new nn(d,f,h)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const t=new sn,n=this.index.array,s=this.attributes;for(const o in s){const l=s[o],c=e(l,n);t.setAttribute(o,c)}const r=this.morphAttributes;for(const o in r){const l=[],c=r[o];for(let f=0,h=c.length;f<h;f++){const d=c[f],p=e(d,n);l.push(p)}t.morphAttributes[o]=l}t.morphTargetsRelative=this.morphTargetsRelative;const a=this.groups;for(let o=0,l=a.length;o<l;o++){const c=a[o];t.addGroup(c.start,c.count,c.materialIndex)}return t}toJSON(){const e={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.type,this.name!==""&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0){const l=this.parameters;for(const c in l)l[c]!==void 0&&(e[c]=l[c]);return e}e.data={attributes:{}};const t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});const n=this.attributes;for(const l in n){const c=n[l];e.data.attributes[l]=c.toJSON(e.data)}const s={};let r=!1;for(const l in this.morphAttributes){const c=this.morphAttributes[l],f=[];for(let h=0,d=c.length;h<d;h++){const p=c[h];f.push(p.toJSON(e.data))}f.length>0&&(s[l]=f,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);const a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));const o=this.boundingSphere;return o!==null&&(e.data.boundingSphere={center:o.center.toArray(),radius:o.radius}),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const t={};this.name=e.name;const n=e.index;n!==null&&this.setIndex(n.clone(t));const s=e.attributes;for(const c in s){const f=s[c];this.setAttribute(c,f.clone(t))}const r=e.morphAttributes;for(const c in r){const f=[],h=r[c];for(let d=0,p=h.length;d<p;d++)f.push(h[d].clone(t));this.morphAttributes[c]=f}this.morphTargetsRelative=e.morphTargetsRelative;const a=e.groups;for(let c=0,f=a.length;c<f;c++){const h=a[c];this.addGroup(h.start,h.count,h.materialIndex)}const o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());const l=e.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}}const ua=new at,Yn=new Zs,us=new mi,pa=new z,ps=new z,ms=new z,gs=new z,hr=new z,_s=new z,ma=new z,vs=new z;class He extends _t{constructor(e=new sn,t=new tn){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){const t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){const s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){const o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(e,t){const n=this.geometry,s=n.attributes.position,r=n.morphAttributes.position,a=n.morphTargetsRelative;t.fromBufferAttribute(s,e);const o=this.morphTargetInfluences;if(r&&o){_s.set(0,0,0);for(let l=0,c=r.length;l<c;l++){const f=o[l],h=r[l];f!==0&&(hr.fromBufferAttribute(h,e),a?_s.addScaledVector(hr,f):_s.addScaledVector(hr.sub(t),f))}t.add(_s)}return t}raycast(e,t){const n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),us.copy(n.boundingSphere),us.applyMatrix4(r),Yn.copy(e.ray).recast(e.near),!(us.containsPoint(Yn.origin)===!1&&(Yn.intersectSphere(us,pa)===null||Yn.origin.distanceToSquared(pa)>(e.far-e.near)**2))&&(ua.copy(r).invert(),Yn.copy(e.ray).applyMatrix4(ua),!(n.boundingBox!==null&&Yn.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,Yn)))}_computeIntersections(e,t,n){let s;const r=this.geometry,a=this.material,o=r.index,l=r.attributes.position,c=r.attributes.uv,f=r.attributes.uv1,h=r.attributes.normal,d=r.groups,p=r.drawRange;if(o!==null)if(Array.isArray(a))for(let _=0,g=d.length;_<g;_++){const m=d[_],u=a[m.materialIndex],b=Math.max(m.start,p.start),A=Math.min(o.count,Math.min(m.start+m.count,p.start+p.count));for(let M=b,R=A;M<R;M+=3){const S=o.getX(M),E=o.getX(M+1),P=o.getX(M+2);s=xs(this,u,e,n,c,f,h,S,E,P),s&&(s.faceIndex=Math.floor(M/3),s.face.materialIndex=m.materialIndex,t.push(s))}}else{const _=Math.max(0,p.start),g=Math.min(o.count,p.start+p.count);for(let m=_,u=g;m<u;m+=3){const b=o.getX(m),A=o.getX(m+1),M=o.getX(m+2);s=xs(this,a,e,n,c,f,h,b,A,M),s&&(s.faceIndex=Math.floor(m/3),t.push(s))}}else if(l!==void 0)if(Array.isArray(a))for(let _=0,g=d.length;_<g;_++){const m=d[_],u=a[m.materialIndex],b=Math.max(m.start,p.start),A=Math.min(l.count,Math.min(m.start+m.count,p.start+p.count));for(let M=b,R=A;M<R;M+=3){const S=M,E=M+1,P=M+2;s=xs(this,u,e,n,c,f,h,S,E,P),s&&(s.faceIndex=Math.floor(M/3),s.face.materialIndex=m.materialIndex,t.push(s))}}else{const _=Math.max(0,p.start),g=Math.min(l.count,p.start+p.count);for(let m=_,u=g;m<u;m+=3){const b=m,A=m+1,M=m+2;s=xs(this,a,e,n,c,f,h,b,A,M),s&&(s.faceIndex=Math.floor(m/3),t.push(s))}}}}function dl(i,e,t,n,s,r,a,o){let l;if(e.side===1?l=n.intersectTriangle(a,r,s,!0,o):l=n.intersectTriangle(s,r,a,e.side===0,o),l===null)return null;vs.copy(o),vs.applyMatrix4(i.matrixWorld);const c=t.ray.origin.distanceTo(vs);return c<t.near||c>t.far?null:{distance:c,point:vs.clone(),object:i}}function xs(i,e,t,n,s,r,a,o,l,c){i.getVertexPosition(o,ps),i.getVertexPosition(l,ms),i.getVertexPosition(c,gs);const f=dl(i,e,t,n,ps,ms,gs,ma);if(f){const h=new z;en.getBarycoord(ma,ps,ms,gs,h),s&&(f.uv=en.getInterpolatedAttribute(s,o,l,c,h,new We)),r&&(f.uv1=en.getInterpolatedAttribute(r,o,l,c,h,new We)),a&&(f.normal=en.getInterpolatedAttribute(a,o,l,c,h,new z),f.normal.dot(n.direction)>0&&f.normal.multiplyScalar(-1));const d={a:o,b:l,c,normal:new z,materialIndex:0};en.getNormal(ps,ms,gs,d.normal),f.face=d,f.barycoord=h}return f}class St extends sn{constructor(e=1,t=1,n=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:s,heightSegments:r,depthSegments:a};const o=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);const l=[],c=[],f=[],h=[];let d=0,p=0;_("z","y","x",-1,-1,n,t,e,a,r,0),_("z","y","x",1,-1,n,t,-e,a,r,1),_("x","z","y",1,1,e,n,t,s,a,2),_("x","z","y",1,-1,e,n,-t,s,a,3),_("x","y","z",1,-1,e,t,n,s,r,4),_("x","y","z",-1,-1,e,t,-n,s,r,5),this.setIndex(l),this.setAttribute("position",new Nt(c,3)),this.setAttribute("normal",new Nt(f,3)),this.setAttribute("uv",new Nt(h,2));function _(g,m,u,b,A,M,R,S,E,P,x){const v=M/E,D=R/P,F=M/2,O=R/2,q=S/2,N=E+1,H=P+1;let se=0,W=0;const G=new z;for(let ee=0;ee<H;ee++){const C=ee*D-O;for(let Q=0;Q<N;Q++){const _e=Q*v-F;G[g]=_e*b,G[m]=C*A,G[u]=q,c.push(G.x,G.y,G.z),G[g]=0,G[m]=0,G[u]=S>0?1:-1,f.push(G.x,G.y,G.z),h.push(Q/E),h.push(1-ee/P),se+=1}}for(let ee=0;ee<P;ee++)for(let C=0;C<E;C++){const Q=d+C+N*ee,_e=d+C+N*(ee+1),j=d+(C+1)+N*(ee+1),J=d+(C+1)+N*ee;l.push(Q,_e,J),l.push(_e,j,J),W+=6}o.addGroup(p,W,x),p+=W,d+=se}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new St(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}}function bi(i){const e={};for(const t in i){e[t]={};for(const n in i[t]){const s=i[t][n];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=s.clone():Array.isArray(s)?e[t][n]=s.slice():e[t][n]=s}}return e}function Pt(i){const e={};for(let t=0;t<i.length;t++){const n=bi(i[t]);for(const s in n)e[s]=n[s]}return e}function ul(i){const e=[];for(let t=0;t<i.length;t++)e.push(i[t].clone());return e}function ga(i){const e=i.getRenderTarget();return e===null?i.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:Ze.workingColorSpace}const pl={clone:bi,merge:Pt};var ml=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,gl=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class bn extends yi{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=ml,this.fragmentShader=gl,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=bi(e.uniforms),this.uniformsGroups=ul(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this}toJSON(e){const t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(const s in this.uniforms){const a=this.uniforms[s].value;a&&a.isTexture?t.uniforms[s]={type:"t",value:a.toJSON(e).uuid}:a&&a.isColor?t.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?t.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?t.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?t.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?t.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?t.uniforms[s]={type:"m4",value:a.toArray()}:t.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;const n={};for(const s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}}class _a extends _t{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new at,this.projectionMatrix=new at,this.projectionMatrixInverse=new at,this.coordinateSystem=2e3}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(e,t){super.updateWorldMatrix(e,t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}}const On=new z,va=new We,xa=new We;class Ht extends _a{constructor(e=50,t=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){const t=.5*this.getFilmHeight()/e;this.fov=Gs*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){const e=Math.tan(ks*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return Gs*2*Math.atan(Math.tan(ks*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){On.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(On.x,On.y).multiplyScalar(-e/On.z),On.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(On.x,On.y).multiplyScalar(-e/On.z)}getViewSize(e,t){return this.getViewBounds(e,va,xa),t.subVectors(xa,va)}setViewOffset(e,t,n,s,r,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=this.near;let t=e*Math.tan(ks*.5*this.fov)/this.zoom,n=2*t,s=this.aspect*n,r=-.5*s;const a=this.view;if(this.view!==null&&this.view.enabled){const l=a.fullWidth,c=a.fullHeight;r+=a.offsetX*s/l,t-=a.offsetY*n/c,s*=a.width/l,n*=a.height/c}const o=this.filmOffset;o!==0&&(r+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,t,t-n,e,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}}const Ei=-90,Ti=1;class _l extends _t{constructor(e,t,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;const s=new Ht(Ei,Ti,e,t);s.layers=this.layers,this.add(s);const r=new Ht(Ei,Ti,e,t);r.layers=this.layers,this.add(r);const a=new Ht(Ei,Ti,e,t);a.layers=this.layers,this.add(a);const o=new Ht(Ei,Ti,e,t);o.layers=this.layers,this.add(o);const l=new Ht(Ei,Ti,e,t);l.layers=this.layers,this.add(l);const c=new Ht(Ei,Ti,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){const e=this.coordinateSystem,t=this.children.concat(),[n,s,r,a,o,l]=t;for(const c of t)this.remove(c);if(e===2e3)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(e===2001)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(const c of t)this.add(c),c.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();const{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());const[r,a,o,l,c,f]=this.children,h=e.getRenderTarget(),d=e.getActiveCubeFace(),p=e.getActiveMipmapLevel(),_=e.xr.enabled;e.xr.enabled=!1;const g=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,e.setRenderTarget(n,0,s),e.render(t,r),e.setRenderTarget(n,1,s),e.render(t,a),e.setRenderTarget(n,2,s),e.render(t,o),e.setRenderTarget(n,3,s),e.render(t,l),e.setRenderTarget(n,4,s),e.render(t,c),n.texture.generateMipmaps=g,e.setRenderTarget(n,5,s),e.render(t,f),e.setRenderTarget(h,d,p),e.xr.enabled=_,n.texture.needsPMREMUpdate=!0}}class Ma extends Tt{constructor(e,t,n,s,r,a,o,l,c,f){e=e!==void 0?e:[],t=t!==void 0?t:301,super(e,t,n,s,r,a,o,l,c,f),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}}class vl extends Ln{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;const n={width:e,height:e,depth:1},s=[n,n,n,n,n,n];this.texture=new Ma(s,t.mapping,t.wrapS,t.wrapT,t.magFilter,t.minFilter,t.format,t.type,t.anisotropy,t.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=t.generateMipmaps!==void 0?t.generateMipmaps:!1,this.texture.minFilter=t.minFilter!==void 0?t.minFilter:1006}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;const n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},s=new St(5,5,5),r=new bn({name:"CubemapFromEquirect",uniforms:bi(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:1,blending:0});r.uniforms.tEquirect.value=t;const a=new He(s,r),o=t.minFilter;return t.minFilter===1008&&(t.minFilter=1006),new _l(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t,n,s){const r=e.getRenderTarget();for(let a=0;a<6;a++)e.setRenderTarget(this,a),e.clear(t,n,s);e.setRenderTarget(r)}}class Ai extends _t{constructor(){super(),this.isGroup=!0,this.type="Group"}}const xl={type:"move"};class fr{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Ai,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Ai,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new z,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new z),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Ai,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new z,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new z),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){const t=this._hand;if(t)for(const n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let s=null,r=null,a=null;const o=this._targetRay,l=this._grip,c=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(c&&e.hand){a=!0;for(const g of e.hand.values()){const m=t.getJointPose(g,n),u=this._getHandJoint(c,g);m!==null&&(u.matrix.fromArray(m.transform.matrix),u.matrix.decompose(u.position,u.rotation,u.scale),u.matrixWorldNeedsUpdate=!0,u.jointRadius=m.radius),u.visible=m!==null}const f=c.joints["index-finger-tip"],h=c.joints["thumb-tip"],d=f.position.distanceTo(h.position),p=.02,_=.005;c.inputState.pinching&&d>p+_?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!c.inputState.pinching&&d<=p-_&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else l!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,n),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1));o!==null&&(s=t.getPose(e.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(xl)))}return o!==null&&(o.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){const n=new Ai;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}}class dr{constructor(e,t=25e-5){this.isFogExp2=!0,this.name="",this.color=new Be(e),this.density=t}clone(){return new dr(this.color,this.density)}toJSON(){return{type:"FogExp2",name:this.name,color:this.color.getHex(),density:this.density}}}class ya extends _t{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new fn,this.environmentIntensity=1,this.environmentRotation=new fn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){const t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(t.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(t.object.backgroundIntensity=this.backgroundIntensity),t.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(t.object.environmentIntensity=this.environmentIntensity),t.object.environmentRotation=this.environmentRotation.toArray(),t}}class Ml extends Tt{constructor(e=null,t=1,n=1,s,r,a,o,l,c=1003,f=1003,h,d){super(null,a,o,l,c,f,s,r,h,d),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class Sa extends nn{constructor(e,t,n,s=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){const e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}}const wi=new at,ba=new at,Ms=[],Ea=new Wn,yl=new at,Xi=new He,qi=new mi;class Sl extends He{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new Sa(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<n;s++)this.setMatrixAt(s,yl)}computeBoundingBox(){const e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new Wn),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,wi),Ea.copy(e.boundingBox).applyMatrix4(wi),this.boundingBox.union(Ea)}computeBoundingSphere(){const e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new mi),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,wi),qi.copy(e.boundingSphere).applyMatrix4(wi),this.boundingSphere.union(qi)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),e.morphTexture!==null&&(this.morphTexture=e.morphTexture.clone()),e.instanceColor!==null&&(this.instanceColor=e.instanceColor.clone()),this.count=e.count,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}getColorAt(e,t){t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){const n=t.morphTargetInfluences,s=this.morphTexture.source.data.data,r=n.length+1,a=e*r+1;for(let o=0;o<n.length;o++)n[o]=s[a+o]}raycast(e,t){const n=this.matrixWorld,s=this.count;if(Xi.geometry=this.geometry,Xi.material=this.material,Xi.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),qi.copy(this.boundingSphere),qi.applyMatrix4(n),e.ray.intersectsSphere(qi)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,wi),ba.multiplyMatrices(n,wi),Xi.matrixWorld=ba,Xi.raycast(e,Ms);for(let a=0,o=Ms.length;a<o;a++){const l=Ms[a];l.instanceId=r,l.object=this,t.push(l)}Ms.length=0}}setColorAt(e,t){this.instanceColor===null&&(this.instanceColor=new Sa(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3)}setMatrixAt(e,t){t.toArray(this.instanceMatrix.array,e*16)}setMorphAt(e,t){const n=t.morphTargetInfluences,s=n.length+1;this.morphTexture===null&&(this.morphTexture=new Ml(new Float32Array(s*this.count),s,this.count,1028,1015));const r=this.morphTexture.source.data.data;let a=0;for(let c=0;c<n.length;c++)a+=n[c];const o=this.geometry.morphTargetsRelative?1:1-a,l=s*e;r[l]=o,r.set(n,l+1)}updateMorphTargets(){}dispose(){this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}}const ur=new z,bl=new z,El=new Fe;class zn{constructor(e=new z(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,s){return this.normal.set(e,t,n),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){const s=ur.subVectors(n,t).cross(bl.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){const e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t){const n=e.delta(ur),s=this.normal.dot(n);if(s===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;const r=-(e.start.dot(this.normal)+this.constant)/s;return r<0||r>1?null:t.copy(e.start).addScaledVector(n,r)}intersectsLine(e){const t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){const n=t||El.getNormalMatrix(e),s=this.coplanarPoint(ur).applyMatrix4(e),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}}const Kn=new mi,ys=new z;class pr{constructor(e=new zn,t=new zn,n=new zn,s=new zn,r=new zn,a=new zn){this.planes=[e,t,n,s,r,a]}set(e,t,n,s,r,a){const o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(s),o[4].copy(r),o[5].copy(a),this}copy(e){const t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=2e3){const n=this.planes,s=e.elements,r=s[0],a=s[1],o=s[2],l=s[3],c=s[4],f=s[5],h=s[6],d=s[7],p=s[8],_=s[9],g=s[10],m=s[11],u=s[12],b=s[13],A=s[14],M=s[15];if(n[0].setComponents(l-r,d-c,m-p,M-u).normalize(),n[1].setComponents(l+r,d+c,m+p,M+u).normalize(),n[2].setComponents(l+a,d+f,m+_,M+b).normalize(),n[3].setComponents(l-a,d-f,m-_,M-b).normalize(),n[4].setComponents(l-o,d-h,m-g,M-A).normalize(),t===2e3)n[5].setComponents(l+o,d+h,m+g,M+A).normalize();else if(t===2001)n[5].setComponents(o,h,g,A).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),Kn.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{const t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),Kn.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(Kn)}intersectsSprite(e){return Kn.center.set(0,0,0),Kn.radius=.7071067811865476,Kn.applyMatrix4(e.matrixWorld),this.intersectsSphere(Kn)}intersectsSphere(e){const t=this.planes,n=e.center,s=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(e){const t=this.planes;for(let n=0;n<6;n++){const s=t[n];if(ys.x=s.normal.x>0?e.max.x:e.min.x,ys.y=s.normal.y>0?e.max.y:e.min.y,ys.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(ys)<0)return!1}return!0}containsPoint(e){const t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}class Ta extends yi{constructor(e){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new Be(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}}const Ss=new z,bs=new z,Aa=new at,Yi=new Zs,Es=new mi,mr=new z,wa=new z;class Tl extends _t{constructor(e=new sn,t=new Ta){super(),this.isLine=!0,this.type="Line",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){const e=this.geometry;if(e.index===null){const t=e.attributes.position,n=[0];for(let s=1,r=t.count;s<r;s++)Ss.fromBufferAttribute(t,s-1),bs.fromBufferAttribute(t,s),n[s]=n[s-1],n[s]+=Ss.distanceTo(bs);e.setAttribute("lineDistance",new Nt(n,1))}else console.warn("THREE.Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}raycast(e,t){const n=this.geometry,s=this.matrixWorld,r=e.params.Line.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Es.copy(n.boundingSphere),Es.applyMatrix4(s),Es.radius+=r,e.ray.intersectsSphere(Es)===!1)return;Aa.copy(s).invert(),Yi.copy(e.ray).applyMatrix4(Aa);const o=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=this.isLineSegments?2:1,f=n.index,d=n.attributes.position;if(f!==null){const p=Math.max(0,a.start),_=Math.min(f.count,a.start+a.count);for(let g=p,m=_-1;g<m;g+=c){const u=f.getX(g),b=f.getX(g+1),A=Ts(this,e,Yi,l,u,b,g);A&&t.push(A)}if(this.isLineLoop){const g=f.getX(_-1),m=f.getX(p),u=Ts(this,e,Yi,l,g,m,_-1);u&&t.push(u)}}else{const p=Math.max(0,a.start),_=Math.min(d.count,a.start+a.count);for(let g=p,m=_-1;g<m;g+=c){const u=Ts(this,e,Yi,l,g,g+1,g);u&&t.push(u)}if(this.isLineLoop){const g=Ts(this,e,Yi,l,_-1,p,_-1);g&&t.push(g)}}}updateMorphTargets(){const t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){const s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){const o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}}function Ts(i,e,t,n,s,r,a){const o=i.geometry.attributes.position;if(Ss.fromBufferAttribute(o,s),bs.fromBufferAttribute(o,r),t.distanceSqToSegment(Ss,bs,mr,wa)>n)return;mr.applyMatrix4(i.matrixWorld);const c=e.ray.origin.distanceTo(mr);if(!(c<e.near||c>e.far))return{distance:c,point:wa.clone().applyMatrix4(i.matrixWorld),index:a,face:null,faceIndex:null,barycoord:null,object:i}}class Al extends Tt{constructor(e,t,n,s,r,a,o,l,c){super(e,t,n,s,r,a,o,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}}class Ra extends Tt{constructor(e,t,n,s,r,a,o,l,c,f=1026){if(f!==1026&&f!==1027)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");n===void 0&&f===1026&&(n=1014),n===void 0&&f===1027&&(n=1020),super(null,s,r,a,o,l,f,n,c),this.isDepthTexture=!0,this.image={width:e,height:t},this.magFilter=o!==void 0?o:1003,this.minFilter=l!==void 0?l:1003,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new Ws(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){const t=super.toJSON(e);return this.compareFunction!==null&&(t.compareFunction=this.compareFunction),t}}class Ri extends sn{constructor(e=1,t=1,n=1,s=32,r=1,a=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:s,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:l};const c=this;s=Math.floor(s),r=Math.floor(r);const f=[],h=[],d=[],p=[];let _=0;const g=[],m=n/2;let u=0;b(),a===!1&&(e>0&&A(!0),t>0&&A(!1)),this.setIndex(f),this.setAttribute("position",new Nt(h,3)),this.setAttribute("normal",new Nt(d,3)),this.setAttribute("uv",new Nt(p,2));function b(){const M=new z,R=new z;let S=0;const E=(t-e)/n;for(let P=0;P<=r;P++){const x=[],v=P/r,D=v*(t-e)+e;for(let F=0;F<=s;F++){const O=F/s,q=O*l+o,N=Math.sin(q),H=Math.cos(q);R.x=D*N,R.y=-v*n+m,R.z=D*H,h.push(R.x,R.y,R.z),M.set(N,E,H).normalize(),d.push(M.x,M.y,M.z),p.push(O,1-v),x.push(_++)}g.push(x)}for(let P=0;P<s;P++)for(let x=0;x<r;x++){const v=g[x][P],D=g[x+1][P],F=g[x+1][P+1],O=g[x][P+1];(e>0||x!==0)&&(f.push(v,D,O),S+=3),(t>0||x!==r-1)&&(f.push(D,F,O),S+=3)}c.addGroup(u,S,0),u+=S}function A(M){const R=_,S=new We,E=new z;let P=0;const x=M===!0?e:t,v=M===!0?1:-1;for(let F=1;F<=s;F++)h.push(0,m*v,0),d.push(0,v,0),p.push(.5,.5),_++;const D=_;for(let F=0;F<=s;F++){const q=F/s*l+o,N=Math.cos(q),H=Math.sin(q);E.x=x*H,E.y=m*v,E.z=x*N,h.push(E.x,E.y,E.z),d.push(0,v,0),S.x=N*.5+.5,S.y=H*.5*v+.5,p.push(S.x,S.y),_++}for(let F=0;F<s;F++){const O=R+F,q=D+F;M===!0?f.push(q,q+1,O):f.push(q+1,q,O),P+=3}c.addGroup(u,P,M===!0?1:2),u+=P}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Ri(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}}class Yt extends sn{constructor(e=1,t=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:s};const r=e/2,a=t/2,o=Math.floor(n),l=Math.floor(s),c=o+1,f=l+1,h=e/o,d=t/l,p=[],_=[],g=[],m=[];for(let u=0;u<f;u++){const b=u*d-a;for(let A=0;A<c;A++){const M=A*h-r;_.push(M,-b,0),g.push(0,0,1),m.push(A/o),m.push(1-u/l)}}for(let u=0;u<l;u++)for(let b=0;b<o;b++){const A=b+c*u,M=b+c*(u+1),R=b+1+c*(u+1),S=b+1+c*u;p.push(A,M,S),p.push(M,R,S)}this.setIndex(p),this.setAttribute("position",new Nt(_,3)),this.setAttribute("normal",new Nt(g,3)),this.setAttribute("uv",new Nt(m,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Yt(e.width,e.height,e.widthSegments,e.heightSegments)}}class Ki extends sn{constructor(e=.5,t=1,n=32,s=1,r=0,a=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:e,outerRadius:t,thetaSegments:n,phiSegments:s,thetaStart:r,thetaLength:a},n=Math.max(3,n),s=Math.max(1,s);const o=[],l=[],c=[],f=[];let h=e;const d=(t-e)/s,p=new z,_=new We;for(let g=0;g<=s;g++){for(let m=0;m<=n;m++){const u=r+m/n*a;p.x=h*Math.cos(u),p.y=h*Math.sin(u),l.push(p.x,p.y,p.z),c.push(0,0,1),_.x=(p.x/t+1)/2,_.y=(p.y/t+1)/2,f.push(_.x,_.y)}h+=d}for(let g=0;g<s;g++){const m=g*(n+1);for(let u=0;u<n;u++){const b=u+m,A=b,M=b+n+1,R=b+n+2,S=b+1;o.push(A,M,S),o.push(M,R,S)}}this.setIndex(o),this.setAttribute("position",new Nt(l,3)),this.setAttribute("normal",new Nt(c,3)),this.setAttribute("uv",new Nt(f,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Ki(e.innerRadius,e.outerRadius,e.thetaSegments,e.phiSegments,e.thetaStart,e.thetaLength)}}class wt extends yi{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new Be(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Be(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=0,this.normalScale=new We(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new fn,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}}class wl extends yi{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=3200,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}}class Rl extends yi{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}}class As extends _t{constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new Be(e),this.intensity=t}dispose(){}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){const t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,this.groundColor!==void 0&&(t.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(t.object.distance=this.distance),this.angle!==void 0&&(t.object.angle=this.angle),this.decay!==void 0&&(t.object.decay=this.decay),this.penumbra!==void 0&&(t.object.penumbra=this.penumbra),this.shadow!==void 0&&(t.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(t.object.target=this.target.uuid),t}}class Cl extends As{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(_t.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Be(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}}const gr=new at,Ca=new z,Pa=new z;class Da{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new We(512,512),this.map=null,this.mapPass=null,this.matrix=new at,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new pr,this._frameExtents=new We(1,1),this._viewportCount=1,this._viewports=[new rt(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(e){const t=this.camera,n=this.matrix;Ca.setFromMatrixPosition(e.matrixWorld),t.position.copy(Ca),Pa.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(Pa),t.updateMatrixWorld(),gr.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),this._frustum.setFromProjectionMatrix(gr),n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(gr)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.mapSize.copy(e.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){const e={};return this.intensity!==1&&(e.intensity=this.intensity),this.bias!==0&&(e.bias=this.bias),this.normalBias!==0&&(e.normalBias=this.normalBias),this.radius!==1&&(e.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(e.mapSize=this.mapSize.toArray()),e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}}const La=new at,ji=new z,_r=new z;class Pl extends Da{constructor(){super(new Ht(90,1,.5,500)),this.isPointLightShadow=!0,this._frameExtents=new We(4,2),this._viewportCount=6,this._viewports=[new rt(2,1,1,1),new rt(0,1,1,1),new rt(3,1,1,1),new rt(1,1,1,1),new rt(3,0,1,1),new rt(1,0,1,1)],this._cubeDirections=[new z(1,0,0),new z(-1,0,0),new z(0,0,1),new z(0,0,-1),new z(0,1,0),new z(0,-1,0)],this._cubeUps=[new z(0,1,0),new z(0,1,0),new z(0,1,0),new z(0,1,0),new z(0,0,1),new z(0,0,-1)]}updateMatrices(e,t=0){const n=this.camera,s=this.matrix,r=e.distance||n.far;r!==n.far&&(n.far=r,n.updateProjectionMatrix()),ji.setFromMatrixPosition(e.matrixWorld),n.position.copy(ji),_r.copy(n.position),_r.add(this._cubeDirections[t]),n.up.copy(this._cubeUps[t]),n.lookAt(_r),n.updateMatrixWorld(),s.makeTranslation(-ji.x,-ji.y,-ji.z),La.multiplyMatrices(n.projectionMatrix,n.matrixWorldInverse),this._frustum.setFromProjectionMatrix(La)}}class jn extends As{constructor(e,t,n=0,s=2){super(e,t),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=s,this.shadow=new Pl}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}}class vr extends _a{constructor(e=-1,t=1,n=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2;let r=n-e,a=n+e,o=s+t,l=s-t;if(this.view!==null&&this.view.enabled){const c=(this.right-this.left)/this.view.fullWidth/this.zoom,f=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,o-=f*this.view.offsetY,l=o-f*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,l,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}}class Dl extends Da{constructor(){super(new vr(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class Ll extends As{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(_t.DEFAULT_UP),this.updateMatrix(),this.target=new _t,this.shadow=new Dl}dispose(){this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}}class Il extends As{constructor(e,t){super(e,t),this.isAmbientLight=!0,this.type="AmbientLight"}}class Ul extends Ht{constructor(e=[]){super(),this.isArrayCamera=!0,this.cameras=e,this.index=0}}const Ia=new at;class Fl{constructor(e,t,n=0,s=1/0){this.ray=new Zs(e,t),this.near=n,this.far=s,this.camera=null,this.layers=new Qs,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,t){this.ray.set(e,t)}setFromCamera(e,t){t.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(e.x,e.y,.5).unproject(t).sub(this.ray.origin).normalize(),this.camera=t):t.isOrthographicCamera?(this.ray.origin.set(e.x,e.y,(t.near+t.far)/(t.near-t.far)).unproject(t),this.ray.direction.set(0,0,-1).transformDirection(t.matrixWorld),this.camera=t):console.error("THREE.Raycaster: Unsupported camera type: "+t.type)}setFromXRController(e){return Ia.identity().extractRotation(e.matrixWorld),this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(Ia),this}intersectObject(e,t=!0,n=[]){return xr(e,this,n,t),n.sort(Ua),n}intersectObjects(e,t=!0,n=[]){for(let s=0,r=e.length;s<r;s++)xr(e[s],this,n,t);return n.sort(Ua),n}}function Ua(i,e){return i.distance-e.distance}function xr(i,e,t,n){let s=!0;if(i.layers.test(e.layers)&&i.raycast(e,t)===!1&&(s=!1),s===!0&&n===!0){const r=i.children;for(let a=0,o=r.length;a<o;a++)xr(r[a],e,t,!0)}}function Fa(i,e,t,n){const s=Nl(n);switch(t){case 1021:return i*e;case 1024:return i*e;case 1025:return i*e*2;case 1028:return i*e/s.components*s.byteLength;case 1029:return i*e/s.components*s.byteLength;case 1030:return i*e*2/s.components*s.byteLength;case 1031:return i*e*2/s.components*s.byteLength;case 1022:return i*e*3/s.components*s.byteLength;case 1023:return i*e*4/s.components*s.byteLength;case 1033:return i*e*4/s.components*s.byteLength;case 33776:case 33777:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case 33778:case 33779:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case 35841:case 35843:return Math.max(i,16)*Math.max(e,8)/4;case 35840:case 35842:return Math.max(i,8)*Math.max(e,8)/2;case 36196:case 37492:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case 37496:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case 37808:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case 37809:return Math.floor((i+4)/5)*Math.floor((e+3)/4)*16;case 37810:return Math.floor((i+4)/5)*Math.floor((e+4)/5)*16;case 37811:return Math.floor((i+5)/6)*Math.floor((e+4)/5)*16;case 37812:return Math.floor((i+5)/6)*Math.floor((e+5)/6)*16;case 37813:return Math.floor((i+7)/8)*Math.floor((e+4)/5)*16;case 37814:return Math.floor((i+7)/8)*Math.floor((e+5)/6)*16;case 37815:return Math.floor((i+7)/8)*Math.floor((e+7)/8)*16;case 37816:return Math.floor((i+9)/10)*Math.floor((e+4)/5)*16;case 37817:return Math.floor((i+9)/10)*Math.floor((e+5)/6)*16;case 37818:return Math.floor((i+9)/10)*Math.floor((e+7)/8)*16;case 37819:return Math.floor((i+9)/10)*Math.floor((e+9)/10)*16;case 37820:return Math.floor((i+11)/12)*Math.floor((e+9)/10)*16;case 37821:return Math.floor((i+11)/12)*Math.floor((e+11)/12)*16;case 36492:case 36494:case 36495:return Math.ceil(i/4)*Math.ceil(e/4)*16;case 36283:case 36284:return Math.ceil(i/4)*Math.ceil(e/4)*8;case 36285:case 36286:return Math.ceil(i/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function Nl(i){switch(i){case 1009:case 1010:return{byteLength:1,components:1};case 1012:case 1011:case 1016:return{byteLength:2,components:1};case 1017:case 1018:return{byteLength:2,components:4};case 1014:case 1013:case 1015:return{byteLength:4,components:1};case 35902:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"174"}})),typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="174");/**
 * @license
 * Copyright 2010-2025 Three.js Authors
 * SPDX-License-Identifier: MIT
 */function Na(){let i=null,e=!1,t=null,n=null;function s(r,a){t(r,a),n=i.requestAnimationFrame(s)}return{start:function(){e!==!0&&t!==null&&(n=i.requestAnimationFrame(s),e=!0)},stop:function(){i.cancelAnimationFrame(n),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){i=r}}}function Bl(i){const e=new WeakMap;function t(o,l){const c=o.array,f=o.usage,h=c.byteLength,d=i.createBuffer();i.bindBuffer(l,d),i.bufferData(l,c,f),o.onUploadCallback();let p;if(c instanceof Float32Array)p=i.FLOAT;else if(c instanceof Uint16Array)o.isFloat16BufferAttribute?p=i.HALF_FLOAT:p=i.UNSIGNED_SHORT;else if(c instanceof Int16Array)p=i.SHORT;else if(c instanceof Uint32Array)p=i.UNSIGNED_INT;else if(c instanceof Int32Array)p=i.INT;else if(c instanceof Int8Array)p=i.BYTE;else if(c instanceof Uint8Array)p=i.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)p=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:d,type:p,bytesPerElement:c.BYTES_PER_ELEMENT,version:o.version,size:h}}function n(o,l,c){const f=l.array,h=l.updateRanges;if(i.bindBuffer(c,o),h.length===0)i.bufferSubData(c,0,f);else{h.sort((p,_)=>p.start-_.start);let d=0;for(let p=1;p<h.length;p++){const _=h[d],g=h[p];g.start<=_.start+_.count+1?_.count=Math.max(_.count,g.start+g.count-_.start):(++d,h[d]=g)}h.length=d+1;for(let p=0,_=h.length;p<_;p++){const g=h[p];i.bufferSubData(c,g.start*f.BYTES_PER_ELEMENT,f,g.start,g.count)}l.clearUpdateRanges()}l.onUploadCallback()}function s(o){return o.isInterleavedBufferAttribute&&(o=o.data),e.get(o)}function r(o){o.isInterleavedBufferAttribute&&(o=o.data);const l=e.get(o);l&&(i.deleteBuffer(l.buffer),e.delete(o))}function a(o,l){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){const f=e.get(o);(!f||f.version<o.version)&&e.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}const c=e.get(o);if(c===void 0)e.set(o,t(o,l));else if(c.version<o.version){if(c.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(c.buffer,o,l),c.version=o.version}}return{get:s,remove:r,update:a}}var Ol=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,zl=`#ifdef USE_ALPHAHASH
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
#endif`,kl=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Gl=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Hl=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Vl=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Wl=`#ifdef USE_AOMAP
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
#endif`,Xl=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,ql=`#ifdef USE_BATCHING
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
#endif`,Yl=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Kl=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,jl=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,$l=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,Jl=`#ifdef USE_IRIDESCENCE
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
#endif`,Zl=`#ifdef USE_BUMPMAP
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
#endif`,Ql=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,ec=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,tc=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,nc=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,ic=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,sc=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,rc=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,ac=`#if defined( USE_COLOR_ALPHA )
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
#endif`,oc=`#define PI 3.141592653589793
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
} // validated`,lc=`#ifdef ENVMAP_TYPE_CUBE_UV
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
#endif`,cc=`vec3 transformedNormal = objectNormal;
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
#endif`,hc=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,fc=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,dc=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,uc=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,pc="gl_FragColor = linearToOutputTexel( gl_FragColor );",mc=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,gc=`#ifdef USE_ENVMAP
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
#endif`,_c=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,vc=`#ifdef USE_ENVMAP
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
#endif`,xc=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Mc=`#ifdef USE_ENVMAP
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
#endif`,yc=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Sc=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,bc=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Ec=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Tc=`#ifdef USE_GRADIENTMAP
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
}`,Ac=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,wc=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Rc=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Cc=`uniform bool receiveShadow;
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
#endif`,Pc=`#ifdef USE_ENVMAP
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
#endif`,Dc=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Lc=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Ic=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Uc=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Fc=`PhysicalMaterial material;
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
#endif`,Nc=`struct PhysicalMaterial {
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
}`,Bc=`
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
#endif`,Oc=`#if defined( RE_IndirectDiffuse )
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
#endif`,zc=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,kc=`#if defined( USE_LOGDEPTHBUF )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Gc=`#if defined( USE_LOGDEPTHBUF )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Hc=`#ifdef USE_LOGDEPTHBUF
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Vc=`#ifdef USE_LOGDEPTHBUF
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Wc=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Xc=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,qc=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,Yc=`#if defined( USE_POINTS_UV )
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
#endif`,Kc=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,jc=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,$c=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Jc=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Zc=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Qc=`#ifdef USE_MORPHTARGETS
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
#endif`,eh=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,th=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,nh=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,ih=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,sh=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,rh=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,ah=`#ifdef USE_NORMALMAP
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
#endif`,oh=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,lh=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,ch=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,hh=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,fh=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,dh=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,uh=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,ph=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,mh=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,gh=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,_h=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,vh=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,xh=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Mh=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,yh=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,Sh=`float getShadowMask() {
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
}`,bh=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Eh=`#ifdef USE_SKINNING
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
#endif`,Th=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Ah=`#ifdef USE_SKINNING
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
#endif`,wh=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Rh=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Ch=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Ph=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,Dh=`#ifdef USE_TRANSMISSION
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
#endif`,Lh=`#ifdef USE_TRANSMISSION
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
#endif`,Ih=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Uh=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Fh=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Nh=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const Oe={alphahash_fragment:Ol,alphahash_pars_fragment:zl,alphamap_fragment:kl,alphamap_pars_fragment:Gl,alphatest_fragment:Hl,alphatest_pars_fragment:Vl,aomap_fragment:Wl,aomap_pars_fragment:Xl,batching_pars_vertex:ql,batching_vertex:Yl,begin_vertex:Kl,beginnormal_vertex:jl,bsdfs:$l,iridescence_fragment:Jl,bumpmap_pars_fragment:Zl,clipping_planes_fragment:Ql,clipping_planes_pars_fragment:ec,clipping_planes_pars_vertex:tc,clipping_planes_vertex:nc,color_fragment:ic,color_pars_fragment:sc,color_pars_vertex:rc,color_vertex:ac,common:oc,cube_uv_reflection_fragment:lc,defaultnormal_vertex:cc,displacementmap_pars_vertex:hc,displacementmap_vertex:fc,emissivemap_fragment:dc,emissivemap_pars_fragment:uc,colorspace_fragment:pc,colorspace_pars_fragment:mc,envmap_fragment:gc,envmap_common_pars_fragment:_c,envmap_pars_fragment:vc,envmap_pars_vertex:xc,envmap_physical_pars_fragment:Pc,envmap_vertex:Mc,fog_vertex:yc,fog_pars_vertex:Sc,fog_fragment:bc,fog_pars_fragment:Ec,gradientmap_pars_fragment:Tc,lightmap_pars_fragment:Ac,lights_lambert_fragment:wc,lights_lambert_pars_fragment:Rc,lights_pars_begin:Cc,lights_toon_fragment:Dc,lights_toon_pars_fragment:Lc,lights_phong_fragment:Ic,lights_phong_pars_fragment:Uc,lights_physical_fragment:Fc,lights_physical_pars_fragment:Nc,lights_fragment_begin:Bc,lights_fragment_maps:Oc,lights_fragment_end:zc,logdepthbuf_fragment:kc,logdepthbuf_pars_fragment:Gc,logdepthbuf_pars_vertex:Hc,logdepthbuf_vertex:Vc,map_fragment:Wc,map_pars_fragment:Xc,map_particle_fragment:qc,map_particle_pars_fragment:Yc,metalnessmap_fragment:Kc,metalnessmap_pars_fragment:jc,morphinstance_vertex:$c,morphcolor_vertex:Jc,morphnormal_vertex:Zc,morphtarget_pars_vertex:Qc,morphtarget_vertex:eh,normal_fragment_begin:th,normal_fragment_maps:nh,normal_pars_fragment:ih,normal_pars_vertex:sh,normal_vertex:rh,normalmap_pars_fragment:ah,clearcoat_normal_fragment_begin:oh,clearcoat_normal_fragment_maps:lh,clearcoat_pars_fragment:ch,iridescence_pars_fragment:hh,opaque_fragment:fh,packing:dh,premultiplied_alpha_fragment:uh,project_vertex:ph,dithering_fragment:mh,dithering_pars_fragment:gh,roughnessmap_fragment:_h,roughnessmap_pars_fragment:vh,shadowmap_pars_fragment:xh,shadowmap_pars_vertex:Mh,shadowmap_vertex:yh,shadowmask_pars_fragment:Sh,skinbase_vertex:bh,skinning_pars_vertex:Eh,skinning_vertex:Th,skinnormal_vertex:Ah,specularmap_fragment:wh,specularmap_pars_fragment:Rh,tonemapping_fragment:Ch,tonemapping_pars_fragment:Ph,transmission_fragment:Dh,transmission_pars_fragment:Lh,uv_pars_fragment:Ih,uv_pars_vertex:Uh,uv_vertex:Fh,worldpos_vertex:Nh,background_vert:`varying vec2 vUv;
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
}`},he={common:{diffuse:{value:new Be(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Fe},alphaMap:{value:null},alphaMapTransform:{value:new Fe},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Fe}},envmap:{envMap:{value:null},envMapRotation:{value:new Fe},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Fe}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Fe}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Fe},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Fe},normalScale:{value:new We(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Fe},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Fe}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Fe}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Fe}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Be(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new Be(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Fe},alphaTest:{value:0},uvTransform:{value:new Fe}},sprite:{diffuse:{value:new Be(16777215)},opacity:{value:1},center:{value:new We(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Fe},alphaMap:{value:null},alphaMapTransform:{value:new Fe},alphaTest:{value:0}}},dn={basic:{uniforms:Pt([he.common,he.specularmap,he.envmap,he.aomap,he.lightmap,he.fog]),vertexShader:Oe.meshbasic_vert,fragmentShader:Oe.meshbasic_frag},lambert:{uniforms:Pt([he.common,he.specularmap,he.envmap,he.aomap,he.lightmap,he.emissivemap,he.bumpmap,he.normalmap,he.displacementmap,he.fog,he.lights,{emissive:{value:new Be(0)}}]),vertexShader:Oe.meshlambert_vert,fragmentShader:Oe.meshlambert_frag},phong:{uniforms:Pt([he.common,he.specularmap,he.envmap,he.aomap,he.lightmap,he.emissivemap,he.bumpmap,he.normalmap,he.displacementmap,he.fog,he.lights,{emissive:{value:new Be(0)},specular:{value:new Be(1118481)},shininess:{value:30}}]),vertexShader:Oe.meshphong_vert,fragmentShader:Oe.meshphong_frag},standard:{uniforms:Pt([he.common,he.envmap,he.aomap,he.lightmap,he.emissivemap,he.bumpmap,he.normalmap,he.displacementmap,he.roughnessmap,he.metalnessmap,he.fog,he.lights,{emissive:{value:new Be(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Oe.meshphysical_vert,fragmentShader:Oe.meshphysical_frag},toon:{uniforms:Pt([he.common,he.aomap,he.lightmap,he.emissivemap,he.bumpmap,he.normalmap,he.displacementmap,he.gradientmap,he.fog,he.lights,{emissive:{value:new Be(0)}}]),vertexShader:Oe.meshtoon_vert,fragmentShader:Oe.meshtoon_frag},matcap:{uniforms:Pt([he.common,he.bumpmap,he.normalmap,he.displacementmap,he.fog,{matcap:{value:null}}]),vertexShader:Oe.meshmatcap_vert,fragmentShader:Oe.meshmatcap_frag},points:{uniforms:Pt([he.points,he.fog]),vertexShader:Oe.points_vert,fragmentShader:Oe.points_frag},dashed:{uniforms:Pt([he.common,he.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Oe.linedashed_vert,fragmentShader:Oe.linedashed_frag},depth:{uniforms:Pt([he.common,he.displacementmap]),vertexShader:Oe.depth_vert,fragmentShader:Oe.depth_frag},normal:{uniforms:Pt([he.common,he.bumpmap,he.normalmap,he.displacementmap,{opacity:{value:1}}]),vertexShader:Oe.meshnormal_vert,fragmentShader:Oe.meshnormal_frag},sprite:{uniforms:Pt([he.sprite,he.fog]),vertexShader:Oe.sprite_vert,fragmentShader:Oe.sprite_frag},background:{uniforms:{uvTransform:{value:new Fe},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Oe.background_vert,fragmentShader:Oe.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Fe}},vertexShader:Oe.backgroundCube_vert,fragmentShader:Oe.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Oe.cube_vert,fragmentShader:Oe.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Oe.equirect_vert,fragmentShader:Oe.equirect_frag},distanceRGBA:{uniforms:Pt([he.common,he.displacementmap,{referencePosition:{value:new z},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Oe.distanceRGBA_vert,fragmentShader:Oe.distanceRGBA_frag},shadow:{uniforms:Pt([he.lights,he.fog,{color:{value:new Be(0)},opacity:{value:1}}]),vertexShader:Oe.shadow_vert,fragmentShader:Oe.shadow_frag}};dn.physical={uniforms:Pt([dn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Fe},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Fe},clearcoatNormalScale:{value:new We(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Fe},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Fe},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Fe},sheen:{value:0},sheenColor:{value:new Be(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Fe},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Fe},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Fe},transmissionSamplerSize:{value:new We},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Fe},attenuationDistance:{value:0},attenuationColor:{value:new Be(0)},specularColor:{value:new Be(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Fe},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Fe},anisotropyVector:{value:new We},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Fe}}]),vertexShader:Oe.meshphysical_vert,fragmentShader:Oe.meshphysical_frag};const ws={r:0,b:0,g:0},$n=new fn,Bh=new at;function Oh(i,e,t,n,s,r,a){const o=new Be(0);let l=r===!0?0:1,c,f,h=null,d=0,p=null;function _(A){let M=A.isScene===!0?A.background:null;return M&&M.isTexture&&(M=(A.backgroundBlurriness>0?t:e).get(M)),M}function g(A){let M=!1;const R=_(A);R===null?u(o,l):R&&R.isColor&&(u(R,1),M=!0);const S=i.xr.getEnvironmentBlendMode();S==="additive"?n.buffers.color.setClear(0,0,0,1,a):S==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,a),(i.autoClear||M)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function m(A,M){const R=_(M);R&&(R.isCubeTexture||R.mapping===306)?(f===void 0&&(f=new He(new St(1,1,1),new bn({name:"BackgroundCubeMaterial",uniforms:bi(dn.backgroundCube.uniforms),vertexShader:dn.backgroundCube.vertexShader,fragmentShader:dn.backgroundCube.fragmentShader,side:1,depthTest:!1,depthWrite:!1,fog:!1})),f.geometry.deleteAttribute("normal"),f.geometry.deleteAttribute("uv"),f.onBeforeRender=function(S,E,P){this.matrixWorld.copyPosition(P.matrixWorld)},Object.defineProperty(f.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(f)),$n.copy(M.backgroundRotation),$n.x*=-1,$n.y*=-1,$n.z*=-1,R.isCubeTexture&&R.isRenderTargetTexture===!1&&($n.y*=-1,$n.z*=-1),f.material.uniforms.envMap.value=R,f.material.uniforms.flipEnvMap.value=R.isCubeTexture&&R.isRenderTargetTexture===!1?-1:1,f.material.uniforms.backgroundBlurriness.value=M.backgroundBlurriness,f.material.uniforms.backgroundIntensity.value=M.backgroundIntensity,f.material.uniforms.backgroundRotation.value.setFromMatrix4(Bh.makeRotationFromEuler($n)),f.material.toneMapped=Ze.getTransfer(R.colorSpace)!==st,(h!==R||d!==R.version||p!==i.toneMapping)&&(f.material.needsUpdate=!0,h=R,d=R.version,p=i.toneMapping),f.layers.enableAll(),A.unshift(f,f.geometry,f.material,0,0,null)):R&&R.isTexture&&(c===void 0&&(c=new He(new Yt(2,2),new bn({name:"BackgroundMaterial",uniforms:bi(dn.background.uniforms),vertexShader:dn.background.vertexShader,fragmentShader:dn.background.fragmentShader,side:0,depthTest:!1,depthWrite:!1,fog:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(c)),c.material.uniforms.t2D.value=R,c.material.uniforms.backgroundIntensity.value=M.backgroundIntensity,c.material.toneMapped=Ze.getTransfer(R.colorSpace)!==st,R.matrixAutoUpdate===!0&&R.updateMatrix(),c.material.uniforms.uvTransform.value.copy(R.matrix),(h!==R||d!==R.version||p!==i.toneMapping)&&(c.material.needsUpdate=!0,h=R,d=R.version,p=i.toneMapping),c.layers.enableAll(),A.unshift(c,c.geometry,c.material,0,0,null))}function u(A,M){A.getRGB(ws,ga(i)),n.buffers.color.setClear(ws.r,ws.g,ws.b,M,a)}function b(){f!==void 0&&(f.geometry.dispose(),f.material.dispose(),f=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return o},setClearColor:function(A,M=1){o.set(A),l=M,u(o,l)},getClearAlpha:function(){return l},setClearAlpha:function(A){l=A,u(o,l)},render:g,addToRenderList:m,dispose:b}}function zh(i,e){const t=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=d(null);let r=s,a=!1;function o(v,D,F,O,q){let N=!1;const H=h(O,F,D);r!==H&&(r=H,c(r.object)),N=p(v,O,F,q),N&&_(v,O,F,q),q!==null&&e.update(q,i.ELEMENT_ARRAY_BUFFER),(N||a)&&(a=!1,M(v,D,F,O),q!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,e.get(q).buffer))}function l(){return i.createVertexArray()}function c(v){return i.bindVertexArray(v)}function f(v){return i.deleteVertexArray(v)}function h(v,D,F){const O=F.wireframe===!0;let q=n[v.id];q===void 0&&(q={},n[v.id]=q);let N=q[D.id];N===void 0&&(N={},q[D.id]=N);let H=N[O];return H===void 0&&(H=d(l()),N[O]=H),H}function d(v){const D=[],F=[],O=[];for(let q=0;q<t;q++)D[q]=0,F[q]=0,O[q]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:D,enabledAttributes:F,attributeDivisors:O,object:v,attributes:{},index:null}}function p(v,D,F,O){const q=r.attributes,N=D.attributes;let H=0;const se=F.getAttributes();for(const W in se)if(se[W].location>=0){const ee=q[W];let C=N[W];if(C===void 0&&(W==="instanceMatrix"&&v.instanceMatrix&&(C=v.instanceMatrix),W==="instanceColor"&&v.instanceColor&&(C=v.instanceColor)),ee===void 0||ee.attribute!==C||C&&ee.data!==C.data)return!0;H++}return r.attributesNum!==H||r.index!==O}function _(v,D,F,O){const q={},N=D.attributes;let H=0;const se=F.getAttributes();for(const W in se)if(se[W].location>=0){let ee=N[W];ee===void 0&&(W==="instanceMatrix"&&v.instanceMatrix&&(ee=v.instanceMatrix),W==="instanceColor"&&v.instanceColor&&(ee=v.instanceColor));const C={};C.attribute=ee,ee&&ee.data&&(C.data=ee.data),q[W]=C,H++}r.attributes=q,r.attributesNum=H,r.index=O}function g(){const v=r.newAttributes;for(let D=0,F=v.length;D<F;D++)v[D]=0}function m(v){u(v,0)}function u(v,D){const F=r.newAttributes,O=r.enabledAttributes,q=r.attributeDivisors;F[v]=1,O[v]===0&&(i.enableVertexAttribArray(v),O[v]=1),q[v]!==D&&(i.vertexAttribDivisor(v,D),q[v]=D)}function b(){const v=r.newAttributes,D=r.enabledAttributes;for(let F=0,O=D.length;F<O;F++)D[F]!==v[F]&&(i.disableVertexAttribArray(F),D[F]=0)}function A(v,D,F,O,q,N,H){H===!0?i.vertexAttribIPointer(v,D,F,q,N):i.vertexAttribPointer(v,D,F,O,q,N)}function M(v,D,F,O){g();const q=O.attributes,N=F.getAttributes(),H=D.defaultAttributeValues;for(const se in N){const W=N[se];if(W.location>=0){let G=q[se];if(G===void 0&&(se==="instanceMatrix"&&v.instanceMatrix&&(G=v.instanceMatrix),se==="instanceColor"&&v.instanceColor&&(G=v.instanceColor)),G!==void 0){const ee=G.normalized,C=G.itemSize,Q=e.get(G);if(Q===void 0)continue;const _e=Q.buffer,j=Q.type,J=Q.bytesPerElement,pe=j===i.INT||j===i.UNSIGNED_INT||G.gpuType===1013;if(G.isInterleavedBufferAttribute){const le=G.data,Te=le.stride,Xe=G.offset;if(le.isInstancedInterleavedBuffer){for(let I=0;I<W.locationSize;I++)u(W.location+I,le.meshPerAttribute);v.isInstancedMesh!==!0&&O._maxInstanceCount===void 0&&(O._maxInstanceCount=le.meshPerAttribute*le.count)}else for(let I=0;I<W.locationSize;I++)m(W.location+I);i.bindBuffer(i.ARRAY_BUFFER,_e);for(let I=0;I<W.locationSize;I++)A(W.location+I,C/W.locationSize,j,ee,Te*J,(Xe+C/W.locationSize*I)*J,pe)}else{if(G.isInstancedBufferAttribute){for(let le=0;le<W.locationSize;le++)u(W.location+le,G.meshPerAttribute);v.isInstancedMesh!==!0&&O._maxInstanceCount===void 0&&(O._maxInstanceCount=G.meshPerAttribute*G.count)}else for(let le=0;le<W.locationSize;le++)m(W.location+le);i.bindBuffer(i.ARRAY_BUFFER,_e);for(let le=0;le<W.locationSize;le++)A(W.location+le,C/W.locationSize,j,ee,C*J,C/W.locationSize*le*J,pe)}}else if(H!==void 0){const ee=H[se];if(ee!==void 0)switch(ee.length){case 2:i.vertexAttrib2fv(W.location,ee);break;case 3:i.vertexAttrib3fv(W.location,ee);break;case 4:i.vertexAttrib4fv(W.location,ee);break;default:i.vertexAttrib1fv(W.location,ee)}}}}b()}function R(){P();for(const v in n){const D=n[v];for(const F in D){const O=D[F];for(const q in O)f(O[q].object),delete O[q];delete D[F]}delete n[v]}}function S(v){if(n[v.id]===void 0)return;const D=n[v.id];for(const F in D){const O=D[F];for(const q in O)f(O[q].object),delete O[q];delete D[F]}delete n[v.id]}function E(v){for(const D in n){const F=n[D];if(F[v.id]===void 0)continue;const O=F[v.id];for(const q in O)f(O[q].object),delete O[q];delete F[v.id]}}function P(){x(),a=!0,r!==s&&(r=s,c(r.object))}function x(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:o,reset:P,resetDefaultState:x,dispose:R,releaseStatesOfGeometry:S,releaseStatesOfProgram:E,initAttributes:g,enableAttribute:m,disableUnusedAttributes:b}}function kh(i,e,t){let n;function s(c){n=c}function r(c,f){i.drawArrays(n,c,f),t.update(f,n,1)}function a(c,f,h){h!==0&&(i.drawArraysInstanced(n,c,f,h),t.update(f,n,h))}function o(c,f,h){if(h===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,c,0,f,0,h);let p=0;for(let _=0;_<h;_++)p+=f[_];t.update(p,n,1)}function l(c,f,h,d){if(h===0)return;const p=e.get("WEBGL_multi_draw");if(p===null)for(let _=0;_<c.length;_++)a(c[_],f[_],d[_]);else{p.multiDrawArraysInstancedWEBGL(n,c,0,f,0,d,0,h);let _=0;for(let g=0;g<h;g++)_+=f[g]*d[g];t.update(_,n,1)}}this.setMode=s,this.render=r,this.renderInstances=a,this.renderMultiDraw=o,this.renderMultiDrawInstances=l}function Gh(i,e,t,n){let s;function r(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){const E=e.get("EXT_texture_filter_anisotropic");s=i.getParameter(E.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function a(E){return!(E!==1023&&n.convert(E)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(E){const P=E===1016&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(E!==1009&&n.convert(E)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE)&&E!==1015&&!P)}function l(E){if(E==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";E="mediump"}return E==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=t.precision!==void 0?t.precision:"highp";const f=l(c);f!==c&&(console.warn("THREE.WebGLRenderer:",c,"not supported, using",f,"instead."),c=f);const h=t.logarithmicDepthBuffer===!0,d=t.reverseDepthBuffer===!0&&e.has("EXT_clip_control"),p=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),_=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),g=i.getParameter(i.MAX_TEXTURE_SIZE),m=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),u=i.getParameter(i.MAX_VERTEX_ATTRIBS),b=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),A=i.getParameter(i.MAX_VARYING_VECTORS),M=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),R=_>0,S=i.getParameter(i.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:h,reverseDepthBuffer:d,maxTextures:p,maxVertexTextures:_,maxTextureSize:g,maxCubemapSize:m,maxAttributes:u,maxVertexUniforms:b,maxVaryings:A,maxFragmentUniforms:M,vertexTextures:R,maxSamples:S}}function Hh(i){const e=this;let t=null,n=0,s=!1,r=!1;const a=new zn,o=new Fe,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(h,d){const p=h.length!==0||d||n!==0||s;return s=d,n=h.length,p},this.beginShadows=function(){r=!0,f(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(h,d){t=f(h,d,0)},this.setState=function(h,d,p){const _=h.clippingPlanes,g=h.clipIntersection,m=h.clipShadows,u=i.get(h);if(!s||_===null||_.length===0||r&&!m)r?f(null):c();else{const b=r?0:n,A=b*4;let M=u.clippingState||null;l.value=M,M=f(_,d,A,p);for(let R=0;R!==A;++R)M[R]=t[R];u.clippingState=M,this.numIntersection=g?this.numPlanes:0,this.numPlanes+=b}};function c(){l.value!==t&&(l.value=t,l.needsUpdate=n>0),e.numPlanes=n,e.numIntersection=0}function f(h,d,p,_){const g=h!==null?h.length:0;let m=null;if(g!==0){if(m=l.value,_!==!0||m===null){const u=p+g*4,b=d.matrixWorldInverse;o.getNormalMatrix(b),(m===null||m.length<u)&&(m=new Float32Array(u));for(let A=0,M=p;A!==g;++A,M+=4)a.copy(h[A]).applyMatrix4(b,o),a.normal.toArray(m,M),m[M+3]=a.constant}l.value=m,l.needsUpdate=!0}return e.numPlanes=g,e.numIntersection=0,m}}function Vh(i){let e=new WeakMap;function t(a,o){return o===303?a.mapping=301:o===304&&(a.mapping=302),a}function n(a){if(a&&a.isTexture){const o=a.mapping;if(o===303||o===304)if(e.has(a)){const l=e.get(a).texture;return t(l,a.mapping)}else{const l=a.image;if(l&&l.height>0){const c=new vl(l.height);return c.fromEquirectangularTexture(i,a),e.set(a,c),a.addEventListener("dispose",s),t(c.texture,a.mapping)}else return null}}return a}function s(a){const o=a.target;o.removeEventListener("dispose",s);const l=e.get(o);l!==void 0&&(e.delete(o),l.dispose())}function r(){e=new WeakMap}return{get:n,dispose:r}}const Ci=4,Ba=[.125,.215,.35,.446,.526,.582],Jn=20,Mr=new vr,Oa=new Be;let yr=null,Sr=0,br=0,Er=!1;const Zn=(1+Math.sqrt(5))/2,Pi=1/Zn,za=[new z(-Zn,Pi,0),new z(Zn,Pi,0),new z(-Pi,0,Zn),new z(Pi,0,Zn),new z(0,Zn,-Pi),new z(0,Zn,Pi),new z(-1,1,-1),new z(1,1,-1),new z(-1,1,1),new z(1,1,1)],Wh=new z;class ka{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(e,t=0,n=.1,s=100,r={}){const{size:a=256,position:o=Wh}=r;yr=this._renderer.getRenderTarget(),Sr=this._renderer.getActiveCubeFace(),br=this._renderer.getActiveMipmapLevel(),Er=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(a);const l=this._allocateTargets();return l.depthBuffer=!0,this._sceneToCubeUV(e,n,s,l,o),t>0&&this._blur(l,0,0,t),this._applyPMREM(l),this._cleanup(l),l}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Va(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Ha(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodPlanes.length;e++)this._lodPlanes[e].dispose()}_cleanup(e){this._renderer.setRenderTarget(yr,Sr,br),this._renderer.xr.enabled=Er,e.scissorTest=!1,Rs(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===301||e.mapping===302?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),yr=this._renderer.getRenderTarget(),Sr=this._renderer.getActiveCubeFace(),br=this._renderer.getActiveMipmapLevel(),Er=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;const n=t||this._allocateTargets();return this._textureToCubeUV(e,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){const e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,n={magFilter:1006,minFilter:1006,generateMipmaps:!1,type:1016,format:1023,colorSpace:li,depthBuffer:!1},s=Ga(e,t,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=Ga(e,t,n);const{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=Xh(r)),this._blurMaterial=qh(r,e,t)}return s}_compileMaterial(e){const t=new He(this._lodPlanes[0],e);this._renderer.compile(t,Mr)}_sceneToCubeUV(e,t,n,s,r){const l=new Ht(90,1,t,n),c=[1,-1,1,1,1,1],f=[1,1,1,-1,-1,-1],h=this._renderer,d=h.autoClear,p=h.toneMapping;h.getClearColor(Oa),h.toneMapping=0,h.autoClear=!1;const _=new tn({name:"PMREM.Background",side:1,depthWrite:!1,depthTest:!1}),g=new He(new St,_);let m=!1;const u=e.background;u?u.isColor&&(_.color.copy(u),e.background=null,m=!0):(_.color.copy(Oa),m=!0);for(let b=0;b<6;b++){const A=b%3;A===0?(l.up.set(0,c[b],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x+f[b],r.y,r.z)):A===1?(l.up.set(0,0,c[b]),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y+f[b],r.z)):(l.up.set(0,c[b],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y,r.z+f[b]));const M=this._cubeSize;Rs(s,A*M,b>2?M:0,M,M),h.setRenderTarget(s),m&&h.render(g,l),h.render(e,l)}g.geometry.dispose(),g.material.dispose(),h.toneMapping=p,h.autoClear=d,e.background=u}_textureToCubeUV(e,t){const n=this._renderer,s=e.mapping===301||e.mapping===302;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=Va()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Ha());const r=s?this._cubemapMaterial:this._equirectMaterial,a=new He(this._lodPlanes[0],r),o=r.uniforms;o.envMap.value=e;const l=this._cubeSize;Rs(t,0,0,3*l,2*l),n.setRenderTarget(t),n.render(a,Mr)}_applyPMREM(e){const t=this._renderer,n=t.autoClear;t.autoClear=!1;const s=this._lodPlanes.length;for(let r=1;r<s;r++){const a=Math.sqrt(this._sigmas[r]*this._sigmas[r]-this._sigmas[r-1]*this._sigmas[r-1]),o=za[(s-r-1)%za.length];this._blur(e,r-1,r,a,o)}t.autoClear=n}_blur(e,t,n,s,r){const a=this._pingPongRenderTarget;this._halfBlur(e,a,t,n,s,"latitudinal",r),this._halfBlur(a,e,n,n,s,"longitudinal",r)}_halfBlur(e,t,n,s,r,a,o){const l=this._renderer,c=this._blurMaterial;a!=="latitudinal"&&a!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");const f=3,h=new He(this._lodPlanes[s],c),d=c.uniforms,p=this._sizeLods[n]-1,_=isFinite(r)?Math.PI/(2*p):2*Math.PI/(2*Jn-1),g=r/_,m=isFinite(r)?1+Math.floor(f*g):Jn;m>Jn&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${m} samples when the maximum is set to ${Jn}`);const u=[];let b=0;for(let E=0;E<Jn;++E){const P=E/g,x=Math.exp(-P*P/2);u.push(x),E===0?b+=x:E<m&&(b+=2*x)}for(let E=0;E<u.length;E++)u[E]=u[E]/b;d.envMap.value=e.texture,d.samples.value=m,d.weights.value=u,d.latitudinal.value=a==="latitudinal",o&&(d.poleAxis.value=o);const{_lodMax:A}=this;d.dTheta.value=_,d.mipInt.value=A-n;const M=this._sizeLods[s],R=3*M*(s>A-Ci?s-A+Ci:0),S=4*(this._cubeSize-M);Rs(t,R,S,3*M,2*M),l.setRenderTarget(t),l.render(h,Mr)}}function Xh(i){const e=[],t=[],n=[];let s=i;const r=i-Ci+1+Ba.length;for(let a=0;a<r;a++){const o=Math.pow(2,s);t.push(o);let l=1/o;a>i-Ci?l=Ba[a-i+Ci-1]:a===0&&(l=0),n.push(l);const c=1/(o-2),f=-c,h=1+c,d=[f,f,h,f,h,h,f,f,h,h,f,h],p=6,_=6,g=3,m=2,u=1,b=new Float32Array(g*_*p),A=new Float32Array(m*_*p),M=new Float32Array(u*_*p);for(let S=0;S<p;S++){const E=S%3*2/3-1,P=S>2?0:-1,x=[E,P,0,E+2/3,P,0,E+2/3,P+1,0,E,P,0,E+2/3,P+1,0,E,P+1,0];b.set(x,g*_*S),A.set(d,m*_*S);const v=[S,S,S,S,S,S];M.set(v,u*_*S)}const R=new sn;R.setAttribute("position",new nn(b,g)),R.setAttribute("uv",new nn(A,m)),R.setAttribute("faceIndex",new nn(M,u)),e.push(R),s>Ci&&s--}return{lodPlanes:e,sizeLods:t,sigmas:n}}function Ga(i,e,t){const n=new Ln(i,e,t);return n.texture.mapping=306,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function Rs(i,e,t,n,s){i.viewport.set(e,t,n,s),i.scissor.set(e,t,n,s)}function qh(i,e,t){const n=new Float32Array(Jn),s=new z(0,1,0);return new bn({name:"SphericalGaussianBlur",defines:{n:Jn,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:Tr(),fragmentShader:`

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
		`,blending:0,depthTest:!1,depthWrite:!1})}function Ha(){return new bn({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:Tr(),fragmentShader:`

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
		`,blending:0,depthTest:!1,depthWrite:!1})}function Va(){return new bn({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Tr(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:0,depthTest:!1,depthWrite:!1})}function Tr(){return`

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
	`}function Yh(i){let e=new WeakMap,t=null;function n(o){if(o&&o.isTexture){const l=o.mapping,c=l===303||l===304,f=l===301||l===302;if(c||f){let h=e.get(o);const d=h!==void 0?h.texture.pmremVersion:0;if(o.isRenderTargetTexture&&o.pmremVersion!==d)return t===null&&(t=new ka(i)),h=c?t.fromEquirectangular(o,h):t.fromCubemap(o,h),h.texture.pmremVersion=o.pmremVersion,e.set(o,h),h.texture;if(h!==void 0)return h.texture;{const p=o.image;return c&&p&&p.height>0||f&&p&&s(p)?(t===null&&(t=new ka(i)),h=c?t.fromEquirectangular(o):t.fromCubemap(o),h.texture.pmremVersion=o.pmremVersion,e.set(o,h),o.addEventListener("dispose",r),h.texture):null}}}return o}function s(o){let l=0;const c=6;for(let f=0;f<c;f++)o[f]!==void 0&&l++;return l===c}function r(o){const l=o.target;l.removeEventListener("dispose",r);const c=e.get(l);c!==void 0&&(e.delete(l),c.dispose())}function a(){e=new WeakMap,t!==null&&(t.dispose(),t=null)}return{get:n,dispose:a}}function Kh(i){const e={};function t(n){if(e[n]!==void 0)return e[n];let s;switch(n){case"WEBGL_depth_texture":s=i.getExtension("WEBGL_depth_texture")||i.getExtension("MOZ_WEBGL_depth_texture")||i.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":s=i.getExtension("EXT_texture_filter_anisotropic")||i.getExtension("MOZ_EXT_texture_filter_anisotropic")||i.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":s=i.getExtension("WEBGL_compressed_texture_s3tc")||i.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":s=i.getExtension("WEBGL_compressed_texture_pvrtc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:s=i.getExtension(n)}return e[n]=s,s}return{has:function(n){return t(n)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(n){const s=t(n);return s===null&&Vn("THREE.WebGLRenderer: "+n+" extension not supported."),s}}}function jh(i,e,t,n){const s={},r=new WeakMap;function a(h){const d=h.target;d.index!==null&&e.remove(d.index);for(const _ in d.attributes)e.remove(d.attributes[_]);d.removeEventListener("dispose",a),delete s[d.id];const p=r.get(d);p&&(e.remove(p),r.delete(d)),n.releaseStatesOfGeometry(d),d.isInstancedBufferGeometry===!0&&delete d._maxInstanceCount,t.memory.geometries--}function o(h,d){return s[d.id]===!0||(d.addEventListener("dispose",a),s[d.id]=!0,t.memory.geometries++),d}function l(h){const d=h.attributes;for(const p in d)e.update(d[p],i.ARRAY_BUFFER)}function c(h){const d=[],p=h.index,_=h.attributes.position;let g=0;if(p!==null){const b=p.array;g=p.version;for(let A=0,M=b.length;A<M;A+=3){const R=b[A+0],S=b[A+1],E=b[A+2];d.push(R,S,S,E,E,R)}}else if(_!==void 0){const b=_.array;g=_.version;for(let A=0,M=b.length/3-1;A<M;A+=3){const R=A+0,S=A+1,E=A+2;d.push(R,S,S,E,E,R)}}else return;const m=new($r(d)?da:fa)(d,1);m.version=g;const u=r.get(h);u&&e.remove(u),r.set(h,m)}function f(h){const d=r.get(h);if(d){const p=h.index;p!==null&&d.version<p.version&&c(h)}else c(h);return r.get(h)}return{get:o,update:l,getWireframeAttribute:f}}function $h(i,e,t){let n;function s(d){n=d}let r,a;function o(d){r=d.type,a=d.bytesPerElement}function l(d,p){i.drawElements(n,p,r,d*a),t.update(p,n,1)}function c(d,p,_){_!==0&&(i.drawElementsInstanced(n,p,r,d*a,_),t.update(p,n,_))}function f(d,p,_){if(_===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,p,0,r,d,0,_);let m=0;for(let u=0;u<_;u++)m+=p[u];t.update(m,n,1)}function h(d,p,_,g){if(_===0)return;const m=e.get("WEBGL_multi_draw");if(m===null)for(let u=0;u<d.length;u++)c(d[u]/a,p[u],g[u]);else{m.multiDrawElementsInstancedWEBGL(n,p,0,r,d,0,g,0,_);let u=0;for(let b=0;b<_;b++)u+=p[b]*g[b];t.update(u,n,1)}}this.setMode=s,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=f,this.renderMultiDrawInstances=h}function Jh(i){const e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,a,o){switch(t.calls++,a){case i.TRIANGLES:t.triangles+=o*(r/3);break;case i.LINES:t.lines+=o*(r/2);break;case i.LINE_STRIP:t.lines+=o*(r-1);break;case i.LINE_LOOP:t.lines+=o*r;break;case i.POINTS:t.points+=o*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",a);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:n}}function Zh(i,e,t){const n=new WeakMap,s=new rt;function r(a,o,l){const c=a.morphTargetInfluences,f=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,h=f!==void 0?f.length:0;let d=n.get(o);if(d===void 0||d.count!==h){let x=function(){E.dispose(),n.delete(o),o.removeEventListener("dispose",x)};d!==void 0&&d.texture.dispose();const p=o.morphAttributes.position!==void 0,_=o.morphAttributes.normal!==void 0,g=o.morphAttributes.color!==void 0,m=o.morphAttributes.position||[],u=o.morphAttributes.normal||[],b=o.morphAttributes.color||[];let A=0;p===!0&&(A=1),_===!0&&(A=2),g===!0&&(A=3);let M=o.attributes.position.count*A,R=1;M>e.maxTextureSize&&(R=Math.ceil(M/e.maxTextureSize),M=e.maxTextureSize);const S=new Float32Array(M*R*4*h),E=new ea(S,M,R,h);E.type=1015,E.needsUpdate=!0;const P=A*4;for(let v=0;v<h;v++){const D=m[v],F=u[v],O=b[v],q=M*R*4*v;for(let N=0;N<D.count;N++){const H=N*P;p===!0&&(s.fromBufferAttribute(D,N),S[q+H+0]=s.x,S[q+H+1]=s.y,S[q+H+2]=s.z,S[q+H+3]=0),_===!0&&(s.fromBufferAttribute(F,N),S[q+H+4]=s.x,S[q+H+5]=s.y,S[q+H+6]=s.z,S[q+H+7]=0),g===!0&&(s.fromBufferAttribute(O,N),S[q+H+8]=s.x,S[q+H+9]=s.y,S[q+H+10]=s.z,S[q+H+11]=O.itemSize===4?s.w:1)}}d={count:h,texture:E,size:new We(M,R)},n.set(o,d),o.addEventListener("dispose",x)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(i,"morphTexture",a.morphTexture,t);else{let p=0;for(let g=0;g<c.length;g++)p+=c[g];const _=o.morphTargetsRelative?1:1-p;l.getUniforms().setValue(i,"morphTargetBaseInfluence",_),l.getUniforms().setValue(i,"morphTargetInfluences",c)}l.getUniforms().setValue(i,"morphTargetsTexture",d.texture,t),l.getUniforms().setValue(i,"morphTargetsTextureSize",d.size)}return{update:r}}function Qh(i,e,t,n){let s=new WeakMap;function r(l){const c=n.render.frame,f=l.geometry,h=e.get(l,f);if(s.get(h)!==c&&(e.update(h),s.set(h,c)),l.isInstancedMesh&&(l.hasEventListener("dispose",o)===!1&&l.addEventListener("dispose",o),s.get(l)!==c&&(t.update(l.instanceMatrix,i.ARRAY_BUFFER),l.instanceColor!==null&&t.update(l.instanceColor,i.ARRAY_BUFFER),s.set(l,c))),l.isSkinnedMesh){const d=l.skeleton;s.get(d)!==c&&(d.update(),s.set(d,c))}return h}function a(){s=new WeakMap}function o(l){const c=l.target;c.removeEventListener("dispose",o),t.remove(c.instanceMatrix),c.instanceColor!==null&&t.remove(c.instanceColor)}return{update:r,dispose:a}}const Wa=new Tt,Xa=new Ra(1,1),qa=new ea,Ya=new tl,Ka=new Ma,ja=[],$a=[],Ja=new Float32Array(16),Za=new Float32Array(9),Qa=new Float32Array(4);function Di(i,e,t){const n=i[0];if(n<=0||n>0)return i;const s=e*t;let r=ja[s];if(r===void 0&&(r=new Float32Array(s),ja[s]=r),e!==0){n.toArray(r,0);for(let a=1,o=0;a!==e;++a)o+=t,i[a].toArray(r,o)}return r}function vt(i,e){if(i.length!==e.length)return!1;for(let t=0,n=i.length;t<n;t++)if(i[t]!==e[t])return!1;return!0}function xt(i,e){for(let t=0,n=e.length;t<n;t++)i[t]=e[t]}function Cs(i,e){let t=$a[e];t===void 0&&(t=new Int32Array(e),$a[e]=t);for(let n=0;n!==e;++n)t[n]=i.allocateTextureUnit();return t}function ef(i,e){const t=this.cache;t[0]!==e&&(i.uniform1f(this.addr,e),t[0]=e)}function tf(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(vt(t,e))return;i.uniform2fv(this.addr,e),xt(t,e)}}function nf(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(i.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(vt(t,e))return;i.uniform3fv(this.addr,e),xt(t,e)}}function sf(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(vt(t,e))return;i.uniform4fv(this.addr,e),xt(t,e)}}function rf(i,e){const t=this.cache,n=e.elements;if(n===void 0){if(vt(t,e))return;i.uniformMatrix2fv(this.addr,!1,e),xt(t,e)}else{if(vt(t,n))return;Qa.set(n),i.uniformMatrix2fv(this.addr,!1,Qa),xt(t,n)}}function af(i,e){const t=this.cache,n=e.elements;if(n===void 0){if(vt(t,e))return;i.uniformMatrix3fv(this.addr,!1,e),xt(t,e)}else{if(vt(t,n))return;Za.set(n),i.uniformMatrix3fv(this.addr,!1,Za),xt(t,n)}}function of(i,e){const t=this.cache,n=e.elements;if(n===void 0){if(vt(t,e))return;i.uniformMatrix4fv(this.addr,!1,e),xt(t,e)}else{if(vt(t,n))return;Ja.set(n),i.uniformMatrix4fv(this.addr,!1,Ja),xt(t,n)}}function lf(i,e){const t=this.cache;t[0]!==e&&(i.uniform1i(this.addr,e),t[0]=e)}function cf(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(vt(t,e))return;i.uniform2iv(this.addr,e),xt(t,e)}}function hf(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(vt(t,e))return;i.uniform3iv(this.addr,e),xt(t,e)}}function ff(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(vt(t,e))return;i.uniform4iv(this.addr,e),xt(t,e)}}function df(i,e){const t=this.cache;t[0]!==e&&(i.uniform1ui(this.addr,e),t[0]=e)}function uf(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(vt(t,e))return;i.uniform2uiv(this.addr,e),xt(t,e)}}function pf(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(vt(t,e))return;i.uniform3uiv(this.addr,e),xt(t,e)}}function mf(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(vt(t,e))return;i.uniform4uiv(this.addr,e),xt(t,e)}}function gf(i,e,t){const n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?(Xa.compareFunction=515,r=Xa):r=Wa,t.setTexture2D(e||r,s)}function _f(i,e,t){const n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture3D(e||Ya,s)}function vf(i,e,t){const n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTextureCube(e||Ka,s)}function xf(i,e,t){const n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture2DArray(e||qa,s)}function Mf(i){switch(i){case 5126:return ef;case 35664:return tf;case 35665:return nf;case 35666:return sf;case 35674:return rf;case 35675:return af;case 35676:return of;case 5124:case 35670:return lf;case 35667:case 35671:return cf;case 35668:case 35672:return hf;case 35669:case 35673:return ff;case 5125:return df;case 36294:return uf;case 36295:return pf;case 36296:return mf;case 35678:case 36198:case 36298:case 36306:case 35682:return gf;case 35679:case 36299:case 36307:return _f;case 35680:case 36300:case 36308:case 36293:return vf;case 36289:case 36303:case 36311:case 36292:return xf}}function yf(i,e){i.uniform1fv(this.addr,e)}function Sf(i,e){const t=Di(e,this.size,2);i.uniform2fv(this.addr,t)}function bf(i,e){const t=Di(e,this.size,3);i.uniform3fv(this.addr,t)}function Ef(i,e){const t=Di(e,this.size,4);i.uniform4fv(this.addr,t)}function Tf(i,e){const t=Di(e,this.size,4);i.uniformMatrix2fv(this.addr,!1,t)}function Af(i,e){const t=Di(e,this.size,9);i.uniformMatrix3fv(this.addr,!1,t)}function wf(i,e){const t=Di(e,this.size,16);i.uniformMatrix4fv(this.addr,!1,t)}function Rf(i,e){i.uniform1iv(this.addr,e)}function Cf(i,e){i.uniform2iv(this.addr,e)}function Pf(i,e){i.uniform3iv(this.addr,e)}function Df(i,e){i.uniform4iv(this.addr,e)}function Lf(i,e){i.uniform1uiv(this.addr,e)}function If(i,e){i.uniform2uiv(this.addr,e)}function Uf(i,e){i.uniform3uiv(this.addr,e)}function Ff(i,e){i.uniform4uiv(this.addr,e)}function Nf(i,e,t){const n=this.cache,s=e.length,r=Cs(t,s);vt(n,r)||(i.uniform1iv(this.addr,r),xt(n,r));for(let a=0;a!==s;++a)t.setTexture2D(e[a]||Wa,r[a])}function Bf(i,e,t){const n=this.cache,s=e.length,r=Cs(t,s);vt(n,r)||(i.uniform1iv(this.addr,r),xt(n,r));for(let a=0;a!==s;++a)t.setTexture3D(e[a]||Ya,r[a])}function Of(i,e,t){const n=this.cache,s=e.length,r=Cs(t,s);vt(n,r)||(i.uniform1iv(this.addr,r),xt(n,r));for(let a=0;a!==s;++a)t.setTextureCube(e[a]||Ka,r[a])}function zf(i,e,t){const n=this.cache,s=e.length,r=Cs(t,s);vt(n,r)||(i.uniform1iv(this.addr,r),xt(n,r));for(let a=0;a!==s;++a)t.setTexture2DArray(e[a]||qa,r[a])}function kf(i){switch(i){case 5126:return yf;case 35664:return Sf;case 35665:return bf;case 35666:return Ef;case 35674:return Tf;case 35675:return Af;case 35676:return wf;case 5124:case 35670:return Rf;case 35667:case 35671:return Cf;case 35668:case 35672:return Pf;case 35669:case 35673:return Df;case 5125:return Lf;case 36294:return If;case 36295:return Uf;case 36296:return Ff;case 35678:case 36198:case 36298:case 36306:case 35682:return Nf;case 35679:case 36299:case 36307:return Bf;case 35680:case 36300:case 36308:case 36293:return Of;case 36289:case 36303:case 36311:case 36292:return zf}}class Gf{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=Mf(t.type)}}class Hf{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=kf(t.type)}}class Vf{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){const s=this.seq;for(let r=0,a=s.length;r!==a;++r){const o=s[r];o.setValue(e,t[o.id],n)}}}const Ar=/(\w+)(\])?(\[|\.)?/g;function eo(i,e){i.seq.push(e),i.map[e.id]=e}function Wf(i,e,t){const n=i.name,s=n.length;for(Ar.lastIndex=0;;){const r=Ar.exec(n),a=Ar.lastIndex;let o=r[1];const l=r[2]==="]",c=r[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===s){eo(t,c===void 0?new Gf(o,i,e):new Hf(o,i,e));break}else{let h=t.map[o];h===void 0&&(h=new Vf(o),eo(t,h)),t=h}}}class Ps{constructor(e,t){this.seq=[],this.map={};const n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let s=0;s<n;++s){const r=e.getActiveUniform(t,s),a=e.getUniformLocation(t,r.name);Wf(r,a,this)}}setValue(e,t,n,s){const r=this.map[t];r!==void 0&&r.setValue(e,n,s)}setOptional(e,t,n){const s=t[n];s!==void 0&&this.setValue(e,n,s)}static upload(e,t,n,s){for(let r=0,a=t.length;r!==a;++r){const o=t[r],l=n[o.id];l.needsUpdate!==!1&&o.setValue(e,l.value,s)}}static seqWithValue(e,t){const n=[];for(let s=0,r=e.length;s!==r;++s){const a=e[s];a.id in t&&n.push(a)}return n}}function to(i,e,t){const n=i.createShader(e);return i.shaderSource(n,t),i.compileShader(n),n}const Xf=37297;let qf=0;function Yf(i,e){const t=i.split(`
`),n=[],s=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let a=s;a<r;a++){const o=a+1;n.push(`${o===e?">":" "} ${o}: ${t[a]}`)}return n.join(`
`)}const no=new Fe;function Kf(i){Ze._getMatrix(no,Ze.workingColorSpace,i);const e=`mat3( ${no.elements.map(t=>t.toFixed(4))} )`;switch(Ze.getTransfer(i)){case ns:return[e,"LinearTransferOETF"];case st:return[e,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",i),[e,"LinearTransferOETF"]}}function io(i,e,t){const n=i.getShaderParameter(e,i.COMPILE_STATUS),s=i.getShaderInfoLog(e).trim();if(n&&s==="")return"";const r=/ERROR: 0:(\d+)/.exec(s);if(r){const a=parseInt(r[1]);return t.toUpperCase()+`

`+s+`

`+Yf(i.getShaderSource(e),a)}else return s}function jf(i,e){const t=Kf(e);return[`vec4 ${i}( vec4 value ) {`,`	return ${t[1]}( vec4( value.rgb * ${t[0]}, value.a ) );`,"}"].join(`
`)}function $f(i,e){let t;switch(e){case 1:t="Linear";break;case 2:t="Reinhard";break;case 3:t="Cineon";break;case 4:t="ACESFilmic";break;case 6:t="AgX";break;case 7:t="Neutral";break;case 5:t="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",e),t="Linear"}return"vec3 "+i+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}const Ds=new z;function Jf(){Ze.getLuminanceCoefficients(Ds);const i=Ds.x.toFixed(4),e=Ds.y.toFixed(4),t=Ds.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function Zf(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter($i).join(`
`)}function Qf(i){const e=[];for(const t in i){const n=i[t];n!==!1&&e.push("#define "+t+" "+n)}return e.join(`
`)}function ed(i,e){const t={},n=i.getProgramParameter(e,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){const r=i.getActiveAttrib(e,s),a=r.name;let o=1;r.type===i.FLOAT_MAT2&&(o=2),r.type===i.FLOAT_MAT3&&(o=3),r.type===i.FLOAT_MAT4&&(o=4),t[a]={type:r.type,location:i.getAttribLocation(e,a),locationSize:o}}return t}function $i(i){return i!==""}function so(i,e){const t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return i.replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows)}function ro(i,e){return i.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}const td=/^[ \t]*#include +<([\w\d./]+)>/gm;function wr(i){return i.replace(td,id)}const nd=new Map;function id(i,e){let t=Oe[e];if(t===void 0){const n=nd.get(e);if(n!==void 0)t=Oe[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',e,n);else throw new Error("Can not resolve #include <"+e+">")}return wr(t)}const sd=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function ao(i){return i.replace(sd,rd)}function rd(i,e,t,n){let s="";for(let r=parseInt(e);r<parseInt(t);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function oo(i){let e=`precision ${i.precision} float;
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
#define LOW_PRECISION`),e}function ad(i){let e="SHADOWMAP_TYPE_BASIC";return i.shadowMapType===1?e="SHADOWMAP_TYPE_PCF":i.shadowMapType===2?e="SHADOWMAP_TYPE_PCF_SOFT":i.shadowMapType===3&&(e="SHADOWMAP_TYPE_VSM"),e}function od(i){let e="ENVMAP_TYPE_CUBE";if(i.envMap)switch(i.envMapMode){case 301:case 302:e="ENVMAP_TYPE_CUBE";break;case 306:e="ENVMAP_TYPE_CUBE_UV";break}return e}function ld(i){let e="ENVMAP_MODE_REFLECTION";if(i.envMap)switch(i.envMapMode){case 302:e="ENVMAP_MODE_REFRACTION";break}return e}function cd(i){let e="ENVMAP_BLENDING_NONE";if(i.envMap)switch(i.combine){case 0:e="ENVMAP_BLENDING_MULTIPLY";break;case 1:e="ENVMAP_BLENDING_MIX";break;case 2:e="ENVMAP_BLENDING_ADD";break}return e}function hd(i){const e=i.envMapCubeUVHeight;if(e===null)return null;const t=Math.log2(e)-2,n=1/e;return{texelWidth:1/(3*Math.max(Math.pow(2,t),112)),texelHeight:n,maxMip:t}}function fd(i,e,t,n){const s=i.getContext(),r=t.defines;let a=t.vertexShader,o=t.fragmentShader;const l=ad(t),c=od(t),f=ld(t),h=cd(t),d=hd(t),p=Zf(t),_=Qf(r),g=s.createProgram();let m,u,b=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(m=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,_].filter($i).join(`
`),m.length>0&&(m+=`
`),u=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,_].filter($i).join(`
`),u.length>0&&(u+=`
`)):(m=[oo(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,_,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+f:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",t.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter($i).join(`
`),u=[oo(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,_,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+c:"",t.envMap?"#define "+f:"",t.envMap?"#define "+h:"",d?"#define CUBEUV_TEXEL_WIDTH "+d.texelWidth:"",d?"#define CUBEUV_TEXEL_HEIGHT "+d.texelHeight:"",d?"#define CUBEUV_MAX_MIP "+d.maxMip+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor||t.batchingColor?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",t.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==0?"#define TONE_MAPPING":"",t.toneMapping!==0?Oe.tonemapping_pars_fragment:"",t.toneMapping!==0?$f("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",Oe.colorspace_pars_fragment,jf("linearToOutputTexel",t.outputColorSpace),Jf(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter($i).join(`
`)),a=wr(a),a=so(a,t),a=ro(a,t),o=wr(o),o=so(o,t),o=ro(o,t),a=ao(a),o=ao(o),t.isRawShaderMaterial!==!0&&(b=`#version 300 es
`,m=[p,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+m,u=["#define varying in",t.glslVersion===jr?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===jr?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+u);const A=b+m+a,M=b+u+o,R=to(s,s.VERTEX_SHADER,A),S=to(s,s.FRAGMENT_SHADER,M);s.attachShader(g,R),s.attachShader(g,S),t.index0AttributeName!==void 0?s.bindAttribLocation(g,0,t.index0AttributeName):t.morphTargets===!0&&s.bindAttribLocation(g,0,"position"),s.linkProgram(g);function E(D){if(i.debug.checkShaderErrors){const F=s.getProgramInfoLog(g).trim(),O=s.getShaderInfoLog(R).trim(),q=s.getShaderInfoLog(S).trim();let N=!0,H=!0;if(s.getProgramParameter(g,s.LINK_STATUS)===!1)if(N=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,g,R,S);else{const se=io(s,R,"vertex"),W=io(s,S,"fragment");console.error("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(g,s.VALIDATE_STATUS)+`

Material Name: `+D.name+`
Material Type: `+D.type+`

Program Info Log: `+F+`
`+se+`
`+W)}else F!==""?console.warn("THREE.WebGLProgram: Program Info Log:",F):(O===""||q==="")&&(H=!1);H&&(D.diagnostics={runnable:N,programLog:F,vertexShader:{log:O,prefix:m},fragmentShader:{log:q,prefix:u}})}s.deleteShader(R),s.deleteShader(S),P=new Ps(s,g),x=ed(s,g)}let P;this.getUniforms=function(){return P===void 0&&E(this),P};let x;this.getAttributes=function(){return x===void 0&&E(this),x};let v=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return v===!1&&(v=s.getProgramParameter(g,Xf)),v},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(g),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=qf++,this.cacheKey=e,this.usedTimes=1,this.program=g,this.vertexShader=R,this.fragmentShader=S,this}let dd=0;class ud{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e){const t=e.vertexShader,n=e.fragmentShader,s=this._getShaderStage(t),r=this._getShaderStage(n),a=this._getShaderCacheForMaterial(e);return a.has(s)===!1&&(a.add(s),s.usedTimes++),a.has(r)===!1&&(a.add(r),r.usedTimes++),this}remove(e){const t=this.materialCache.get(e);for(const n of t)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderID(e){return this._getShaderStage(e.vertexShader).id}getFragmentShaderID(e){return this._getShaderStage(e.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){const t=this.materialCache;let n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){const t=this.shaderCache;let n=t.get(e);return n===void 0&&(n=new pd(e),t.set(e,n)),n}}class pd{constructor(e){this.id=dd++,this.code=e,this.usedTimes=0}}function md(i,e,t,n,s,r,a){const o=new Qs,l=new ud,c=new Set,f=[],h=s.logarithmicDepthBuffer,d=s.vertexTextures;let p=s.precision;const _={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function g(x){return c.add(x),x===0?"uv":`uv${x}`}function m(x,v,D,F,O){const q=F.fog,N=O.geometry,H=x.isMeshStandardMaterial?F.environment:null,se=(x.isMeshStandardMaterial?t:e).get(x.envMap||H),W=se&&se.mapping===306?se.image.height:null,G=_[x.type];x.precision!==null&&(p=s.getMaxPrecision(x.precision),p!==x.precision&&console.warn("THREE.WebGLProgram.getParameters:",x.precision,"not supported, using",p,"instead."));const ee=N.morphAttributes.position||N.morphAttributes.normal||N.morphAttributes.color,C=ee!==void 0?ee.length:0;let Q=0;N.morphAttributes.position!==void 0&&(Q=1),N.morphAttributes.normal!==void 0&&(Q=2),N.morphAttributes.color!==void 0&&(Q=3);let _e,j,J,pe;if(G){const it=dn[G];_e=it.vertexShader,j=it.fragmentShader}else _e=x.vertexShader,j=x.fragmentShader,l.update(x),J=l.getVertexShaderID(x),pe=l.getFragmentShaderID(x);const le=i.getRenderTarget(),Te=i.state.buffers.depth.getReversed(),Xe=O.isInstancedMesh===!0,I=O.isBatchedMesh===!0,be=!!x.map,Ue=!!x.matcap,ke=!!se,L=!!x.aoMap,Kt=!!x.lightMap,Ye=!!x.bumpMap,Ke=!!x.normalMap,we=!!x.displacementMap,ct=!!x.emissiveMap,Ae=!!x.metalnessMap,w=!!x.roughnessMap,y=x.anisotropy>0,V=x.clearcoat>0,te=x.dispersion>0,ie=x.iridescence>0,Z=x.sheen>0,Ee=x.transmission>0,ue=y&&!!x.anisotropyMap,xe=V&&!!x.clearcoatMap,$e=V&&!!x.clearcoatNormalMap,oe=V&&!!x.clearcoatRoughnessMap,Me=ie&&!!x.iridescenceMap,Pe=ie&&!!x.iridescenceThicknessMap,De=Z&&!!x.sheenColorMap,ye=Z&&!!x.sheenRoughnessMap,je=!!x.specularMap,Ge=!!x.specularColorMap,ot=!!x.specularIntensityMap,U=Ee&&!!x.transmissionMap,fe=Ee&&!!x.thicknessMap,$=!!x.gradientMap,ne=!!x.alphaMap,ge=x.alphaTest>0,me=!!x.alphaHash,Ne=!!x.extensions;let ft=0;x.toneMapped&&(le===null||le.isXRRenderTarget===!0)&&(ft=i.toneMapping);const Ct={shaderID:G,shaderType:x.type,shaderName:x.name,vertexShader:_e,fragmentShader:j,defines:x.defines,customVertexShaderID:J,customFragmentShaderID:pe,isRawShaderMaterial:x.isRawShaderMaterial===!0,glslVersion:x.glslVersion,precision:p,batching:I,batchingColor:I&&O._colorsTexture!==null,instancing:Xe,instancingColor:Xe&&O.instanceColor!==null,instancingMorph:Xe&&O.morphTexture!==null,supportsVertexTextures:d,outputColorSpace:le===null?i.outputColorSpace:le.isXRRenderTarget===!0?le.texture.colorSpace:li,alphaToCoverage:!!x.alphaToCoverage,map:be,matcap:Ue,envMap:ke,envMapMode:ke&&se.mapping,envMapCubeUVHeight:W,aoMap:L,lightMap:Kt,bumpMap:Ye,normalMap:Ke,displacementMap:d&&we,emissiveMap:ct,normalMapObjectSpace:Ke&&x.normalMapType===1,normalMapTangentSpace:Ke&&x.normalMapType===0,metalnessMap:Ae,roughnessMap:w,anisotropy:y,anisotropyMap:ue,clearcoat:V,clearcoatMap:xe,clearcoatNormalMap:$e,clearcoatRoughnessMap:oe,dispersion:te,iridescence:ie,iridescenceMap:Me,iridescenceThicknessMap:Pe,sheen:Z,sheenColorMap:De,sheenRoughnessMap:ye,specularMap:je,specularColorMap:Ge,specularIntensityMap:ot,transmission:Ee,transmissionMap:U,thicknessMap:fe,gradientMap:$,opaque:x.transparent===!1&&x.blending===1&&x.alphaToCoverage===!1,alphaMap:ne,alphaTest:ge,alphaHash:me,combine:x.combine,mapUv:be&&g(x.map.channel),aoMapUv:L&&g(x.aoMap.channel),lightMapUv:Kt&&g(x.lightMap.channel),bumpMapUv:Ye&&g(x.bumpMap.channel),normalMapUv:Ke&&g(x.normalMap.channel),displacementMapUv:we&&g(x.displacementMap.channel),emissiveMapUv:ct&&g(x.emissiveMap.channel),metalnessMapUv:Ae&&g(x.metalnessMap.channel),roughnessMapUv:w&&g(x.roughnessMap.channel),anisotropyMapUv:ue&&g(x.anisotropyMap.channel),clearcoatMapUv:xe&&g(x.clearcoatMap.channel),clearcoatNormalMapUv:$e&&g(x.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:oe&&g(x.clearcoatRoughnessMap.channel),iridescenceMapUv:Me&&g(x.iridescenceMap.channel),iridescenceThicknessMapUv:Pe&&g(x.iridescenceThicknessMap.channel),sheenColorMapUv:De&&g(x.sheenColorMap.channel),sheenRoughnessMapUv:ye&&g(x.sheenRoughnessMap.channel),specularMapUv:je&&g(x.specularMap.channel),specularColorMapUv:Ge&&g(x.specularColorMap.channel),specularIntensityMapUv:ot&&g(x.specularIntensityMap.channel),transmissionMapUv:U&&g(x.transmissionMap.channel),thicknessMapUv:fe&&g(x.thicknessMap.channel),alphaMapUv:ne&&g(x.alphaMap.channel),vertexTangents:!!N.attributes.tangent&&(Ke||y),vertexColors:x.vertexColors,vertexAlphas:x.vertexColors===!0&&!!N.attributes.color&&N.attributes.color.itemSize===4,pointsUvs:O.isPoints===!0&&!!N.attributes.uv&&(be||ne),fog:!!q,useFog:x.fog===!0,fogExp2:!!q&&q.isFogExp2,flatShading:x.flatShading===!0,sizeAttenuation:x.sizeAttenuation===!0,logarithmicDepthBuffer:h,reverseDepthBuffer:Te,skinning:O.isSkinnedMesh===!0,morphTargets:N.morphAttributes.position!==void 0,morphNormals:N.morphAttributes.normal!==void 0,morphColors:N.morphAttributes.color!==void 0,morphTargetsCount:C,morphTextureStride:Q,numDirLights:v.directional.length,numPointLights:v.point.length,numSpotLights:v.spot.length,numSpotLightMaps:v.spotLightMap.length,numRectAreaLights:v.rectArea.length,numHemiLights:v.hemi.length,numDirLightShadows:v.directionalShadowMap.length,numPointLightShadows:v.pointShadowMap.length,numSpotLightShadows:v.spotShadowMap.length,numSpotLightShadowsWithMaps:v.numSpotLightShadowsWithMaps,numLightProbes:v.numLightProbes,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:x.dithering,shadowMapEnabled:i.shadowMap.enabled&&D.length>0,shadowMapType:i.shadowMap.type,toneMapping:ft,decodeVideoTexture:be&&x.map.isVideoTexture===!0&&Ze.getTransfer(x.map.colorSpace)===st,decodeVideoTextureEmissive:ct&&x.emissiveMap.isVideoTexture===!0&&Ze.getTransfer(x.emissiveMap.colorSpace)===st,premultipliedAlpha:x.premultipliedAlpha,doubleSided:x.side===2,flipSided:x.side===1,useDepthPacking:x.depthPacking>=0,depthPacking:x.depthPacking||0,index0AttributeName:x.index0AttributeName,extensionClipCullDistance:Ne&&x.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Ne&&x.extensions.multiDraw===!0||I)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:x.customProgramCacheKey()};return Ct.vertexUv1s=c.has(1),Ct.vertexUv2s=c.has(2),Ct.vertexUv3s=c.has(3),c.clear(),Ct}function u(x){const v=[];if(x.shaderID?v.push(x.shaderID):(v.push(x.customVertexShaderID),v.push(x.customFragmentShaderID)),x.defines!==void 0)for(const D in x.defines)v.push(D),v.push(x.defines[D]);return x.isRawShaderMaterial===!1&&(b(v,x),A(v,x),v.push(i.outputColorSpace)),v.push(x.customProgramCacheKey),v.join()}function b(x,v){x.push(v.precision),x.push(v.outputColorSpace),x.push(v.envMapMode),x.push(v.envMapCubeUVHeight),x.push(v.mapUv),x.push(v.alphaMapUv),x.push(v.lightMapUv),x.push(v.aoMapUv),x.push(v.bumpMapUv),x.push(v.normalMapUv),x.push(v.displacementMapUv),x.push(v.emissiveMapUv),x.push(v.metalnessMapUv),x.push(v.roughnessMapUv),x.push(v.anisotropyMapUv),x.push(v.clearcoatMapUv),x.push(v.clearcoatNormalMapUv),x.push(v.clearcoatRoughnessMapUv),x.push(v.iridescenceMapUv),x.push(v.iridescenceThicknessMapUv),x.push(v.sheenColorMapUv),x.push(v.sheenRoughnessMapUv),x.push(v.specularMapUv),x.push(v.specularColorMapUv),x.push(v.specularIntensityMapUv),x.push(v.transmissionMapUv),x.push(v.thicknessMapUv),x.push(v.combine),x.push(v.fogExp2),x.push(v.sizeAttenuation),x.push(v.morphTargetsCount),x.push(v.morphAttributeCount),x.push(v.numDirLights),x.push(v.numPointLights),x.push(v.numSpotLights),x.push(v.numSpotLightMaps),x.push(v.numHemiLights),x.push(v.numRectAreaLights),x.push(v.numDirLightShadows),x.push(v.numPointLightShadows),x.push(v.numSpotLightShadows),x.push(v.numSpotLightShadowsWithMaps),x.push(v.numLightProbes),x.push(v.shadowMapType),x.push(v.toneMapping),x.push(v.numClippingPlanes),x.push(v.numClipIntersection),x.push(v.depthPacking)}function A(x,v){o.disableAll(),v.supportsVertexTextures&&o.enable(0),v.instancing&&o.enable(1),v.instancingColor&&o.enable(2),v.instancingMorph&&o.enable(3),v.matcap&&o.enable(4),v.envMap&&o.enable(5),v.normalMapObjectSpace&&o.enable(6),v.normalMapTangentSpace&&o.enable(7),v.clearcoat&&o.enable(8),v.iridescence&&o.enable(9),v.alphaTest&&o.enable(10),v.vertexColors&&o.enable(11),v.vertexAlphas&&o.enable(12),v.vertexUv1s&&o.enable(13),v.vertexUv2s&&o.enable(14),v.vertexUv3s&&o.enable(15),v.vertexTangents&&o.enable(16),v.anisotropy&&o.enable(17),v.alphaHash&&o.enable(18),v.batching&&o.enable(19),v.dispersion&&o.enable(20),v.batchingColor&&o.enable(21),x.push(o.mask),o.disableAll(),v.fog&&o.enable(0),v.useFog&&o.enable(1),v.flatShading&&o.enable(2),v.logarithmicDepthBuffer&&o.enable(3),v.reverseDepthBuffer&&o.enable(4),v.skinning&&o.enable(5),v.morphTargets&&o.enable(6),v.morphNormals&&o.enable(7),v.morphColors&&o.enable(8),v.premultipliedAlpha&&o.enable(9),v.shadowMapEnabled&&o.enable(10),v.doubleSided&&o.enable(11),v.flipSided&&o.enable(12),v.useDepthPacking&&o.enable(13),v.dithering&&o.enable(14),v.transmission&&o.enable(15),v.sheen&&o.enable(16),v.opaque&&o.enable(17),v.pointsUvs&&o.enable(18),v.decodeVideoTexture&&o.enable(19),v.decodeVideoTextureEmissive&&o.enable(20),v.alphaToCoverage&&o.enable(21),x.push(o.mask)}function M(x){const v=_[x.type];let D;if(v){const F=dn[v];D=pl.clone(F.uniforms)}else D=x.uniforms;return D}function R(x,v){let D;for(let F=0,O=f.length;F<O;F++){const q=f[F];if(q.cacheKey===v){D=q,++D.usedTimes;break}}return D===void 0&&(D=new fd(i,v,x,r),f.push(D)),D}function S(x){if(--x.usedTimes===0){const v=f.indexOf(x);f[v]=f[f.length-1],f.pop(),x.destroy()}}function E(x){l.remove(x)}function P(){l.dispose()}return{getParameters:m,getProgramCacheKey:u,getUniforms:M,acquireProgram:R,releaseProgram:S,releaseShaderCache:E,programs:f,dispose:P}}function gd(){let i=new WeakMap;function e(a){return i.has(a)}function t(a){let o=i.get(a);return o===void 0&&(o={},i.set(a,o)),o}function n(a){i.delete(a)}function s(a,o,l){i.get(a)[o]=l}function r(){i=new WeakMap}return{has:e,get:t,remove:n,update:s,dispose:r}}function _d(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.material.id!==e.material.id?i.material.id-e.material.id:i.z!==e.z?i.z-e.z:i.id-e.id}function lo(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.z!==e.z?e.z-i.z:i.id-e.id}function co(){const i=[];let e=0;const t=[],n=[],s=[];function r(){e=0,t.length=0,n.length=0,s.length=0}function a(h,d,p,_,g,m){let u=i[e];return u===void 0?(u={id:h.id,object:h,geometry:d,material:p,groupOrder:_,renderOrder:h.renderOrder,z:g,group:m},i[e]=u):(u.id=h.id,u.object=h,u.geometry=d,u.material=p,u.groupOrder=_,u.renderOrder=h.renderOrder,u.z=g,u.group=m),e++,u}function o(h,d,p,_,g,m){const u=a(h,d,p,_,g,m);p.transmission>0?n.push(u):p.transparent===!0?s.push(u):t.push(u)}function l(h,d,p,_,g,m){const u=a(h,d,p,_,g,m);p.transmission>0?n.unshift(u):p.transparent===!0?s.unshift(u):t.unshift(u)}function c(h,d){t.length>1&&t.sort(h||_d),n.length>1&&n.sort(d||lo),s.length>1&&s.sort(d||lo)}function f(){for(let h=e,d=i.length;h<d;h++){const p=i[h];if(p.id===null)break;p.id=null,p.object=null,p.geometry=null,p.material=null,p.group=null}}return{opaque:t,transmissive:n,transparent:s,init:r,push:o,unshift:l,finish:f,sort:c}}function vd(){let i=new WeakMap;function e(n,s){const r=i.get(n);let a;return r===void 0?(a=new co,i.set(n,[a])):s>=r.length?(a=new co,r.push(a)):a=r[s],a}function t(){i=new WeakMap}return{get:e,dispose:t}}function xd(){const i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"DirectionalLight":t={direction:new z,color:new Be};break;case"SpotLight":t={position:new z,direction:new z,color:new Be,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new z,color:new Be,distance:0,decay:0};break;case"HemisphereLight":t={direction:new z,skyColor:new Be,groundColor:new Be};break;case"RectAreaLight":t={color:new Be,position:new z,halfWidth:new z,halfHeight:new z};break}return i[e.id]=t,t}}}function Md(){const i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new We};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new We};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new We,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[e.id]=t,t}}}let yd=0;function Sd(i,e){return(e.castShadow?2:0)-(i.castShadow?2:0)+(e.map?1:0)-(i.map?1:0)}function bd(i){const e=new xd,t=Md(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)n.probe.push(new z);const s=new z,r=new at,a=new at;function o(c){let f=0,h=0,d=0;for(let x=0;x<9;x++)n.probe[x].set(0,0,0);let p=0,_=0,g=0,m=0,u=0,b=0,A=0,M=0,R=0,S=0,E=0;c.sort(Sd);for(let x=0,v=c.length;x<v;x++){const D=c[x],F=D.color,O=D.intensity,q=D.distance,N=D.shadow&&D.shadow.map?D.shadow.map.texture:null;if(D.isAmbientLight)f+=F.r*O,h+=F.g*O,d+=F.b*O;else if(D.isLightProbe){for(let H=0;H<9;H++)n.probe[H].addScaledVector(D.sh.coefficients[H],O);E++}else if(D.isDirectionalLight){const H=e.get(D);if(H.color.copy(D.color).multiplyScalar(D.intensity),D.castShadow){const se=D.shadow,W=t.get(D);W.shadowIntensity=se.intensity,W.shadowBias=se.bias,W.shadowNormalBias=se.normalBias,W.shadowRadius=se.radius,W.shadowMapSize=se.mapSize,n.directionalShadow[p]=W,n.directionalShadowMap[p]=N,n.directionalShadowMatrix[p]=D.shadow.matrix,b++}n.directional[p]=H,p++}else if(D.isSpotLight){const H=e.get(D);H.position.setFromMatrixPosition(D.matrixWorld),H.color.copy(F).multiplyScalar(O),H.distance=q,H.coneCos=Math.cos(D.angle),H.penumbraCos=Math.cos(D.angle*(1-D.penumbra)),H.decay=D.decay,n.spot[g]=H;const se=D.shadow;if(D.map&&(n.spotLightMap[R]=D.map,R++,se.updateMatrices(D),D.castShadow&&S++),n.spotLightMatrix[g]=se.matrix,D.castShadow){const W=t.get(D);W.shadowIntensity=se.intensity,W.shadowBias=se.bias,W.shadowNormalBias=se.normalBias,W.shadowRadius=se.radius,W.shadowMapSize=se.mapSize,n.spotShadow[g]=W,n.spotShadowMap[g]=N,M++}g++}else if(D.isRectAreaLight){const H=e.get(D);H.color.copy(F).multiplyScalar(O),H.halfWidth.set(D.width*.5,0,0),H.halfHeight.set(0,D.height*.5,0),n.rectArea[m]=H,m++}else if(D.isPointLight){const H=e.get(D);if(H.color.copy(D.color).multiplyScalar(D.intensity),H.distance=D.distance,H.decay=D.decay,D.castShadow){const se=D.shadow,W=t.get(D);W.shadowIntensity=se.intensity,W.shadowBias=se.bias,W.shadowNormalBias=se.normalBias,W.shadowRadius=se.radius,W.shadowMapSize=se.mapSize,W.shadowCameraNear=se.camera.near,W.shadowCameraFar=se.camera.far,n.pointShadow[_]=W,n.pointShadowMap[_]=N,n.pointShadowMatrix[_]=D.shadow.matrix,A++}n.point[_]=H,_++}else if(D.isHemisphereLight){const H=e.get(D);H.skyColor.copy(D.color).multiplyScalar(O),H.groundColor.copy(D.groundColor).multiplyScalar(O),n.hemi[u]=H,u++}}m>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=he.LTC_FLOAT_1,n.rectAreaLTC2=he.LTC_FLOAT_2):(n.rectAreaLTC1=he.LTC_HALF_1,n.rectAreaLTC2=he.LTC_HALF_2)),n.ambient[0]=f,n.ambient[1]=h,n.ambient[2]=d;const P=n.hash;(P.directionalLength!==p||P.pointLength!==_||P.spotLength!==g||P.rectAreaLength!==m||P.hemiLength!==u||P.numDirectionalShadows!==b||P.numPointShadows!==A||P.numSpotShadows!==M||P.numSpotMaps!==R||P.numLightProbes!==E)&&(n.directional.length=p,n.spot.length=g,n.rectArea.length=m,n.point.length=_,n.hemi.length=u,n.directionalShadow.length=b,n.directionalShadowMap.length=b,n.pointShadow.length=A,n.pointShadowMap.length=A,n.spotShadow.length=M,n.spotShadowMap.length=M,n.directionalShadowMatrix.length=b,n.pointShadowMatrix.length=A,n.spotLightMatrix.length=M+R-S,n.spotLightMap.length=R,n.numSpotLightShadowsWithMaps=S,n.numLightProbes=E,P.directionalLength=p,P.pointLength=_,P.spotLength=g,P.rectAreaLength=m,P.hemiLength=u,P.numDirectionalShadows=b,P.numPointShadows=A,P.numSpotShadows=M,P.numSpotMaps=R,P.numLightProbes=E,n.version=yd++)}function l(c,f){let h=0,d=0,p=0,_=0,g=0;const m=f.matrixWorldInverse;for(let u=0,b=c.length;u<b;u++){const A=c[u];if(A.isDirectionalLight){const M=n.directional[h];M.direction.setFromMatrixPosition(A.matrixWorld),s.setFromMatrixPosition(A.target.matrixWorld),M.direction.sub(s),M.direction.transformDirection(m),h++}else if(A.isSpotLight){const M=n.spot[p];M.position.setFromMatrixPosition(A.matrixWorld),M.position.applyMatrix4(m),M.direction.setFromMatrixPosition(A.matrixWorld),s.setFromMatrixPosition(A.target.matrixWorld),M.direction.sub(s),M.direction.transformDirection(m),p++}else if(A.isRectAreaLight){const M=n.rectArea[_];M.position.setFromMatrixPosition(A.matrixWorld),M.position.applyMatrix4(m),a.identity(),r.copy(A.matrixWorld),r.premultiply(m),a.extractRotation(r),M.halfWidth.set(A.width*.5,0,0),M.halfHeight.set(0,A.height*.5,0),M.halfWidth.applyMatrix4(a),M.halfHeight.applyMatrix4(a),_++}else if(A.isPointLight){const M=n.point[d];M.position.setFromMatrixPosition(A.matrixWorld),M.position.applyMatrix4(m),d++}else if(A.isHemisphereLight){const M=n.hemi[g];M.direction.setFromMatrixPosition(A.matrixWorld),M.direction.transformDirection(m),g++}}}return{setup:o,setupView:l,state:n}}function ho(i){const e=new bd(i),t=[],n=[];function s(f){c.camera=f,t.length=0,n.length=0}function r(f){t.push(f)}function a(f){n.push(f)}function o(){e.setup(t)}function l(f){e.setupView(t,f)}const c={lightsArray:t,shadowsArray:n,camera:null,lights:e,transmissionRenderTarget:{}};return{init:s,state:c,setupLights:o,setupLightsView:l,pushLight:r,pushShadow:a}}function Ed(i){let e=new WeakMap;function t(s,r=0){const a=e.get(s);let o;return a===void 0?(o=new ho(i),e.set(s,[o])):r>=a.length?(o=new ho(i),a.push(o)):o=a[r],o}function n(){e=new WeakMap}return{get:t,dispose:n}}const Td=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Ad=`uniform sampler2D shadow_pass;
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
}`;function wd(i,e,t){let n=new pr;const s=new We,r=new We,a=new rt,o=new wl({depthPacking:3201}),l=new Rl,c={},f=t.maxTextureSize,h={0:1,1:0,2:2},d=new bn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new We},radius:{value:4}},vertexShader:Td,fragmentShader:Ad}),p=d.clone();p.defines.HORIZONTAL_PASS=1;const _=new sn;_.setAttribute("position",new nn(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const g=new He(_,d),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=1;let u=this.type;this.render=function(S,E,P){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||S.length===0)return;const x=i.getRenderTarget(),v=i.getActiveCubeFace(),D=i.getActiveMipmapLevel(),F=i.state;F.setBlending(0),F.buffers.color.setClear(1,1,1,1),F.buffers.depth.setTest(!0),F.setScissorTest(!1);const O=u!==3&&this.type===3,q=u===3&&this.type!==3;for(let N=0,H=S.length;N<H;N++){const se=S[N],W=se.shadow;if(W===void 0){console.warn("THREE.WebGLShadowMap:",se,"has no shadow.");continue}if(W.autoUpdate===!1&&W.needsUpdate===!1)continue;s.copy(W.mapSize);const G=W.getFrameExtents();if(s.multiply(G),r.copy(W.mapSize),(s.x>f||s.y>f)&&(s.x>f&&(r.x=Math.floor(f/G.x),s.x=r.x*G.x,W.mapSize.x=r.x),s.y>f&&(r.y=Math.floor(f/G.y),s.y=r.y*G.y,W.mapSize.y=r.y)),W.map===null||O===!0||q===!0){const C=this.type!==3?{minFilter:1003,magFilter:1003}:{};W.map!==null&&W.map.dispose(),W.map=new Ln(s.x,s.y,C),W.map.texture.name=se.name+".shadowMap",W.camera.updateProjectionMatrix()}i.setRenderTarget(W.map),i.clear();const ee=W.getViewportCount();for(let C=0;C<ee;C++){const Q=W.getViewport(C);a.set(r.x*Q.x,r.y*Q.y,r.x*Q.z,r.y*Q.w),F.viewport(a),W.updateMatrices(se,C),n=W.getFrustum(),M(E,P,W.camera,se,this.type)}W.isPointLightShadow!==!0&&this.type===3&&b(W,P),W.needsUpdate=!1}u=this.type,m.needsUpdate=!1,i.setRenderTarget(x,v,D)};function b(S,E){const P=e.update(g);d.defines.VSM_SAMPLES!==S.blurSamples&&(d.defines.VSM_SAMPLES=S.blurSamples,p.defines.VSM_SAMPLES=S.blurSamples,d.needsUpdate=!0,p.needsUpdate=!0),S.mapPass===null&&(S.mapPass=new Ln(s.x,s.y)),d.uniforms.shadow_pass.value=S.map.texture,d.uniforms.resolution.value=S.mapSize,d.uniforms.radius.value=S.radius,i.setRenderTarget(S.mapPass),i.clear(),i.renderBufferDirect(E,null,P,d,g,null),p.uniforms.shadow_pass.value=S.mapPass.texture,p.uniforms.resolution.value=S.mapSize,p.uniforms.radius.value=S.radius,i.setRenderTarget(S.map),i.clear(),i.renderBufferDirect(E,null,P,p,g,null)}function A(S,E,P,x){let v=null;const D=P.isPointLight===!0?S.customDistanceMaterial:S.customDepthMaterial;if(D!==void 0)v=D;else if(v=P.isPointLight===!0?l:o,i.localClippingEnabled&&E.clipShadows===!0&&Array.isArray(E.clippingPlanes)&&E.clippingPlanes.length!==0||E.displacementMap&&E.displacementScale!==0||E.alphaMap&&E.alphaTest>0||E.map&&E.alphaTest>0){const F=v.uuid,O=E.uuid;let q=c[F];q===void 0&&(q={},c[F]=q);let N=q[O];N===void 0&&(N=v.clone(),q[O]=N,E.addEventListener("dispose",R)),v=N}if(v.visible=E.visible,v.wireframe=E.wireframe,x===3?v.side=E.shadowSide!==null?E.shadowSide:E.side:v.side=E.shadowSide!==null?E.shadowSide:h[E.side],v.alphaMap=E.alphaMap,v.alphaTest=E.alphaTest,v.map=E.map,v.clipShadows=E.clipShadows,v.clippingPlanes=E.clippingPlanes,v.clipIntersection=E.clipIntersection,v.displacementMap=E.displacementMap,v.displacementScale=E.displacementScale,v.displacementBias=E.displacementBias,v.wireframeLinewidth=E.wireframeLinewidth,v.linewidth=E.linewidth,P.isPointLight===!0&&v.isMeshDistanceMaterial===!0){const F=i.properties.get(v);F.light=P}return v}function M(S,E,P,x,v){if(S.visible===!1)return;if(S.layers.test(E.layers)&&(S.isMesh||S.isLine||S.isPoints)&&(S.castShadow||S.receiveShadow&&v===3)&&(!S.frustumCulled||n.intersectsObject(S))){S.modelViewMatrix.multiplyMatrices(P.matrixWorldInverse,S.matrixWorld);const O=e.update(S),q=S.material;if(Array.isArray(q)){const N=O.groups;for(let H=0,se=N.length;H<se;H++){const W=N[H],G=q[W.materialIndex];if(G&&G.visible){const ee=A(S,G,x,v);S.onBeforeShadow(i,S,E,P,O,ee,W),i.renderBufferDirect(P,null,O,ee,S,W),S.onAfterShadow(i,S,E,P,O,ee,W)}}}else if(q.visible){const N=A(S,q,x,v);S.onBeforeShadow(i,S,E,P,O,N,null),i.renderBufferDirect(P,null,O,N,S,null),S.onAfterShadow(i,S,E,P,O,N,null)}}const F=S.children;for(let O=0,q=F.length;O<q;O++)M(F[O],E,P,x,v)}function R(S){S.target.removeEventListener("dispose",R);for(const P in c){const x=c[P],v=S.target.uuid;v in x&&(x[v].dispose(),delete x[v])}}}const Rd={0:1,2:6,4:7,3:5,1:0,6:2,7:4,5:3};function Cd(i,e){function t(){let U=!1;const fe=new rt;let $=null;const ne=new rt(0,0,0,0);return{setMask:function(ge){$!==ge&&!U&&(i.colorMask(ge,ge,ge,ge),$=ge)},setLocked:function(ge){U=ge},setClear:function(ge,me,Ne,ft,Ct){Ct===!0&&(ge*=ft,me*=ft,Ne*=ft),fe.set(ge,me,Ne,ft),ne.equals(fe)===!1&&(i.clearColor(ge,me,Ne,ft),ne.copy(fe))},reset:function(){U=!1,$=null,ne.set(-1,0,0,0)}}}function n(){let U=!1,fe=!1,$=null,ne=null,ge=null;return{setReversed:function(me){if(fe!==me){const Ne=e.get("EXT_clip_control");fe?Ne.clipControlEXT(Ne.LOWER_LEFT_EXT,Ne.ZERO_TO_ONE_EXT):Ne.clipControlEXT(Ne.LOWER_LEFT_EXT,Ne.NEGATIVE_ONE_TO_ONE_EXT);const ft=ge;ge=null,this.setClear(ft)}fe=me},getReversed:function(){return fe},setTest:function(me){me?le(i.DEPTH_TEST):Te(i.DEPTH_TEST)},setMask:function(me){$!==me&&!U&&(i.depthMask(me),$=me)},setFunc:function(me){if(fe&&(me=Rd[me]),ne!==me){switch(me){case 0:i.depthFunc(i.NEVER);break;case 1:i.depthFunc(i.ALWAYS);break;case 2:i.depthFunc(i.LESS);break;case 3:i.depthFunc(i.LEQUAL);break;case 4:i.depthFunc(i.EQUAL);break;case 5:i.depthFunc(i.GEQUAL);break;case 6:i.depthFunc(i.GREATER);break;case 7:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}ne=me}},setLocked:function(me){U=me},setClear:function(me){ge!==me&&(fe&&(me=1-me),i.clearDepth(me),ge=me)},reset:function(){U=!1,$=null,ne=null,ge=null,fe=!1}}}function s(){let U=!1,fe=null,$=null,ne=null,ge=null,me=null,Ne=null,ft=null,Ct=null;return{setTest:function(it){U||(it?le(i.STENCIL_TEST):Te(i.STENCIL_TEST))},setMask:function(it){fe!==it&&!U&&(i.stencilMask(it),fe=it)},setFunc:function(it,cn,Pn){($!==it||ne!==cn||ge!==Pn)&&(i.stencilFunc(it,cn,Pn),$=it,ne=cn,ge=Pn)},setOp:function(it,cn,Pn){(me!==it||Ne!==cn||ft!==Pn)&&(i.stencilOp(it,cn,Pn),me=it,Ne=cn,ft=Pn)},setLocked:function(it){U=it},setClear:function(it){Ct!==it&&(i.clearStencil(it),Ct=it)},reset:function(){U=!1,fe=null,$=null,ne=null,ge=null,me=null,Ne=null,ft=null,Ct=null}}}const r=new t,a=new n,o=new s,l=new WeakMap,c=new WeakMap;let f={},h={},d=new WeakMap,p=[],_=null,g=!1,m=null,u=null,b=null,A=null,M=null,R=null,S=null,E=new Be(0,0,0),P=0,x=!1,v=null,D=null,F=null,O=null,q=null;const N=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let H=!1,se=0;const W=i.getParameter(i.VERSION);W.indexOf("WebGL")!==-1?(se=parseFloat(/^WebGL (\d)/.exec(W)[1]),H=se>=1):W.indexOf("OpenGL ES")!==-1&&(se=parseFloat(/^OpenGL ES (\d)/.exec(W)[1]),H=se>=2);let G=null,ee={};const C=i.getParameter(i.SCISSOR_BOX),Q=i.getParameter(i.VIEWPORT),_e=new rt().fromArray(C),j=new rt().fromArray(Q);function J(U,fe,$,ne){const ge=new Uint8Array(4),me=i.createTexture();i.bindTexture(U,me),i.texParameteri(U,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(U,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let Ne=0;Ne<$;Ne++)U===i.TEXTURE_3D||U===i.TEXTURE_2D_ARRAY?i.texImage3D(fe,0,i.RGBA,1,1,ne,0,i.RGBA,i.UNSIGNED_BYTE,ge):i.texImage2D(fe+Ne,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,ge);return me}const pe={};pe[i.TEXTURE_2D]=J(i.TEXTURE_2D,i.TEXTURE_2D,1),pe[i.TEXTURE_CUBE_MAP]=J(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),pe[i.TEXTURE_2D_ARRAY]=J(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),pe[i.TEXTURE_3D]=J(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),le(i.DEPTH_TEST),a.setFunc(3),Ye(!1),Ke(1),le(i.CULL_FACE),L(0);function le(U){f[U]!==!0&&(i.enable(U),f[U]=!0)}function Te(U){f[U]!==!1&&(i.disable(U),f[U]=!1)}function Xe(U,fe){return h[U]!==fe?(i.bindFramebuffer(U,fe),h[U]=fe,U===i.DRAW_FRAMEBUFFER&&(h[i.FRAMEBUFFER]=fe),U===i.FRAMEBUFFER&&(h[i.DRAW_FRAMEBUFFER]=fe),!0):!1}function I(U,fe){let $=p,ne=!1;if(U){$=d.get(fe),$===void 0&&($=[],d.set(fe,$));const ge=U.textures;if($.length!==ge.length||$[0]!==i.COLOR_ATTACHMENT0){for(let me=0,Ne=ge.length;me<Ne;me++)$[me]=i.COLOR_ATTACHMENT0+me;$.length=ge.length,ne=!0}}else $[0]!==i.BACK&&($[0]=i.BACK,ne=!0);ne&&i.drawBuffers($)}function be(U){return _!==U?(i.useProgram(U),_=U,!0):!1}const Ue={100:i.FUNC_ADD,101:i.FUNC_SUBTRACT,102:i.FUNC_REVERSE_SUBTRACT};Ue[103]=i.MIN,Ue[104]=i.MAX;const ke={200:i.ZERO,201:i.ONE,202:i.SRC_COLOR,204:i.SRC_ALPHA,210:i.SRC_ALPHA_SATURATE,208:i.DST_COLOR,206:i.DST_ALPHA,203:i.ONE_MINUS_SRC_COLOR,205:i.ONE_MINUS_SRC_ALPHA,209:i.ONE_MINUS_DST_COLOR,207:i.ONE_MINUS_DST_ALPHA,211:i.CONSTANT_COLOR,212:i.ONE_MINUS_CONSTANT_COLOR,213:i.CONSTANT_ALPHA,214:i.ONE_MINUS_CONSTANT_ALPHA};function L(U,fe,$,ne,ge,me,Ne,ft,Ct,it){if(U===0){g===!0&&(Te(i.BLEND),g=!1);return}if(g===!1&&(le(i.BLEND),g=!0),U!==5){if(U!==m||it!==x){if((u!==100||M!==100)&&(i.blendEquation(i.FUNC_ADD),u=100,M=100),it)switch(U){case 1:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case 2:i.blendFunc(i.ONE,i.ONE);break;case 3:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case 4:i.blendFuncSeparate(i.ZERO,i.SRC_COLOR,i.ZERO,i.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",U);break}else switch(U){case 1:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case 2:i.blendFunc(i.SRC_ALPHA,i.ONE);break;case 3:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case 4:i.blendFunc(i.ZERO,i.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",U);break}b=null,A=null,R=null,S=null,E.set(0,0,0),P=0,m=U,x=it}return}ge=ge||fe,me=me||$,Ne=Ne||ne,(fe!==u||ge!==M)&&(i.blendEquationSeparate(Ue[fe],Ue[ge]),u=fe,M=ge),($!==b||ne!==A||me!==R||Ne!==S)&&(i.blendFuncSeparate(ke[$],ke[ne],ke[me],ke[Ne]),b=$,A=ne,R=me,S=Ne),(ft.equals(E)===!1||Ct!==P)&&(i.blendColor(ft.r,ft.g,ft.b,Ct),E.copy(ft),P=Ct),m=U,x=!1}function Kt(U,fe){U.side===2?Te(i.CULL_FACE):le(i.CULL_FACE);let $=U.side===1;fe&&($=!$),Ye($),U.blending===1&&U.transparent===!1?L(0):L(U.blending,U.blendEquation,U.blendSrc,U.blendDst,U.blendEquationAlpha,U.blendSrcAlpha,U.blendDstAlpha,U.blendColor,U.blendAlpha,U.premultipliedAlpha),a.setFunc(U.depthFunc),a.setTest(U.depthTest),a.setMask(U.depthWrite),r.setMask(U.colorWrite);const ne=U.stencilWrite;o.setTest(ne),ne&&(o.setMask(U.stencilWriteMask),o.setFunc(U.stencilFunc,U.stencilRef,U.stencilFuncMask),o.setOp(U.stencilFail,U.stencilZFail,U.stencilZPass)),ct(U.polygonOffset,U.polygonOffsetFactor,U.polygonOffsetUnits),U.alphaToCoverage===!0?le(i.SAMPLE_ALPHA_TO_COVERAGE):Te(i.SAMPLE_ALPHA_TO_COVERAGE)}function Ye(U){v!==U&&(U?i.frontFace(i.CW):i.frontFace(i.CCW),v=U)}function Ke(U){U!==0?(le(i.CULL_FACE),U!==D&&(U===1?i.cullFace(i.BACK):U===2?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):Te(i.CULL_FACE),D=U}function we(U){U!==F&&(H&&i.lineWidth(U),F=U)}function ct(U,fe,$){U?(le(i.POLYGON_OFFSET_FILL),(O!==fe||q!==$)&&(i.polygonOffset(fe,$),O=fe,q=$)):Te(i.POLYGON_OFFSET_FILL)}function Ae(U){U?le(i.SCISSOR_TEST):Te(i.SCISSOR_TEST)}function w(U){U===void 0&&(U=i.TEXTURE0+N-1),G!==U&&(i.activeTexture(U),G=U)}function y(U,fe,$){$===void 0&&(G===null?$=i.TEXTURE0+N-1:$=G);let ne=ee[$];ne===void 0&&(ne={type:void 0,texture:void 0},ee[$]=ne),(ne.type!==U||ne.texture!==fe)&&(G!==$&&(i.activeTexture($),G=$),i.bindTexture(U,fe||pe[U]),ne.type=U,ne.texture=fe)}function V(){const U=ee[G];U!==void 0&&U.type!==void 0&&(i.bindTexture(U.type,null),U.type=void 0,U.texture=void 0)}function te(){try{i.compressedTexImage2D(...arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function ie(){try{i.compressedTexImage3D(...arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function Z(){try{i.texSubImage2D(...arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function Ee(){try{i.texSubImage3D(...arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function ue(){try{i.compressedTexSubImage2D(...arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function xe(){try{i.compressedTexSubImage3D(...arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function $e(){try{i.texStorage2D(...arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function oe(){try{i.texStorage3D(...arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function Me(){try{i.texImage2D(...arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function Pe(){try{i.texImage3D(...arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function De(U){_e.equals(U)===!1&&(i.scissor(U.x,U.y,U.z,U.w),_e.copy(U))}function ye(U){j.equals(U)===!1&&(i.viewport(U.x,U.y,U.z,U.w),j.copy(U))}function je(U,fe){let $=c.get(fe);$===void 0&&($=new WeakMap,c.set(fe,$));let ne=$.get(U);ne===void 0&&(ne=i.getUniformBlockIndex(fe,U.name),$.set(U,ne))}function Ge(U,fe){const ne=c.get(fe).get(U);l.get(fe)!==ne&&(i.uniformBlockBinding(fe,ne,U.__bindingPointIndex),l.set(fe,ne))}function ot(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),a.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),f={},G=null,ee={},h={},d=new WeakMap,p=[],_=null,g=!1,m=null,u=null,b=null,A=null,M=null,R=null,S=null,E=new Be(0,0,0),P=0,x=!1,v=null,D=null,F=null,O=null,q=null,_e.set(0,0,i.canvas.width,i.canvas.height),j.set(0,0,i.canvas.width,i.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:le,disable:Te,bindFramebuffer:Xe,drawBuffers:I,useProgram:be,setBlending:L,setMaterial:Kt,setFlipSided:Ye,setCullFace:Ke,setLineWidth:we,setPolygonOffset:ct,setScissorTest:Ae,activeTexture:w,bindTexture:y,unbindTexture:V,compressedTexImage2D:te,compressedTexImage3D:ie,texImage2D:Me,texImage3D:Pe,updateUBOMapping:je,uniformBlockBinding:Ge,texStorage2D:$e,texStorage3D:oe,texSubImage2D:Z,texSubImage3D:Ee,compressedTexSubImage2D:ue,compressedTexSubImage3D:xe,scissor:De,viewport:ye,reset:ot}}function Pd(i,e,t,n,s,r,a){const o=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new We,f=new WeakMap;let h;const d=new WeakMap;let p=!1;try{p=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function _(w,y){return p?new OffscreenCanvas(w,y):is("canvas")}function g(w,y,V){let te=1;const ie=Ae(w);if((ie.width>V||ie.height>V)&&(te=V/Math.max(ie.width,ie.height)),te<1)if(typeof HTMLImageElement<"u"&&w instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&w instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&w instanceof ImageBitmap||typeof VideoFrame<"u"&&w instanceof VideoFrame){const Z=Math.floor(te*ie.width),Ee=Math.floor(te*ie.height);h===void 0&&(h=_(Z,Ee));const ue=y?_(Z,Ee):h;return ue.width=Z,ue.height=Ee,ue.getContext("2d").drawImage(w,0,0,Z,Ee),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+ie.width+"x"+ie.height+") to ("+Z+"x"+Ee+")."),ue}else return"data"in w&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+ie.width+"x"+ie.height+")."),w;return w}function m(w){return w.generateMipmaps}function u(w){i.generateMipmap(w)}function b(w){return w.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:w.isWebGL3DRenderTarget?i.TEXTURE_3D:w.isWebGLArrayRenderTarget||w.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function A(w,y,V,te,ie=!1){if(w!==null){if(i[w]!==void 0)return i[w];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+w+"'")}let Z=y;if(y===i.RED&&(V===i.FLOAT&&(Z=i.R32F),V===i.HALF_FLOAT&&(Z=i.R16F),V===i.UNSIGNED_BYTE&&(Z=i.R8)),y===i.RED_INTEGER&&(V===i.UNSIGNED_BYTE&&(Z=i.R8UI),V===i.UNSIGNED_SHORT&&(Z=i.R16UI),V===i.UNSIGNED_INT&&(Z=i.R32UI),V===i.BYTE&&(Z=i.R8I),V===i.SHORT&&(Z=i.R16I),V===i.INT&&(Z=i.R32I)),y===i.RG&&(V===i.FLOAT&&(Z=i.RG32F),V===i.HALF_FLOAT&&(Z=i.RG16F),V===i.UNSIGNED_BYTE&&(Z=i.RG8)),y===i.RG_INTEGER&&(V===i.UNSIGNED_BYTE&&(Z=i.RG8UI),V===i.UNSIGNED_SHORT&&(Z=i.RG16UI),V===i.UNSIGNED_INT&&(Z=i.RG32UI),V===i.BYTE&&(Z=i.RG8I),V===i.SHORT&&(Z=i.RG16I),V===i.INT&&(Z=i.RG32I)),y===i.RGB_INTEGER&&(V===i.UNSIGNED_BYTE&&(Z=i.RGB8UI),V===i.UNSIGNED_SHORT&&(Z=i.RGB16UI),V===i.UNSIGNED_INT&&(Z=i.RGB32UI),V===i.BYTE&&(Z=i.RGB8I),V===i.SHORT&&(Z=i.RGB16I),V===i.INT&&(Z=i.RGB32I)),y===i.RGBA_INTEGER&&(V===i.UNSIGNED_BYTE&&(Z=i.RGBA8UI),V===i.UNSIGNED_SHORT&&(Z=i.RGBA16UI),V===i.UNSIGNED_INT&&(Z=i.RGBA32UI),V===i.BYTE&&(Z=i.RGBA8I),V===i.SHORT&&(Z=i.RGBA16I),V===i.INT&&(Z=i.RGBA32I)),y===i.RGB&&V===i.UNSIGNED_INT_5_9_9_9_REV&&(Z=i.RGB9_E5),y===i.RGBA){const Ee=ie?ns:Ze.getTransfer(te);V===i.FLOAT&&(Z=i.RGBA32F),V===i.HALF_FLOAT&&(Z=i.RGBA16F),V===i.UNSIGNED_BYTE&&(Z=Ee===st?i.SRGB8_ALPHA8:i.RGBA8),V===i.UNSIGNED_SHORT_4_4_4_4&&(Z=i.RGBA4),V===i.UNSIGNED_SHORT_5_5_5_1&&(Z=i.RGB5_A1)}return(Z===i.R16F||Z===i.R32F||Z===i.RG16F||Z===i.RG32F||Z===i.RGBA16F||Z===i.RGBA32F)&&e.get("EXT_color_buffer_float"),Z}function M(w,y){let V;return w?y===null||y===1014||y===1020?V=i.DEPTH24_STENCIL8:y===1015?V=i.DEPTH32F_STENCIL8:y===1012&&(V=i.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):y===null||y===1014||y===1020?V=i.DEPTH_COMPONENT24:y===1015?V=i.DEPTH_COMPONENT32F:y===1012&&(V=i.DEPTH_COMPONENT16),V}function R(w,y){return m(w)===!0||w.isFramebufferTexture&&w.minFilter!==1003&&w.minFilter!==1006?Math.log2(Math.max(y.width,y.height))+1:w.mipmaps!==void 0&&w.mipmaps.length>0?w.mipmaps.length:w.isCompressedTexture&&Array.isArray(w.image)?y.mipmaps.length:1}function S(w){const y=w.target;y.removeEventListener("dispose",S),P(y),y.isVideoTexture&&f.delete(y)}function E(w){const y=w.target;y.removeEventListener("dispose",E),v(y)}function P(w){const y=n.get(w);if(y.__webglInit===void 0)return;const V=w.source,te=d.get(V);if(te){const ie=te[y.__cacheKey];ie.usedTimes--,ie.usedTimes===0&&x(w),Object.keys(te).length===0&&d.delete(V)}n.remove(w)}function x(w){const y=n.get(w);i.deleteTexture(y.__webglTexture);const V=w.source,te=d.get(V);delete te[y.__cacheKey],a.memory.textures--}function v(w){const y=n.get(w);if(w.depthTexture&&(w.depthTexture.dispose(),n.remove(w.depthTexture)),w.isWebGLCubeRenderTarget)for(let te=0;te<6;te++){if(Array.isArray(y.__webglFramebuffer[te]))for(let ie=0;ie<y.__webglFramebuffer[te].length;ie++)i.deleteFramebuffer(y.__webglFramebuffer[te][ie]);else i.deleteFramebuffer(y.__webglFramebuffer[te]);y.__webglDepthbuffer&&i.deleteRenderbuffer(y.__webglDepthbuffer[te])}else{if(Array.isArray(y.__webglFramebuffer))for(let te=0;te<y.__webglFramebuffer.length;te++)i.deleteFramebuffer(y.__webglFramebuffer[te]);else i.deleteFramebuffer(y.__webglFramebuffer);if(y.__webglDepthbuffer&&i.deleteRenderbuffer(y.__webglDepthbuffer),y.__webglMultisampledFramebuffer&&i.deleteFramebuffer(y.__webglMultisampledFramebuffer),y.__webglColorRenderbuffer)for(let te=0;te<y.__webglColorRenderbuffer.length;te++)y.__webglColorRenderbuffer[te]&&i.deleteRenderbuffer(y.__webglColorRenderbuffer[te]);y.__webglDepthRenderbuffer&&i.deleteRenderbuffer(y.__webglDepthRenderbuffer)}const V=w.textures;for(let te=0,ie=V.length;te<ie;te++){const Z=n.get(V[te]);Z.__webglTexture&&(i.deleteTexture(Z.__webglTexture),a.memory.textures--),n.remove(V[te])}n.remove(w)}let D=0;function F(){D=0}function O(){const w=D;return w>=s.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+w+" texture units while this GPU supports only "+s.maxTextures),D+=1,w}function q(w){const y=[];return y.push(w.wrapS),y.push(w.wrapT),y.push(w.wrapR||0),y.push(w.magFilter),y.push(w.minFilter),y.push(w.anisotropy),y.push(w.internalFormat),y.push(w.format),y.push(w.type),y.push(w.generateMipmaps),y.push(w.premultiplyAlpha),y.push(w.flipY),y.push(w.unpackAlignment),y.push(w.colorSpace),y.join()}function N(w,y){const V=n.get(w);if(w.isVideoTexture&&we(w),w.isRenderTargetTexture===!1&&w.version>0&&V.__version!==w.version){const te=w.image;if(te===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(te.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{j(V,w,y);return}}t.bindTexture(i.TEXTURE_2D,V.__webglTexture,i.TEXTURE0+y)}function H(w,y){const V=n.get(w);if(w.version>0&&V.__version!==w.version){j(V,w,y);return}t.bindTexture(i.TEXTURE_2D_ARRAY,V.__webglTexture,i.TEXTURE0+y)}function se(w,y){const V=n.get(w);if(w.version>0&&V.__version!==w.version){j(V,w,y);return}t.bindTexture(i.TEXTURE_3D,V.__webglTexture,i.TEXTURE0+y)}function W(w,y){const V=n.get(w);if(w.version>0&&V.__version!==w.version){J(V,w,y);return}t.bindTexture(i.TEXTURE_CUBE_MAP,V.__webglTexture,i.TEXTURE0+y)}const G={1e3:i.REPEAT,1001:i.CLAMP_TO_EDGE,1002:i.MIRRORED_REPEAT},ee={1003:i.NEAREST,1004:i.NEAREST_MIPMAP_NEAREST,1005:i.NEAREST_MIPMAP_LINEAR,1006:i.LINEAR,1007:i.LINEAR_MIPMAP_NEAREST,1008:i.LINEAR_MIPMAP_LINEAR},C={512:i.NEVER,519:i.ALWAYS,513:i.LESS,515:i.LEQUAL,514:i.EQUAL,518:i.GEQUAL,516:i.GREATER,517:i.NOTEQUAL};function Q(w,y){if(y.type===1015&&e.has("OES_texture_float_linear")===!1&&(y.magFilter===1006||y.magFilter===1007||y.magFilter===1005||y.magFilter===1008||y.minFilter===1006||y.minFilter===1007||y.minFilter===1005||y.minFilter===1008)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(w,i.TEXTURE_WRAP_S,G[y.wrapS]),i.texParameteri(w,i.TEXTURE_WRAP_T,G[y.wrapT]),(w===i.TEXTURE_3D||w===i.TEXTURE_2D_ARRAY)&&i.texParameteri(w,i.TEXTURE_WRAP_R,G[y.wrapR]),i.texParameteri(w,i.TEXTURE_MAG_FILTER,ee[y.magFilter]),i.texParameteri(w,i.TEXTURE_MIN_FILTER,ee[y.minFilter]),y.compareFunction&&(i.texParameteri(w,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(w,i.TEXTURE_COMPARE_FUNC,C[y.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(y.magFilter===1003||y.minFilter!==1005&&y.minFilter!==1008||y.type===1015&&e.has("OES_texture_float_linear")===!1)return;if(y.anisotropy>1||n.get(y).__currentAnisotropy){const V=e.get("EXT_texture_filter_anisotropic");i.texParameterf(w,V.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(y.anisotropy,s.getMaxAnisotropy())),n.get(y).__currentAnisotropy=y.anisotropy}}}function _e(w,y){let V=!1;w.__webglInit===void 0&&(w.__webglInit=!0,y.addEventListener("dispose",S));const te=y.source;let ie=d.get(te);ie===void 0&&(ie={},d.set(te,ie));const Z=q(y);if(Z!==w.__cacheKey){ie[Z]===void 0&&(ie[Z]={texture:i.createTexture(),usedTimes:0},a.memory.textures++,V=!0),ie[Z].usedTimes++;const Ee=ie[w.__cacheKey];Ee!==void 0&&(ie[w.__cacheKey].usedTimes--,Ee.usedTimes===0&&x(y)),w.__cacheKey=Z,w.__webglTexture=ie[Z].texture}return V}function j(w,y,V){let te=i.TEXTURE_2D;(y.isDataArrayTexture||y.isCompressedArrayTexture)&&(te=i.TEXTURE_2D_ARRAY),y.isData3DTexture&&(te=i.TEXTURE_3D);const ie=_e(w,y),Z=y.source;t.bindTexture(te,w.__webglTexture,i.TEXTURE0+V);const Ee=n.get(Z);if(Z.version!==Ee.__version||ie===!0){t.activeTexture(i.TEXTURE0+V);const ue=Ze.getPrimaries(Ze.workingColorSpace),xe=y.colorSpace===""?null:Ze.getPrimaries(y.colorSpace),$e=y.colorSpace===""||ue===xe?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,y.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,y.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,y.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,$e);let oe=g(y.image,!1,s.maxTextureSize);oe=ct(y,oe);const Me=r.convert(y.format,y.colorSpace),Pe=r.convert(y.type);let De=A(y.internalFormat,Me,Pe,y.colorSpace,y.isVideoTexture);Q(te,y);let ye;const je=y.mipmaps,Ge=y.isVideoTexture!==!0,ot=Ee.__version===void 0||ie===!0,U=Z.dataReady,fe=R(y,oe);if(y.isDepthTexture)De=M(y.format===1027,y.type),ot&&(Ge?t.texStorage2D(i.TEXTURE_2D,1,De,oe.width,oe.height):t.texImage2D(i.TEXTURE_2D,0,De,oe.width,oe.height,0,Me,Pe,null));else if(y.isDataTexture)if(je.length>0){Ge&&ot&&t.texStorage2D(i.TEXTURE_2D,fe,De,je[0].width,je[0].height);for(let $=0,ne=je.length;$<ne;$++)ye=je[$],Ge?U&&t.texSubImage2D(i.TEXTURE_2D,$,0,0,ye.width,ye.height,Me,Pe,ye.data):t.texImage2D(i.TEXTURE_2D,$,De,ye.width,ye.height,0,Me,Pe,ye.data);y.generateMipmaps=!1}else Ge?(ot&&t.texStorage2D(i.TEXTURE_2D,fe,De,oe.width,oe.height),U&&t.texSubImage2D(i.TEXTURE_2D,0,0,0,oe.width,oe.height,Me,Pe,oe.data)):t.texImage2D(i.TEXTURE_2D,0,De,oe.width,oe.height,0,Me,Pe,oe.data);else if(y.isCompressedTexture)if(y.isCompressedArrayTexture){Ge&&ot&&t.texStorage3D(i.TEXTURE_2D_ARRAY,fe,De,je[0].width,je[0].height,oe.depth);for(let $=0,ne=je.length;$<ne;$++)if(ye=je[$],y.format!==1023)if(Me!==null)if(Ge){if(U)if(y.layerUpdates.size>0){const ge=Fa(ye.width,ye.height,y.format,y.type);for(const me of y.layerUpdates){const Ne=ye.data.subarray(me*ge/ye.data.BYTES_PER_ELEMENT,(me+1)*ge/ye.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,$,0,0,me,ye.width,ye.height,1,Me,Ne)}y.clearLayerUpdates()}else t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,$,0,0,0,ye.width,ye.height,oe.depth,Me,ye.data)}else t.compressedTexImage3D(i.TEXTURE_2D_ARRAY,$,De,ye.width,ye.height,oe.depth,0,ye.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else Ge?U&&t.texSubImage3D(i.TEXTURE_2D_ARRAY,$,0,0,0,ye.width,ye.height,oe.depth,Me,Pe,ye.data):t.texImage3D(i.TEXTURE_2D_ARRAY,$,De,ye.width,ye.height,oe.depth,0,Me,Pe,ye.data)}else{Ge&&ot&&t.texStorage2D(i.TEXTURE_2D,fe,De,je[0].width,je[0].height);for(let $=0,ne=je.length;$<ne;$++)ye=je[$],y.format!==1023?Me!==null?Ge?U&&t.compressedTexSubImage2D(i.TEXTURE_2D,$,0,0,ye.width,ye.height,Me,ye.data):t.compressedTexImage2D(i.TEXTURE_2D,$,De,ye.width,ye.height,0,ye.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):Ge?U&&t.texSubImage2D(i.TEXTURE_2D,$,0,0,ye.width,ye.height,Me,Pe,ye.data):t.texImage2D(i.TEXTURE_2D,$,De,ye.width,ye.height,0,Me,Pe,ye.data)}else if(y.isDataArrayTexture)if(Ge){if(ot&&t.texStorage3D(i.TEXTURE_2D_ARRAY,fe,De,oe.width,oe.height,oe.depth),U)if(y.layerUpdates.size>0){const $=Fa(oe.width,oe.height,y.format,y.type);for(const ne of y.layerUpdates){const ge=oe.data.subarray(ne*$/oe.data.BYTES_PER_ELEMENT,(ne+1)*$/oe.data.BYTES_PER_ELEMENT);t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,ne,oe.width,oe.height,1,Me,Pe,ge)}y.clearLayerUpdates()}else t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,oe.width,oe.height,oe.depth,Me,Pe,oe.data)}else t.texImage3D(i.TEXTURE_2D_ARRAY,0,De,oe.width,oe.height,oe.depth,0,Me,Pe,oe.data);else if(y.isData3DTexture)Ge?(ot&&t.texStorage3D(i.TEXTURE_3D,fe,De,oe.width,oe.height,oe.depth),U&&t.texSubImage3D(i.TEXTURE_3D,0,0,0,0,oe.width,oe.height,oe.depth,Me,Pe,oe.data)):t.texImage3D(i.TEXTURE_3D,0,De,oe.width,oe.height,oe.depth,0,Me,Pe,oe.data);else if(y.isFramebufferTexture){if(ot)if(Ge)t.texStorage2D(i.TEXTURE_2D,fe,De,oe.width,oe.height);else{let $=oe.width,ne=oe.height;for(let ge=0;ge<fe;ge++)t.texImage2D(i.TEXTURE_2D,ge,De,$,ne,0,Me,Pe,null),$>>=1,ne>>=1}}else if(je.length>0){if(Ge&&ot){const $=Ae(je[0]);t.texStorage2D(i.TEXTURE_2D,fe,De,$.width,$.height)}for(let $=0,ne=je.length;$<ne;$++)ye=je[$],Ge?U&&t.texSubImage2D(i.TEXTURE_2D,$,0,0,Me,Pe,ye):t.texImage2D(i.TEXTURE_2D,$,De,Me,Pe,ye);y.generateMipmaps=!1}else if(Ge){if(ot){const $=Ae(oe);t.texStorage2D(i.TEXTURE_2D,fe,De,$.width,$.height)}U&&t.texSubImage2D(i.TEXTURE_2D,0,0,0,Me,Pe,oe)}else t.texImage2D(i.TEXTURE_2D,0,De,Me,Pe,oe);m(y)&&u(te),Ee.__version=Z.version,y.onUpdate&&y.onUpdate(y)}w.__version=y.version}function J(w,y,V){if(y.image.length!==6)return;const te=_e(w,y),ie=y.source;t.bindTexture(i.TEXTURE_CUBE_MAP,w.__webglTexture,i.TEXTURE0+V);const Z=n.get(ie);if(ie.version!==Z.__version||te===!0){t.activeTexture(i.TEXTURE0+V);const Ee=Ze.getPrimaries(Ze.workingColorSpace),ue=y.colorSpace===""?null:Ze.getPrimaries(y.colorSpace),xe=y.colorSpace===""||Ee===ue?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,y.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,y.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,y.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,xe);const $e=y.isCompressedTexture||y.image[0].isCompressedTexture,oe=y.image[0]&&y.image[0].isDataTexture,Me=[];for(let ne=0;ne<6;ne++)!$e&&!oe?Me[ne]=g(y.image[ne],!0,s.maxCubemapSize):Me[ne]=oe?y.image[ne].image:y.image[ne],Me[ne]=ct(y,Me[ne]);const Pe=Me[0],De=r.convert(y.format,y.colorSpace),ye=r.convert(y.type),je=A(y.internalFormat,De,ye,y.colorSpace),Ge=y.isVideoTexture!==!0,ot=Z.__version===void 0||te===!0,U=ie.dataReady;let fe=R(y,Pe);Q(i.TEXTURE_CUBE_MAP,y);let $;if($e){Ge&&ot&&t.texStorage2D(i.TEXTURE_CUBE_MAP,fe,je,Pe.width,Pe.height);for(let ne=0;ne<6;ne++){$=Me[ne].mipmaps;for(let ge=0;ge<$.length;ge++){const me=$[ge];y.format!==1023?De!==null?Ge?U&&t.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ne,ge,0,0,me.width,me.height,De,me.data):t.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ne,ge,je,me.width,me.height,0,me.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Ge?U&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ne,ge,0,0,me.width,me.height,De,ye,me.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ne,ge,je,me.width,me.height,0,De,ye,me.data)}}}else{if($=y.mipmaps,Ge&&ot){$.length>0&&fe++;const ne=Ae(Me[0]);t.texStorage2D(i.TEXTURE_CUBE_MAP,fe,je,ne.width,ne.height)}for(let ne=0;ne<6;ne++)if(oe){Ge?U&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ne,0,0,0,Me[ne].width,Me[ne].height,De,ye,Me[ne].data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ne,0,je,Me[ne].width,Me[ne].height,0,De,ye,Me[ne].data);for(let ge=0;ge<$.length;ge++){const Ne=$[ge].image[ne].image;Ge?U&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ne,ge+1,0,0,Ne.width,Ne.height,De,ye,Ne.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ne,ge+1,je,Ne.width,Ne.height,0,De,ye,Ne.data)}}else{Ge?U&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ne,0,0,0,De,ye,Me[ne]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ne,0,je,De,ye,Me[ne]);for(let ge=0;ge<$.length;ge++){const me=$[ge];Ge?U&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ne,ge+1,0,0,De,ye,me.image[ne]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ne,ge+1,je,De,ye,me.image[ne])}}}m(y)&&u(i.TEXTURE_CUBE_MAP),Z.__version=ie.version,y.onUpdate&&y.onUpdate(y)}w.__version=y.version}function pe(w,y,V,te,ie,Z){const Ee=r.convert(V.format,V.colorSpace),ue=r.convert(V.type),xe=A(V.internalFormat,Ee,ue,V.colorSpace),$e=n.get(y),oe=n.get(V);if(oe.__renderTarget=y,!$e.__hasExternalTextures){const Me=Math.max(1,y.width>>Z),Pe=Math.max(1,y.height>>Z);ie===i.TEXTURE_3D||ie===i.TEXTURE_2D_ARRAY?t.texImage3D(ie,Z,xe,Me,Pe,y.depth,0,Ee,ue,null):t.texImage2D(ie,Z,xe,Me,Pe,0,Ee,ue,null)}t.bindFramebuffer(i.FRAMEBUFFER,w),Ke(y)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,te,ie,oe.__webglTexture,0,Ye(y)):(ie===i.TEXTURE_2D||ie>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&ie<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,te,ie,oe.__webglTexture,Z),t.bindFramebuffer(i.FRAMEBUFFER,null)}function le(w,y,V){if(i.bindRenderbuffer(i.RENDERBUFFER,w),y.depthBuffer){const te=y.depthTexture,ie=te&&te.isDepthTexture?te.type:null,Z=M(y.stencilBuffer,ie),Ee=y.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,ue=Ye(y);Ke(y)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,ue,Z,y.width,y.height):V?i.renderbufferStorageMultisample(i.RENDERBUFFER,ue,Z,y.width,y.height):i.renderbufferStorage(i.RENDERBUFFER,Z,y.width,y.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,Ee,i.RENDERBUFFER,w)}else{const te=y.textures;for(let ie=0;ie<te.length;ie++){const Z=te[ie],Ee=r.convert(Z.format,Z.colorSpace),ue=r.convert(Z.type),xe=A(Z.internalFormat,Ee,ue,Z.colorSpace),$e=Ye(y);V&&Ke(y)===!1?i.renderbufferStorageMultisample(i.RENDERBUFFER,$e,xe,y.width,y.height):Ke(y)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,$e,xe,y.width,y.height):i.renderbufferStorage(i.RENDERBUFFER,xe,y.width,y.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function Te(w,y){if(y&&y.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(t.bindFramebuffer(i.FRAMEBUFFER,w),!(y.depthTexture&&y.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");const te=n.get(y.depthTexture);te.__renderTarget=y,(!te.__webglTexture||y.depthTexture.image.width!==y.width||y.depthTexture.image.height!==y.height)&&(y.depthTexture.image.width=y.width,y.depthTexture.image.height=y.height,y.depthTexture.needsUpdate=!0),N(y.depthTexture,0);const ie=te.__webglTexture,Z=Ye(y);if(y.depthTexture.format===1026)Ke(y)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,ie,0,Z):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,ie,0);else if(y.depthTexture.format===1027)Ke(y)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,ie,0,Z):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,ie,0);else throw new Error("Unknown depthTexture format")}function Xe(w){const y=n.get(w),V=w.isWebGLCubeRenderTarget===!0;if(y.__boundDepthTexture!==w.depthTexture){const te=w.depthTexture;if(y.__depthDisposeCallback&&y.__depthDisposeCallback(),te){const ie=()=>{delete y.__boundDepthTexture,delete y.__depthDisposeCallback,te.removeEventListener("dispose",ie)};te.addEventListener("dispose",ie),y.__depthDisposeCallback=ie}y.__boundDepthTexture=te}if(w.depthTexture&&!y.__autoAllocateDepthBuffer){if(V)throw new Error("target.depthTexture not supported in Cube render targets");Te(y.__webglFramebuffer,w)}else if(V){y.__webglDepthbuffer=[];for(let te=0;te<6;te++)if(t.bindFramebuffer(i.FRAMEBUFFER,y.__webglFramebuffer[te]),y.__webglDepthbuffer[te]===void 0)y.__webglDepthbuffer[te]=i.createRenderbuffer(),le(y.__webglDepthbuffer[te],w,!1);else{const ie=w.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,Z=y.__webglDepthbuffer[te];i.bindRenderbuffer(i.RENDERBUFFER,Z),i.framebufferRenderbuffer(i.FRAMEBUFFER,ie,i.RENDERBUFFER,Z)}}else if(t.bindFramebuffer(i.FRAMEBUFFER,y.__webglFramebuffer),y.__webglDepthbuffer===void 0)y.__webglDepthbuffer=i.createRenderbuffer(),le(y.__webglDepthbuffer,w,!1);else{const te=w.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,ie=y.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,ie),i.framebufferRenderbuffer(i.FRAMEBUFFER,te,i.RENDERBUFFER,ie)}t.bindFramebuffer(i.FRAMEBUFFER,null)}function I(w,y,V){const te=n.get(w);y!==void 0&&pe(te.__webglFramebuffer,w,w.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),V!==void 0&&Xe(w)}function be(w){const y=w.texture,V=n.get(w),te=n.get(y);w.addEventListener("dispose",E);const ie=w.textures,Z=w.isWebGLCubeRenderTarget===!0,Ee=ie.length>1;if(Ee||(te.__webglTexture===void 0&&(te.__webglTexture=i.createTexture()),te.__version=y.version,a.memory.textures++),Z){V.__webglFramebuffer=[];for(let ue=0;ue<6;ue++)if(y.mipmaps&&y.mipmaps.length>0){V.__webglFramebuffer[ue]=[];for(let xe=0;xe<y.mipmaps.length;xe++)V.__webglFramebuffer[ue][xe]=i.createFramebuffer()}else V.__webglFramebuffer[ue]=i.createFramebuffer()}else{if(y.mipmaps&&y.mipmaps.length>0){V.__webglFramebuffer=[];for(let ue=0;ue<y.mipmaps.length;ue++)V.__webglFramebuffer[ue]=i.createFramebuffer()}else V.__webglFramebuffer=i.createFramebuffer();if(Ee)for(let ue=0,xe=ie.length;ue<xe;ue++){const $e=n.get(ie[ue]);$e.__webglTexture===void 0&&($e.__webglTexture=i.createTexture(),a.memory.textures++)}if(w.samples>0&&Ke(w)===!1){V.__webglMultisampledFramebuffer=i.createFramebuffer(),V.__webglColorRenderbuffer=[],t.bindFramebuffer(i.FRAMEBUFFER,V.__webglMultisampledFramebuffer);for(let ue=0;ue<ie.length;ue++){const xe=ie[ue];V.__webglColorRenderbuffer[ue]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,V.__webglColorRenderbuffer[ue]);const $e=r.convert(xe.format,xe.colorSpace),oe=r.convert(xe.type),Me=A(xe.internalFormat,$e,oe,xe.colorSpace,w.isXRRenderTarget===!0),Pe=Ye(w);i.renderbufferStorageMultisample(i.RENDERBUFFER,Pe,Me,w.width,w.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+ue,i.RENDERBUFFER,V.__webglColorRenderbuffer[ue])}i.bindRenderbuffer(i.RENDERBUFFER,null),w.depthBuffer&&(V.__webglDepthRenderbuffer=i.createRenderbuffer(),le(V.__webglDepthRenderbuffer,w,!0)),t.bindFramebuffer(i.FRAMEBUFFER,null)}}if(Z){t.bindTexture(i.TEXTURE_CUBE_MAP,te.__webglTexture),Q(i.TEXTURE_CUBE_MAP,y);for(let ue=0;ue<6;ue++)if(y.mipmaps&&y.mipmaps.length>0)for(let xe=0;xe<y.mipmaps.length;xe++)pe(V.__webglFramebuffer[ue][xe],w,y,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+ue,xe);else pe(V.__webglFramebuffer[ue],w,y,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+ue,0);m(y)&&u(i.TEXTURE_CUBE_MAP),t.unbindTexture()}else if(Ee){for(let ue=0,xe=ie.length;ue<xe;ue++){const $e=ie[ue],oe=n.get($e);t.bindTexture(i.TEXTURE_2D,oe.__webglTexture),Q(i.TEXTURE_2D,$e),pe(V.__webglFramebuffer,w,$e,i.COLOR_ATTACHMENT0+ue,i.TEXTURE_2D,0),m($e)&&u(i.TEXTURE_2D)}t.unbindTexture()}else{let ue=i.TEXTURE_2D;if((w.isWebGL3DRenderTarget||w.isWebGLArrayRenderTarget)&&(ue=w.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(ue,te.__webglTexture),Q(ue,y),y.mipmaps&&y.mipmaps.length>0)for(let xe=0;xe<y.mipmaps.length;xe++)pe(V.__webglFramebuffer[xe],w,y,i.COLOR_ATTACHMENT0,ue,xe);else pe(V.__webglFramebuffer,w,y,i.COLOR_ATTACHMENT0,ue,0);m(y)&&u(ue),t.unbindTexture()}w.depthBuffer&&Xe(w)}function Ue(w){const y=w.textures;for(let V=0,te=y.length;V<te;V++){const ie=y[V];if(m(ie)){const Z=b(w),Ee=n.get(ie).__webglTexture;t.bindTexture(Z,Ee),u(Z),t.unbindTexture()}}}const ke=[],L=[];function Kt(w){if(w.samples>0){if(Ke(w)===!1){const y=w.textures,V=w.width,te=w.height;let ie=i.COLOR_BUFFER_BIT;const Z=w.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,Ee=n.get(w),ue=y.length>1;if(ue)for(let xe=0;xe<y.length;xe++)t.bindFramebuffer(i.FRAMEBUFFER,Ee.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+xe,i.RENDERBUFFER,null),t.bindFramebuffer(i.FRAMEBUFFER,Ee.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+xe,i.TEXTURE_2D,null,0);t.bindFramebuffer(i.READ_FRAMEBUFFER,Ee.__webglMultisampledFramebuffer),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,Ee.__webglFramebuffer);for(let xe=0;xe<y.length;xe++){if(w.resolveDepthBuffer&&(w.depthBuffer&&(ie|=i.DEPTH_BUFFER_BIT),w.stencilBuffer&&w.resolveStencilBuffer&&(ie|=i.STENCIL_BUFFER_BIT)),ue){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,Ee.__webglColorRenderbuffer[xe]);const $e=n.get(y[xe]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,$e,0)}i.blitFramebuffer(0,0,V,te,0,0,V,te,ie,i.NEAREST),l===!0&&(ke.length=0,L.length=0,ke.push(i.COLOR_ATTACHMENT0+xe),w.depthBuffer&&w.resolveDepthBuffer===!1&&(ke.push(Z),L.push(Z),i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,L)),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,ke))}if(t.bindFramebuffer(i.READ_FRAMEBUFFER,null),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),ue)for(let xe=0;xe<y.length;xe++){t.bindFramebuffer(i.FRAMEBUFFER,Ee.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+xe,i.RENDERBUFFER,Ee.__webglColorRenderbuffer[xe]);const $e=n.get(y[xe]).__webglTexture;t.bindFramebuffer(i.FRAMEBUFFER,Ee.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+xe,i.TEXTURE_2D,$e,0)}t.bindFramebuffer(i.DRAW_FRAMEBUFFER,Ee.__webglMultisampledFramebuffer)}else if(w.depthBuffer&&w.resolveDepthBuffer===!1&&l){const y=w.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[y])}}}function Ye(w){return Math.min(s.maxSamples,w.samples)}function Ke(w){const y=n.get(w);return w.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&y.__useRenderToTexture!==!1}function we(w){const y=a.render.frame;f.get(w)!==y&&(f.set(w,y),w.update())}function ct(w,y){const V=w.colorSpace,te=w.format,ie=w.type;return w.isCompressedTexture===!0||w.isVideoTexture===!0||V!==li&&V!==""&&(Ze.getTransfer(V)===st?(te!==1023||ie!==1009)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",V)),y}function Ae(w){return typeof HTMLImageElement<"u"&&w instanceof HTMLImageElement?(c.width=w.naturalWidth||w.width,c.height=w.naturalHeight||w.height):typeof VideoFrame<"u"&&w instanceof VideoFrame?(c.width=w.displayWidth,c.height=w.displayHeight):(c.width=w.width,c.height=w.height),c}this.allocateTextureUnit=O,this.resetTextureUnits=F,this.setTexture2D=N,this.setTexture2DArray=H,this.setTexture3D=se,this.setTextureCube=W,this.rebindTextures=I,this.setupRenderTarget=be,this.updateRenderTargetMipmap=Ue,this.updateMultisampleRenderTarget=Kt,this.setupDepthRenderbuffer=Xe,this.setupFrameBufferTexture=pe,this.useMultisampledRTT=Ke}function Dd(i,e){function t(n,s=""){let r;const a=Ze.getTransfer(s);if(n===1009)return i.UNSIGNED_BYTE;if(n===1017)return i.UNSIGNED_SHORT_4_4_4_4;if(n===1018)return i.UNSIGNED_SHORT_5_5_5_1;if(n===35902)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===1010)return i.BYTE;if(n===1011)return i.SHORT;if(n===1012)return i.UNSIGNED_SHORT;if(n===1013)return i.INT;if(n===1014)return i.UNSIGNED_INT;if(n===1015)return i.FLOAT;if(n===1016)return i.HALF_FLOAT;if(n===1021)return i.ALPHA;if(n===1022)return i.RGB;if(n===1023)return i.RGBA;if(n===1024)return i.LUMINANCE;if(n===1025)return i.LUMINANCE_ALPHA;if(n===1026)return i.DEPTH_COMPONENT;if(n===1027)return i.DEPTH_STENCIL;if(n===1028)return i.RED;if(n===1029)return i.RED_INTEGER;if(n===1030)return i.RG;if(n===1031)return i.RG_INTEGER;if(n===1033)return i.RGBA_INTEGER;if(n===33776||n===33777||n===33778||n===33779)if(a===st)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===33776)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===33777)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===33778)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===33779)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===33776)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===33777)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===33778)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===33779)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===35840||n===35841||n===35842||n===35843)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===35840)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===35841)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===35842)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===35843)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===36196||n===37492||n===37496)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(n===36196||n===37492)return a===st?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===37496)return a===st?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(n===37808||n===37809||n===37810||n===37811||n===37812||n===37813||n===37814||n===37815||n===37816||n===37817||n===37818||n===37819||n===37820||n===37821)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(n===37808)return a===st?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===37809)return a===st?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===37810)return a===st?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===37811)return a===st?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===37812)return a===st?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===37813)return a===st?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===37814)return a===st?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===37815)return a===st?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===37816)return a===st?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===37817)return a===st?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===37818)return a===st?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===37819)return a===st?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===37820)return a===st?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===37821)return a===st?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===36492||n===36494||n===36495)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(n===36492)return a===st?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===36494)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===36495)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===36283||n===36284||n===36285||n===36286)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(n===36492)return r.COMPRESSED_RED_RGTC1_EXT;if(n===36284)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===36285)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===36286)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===1020?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:t}}const Ld=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Id=`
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

}`;class Ud{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t,n){if(this.texture===null){const s=new Tt,r=e.properties.get(s);r.__webglTexture=t.texture,(t.depthNear!==n.depthNear||t.depthFar!==n.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=s}}getMesh(e){if(this.texture!==null&&this.mesh===null){const t=e.cameras[0].viewport,n=new bn({vertexShader:Ld,fragmentShader:Id,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new He(new Yt(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class Fd extends ci{constructor(e,t){super();const n=this;let s=null,r=1,a=null,o="local-floor",l=1,c=null,f=null,h=null,d=null,p=null,_=null;const g=new Ud,m=t.getContextAttributes();let u=null,b=null;const A=[],M=[],R=new We;let S=null;const E=new Ht;E.viewport=new rt;const P=new Ht;P.viewport=new rt;const x=[E,P],v=new Ul;let D=null,F=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(j){let J=A[j];return J===void 0&&(J=new fr,A[j]=J),J.getTargetRaySpace()},this.getControllerGrip=function(j){let J=A[j];return J===void 0&&(J=new fr,A[j]=J),J.getGripSpace()},this.getHand=function(j){let J=A[j];return J===void 0&&(J=new fr,A[j]=J),J.getHandSpace()};function O(j){const J=M.indexOf(j.inputSource);if(J===-1)return;const pe=A[J];pe!==void 0&&(pe.update(j.inputSource,j.frame,c||a),pe.dispatchEvent({type:j.type,data:j.inputSource}))}function q(){s.removeEventListener("select",O),s.removeEventListener("selectstart",O),s.removeEventListener("selectend",O),s.removeEventListener("squeeze",O),s.removeEventListener("squeezestart",O),s.removeEventListener("squeezeend",O),s.removeEventListener("end",q),s.removeEventListener("inputsourceschange",N);for(let j=0;j<A.length;j++){const J=M[j];J!==null&&(M[j]=null,A[j].disconnect(J))}D=null,F=null,g.reset(),e.setRenderTarget(u),p=null,d=null,h=null,s=null,b=null,_e.stop(),n.isPresenting=!1,e.setPixelRatio(S),e.setSize(R.width,R.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(j){r=j,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(j){o=j,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(j){c=j},this.getBaseLayer=function(){return d!==null?d:p},this.getBinding=function(){return h},this.getFrame=function(){return _},this.getSession=function(){return s},this.setSession=async function(j){if(s=j,s!==null){if(u=e.getRenderTarget(),s.addEventListener("select",O),s.addEventListener("selectstart",O),s.addEventListener("selectend",O),s.addEventListener("squeeze",O),s.addEventListener("squeezestart",O),s.addEventListener("squeezeend",O),s.addEventListener("end",q),s.addEventListener("inputsourceschange",N),m.xrCompatible!==!0&&await t.makeXRCompatible(),S=e.getPixelRatio(),e.getSize(R),typeof XRWebGLBinding<"u"&&"createProjectionLayer"in XRWebGLBinding.prototype){let pe=null,le=null,Te=null;m.depth&&(Te=m.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,pe=m.stencil?1027:1026,le=m.stencil?1020:1014);const Xe={colorFormat:t.RGBA8,depthFormat:Te,scaleFactor:r};h=new XRWebGLBinding(s,t),d=h.createProjectionLayer(Xe),s.updateRenderState({layers:[d]}),e.setPixelRatio(1),e.setSize(d.textureWidth,d.textureHeight,!1),b=new Ln(d.textureWidth,d.textureHeight,{format:1023,type:1009,depthTexture:new Ra(d.textureWidth,d.textureHeight,le,void 0,void 0,void 0,void 0,void 0,void 0,pe),stencilBuffer:m.stencil,colorSpace:e.outputColorSpace,samples:m.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1})}else{const pe={antialias:m.antialias,alpha:!0,depth:m.depth,stencil:m.stencil,framebufferScaleFactor:r};p=new XRWebGLLayer(s,t,pe),s.updateRenderState({baseLayer:p}),e.setPixelRatio(1),e.setSize(p.framebufferWidth,p.framebufferHeight,!1),b=new Ln(p.framebufferWidth,p.framebufferHeight,{format:1023,type:1009,colorSpace:e.outputColorSpace,stencilBuffer:m.stencil,resolveDepthBuffer:p.ignoreDepthValues===!1,resolveStencilBuffer:p.ignoreDepthValues===!1})}b.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await s.requestReferenceSpace(o),_e.setContext(s),_e.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return g.getDepthTexture()};function N(j){for(let J=0;J<j.removed.length;J++){const pe=j.removed[J],le=M.indexOf(pe);le>=0&&(M[le]=null,A[le].disconnect(pe))}for(let J=0;J<j.added.length;J++){const pe=j.added[J];let le=M.indexOf(pe);if(le===-1){for(let Xe=0;Xe<A.length;Xe++)if(Xe>=M.length){M.push(pe),le=Xe;break}else if(M[Xe]===null){M[Xe]=pe,le=Xe;break}if(le===-1)break}const Te=A[le];Te&&Te.connect(pe)}}const H=new z,se=new z;function W(j,J,pe){H.setFromMatrixPosition(J.matrixWorld),se.setFromMatrixPosition(pe.matrixWorld);const le=H.distanceTo(se),Te=J.projectionMatrix.elements,Xe=pe.projectionMatrix.elements,I=Te[14]/(Te[10]-1),be=Te[14]/(Te[10]+1),Ue=(Te[9]+1)/Te[5],ke=(Te[9]-1)/Te[5],L=(Te[8]-1)/Te[0],Kt=(Xe[8]+1)/Xe[0],Ye=I*L,Ke=I*Kt,we=le/(-L+Kt),ct=we*-L;if(J.matrixWorld.decompose(j.position,j.quaternion,j.scale),j.translateX(ct),j.translateZ(we),j.matrixWorld.compose(j.position,j.quaternion,j.scale),j.matrixWorldInverse.copy(j.matrixWorld).invert(),Te[10]===-1)j.projectionMatrix.copy(J.projectionMatrix),j.projectionMatrixInverse.copy(J.projectionMatrixInverse);else{const Ae=I+we,w=be+we,y=Ye-ct,V=Ke+(le-ct),te=Ue*be/w*Ae,ie=ke*be/w*Ae;j.projectionMatrix.makePerspective(y,V,te,ie,Ae,w),j.projectionMatrixInverse.copy(j.projectionMatrix).invert()}}function G(j,J){J===null?j.matrixWorld.copy(j.matrix):j.matrixWorld.multiplyMatrices(J.matrixWorld,j.matrix),j.matrixWorldInverse.copy(j.matrixWorld).invert()}this.updateCamera=function(j){if(s===null)return;let J=j.near,pe=j.far;g.texture!==null&&(g.depthNear>0&&(J=g.depthNear),g.depthFar>0&&(pe=g.depthFar)),v.near=P.near=E.near=J,v.far=P.far=E.far=pe,(D!==v.near||F!==v.far)&&(s.updateRenderState({depthNear:v.near,depthFar:v.far}),D=v.near,F=v.far),E.layers.mask=j.layers.mask|2,P.layers.mask=j.layers.mask|4,v.layers.mask=E.layers.mask|P.layers.mask;const le=j.parent,Te=v.cameras;G(v,le);for(let Xe=0;Xe<Te.length;Xe++)G(Te[Xe],le);Te.length===2?W(v,E,P):v.projectionMatrix.copy(E.projectionMatrix),ee(j,v,le)};function ee(j,J,pe){pe===null?j.matrix.copy(J.matrixWorld):(j.matrix.copy(pe.matrixWorld),j.matrix.invert(),j.matrix.multiply(J.matrixWorld)),j.matrix.decompose(j.position,j.quaternion,j.scale),j.updateMatrixWorld(!0),j.projectionMatrix.copy(J.projectionMatrix),j.projectionMatrixInverse.copy(J.projectionMatrixInverse),j.isPerspectiveCamera&&(j.fov=Gs*2*Math.atan(1/j.projectionMatrix.elements[5]),j.zoom=1)}this.getCamera=function(){return v},this.getFoveation=function(){if(!(d===null&&p===null))return l},this.setFoveation=function(j){l=j,d!==null&&(d.fixedFoveation=j),p!==null&&p.fixedFoveation!==void 0&&(p.fixedFoveation=j)},this.hasDepthSensing=function(){return g.texture!==null},this.getDepthSensingMesh=function(){return g.getMesh(v)};let C=null;function Q(j,J){if(f=J.getViewerPose(c||a),_=J,f!==null){const pe=f.views;p!==null&&(e.setRenderTargetFramebuffer(b,p.framebuffer),e.setRenderTarget(b));let le=!1;pe.length!==v.cameras.length&&(v.cameras.length=0,le=!0);for(let I=0;I<pe.length;I++){const be=pe[I];let Ue=null;if(p!==null)Ue=p.getViewport(be);else{const L=h.getViewSubImage(d,be);Ue=L.viewport,I===0&&(e.setRenderTargetTextures(b,L.colorTexture,d.ignoreDepthValues?void 0:L.depthStencilTexture),e.setRenderTarget(b))}let ke=x[I];ke===void 0&&(ke=new Ht,ke.layers.enable(I),ke.viewport=new rt,x[I]=ke),ke.matrix.fromArray(be.transform.matrix),ke.matrix.decompose(ke.position,ke.quaternion,ke.scale),ke.projectionMatrix.fromArray(be.projectionMatrix),ke.projectionMatrixInverse.copy(ke.projectionMatrix).invert(),ke.viewport.set(Ue.x,Ue.y,Ue.width,Ue.height),I===0&&(v.matrix.copy(ke.matrix),v.matrix.decompose(v.position,v.quaternion,v.scale)),le===!0&&v.cameras.push(ke)}const Te=s.enabledFeatures;if(Te&&Te.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&h){const I=h.getDepthInformation(pe[0]);I&&I.isValid&&I.texture&&g.init(e,I,s.renderState)}}for(let pe=0;pe<A.length;pe++){const le=M[pe],Te=A[pe];le!==null&&Te!==void 0&&Te.update(le,J,c||a)}C&&C(j,J),J.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:J}),_=null}const _e=new Na;_e.setAnimationLoop(Q),this.setAnimationLoop=function(j){C=j},this.dispose=function(){}}}const Qn=new fn,Nd=new at;function Bd(i,e){function t(m,u){m.matrixAutoUpdate===!0&&m.updateMatrix(),u.value.copy(m.matrix)}function n(m,u){u.color.getRGB(m.fogColor.value,ga(i)),u.isFog?(m.fogNear.value=u.near,m.fogFar.value=u.far):u.isFogExp2&&(m.fogDensity.value=u.density)}function s(m,u,b,A,M){u.isMeshBasicMaterial||u.isMeshLambertMaterial?r(m,u):u.isMeshToonMaterial?(r(m,u),h(m,u)):u.isMeshPhongMaterial?(r(m,u),f(m,u)):u.isMeshStandardMaterial?(r(m,u),d(m,u),u.isMeshPhysicalMaterial&&p(m,u,M)):u.isMeshMatcapMaterial?(r(m,u),_(m,u)):u.isMeshDepthMaterial?r(m,u):u.isMeshDistanceMaterial?(r(m,u),g(m,u)):u.isMeshNormalMaterial?r(m,u):u.isLineBasicMaterial?(a(m,u),u.isLineDashedMaterial&&o(m,u)):u.isPointsMaterial?l(m,u,b,A):u.isSpriteMaterial?c(m,u):u.isShadowMaterial?(m.color.value.copy(u.color),m.opacity.value=u.opacity):u.isShaderMaterial&&(u.uniformsNeedUpdate=!1)}function r(m,u){m.opacity.value=u.opacity,u.color&&m.diffuse.value.copy(u.color),u.emissive&&m.emissive.value.copy(u.emissive).multiplyScalar(u.emissiveIntensity),u.map&&(m.map.value=u.map,t(u.map,m.mapTransform)),u.alphaMap&&(m.alphaMap.value=u.alphaMap,t(u.alphaMap,m.alphaMapTransform)),u.bumpMap&&(m.bumpMap.value=u.bumpMap,t(u.bumpMap,m.bumpMapTransform),m.bumpScale.value=u.bumpScale,u.side===1&&(m.bumpScale.value*=-1)),u.normalMap&&(m.normalMap.value=u.normalMap,t(u.normalMap,m.normalMapTransform),m.normalScale.value.copy(u.normalScale),u.side===1&&m.normalScale.value.negate()),u.displacementMap&&(m.displacementMap.value=u.displacementMap,t(u.displacementMap,m.displacementMapTransform),m.displacementScale.value=u.displacementScale,m.displacementBias.value=u.displacementBias),u.emissiveMap&&(m.emissiveMap.value=u.emissiveMap,t(u.emissiveMap,m.emissiveMapTransform)),u.specularMap&&(m.specularMap.value=u.specularMap,t(u.specularMap,m.specularMapTransform)),u.alphaTest>0&&(m.alphaTest.value=u.alphaTest);const b=e.get(u),A=b.envMap,M=b.envMapRotation;A&&(m.envMap.value=A,Qn.copy(M),Qn.x*=-1,Qn.y*=-1,Qn.z*=-1,A.isCubeTexture&&A.isRenderTargetTexture===!1&&(Qn.y*=-1,Qn.z*=-1),m.envMapRotation.value.setFromMatrix4(Nd.makeRotationFromEuler(Qn)),m.flipEnvMap.value=A.isCubeTexture&&A.isRenderTargetTexture===!1?-1:1,m.reflectivity.value=u.reflectivity,m.ior.value=u.ior,m.refractionRatio.value=u.refractionRatio),u.lightMap&&(m.lightMap.value=u.lightMap,m.lightMapIntensity.value=u.lightMapIntensity,t(u.lightMap,m.lightMapTransform)),u.aoMap&&(m.aoMap.value=u.aoMap,m.aoMapIntensity.value=u.aoMapIntensity,t(u.aoMap,m.aoMapTransform))}function a(m,u){m.diffuse.value.copy(u.color),m.opacity.value=u.opacity,u.map&&(m.map.value=u.map,t(u.map,m.mapTransform))}function o(m,u){m.dashSize.value=u.dashSize,m.totalSize.value=u.dashSize+u.gapSize,m.scale.value=u.scale}function l(m,u,b,A){m.diffuse.value.copy(u.color),m.opacity.value=u.opacity,m.size.value=u.size*b,m.scale.value=A*.5,u.map&&(m.map.value=u.map,t(u.map,m.uvTransform)),u.alphaMap&&(m.alphaMap.value=u.alphaMap,t(u.alphaMap,m.alphaMapTransform)),u.alphaTest>0&&(m.alphaTest.value=u.alphaTest)}function c(m,u){m.diffuse.value.copy(u.color),m.opacity.value=u.opacity,m.rotation.value=u.rotation,u.map&&(m.map.value=u.map,t(u.map,m.mapTransform)),u.alphaMap&&(m.alphaMap.value=u.alphaMap,t(u.alphaMap,m.alphaMapTransform)),u.alphaTest>0&&(m.alphaTest.value=u.alphaTest)}function f(m,u){m.specular.value.copy(u.specular),m.shininess.value=Math.max(u.shininess,1e-4)}function h(m,u){u.gradientMap&&(m.gradientMap.value=u.gradientMap)}function d(m,u){m.metalness.value=u.metalness,u.metalnessMap&&(m.metalnessMap.value=u.metalnessMap,t(u.metalnessMap,m.metalnessMapTransform)),m.roughness.value=u.roughness,u.roughnessMap&&(m.roughnessMap.value=u.roughnessMap,t(u.roughnessMap,m.roughnessMapTransform)),u.envMap&&(m.envMapIntensity.value=u.envMapIntensity)}function p(m,u,b){m.ior.value=u.ior,u.sheen>0&&(m.sheenColor.value.copy(u.sheenColor).multiplyScalar(u.sheen),m.sheenRoughness.value=u.sheenRoughness,u.sheenColorMap&&(m.sheenColorMap.value=u.sheenColorMap,t(u.sheenColorMap,m.sheenColorMapTransform)),u.sheenRoughnessMap&&(m.sheenRoughnessMap.value=u.sheenRoughnessMap,t(u.sheenRoughnessMap,m.sheenRoughnessMapTransform))),u.clearcoat>0&&(m.clearcoat.value=u.clearcoat,m.clearcoatRoughness.value=u.clearcoatRoughness,u.clearcoatMap&&(m.clearcoatMap.value=u.clearcoatMap,t(u.clearcoatMap,m.clearcoatMapTransform)),u.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=u.clearcoatRoughnessMap,t(u.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),u.clearcoatNormalMap&&(m.clearcoatNormalMap.value=u.clearcoatNormalMap,t(u.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(u.clearcoatNormalScale),u.side===1&&m.clearcoatNormalScale.value.negate())),u.dispersion>0&&(m.dispersion.value=u.dispersion),u.iridescence>0&&(m.iridescence.value=u.iridescence,m.iridescenceIOR.value=u.iridescenceIOR,m.iridescenceThicknessMinimum.value=u.iridescenceThicknessRange[0],m.iridescenceThicknessMaximum.value=u.iridescenceThicknessRange[1],u.iridescenceMap&&(m.iridescenceMap.value=u.iridescenceMap,t(u.iridescenceMap,m.iridescenceMapTransform)),u.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=u.iridescenceThicknessMap,t(u.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),u.transmission>0&&(m.transmission.value=u.transmission,m.transmissionSamplerMap.value=b.texture,m.transmissionSamplerSize.value.set(b.width,b.height),u.transmissionMap&&(m.transmissionMap.value=u.transmissionMap,t(u.transmissionMap,m.transmissionMapTransform)),m.thickness.value=u.thickness,u.thicknessMap&&(m.thicknessMap.value=u.thicknessMap,t(u.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=u.attenuationDistance,m.attenuationColor.value.copy(u.attenuationColor)),u.anisotropy>0&&(m.anisotropyVector.value.set(u.anisotropy*Math.cos(u.anisotropyRotation),u.anisotropy*Math.sin(u.anisotropyRotation)),u.anisotropyMap&&(m.anisotropyMap.value=u.anisotropyMap,t(u.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=u.specularIntensity,m.specularColor.value.copy(u.specularColor),u.specularColorMap&&(m.specularColorMap.value=u.specularColorMap,t(u.specularColorMap,m.specularColorMapTransform)),u.specularIntensityMap&&(m.specularIntensityMap.value=u.specularIntensityMap,t(u.specularIntensityMap,m.specularIntensityMapTransform))}function _(m,u){u.matcap&&(m.matcap.value=u.matcap)}function g(m,u){const b=e.get(u).light;m.referencePosition.value.setFromMatrixPosition(b.matrixWorld),m.nearDistance.value=b.shadow.camera.near,m.farDistance.value=b.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function Od(i,e,t,n){let s={},r={},a=[];const o=i.getParameter(i.MAX_UNIFORM_BUFFER_BINDINGS);function l(b,A){const M=A.program;n.uniformBlockBinding(b,M)}function c(b,A){let M=s[b.id];M===void 0&&(_(b),M=f(b),s[b.id]=M,b.addEventListener("dispose",m));const R=A.program;n.updateUBOMapping(b,R);const S=e.render.frame;r[b.id]!==S&&(d(b),r[b.id]=S)}function f(b){const A=h();b.__bindingPointIndex=A;const M=i.createBuffer(),R=b.__size,S=b.usage;return i.bindBuffer(i.UNIFORM_BUFFER,M),i.bufferData(i.UNIFORM_BUFFER,R,S),i.bindBuffer(i.UNIFORM_BUFFER,null),i.bindBufferBase(i.UNIFORM_BUFFER,A,M),M}function h(){for(let b=0;b<o;b++)if(a.indexOf(b)===-1)return a.push(b),b;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function d(b){const A=s[b.id],M=b.uniforms,R=b.__cache;i.bindBuffer(i.UNIFORM_BUFFER,A);for(let S=0,E=M.length;S<E;S++){const P=Array.isArray(M[S])?M[S]:[M[S]];for(let x=0,v=P.length;x<v;x++){const D=P[x];if(p(D,S,x,R)===!0){const F=D.__offset,O=Array.isArray(D.value)?D.value:[D.value];let q=0;for(let N=0;N<O.length;N++){const H=O[N],se=g(H);typeof H=="number"||typeof H=="boolean"?(D.__data[0]=H,i.bufferSubData(i.UNIFORM_BUFFER,F+q,D.__data)):H.isMatrix3?(D.__data[0]=H.elements[0],D.__data[1]=H.elements[1],D.__data[2]=H.elements[2],D.__data[3]=0,D.__data[4]=H.elements[3],D.__data[5]=H.elements[4],D.__data[6]=H.elements[5],D.__data[7]=0,D.__data[8]=H.elements[6],D.__data[9]=H.elements[7],D.__data[10]=H.elements[8],D.__data[11]=0):(H.toArray(D.__data,q),q+=se.storage/Float32Array.BYTES_PER_ELEMENT)}i.bufferSubData(i.UNIFORM_BUFFER,F,D.__data)}}}i.bindBuffer(i.UNIFORM_BUFFER,null)}function p(b,A,M,R){const S=b.value,E=A+"_"+M;if(R[E]===void 0)return typeof S=="number"||typeof S=="boolean"?R[E]=S:R[E]=S.clone(),!0;{const P=R[E];if(typeof S=="number"||typeof S=="boolean"){if(P!==S)return R[E]=S,!0}else if(P.equals(S)===!1)return P.copy(S),!0}return!1}function _(b){const A=b.uniforms;let M=0;const R=16;for(let E=0,P=A.length;E<P;E++){const x=Array.isArray(A[E])?A[E]:[A[E]];for(let v=0,D=x.length;v<D;v++){const F=x[v],O=Array.isArray(F.value)?F.value:[F.value];for(let q=0,N=O.length;q<N;q++){const H=O[q],se=g(H),W=M%R,G=W%se.boundary,ee=W+G;M+=G,ee!==0&&R-ee<se.storage&&(M+=R-ee),F.__data=new Float32Array(se.storage/Float32Array.BYTES_PER_ELEMENT),F.__offset=M,M+=se.storage}}}const S=M%R;return S>0&&(M+=R-S),b.__size=M,b.__cache={},this}function g(b){const A={boundary:0,storage:0};return typeof b=="number"||typeof b=="boolean"?(A.boundary=4,A.storage=4):b.isVector2?(A.boundary=8,A.storage=8):b.isVector3||b.isColor?(A.boundary=16,A.storage=12):b.isVector4?(A.boundary=16,A.storage=16):b.isMatrix3?(A.boundary=48,A.storage=48):b.isMatrix4?(A.boundary=64,A.storage=64):b.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",b),A}function m(b){const A=b.target;A.removeEventListener("dispose",m);const M=a.indexOf(A.__bindingPointIndex);a.splice(M,1),i.deleteBuffer(s[A.id]),delete s[A.id],delete r[A.id]}function u(){for(const b in s)i.deleteBuffer(s[b]);a=[],s={},r={}}return{bind:l,update:c,dispose:u}}class zd{constructor(e={}){const{canvas:t=qo(),context:n=null,depth:s=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:f="default",failIfMajorPerformanceCaveat:h=!1,reverseDepthBuffer:d=!1}=e;this.isWebGLRenderer=!0;let p;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");p=n.getContextAttributes().alpha}else p=a;const _=new Uint32Array(4),g=new Int32Array(4);let m=null,u=null;const b=[],A=[];this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=Ut,this.toneMapping=0,this.toneMappingExposure=1;const M=this;let R=!1,S=0,E=0,P=null,x=-1,v=null;const D=new rt,F=new rt;let O=null;const q=new Be(0);let N=0,H=t.width,se=t.height,W=1,G=null,ee=null;const C=new rt(0,0,H,se),Q=new rt(0,0,H,se);let _e=!1;const j=new pr;let J=!1,pe=!1;this.transmissionResolutionScale=1;const le=new at,Te=new at,Xe=new z,I=new rt,be={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let Ue=!1;function ke(){return P===null?W:1}let L=n;function Kt(T,B){return t.getContext(T,B)}try{const T={alpha:!0,depth:s,stencil:r,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:f,failIfMajorPerformanceCaveat:h};if("setAttribute"in t&&t.setAttribute("data-engine","three.js r174"),t.addEventListener("webglcontextlost",ne,!1),t.addEventListener("webglcontextrestored",ge,!1),t.addEventListener("webglcontextcreationerror",me,!1),L===null){const B="webgl2";if(L=Kt(B,T),L===null)throw Kt(B)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(T){throw console.error("THREE.WebGLRenderer: "+T.message),T}let Ye,Ke,we,ct,Ae,w,y,V,te,ie,Z,Ee,ue,xe,$e,oe,Me,Pe,De,ye,je,Ge,ot,U;function fe(){Ye=new Kh(L),Ye.init(),Ge=new Dd(L,Ye),Ke=new Gh(L,Ye,e,Ge),we=new Cd(L,Ye),Ke.reverseDepthBuffer&&d&&we.buffers.depth.setReversed(!0),ct=new Jh(L),Ae=new gd,w=new Pd(L,Ye,we,Ae,Ke,Ge,ct),y=new Vh(M),V=new Yh(M),te=new Bl(L),ot=new zh(L,te),ie=new jh(L,te,ct,ot),Z=new Qh(L,ie,te,ct),De=new Zh(L,Ke,w),oe=new Hh(Ae),Ee=new md(M,y,V,Ye,Ke,ot,oe),ue=new Bd(M,Ae),xe=new vd,$e=new Ed(Ye),Pe=new Oh(M,y,V,we,Z,p,l),Me=new wd(M,Z,Ke),U=new Od(L,ct,Ke,we),ye=new kh(L,Ye,ct),je=new $h(L,Ye,ct),ct.programs=Ee.programs,M.capabilities=Ke,M.extensions=Ye,M.properties=Ae,M.renderLists=xe,M.shadowMap=Me,M.state=we,M.info=ct}fe();const $=new Fd(M,L);this.xr=$,this.getContext=function(){return L},this.getContextAttributes=function(){return L.getContextAttributes()},this.forceContextLoss=function(){const T=Ye.get("WEBGL_lose_context");T&&T.loseContext()},this.forceContextRestore=function(){const T=Ye.get("WEBGL_lose_context");T&&T.restoreContext()},this.getPixelRatio=function(){return W},this.setPixelRatio=function(T){T!==void 0&&(W=T,this.setSize(H,se,!1))},this.getSize=function(T){return T.set(H,se)},this.setSize=function(T,B,X=!0){if($.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}H=T,se=B,t.width=Math.floor(T*W),t.height=Math.floor(B*W),X===!0&&(t.style.width=T+"px",t.style.height=B+"px"),this.setViewport(0,0,T,B)},this.getDrawingBufferSize=function(T){return T.set(H*W,se*W).floor()},this.setDrawingBufferSize=function(T,B,X){H=T,se=B,W=X,t.width=Math.floor(T*X),t.height=Math.floor(B*X),this.setViewport(0,0,T,B)},this.getCurrentViewport=function(T){return T.copy(D)},this.getViewport=function(T){return T.copy(C)},this.setViewport=function(T,B,X,Y){T.isVector4?C.set(T.x,T.y,T.z,T.w):C.set(T,B,X,Y),we.viewport(D.copy(C).multiplyScalar(W).round())},this.getScissor=function(T){return T.copy(Q)},this.setScissor=function(T,B,X,Y){T.isVector4?Q.set(T.x,T.y,T.z,T.w):Q.set(T,B,X,Y),we.scissor(F.copy(Q).multiplyScalar(W).round())},this.getScissorTest=function(){return _e},this.setScissorTest=function(T){we.setScissorTest(_e=T)},this.setOpaqueSort=function(T){G=T},this.setTransparentSort=function(T){ee=T},this.getClearColor=function(T){return T.copy(Pe.getClearColor())},this.setClearColor=function(){Pe.setClearColor(...arguments)},this.getClearAlpha=function(){return Pe.getClearAlpha()},this.setClearAlpha=function(){Pe.setClearAlpha(...arguments)},this.clear=function(T=!0,B=!0,X=!0){let Y=0;if(T){let k=!1;if(P!==null){const re=P.texture.format;k=re===1033||re===1031||re===1029}if(k){const re=P.texture.type,de=re===1009||re===1014||re===1012||re===1020||re===1017||re===1018,ve=Pe.getClearColor(),Se=Pe.getClearAlpha(),Le=ve.r,Ie=ve.g,Re=ve.b;de?(_[0]=Le,_[1]=Ie,_[2]=Re,_[3]=Se,L.clearBufferuiv(L.COLOR,0,_)):(g[0]=Le,g[1]=Ie,g[2]=Re,g[3]=Se,L.clearBufferiv(L.COLOR,0,g))}else Y|=L.COLOR_BUFFER_BIT}B&&(Y|=L.DEPTH_BUFFER_BIT),X&&(Y|=L.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),L.clear(Y)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){t.removeEventListener("webglcontextlost",ne,!1),t.removeEventListener("webglcontextrestored",ge,!1),t.removeEventListener("webglcontextcreationerror",me,!1),Pe.dispose(),xe.dispose(),$e.dispose(),Ae.dispose(),y.dispose(),V.dispose(),Z.dispose(),ot.dispose(),U.dispose(),Ee.dispose(),$.dispose(),$.removeEventListener("sessionstart",Oo),$.removeEventListener("sessionend",zo),ai.stop()};function ne(T){T.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),R=!0}function ge(){console.log("THREE.WebGLRenderer: Context Restored."),R=!1;const T=ct.autoReset,B=Me.enabled,X=Me.autoUpdate,Y=Me.needsUpdate,k=Me.type;fe(),ct.autoReset=T,Me.enabled=B,Me.autoUpdate=X,Me.needsUpdate=Y,Me.type=k}function me(T){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",T.statusMessage)}function Ne(T){const B=T.target;B.removeEventListener("dispose",Ne),ft(B)}function ft(T){Ct(T),Ae.remove(T)}function Ct(T){const B=Ae.get(T).programs;B!==void 0&&(B.forEach(function(X){Ee.releaseProgram(X)}),T.isShaderMaterial&&Ee.releaseShaderCache(T))}this.renderBufferDirect=function(T,B,X,Y,k,re){B===null&&(B=be);const de=k.isMesh&&k.matrixWorld.determinant()<0,ve=zu(T,B,X,Y,k);we.setMaterial(Y,de);let Se=X.index,Le=1;if(Y.wireframe===!0){if(Se=ie.getWireframeAttribute(X),Se===void 0)return;Le=2}const Ie=X.drawRange,Re=X.attributes.position;let Je=Ie.start*Le,tt=(Ie.start+Ie.count)*Le;re!==null&&(Je=Math.max(Je,re.start*Le),tt=Math.min(tt,(re.start+re.count)*Le)),Se!==null?(Je=Math.max(Je,0),tt=Math.min(tt,Se.count)):Re!=null&&(Je=Math.max(Je,0),tt=Math.min(tt,Re.count));const gt=tt-Je;if(gt<0||gt===1/0)return;ot.setup(k,Y,ve,X,Se);let dt,Qe=ye;if(Se!==null&&(dt=te.get(Se),Qe=je,Qe.setIndex(dt)),k.isMesh)Y.wireframe===!0?(we.setLineWidth(Y.wireframeLinewidth*ke()),Qe.setMode(L.LINES)):Qe.setMode(L.TRIANGLES);else if(k.isLine){let Ce=Y.linewidth;Ce===void 0&&(Ce=1),we.setLineWidth(Ce*ke()),k.isLineSegments?Qe.setMode(L.LINES):k.isLineLoop?Qe.setMode(L.LINE_LOOP):Qe.setMode(L.LINE_STRIP)}else k.isPoints?Qe.setMode(L.POINTS):k.isSprite&&Qe.setMode(L.TRIANGLES);if(k.isBatchedMesh)if(k._multiDrawInstances!==null)Vn("THREE.WebGLRenderer: renderMultiDrawInstances has been deprecated and will be removed in r184. Append to renderMultiDraw arguments and use indirection."),Qe.renderMultiDrawInstances(k._multiDrawStarts,k._multiDrawCounts,k._multiDrawCount,k._multiDrawInstances);else if(Ye.get("WEBGL_multi_draw"))Qe.renderMultiDraw(k._multiDrawStarts,k._multiDrawCounts,k._multiDrawCount);else{const Ce=k._multiDrawStarts,bt=k._multiDrawCounts,nt=k._multiDrawCount,hn=Se?te.get(Se).bytesPerElement:1,Ni=Ae.get(Y).currentProgram.getUniforms();for(let Xt=0;Xt<nt;Xt++)Ni.setValue(L,"_gl_DrawID",Xt),Qe.render(Ce[Xt]/hn,bt[Xt])}else if(k.isInstancedMesh)Qe.renderInstances(Je,gt,k.count);else if(X.isInstancedBufferGeometry){const Ce=X._maxInstanceCount!==void 0?X._maxInstanceCount:1/0,bt=Math.min(X.instanceCount,Ce);Qe.renderInstances(Je,gt,bt)}else Qe.render(Je,gt)};function it(T,B,X){T.transparent===!0&&T.side===2&&T.forceSinglePass===!1?(T.side=1,T.needsUpdate=!0,zs(T,B,X),T.side=0,T.needsUpdate=!0,zs(T,B,X),T.side=2):zs(T,B,X)}this.compile=function(T,B,X=null){X===null&&(X=T),u=$e.get(X),u.init(B),A.push(u),X.traverseVisible(function(k){k.isLight&&k.layers.test(B.layers)&&(u.pushLight(k),k.castShadow&&u.pushShadow(k))}),T!==X&&T.traverseVisible(function(k){k.isLight&&k.layers.test(B.layers)&&(u.pushLight(k),k.castShadow&&u.pushShadow(k))}),u.setupLights();const Y=new Set;return T.traverse(function(k){if(!(k.isMesh||k.isPoints||k.isLine||k.isSprite))return;const re=k.material;if(re)if(Array.isArray(re))for(let de=0;de<re.length;de++){const ve=re[de];it(ve,X,k),Y.add(ve)}else it(re,X,k),Y.add(re)}),u=A.pop(),Y},this.compileAsync=function(T,B,X=null){const Y=this.compile(T,B,X);return new Promise(k=>{function re(){if(Y.forEach(function(de){Ae.get(de).currentProgram.isReady()&&Y.delete(de)}),Y.size===0){k(T);return}setTimeout(re,10)}Ye.get("KHR_parallel_shader_compile")!==null?re():setTimeout(re,10)})};let cn=null;function Pn(T){cn&&cn(T)}function Oo(){ai.stop()}function zo(){ai.start()}const ai=new Na;ai.setAnimationLoop(Pn),typeof self<"u"&&ai.setContext(self),this.setAnimationLoop=function(T){cn=T,$.setAnimationLoop(T),T===null?ai.stop():ai.start()},$.addEventListener("sessionstart",Oo),$.addEventListener("sessionend",zo),this.render=function(T,B){if(B!==void 0&&B.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(R===!0)return;if(T.matrixWorldAutoUpdate===!0&&T.updateMatrixWorld(),B.parent===null&&B.matrixWorldAutoUpdate===!0&&B.updateMatrixWorld(),$.enabled===!0&&$.isPresenting===!0&&($.cameraAutoUpdate===!0&&$.updateCamera(B),B=$.getCamera()),T.isScene===!0&&T.onBeforeRender(M,T,B,P),u=$e.get(T,A.length),u.init(B),A.push(u),Te.multiplyMatrices(B.projectionMatrix,B.matrixWorldInverse),j.setFromProjectionMatrix(Te),pe=this.localClippingEnabled,J=oe.init(this.clippingPlanes,pe),m=xe.get(T,b.length),m.init(),b.push(m),$.enabled===!0&&$.isPresenting===!0){const re=M.xr.getDepthSensingMesh();re!==null&&Yr(re,B,-1/0,M.sortObjects)}Yr(T,B,0,M.sortObjects),m.finish(),M.sortObjects===!0&&m.sort(G,ee),Ue=$.enabled===!1||$.isPresenting===!1||$.hasDepthSensing()===!1,Ue&&Pe.addToRenderList(m,T),this.info.render.frame++,J===!0&&oe.beginShadows();const X=u.state.shadowsArray;Me.render(X,T,B),J===!0&&oe.endShadows(),this.info.autoReset===!0&&this.info.reset();const Y=m.opaque,k=m.transmissive;if(u.setupLights(),B.isArrayCamera){const re=B.cameras;if(k.length>0)for(let de=0,ve=re.length;de<ve;de++){const Se=re[de];Go(Y,k,T,Se)}Ue&&Pe.render(T);for(let de=0,ve=re.length;de<ve;de++){const Se=re[de];ko(m,T,Se,Se.viewport)}}else k.length>0&&Go(Y,k,T,B),Ue&&Pe.render(T),ko(m,T,B);P!==null&&E===0&&(w.updateMultisampleRenderTarget(P),w.updateRenderTargetMipmap(P)),T.isScene===!0&&T.onAfterRender(M,T,B),ot.resetDefaultState(),x=-1,v=null,A.pop(),A.length>0?(u=A[A.length-1],J===!0&&oe.setGlobalState(M.clippingPlanes,u.state.camera)):u=null,b.pop(),b.length>0?m=b[b.length-1]:m=null};function Yr(T,B,X,Y){if(T.visible===!1)return;if(T.layers.test(B.layers)){if(T.isGroup)X=T.renderOrder;else if(T.isLOD)T.autoUpdate===!0&&T.update(B);else if(T.isLight)u.pushLight(T),T.castShadow&&u.pushShadow(T);else if(T.isSprite){if(!T.frustumCulled||j.intersectsSprite(T)){Y&&I.setFromMatrixPosition(T.matrixWorld).applyMatrix4(Te);const de=Z.update(T),ve=T.material;ve.visible&&m.push(T,de,ve,X,I.z,null)}}else if((T.isMesh||T.isLine||T.isPoints)&&(!T.frustumCulled||j.intersectsObject(T))){const de=Z.update(T),ve=T.material;if(Y&&(T.boundingSphere!==void 0?(T.boundingSphere===null&&T.computeBoundingSphere(),I.copy(T.boundingSphere.center)):(de.boundingSphere===null&&de.computeBoundingSphere(),I.copy(de.boundingSphere.center)),I.applyMatrix4(T.matrixWorld).applyMatrix4(Te)),Array.isArray(ve)){const Se=de.groups;for(let Le=0,Ie=Se.length;Le<Ie;Le++){const Re=Se[Le],Je=ve[Re.materialIndex];Je&&Je.visible&&m.push(T,de,Je,X,I.z,Re)}}else ve.visible&&m.push(T,de,ve,X,I.z,null)}}const re=T.children;for(let de=0,ve=re.length;de<ve;de++)Yr(re[de],B,X,Y)}function ko(T,B,X,Y){const k=T.opaque,re=T.transmissive,de=T.transparent;u.setupLightsView(X),J===!0&&oe.setGlobalState(M.clippingPlanes,X),Y&&we.viewport(D.copy(Y)),k.length>0&&Os(k,B,X),re.length>0&&Os(re,B,X),de.length>0&&Os(de,B,X),we.buffers.depth.setTest(!0),we.buffers.depth.setMask(!0),we.buffers.color.setMask(!0),we.setPolygonOffset(!1)}function Go(T,B,X,Y){if((X.isScene===!0?X.overrideMaterial:null)!==null)return;u.state.transmissionRenderTarget[Y.id]===void 0&&(u.state.transmissionRenderTarget[Y.id]=new Ln(1,1,{generateMipmaps:!0,type:Ye.has("EXT_color_buffer_half_float")||Ye.has("EXT_color_buffer_float")?1016:1009,minFilter:1008,samples:4,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:Ze.workingColorSpace}));const re=u.state.transmissionRenderTarget[Y.id],de=Y.viewport||D;re.setSize(de.z*M.transmissionResolutionScale,de.w*M.transmissionResolutionScale);const ve=M.getRenderTarget();M.setRenderTarget(re),M.getClearColor(q),N=M.getClearAlpha(),N<1&&M.setClearColor(16777215,.5),M.clear(),Ue&&Pe.render(X);const Se=M.toneMapping;M.toneMapping=0;const Le=Y.viewport;if(Y.viewport!==void 0&&(Y.viewport=void 0),u.setupLightsView(Y),J===!0&&oe.setGlobalState(M.clippingPlanes,Y),Os(T,X,Y),w.updateMultisampleRenderTarget(re),w.updateRenderTargetMipmap(re),Ye.has("WEBGL_multisampled_render_to_texture")===!1){let Ie=!1;for(let Re=0,Je=B.length;Re<Je;Re++){const tt=B[Re],gt=tt.object,dt=tt.geometry,Qe=tt.material,Ce=tt.group;if(Qe.side===2&&gt.layers.test(Y.layers)){const bt=Qe.side;Qe.side=1,Qe.needsUpdate=!0,Ho(gt,X,Y,dt,Qe,Ce),Qe.side=bt,Qe.needsUpdate=!0,Ie=!0}}Ie===!0&&(w.updateMultisampleRenderTarget(re),w.updateRenderTargetMipmap(re))}M.setRenderTarget(ve),M.setClearColor(q,N),Le!==void 0&&(Y.viewport=Le),M.toneMapping=Se}function Os(T,B,X){const Y=B.isScene===!0?B.overrideMaterial:null;for(let k=0,re=T.length;k<re;k++){const de=T[k],ve=de.object,Se=de.geometry,Le=Y===null?de.material:Y,Ie=de.group;ve.layers.test(X.layers)&&Ho(ve,B,X,Se,Le,Ie)}}function Ho(T,B,X,Y,k,re){T.onBeforeRender(M,B,X,Y,k,re),T.modelViewMatrix.multiplyMatrices(X.matrixWorldInverse,T.matrixWorld),T.normalMatrix.getNormalMatrix(T.modelViewMatrix),k.onBeforeRender(M,B,X,Y,T,re),k.transparent===!0&&k.side===2&&k.forceSinglePass===!1?(k.side=1,k.needsUpdate=!0,M.renderBufferDirect(X,B,Y,k,T,re),k.side=0,k.needsUpdate=!0,M.renderBufferDirect(X,B,Y,k,T,re),k.side=2):M.renderBufferDirect(X,B,Y,k,T,re),T.onAfterRender(M,B,X,Y,k,re)}function zs(T,B,X){B.isScene!==!0&&(B=be);const Y=Ae.get(T),k=u.state.lights,re=u.state.shadowsArray,de=k.state.version,ve=Ee.getParameters(T,k.state,re,B,X),Se=Ee.getProgramCacheKey(ve);let Le=Y.programs;Y.environment=T.isMeshStandardMaterial?B.environment:null,Y.fog=B.fog,Y.envMap=(T.isMeshStandardMaterial?V:y).get(T.envMap||Y.environment),Y.envMapRotation=Y.environment!==null&&T.envMap===null?B.environmentRotation:T.envMapRotation,Le===void 0&&(T.addEventListener("dispose",Ne),Le=new Map,Y.programs=Le);let Ie=Le.get(Se);if(Ie!==void 0){if(Y.currentProgram===Ie&&Y.lightsStateVersion===de)return Wo(T,ve),Ie}else ve.uniforms=Ee.getUniforms(T),T.onBeforeCompile(ve,M),Ie=Ee.acquireProgram(ve,Se),Le.set(Se,Ie),Y.uniforms=ve.uniforms;const Re=Y.uniforms;return(!T.isShaderMaterial&&!T.isRawShaderMaterial||T.clipping===!0)&&(Re.clippingPlanes=oe.uniform),Wo(T,ve),Y.needsLights=Gu(T),Y.lightsStateVersion=de,Y.needsLights&&(Re.ambientLightColor.value=k.state.ambient,Re.lightProbe.value=k.state.probe,Re.directionalLights.value=k.state.directional,Re.directionalLightShadows.value=k.state.directionalShadow,Re.spotLights.value=k.state.spot,Re.spotLightShadows.value=k.state.spotShadow,Re.rectAreaLights.value=k.state.rectArea,Re.ltc_1.value=k.state.rectAreaLTC1,Re.ltc_2.value=k.state.rectAreaLTC2,Re.pointLights.value=k.state.point,Re.pointLightShadows.value=k.state.pointShadow,Re.hemisphereLights.value=k.state.hemi,Re.directionalShadowMap.value=k.state.directionalShadowMap,Re.directionalShadowMatrix.value=k.state.directionalShadowMatrix,Re.spotShadowMap.value=k.state.spotShadowMap,Re.spotLightMatrix.value=k.state.spotLightMatrix,Re.spotLightMap.value=k.state.spotLightMap,Re.pointShadowMap.value=k.state.pointShadowMap,Re.pointShadowMatrix.value=k.state.pointShadowMatrix),Y.currentProgram=Ie,Y.uniformsList=null,Ie}function Vo(T){if(T.uniformsList===null){const B=T.currentProgram.getUniforms();T.uniformsList=Ps.seqWithValue(B.seq,T.uniforms)}return T.uniformsList}function Wo(T,B){const X=Ae.get(T);X.outputColorSpace=B.outputColorSpace,X.batching=B.batching,X.batchingColor=B.batchingColor,X.instancing=B.instancing,X.instancingColor=B.instancingColor,X.instancingMorph=B.instancingMorph,X.skinning=B.skinning,X.morphTargets=B.morphTargets,X.morphNormals=B.morphNormals,X.morphColors=B.morphColors,X.morphTargetsCount=B.morphTargetsCount,X.numClippingPlanes=B.numClippingPlanes,X.numIntersection=B.numClipIntersection,X.vertexAlphas=B.vertexAlphas,X.vertexTangents=B.vertexTangents,X.toneMapping=B.toneMapping}function zu(T,B,X,Y,k){B.isScene!==!0&&(B=be),w.resetTextureUnits();const re=B.fog,de=Y.isMeshStandardMaterial?B.environment:null,ve=P===null?M.outputColorSpace:P.isXRRenderTarget===!0?P.texture.colorSpace:li,Se=(Y.isMeshStandardMaterial?V:y).get(Y.envMap||de),Le=Y.vertexColors===!0&&!!X.attributes.color&&X.attributes.color.itemSize===4,Ie=!!X.attributes.tangent&&(!!Y.normalMap||Y.anisotropy>0),Re=!!X.morphAttributes.position,Je=!!X.morphAttributes.normal,tt=!!X.morphAttributes.color;let gt=0;Y.toneMapped&&(P===null||P.isXRRenderTarget===!0)&&(gt=M.toneMapping);const dt=X.morphAttributes.position||X.morphAttributes.normal||X.morphAttributes.color,Qe=dt!==void 0?dt.length:0,Ce=Ae.get(Y),bt=u.state.lights;if(J===!0&&(pe===!0||T!==v)){const It=T===v&&Y.id===x;oe.setState(Y,T,It)}let nt=!1;Y.version===Ce.__version?(Ce.needsLights&&Ce.lightsStateVersion!==bt.state.version||Ce.outputColorSpace!==ve||k.isBatchedMesh&&Ce.batching===!1||!k.isBatchedMesh&&Ce.batching===!0||k.isBatchedMesh&&Ce.batchingColor===!0&&k.colorTexture===null||k.isBatchedMesh&&Ce.batchingColor===!1&&k.colorTexture!==null||k.isInstancedMesh&&Ce.instancing===!1||!k.isInstancedMesh&&Ce.instancing===!0||k.isSkinnedMesh&&Ce.skinning===!1||!k.isSkinnedMesh&&Ce.skinning===!0||k.isInstancedMesh&&Ce.instancingColor===!0&&k.instanceColor===null||k.isInstancedMesh&&Ce.instancingColor===!1&&k.instanceColor!==null||k.isInstancedMesh&&Ce.instancingMorph===!0&&k.morphTexture===null||k.isInstancedMesh&&Ce.instancingMorph===!1&&k.morphTexture!==null||Ce.envMap!==Se||Y.fog===!0&&Ce.fog!==re||Ce.numClippingPlanes!==void 0&&(Ce.numClippingPlanes!==oe.numPlanes||Ce.numIntersection!==oe.numIntersection)||Ce.vertexAlphas!==Le||Ce.vertexTangents!==Ie||Ce.morphTargets!==Re||Ce.morphNormals!==Je||Ce.morphColors!==tt||Ce.toneMapping!==gt||Ce.morphTargetsCount!==Qe)&&(nt=!0):(nt=!0,Ce.__version=Y.version);let hn=Ce.currentProgram;nt===!0&&(hn=zs(Y,B,k));let Ni=!1,Xt=!1,ts=!1;const ht=hn.getUniforms(),jt=Ce.uniforms;if(we.useProgram(hn.program)&&(Ni=!0,Xt=!0,ts=!0),Y.id!==x&&(x=Y.id,Xt=!0),Ni||v!==T){we.buffers.depth.getReversed()?(le.copy(T.projectionMatrix),Ko(le),jo(le),ht.setValue(L,"projectionMatrix",le)):ht.setValue(L,"projectionMatrix",T.projectionMatrix),ht.setValue(L,"viewMatrix",T.matrixWorldInverse);const zt=ht.map.cameraPosition;zt!==void 0&&zt.setValue(L,Xe.setFromMatrixPosition(T.matrixWorld)),Ke.logarithmicDepthBuffer&&ht.setValue(L,"logDepthBufFC",2/(Math.log(T.far+1)/Math.LN2)),(Y.isMeshPhongMaterial||Y.isMeshToonMaterial||Y.isMeshLambertMaterial||Y.isMeshBasicMaterial||Y.isMeshStandardMaterial||Y.isShaderMaterial)&&ht.setValue(L,"isOrthographic",T.isOrthographicCamera===!0),v!==T&&(v=T,Xt=!0,ts=!0)}if(k.isSkinnedMesh){ht.setOptional(L,k,"bindMatrix"),ht.setOptional(L,k,"bindMatrixInverse");const It=k.skeleton;It&&(It.boneTexture===null&&It.computeBoneTexture(),ht.setValue(L,"boneTexture",It.boneTexture,w))}k.isBatchedMesh&&(ht.setOptional(L,k,"batchingTexture"),ht.setValue(L,"batchingTexture",k._matricesTexture,w),ht.setOptional(L,k,"batchingIdTexture"),ht.setValue(L,"batchingIdTexture",k._indirectTexture,w),ht.setOptional(L,k,"batchingColorTexture"),k._colorsTexture!==null&&ht.setValue(L,"batchingColorTexture",k._colorsTexture,w));const $t=X.morphAttributes;if(($t.position!==void 0||$t.normal!==void 0||$t.color!==void 0)&&De.update(k,X,hn),(Xt||Ce.receiveShadow!==k.receiveShadow)&&(Ce.receiveShadow=k.receiveShadow,ht.setValue(L,"receiveShadow",k.receiveShadow)),Y.isMeshGouraudMaterial&&Y.envMap!==null&&(jt.envMap.value=Se,jt.flipEnvMap.value=Se.isCubeTexture&&Se.isRenderTargetTexture===!1?-1:1),Y.isMeshStandardMaterial&&Y.envMap===null&&B.environment!==null&&(jt.envMapIntensity.value=B.environmentIntensity),Xt&&(ht.setValue(L,"toneMappingExposure",M.toneMappingExposure),Ce.needsLights&&ku(jt,ts),re&&Y.fog===!0&&ue.refreshFogUniforms(jt,re),ue.refreshMaterialUniforms(jt,Y,W,se,u.state.transmissionRenderTarget[T.id]),Ps.upload(L,Vo(Ce),jt,w)),Y.isShaderMaterial&&Y.uniformsNeedUpdate===!0&&(Ps.upload(L,Vo(Ce),jt,w),Y.uniformsNeedUpdate=!1),Y.isSpriteMaterial&&ht.setValue(L,"center",k.center),ht.setValue(L,"modelViewMatrix",k.modelViewMatrix),ht.setValue(L,"normalMatrix",k.normalMatrix),ht.setValue(L,"modelMatrix",k.matrixWorld),Y.isShaderMaterial||Y.isRawShaderMaterial){const It=Y.uniformsGroups;for(let zt=0,Kr=It.length;zt<Kr;zt++){const oi=It[zt];U.update(oi,hn),U.bind(oi,hn)}}return hn}function ku(T,B){T.ambientLightColor.needsUpdate=B,T.lightProbe.needsUpdate=B,T.directionalLights.needsUpdate=B,T.directionalLightShadows.needsUpdate=B,T.pointLights.needsUpdate=B,T.pointLightShadows.needsUpdate=B,T.spotLights.needsUpdate=B,T.spotLightShadows.needsUpdate=B,T.rectAreaLights.needsUpdate=B,T.hemisphereLights.needsUpdate=B}function Gu(T){return T.isMeshLambertMaterial||T.isMeshToonMaterial||T.isMeshPhongMaterial||T.isMeshStandardMaterial||T.isShadowMaterial||T.isShaderMaterial&&T.lights===!0}this.getActiveCubeFace=function(){return S},this.getActiveMipmapLevel=function(){return E},this.getRenderTarget=function(){return P},this.setRenderTargetTextures=function(T,B,X){Ae.get(T.texture).__webglTexture=B,Ae.get(T.depthTexture).__webglTexture=X;const Y=Ae.get(T);Y.__hasExternalTextures=!0,Y.__autoAllocateDepthBuffer=X===void 0,Y.__autoAllocateDepthBuffer||Ye.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),Y.__useRenderToTexture=!1)},this.setRenderTargetFramebuffer=function(T,B){const X=Ae.get(T);X.__webglFramebuffer=B,X.__useDefaultFramebuffer=B===void 0};const Hu=L.createFramebuffer();this.setRenderTarget=function(T,B=0,X=0){P=T,S=B,E=X;let Y=!0,k=null,re=!1,de=!1;if(T){const Se=Ae.get(T);if(Se.__useDefaultFramebuffer!==void 0)we.bindFramebuffer(L.FRAMEBUFFER,null),Y=!1;else if(Se.__webglFramebuffer===void 0)w.setupRenderTarget(T);else if(Se.__hasExternalTextures)w.rebindTextures(T,Ae.get(T.texture).__webglTexture,Ae.get(T.depthTexture).__webglTexture);else if(T.depthBuffer){const Re=T.depthTexture;if(Se.__boundDepthTexture!==Re){if(Re!==null&&Ae.has(Re)&&(T.width!==Re.image.width||T.height!==Re.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");w.setupDepthRenderbuffer(T)}}const Le=T.texture;(Le.isData3DTexture||Le.isDataArrayTexture||Le.isCompressedArrayTexture)&&(de=!0);const Ie=Ae.get(T).__webglFramebuffer;T.isWebGLCubeRenderTarget?(Array.isArray(Ie[B])?k=Ie[B][X]:k=Ie[B],re=!0):T.samples>0&&w.useMultisampledRTT(T)===!1?k=Ae.get(T).__webglMultisampledFramebuffer:Array.isArray(Ie)?k=Ie[X]:k=Ie,D.copy(T.viewport),F.copy(T.scissor),O=T.scissorTest}else D.copy(C).multiplyScalar(W).floor(),F.copy(Q).multiplyScalar(W).floor(),O=_e;if(X!==0&&(k=Hu),we.bindFramebuffer(L.FRAMEBUFFER,k)&&Y&&we.drawBuffers(T,k),we.viewport(D),we.scissor(F),we.setScissorTest(O),re){const Se=Ae.get(T.texture);L.framebufferTexture2D(L.FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_CUBE_MAP_POSITIVE_X+B,Se.__webglTexture,X)}else if(de){const Se=Ae.get(T.texture),Le=B;L.framebufferTextureLayer(L.FRAMEBUFFER,L.COLOR_ATTACHMENT0,Se.__webglTexture,X,Le)}else if(T!==null&&X!==0){const Se=Ae.get(T.texture);L.framebufferTexture2D(L.FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_2D,Se.__webglTexture,X)}x=-1},this.readRenderTargetPixels=function(T,B,X,Y,k,re,de){if(!(T&&T.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let ve=Ae.get(T).__webglFramebuffer;if(T.isWebGLCubeRenderTarget&&de!==void 0&&(ve=ve[de]),ve){we.bindFramebuffer(L.FRAMEBUFFER,ve);try{const Se=T.texture,Le=Se.format,Ie=Se.type;if(!Ke.textureFormatReadable(Le)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!Ke.textureTypeReadable(Ie)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}B>=0&&B<=T.width-Y&&X>=0&&X<=T.height-k&&L.readPixels(B,X,Y,k,Ge.convert(Le),Ge.convert(Ie),re)}finally{const Se=P!==null?Ae.get(P).__webglFramebuffer:null;we.bindFramebuffer(L.FRAMEBUFFER,Se)}}},this.readRenderTargetPixelsAsync=async function(T,B,X,Y,k,re,de){if(!(T&&T.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let ve=Ae.get(T).__webglFramebuffer;if(T.isWebGLCubeRenderTarget&&de!==void 0&&(ve=ve[de]),ve){const Se=T.texture,Le=Se.format,Ie=Se.type;if(!Ke.textureFormatReadable(Le))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!Ke.textureTypeReadable(Ie))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");if(B>=0&&B<=T.width-Y&&X>=0&&X<=T.height-k){we.bindFramebuffer(L.FRAMEBUFFER,ve);const Re=L.createBuffer();L.bindBuffer(L.PIXEL_PACK_BUFFER,Re),L.bufferData(L.PIXEL_PACK_BUFFER,re.byteLength,L.STREAM_READ),L.readPixels(B,X,Y,k,Ge.convert(Le),Ge.convert(Ie),0);const Je=P!==null?Ae.get(P).__webglFramebuffer:null;we.bindFramebuffer(L.FRAMEBUFFER,Je);const tt=L.fenceSync(L.SYNC_GPU_COMMANDS_COMPLETE,0);return L.flush(),await Yo(L,tt,4),L.bindBuffer(L.PIXEL_PACK_BUFFER,Re),L.getBufferSubData(L.PIXEL_PACK_BUFFER,0,re),L.deleteBuffer(Re),L.deleteSync(tt),re}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")}},this.copyFramebufferToTexture=function(T,B=null,X=0){T.isTexture!==!0&&(Vn("WebGLRenderer: copyFramebufferToTexture function signature has changed."),B=arguments[0]||null,T=arguments[1]);const Y=Math.pow(2,-X),k=Math.floor(T.image.width*Y),re=Math.floor(T.image.height*Y),de=B!==null?B.x:0,ve=B!==null?B.y:0;w.setTexture2D(T,0),L.copyTexSubImage2D(L.TEXTURE_2D,X,0,0,de,ve,k,re),we.unbindTexture()};const Vu=L.createFramebuffer(),Wu=L.createFramebuffer();this.copyTextureToTexture=function(T,B,X=null,Y=null,k=0,re=null){T.isTexture!==!0&&(Vn("WebGLRenderer: copyTextureToTexture function signature has changed."),Y=arguments[0]||null,T=arguments[1],B=arguments[2],re=arguments[3]||0,X=null),re===null&&(k!==0?(Vn("WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels."),re=k,k=0):re=0);let de,ve,Se,Le,Ie,Re,Je,tt,gt;const dt=T.isCompressedTexture?T.mipmaps[re]:T.image;if(X!==null)de=X.max.x-X.min.x,ve=X.max.y-X.min.y,Se=X.isBox3?X.max.z-X.min.z:1,Le=X.min.x,Ie=X.min.y,Re=X.isBox3?X.min.z:0;else{const $t=Math.pow(2,-k);de=Math.floor(dt.width*$t),ve=Math.floor(dt.height*$t),T.isDataArrayTexture?Se=dt.depth:T.isData3DTexture?Se=Math.floor(dt.depth*$t):Se=1,Le=0,Ie=0,Re=0}Y!==null?(Je=Y.x,tt=Y.y,gt=Y.z):(Je=0,tt=0,gt=0);const Qe=Ge.convert(B.format),Ce=Ge.convert(B.type);let bt;B.isData3DTexture?(w.setTexture3D(B,0),bt=L.TEXTURE_3D):B.isDataArrayTexture||B.isCompressedArrayTexture?(w.setTexture2DArray(B,0),bt=L.TEXTURE_2D_ARRAY):(w.setTexture2D(B,0),bt=L.TEXTURE_2D),L.pixelStorei(L.UNPACK_FLIP_Y_WEBGL,B.flipY),L.pixelStorei(L.UNPACK_PREMULTIPLY_ALPHA_WEBGL,B.premultiplyAlpha),L.pixelStorei(L.UNPACK_ALIGNMENT,B.unpackAlignment);const nt=L.getParameter(L.UNPACK_ROW_LENGTH),hn=L.getParameter(L.UNPACK_IMAGE_HEIGHT),Ni=L.getParameter(L.UNPACK_SKIP_PIXELS),Xt=L.getParameter(L.UNPACK_SKIP_ROWS),ts=L.getParameter(L.UNPACK_SKIP_IMAGES);L.pixelStorei(L.UNPACK_ROW_LENGTH,dt.width),L.pixelStorei(L.UNPACK_IMAGE_HEIGHT,dt.height),L.pixelStorei(L.UNPACK_SKIP_PIXELS,Le),L.pixelStorei(L.UNPACK_SKIP_ROWS,Ie),L.pixelStorei(L.UNPACK_SKIP_IMAGES,Re);const ht=T.isDataArrayTexture||T.isData3DTexture,jt=B.isDataArrayTexture||B.isData3DTexture;if(T.isDepthTexture){const $t=Ae.get(T),It=Ae.get(B),zt=Ae.get($t.__renderTarget),Kr=Ae.get(It.__renderTarget);we.bindFramebuffer(L.READ_FRAMEBUFFER,zt.__webglFramebuffer),we.bindFramebuffer(L.DRAW_FRAMEBUFFER,Kr.__webglFramebuffer);for(let oi=0;oi<Se;oi++)ht&&(L.framebufferTextureLayer(L.READ_FRAMEBUFFER,L.COLOR_ATTACHMENT0,Ae.get(T).__webglTexture,k,Re+oi),L.framebufferTextureLayer(L.DRAW_FRAMEBUFFER,L.COLOR_ATTACHMENT0,Ae.get(B).__webglTexture,re,gt+oi)),L.blitFramebuffer(Le,Ie,de,ve,Je,tt,de,ve,L.DEPTH_BUFFER_BIT,L.NEAREST);we.bindFramebuffer(L.READ_FRAMEBUFFER,null),we.bindFramebuffer(L.DRAW_FRAMEBUFFER,null)}else if(k!==0||T.isRenderTargetTexture||Ae.has(T)){const $t=Ae.get(T),It=Ae.get(B);we.bindFramebuffer(L.READ_FRAMEBUFFER,Vu),we.bindFramebuffer(L.DRAW_FRAMEBUFFER,Wu);for(let zt=0;zt<Se;zt++)ht?L.framebufferTextureLayer(L.READ_FRAMEBUFFER,L.COLOR_ATTACHMENT0,$t.__webglTexture,k,Re+zt):L.framebufferTexture2D(L.READ_FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_2D,$t.__webglTexture,k),jt?L.framebufferTextureLayer(L.DRAW_FRAMEBUFFER,L.COLOR_ATTACHMENT0,It.__webglTexture,re,gt+zt):L.framebufferTexture2D(L.DRAW_FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_2D,It.__webglTexture,re),k!==0?L.blitFramebuffer(Le,Ie,de,ve,Je,tt,de,ve,L.COLOR_BUFFER_BIT,L.NEAREST):jt?L.copyTexSubImage3D(bt,re,Je,tt,gt+zt,Le,Ie,de,ve):L.copyTexSubImage2D(bt,re,Je,tt,Le,Ie,de,ve);we.bindFramebuffer(L.READ_FRAMEBUFFER,null),we.bindFramebuffer(L.DRAW_FRAMEBUFFER,null)}else jt?T.isDataTexture||T.isData3DTexture?L.texSubImage3D(bt,re,Je,tt,gt,de,ve,Se,Qe,Ce,dt.data):B.isCompressedArrayTexture?L.compressedTexSubImage3D(bt,re,Je,tt,gt,de,ve,Se,Qe,dt.data):L.texSubImage3D(bt,re,Je,tt,gt,de,ve,Se,Qe,Ce,dt):T.isDataTexture?L.texSubImage2D(L.TEXTURE_2D,re,Je,tt,de,ve,Qe,Ce,dt.data):T.isCompressedTexture?L.compressedTexSubImage2D(L.TEXTURE_2D,re,Je,tt,dt.width,dt.height,Qe,dt.data):L.texSubImage2D(L.TEXTURE_2D,re,Je,tt,de,ve,Qe,Ce,dt);L.pixelStorei(L.UNPACK_ROW_LENGTH,nt),L.pixelStorei(L.UNPACK_IMAGE_HEIGHT,hn),L.pixelStorei(L.UNPACK_SKIP_PIXELS,Ni),L.pixelStorei(L.UNPACK_SKIP_ROWS,Xt),L.pixelStorei(L.UNPACK_SKIP_IMAGES,ts),re===0&&B.generateMipmaps&&L.generateMipmap(bt),we.unbindTexture()},this.copyTextureToTexture3D=function(T,B,X=null,Y=null,k=0){return T.isTexture!==!0&&(Vn("WebGLRenderer: copyTextureToTexture3D function signature has changed."),X=arguments[0]||null,Y=arguments[1]||null,T=arguments[2],B=arguments[3],k=arguments[4]||0),Vn('WebGLRenderer: copyTextureToTexture3D function has been deprecated. Use "copyTextureToTexture" instead.'),this.copyTextureToTexture(T,B,X,Y,k)},this.initRenderTarget=function(T){Ae.get(T).__webglFramebuffer===void 0&&w.setupRenderTarget(T)},this.initTexture=function(T){T.isCubeTexture?w.setTextureCube(T,0):T.isData3DTexture?w.setTexture3D(T,0):T.isDataArrayTexture||T.isCompressedArrayTexture?w.setTexture2DArray(T,0):w.setTexture2D(T,0),we.unbindTexture()},this.resetState=function(){S=0,E=0,P=null,we.reset(),ot.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return 2e3}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;const t=this.getContext();t.drawingBufferColorspace=Ze._getDrawingBufferColorSpace(e),t.unpackColorSpace=Ze._getUnpackColorSpace()}}function En(i,e,t,n=1,s=1){const r=document.createElement("canvas");r.width=i,r.height=e;const a=r.getContext("2d");a.imageSmoothingEnabled=!1,t(a,i,e);const o=new Al(r);return o.magFilter=1003,o.minFilter=1003,o.generateMipmaps=!1,o.colorSpace=Ut,(n>1||s>1)&&(o.wrapS=1e3,o.wrapT=1e3,o.repeat.set(n,s)),o.needsUpdate=!0,o}function kd(){return En(32,32,i=>{const e=["#7d563c","#744e36","#865e43","#6e4932"];for(let t=0;t<4;t++){const n=t*8;i.fillStyle=e[t],i.fillRect(0,n,32,8),i.fillStyle="rgba(255, 234, 196, 0.16)",i.fillRect(2,n+1,26,1),i.fillStyle="rgba(28, 16, 10, 0.34)",i.fillRect(0,n+7,32,1);const s=t%2*16+6;i.fillStyle="#4a2e1d",i.fillRect(s,n,1,8),i.fillStyle="#362014",i.fillRect((s+2)%32,n+2,1,1),i.fillRect((s+2)%32,n+5,1,1)}},11,6)}function Gd(){return En(64,32,i=>{i.fillStyle="#40364c",i.fillRect(0,0,64,20);const e=["#574a66","#4e425c","#615372","#493e56"];for(let t=0;t<4;t++){const n=t*5,s=t%2*8;for(let r=0;r<5;r++){const a=(r*16+s)%64;i.fillStyle=e[(t*3+r)%e.length],i.fillRect(a,n,15,4),i.fillStyle="rgba(255,240,215,0.12)",i.fillRect(a,n,15,1)}}i.fillStyle="#8c5e3c",i.fillRect(0,20,64,2),i.fillStyle="#69442b",i.fillRect(0,22,64,10);for(let t=0;t<64;t+=8)i.fillStyle="#4a2d1b",i.fillRect(t,22,1,10),i.fillStyle="rgba(255,224,180,0.14)",i.fillRect(t+1,22,1,10)},6,1)}function Hd(){return En(64,40,(i,e,t)=>{i.fillStyle="#9c2c3f",i.fillRect(0,0,e,t),i.strokeStyle="#f5cb62",i.lineWidth=2,i.strokeRect(3,3,e-6,t-6),i.strokeStyle="#c43e52",i.strokeRect(6,6,e-12,t-12),i.fillStyle="#f7d576";for(let n=-7;n<=7;n++){const s=7-Math.abs(n);i.fillRect(e/2-s,t/2+n,s*2,1)}i.fillStyle="#b53449";for(let n=-4;n<=4;n++){const s=4-Math.abs(n);i.fillRect(e/2-s,t/2+n,s*2,1)}i.fillStyle="#ffe28e";for(let n=2;n<e-2;n+=4)i.fillRect(n,0,2,2),i.fillRect(n,t-2,2,2)})}function Rr(i,e,t){return En(48,48,(n,s,r)=>{n.fillStyle="#7a5034",n.fillRect(0,0,s,r),n.fillStyle="#9c6a48",n.fillRect(1,1,s-2,2),n.fillStyle=i,n.fillRect(4,4,s-8,r-8),n.fillStyle=e;for(let a=5;a<r-5;a+=2)for(let o=5+(a%4===1?0:1);o<s-5;o+=3)n.fillRect(o,a,1,1);n.strokeStyle=t,n.lineWidth=1,n.strokeRect(6.5,6.5,s-13,r-13)})}function Vd(i,e){return En(32,48,t=>{if(t.fillStyle="#1b1524",t.fillRect(0,0,32,48),t.fillStyle=i,t.fillRect(2,2,28,6),t.fillStyle="#fff5d6",t.fillRect(5,4,22,2),t.fillStyle="#0c0910",t.fillRect(3,10,26,18),t.fillStyle=e==="duel"?"#241838":"#102430",t.fillRect(4,11,24,16),e==="duel")t.fillStyle="#ff6d59",t.fillRect(7,17,5,7),t.fillStyle="#85d6ff",t.fillRect(20,17,5,7),t.fillStyle="#ffe585",t.fillRect(14,18,4,3);else{const n=["#7ef4ff","#ff74a4","#ffe578"];for(let s=0;s<12;s++){const r=s/12*Math.PI*2,a=16+Math.round(Math.cos(r)*6),o=19+Math.round(Math.sin(r)*5);t.fillStyle=n[s%3],t.fillRect(a,o,2,2)}t.fillStyle="#ffffff",t.fillRect(15,18,2,2)}t.fillStyle="#332842",t.fillRect(2,30,28,5),t.fillStyle="#ff5757",t.fillRect(7,31,3,3),t.fillStyle="#ffd562",t.fillRect(18,32,2,2),t.fillStyle="#5ee6a0",t.fillRect(22,32,2,2),t.fillStyle="#2a2136",t.fillRect(10,38,12,7),t.fillStyle=i,t.fillRect(13,40,2,3),t.fillRect(17,40,2,3)})}function fo(i){return En(48,36,e=>{e.fillStyle="#3c3442",e.fillRect(0,0,48,36),e.fillStyle="#5c402c",e.fillRect(0,2,48,5),e.fillStyle="#2a2330";for(let n=8;n<36;n+=6)e.fillRect(0,n,48,1);e.fillStyle="#120b10",e.fillRect(10,12,28,24),e.fillStyle="#5a321e",e.fillRect(14,30,20,4);const t=i===0?0:1;e.fillStyle="#d93829",e.fillRect(14,20-t,20,11+t),e.fillStyle="#ff8c2c",e.fillRect(16+t,17,16-t,13),e.fillStyle="#ffd85c",e.fillRect(19,21-t,10,9),e.fillStyle="#fff9d6",e.fillRect(22-t,25,4,5)})}function Cr(i){return En(32,32,e=>{i==="revolver"?(e.fillStyle="#140f17",e.fillRect(7,7,18,18),e.fillStyle="#5a6375",e.fillRect(8,8,16,16),e.fillStyle="#9aa6ba",e.fillRect(9,9,14,2),[[16,11],[20,13],[20,18],[16,20],[12,18],[12,13]].forEach(([n,s],r)=>{e.fillStyle=r===0?"#ff5e4d":"#f2c15a",e.fillRect(n-1,s-1,3,3)}),e.fillStyle="#140f17",e.fillRect(15,15,2,2)):i==="jokers"?(e.fillStyle="#140f17",e.fillRect(4,5,13,19),e.fillStyle="#fbf4e4",e.fillRect(5,6,11,17),e.fillStyle="#d12438",e.fillRect(7,8,2,4),e.fillRect(8,13,5,5),e.fillStyle="#140f17",e.fillRect(15,8,13,19),e.fillStyle="#fbf4e4",e.fillRect(16,9,11,17),e.fillStyle="#1e7a56",e.fillRect(18,11,2,4),e.fillRect(19,16,5,5)):i==="board"?(e.fillStyle="#5c3c28",e.fillRect(2,4,28,24),e.fillStyle="#2d2018",e.fillRect(4,6,24,20),e.fillStyle="#f2d9a0",e.fillRect(6,8,9,11),e.fillStyle="#ffd25a",e.fillRect(17,9,9,7),e.fillStyle="#d94848",e.fillRect(10,8,2,2),e.fillRect(21,9,2,2)):(e.fillStyle="#c89b3c",e.fillRect(6,2,20,28),e.fillStyle="#6eb8d6",e.fillRect(9,5,14,22),e.fillStyle="#c9f3ff",e.fillRect(11,7,3,10),e.fillRect(15,10,2,6))})}function Wd(){return En(16,16,i=>{for(let e=0;e<16;e++)for(let t=0;t<16;t++){const n=(t-7.5)/7,s=(e-7.5)/5.5,r=n*n+s*s;r<.6?(i.fillStyle="rgba(8, 5, 12, 0.52)",i.fillRect(t,e,1,1)):r<1&&(i.fillStyle="rgba(8, 5, 12, 0.25)",i.fillRect(t,e,1,1))}})}const Ls=[{head:"#d98236",face:"#fae6c3",ear:"#b86220",cloak:"#a82c38",trim:"#f2c15a",eye:"#140f17"},{head:"#2b2638",face:"#3e364f",ear:"#574a70",cloak:"#2c5c4a",trim:"#66f0b0",eye:"#ffd954"},{head:"#f0e8da",face:"#ffffff",ear:"#d1c4b2",cloak:"#352a45",trim:"#c592ff",eye:"#ff5c5c"},{head:"#50c482",face:"#7aeaa8",ear:"#349660",cloak:"#29486b",trim:"#82d8ff",eye:"#140f17"},{head:"#e35d3b",face:"#ffd9b8",ear:"#b33c22",cloak:"#3b2e2a",trim:"#ff9a3c",eye:"#140f17"},{head:"#e8c49a",face:"#f7dec0",ear:"#3a3240",cloak:"#2e3c5e",trim:"#6ad8ff",eye:"#140f17"},{head:"#62b856",face:"#92e07c",ear:"#418a3a",cloak:"#6b3e26",trim:"#f4c752",eye:"#140f17"},{head:"#a87ce6",face:"#d8c2ff",ear:"#7848b8",cloak:"#21192e",trim:"#ff75a8",eye:"#ffe878"}],uo=new Map;function po(i,e){const t=(i%Ls.length+Ls.length)%Ls.length,n=e%4,s=`${t}_${n}`,r=uo.get(s);if(r)return r;const a=Ls[t],o=En(20,24,l=>{const c=n===1?1:0,f=n===2?-1:n===3?1:0,h=-f,d=(p,_,g,m,u)=>{l.fillStyle=u,l.fillRect(p,_,g,m)};d(4,2+c,3,3,"#140f17"),d(13,2+c,3,3,"#140f17"),d(5,3+c,2,2,a.ear),d(13,3+c,2,2,a.ear),d(4,4+c,12,9,"#140f17"),d(5,5+c,10,7,a.head),d(6,7+c,8,5,a.face),t===5?(d(5,7+c,10,3,"#140f17"),d(6,8+c,3,1,"#78e6ff"),d(11,8+c,3,1,"#78e6ff")):(d(6,8+c,2,2,a.eye),d(12,8+c,2,2,a.eye),d(6,8+c,1,1,"#ffffff"),d(12,8+c,1,1,"#ffffff")),d(4,13+c,12,7,"#140f17"),d(5,14+c,10,5,a.cloak),d(5,14+c,10,1,a.trim),d(9,15+c,2,4,a.trim),d(3,14+c+(f>0?1:0),2,4,"#140f17"),d(15,14+c+(h>0?1:0),2,4,"#140f17"),d(5,20+Math.min(0,f),4,3,"#140f17"),d(6,20+Math.min(0,f),2,2,"#5c3c28"),d(11,20+Math.min(0,h),4,3,"#140f17"),d(12,20+Math.min(0,h),2,2,"#5c3c28")});return uo.set(s,o),o}const ei=2048;class Xd{constructor(e){K(this,"inst");K(this,"slots");K(this,"cursor",0);K(this,"dummy",new _t);K(this,"tmpColor",new Be);K(this,"rings",[]);K(this,"bolts",[]);K(this,"scene");K(this,"spellLight");K(this,"lightLife",0);K(this,"lightMax",.4);K(this,"lightPeak",0);K(this,"ambientIndices",[]);this.scene=e;const t=new St(.14,.14,.14),n=new tn({color:16777215,transparent:!0,opacity:.95});this.inst=new Sl(t,n,ei),this.inst.instanceMatrix.setUsage(35048),this.inst.frustumCulled=!1,this.slots=Array.from({length:ei},()=>({active:!1,x:0,y:-99,z:0,vx:0,vy:0,vz:0,g:0,drag:.96,life:0,maxLife:1,size:1,bounce:0,spin:!1,r:1,gr:1,b:1})),this.dummy.position.set(0,-99,0),this.dummy.scale.set(0,0,0),this.dummy.updateMatrix();for(let s=0;s<ei;s++)this.inst.setMatrixAt(s,this.dummy.matrix),this.inst.setColorAt(s,this.tmpColor.setHex(16777215));e.add(this.inst),this.spellLight=new jn(16758876,0,12,1.6),this.spellLight.position.set(0,2.2,0),e.add(this.spellLight);for(let s=0;s<36;s++){const r=this.alloc();this.ambientIndices.push(r);const a=this.slots[r];a.active=!0,a.x=(Math.random()-.5)*16,a.y=.3+Math.random()*4.2,a.z=(Math.random()-.5)*9.5,a.vx=(Math.random()-.5)*.25,a.vy=.18+Math.random()*.28,a.vz=(Math.random()-.5)*.2,a.maxLife=9999,a.size=s<12?.65:.42;const o=s<12?16754764:16770224;this.tmpColor.setHex(o),a.r=this.tmpColor.r,a.gr=this.tmpColor.g,a.b=this.tmpColor.b}}alloc(){for(let t=0;t<64;t++){const n=this.cursor;if(this.cursor=(this.cursor+1)%ei,this.slots[n].maxLife<9e3&&!this.slots[n].active)return n}for(;this.slots[this.cursor].maxLife>=9e3;)this.cursor=(this.cursor+1)%ei;const e=this.cursor;return this.cursor=(this.cursor+1)%ei,e}emit(e){const t=this.alloc(),n=this.slots[t];n.active=!0,n.x=e.x,n.y=e.y,n.z=e.z,n.vx=e.vx,n.vy=e.vy,n.vz=e.vz,n.g=e.g??-9.5,n.drag=e.drag??.96,n.life=0,n.maxLife=e.maxLife,n.size=e.size??1,n.bounce=e.bounce??0,n.spin=e.spin??!1,this.tmpColor.setHex(e.color),n.r=this.tmpColor.r,n.gr=this.tmpColor.g,n.b=this.tmpColor.b}flashLight(e,t,n,s,r,a){this.spellLight.color.setHex(s),this.spellLight.position.set(e,t,n),this.lightPeak=r,this.lightMax=a,this.lightLife=a}addFloorRing(e,t,n,s,r,a=!0,o=0){const l=new Ki(.76,1,a?8:20),c=new tn({color:n,side:2,transparent:!0,opacity:.9}),f=new He(l,c);f.rotation.x=-Math.PI/2,f.position.set(e,.06,t),f.scale.set(.25,.25,1),this.scene.add(f),this.rings.push({mesh:f,life:0,maxLife:r,maxScale:s,rotSpeed:o})}spawnFootstepDust(e,t){for(let n=0;n<3;n++)this.emit({x:e+(Math.random()-.5)*.28,y:.08,z:t+(Math.random()-.5)*.2,vx:(Math.random()-.5)*.8,vy:.6+Math.random()*.7,vz:(Math.random()-.5)*.8,g:-1.5,drag:.9,maxLife:.32+Math.random()*.16,size:.65,color:14271136})}spawnDashBurst(e,t){this.addFloorRing(e,t,9367807,1.15,.28,!0,2.5);for(let n=0;n<12;n++){const s=Math.random()*Math.PI*2;this.emit({x:e,y:.35+Math.random()*.5,z:t,vx:Math.cos(s)*(1.2+Math.random()*2.2),vy:.8+Math.random()*1.6,vz:Math.sin(s)*(1.2+Math.random()*2.2),g:-4,drag:.92,maxLife:.3+Math.random()*.2,size:.85,color:n%2===0?16777215:7923455})}}spawnDanmakuPreview(e,t){this.flashLight(e,1.6,t,7006463,9,.55),this.addFloorRing(e,t,7006463,3.2,.6,!1,4);const n=[7926015,16740518,16770155,12092159];for(let s=0;s<64;s++){const r=s/16*Math.PI*2+s*.14,a=2.4+s%4*1.15;this.emit({x:e,y:.75,z:t,vx:Math.cos(r)*a,vy:.2,vz:Math.sin(r)*a,g:0,drag:.992,maxLife:1.15,size:1.1,color:n[s%n.length]})}}castSpell(e,t,n){switch(e){case"FireBurst":{this.flashLight(t,1.6,n,16742958,14,.55),this.addFloorRing(t,n,16747566,2.2,.42,!1);const s=[16774850,16762954,16739878,14233124];for(let r=0;r<42;r++){const a=Math.random()*Math.PI*2,o=1+Math.random()*3.8;this.emit({x:t+(Math.random()-.5)*.4,y:.25+Math.random()*.4,z:n+(Math.random()-.5)*.4,vx:Math.cos(a)*o,vy:2.4+Math.random()*4.4,vz:Math.sin(a)*o,g:r<16?1.5:-9,drag:.94,maxLife:.45+Math.random()*.45,size:r<14?1.5:.9,bounce:.4,color:s[r%s.length]})}break}case"Lightning":{this.flashLight(t,2.8,n,9368319,18,.36),this.addFloorRing(t,n,9368319,2.1,.36,!0);const s=[];for(let l=0;l<=9;l++){const c=l/9,f=l===0||l===9?0:.7;s.push(new z(t+(Math.random()-.5)*f,7.5*(1-c)+.15,n+(Math.random()-.5)*f))}const r=new sn().setFromPoints(s),a=new Ta({color:12122367,transparent:!0,opacity:1}),o=new Tl(r,a);this.scene.add(o),this.bolts.push({line:o,life:0,maxLife:.35});for(let l=0;l<28;l++){const c=Math.random()*Math.PI*2,f=2+Math.random()*4.2;this.emit({x:t,y:.4,z:n,vx:Math.cos(c)*f,vy:2+Math.random()*3.8,vz:Math.sin(c)*f,g:-13,drag:.94,maxLife:.35+Math.random()*.28,size:.85,bounce:.55,color:l%2===0?16777215:7137535})}break}case"FrostNova":{this.flashLight(t,1.4,n,7133439,11,.55),this.addFloorRing(t,n,9629951,3,.55,!0,1.4),this.addFloorRing(t,n,16777215,1.9,.4,!0,-2);for(let s=0;s<32;s++){const r=s/32*Math.PI*2,a=2.6+Math.random()*2.4;this.emit({x:t,y:.35,z:n,vx:Math.cos(r)*a,vy:1+Math.random()*2.2,vz:Math.sin(r)*a,g:-5.5,drag:.93,maxLife:.55+Math.random()*.3,size:1.15,bounce:.3,color:s%3===0?16777215:7529215})}break}case"SwordSlash":{this.flashLight(t,1.4,n,16769154,12,.32),this.addFloorRing(t,n,16769154,2,.3,!1);for(let s=0;s<34;s++){const r=s/34*2-1,a=s%2===0?1:-1;this.emit({x:t+r*1.4,y:.9+r*a*.7,z:n+(Math.random()-.5)*.3,vx:r*3.2,vy:1.6+Math.random()*2,vz:(Math.random()-.5)*2.4,g:-10,drag:.92,maxLife:.3+Math.random()*.25,size:s%3===0?1.3:.85,bounce:.45,color:s%3===0?16777215:16760402})}break}case"MagicCircle":{this.flashLight(t,1.5,n,13208319,12,.85),this.addFloorRing(t,n,13208319,2.4,.95,!0,3.2),this.addFloorRing(t,n,16777215,1.6,.8,!0,-4);for(let s=0;s<30;s++){const r=s/30*Math.PI*2;this.emit({x:t+Math.cos(r)*1.4,y:.12,z:n+Math.sin(r)*1.4,vx:0,vy:2.2+Math.random()*2.6,vz:0,g:.5,drag:.97,maxLife:.65+Math.random()*.35,size:.95,color:s%2===0?14264575:16777215})}break}case"CoinRain":{this.flashLight(t,2,n,16765530,9,.6);for(let s=0;s<36;s++){const r=Math.random()*Math.PI*2,a=1+Math.random()*3;this.emit({x:t+(Math.random()-.5)*1.2,y:1.6+Math.random()*1.5,z:n+(Math.random()-.5)*1.2,vx:Math.cos(r)*a,vy:2.5+Math.random()*3.2,vz:Math.sin(r)*a,g:-13.5,drag:.99,maxLife:1.15+Math.random()*.45,size:1.15,bounce:.58,spin:!0,color:s%3===0?16774584:16106818})}break}case"PixelNuke":{this.flashLight(t,2.2,n,16749624,22,.72),this.addFloorRing(t,n,16739894,4.2,.62,!1),this.addFloorRing(t,n,16773298,2.8,.45,!0,3);const s=[16777215,16770162,16747564,15218732,6037546];for(let r=0;r<80;r++){const a=Math.random()*Math.PI*2,o=1.4+Math.random()*6.4;this.emit({x:t,y:.35,z:n,vx:Math.cos(a)*o,vy:2.8+Math.random()*6.5,vz:Math.sin(a)*o,g:r<24?-3:-12.5,drag:.94,maxLife:.55+Math.random()*.6,size:r<24?1.8:1,bounce:.5,color:s[r%s.length]})}break}default:{this.flashLight(t,1.8,n,16752328,8,.45);const s=[16739211,16765286,6746288,7002367,13208319,16774622];for(let r=0;r<42;r++){const a=Math.random()*Math.PI*2,o=1.2+Math.random()*3.4;this.emit({x:t,y:.9,z:n,vx:Math.cos(a)*o,vy:3+Math.random()*3.8,vz:Math.sin(a)*o,g:-7.5,drag:.96,maxLife:.95+Math.random()*.5,size:1,bounce:.35,spin:!0,color:s[r%s.length]})}break}}}step(e,t){if(this.lightLife>0){this.lightLife=Math.max(0,this.lightLife-e);const s=this.lightLife/this.lightMax;this.spellLight.intensity=this.lightPeak*s*s}else this.spellLight.intensity=0;let n=!1;for(let s=0;s<ei;s++){const r=this.slots[s];if(!r.active)continue;if(n=!0,r.maxLife>=9e3){r.x+=(r.vx+Math.sin(t*.9+s)*.16)*e,r.y+=r.vy*e,r.z+=r.vz*e,r.y>4.6&&(r.y=.25,r.x=(Math.random()-.5)*16,r.z=(Math.random()-.5)*9.5);const l=.55+.45*Math.sin(t*2.5+s*1.7);this.dummy.position.set(r.x,r.y,r.z),this.dummy.rotation.set(0,0,0),this.dummy.scale.setScalar(r.size*l),this.dummy.updateMatrix(),this.inst.setMatrixAt(s,this.dummy.matrix),this.inst.setColorAt(s,this.tmpColor.setRGB(r.r,r.gr,r.b));continue}if(r.life+=e,r.life>=r.maxLife){r.active=!1,this.dummy.position.set(0,-99,0),this.dummy.scale.set(0,0,0),this.dummy.updateMatrix(),this.inst.setMatrixAt(s,this.dummy.matrix);continue}const a=r.life/r.maxLife;r.vx*=r.drag,r.vz*=r.drag,r.vy=r.vy*r.drag+r.g*e,r.x+=r.vx*e,r.y+=r.vy*e,r.z+=r.vz*e,r.y<.07&&(r.y=.07,r.bounce>0&&Math.abs(r.vy)>.6?(r.vy=Math.abs(r.vy)*r.bounce,r.vx*=.8,r.vz*=.8):r.vy=0);const o=r.size*(a>.65?(1-a)/.35:1);this.dummy.position.set(r.x,r.y,r.z),r.spin?this.dummy.rotation.set(t*8+s,t*12+s,0):this.dummy.rotation.set(0,0,0),this.dummy.scale.setScalar(Math.max(.01,o)),this.dummy.updateMatrix(),this.inst.setMatrixAt(s,this.dummy.matrix),this.inst.setColorAt(s,this.tmpColor.setRGB(r.r,r.gr,r.b))}n&&(this.inst.instanceMatrix.needsUpdate=!0,this.inst.instanceColor&&(this.inst.instanceColor.needsUpdate=!0));for(let s=this.rings.length-1;s>=0;s--){const r=this.rings[s];if(r.life+=e,r.life>=r.maxLife){this.scene.remove(r.mesh),r.mesh.geometry.dispose(),r.mesh.material.dispose(),this.rings.splice(s,1);continue}const a=r.life/r.maxLife,o=1-(1-a)*(1-a),l=.25+(r.maxScale-.25)*o;r.mesh.scale.set(l,l,1),r.mesh.rotation.z+=r.rotSpeed*e,r.mesh.material.opacity=Math.max(0,(1-a)*.92)}for(let s=this.bolts.length-1;s>=0;s--){const r=this.bolts[s];if(r.life+=e,r.life>=r.maxLife){this.scene.remove(r.line),r.line.geometry.dispose(),r.line.material.dispose(),this.bolts.splice(s,1);continue}r.line.material.opacity=1-r.life/r.maxLife}}}function qd(i,e){if(i==="liars"){const t=[[-6.4,-.25,3],[-3.2,-.25,2],[-4.8,1.05,1],[-4.8,-1.55,0],[-6.05,.9,3],[-3.55,.9,2]];return t[e%t.length]}if(i==="doudizhu"){const t=[[3.25,0,3],[6.35,0,2],[4.8,-1.5,0]];return t[e%t.length]}if(i==="duel"){const t=[[6.3,-2.95,1],[7.3,-2.95,1]];return t[e%t.length]}if(i==="firepower"){const t=[[-1.45,-.35,3],[1.45,-.35,2],[-.65,.9,1],[.65,.9,1]];return t[e%t.length]}return[0,1.8,1]}const Yd=`
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`,Kd=`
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
`;class jd{constructor(e,t){K(this,"container");K(this,"labelsLayer");K(this,"cb");K(this,"renderer");K(this,"scene");K(this,"camera");K(this,"rt");K(this,"postScene");K(this,"postCam");K(this,"postMat");K(this,"vfx");K(this,"hearthLight");K(this,"hearthMesh");K(this,"hearthTex0");K(this,"hearthTex1");K(this,"shadowTex");K(this,"stations",[]);K(this,"barrels",[]);K(this,"actors",new Map);K(this,"myId","");K(this,"currentRoomMode","LiarsDeck");K(this,"isRoomPlaying",!1);K(this,"onlineCount",1);K(this,"tables",[]);K(this,"myTableId",null);K(this,"mySeatIdx",null);K(this,"seatGraceTimer",0);K(this,"moveOutAccum",0);K(this,"keys",new Set);K(this,"joyX",0);K(this,"joyY",0);K(this,"waypoint",null);K(this,"waypointMesh");K(this,"nearestStation",null);K(this,"nearestFriend",null);K(this,"rafId",0);K(this,"lastNow",0);K(this,"elapsed",0);K(this,"hitStopTimer",0);K(this,"cameraTrauma",0);K(this,"lastNetSend",0);K(this,"lastSentMoving",!1);K(this,"disposed",!1);K(this,"BOUND_X",9.2);K(this,"BOUND_Z_MIN",-4.5);K(this,"BOUND_Z_MAX",4.5);K(this,"keyDownHandler");K(this,"keyUpHandler");K(this,"pointerDownHandler");this.container=e,this.cb=t;const n=1160,s=584;this.renderer=new zd({antialias:!1,alpha:!1,powerPreference:"high-performance"}),this.renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5)),this.renderer.setSize(n,s,!1),this.renderer.shadowMap.enabled=!0,this.renderer.shadowMap.type=2,this.renderer.outputColorSpace=Ut,this.renderer.toneMapping=4,this.renderer.toneMappingExposure=1.32,this.renderer.domElement.className="hd2d-canvas",this.container.innerHTML="",this.container.appendChild(this.renderer.domElement),this.labelsLayer=document.createElement("div"),this.labelsLayer.className="hd2d-labels-layer",this.container.appendChild(this.labelsLayer),this.scene=new ya,this.scene.background=new Be(2300715),this.scene.fog=new dr(2497839,.008),this.camera=new Ht(35,n/s,.2,65),this.camera.position.set(0,9.6,12.2),this.camera.lookAt(0,.4,-.5);const r=Math.round(n*Math.min(window.devicePixelRatio||1,1.5)),a=Math.round(s*Math.min(window.devicePixelRatio||1,1.5));this.rt=new Ln(r,a,{minFilter:1006,magFilter:1006}),this.postScene=new ya,this.postCam=new vr(-1,1,1,-1,0,1),this.postMat=new bn({vertexShader:Yd,fragmentShader:Kd,uniforms:{tDiffuse:{value:this.rt.texture},uTexel:{value:new We(1/r,1/a)},uTime:{value:0},uTrauma:{value:0}}});const o=new He(new Yt(2,2),this.postMat);this.postScene.add(o),this.shadowTex=Wd(),this.vfx=new Xd(this.scene),this.buildTavernWorld(),this.buildWaypointRing(),this.keyDownHandler=l=>this.onKeyDown(l),this.keyUpHandler=l=>this.onKeyUp(l),this.pointerDownHandler=l=>this.onCanvasClick(l),window.addEventListener("keydown",this.keyDownHandler),window.addEventListener("keyup",this.keyUpHandler),this.renderer.domElement.addEventListener("pointerdown",this.pointerDownHandler),this.lastNow=performance.now(),this.rafId=requestAnimationFrame(l=>this.loop(l))}buildTavernWorld(){const e=new Il(16773596,1.25);this.scene.add(e);const t=new Cl(16774885,7033466,1.35);this.scene.add(t);for(const h of[-5.2,0,5.2]){const d=new jn(16769197,9.5,22,.85);d.position.set(h,5.4,.8),this.scene.add(d)}const n=new Ll(16774626,1.25);n.position.set(-5,14,9),n.castShadow=!0,n.shadow.mapSize.set(1024,1024),n.shadow.camera.near=2,n.shadow.camera.far=34,n.shadow.camera.left=-13,n.shadow.camera.right=13,n.shadow.camera.top=9,n.shadow.camera.bottom=-9,n.shadow.bias=-.001,this.scene.add(n);const s=new He(new Yt(23,12.5),new wt({map:kd(),roughness:.82,metalness:.04}));s.rotation.x=-Math.PI/2,s.receiveShadow=!0,this.scene.add(s);const r=new He(new Yt(6.2,3.8),new wt({map:Hd(),roughness:.9}));r.rotation.x=-Math.PI/2,r.position.set(0,.02,.85),r.receiveShadow=!0,this.scene.add(r);const a=Gd(),o=new He(new St(23,4.6,.5),new wt({map:a,roughness:.86}));o.position.set(0,2.3,-5.8),o.receiveShadow=!0,this.scene.add(o);const l=new wt({color:4535624,roughness:.88}),c=new He(new St(.5,4.6,12.5),l);c.position.set(-10.8,2.3,0),this.scene.add(c);const f=new He(new St(.5,4.6,12.5),l);f.position.set(10.8,2.3,0),this.scene.add(f);for(const h of[-3.4,3.4,-8.8,8.8]){const d=new He(new St(.32,.48,.28),new tn({color:16769674}));d.position.set(h,2.85,-5.42),this.scene.add(d);const p=new jn(16763248,5.5,11,1);p.position.set(h,2.75,-4.9),this.scene.add(p)}this.hearthTex0=fo(0),this.hearthTex1=fo(1),this.hearthMesh=new He(new St(3,2.3,.95),new wt({map:this.hearthTex0,roughness:.82})),this.hearthMesh.position.set(0,1.15,-5.15),this.hearthMesh.castShadow=!0,this.hearthMesh.receiveShadow=!0,this.scene.add(this.hearthMesh),this.hearthLight=new jn(16751172,11.5,15,1.1),this.hearthLight.position.set(0,1.4,-4.35),this.hearthLight.castShadow=!0,this.scene.add(this.hearthLight),this.stations=[{id:"liars",label:"骗子酒馆",sub:"2-6人 · 左轮赌桌",x:-4.8,z:-.25,radius:2.35,colHalfW:1.35,colHalfD:1.1,color:16174964},{id:"doudizhu",label:"欢乐斗地主",sub:"3人 · 抢地主方桌",x:4.8,z:-.25,radius:2.35,colHalfW:1.35,colHalfD:1.1,color:6613930},{id:"duel",label:"蓄能对决",sub:"1V1 · 格斗街机",x:6.8,z:-4.1,radius:1.95,colHalfW:.9,colHalfD:.75,color:13673215},{id:"firepower",label:"火力过载",sub:"1-4人 · 合作防线战台",x:0,z:-.35,radius:2.25,colHalfW:1.15,colHalfD:.8,color:16752451},{id:"danmaku",label:"弹幕试炼机",sub:"万级弹幕预览 · 按E体验",x:-6.8,z:-4.1,radius:1.95,colHalfW:.9,colHalfD:.75,color:7794687},{id:"board",label:"车队处刑榜",sub:"战绩排行公告牌",x:0,z:-4.3,radius:1.85,colHalfW:1.4,colHalfD:.5,color:16767093},{id:"mirror",label:"换装穿衣镜",sub:"修改昵称与像素头像",x:-7,z:1.85,radius:1.85,colHalfW:.75,colHalfD:.55,color:9367807}];for(const h of this.stations)this.buildStationProp(h);this.addBarrel(-1.7,2.35),this.addBarrel(1.9,2.25)}buildStationProp(e){const t=new Ki(e.radius-.16,e.radius,24),n=new tn({color:e.color,side:2,transparent:!0,opacity:.28}),s=new He(t,n);s.rotation.x=-Math.PI/2,s.position.set(e.x,.04,e.z),this.scene.add(s),e.ringMesh=s;const r=new wt({color:4927263,roughness:.9}),a=new wt({color:7029547,roughness:.85});if(e.id==="liars"||e.id==="doudizhu"){const l=e.id==="liars"?Rr("#2d5945","#234736","#f2c766"):Rr("#1f6e50","#17573e","#76f5b8"),c=new He(new St(2.55,.22,1.9),new wt({map:l,roughness:.82}));c.position.set(e.x,.86,e.z),c.castShadow=!0,c.receiveShadow=!0,this.scene.add(c);const f=new He(new St(.9,.8,.9),r);f.position.set(e.x,.4,e.z),f.castShadow=!0,this.scene.add(f);const h=e.id==="liars"?[[-1.6,0],[1.6,0],[0,1.3],[0,-1.3],[-1.25,1.15],[1.25,1.15]]:[[-1.55,.25],[1.55,.25],[0,-1.25]];for(const[_,g]of h){const m=new He(new Ri(.28,.24,.48,8),a);m.position.set(e.x+_,.24,e.z+g),m.castShadow=!0,this.scene.add(m)}const d=new He(new Yt(1.15,1.15),new tn({map:Cr(e.id==="liars"?"revolver":"jokers"),transparent:!0,alphaTest:.2,side:2}));d.position.set(e.x,1.85,e.z),this.scene.add(d),e.emblemMesh=d;const p=new jn(e.color,5.5,7.5,1.8);p.position.set(e.x,3,e.z+.2),this.scene.add(p)}else if(e.id==="firepower"){const l=new wt({color:2503746,roughness:.65,metalness:.35}),c=Rr("#17382e","#112922","#ff9f43"),f=new He(new St(2.2,.24,1.5),new wt({map:c,emissive:new Be(2245688),emissiveIntensity:.55,roughness:.55}));f.position.set(e.x,.88,e.z),f.castShadow=!0,f.receiveShadow=!0,this.scene.add(f);const h=new He(new St(1.1,.8,.85),l);h.position.set(e.x,.4,e.z),h.castShadow=!0,this.scene.add(h);const d=[[-1.45,0],[1.45,0],[-.65,1.25],[.65,1.25]];for(const[g,m]of d){const u=new He(new Ri(.28,.24,.48,8),l);u.position.set(e.x+g,.24,e.z+m),u.castShadow=!0,this.scene.add(u)}const p=new He(new St(.65,.35,.35),new wt({color:16752451,emissive:new Be(16743209),emissiveIntensity:.85,roughness:.3}));p.position.set(e.x,1.75,e.z),this.scene.add(p),e.emblemMesh=p;const _=new jn(16752451,6.2,7.5,1.6);_.position.set(e.x,2.8,e.z+.1),this.scene.add(_)}else if(e.id==="duel"||e.id==="danmaku"){const l=Vd(e.id==="duel"?"#c592ff":"#6ce8ff",e.id==="duel"?"duel":"danmaku"),c=new wt({color:2103341,roughness:.8}),f=new wt({map:l,emissive:new Be(e.color),emissiveIntensity:.42,roughness:.55}),h=new He(new St(1.45,2.35,1.15),[c,c,c,c,f,c]);h.position.set(e.x,1.18,e.z-.15),h.castShadow=!0,h.receiveShadow=!0,this.scene.add(h);const d=new jn(e.color,8.5,8.5,1);d.position.set(e.x,1.7,e.z+.9),this.scene.add(d)}else if(e.id==="board"){const l=new He(new Yt(1.45,1.25),new tn({map:Cr("board"),transparent:!0,alphaTest:.2}));l.position.set(e.x,3.05,-5.25),this.scene.add(l),e.emblemMesh=l}else if(e.id==="mirror"){const l=new He(new Yt(1.15,1.65),new tn({map:Cr("mirror"),transparent:!0,alphaTest:.2,side:2}));l.position.set(e.x,1,e.z),l.rotation.y=.4,this.scene.add(l),e.emblemMesh=l}const o=document.createElement("div");o.className="hd2d-station-tag",o.innerHTML=`<span class="st-title">${e.label}</span><span class="st-sub">${e.sub}</span>`,o.addEventListener("pointerdown",l=>{l.stopPropagation(),this.activateStation(e)}),this.labelsLayer.appendChild(o),e.labelEl=o}addBarrel(e,t){const n=new Ai,s=new He(new Ri(.36,.34,.72,10),new wt({color:7226150,roughness:.88}));s.position.y=.36,s.castShadow=!0;const r=new He(new Ri(.375,.375,.08,10),new wt({color:2893874,metalness:.5,roughness:.5}));r.position.y=.2;const a=r.clone();a.position.y=.54,n.add(s,r,a),n.position.set(e,0,t),this.scene.add(n),this.barrels.push({mesh:n,x:e,z:t,vx:0,vz:0})}buildWaypointRing(){this.waypointMesh=new He(new Ki(.24,.38,8),new tn({color:16769666,side:2,transparent:!0,opacity:.85})),this.waypointMesh.rotation.x=-Math.PI/2,this.waypointMesh.visible=!1,this.scene.add(this.waypointMesh)}createActorEntity(e,t){const n=new Ai;n.position.set(e.x,0,e.z);const s=new He(new Yt(1.15,.75),new tn({map:this.shadowTex,transparent:!0,depthWrite:!1}));s.rotation.x=-Math.PI/2,s.position.y=.03,n.add(s);const r=po(e.avatar,0),a=new wt({map:r,transparent:!0,alphaTest:.25,roughness:.75,metalness:.04,side:2,emissive:new Be(3812386),emissiveIntensity:.35}),o=new He(new Yt(1.18,1.42),a);o.position.y=.74,o.castShadow=!0,n.add(o),this.scene.add(n);const l=document.createElement("div");return l.className=`hd2d-actor-hud ${t?"is-me":""}`,l.innerHTML=`<div class="actor-bubble"></div><div class="actor-name">${this.esc(e.name)}</div>`,t||l.addEventListener("pointerdown",c=>{c.stopPropagation(),this.cb.onPokePlayer(e.device_id)}),this.labelsLayer.appendChild(l),{id:e.device_id,name:e.name,avatar:e.avatar,title:e.title,isMe:t,x:e.x,z:e.z,y:0,vy:0,tx:e.x,tz:e.z,vx:e.vx,vz:e.vz,facing:e.facing,anim:e.anim||"Idle",animClock:Math.random()*4,dashTimer:0,dashCd:0,squashX:1,squashY:1,flashTimer:0,stepAccum:0,group:n,spriteMesh:o,spriteMat:a,labelEl:l,bubbleText:null,bubbleSticker:null,bubbleUntil:0,seatedTable:null,seatIdx:null}}syncSnapshot(e,t){this.myId=t,this.currentRoomMode=e.game_mode||"LiarsDeck",this.isRoomPlaying=!!e.game_view;const n=(e.seats||[]).filter(l=>l.online);this.onlineCount=Math.max(1,n.length),this.tables=Array.isArray(e.tables)?e.tables:[];const s=this.myTableId,r=this.mySeatIdx;this.myTableId=e.my_table_id||null,this.mySeatIdx=typeof e.my_seat_idx=="number"?e.my_seat_idx:null;let a=e.hall_actors||[];!a.length&&n.length&&(a=n.map((l,c)=>({device_id:l.device_id,name:l.name,avatar:l.avatar,title:l.title||"",x:(c%5-Math.min(2,(n.length-1)/2))*1.45,z:2.8,vx:0,vz:0,facing:1,anim:"Idle",station:null}))),this.syncActors(a);const o=new Map;for(const l of this.tables)for(const c of l.seats||[])o.set(c.device_id,{tableId:l.table_id,seatIdx:c.seat_idx});for(const[l,c]of this.actors.entries()){const f=o.get(l);if(f){const[h,d,p]=qd(f.tableId,f.seatIdx),_=c.seatedTable!==f.tableId||c.seatIdx!==f.seatIdx;c.seatedTable=f.tableId,c.seatIdx=f.seatIdx,c.tx=h,c.tz=d,c.facing=p,c.anim="Sit",_&&(c.vy=Math.max(c.vy,4.1),c.squashX=.84,c.squashY=1.24,c.isMe&&(this.seatGraceTimer=.48,this.moveOutAccum=0,this.waypoint=null,this.waypointMesh.visible=!1,this.vfx.spawnFootstepDust(h,d)))}else{const h=c.seatedTable!==null;if(c.seatedTable=null,c.seatIdx=null,h&&(c.anim="Idle",c.vy=Math.max(c.vy,3.6),c.isMe)){const d=a.find(p=>p.device_id===l);d&&(c.x=d.x,c.z=d.z)}}}(s!==this.myTableId||r!==this.mySeatIdx)&&(this.moveOutAccum=0),this.updateStationBadges()}syncActors(e){const t=new Set;for(const n of e){t.add(n.device_id);const s=n.device_id===this.myId;let r=this.actors.get(n.device_id);if(!r)r=this.createActorEntity(n,s),this.actors.set(n.device_id,r);else{r.name=n.name,r.avatar=n.avatar,r.title=n.title,s||(r.tx=n.x,r.tz=n.z,r.vx=n.vx,r.vz=n.vz,r.facing=n.facing,r.anim=n.anim||"Idle");const a=r.labelEl.querySelector(".actor-name");a&&(a.textContent=n.name)}}for(const[n,s]of this.actors.entries())t.has(n)||(this.scene.remove(s.group),s.labelEl.remove(),this.actors.delete(n))}updateStationBadges(){var t,n,s,r;const e=new Map;for(const a of this.tables)e.set(a.table_id,a);for(const a of this.stations){const o=(t=a.labelEl)==null?void 0:t.querySelector(".st-sub");if(!o)continue;const l=e.get(a.id);if(!l)continue;const c=(l.seats||[]).length;if((n=a.labelEl)==null||n.classList.remove("is-live","is-playing"),l.phase==="InGame")o.textContent=`对局中 (${c}/${l.max_seats}) · 按 E 观战`,(s=a.labelEl)==null||s.classList.add("is-playing");else if(c>0){const f=(l.seats||[]).slice(0,2).map(d=>d.name).join("、"),h=c>2?`等${c}人`:"";o.textContent=`等待中 (${c}/${l.max_seats}) · ${f}${h}`,(r=a.labelEl)==null||r.classList.add("is-live")}else o.textContent=`${a.sub} · 按 E 坐下`}}onChatBubble(e,t,n){const s=this.actors.get(e);s&&(s.bubbleText=t,s.bubbleSticker=n,s.bubbleUntil=performance.now()+3600,s.squashX=1.24,s.squashY=.82,this.refreshBubbleDom(s))}onStickerBurst(e){this.onChatBubble(e.device_id,e.label||null,e.sticker);const t=this.actors.get(e.device_id),n=t?t.x:0,s=t?t.z:0;this.vfx.castSpell(e.vfxKind||"Confetti",n,s),t&&(t.vy=4.6,t.flashTimer=.14)}onVfxBurst(e){const t=e.target_id&&this.actors.get(e.target_id)||this.actors.get(e.from_id),n=t?t.x:0,s=t?t.z:0;this.vfx.castSpell(e.kind,n,s),(e.kind==="PixelNuke"||e.kind==="Lightning"||e.kind==="SwordSlash")&&(this.hitStopTimer=e.kind==="PixelNuke"?.065:.042,this.cameraTrauma=Math.min(1,this.cameraTrauma+(e.kind==="PixelNuke"?.85:.45))),t&&(t.flashTimer=.18,t.squashX=1.32,t.squashY=.74,t.vy=Math.max(t.vy,3.6))}onActionBurst(e){const t=this.actors.get(e.device_id);e.kind==="Dash"?(this.vfx.spawnDashBurst(e.x,e.z),t&&(t.squashX=1.35,t.squashY=.78)):e.kind==="Hop"?(this.vfx.castSpell("Confetti",e.x,e.z),t&&(t.vy=5.4,t.squashX=.82,t.squashY=1.28)):e.kind==="KickProp"?(this.vfx.spawnFootstepDust(e.x,e.z),this.cameraTrauma=Math.min(1,this.cameraTrauma+.22)):e.kind==="Wave"?(this.vfx.castSpell("MagicCircle",e.x,e.z),t&&(t.vy=4.6,t.squashX=.85,t.squashY=1.25,this.onChatBubble(e.device_id,"招手！快来坐！",null))):e.kind==="TableSlam"?(this.vfx.castSpell("FireBurst",e.x,e.z),this.hitStopTimer=.032,this.cameraTrauma=Math.min(1,this.cameraTrauma+.42),t&&(t.vy=3.8,t.squashX=1.42,t.squashY=.68,t.flashTimer=.12,this.onChatBubble(e.device_id,"拍桌！搞快点！",null))):e.kind==="Toast"?(this.vfx.castSpell("CoinRain",e.x,e.z),this.vfx.castSpell("Confetti",e.x,e.z),t&&(t.vy=5,t.squashX=.86,t.squashY=1.24,this.onChatBubble(e.device_id,"干杯！这把必赢！",null))):e.kind==="SitDown"?(this.vfx.spawnFootstepDust(e.x,e.z),t&&(t.vy=Math.max(t.vy,3.8),t.squashX=1.24,t.squashY=.8,this.onChatBubble(e.device_id,"入座！",null))):e.kind==="StandUp"&&(this.vfx.spawnFootstepDust(e.x,e.z),t&&(t.vy=Math.max(t.vy,3.6),t.squashX=.86,t.squashY=1.22))}triggerTableAction(e){const t=this.actors.get(this.myId),n=this.myTableId?this.stations.find(a=>a.id===this.myTableId):null,s=e==="Wave"?(t==null?void 0:t.x)??0:(n==null?void 0:n.x)??(t==null?void 0:t.x)??0,r=e==="Wave"?(t==null?void 0:t.z)??0:(n==null?void 0:n.z)??(t==null?void 0:t.z)??0;this.onActionBurst({device_id:this.myId,kind:e,x:s,z:r}),this.cb.onSound(e==="TableSlam"?"slam":e==="Toast"?"spell":"hop"),this.cb.onAction(e,s,r)}refreshBubbleDom(e){const t=e.labelEl.querySelector(".actor-bubble");if(!t)return;if(!e.bubbleText&&!e.bubbleSticker){t.style.display="none",t.innerHTML="";return}t.style.display="inline-flex";const n=e.bubbleSticker&&this.cb.getStickerHtml?this.cb.getStickerHtml(e.bubbleSticker):"",s=e.bubbleText?`<span>${this.esc(e.bubbleText)}</span>`:"";t.innerHTML=n+s}setJoystick(e,t){this.joyX=Math.max(-1,Math.min(1,e)),this.joyY=Math.max(-1,Math.min(1,t)),Math.hypot(this.joyX,this.joyY)>.15&&(this.waypoint=null)}triggerDash(){const e=this.actors.get(this.myId);if(!(!e||e.dashCd>0)){if(e.seatedTable){this.triggerHop();return}e.dashTimer=.18,e.dashCd=.55,e.squashX=1.36,e.squashY=.76,this.vfx.spawnDashBurst(e.x,e.z),this.cameraTrauma=Math.min(1,this.cameraTrauma+.18),this.cb.onSound("dash"),this.cb.onAction("Dash",e.x,e.z)}}triggerHop(){const e=this.actors.get(this.myId);!e||e.y>.05||(e.vy=5.6,e.squashX=.8,e.squashY=1.3,this.vfx.castSpell("Confetti",e.x,e.z),this.cb.onSound("hop"),this.cb.onAction("Hop",e.x,e.z))}triggerInteract(){if(this.nearestStation){this.activateStation(this.nearestStation);return}if(this.nearestFriend){this.cb.onPokePlayer(this.nearestFriend.id);return}this.triggerHop()}activateStation(e){this.cb.onSound("interact"),e.id==="liars"||e.id==="doudizhu"||e.id==="duel"||e.id==="firepower"?this.cb.onSitTable(e.id):e.id==="board"?this.cb.onOpenLeaderboard():e.id==="mirror"?this.cb.onOpenProfile():e.id==="danmaku"&&(this.vfx.spawnDanmakuPreview(e.x,e.z+1),this.hitStopTimer=.04,this.cameraTrauma=Math.min(1,this.cameraTrauma+.3),this.cb.onToast("万级弹幕引擎已就绪 · M5 即将开放弹幕生存街机！"))}onKeyDown(e){var s;const t=(s=e.target)==null?void 0:s.tagName;if(t==="INPUT"||t==="TEXTAREA"||document.querySelector(".modal-backdrop"))return;const n=e.key.toLowerCase();["w","a","s","d","arrowup","arrowdown","arrowleft","arrowright"].includes(n)?(this.keys.add(n),this.waypoint=null):n===" "||n==="shift"?e.repeat||(e.preventDefault(),this.triggerDash()):n==="j"||n==="f"?e.repeat||this.triggerHop():n==="e"&&(e.repeat||this.triggerInteract())}onKeyUp(e){this.keys.delete(e.key.toLowerCase())}onCanvasClick(e){if(this.myTableId)return;const t=this.renderer.domElement.getBoundingClientRect(),n=document.getElementById("stage-scaler"),s=n==null?void 0:n.classList.contains("is-rotated");let r,a;s?(r=(e.clientY-t.top)/t.height,a=1-(e.clientX-t.left)/t.width):(r=(e.clientX-t.left)/t.width,a=(e.clientY-t.top)/t.height);const o=new We(r*2-1,-(a*2-1)),l=new Fl;l.setFromCamera(o,this.camera);const c=new zn(new z(0,1,0),0),f=new z;if(l.ray.intersectPlane(c,f)){const h=Math.max(-this.BOUND_X,Math.min(this.BOUND_X,f.x)),d=Math.max(this.BOUND_Z_MIN,Math.min(this.BOUND_Z_MAX,f.z));this.waypoint={x:h,z:d},this.waypointMesh.position.set(h,.06,d),this.waypointMesh.visible=!0,this.vfx.spawnFootstepDust(h,d)}}loop(e){if(this.disposed||(this.rafId=requestAnimationFrame(s=>this.loop(s)),e-this.lastNow<15.8))return;const t=Math.min(.05,(e-this.lastNow)/1e3);if(this.lastNow=e,document.hidden)return;if(this.hitStopTimer>0){this.hitStopTimer=Math.max(0,this.hitStopTimer-t),this.renderFrame();return}const n=t;this.elapsed+=n,this.stepLocalPlayer(n,e),this.stepActors(n,e),this.stepBarrels(n),this.stepEnvironment(n),this.vfx.step(n,this.elapsed),this.stepCamera(n),this.renderFrame(),this.projectHudLabels()}stepLocalPlayer(e,t){const n=this.actors.get(this.myId);if(!n)return;let s=this.joyX,r=this.joyY;if((this.keys.has("w")||this.keys.has("arrowup"))&&(r-=1),(this.keys.has("s")||this.keys.has("arrowdown"))&&(r+=1),(this.keys.has("a")||this.keys.has("arrowleft"))&&(s-=1),(this.keys.has("d")||this.keys.has("arrowright"))&&(s+=1),n.seatedTable){this.seatGraceTimer>0?this.seatGraceTimer=Math.max(0,this.seatGraceTimer-e):Math.hypot(s,r)>.35?(this.moveOutAccum+=e,this.moveOutAccum>.28&&(this.moveOutAccum=0,this.cb.onLeaveTable())):this.moveOutAccum=0;const m=1-Math.exp(-15*e);n.x+=(n.tx-n.x)*m,n.z+=(n.tz-n.z)*m,n.vx=0,n.vz=0,n.anim="Sit",this.nearestStation=this.stations.find(u=>u.id===n.seatedTable)||null;return}if(Math.hypot(s,r)<.08&&this.waypoint){const m=this.waypoint.x-n.x,u=this.waypoint.z-n.z,b=Math.hypot(m,u);b<.35?(this.waypoint=null,this.waypointMesh.visible=!1):(s=m/b,r=u/b)}const a=Math.hypot(s,r);a>1&&(s/=a,r/=a),n.dashCd>0&&(n.dashCd=Math.max(0,n.dashCd-e));const o=n.dashTimer>0;o&&(n.dashTimer=Math.max(0,n.dashTimer-e));const l=o?12.6:5.4;if(a>.08)n.vx=s*l,n.vz=r*l,Math.abs(s)>Math.abs(r)?n.facing=s<0?2:3:n.facing=r<0?1:0,n.anim=o?"Dash":"Walk";else if(o){const m=n.facing===2?-1:n.facing===3?1:0,u=n.facing===1?-1:n.facing===0?1:0;n.vx=m*l,n.vz=u*l,n.anim="Dash"}else n.vx*=Math.pow(.001,e),n.vz*=Math.pow(.001,e),n.anim=n.y>.05?"Hop":"Idle";let c=Math.max(-this.BOUND_X,Math.min(this.BOUND_X,n.x+n.vx*e)),f=Math.max(this.BOUND_Z_MIN,Math.min(this.BOUND_Z_MAX,n.z+n.vz*e));for(const m of this.stations){const u=m.colHalfW+.36,b=m.colHalfD+.32,A=c-m.x,M=f-m.z;if(Math.abs(A)<u&&Math.abs(M)<b){const R=u-Math.abs(A),S=b-Math.abs(M);R<S?c=m.x+(A>=0?u:-u):f=m.z+(M>=0?b:-b)}}n.x=c,n.z=f;let h=null,d=99;for(const m of this.stations){const u=Math.hypot(n.x-m.x,n.z-m.z);u<=m.radius+.35&&u<d&&(d=u,h=m)}this.nearestStation=h;let p=null,_=2;for(const m of this.actors.values()){if(m.isMe)continue;const u=Math.hypot(n.x-m.x,n.z-m.z);u<_&&(_=u,p=m)}this.nearestFriend=p;const g=Math.hypot(n.vx,n.vz)>.15||n.y>.05;(g||this.lastSentMoving)&&t-this.lastNetSend>=50&&(this.lastNetSend=t,this.lastSentMoving=g,this.cb.onMove({x:Math.round(n.x*100)/100,z:Math.round(n.z*100)/100,vx:Math.round(n.vx*100)/100,vz:Math.round(n.vz*100)/100,facing:n.facing,anim:n.anim,station:h?h.id:null}))}stepActors(e,t){for(const n of this.actors.values()){if(!n.isMe){const d=1-Math.exp(-14*e);n.x+=(n.tx-n.x)*d,n.z+=(n.tz-n.z)*d}(n.y>0||n.vy!==0)&&(n.vy-=17.5*e,n.y+=n.vy*e,n.y<=0&&(n.y=0,n.vy=0,n.squashX=1.24,n.squashY=.78,this.vfx.spawnFootstepDust(n.x,n.z)));const s=1-Math.exp(-12*e);n.squashX+=(1-n.squashX)*s,n.squashY+=(1-n.squashY)*s,n.flashTimer>0&&(n.flashTimer=Math.max(0,n.flashTimer-e),n.flashTimer>0?(n.spriteMat.emissive.setHex(16777215),n.spriteMat.emissiveIntensity=1.6):(n.spriteMat.emissive.setHex(3812386),n.spriteMat.emissiveIntensity=.35));const r=Math.hypot(n.vx,n.vz);n.animClock+=e*(r>.35?9.5:2.6);const a=r>.35?2+Math.floor(n.animClock)%2:Math.floor(n.animClock)%2,o=po(n.avatar,a);n.spriteMat.map!==o&&(n.spriteMat.map=o,n.spriteMat.needsUpdate=!0),r>1.2&&n.y<.05&&(n.stepAccum+=e*r,n.stepAccum>1.85&&(n.stepAccum=0,this.vfx.spawnFootstepDust(n.x,n.z)));const l=n.seatedTable!==null,c=l?n.seatedTable==="duel"?.04:.26:0,f=l&&n.y<.02?Math.sin(this.elapsed*3.4+(n.seatIdx||0)*1.4)*.035:0,h=n.facing===2?-1:1;n.group.position.set(n.x,0,n.z),n.spriteMesh.position.y=.72*n.squashY+n.y+c+f,n.spriteMesh.scale.set(n.squashX*h,n.squashY,1),n.bubbleUntil>0&&t>=n.bubbleUntil&&(n.bubbleUntil=0,n.bubbleText=null,n.bubbleSticker=null,this.refreshBubbleDom(n))}}stepBarrels(e){const t=this.actors.get(this.myId);for(const n of this.barrels){if(t){const s=n.x-t.x,r=n.z-t.z,a=Math.hypot(s,r);if(a<.78&&a>.01){const o=Math.max(4.5,Math.hypot(t.vx,t.vz)*1.15);n.vx=s/a*o,n.vz=r/a*o,this.vfx.spawnFootstepDust(n.x,n.z),this.cameraTrauma=Math.min(1,this.cameraTrauma+.12),this.cb.onAction("KickProp",n.x,n.z)}}n.vx*=Math.pow(.06,e),n.vz*=Math.pow(.06,e),n.x+=n.vx*e,n.z+=n.vz*e,Math.abs(n.x)>this.BOUND_X-.5&&(n.x=Math.sign(n.x)*(this.BOUND_X-.5),n.vx*=-.6),(n.z<this.BOUND_Z_MIN+.5||n.z>this.BOUND_Z_MAX-.3)&&(n.z=Math.max(this.BOUND_Z_MIN+.5,Math.min(this.BOUND_Z_MAX-.3,n.z)),n.vz*=-.6),n.mesh.position.set(n.x,0,n.z),n.mesh.rotation.z-=n.vx*e*.4}}stepEnvironment(e){var r;const t=9.5+Math.sin(this.elapsed*13)*1.1+Math.cos(this.elapsed*21)*.8;this.hearthLight.intensity=t;const n=Math.floor(this.elapsed*6)%2===0?this.hearthTex0:this.hearthTex1,s=this.hearthMesh.material;s.map!==n&&(s.map=n,s.needsUpdate=!0);for(const a of this.stations){const o=((r=this.nearestStation)==null?void 0:r.id)===a.id;if(a.ringMesh){const l=a.ringMesh.material;l.opacity=o?.65+.25*Math.sin(this.elapsed*8):.22,a.ringMesh.rotation.z+=e*(o?1.2:.25)}if(a.emblemMesh){const l=a.id==="board"?3.05:a.id==="mirror"?1:1.85;a.emblemMesh.position.y=l+Math.sin(this.elapsed*3+a.x)*.1}a.labelEl&&a.labelEl.classList.toggle("is-near",o&&this.myTableId!==a.id)}this.waypointMesh.visible&&(this.waypointMesh.rotation.z+=e*3.5)}stepCamera(e){const t=this.actors.get(this.myId);let n,s;const r=this.myTableId&&this.stations.find(f=>f.id===this.myTableId)||null;if(r)r.id==="duel"?(n=new z(r.x-.15,5.2,r.z+6.4),s=new z(r.x-.15,.85,r.z+.55)):(n=new z(r.x,6.1,r.z+7.2),s=new z(r.x,.35,r.z+.55));else{const f=t?t.x*.42:0,h=t?t.z*.34:0,d=this.nearestStation?-.9:0;n=new z(f,9.8+d*.45,12.5+h+d*.75),s=new z(f,.35,h-.65)}const a=1-Math.exp(-5.5*e);this.camera.position.lerp(n,a),this.cameraTrauma=Math.max(0,this.cameraTrauma-e*1.9);const o=this.cameraTrauma*this.cameraTrauma,l=(Math.random()-.5)*o*.55,c=(Math.random()-.5)*o*.45;this.camera.lookAt(s.x+l,s.y+c,s.z),this.postMat.uniforms.uTime.value=this.elapsed,this.postMat.uniforms.uTrauma.value=o}renderFrame(){this.renderer.setRenderTarget(this.rt),this.renderer.render(this.scene,this.camera),this.renderer.setRenderTarget(null),this.renderer.render(this.postScene,this.postCam)}projectHudLabels(){const e=new z;for(const t of this.stations){if(!t.labelEl)continue;if(this.myTableId&&t.id!==this.myTableId){t.labelEl.style.display="none";continue}const n=t.id==="board"?2.55:t.id==="duel"||t.id==="danmaku"?2.15:2.25;if(e.set(t.x,n,t.z).project(this.camera),e.z>1){t.labelEl.style.display="none";continue}t.labelEl.style.display="";const s=Math.max(7,Math.min(93,(e.x*.5+.5)*100)),r=Math.max(8.5,Math.min(92,(-e.y*.5+.5)*100));t.labelEl.style.left=`${s.toFixed(2)}%`,t.labelEl.style.top=`${r.toFixed(2)}%`}for(const t of this.actors.values()){const n=t.seatedTable?t.seatedTable==="duel"?.04:.26:0;if(e.set(t.x,1.65+t.y+n,t.z).project(this.camera),e.z>1||e.x<-1.15||e.x>1.15||e.y<-1.15||e.y>1.15){t.labelEl.style.display="none";continue}t.labelEl.style.display="";const s=(e.x*.5+.5)*100,r=(-e.y*.5+.5)*100;t.labelEl.style.left=`${s.toFixed(2)}%`,t.labelEl.style.top=`${r.toFixed(2)}%`}}esc(e){return e.replace(/[&<>"']/g,t=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[t]||t)}dispose(){this.disposed=!0,cancelAnimationFrame(this.rafId),window.removeEventListener("keydown",this.keyDownHandler),window.removeEventListener("keyup",this.keyUpHandler),this.renderer.domElement.removeEventListener("pointerdown",this.pointerDownHandler),this.rt.dispose(),this.renderer.dispose(),this.container.innerHTML=""}}const un={B01:{name:"机枪",shop:"物品",source:"建筑",min:0,max:3,day:1,size:2,target:"",price:0,desc:["5s · 连射 4 发，每发 5 伤。","5s · 连射 6 发，每发 5 伤。","5s · 连射 8 发，每发 6 伤。","5s · 连射 12 发，每发 6 伤。"]},B02:{name:"连弩",shop:"物品",source:"建筑",min:0,max:3,day:1,size:1,target:"",price:0,desc:["3s · 射最前面的敌人，造成 12 伤害。","3s · 射最前面的敌人，造成 16 伤害。","3s · 射最前面的敌人，造成 23 伤害。","3s · 射最前面的敌人，造成 32 伤害。"]},B03:{name:"重炮",shop:"物品",source:"建筑",min:1,max:3,day:2,size:2,target:"",price:0,desc:["—","5s · 轰击中排 70 伤，周围 1.5 格半伤。","5s · 轰击中排 110 伤，周围 1.8 格半伤。","5s · 轰击中排 160 伤，周围 2.2 格半伤。"]},B04:{name:"火箭架",shop:"物品",source:"建筑",min:0,max:3,day:1,size:2,target:"",price:0,desc:["3s · 齐射 1 枚追踪火箭，每枚 12 伤，周围 1 格半伤。","3s · 齐射 2 枚追踪火箭，每枚 12 伤，周围 1 格半伤。","3s · 齐射 3 枚追踪火箭，每枚 12 伤，周围 1 格半伤。","3s · 齐射 4 枚追踪火箭，每枚 12 伤，周围 1 格半伤。"]},B06:{name:"轨道炮",shop:"物品",source:"建筑",min:1,max:3,day:2,size:3,target:"",price:0,desc:["—","5s · 贯穿 6 个敌人，各 65 伤。 贯穿后续目标伤害 +50%。","5s · 贯穿 6 个敌人，各 145 伤。 贯穿后续目标伤害 +50%。","5s · 贯穿 6 个敌人，各 260 伤。 贯穿后续目标伤害 +50%。"]},B07:{name:"回旋镖",shop:"物品",source:"建筑",min:0,max:3,day:1,size:2,target:"",price:0,desc:["4s · 来回各打一次，每次 16 伤。","4s · 来回各打一次，每次 24 伤。","4s · 来回各打一次，每次 32 伤。","4s · 来回各打一次，每次 40 伤。"]},B08:{name:"导弹井",shop:"物品",source:"建筑",min:2,max:3,day:4,size:2,target:"",price:0,desc:["—","—","直击 · 其他武器每直击 12 次，发射 1 枚 32 伤范围导弹。","直击 · 其他武器每直击 8 次，发射 2 枚 32 伤范围导弹。"]},B09:{name:"加特林",shop:"物品",source:"建筑",min:1,max:3,day:2,size:2,target:"",price:0,desc:["—","加速 · 每有一件装备加速，射 1 发，每发 16 伤。","加速 · 每有一件装备加速，射 2 发，每发 16 伤。","加速 · 每有一件装备加速，射 3 发，每发 18 伤。"]},B10:{name:"激光笔",shop:"物品",source:"建筑",min:1,max:3,day:2,size:1,target:"",price:0,desc:["—","2s · 照射最前面的敌人，造成 5 伤害。","2s · 照射最前面的敌人，造成 8 伤害。","2s · 照射最前面的敌人，造成 12 伤害。"]},B11:{name:"油桶炮",shop:"物品",source:"建筑",min:0,max:3,day:1,size:2,target:"",price:0,desc:["4s · 在落点生成半径 1.8 格油池，持续 3 秒，每 0.5 秒使池内敌人浸油 4 秒。","4s · 在落点生成半径 2.5 格油池，持续 3 秒，每 0.5 秒使池内敌人浸油 4 秒。","4s · 在落点生成半径 3 格油池，持续 3 秒，每 0.5 秒使池内敌人浸油 4 秒。","4s · 在落点生成半径 3.5 格油池，持续 3 秒，每 0.5 秒使池内敌人浸油 4 秒。"]},B12:{name:"打火机",shop:"物品",source:"建筑",min:1,max:3,day:2,size:1,target:"",price:0,desc:["—","2s · 点燃一个敌人，灼烧 +6，优先点油。","2s · 点燃一个敌人，灼烧 +9，优先点油。","2s · 点燃一个敌人，灼烧 +14，优先点油。"]},B13:{name:"洒水机",shop:"物品",source:"建筑",min:1,max:3,day:2,size:1,target:"",price:0,desc:["—","3s · 淋湿一排最多 6 个敌人，持续 5 秒。","2s · 淋湿宽 5 格内最多 9 个敌人，持续 5 秒。","2s · 淋湿宽 5 格内最多 12 个敌人，持续 5 秒。"]},B14:{name:"电塔",shop:"物品",source:"建筑",min:1,max:3,day:2,size:2,target:"",price:0,desc:["—","2s · 电击 18 伤，击中潮湿目标时，向附近最多 3 个其他潮湿目标导电。","2s · 电击 48 伤，击中潮湿目标时，向附近最多 3 个其他潮湿目标导电。","2s · 电击 90 伤，击中潮湿目标时，向附近最多 3 个其他潮湿目标导电。"]},B15:{name:"油壶",shop:"物品",source:"建筑",min:0,max:3,day:1,size:1,target:"",price:0,desc:["3s · 给最前面的敌人浸油 2 秒。","3s · 给最前面的敌人浸油 3 秒。","3s · 给最前面的敌人浸油 4 秒。","3s · 给最前面的敌人浸油 6 秒。"]},B16:{name:"节拍器",shop:"物品",source:"建筑",min:1,max:3,day:2,size:1,target:"",price:0,desc:["—","发动 · 任一侧物品发动，另一侧读条物品加速 0.5 秒。","发动 · 任一侧物品发动，另一侧读条物品加速 1 秒。","发动 · 任一侧物品发动，另一侧读条物品加速 1.5 秒。"]},B17:{name:"弹鼓",shop:"物品",source:"建筑",min:1,max:3,day:2,size:1,target:"",price:0,desc:["—","发射 · 左侧每射出 6 发，右侧充能 1 秒。激光笔、电塔、轨道炮每束计 1 发。","发射 · 左侧每射出 4 发，右侧充能 1 秒。激光笔、电塔、轨道炮每束计 1 发。","发射 · 左侧每射出 3 发，右侧充能 1 秒。激光笔、电塔、轨道炮每束计 1 发。"]},B18:{name:"闹钟",shop:"物品",source:"建筑",min:0,max:3,day:1,size:1,target:"",price:0,desc:["4s · 左邻读条装备加速 1 秒。","4s · 左邻读条装备加速 2 秒。","4s · 左邻读条装备加速 3 秒。","4s · 左邻读条装备加速 4 秒。"]},B20:{name:"电池",shop:"物品",source:"建筑",min:1,max:3,day:2,size:1,target:"",price:0,desc:["—","开战 · 右侧读条武器立即开火 2 次。 水炮除外。","开战 · 右侧读条武器立即开火 3 次。 水炮除外。","开战 · 右侧读条武器立即开火 4 次。 水炮除外。"]},B22:{name:"汽轮机",shop:"物品",source:"建筑",min:2,max:3,day:4,size:2,target:"",price:0,desc:["—","—","2s · 其他读条装备全部加速 1.25 秒。","1.5s · 其他读条装备全部加速 1.25 秒。"]},B24:{name:"放大镜",shop:"物品",source:"建筑",min:0,max:3,day:1,size:1,target:"",price:0,desc:["常驻 · 左邻武器单发伤害 +20。","常驻 · 左邻武器单发伤害 +30。","常驻 · 左邻武器单发伤害 +40。","常驻 · 左邻武器单发伤害 +55。"]},B25:{name:"双枪管",shop:"物品",source:"建筑",min:1,max:3,day:2,size:1,target:"",price:0,desc:["—","常驻 · 右邻武器每轮多射 1 发。","常驻 · 右邻武器每轮多射 2 发。","常驻 · 右邻武器每轮多射 3 发。"]},B27:{name:"破甲锤",shop:"物品",source:"建筑",min:0,max:3,day:1,size:1,target:"",price:0,desc:["常驻 · 全部武器无视 5 个百分点护甲。","常驻 · 全部武器无视 10 个百分点护甲。","常驻 · 全部武器无视 15 个百分点护甲。","常驻 · 全部武器无视 25 个百分点护甲。"]},B28:{name:"喷火器",shop:"物品",source:"建筑",min:1,max:3,day:2,size:2,target:"",price:0,desc:["—","2s · 对前方 5 个敌人各施加 3 层灼烧。","2s · 对前方 5 个敌人各施加 10 层灼烧。","2s · 对前方 5 个敌人各施加 18 层灼烧。"]},B29:{name:"风箱",shop:"物品",source:"建筑",min:0,max:3,day:1,size:1,target:"",price:0,desc:["常驻 · 左侧装备每次灼烧多加 1 层。","常驻 · 左侧装备每次灼烧多加 2 层。","常驻 · 左侧装备每次灼烧多加 3 层。","常驻 · 左侧装备每次灼烧多加 5 层。"]},B30:{name:"火把",shop:"物品",source:"建筑",min:0,max:3,day:1,size:1,target:"",price:0,desc:["3s · 对最前面的敌人施加 4 层灼烧。每次引发爆燃，本夜火把灼烧 +1，充能 1 秒。","3s · 对最前面的敌人施加 6 层灼烧。每次引发爆燃，本夜火把灼烧 +2，充能 1 秒。","3s · 对最前面的敌人施加 9 层灼烧。每次引发爆燃，本夜火把灼烧 +3，充能 1 秒。","3s · 对最前面的敌人施加 12 层灼烧。每次引发爆燃，本夜火把灼烧 +4，充能 1 秒。"]},B31:{name:"火炉",shop:"物品",source:"建筑",min:2,max:3,day:4,size:3,target:"",price:0,desc:["—","—","3s · 对每个燃烧目标造成 60 伤，另加全队在该目标上的灼烧层数 ×2，保留灼烧。","3s · 对每个燃烧目标造成 100 伤，另加全队在该目标上的灼烧层数 ×3，保留灼烧。"]},B32:{name:"毒针",shop:"物品",source:"建筑",min:2,max:3,day:6,size:1,target:"",price:0,desc:["—","—","2s · 单发 6 伤。基础毒素 0，额外施加等于当前单发面板伤害的毒素。","2s · 单发 12 伤。基础毒素 0，额外施加等于当前单发面板伤害的毒素。"]},B33:{name:"毒气罐",shop:"物品",source:"建筑",min:0,max:3,day:1,size:2,target:"",price:0,desc:["4s · 在落点生成半径 1.6 格的毒雾，持续 3 秒，每 0.5 秒施加 2 层毒。","4s · 在落点生成半径 1.6 格的毒雾，持续 3 秒，每 0.5 秒施加 3 层毒。","2.5s · 在落点生成半径 1.6 格的毒雾，持续 3 秒，每 0.5 秒施加 12 层毒。","2.5s · 在落点生成半径 1.6 格的毒雾，持续 3 秒，每 0.5 秒施加 24 层毒。"]},B34:{name:"毒牙",shop:"物品",source:"建筑",min:0,max:3,day:1,size:1,target:"",price:0,desc:["常驻 · 左侧武器直击中毒敌人时多打 4 伤。每层毒再加 1 伤，最多再加 8 伤。","常驻 · 左侧武器直击中毒敌人时多打 7 伤。每层毒再加 1 伤，最多再加 14 伤。","常驻 · 左侧武器直击中毒敌人时多打 11 伤。每层毒再加 1 伤，最多再加 22 伤。","常驻 · 左侧武器直击中毒敌人时多打 16 伤。每层毒再加 1 伤，最多再加 32 伤。"]},B35:{name:"火药桶",shop:"物品",source:"建筑",min:1,max:3,day:2,size:2,target:"",price:0,desc:["—","开战 · 炸中排，周围 2 格各受 48 伤。本人引发爆燃时追加一桶。","开战 · 炸中排，周围 2 格各受 120 伤。本人引发爆燃时追加一桶。","开战 · 炸中排，周围 2 格各受 240 伤。本人引发爆燃时追加一桶。"]},B36:{name:"冰枪",shop:"物品",source:"建筑",min:1,max:3,day:2,size:1,target:"",price:0,desc:["—","3s · 给最前面的敌人造成 11 伤，施加潮湿 2 秒。","3s · 给最前面的敌人造成 16 伤，施加潮湿 2 秒。","3s · 给最前面的敌人造成 24 伤，施加潮湿 2 秒。"]},B37:{name:"冰锤",shop:"物品",source:"建筑",min:1,max:3,day:2,size:2,target:"",price:0,desc:["—","蓄冰 · 左邻读条装备每发动一次存 1 层，最多 3 层。右邻读条装备发动时全部释放，每层砸 1 次，满层砸 6 次。每次对 1.6 格内造成 18 伤。","蓄冰 · 左邻读条装备每发动一次存 1 层，最多 3 层。右邻读条装备发动时全部释放，每层砸 1 次，满层砸 6 次。每次对 1.6 格内造成 48 伤。","蓄冰 · 左邻读条装备每发动一次存 1 层，最多 3 层。右邻读条装备发动时全部释放，每层砸 1 次，满层砸 6 次。每次对 1.6 格内造成 95 伤。"]},B38:{name:"冰箱",shop:"物品",source:"建筑",min:1,max:3,day:2,size:2,target:"",price:0,desc:["—","4s · 冻结最多 4 个潮湿敌人 1 秒。","2.5s · 冻结最多 7 个潮湿敌人 1 秒。","2.5s · 冻结最多 10 个潮湿敌人 1 秒。"]},B39:{name:"避雷针",shop:"物品",source:"建筑",min:1,max:3,day:2,size:1,target:"",price:0,desc:["—","集电 · 本人每有 3 种装备完成读条，对生命最高者落雷 16 伤，右邻读条武器额外开火一次。同名只计一种，额外开火不计。","集电 · 本人每有 3 种装备完成读条，对生命最高者落雷 45 伤，右邻读条武器额外开火一次。同名只计一种，额外开火不计。","集电 · 本人每有 3 种装备完成读条，对生命最高者落雷 90 伤，右邻读条武器额外开火一次。同名只计一种，额外开火不计。"]},B40:{name:"狙击枪",shop:"物品",source:"建筑",min:1,max:3,day:2,size:2,target:"",price:0,desc:["—","5s · 瞄准血量最高的敌人，面板 20 伤，造成面板伤害的 5 倍。","5s · 瞄准血量最高的敌人，面板 20 伤，造成面板伤害的 10 倍。","5s · 瞄准血量最高的敌人，面板 20 伤，造成面板伤害的 15 倍。"]},B42:{name:"瞄准镜",shop:"物品",source:"建筑",min:0,max:3,day:1,size:1,target:"",price:0,desc:["常驻 · 左右物品暴击率 +10%。","常驻 · 左右物品暴击率 +20%。","常驻 · 左右物品暴击率 +30%。","常驻 · 左右物品暴击率 +40%。"]},B43:{name:"礼炮",shop:"物品",source:"建筑",min:1,max:3,day:2,size:2,target:"",price:0,desc:["—","暴击 · 非礼炮物品暴击时，射出一发 9 伤礼花。","暴击 · 非礼炮物品暴击时，射出一发 24 伤礼花。","暴击 · 非礼炮物品暴击时，射出一发 42 伤礼花。"]},B46:{name:"复读机",shop:"物品",source:"建筑",min:2,max:3,day:4,size:2,target:"",price:0,desc:["—","—","发动 · 右侧读条武器每发动 3 次，额外开火一次。","发动 · 右侧读条武器每发动 2 次，额外开火一次。"]},B52:{name:"长弓",shop:"物品",source:"建筑",min:0,max:3,day:1,size:1,target:"",price:0,desc:["3s · 贯穿 3 个敌人，各 7 伤。 贯穿后续目标伤害 +50%。","3s · 贯穿 3 个敌人，各 11 伤。 贯穿后续目标伤害 +50%。","3s · 贯穿 3 个敌人，各 23 伤。 贯穿后续目标伤害 +50%。","3s · 贯穿 3 个敌人，各 40 伤。 贯穿后续目标伤害 +50%。"]},B53:{name:"弹力球",shop:"物品",source:"建筑",min:0,max:3,day:1,size:2,target:"",price:0,desc:["3s · 在 4 个敌人之间弹跳，每次 12 伤。","3s · 在 4 个敌人之间弹跳，每次 18 伤。","3s · 在 4 个敌人之间弹跳，每次 42 伤。","3s · 在 4 个敌人之间弹跳，每次 75 伤。"]},B54:{name:"手枪",shop:"物品",source:"建筑",min:0,max:3,day:1,size:1,target:"",price:0,desc:["3s · 每发 8 伤，距墙 3 格内翻倍。","3s · 每发 12 伤，距墙 3 格内翻倍。","3s · 每发 25 伤，距墙 3 格内翻倍。","3s · 每发 44 伤，距墙 3 格内翻倍。"]},B55:{name:"迫击炮",shop:"物品",source:"建筑",min:2,max:3,day:4,size:3,target:"",price:0,desc:["—","—","4s · 开战先射，自动轰击最密集处，周围 3 格各受 155 伤。","4s · 开战先射，自动轰击最密集处，周围 3.5 格各受 265 伤。"]},B63:{name:"工具箱",shop:"物品",source:"建筑",min:1,max:3,day:2,size:1,target:"",price:0,desc:["—","战后 · 炮架或背包，每夜获得 1 件随机青铜战利品。","战后 · 炮架或背包，每夜获得 1 件随机白银战利品。","战后 · 炮架或背包，每夜获得 1 件随机黄金战利品。"]},B64:{name:"砂轮",shop:"物品",source:"建筑",min:1,max:3,day:2,size:1,target:"",price:0,desc:["—","战后 · 每夜结束，左侧武器本局伤害 +1。","战后 · 每夜结束，左侧武器本局伤害 +2。","战后 · 每夜结束，左侧武器本局伤害 +3。"]},B65:{name:"钉枪",shop:"物品",source:"建筑",min:1,max:3,day:2,size:2,target:"",price:0,desc:["—","2s · 每发 18 伤，每用一件战利品强化它就多射 1 发。","2s · 每发 42 伤，每用一件战利品强化它就多射 1 发。","2s · 每发 80 伤，每用一件战利品强化它就多射 1 发。"]},B66:{name:"煤炉",shop:"物品",source:"建筑",min:1,max:3,day:2,size:1,target:"",price:0,desc:["—","战后 · 每夜结束，左侧装备本局灼烧 +1。","战后 · 每夜结束，左侧装备本局灼烧 +2。","战后 · 每夜结束，左侧装备本局灼烧 +3。"]},B67:{name:"存钱罐",shop:"物品",source:"建筑",min:0,max:3,day:1,size:1,target:"",price:0,desc:["战后 · 炮架或背包，每夜存入 1 金，卖掉时取出。","战后 · 炮架或背包，每夜存入 2 金，卖掉时取出。","战后 · 炮架或背包，每夜存入 3 金，卖掉时取出。","战后 · 炮架或背包，每夜存入 4 金，卖掉时取出。"]},B68:{name:"轰鸣列车",shop:"物品",source:"建筑",min:2,max:3,day:6,size:3,target:"",price:0,desc:["—","—","6s · 其余读条装备各充能 1 秒。你的其他装备每发动一次，列车充能 1 秒。","5s · 其余读条装备各充能 1 秒。你的其他装备每发动一次，列车充能 1 秒。"]},B69:{name:"最终兵器",shop:"物品",source:"建筑",min:2,max:3,day:6,size:3,target:"",price:0,desc:["—","—","最快读条 · 复制其他物品最快读条（无读条时 3 秒）、最高单发伤害、最多弹丸与最高灼烧。","最快读条 · 复制其他物品最快读条（无读条时 3 秒）、最高单发伤害、最多弹丸与最高灼烧。除冷却外，伤害、弹丸、灼烧翻倍。"]},B70:{name:"发条蜂鸟",shop:"物品",source:"建筑",min:2,max:3,day:4,size:1,target:"",price:0,desc:["—","—","2s · 每发 5 伤，每第 3 次攻击额外发动一次。","2s · 每发 8 伤，每第 3 次攻击额外发动一次。"]},B71:{name:"蜂巢弹仓",shop:"物品",source:"建筑",min:2,max:3,day:4,size:2,target:"",price:0,desc:["—","—","4s · 初始 4 发，每发 8 伤，每次发动后本夜每轮多射 1 发。","4s · 初始 4 发，每发 12 伤，每次发动后本夜每轮多射 1 发。"]},B72:{name:"熔芯炮",shop:"物品",source:"建筑",min:2,max:3,day:4,size:2,target:"",price:0,desc:["—","—","6s · 炮击造成 145 伤，每发施加 16 层灼烧。","6s · 炮击造成 235 伤，每发施加 28 层灼烧。"]},B73:{name:"调度站",shop:"物品",source:"建筑",min:3,max:3,day:7,size:2,target:"",price:0,desc:["—","—","—","联动 · 左邻发动令右邻下次发动两次，右邻发动也令左邻下次发动两次。待触发次数不叠加。"]},B74:{name:"毒性核心",shop:"物品",source:"建筑",min:2,max:3,day:4,size:3,target:"",price:0,desc:["—","—","5s · 对每名敌人造成其毒层数 ×3 的伤害。左侧任一装备发动时充能 1 秒，右侧任一装备发动时给最前方敌人施加 6 层毒。","5s · 对每名敌人造成其毒层数 ×5 的伤害。左侧任一装备发动时充能 1 秒，右侧任一装备发动时给最前方敌人施加 6 层毒。"]},B75:{name:"冰虫",shop:"物品",source:"建筑",min:1,max:3,day:2,size:1,target:"",price:0,desc:["—","6s · 冻结最前方敌人 1 秒。 每夜首次施加潮湿或冻结时，两侧相邻施毒装备本夜毒素 +2。","6s · 冻结最前方敌人 1 秒。 每夜首次施加潮湿或冻结时，两侧相邻施毒装备本夜毒素 +4。","6s · 冻结最前方敌人 1 秒。 每夜首次施加潮湿或冻结时，两侧相邻施毒装备本夜毒素 +6。"]},J01:{name:"磨刀石",shop:"战利品",source:"战利品",min:0,max:3,day:1,size:1,target:"直击武器",price:1,desc:["每发直击 +1","每发直击 +2","每发直击 +3","每发直击 +4"]},J02:{name:"发条油",shop:"战利品",source:"战利品",min:0,max:3,day:1,size:1,target:"读条建筑",price:2,desc:["基础读条 −0.05s","基础读条 −0.1s","基础读条 −0.15s","基础读条 −0.2s"]},J03:{name:"准星片",shop:"战利品",source:"战利品",min:0,max:3,day:1,size:1,target:"任意建筑",price:1,desc:["暴击率 +4 个百分点","暴击率 +7 个百分点","暴击率 +10 个百分点","暴击率 +15 个百分点"]},J04:{name:"火绒",shop:"战利品",source:"战利品",min:1,max:3,day:2,size:1,target:"已有灼烧",price:1,desc:["—","每次施加灼烧 +1 层","每次施加灼烧 +2 层","每次施加灼烧 +3 层"]},J05:{name:"毒囊",shop:"战利品",source:"战利品",min:1,max:3,day:2,size:1,target:"已有中毒",price:1,desc:["—","每次施加中毒 +1 层","每次施加中毒 +2 层","每次施加中毒 +3 层"]},J06:{name:"黄铜摆锤",shop:"战利品",source:"战利品",min:1,max:3,day:2,size:1,target:"给予加速",price:2,desc:["—","每次加速时长 +0.1s","每次加速时长 +0.15s","每次加速时长 +0.2s"]},J07:{name:"蓄电珠",shop:"战利品",source:"战利品",min:1,max:3,day:2,size:1,target:"固定秒数充能",price:2,desc:["—","每次充能 +0.05s","每次充能 +0.1s","每次充能 +0.15s"]},J08:{name:"扩口环",shop:"战利品",source:"战利品",min:0,max:3,day:1,size:1,target:"原生圆形范围",price:1,desc:["半径 +0.1 格","半径 +0.2 格","半径 +0.3 格","半径 +0.4 格"]},J09:{name:"破甲钉",shop:"战利品",source:"战利品",min:0,max:3,day:1,size:1,target:"直击武器",price:1,desc:["每发忽略 5 个百分点护甲","每发忽略 10 个百分点护甲","每发忽略 15 个百分点护甲","每发忽略 20 个百分点护甲"]},J10:{name:"引燃粉",shop:"战利品",source:"战利品",min:0,max:3,day:1,size:1,target:"读条武器",price:1,desc:["每轮首个直击额外 +3 伤害","每轮首个直击额外 +5 伤害","每轮首个直击额外 +8 伤害","每轮首个直击额外 +12 伤害"]},J11:{name:"冷媒瓶",shop:"战利品",source:"战利品",min:1,max:3,day:2,size:1,target:"能真正冻结",price:2,desc:["—","冻结时长 +0.05s","冻结时长 +0.1s","冻结时长 +0.15s"]},J13:{name:"贯穿芯",shop:"战利品",source:"战利品",min:2,max:3,day:4,size:1,target:"已有贯穿",price:2,desc:["—","—","可命中目标数 +1","可命中目标数 +2"]},J14:{name:"余温罐",shop:"战利品",source:"战利品",min:0,max:3,day:1,size:1,target:"已有浸油",price:1,desc:["浸油时长 +0.5s","浸油时长 +1s","浸油时长 +1.5s","浸油时长 +2s"]},J15:{name:"雾化片",shop:"战利品",source:"战利品",min:0,max:3,day:1,size:1,target:"已有潮湿",price:1,desc:["潮湿时长 +0.5s","潮湿时长 +1s","潮湿时长 +1.5s","潮湿时长 +2s"]},J16:{name:"传导丝",shop:"战利品",source:"战利品",min:2,max:3,day:4,size:1,target:"已能导电",price:2,desc:["—","—","传导目标上限 +1","传导目标上限 +2"]},E01:{name:"炽焰",shop:"附魔",source:"附魔",min:0,max:3,day:2,size:1,target:"任意建筑",price:0,desc:["灼烧翻倍。没有灼烧时，附加等量毒素值的灼烧，普通武器改为单发伤害的 20%，向上取整。 无发动能力的辅助建筑每 4 秒触发附魔。","灼烧翻倍。没有灼烧时，附加等量毒素值的灼烧，普通武器改为单发伤害的 20%，向上取整。 无发动能力的辅助建筑每 4 秒触发附魔。","灼烧翻倍。没有灼烧时，附加等量毒素值的灼烧，普通武器改为单发伤害的 20%，向上取整。 无发动能力的辅助建筑每 4 秒触发附魔。","灼烧翻倍。没有灼烧时，附加等量毒素值的灼烧，普通武器改为单发伤害的 20%，向上取整。 无发动能力的辅助建筑每 4 秒触发附魔。"]},E02:{name:"剧毒",shop:"附魔",source:"附魔",min:0,max:3,day:2,size:1,target:"任意建筑",price:0,desc:["毒素翻倍。没有毒素时，附加等量灼烧值的毒素，普通武器改为单发伤害的 20%，向上取整。 无发动能力的辅助建筑每 4 秒触发附魔。","毒素翻倍。没有毒素时，附加等量灼烧值的毒素，普通武器改为单发伤害的 20%，向上取整。 无发动能力的辅助建筑每 4 秒触发附魔。","毒素翻倍。没有毒素时，附加等量灼烧值的毒素，普通武器改为单发伤害的 20%，向上取整。 无发动能力的辅助建筑每 4 秒触发附魔。","毒素翻倍。没有毒素时，附加等量灼烧值的毒素，普通武器改为单发伤害的 20%，向上取整。 无发动能力的辅助建筑每 4 秒触发附魔。"]},E03:{name:"锋锐",shop:"附魔",source:"附魔",min:0,max:3,day:2,size:1,target:"任意建筑",price:0,desc:["直接伤害翻倍。纯火焰或毒素物品每次施加效果时额外造成对应层数 5 倍的伤害。 无发动能力的辅助建筑每 4 秒触发附魔。","直接伤害翻倍。纯火焰或毒素物品每次施加效果时额外造成对应层数 5 倍的伤害。 无发动能力的辅助建筑每 4 秒触发附魔。","直接伤害翻倍。纯火焰或毒素物品每次施加效果时额外造成对应层数 5 倍的伤害。 无发动能力的辅助建筑每 4 秒触发附魔。","直接伤害翻倍。纯火焰或毒素物品每次施加效果时额外造成对应层数 5 倍的伤害。 无发动能力的辅助建筑每 4 秒触发附魔。"]},E06:{name:"潮湿",shop:"附魔",source:"附魔",min:0,max:3,day:2,size:1,target:"任意建筑",price:0,desc:["每次攻击使目标潮湿并减速 20%，持续 1 秒。 无发动能力的辅助建筑每 4 秒触发附魔。","每次攻击使目标潮湿并减速 20%，持续 1 秒。 无发动能力的辅助建筑每 4 秒触发附魔。","每次攻击使目标潮湿并减速 20%，持续 1 秒。 无发动能力的辅助建筑每 4 秒触发附魔。","每次攻击使目标潮湿并减速 20%，持续 1 秒。 无发动能力的辅助建筑每 4 秒触发附魔。"]},E07:{name:"燃油",shop:"附魔",source:"附魔",min:0,max:3,day:2,size:1,target:"任意建筑",price:0,desc:["每次攻击使目标浸油并减速 20%，持续 1 秒。 无发动能力的辅助建筑每 4 秒触发附魔。","每次攻击使目标浸油并减速 20%，持续 1 秒。 无发动能力的辅助建筑每 4 秒触发附魔。","每次攻击使目标浸油并减速 20%，持续 1 秒。 无发动能力的辅助建筑每 4 秒触发附魔。","每次攻击使目标浸油并减速 20%，持续 1 秒。 无发动能力的辅助建筑每 4 秒触发附魔。"]},E09:{name:"急速",shop:"附魔",source:"附魔",min:0,max:3,day:2,size:1,target:"任意建筑",price:0,desc:["发动时随机加速一件己方其他读条装备 1 秒。 无发动能力的辅助建筑每 4 秒触发附魔。","发动时随机加速一件己方其他读条装备 1 秒。 无发动能力的辅助建筑每 4 秒触发附魔。","发动时随机加速一件己方其他读条装备 1 秒。 无发动能力的辅助建筑每 4 秒触发附魔。","发动时随机加速一件己方其他读条装备 1 秒。 无发动能力的辅助建筑每 4 秒触发附魔。"]},E12:{name:"回响",shop:"附魔",source:"附魔",min:0,max:3,day:7,size:1,target:"任意建筑",price:0,desc:["每次发动额外发动一次。额外轮不会再次触发回响。 无发动能力的辅助建筑每 4 秒触发附魔。","每次发动额外发动一次。额外轮不会再次触发回响。 无发动能力的辅助建筑每 4 秒触发附魔。","每次发动额外发动一次。额外轮不会再次触发回响。 无发动能力的辅助建筑每 4 秒触发附魔。","每次发动额外发动一次。额外轮不会再次触发回响。 无发动能力的辅助建筑每 4 秒触发附魔。"]},K01:{name:"孤注一掷",shop:"技能",source:"技能",min:0,max:0,day:1,size:1,target:"",price:0,desc:["仅一把武器时，该武器的直击伤害和弹丸数翻倍。"]},K02:{name:"蜂群战术",shop:"技能",source:"技能",min:0,max:0,day:1,size:1,target:"",price:0,desc:["每种小型建筑使小型武器单发伤害 +4、暴击率 +5%。"]},K03:{name:"重工业",shop:"技能",source:"技能",min:0,max:0,day:1,size:1,target:"",price:0,desc:["大型读条建筑开战发动一次。每次读条完成，其他大型建筑充能 1 秒。"]},K04:{name:"首尾相连",shop:"技能",source:"技能",min:0,max:0,day:1,size:1,target:"",price:0,desc:["首尾视为相邻。相邻常驻的伤害、弹数、暴击与元素加成、相邻触发的加速时长翻倍。"]},K05:{name:"中央枢纽",shop:"技能",source:"技能",min:0,max:0,day:1,size:1,target:"",price:0,desc:["最靠近已解锁格中心的读条建筑为核心（同距取左）。邻居发动时核心充能 1 秒，核心发动时两侧加速 2 秒。"]},K06:{name:"对称美学",shop:"技能",source:"技能",min:0,max:0,day:1,size:1,target:"",price:0,desc:["从两端逐件配对。同尺寸时，一方完成读条，另一方加速 2 秒。"]},K07:{name:"火力倾泻",shop:"技能",source:"技能",min:0,max:0,day:1,size:1,target:"",price:0,desc:["每射出 3 发武器弹丸，全部武器本夜伤害 +2。"]},K08:{name:"一击必杀",shop:"技能",source:"技能",min:0,max:0,day:1,size:1,target:"",price:0,desc:["基础冷却至少 4 秒的武器，每秒基础冷却使直击伤害 +20%。"]},K09:{name:"弹药生产线",shop:"技能",source:"技能",min:0,max:0,day:1,size:1,target:"",price:0,desc:["每把弹丸武器每次完成读条后，本夜每轮多射 1 发。"]},K10:{name:"致命节奏",shop:"技能",source:"技能",min:0,max:0,day:1,size:1,target:"",price:0,desc:["每次直击命中，本夜暴击率 +1%。每溢出 1% 暴击率转为 2% 暴击伤害。"]},K11:{name:"穿甲弹头",shop:"技能",source:"技能",min:0,max:0,day:1,size:1,target:"",price:0,desc:["直击无视一半护甲，命中后削减目标 5 个百分点护甲，全队受益。对零甲敌人直击伤害 +30%。"]},K12:{name:"弹射理论",shop:"技能",source:"技能",min:0,max:0,day:1,size:1,target:"",price:0,desc:["每发弹丸命中后弹射至另一个敌人，造成等量伤害。无其他目标则对原目标追加 50%。"]},K13:{name:"热失控",shop:"技能",source:"技能",min:0,max:0,day:1,size:1,target:"",price:0,desc:["每次爆燃，本夜全场灼烧 +2。爆燃击杀会扩散剩余灼烧至附近敌人。"]},K14:{name:"瘟疫传播",shop:"技能",source:"技能",min:0,max:0,day:1,size:1,target:"",price:0,desc:["死亡敌人的毒素按 50% 传给附近至多 3 名敌人。仅剩一名敌人时施毒翻倍。"]},K15:{name:"冰封反应",shop:"技能",source:"技能",min:0,max:0,day:1,size:1,target:"",price:0,desc:["每施加 5 次潮湿，冻结最前方至多 2 名潮湿敌人 1 秒。每成功冻结一名敌人，本夜武器伤害 +3。"]},K16:{name:"超导体",shop:"技能",source:"技能",min:0,max:0,day:1,size:1,target:"",price:0,desc:["直击潮湿目标时向附近最多 2 个潮湿敌人各传导 80% 伤害。无其他目标时追加 50%。"]},K17:{name:"化学反应",shop:"技能",source:"技能",min:0,max:0,day:1,size:1,target:"",price:0,desc:["施毒时附加等量灼烧，施加灼烧时附加等量毒素。转化只计算一次。"]},K18:{name:"绝对零度",shop:"技能",source:"技能",min:0,max:0,day:1,size:1,target:"",price:0,desc:["对冻结目标伤害 +200%。解冻时追加冻结期间全队累计伤害的 30%。"]},K19:{name:"永动机",shop:"技能",source:"技能",min:0,max:0,day:1,size:1,target:"",price:0,desc:["每有 4 种不同建筑完成读条，全场充能 1 秒，本夜武器伤害 +5。"]},K20:{name:"时间回溯",shop:"技能",source:"技能",min:0,max:0,day:1,size:1,target:"",price:0,desc:["每件读条建筑首次发动后立即充满下一轮。"]},K21:{name:"超频运转",shop:"技能",source:"技能",min:0,max:0,day:1,size:1,target:"",price:0,desc:["每次加速一件建筑，该建筑本夜攻击力 +5。"]},K22:{name:"精密调度",shop:"技能",source:"技能",min:0,max:0,day:1,size:1,target:"",price:0,desc:["最左读条建筑每发动两次，最右读条建筑额外发动一次。最右完成读条时，最左加速 2 秒。"]},K23:{name:"战争工厂",shop:"技能",source:"技能",min:0,max:0,day:1,size:1,target:"",price:0,desc:["每晚结束获得 2 件战利品。战利品提供的永久数值翻倍。"]},B76:{name:"水炮",shop:"物品",source:"建筑",min:2,max:3,day:6,size:3,target:"",price:0,desc:["—","—","8s · 启动后持续发射水束，每 0.5 秒无限贯穿，造成 45 伤害并使目标潮湿 2 秒。","8s · 启动后持续发射水束，每 0.5 秒无限贯穿，造成 85 伤害并使目标潮湿 2 秒。"]},B77:{name:"阵列",shop:"物品",source:"建筑",min:2,max:3,day:6,size:3,target:"",price:0,desc:["—","—","12s · 每次己方暴击充能 2 秒。齐射 6 束，每束 34 伤。","12s · 每次己方暴击充能 2 秒。齐射 9 束，每束 58 伤。"]},B78:{name:"鬼面",shop:"物品",source:"建筑",min:1,max:3,day:2,size:2,target:"",price:0,desc:["—","暴击 · 己方暴击时，两侧火焰物品本夜灼烧 +1。","暴击 · 己方暴击时，两侧火焰物品本夜灼烧 +2。","暴击 · 己方暴击时，两侧火焰物品本夜灼烧 +3。"]},B79:{name:"军刀",shop:"物品",source:"建筑",min:1,max:3,day:2,size:2,target:"",price:0,desc:["—","3s · 造成 12 伤。己方暴击时，军刀本夜伤害 +2。","3s · 造成 20 伤。己方暴击时，军刀本夜伤害 +4。","3s · 造成 36 伤。己方暴击时，军刀本夜伤害 +6。"]},B80:{name:"引星仪",shop:"物品",source:"建筑",min:1,max:3,day:2,size:1,target:"",price:0,desc:["—","常驻 · 全部物品暴击率 +15%。","常驻 · 全部物品暴击率 +25%。","常驻 · 全部物品暴击率 +35%。"]},B81:{name:"焰轮",shop:"物品",source:"建筑",min:1,max:3,day:2,size:2,target:"",price:0,desc:["—","3s · 施加 5 层灼烧。自身暴击率 +15%。","3s · 施加 10 层灼烧。自身暴击率 +30%。","3s · 施加 15 层灼烧。自身暴击率 +45%。"]},B83:{name:"雷鼓",shop:"物品",source:"建筑",min:2,max:3,day:6,size:1,target:"",price:0,desc:["—","—","暴击 · 每次己方暴击，随机使一件可读条物品加速 1 秒。","暴击 · 每次己方暴击，随机使一件可读条物品加速 1 秒。"]},B84:{name:"断头台",shop:"物品",source:"建筑",min:2,max:3,day:6,size:2,target:"",price:0,desc:["—","—","4s · 对生命最高者发射 2 发弹丸，每发 140 伤。暴击伤害为 200%。","4s · 对生命最高者发射 2 发弹丸，每发 210 伤。暴击伤害为 300%。"]},B85:{name:"校准器",shop:"物品",source:"建筑",min:1,max:3,day:2,size:1,target:"",price:0,desc:["—","暴击 · 左邻暴击时，右邻充能 0.5 秒。","暴击 · 左邻暴击时，右邻充能 1 秒。","暴击 · 左邻暴击时，右邻充能 1.5 秒。"]},B86:{name:"碎星弩",shop:"物品",source:"建筑",min:1,max:3,day:2,size:2,target:"",price:0,desc:["—","4s · 发射 3 发，每发 6 伤。自身首次暴击后，本夜每轮多射 2 发。","4s · 发射 4 发，每发 12 伤。自身首次暴击后，本夜每轮多射 3 发。","4s · 发射 5 发，每发 18 伤。自身首次暴击后，本夜每轮多射 4 发。"]},B87:{name:"棱镜",shop:"物品",source:"建筑",min:2,max:3,day:6,size:1,target:"",price:0,desc:["—","—","常驻 · 右邻每 1% 暴击率额外提供 2% 暴击伤害。","常驻 · 右邻每 1% 暴击率额外提供 3% 暴击伤害。"]},B88:{name:"暗潮瓶",shop:"物品",source:"建筑",min:1,max:3,day:2,size:1,target:"",price:0,desc:["—","3s · 对最前方施加 4 层毒，潮湿目标额外施加 3 层。自身暴击率 +25%。","3s · 对最前方施加 8 层毒，潮湿目标额外施加 6 层。自身暴击率 +25%。","3s · 对最前方施加 12 层毒，潮湿目标额外施加 9 层。自身暴击率 +25%。"]},B89:{name:"破城锥",shop:"物品",source:"建筑",min:1,max:3,day:2,size:2,target:"",price:0,desc:["—","3s · 造成 24 伤，自身暴击率 +20%。暴击时削减目标 3 个百分点护甲。","3s · 造成 48 伤，自身暴击率 +20%。暴击时削减目标 6 个百分点护甲。","3s · 造成 72 伤，自身暴击率 +20%。暴击时削减目标 9 个百分点护甲。"]},B90:{name:"猎隼",shop:"物品",source:"建筑",min:0,max:3,day:1,size:1,target:"",price:0,desc:["3s · 造成 9 伤。自身未暴击时本夜暴击率 +10%。","3s · 造成 15 伤。自身未暴击时本夜暴击率 +15%。","3s · 造成 24 伤。自身未暴击时本夜暴击率 +20%。","3s · 造成 38 伤。自身未暴击时本夜暴击率 +25%。"]}},Pr=[["工虫","14–16s","2","追上前排，吸引自动火力。","趁工虫密集时用范围武器。"],["铁盾虫","18s","3","3.5 格内就近保护两只非盾同伴，所受直击伤害降低 40%。","冻结铁盾虫可暂停保护。溅射能绕过保护。"],["蜜蜂医师","16s","2","每 3 秒治疗 4 格内缺血最多的一名同伴 {heal} 点。","看绿十字，尽量在下次治疗前击破。"],["战鼓虫","15s","2","每 4 秒令 3.75 格内其他同伴提速 50%，持续 2 秒。","留意金环与下一次鼓舞倒计时。"],["撞锤虫","约 7s","6","距墙 5 格内移速翻倍，可再受鼓舞。","浸油拖慢冲锋，接近红线前集中火力。"],["破门牛","约 26s","16","离墙 6 格开始冲锋，移速翻倍。","第 4 夜 · 尽早启动，冲锋前浸油。"],["山背龟","42s","28","缓慢前进，生命极厚。","第 7 夜 · 多叠几轮毒素或弹丸，别只看第一轮。"],["蜂后","40s","32","每 6 秒恢复 {heal} 生命。","第 10 夜 · 首轮外还要持续输出，积累暴击和弹丸数。"],["熔岩巨像","≤50s","100","低于半血后移速翻倍。","第 12 夜 · 冻结转为减速。可将避雷针移到狙击枪左侧，连续追击巨像。"]],Is="#121328",Bt="#302e4c",ut="#fff8d8",Ji=["#6bddec","#ff8a77","#83e09f","#fec867"],mo={E01:"#ff763d",E02:"#a7fa47",E03:"#ffc452",E06:"#5ac2ff",E07:"#bd81fa",E09:"#59ffd9",E12:"#d393ff"};function ti(i,e){const t=document.createElement("canvas");return t.width=i,t.height=e,t}function Dr(i){const e=(r,a,o,l,c=Is)=>{i.fillStyle=c,i.fillRect(r,a,o,l)},t=(r,a,o,l,c)=>{e(r-1,a-1,o+2,l+2),e(r,a,o,l,c)},n=(r,a,o,l,c=Is)=>{for(let f=-l;f<=l;f++){const h=Math.round(o*Math.sqrt(1-f*f/(l+.25)**2));e(r-h,a+f,2*h+1,1,c)}};return{box:e,block:t,oval:n,gem:(r,a,o,l,c,f,h)=>{n(r,a,o+1,l+1),n(r,a,o,l,c),n(r,a-1,o-1,l-1,f),e(r-o+2,a-l+2,Math.max(2,o-2),1,h),e(r-o+3,a-l+1,2,1,h)}}}const go=new Map;function Lr(i,e){const t=i*4+e,n=go.get(t);if(n)return n;const s=i>=5,r=ti(s?60:30,s?52:28),a=r.getContext("2d"),{box:o,block:l,oval:c,gem:f}=Dr(a);a.translate(r.width/2,r.height/2);const h=e%2,d=[0,1,0,-1][e],p=(g,m,u="#ffe095")=>{o(g-1,m-1,4,4),o(g,m,2,2,u),o(g,m,1,1,"#fff")},_=(g,m)=>{c(g,m,4,2),c(g,m,3,1,"#91ccc4"),o(g-2,m-1,4,1,"#d7fff3")};if(i!==2&&!s)for(let g=-1;g<=1;g++){const m=g*5,u=g?d:-d;o(m,4,2,4),o(m+u-1,7,3,2),o(m+u,6,1,2,"#736194")}switch(a.translate(0,-h),i){case 0:o(-9,-6+d,2,6),o(-11,-7+d,3,2),o(3,-6-d,4,3),f(1,0,7,5,"#65377b","#ab63d1","#ffb3f9"),o(1,-4,1,6,"#854095"),o(3,-3,2,1,"#f9afff"),c(-5,1,4,4),o(-8,-1,6,3,Bt),o(-10,4,4,1),p(-7,0);break;case 1:f(2,0,8,6,"#284788","#3a87ce","#71d9ff");for(let g=-2;g<=5;g+=4)o(g,-6,1,11,"#233969"),o(g+1,-5,1,3,"#84dbfd");l(-6,-4,7,6,"#25345d"),p(-4,-2,"#ffbc3c"),l(-11,-8,4,15,"#457eb0"),l(-10,-9,5,4,"#6bc9fb"),o(-11,-7,2,14,"#a4ecff"),o(-9,2,2,5,"#29527d"),l(-12,-2,6,3,"#e6a24b"),o(-12,-2,6,1,ut);break;case 2:_(-3,-6+d*2),_(4,-7+d*2),o(7,0,6,2),f(2,0,8,5,"#15796e","#38d198","#cbffe5"),o(7,-4,2,8,"#195866"),c(-6,1,4,4),p(-8,0,"#75ffd2"),o(1,-3,2,8,ut),o(-2,0,8,2,ut),_(5,5-d*2);break;case 3:f(1,0,8,6,"#963124","#f17e31","#ffd872"),c(-6,0,4,4),p(-8,-1),l(-2,-5,10,9,"#bb5039");for(let g=0;g<3;g++)o(g*3,-4,1,8,"#ff9754");o(-3,-5,12,2,"#ffbe37"),o(-3,3,12,2,"#ffbe37"),c(2,-5,6,2),c(2,-5,5,1,"#ffe6ab");for(let g of[-1,1]){const m=-8+g*d*2;o(2+g*7,m,1,-m,"#ffcd6e"),o(2+g*6,m,2,1,"#ffcd6e"),c(2+g*5,m-1,2,2),c(2+g*5,m-1,1,1,ut)}break;case 4:f(2,0,8,6,"#862c4b","#e04552","#ff9a68"),o(3,-5,2,10,"#bc334e"),o(6,-3,1,7,"#ff8255"),l(-7,-3,6,7,Bt),p(-6,-2,"#ff4848"),l(-12,-1,6,4,"#c3a490"),l(-13,-6,3,12,"#b25e44"),o(-13,-6,1,12,ut),o(-12,-5,2,5,"#ffae6d");break;case 5:o(14,-8,10,2),o(22,-11+d,2,5),c(23,-13+d,2,3,"#fb663b");for(let g of[-1,1])for(let m of[-1,1]){const u=4+g*10+m*(3+3*d*g);l(u-3,6-h,5,11,m===1?"#8e423a":"#4a2b41"),l(u-4,15-h,7,3,Bt),o(u-4,15-h,6,1,"#c87746")}f(3,-1,15,12,"#632938","#ab4333","#ff9652");for(let g=0;g<3;g++){const m=-8+g*7;l(m,-13,6,9,"#492c46"),o(m,-13,6,2,"#ff8340"),o(m,-11,1,7,"#cc4a2c"),o(m+2,-15,2,4,"#ffce66")}f(-12,0,10,10,"#5b2a31","#a33c24","#fe7952"),l(-22,4,12,6,"#814441"),o(-22,6,2,2),o(-17,6,2,2);for(let g of[-23,-9])l(g,-9,5,7,"#d79461"),l(g-3,-13,5,7,"#e6aa7b"),o(g-4,-15,2,6,ut),o(g-4,-12,5,2,ut);l(-20,-3,10,4,"#4b2335"),o(-20,-2,7,2,"#ff5b22"),o(-19,-2,3,2,ut),o(-15,-4,7,2,"#ffae2b"),o(-20,9,1,4,"#ffb12c"),o(-16,9,1,4,"#ffb12c"),o(-20,12,5,2,ut);break;case 6:for(let g of[-1,1]){const m=g*12+d*g;l(m-2,6,7,9,"#307873"),l(m-5,12-h,10,4,"#205867");for(let u=0;u<3;u++)o(m-5+3*u,15-h,2,2,"#f6c988")}f(-16,4,9,7,"#205465","#3fab94","#bcffad"),p(-22,3),o(-25,8,10,1),f(4,-2,18,13,"#253858","#316284","#84cec8");for(let g=-1;g<=1;g++){const m=4+g*10,u=-6+Math.abs(g)*5;f(m,u,5,7,"#2f5975","#408891","#a6e7be"),l(m-4,u-8,9,4,"#379865"),o(m-4,u-8,9,2,"#9edd76");for(let b=0;b<3;b++)o(m+2*b-3,u-10-b%2,2,3,"#75be63")}l(-14,5,36,4,"#b68950"),o(-14,5,36,2,"#ffe1a0");for(let g=0;g<6;g++)o(g*6-10,6,1,3,"#704f42");break;case 7:for(let g of[-1,1]){const m=g*(12+d*4);f(7,m,11,5,"#5180a5","#97dce0","#f6fff0"),f(1,m+g*3,6,4,"#5685ac","#75bace","#bdfff9")}l(16,-1,10,2,"#ec9a5b"),f(5,0,14,9,"#a25436","#f6ae2c","#ffeba1");for(let g=2;g<15;g+=6)o(g,-8,3,17,Bt),o(g,-6,1,6,"#60566c");f(-10,0,8,8,"#542c57","#a9487a","#ff94a3"),l(-17,-2,12,5,Bt),p(-16,-1,"#83ffe5"),p(-10,-1,"#83ffe5"),l(-17,-10,14,4,"#ed7a36");for(let g of[-17,-11,-5]){const m=g===-11?-16:-14;l(g,m,2,-8-m,"#ffd34f"),o(g,m,2,2,ut)}o(-17,-9,14,2,"#ffcd2e"),f(-10,-8,2,2,"#41a493","#59fddd",ut);for(let g of[-1,1])o(-10,6,2,6),o(-10,10,5*g,2),c(-10+g*5,11,2,2);break;case 8:for(let g of[-1,1]){const m=g*7+d*g*3;l(m-3,7,8,13,"#8e4352"),l(m-6,15-h,11,6,Bt),o(m-5,15-h,8,2,"#ff8844"),o(m,9,2,5,"#ff5d29")}f(0,-1,14,14,"#382844","#873548","#ff8240"),f(0,0,7,8,"#a8311c","#f85821","#ffc334"),f(0,1,4,5,"#ff8d24","#ffd044",ut);for(let g of[-1,1]){const m=15*g,u=g*d*3;l(m-5,u-10,10,17,"#e34322"),f(m,u-8,7,7,"#422944","#743c55","#d77855"),l(m-5,u+3,10,10,Bt),o(m-5,u+4,10,2,"#fc6e29");for(let b=-1;b<=1;b++)o(m+3*b-1,u+8,2,5,"#803746");o(m,u-18,2,9,"#ff6123"),o(m,u-16,1,6,"#ffe045")}l(-9,-19,13,12,Bt),o(-9,-19,11,2,"#ac5150"),o(-10,-14,10,3,"#fa5423"),o(-9,-13,6,1,ut),o(-8,-8,9,2,"#ff8136");break}return go.set(t,r),r}const Ir=new Map;function _o(i){return Ir.has(i)||Ir.set(i,Lr(i,0).toDataURL()),Ir.get(i)}const $d=["#cf8761","#bad7f8","#ffce4d","#86fff4"],Us=new Map;function Ur(i){return[3,5,35,55].includes(i)?"howitzer":[2,7,52].includes(i)?"bow":[4,8,43].includes(i)?"rockets":[6,10,14,36,40].includes(i)?"rail":[11,12,13,15,28,30,31,32,33,38].includes(i)?"chemical":[1,9,53,54,65].includes(i)?"gatling":"support"}function vo(i,e){var F,O,q;const t=i.map(N=>({id:+N.code.slice(1),rank:N.rank,slot:N.slot})),n=t.sort((N,H)=>H.rank-N.rank||N.slot-H.slot).map(N=>Ur(N.id)),s=n.find(N=>N!=="support")||"gatling",r=$d[((F=t.find(N=>Ur(N.id)===s))==null?void 0:F.rank)??0],a=Ji[e],o=n.includes("rockets")||n.includes("howitzer")&&s!=="howitzer",l=n.includes("rail")||t.some(N=>[18,19,20,22].includes(N.id)),c=(O=t.find(N=>Ur(N.id)==="chemical"))==null?void 0:O.id,f=(q=i.find(N=>N.enchant))==null?void 0:q.enchant,h=c?[13,38].includes(c)?"#56daff":[32,33].includes(c)?"#bbfa54":[11,15].includes(c)?"#ce92ff":"#ff8045":mo[f??""],d=n.filter(N=>N===s).length>1||t.some(N=>N.id===25),p=[e,s,r,o,l,h,d].join("-"),_=Us.get(p);if(_)return _;const g=ti(40,36),m=ti(44,34),u=g.getContext("2d");u.translate(20,18);const b="#7588a3",A="#c7ddee",M="#384664";{const{box:N,block:H,gem:se}=Dr(u);H(-14,-10,23,21,Bt);for(const W of[-11,8]){H(-12,W,20,5,M),N(-11,W,17,1,b);for(let G=-11;G<7;G+=4)N(G,W+1,2,4,Is)}H(-11,-9,20,17,b),N(-11,-7,20,14,M),N(-11,5,20,3,Bt);for(let W=-8;W<=5;W+=5)N(W,-9,2,1,A);if(o){H(-8,-14,15,6,"#99404b");for(let W=-7;W<5;W+=4)H(W,-13,2,4,"#ffb045");N(-8,-14,15,1,ut)}if(l){H(-13,-5,5,10,Bt);for(let W=-4;W<=3;W+=3)N(-13,W,4,2,"#7dfafa")}h&&(H(-11,6,7,8,M),N(-10,7,5,6,h),N(-10,7,2,4,ut),N(-11,12,7,1,Bt)),se(-1,0,9,8,M,b,A),N(-7,4,14,1,r)}const R=m.getContext("2d");R.translate(12,17);const{box:S,block:E,gem:P}=Dr(R),x=s==="rail"?28:s==="rockets"?19:24,v=(N,H,se)=>{E(3,N,H-4,se,M),S(3,N,H-4,1,A),E(H-6,N-1,6,se+2,b),S(H-1,N-1,1,se+2,Is),S(H-5,N-1,4,1,ut)};switch(s){case"bow":E(3,-2,16,4,"#9b5949");for(let N of[-1,1])for(let H=0;H<5;H++)E(14-H*2,N*(H*2+3)-1,3,3,r),S(6+H,-N*(H*2+2),1,2,"#e2ded1");S(7,-1,16,2,ut),S(19,-2,3,4,a);break;case"rail":v(-6,x,3),v(3,x,3),S(4,-1,x-2,2,"#bcfffd");for(let N=9;N<19;N+=3)S(N,-6,1,12,"#529acf"),S(N,-4,1,8,"#69f9ff");break;case"rockets":E(3,-9,14,18,"#913849");for(const N of[-7,-1,5])E(6,N-1,12,4,"#ce5952"),S(6,N-1,11,1,"#ffb350"),S(16,N,4,2,ut);break;case"howitzer":v(-5,x,10),E(4,-6,10,12,b),S(5,-6,7,2,A);for(let N=7;N<=11;N+=3)S(N,-3,2,8,M);S(19,-6,2,12,r);break;case"chemical":v(-3,x,6),E(4,-5,12,10,M),S(5,-4,10,7,h),S(6,-3,8,2,ut);for(let N=7;N<=14;N+=4)S(N,-5,1,10,Bt);S(19,-4,1,8,h);break;case"gatling":for(const N of[-5,0,5])v(N-1,x-(N?2:0),2);E(8,-7,6,14,M),S(9,-6,2,12,b),S(11,-7,2,14,r);break}d&&(v(-10,x-4,2),v(8,x-4,2)),P(0,0,7,7,Bt,b,A),E(-5,-4,10,8,a),S(-5,-4,9,1,ut),S(-5,3,10,1,M),E(-3,-2,5,4,M),S(-3,-2,3,3,a),S(-3,-2,2,1,ut);const D={body:g,barrel:m,reach:x,color:a,rank:r};return Us.size>96&&Us.clear(),Us.set(p,D),D}const xo=new WeakMap;function Jd(i,e){const t=vo(i,e),n=xo.get(t);if(n)return n;const s=ti(50,36),r=s.getContext("2d");r.drawImage(t.body,-3,0),r.drawImage(t.barrel,5,1);const a=s.toDataURL();return xo.set(t,a),a}const kn=1160,ni=420,Mt=64,Vt=28,Dt=44,Rt=(ni-Vt*2)/12;function Zd(i,e){const t=ti(kn/2,ni/2),n=t.getContext("2d"),s=t.width,r=t.height;let a=201+i;const o=h=>(a=1664525*a+1013904223>>>0,Math.floor(h*a/4294967296)),l=(h,d,p,_,g)=>{n.fillStyle=g,n.fillRect(h,d,p,_)},c=i>=10,f=n.createLinearGradient(0,0,0,r);f.addColorStop(0,"#17263c"),f.addColorStop(.5,c?"#3f374d":"#25484a"),f.addColorStop(1,"#152137"),n.fillStyle=f,n.fillRect(0,0,s,r);for(let h=0;h<165;h++){const d=o(s),p=o(r),_=14+o(30),g=h%2?"#89b99a09":"#0c13301a";l(d,p,_,2,g),l(d-5,p+2,_+13,4,g),l(d+6,p+6,_-9,2,g)}for(let h=0;h<840;h++){const d=o(s),p=o(r);l(d,p,2+o(4),1,h%2?"#08173545":"#bafeeb16"),h%4||(l(d,p-1,1,1,"#90cb9f43"),l(d+2,p-2,1,2,"#91ca9c3a"))}for(let h=0;h<220;h++){const d=o(s),p=h%2?o(14)-7:r-o(14),_=o(6)+3;l(d-_,p-_,_*2,_*2,"#11243a"),l(d-_+1,p-_,_*2-2,_,"#1d3944"),l(d-_+3,p-_-2,_,_,"#284347"),l(d+1,p-_-2,2,1,"#447264"),h%5===1&&l(d,p-_,1,1,"#d19f75")}for(let h=1;h<=6;h++){const d=(Mt+h*4*Dt)/2;for(const p of[8,r-10])l(d-3,p-1,7,4,"#192737"),l(d-2,p,5,1,"#70877b"),l(d,p-1,1,3,"#c1b781")}l(0,0,47,r,"#0d132853"),l(0,0,42,r,"#0c1930");for(let h=0;h<15;h++){const d=h*15;if(l(1,d,32,14,"#424962"),l(1,d,31,2,"#606883"),l(1,d+2,3,11,"#535a70"),l(31,d,7,14,"#768396"),l(32,d+1,5,11,"#4d566d"),l(33,d+3,2,1,"#9ca1a5"),l(38,d+1,3,12,"#25314a"),h%3===1&&(l(30,d-2,9,4,"#241e32"),l(30,d-2,9,1,"#b97744"),l(36,d-1,2,2,"#93623d")),e>0&&h%3<e){for(let p=0;p<4;p++)l(29-p*2,d+4+p*2+o(2),4,2,"#222439");l(28,d+4,3,1,"#ff6a33")}}l(7,0,3,r,"#212339"),l(8,0,1,r,"#975943");for(let h=0;h<5;h++){const d=Math.round((Vt+h*Rt*3)/2);l(3,d-5,11,10,"#17182a"),l(4,d-5,9,8,"#a56435"),l(5,d-4,7,7,"#522b39"),l(6,d-3,5,5,"#ffad44"),l(7,d-3,3,4,"#fff5bb");const p=n.createRadialGradient(8,d,0,8,d,22);p.addColorStop(0,"#ff9e4070"),p.addColorStop(1,"#ff9e4000"),n.fillStyle=p,n.fillRect(0,d-22,32,44)}return t}const Li=2*Math.PI,pn=(i,e,t)=>Math.max(e,Math.min(i,t)),Gn=(i,e,t)=>i+(e-i)*t,Fs=(i,e)=>Vt+Rt*12*(i+.5)/e,Qd={2:"#d9ff94",3:"#ff8d46",4:"#fb6857",6:"#6bf5ff",7:"#ffd84c",8:"#ff6652",10:"#ff69a2",11:"#d5a0ff",12:"#ff9333",13:"#62cdff",14:"#6bf5ff",15:"#b283ff",28:"#ff6431",30:"#ffaa41",31:"#ff7053",32:"#90fc65",33:"#b3ec3e",35:"#ffa045",36:"#8cf7ff",37:"#86dbff",38:"#6fcaff",39:"#bcabff",40:"#ffd4a6",43:"#ff74c4",52:"#6cffdf",53:"#ff90ff",55:"#ffae38",74:"#afff69",69:"#7cf7ff",70:"#66ffb1",71:"#ffae31",72:"#ff5625"},Fr=new Map;function eu(i){if(!Fr.has(i)){const e=ti(48,48),t=e.getContext("2d"),n=t.createRadialGradient(24,24,0,24,24,24);n.addColorStop(0,i+"ab"),n.addColorStop(.45,i+"52"),n.addColorStop(1,i+"00"),t.fillStyle=n,t.fillRect(0,0,48,48),Fr.set(i,e)}return Fr.get(i)}class tu{constructor(e,t){K(this,"canvas");K(this,"g");K(this,"cb");K(this,"bg");K(this,"sceneryKey","");K(this,"view",null);K(this,"frame",null);K(this,"received",0);K(this,"actors",new Map);K(this,"skins",[]);K(this,"colors",[]);K(this,"recoil",[]);K(this,"flashes",[]);K(this,"angles",[]);K(this,"effects",[]);K(this,"lastImpact",[]);K(this,"shaken",0);K(this,"reduced",matchMedia("(prefers-reduced-motion: reduce)").matches);K(this,"raf",0);K(this,"next",0);K(this,"last",0);K(this,"cursor",{x:16,y:6});K(this,"pointer",null);K(this,"dragging",!1);K(this,"locked",!1);K(this,"lastAim",0);K(this,"aimChanged",!1);K(this,"hovered",null);K(this,"press",e=>{var n,s,r,a;if(!e.isPrimary||e.button!==0||this.pointer)return;const t=this.point(e);if(t.x<Mt+8&&this.view){const o=this.view.seats,l=o.findIndex((c,f)=>Math.abs(t.y-Fs(f,o.length))<42);l>=0&&((s=(n=this.cb).onSelectSeat)==null||s.call(n,o[l].seat_idx));return}((r=this.view)==null?void 0:r.me)==null||(a=this.frame)!=null&&a.done||(this.pointer={...t,id:e.pointerId},this.canvas.setPointerCapture(e.pointerId),this.move(e))});K(this,"move",e=>{var n,s;if(!e.isPrimary||((n=this.view)==null?void 0:n.me)==null||(s=this.frame)!=null&&s.done)return;const t=this.point(e);this.cursor={x:pn((t.x-Mt)/Dt,.05,24),y:pn((t.y-Vt)/Rt,0,12)},this.pointer&&!this.manual()&&Math.hypot(t.x-this.pointer.x,t.y-this.pointer.y)>7&&(this.dragging=!0,this.sendAim(performance.now())),this.hovered=this.manual()?null:this.closest(t),this.canvas.style.cursor=this.manual()?"none":this.hovered!=null?"pointer":"crosshair",this.aimChanged=this.manual()});K(this,"release",e=>{var t,n,s,r,a;if(((t=this.pointer)==null?void 0:t.id)===e.pointerId){if(this.move(e),!this.manual()){const o=this.closest(this.point(e)),l=(s=(n=this.frame)==null?void 0:n.turrets.find(c=>{var f;return c.seat===((f=this.view)==null?void 0:f.me)}))==null?void 0:s.focus;(a=(r=this.cb).onFocus)==null||a.call(r,o===l?null:o)}this.cancel()}});K(this,"leave",()=>{this.hovered=null});K(this,"cancel",()=>{this.pointer=null,this.dragging&&this.setManual(!1)});K(this,"animate",e=>{var t;if(this.raf=0,!document.hidden){if(e>=this.next-.6){const n=16.666666666666668;this.next=this.next<=e-n?e+n:this.next+n,this.aimChanged&&e-this.lastAim>=50&&this.sendAim(e),this.draw(e,pn(e-this.last,0,50)),this.last=e}(!((t=this.frame)!=null&&t.done)||e-this.received<650)&&(this.raf=requestAnimationFrame(this.animate))}});this.canvas=e,this.g=e.getContext("2d",{alpha:!1}),this.cb=t,this.resize(),e.style.touchAction="none",e.addEventListener("pointerdown",this.press),e.addEventListener("pointermove",this.move),e.addEventListener("pointerup",this.release),e.addEventListener("pointercancel",this.cancel),e.addEventListener("pointerleave",this.leave),window.addEventListener("blur",this.cancel)}resize(){this.canvas.width=kn,this.canvas.height=ni,this.g.imageSmoothingEnabled=!1}reset(){this.frame=null,this.recoil=[],this.angles=[],this.effects=[],this.actors.clear(),this.lastImpact=[],this.hovered=null,this.shaken=0,this.pointer=null,this.locked=this.dragging=this.aimChanged=!1,this.canvas.style.cursor="",cancelAnimationFrame(this.raf),this.raf=0}setView(e){var n,s,r;const t=((n=this.view)==null?void 0:n.stage)!==e.stage||((s=this.view)==null?void 0:s.day)!==e.day||((r=this.view)==null?void 0:r.me)!==e.me;t&&this.reset(),this.view=e,(e.stage==="Battle"||e.stage==="Practice")&&(this.skins=e.seats.map(a=>vo(a.deck,a.seat_idx)),this.colors=e.seats.map(a=>{const o=new Map;for(const l of a.deck)l.enchant&&o.set(+l.code.slice(1),mo[l.enchant]);return o}),this.raf||(this.raf=requestAnimationFrame(this.animate)),t&&(this.cursor={x:16,y:6},this.locked=e.stage==="Practice",this.canvas.style.cursor=this.locked?"none":"crosshair"))}onBattleFrame(e){var r,a,o,l;if(((r=this.view)==null?void 0:r.stage)!=="Battle"&&((a=this.view)==null?void 0:a.stage)!=="Practice"||(this.frame&&e.time<this.frame.time&&this.reset(),this.frame&&e.time===this.frame.time))return;this.frame=e;const t=performance.now();this.received=t;const n=new Map;for(const c of e.enemies){const f=this.actors.get(c.id),h=(f==null?void 0:f.current)??c;n.set(c.id,{current:c,from:h,x:Mt+Dt*h.x,y:Vt+Rt*h.y,hit:h.hp>c.hp?t:(f==null?void 0:f.hit)??-1e3})}const s=this.actors;if(this.actors=n,!document.hidden){let c=0;for(const f of e.fx){const h=f.seat,d=f.kind,p=d===4?"#75ffa5":d===5?"#ffca65":d===7?"#ff6451":d===8?"#ff8f32":d===9?"#a3ed4e":f.crit?"#ffbd3c":((o=this.colors[h])==null?void 0:o.get(f.weapon))||Qd[f.weapon]||Ji[h]||"#ffd275",_=Mt+Dt*f.x,g=Vt+Rt*f.y,u=(d===3?this.lastImpact[h]:void 0)??{x:Mt,y:Fs(h,Math.max(1,this.skins.length))};d===0?(this.recoil[h]=t,this.flashes[h]=p):d===1||d===3?(this.lastImpact[h]={x:_,y:g},d===1&&((l=e.turrets[h])!=null&&l.manual)&&this.stopAtHit(h,f.weapon,_,g,t)):(d===7||d===2)&&(this.shaken=Math.max(this.shaken,t+(d===7?175:80)));const b=d===0?Math.max(120,50*f.value):d===1?f.crit?450:170:d===2?380:d===3?160:d===5?600:d===6?330:450,A=d===0?[0,-1,1,-2,2,-3,3][c++%7]:0,M=Math.random()*Li,R=d===6&&f.target!=null?s.get(f.target):void 0,S=R?Lr(R.current.kind,2):void 0;this.effects.push({...f,x:_,y:g,source:u,start:t,duration:b,color:p,spread:A,seed:M,remains:S})}this.effects.length>480&&this.effects.splice(0,this.effects.length-480)}this.raf||(this.raf=requestAnimationFrame(this.animate))}stopAtHit(e,t,n,s,r){let a,o=1/0;for(const l of this.effects){if(l.kind!==0||l.target!=null||l.seat!==e||l.weapon!==t||l.value===1||l.start>=r||l.duration===0)continue;const c=l.x-l.source.x,f=l.y-l.source.y,h=(n-l.source.x)/Math.max(1,c),d=Math.abs(l.source.y+f*h-s),p=Math.abs(l.start+l.duration*h-r);d<42&&p<110&&p+d<o&&(o=p+d,a=l)}a&&(a.duration=0)}manual(){return this.locked||this.dragging}setManual(e){this.locked=e,this.dragging=!1,this.canvas.style.cursor=e?"none":"crosshair",this.sendAim(performance.now())}sendAim(e){var t,n;((t=this.view)==null?void 0:t.me)!=null&&!((n=this.frame)!=null&&n.done)&&this.cb.onAimChange(this.manual(),this.cursor.x,this.cursor.y),this.aimChanged=!1,this.lastAim=e}point(e){const t=this.canvas.getBoundingClientRect(),n=(e.clientX-t.left)/t.width,s=(e.clientY-t.top)/t.height;return t.height>t.width?{x:s*kn,y:(1-n)*ni}:{x:n*kn,y:s*ni}}closest(e){let t=null,n=1/0;for(const[s,r]of this.actors){const a=Math.hypot(r.x-e.x,r.y-e.y);a<n&&a<(r.current.kind>=5?68:24)&&(t=s,n=a)}return t}dispose(){const e=this.canvas;this.reset(),this.view=null,e.removeEventListener("pointerdown",this.press),e.removeEventListener("pointermove",this.move),e.removeEventListener("pointerup",this.release),e.removeEventListener("pointercancel",this.cancel),e.removeEventListener("pointerleave",this.leave),window.removeEventListener("blur",this.cancel)}draw(e,t){var g,m;const n=this.g,s=this.frame,r=((g=this.view)==null?void 0:g.day)??1,a=(s==null?void 0:s.wall)??((m=this.view)==null?void 0:m.wall)??100,o=a<25?2:a<60?1:0,l=r+"-"+o;if((l!==this.sceneryKey||!this.bg)&&(this.bg=Zd(r,o),this.sceneryKey=l),n.save(),this.shaken>e&&!this.reduced){const u=(this.shaken-e)*.024;n.translate(Math.round(u*Math.sin(e/8)),Math.round(u*Math.cos(e/11)))}n.drawImage(this.bg,0,0,kn,ni);for(let u=0;u<25;u++){const b=kn-(e*.016+u*119)%(kn-Mt),A=u*173%ni+Math.sin(e*.002+u)*9;n.fillStyle=u%4?"#beffdf36":"#ffda825b",n.fillRect(Math.floor(b),Math.floor(A),u%4?7:3,2)}const c=pn((e-this.received)/50,0,1);for(const[u,b,A]of(s==null?void 0:s.oil_zones)??[]){const M=Mt+u*Dt,R=Vt+b*Rt;ii(n,M,R,A*Dt,A*Rt,"#231c38b8"),n.strokeStyle="#ffb456",n.lineWidth=2,n.stroke();for(let S=0;S<5;S++){const E=this.reduced?.5:(e/800+S*.23)%1;ii(n,M+Math.cos(S*7)*A*Dt*.6,R+(E-.5)*A*Rt,7,3,"#ffb14f9c")}}for(const[u,b,A]of(s==null?void 0:s.poison_zones)??[]){const M=Mt+u*Dt,R=Vt+b*Rt;n.beginPath(),n.ellipse(M,R,A*Dt,A*Rt,0,0,Math.PI*2),n.fillStyle="#75e13c42",n.fill(),n.strokeStyle="#b7ff6fa6",n.lineWidth=2,n.stroke();for(let S=0;S<9;S++){const E=this.reduced?.5:(e/1100+S*.3)%1;ii(n,M+Math.sin(S*7)*A*Dt*.72,R+(.5-E)*A*Rt,3,3,"#c2ff7299")}}const f=[...this.actors.values()];for(const u of f)u.x=Math.round(Mt+Dt*Gn(u.from.x,u.current.x,c)),u.y=Math.round(Vt+Rt*Gn(u.from.y,u.current.y,c));f.sort((u,b)=>u.y-b.y);for(const u of f){const b=u.current.guard!=null&&this.actors.get(u.current.guard);b&&(mt(n,u.x,u.y,b.x,b.y,"#183462",5),mt(n,u.x,u.y,b.x,b.y,"#79d8ff",2))}for(const u of(s==null?void 0:s.turrets)??[]){if(!u.beam)continue;const b=Fs(u.seat,this.skins.length),A=Mt+Dt*u.beam[0],M=Vt+Rt*u.beam[1];mt(n,Mt,b,A,M,"#0086d483",38),mt(n,Mt,b,A,M,"#3cdfffdb",21),mt(n,Mt,b,A,M,"#dffeff",8+Math.sin(e/75)*2)}const h=s==null?void 0:s.turrets.find(u=>{var b;return u.seat===((b=this.view)==null?void 0:b.me)}),d=this.manual()?null:h==null?void 0:h.focus;for(const u of f)this.drawEnemy(u,e);this.skins.forEach((u,b)=>this.drawTower(u,b,s==null?void 0:s.turrets[b],e,t));let p=0;const _=new Set;for(const u of this.effects){if(!u.duration)continue;const b=(e-u.start)/u.duration;if(!(b>=1))if(this.effects[p++]=u,u.kind===0)this.projectile(u,Math.max(0,b));else{const A=u.target??-1,M=u.kind===7||u.kind===4||u.crit&&_.size<8&&!_.has(A);M&&_.add(A),this.impact(u,Math.max(0,b),M)}}if(this.effects.length=p,this.manual())Mo(n,Mt+Dt*this.cursor.x,Vt+Rt*this.cursor.y,17,"#82ffdf");else for(const u of f){const b=u.current.id;(b===d||b===this.hovered)&&Mo(n,u.x,u.y,u.current.kind>=5?62:24,b===d?"#ffcb57":"#eeffee")}n.restore()}drawEnemy(e,t){const n=this.g,s=e.current,r=s.kind,a=s.flags,o=e.x,l=e.y,c=r>=5,f=!!(a&64),h=!!s.guard,d=!!(a&8),p=!!(a&48),_=t/(p?53:c?138:94)+s.id,g=r===2||r===7?Math.round(Math.sin(_*.45)*(c?5:2)):0,m=c?3:f?2:r===0?1.55:1.8,u=c?56:f?20:r===0?14:18,b=l+u*.78,A=Lr(r,d?0:Math.floor(_)%4),M=pn(1-(t-e.hit)/115,0,1)*(this.reduced?.3:1),R=Math.round(A.width*m*(1-M*.12)),S=Math.round(A.height*m*(1+M*.1)),E=Math.round(o-R/2+M*5),P=Math.round(l-S/2+g);if(ii(n,o,b,u*1.12,u*.35,"#0914269e"),(s.burn>0||s.poison>0||r===8)&&Tn(n,o,l,3.3*u,s.burn>0||r===8?"#ff6229":"#88ee3a"),a&1&&ii(n,o,b,u,.32*u,"#1d1039"),a&2&&ii(n,o,b,u,.28*u,"#46c5ff86"),a&4&&(n.lineWidth=3,n.strokeStyle="#15335a",n.strokeRect(o-u-2,l-u-2,u*2+4,u*2+4),n.lineWidth=2,n.strokeStyle="#76eaff",n.strokeRect(o-u-2,l-u-2,u*2+4,u*2+4),mt(n,o-5,b+3,o,b+7,"#76eaff",3),mt(n,o,b+7,o+5,b+3,"#76eaff",3)),p&&!d){a&32&&!(a&16)&&(n.fillStyle="#ff704c99",n.fillRect(Mt+18,l-9,3,18),n.fillRect(Mt+23,l-6,2,12)),n.fillStyle=a&32?"#ff8656c3":"#fcd55493";for(let F=0;F<3;F++)n.fillRect(o+u*.6,l-7+F*6,13+(_+F)*13%23,2)}if(h&&An(n,o,l,u+3,"#78cfffad",2),n.drawImage(A,E,P,R,S),M>0&&(n.globalAlpha=M*.8,n.drawImage(nu(A),E,P,R,S),n.globalAlpha=1),d&&(n.fillStyle="#76ddff85",n.fillRect(o-u,l-u,2*u,2*u),n.strokeStyle="#bdffff",n.lineWidth=2,n.strokeRect(o-u,l-u,2*u,2*u),mt(n,o-u+1,l+1,o,l-u+1,"#efffff",2)),s.burn>0||r===8)for(let F=0;F<(c?8:3);F++){const O=(_*3+F*5)%15,q=o+Math.round(u*Math.sin(F*5+1));n.fillStyle=F%2?"#ffb52c":"#ff681e",n.fillRect(q,l-u*.6-O,4,4+O*.3),n.fillStyle="#fff995",n.fillRect(q+1,l-u*.6-O+3,2,3)}s.poison>0&&(An(n,o+u*.7,l-_*2%u,3,"#b1fa52",2),An(n,o+u*.9+2,l-u+4,2,"#aafe50",2));const x=Math.max(6,Math.round(l-u-(c?17:5))),v=c?145:f?41:31,D=pn(Math.round(o-v/2),4,kn-v-4);if(c||f||s.hp<s.max_hp||s.id===this.hovered){const F=c?8:3;n.fillStyle="#0c1123",n.fillRect(D-2,x-2,v+4,F+4),n.fillStyle="#702e42",n.fillRect(D,x,v,F);const O=Math.max(1,Math.round(v*s.hp/Math.max(1,s.max_hp)));if(n.fillStyle=h?"#68c5f6":c?"#ff944a":f?"#ffdb64":"#ff6676",n.fillRect(D,x,O,F),c){n.fillStyle="#ffdc77",n.fillRect(D,x,O,2);for(let q=1;q<5;q++)n.fillStyle="#1a15387a",n.fillRect(D+Math.round(q*v/5),x,2,F)}}if(r===2||r===3||r===7){const F=pn(1-s.timer/(r===7?6:r===2?3:4),0,1),O=x+(c?12:6);n.fillStyle="#0e1427",n.fillRect(D,O,v,3),n.fillStyle=r===3?"#ffce49":"#82ffb2",n.fillRect(D,O,Math.round(v*F),3)}if(s.armor&&(c||f||s.id===this.hovered||s.hp<s.max_hp)&&(n.save(),n.fillStyle="#162942",n.fillRect(D+v+1,x-4,32,15),n.fillStyle="#bdeaff",n.font="bold 13px sans-serif",n.textAlign="center",n.fillText(s.armor+"%",D+v+16,x+8),n.restore()),f){const F=o-8;n.fillStyle="#382136",n.fillRect(F-2,x-17,20,13),n.fillStyle="#ffba31",n.fillRect(F,x-12,16,6);for(let O=0;O<3;O++)n.fillRect(F+6*O,x-15,4,5);n.fillStyle="#fff5be",n.fillRect(F+6,x-10,4,3)}}drawTower(e,t,n,s,r){var b;const a=this.g,o=t===((b=this.view)==null?void 0:b.me),l=o&&this.manual(),c=Mt,f=Fs(t,this.skins.length),h=l?this.cursor:n,d=h?Math.atan2(Vt+Rt*h.y-f,Math.max(1,Dt*h.x)):0,p=l||this.reduced?d:Gn(this.angles[t]??d,d,1-Math.exp(-r*.029));this.angles[t]=p;const _=pn(1-(s-(this.recoil[t]??-1e3))/150,0,1),g=_*_,m=n==null?void 0:n.haste.some(Boolean),u=e.reach*2-g*9;l&&(a.setLineDash([6,6]),mt(a,c,f,Mt+Dt*this.cursor.x,Vt+Rt*this.cursor.y,"#85ffe29a",2),a.setLineDash([])),a.save(),a.translate(c,f),ii(a,0,8,38,28,"#081126b3"),m&&(Tn(a,0,0,112,"#73fff3"),An(a,0,0,32+s/40%10,"#a8fff6ab",2)),a.drawImage(e.body,-40,-36,80,72),a.fillStyle="#101222",a.fillRect(-52,-13,13,26),a.fillStyle=e.color,a.fillRect(-50,-11,8,22),o&&(a.fillStyle="#fff3c2",a.fillRect(-49,-7,3,14),a.fillRect(-46,-4,3,8),a.fillRect(-43,-2,3,4)),a.rotate(p),a.drawImage(e.barrel,-24-g*9,-34,88,68),_>0&&(Tn(a,u+6,0,65*_,this.flashes[t]),a.globalAlpha=_,a.fillStyle=this.flashes[t],a.fillRect(u-2,-7,12*_,14),a.fillRect(u+4,-4,22*_,8),a.fillStyle="#fffece",a.fillRect(u-2,-3,14*_,6),a.fillRect(u,-5,7*_,10)),a.restore()}projectile(e,t){const n=this.g,s=e.weapon,r=e.color,a=e.target!=null?this.actors.get(e.target):null,o=(a==null?void 0:a.x)??e.x,l=(a==null?void 0:a.y)??e.y,{x:c,y:f}=e.source,h=Math.atan2(l-f,o-c),d=Math.min(Math.hypot(o-c,l-f),44),p=c+Math.cos(h)*d,_=f+Math.sin(h)*d;if(e.value===1){if(s===39&&e.target!=null){n.globalAlpha=1-t,Nr(n,o,0,o,l,r,e.seed+t*20),Tn(n,o,l,40,r),n.globalAlpha=1;return}if(s===37&&e.target!=null){n.globalAlpha=1-t;const N=l-48*(1-t);mt(n,o,N-32,o,N,r,7),mt(n,o-13,N,o+13,N,r,13),mt(n,o-11,N-3,o+11,N-3,"#e9fbff",3),n.globalAlpha=1;return}const F=s===6?2:1,O=s===6?p+(o-p)*3:o,q=s===6?_+(l-_)*3:l;n.globalAlpha=1-t,mt(n,p,_,O,q,r+"66",12*F),s===14?Nr(n,p,_,o,l,r,e.seed+t*20):(mt(n,p,_,O,q,r,5*F),mt(n,p,_,O,q,"#fffadb",2*F)),n.globalAlpha=1;return}const g=s===4||s===8||s===43||s===71,m=s===3||s===11||s===33||s===35||s===55||s===72,u=s===2||s===32||s===52||s===65||s===70,b=g?Math.sin(e.seed)*65:0,A=pn(m?-Math.min(_,l)*.54:0,-92,0),M=e.target==null?e.spread*3:b+A+e.spread*(s===5||s===69?17:7),R=F=>Gn(_,l,F)+4*M*F*(1-F),S=Gn(p,o,t),E=R(t),P=Math.max(0,t-(g?.2:m?.1:.085)),x=Gn(p,o,P),v=R(P),D=Math.atan2(l-_+4*M*(1-2*t),o-p);if(mt(n,x,v,S,E,r+"38",m||g?9:6),mt(n,x,v,S,E,r+"be",m||g?4:2),(g||m||s===12||s===28)&&Tn(n,S,E,g?35:27,r),n.save(),n.translate(Math.floor(S),Math.floor(E)),n.rotate(s===7?t*20:D),n.fillStyle="#19182b",s===69){const F=e.spread%2===0?"#ef8eff":"#ff923f";n.fillStyle=F,n.fillRect(-15,-2,18,4),n.fillStyle=r,n.fillRect(-8,-4,12,8),n.fillStyle="#ffffff",n.fillRect(-10,-1,18,2),n.fillRect(-2,-3,4,6)}else g?(n.fillRect(-9,-4,17,8),n.fillStyle=r,n.fillRect(-8,-5,4,10),n.fillRect(5,-3,5,6),n.fillStyle="#fffcde",n.fillRect(-6,-3,11,6),n.fillRect(-17,-2,8,4)):s===72?(n.fillRect(-9,-6,18,12),n.fillStyle=r,n.fillRect(-8,-8,16,16),n.fillRect(-17,-3,12,6),n.fillStyle="#ffbb36",n.fillRect(-6,-5,12,10),n.fillStyle="#fff9a5",n.fillRect(-2,-3,7,6)):m||s===53||s===28||s===12?(n.fillRect(-7,-5,14,10),n.fillStyle=m?"#403b59":r,n.fillRect(-6,-6,12,12),n.fillStyle=r,n.fillRect(2,-6,3,12),n.fillStyle="#fffbe6",n.fillRect(-4,-5,6,3)):s===7?(n.fillStyle=r,n.fillRect(-7,-7,14,4),n.fillRect(3,-3,4,11)):u?(n.fillStyle=r,n.fillRect(-11,-1,18,2),n.fillRect(-11,-3,4,6),n.fillStyle="#fffeed",n.fillRect(5,-3,4,6),n.fillRect(9,-1,3,2)):(n.fillStyle=r,n.fillRect(-8,-3,14,6),n.fillStyle="#fffbd1",n.fillRect(-6,-1,13,2),n.fillRect(2,-2,3,4));n.restore()}impact(e,t,n){const s=this.g,{x:r,y:a,kind:o,color:l}=e,c=1-t,f=1-c*c;switch(s.globalAlpha=pn(c*2,0,1),o){case 1:Tn(s,r,a,e.crit?65:34,l),e.weapon===72&&this.sparks(e,t,7,35),e.weapon===69&&An(s,r,a,4+f*15,"#ffe1a4",2);for(let h=0;h<4;h++){const d=h*Li/4+e.seed,p=Math.cos(d),_=Math.sin(d);mt(s,r+p*f*10,a+_*f*10,r+p*f*22,a+_*f*22,l,3)}s.fillStyle="#fff7da",s.fillRect(r-5,a-2,10,4),s.fillRect(r-2,a-5,4,10);break;case 2:Tn(s,r,a,138*c+72,l),An(s,r,a,5+f*59,l,2+c*6),t<.55&&An(s,r,a,4+t*65,"#fff4bb",4),this.sparks(e,t,14,56);break;case 3:Nr(s,e.source.x,e.source.y,r,a,l,e.seed);break;case 4:Tn(s,r,a,55,"#66ffbb"),s.fillStyle="#72ffbc",s.fillRect(r-10,a-3-24*t,20,6),s.fillRect(r-3,a-10-24*t,6,20);break;case 5:An(s,r,a,20+f*128,l,2),An(s,r,a,5+f*123,l+"85",3);break;case 6:if(e.remains&&!this.reduced&&t<.61){const d=(e.remains.width>30?3:1.75)*(1-t);s.save(),s.translate(r+18*t,a-38*t+45*t*t),s.rotate(t*(e.seed>3?1:-1)),s.globalAlpha=1-t/.61,s.scale(d,d),s.drawImage(e.remains,-e.remains.width/2,-e.remains.height/2),s.restore()}this.sparks(e,t,9,31);break;case 7:Tn(s,r,a,130,l),s.fillStyle="#ff562988",s.fillRect(r-27,a-26,14,52),this.sparks(e,t,18,65);break;case 8:case 9:s.fillStyle=l,s.fillRect(r+Math.sin(e.seed)*12,a-22*t,4,5);break}if(n&&e.value>0){s.fillStyle=l,s.font="bold 19px monospace",s.textAlign="center",s.strokeStyle="#131124",s.lineWidth=4;const h=(e.crit?"✦":o===7?"−":"+")+e.value,d=Math.max(21,a-22-f*30);s.strokeText(h,r,d),s.fillText(h,r,d)}s.globalAlpha=1}sparks(e,t,n,s){const r=this.g;for(let a=0;a<n;a++){const o=a*2.4+e.seed,l=t*s*(1+Math.sin(a)*.28),c=Math.cos(o)*l,f=Math.sin(o)*l+20*t*t,h=a%3===0?"#fff3b2":a%3===1?e.color:e.kind===6?"#36273d":"#ef7637",d=2+Math.round((1-t)*4);r.fillStyle=h,r.fillRect(Math.round(e.x+c),Math.round(e.y+f),d,d)}}}function Tn(i,e,t,n,s){i.drawImage(eu(s),e-n/2,t-n/2,n,n)}function mt(i,e,t,n,s,r,a){i.strokeStyle=r,i.lineWidth=a,i.beginPath(),i.moveTo(e,t),i.lineTo(n,s),i.stroke()}function An(i,e,t,n,s,r){i.strokeStyle=s,i.lineWidth=r,i.beginPath(),i.arc(e,t,n,0,Li),i.stroke()}function ii(i,e,t,n,s,r){i.fillStyle=r,i.beginPath(),i.ellipse(e,t,n,s,0,0,Li),i.fill()}function Nr(i,e,t,n,s,r,a){const o=Math.ceil(Math.hypot(n-e,s-t)/18);i.beginPath(),i.moveTo(e,t);for(let l=1;l<o;l++)i.lineTo(Gn(e,n,l/o)+Math.sin(l*a)*6,Gn(t,s,l/o)+Math.cos(a+l*17)*8);i.lineTo(n,s),i.lineWidth=6,i.strokeStyle=r,i.stroke(),i.lineWidth=2,i.strokeStyle="#fffbdf",i.stroke()}function Mo(i,e,t,n,s){for(let r=0;r<4;r++){const a=r*Li/4,o=Math.cos(a),l=Math.sin(a);mt(i,e+o*(n-6),t+l*(n-6),e+o*(n+6),t+l*(n+6),"#102137",5),mt(i,e+o*(n-5),t+l*(n-5),e+o*(n+5),t+l*(n+5),s,3),i.strokeStyle=s,i.lineWidth=2,i.beginPath(),i.arc(e,t,n,a+.16,a+Li/4-.16),i.stroke()}}const Br=new WeakMap;function nu(i){if(!Br.has(i)){const e=ti(i.width,i.height),t=e.getContext("2d");t.drawImage(i,0,0),t.globalCompositeOperation="source-in",t.fillStyle="#fff5d6",t.fillRect(0,0,e.width,e.height),Br.set(i,e)}return Br.get(i)}const ae="#141525";function Or(i,e,t){i.width=e,i.height=t;const n=i.getContext("2d");function s(c,f,h,d,p){n.fillStyle=p,n.fillRect(Math.round(c),Math.round(f),h,d)}function r(c,f){let h=c.map(d=>d[1]);for(let d=Math.floor(Math.min(...h));d<=Math.ceil(Math.max(...h));d++){let p=[];c.forEach(([_,g],m)=>{let[u,b]=c[(m+1)%c.length];g>d!=b>d&&p.push(_+(u-_)*(d-g)/(b-g))}),p.sort((_,g)=>_-g);for(let _=0;_<p.length;_+=2)s(Math.round(p[_]),d,Math.round(p[_+1])-Math.round(p[_]),1,f)}}function a(c,f,h,d,p){for(let _=-d;_<=d;_++){let g=Math.round(h*Math.sqrt(1-_*_/(d*d)));s(c-g,f+_,g*2+1,1,p)}}function o(c,f,h,d,p,_=1){let g=Math.max(1,Math.abs(h-c),Math.abs(d-f));for(let m=0;m<=g;m++)s(c+(h-c)*m/g,f+(d-f)*m/g,_,_,p)}function l(c,f,h){let d=n.createLinearGradient(0,c,0,f);h.forEach((p,_)=>d.addColorStop(_/(h.length-1),p)),s(0,c,e,f-c,d)}return{c:n,box:s,poly:r,oval:a,line:o,grad:l}}function iu(i){let{box:e,poly:t,oval:n,line:s,grad:r}=Or(i,400,112);r(0,94,["#454065","#a86268","#ed8b59","#ffc875"]),n(291,38,19,19,"#ffdc91"),n(291,38,15,15,"#fff2b2");for(let a=0;a<38;a++){let o=a*71%400,l=13+a*9%39;e(o,l,4+a%13,1,"#f8ac7e88"),e(o+7,l-1,4,1,"#ffde9d66")}for(let a=0;a<16;a++){let o=a*30-26,l=36+a*19%27;t([[o-20,86],[o+11,l],[o+27,l+14],[o+47,86]],"#995765"),t([[o+11,l],[o+27,l+14],[o+32,80]],"#b86967")}for(let a=0;a<31;a++){let o=a*17%401,l=45+a*17%19;e(o,l,15,43,"#523951"),e(o+4,l-a%5*4,4,24,"#523951");for(let c=0;c<4;c++)e(o+c*3,l+4,1,3,"#ed934d")}for(let a of[0,76,335,381]){e(a,0,10,100,"#231e30"),e(a+2,0,4,100,"#7e4138"),e(a+2,0,1,100,"#d37241");for(let o of[8,26,78])e(a-2,o,14,5,"#251f30"),e(a,o,10,2,"#956448")}for(let a=0;a<2;a++){let o=a?242:82;for(let l=0;l<96;l++){let c=6+Math.round(Math.sin(l*Math.PI/95)*10);e(o+l,c,2,1,"#292437"),l%19==10&&(e(o+l,c,1,4,ae),n(o+l,c+5,4,4,"#ff943341"),e(o+l-1,c+3,3,4,"#ffcf64"),e(o+l,c+3,1,3,"#fff9cc"))}}for(let a=0;a<416;a+=16){let o=a%32?"#a84a38":"#e39b56";e(a,0,16,6,"#562736"),e(a,0,15,4,o),e(a+2,4,11,2,o)}for(let a of[8,70,331])e(a,4,1,13,"#271e23"),e(a-3,16,7,11,"#4e3030"),e(a-2,17,5,8,"#ffb736"),e(a-1,17,3,7,"#fff4a8"),e(a-4,15,9,2,"#372636");e(0,76,400,36,"#291e2a"),e(0,78,400,9,"#a14d31"),e(0,78,400,2,"#f5a852"),e(0,84,400,2,"#db8140"),e(0,87,400,2,ae),r(89,112,["#603434","#281d29"]);for(let a=0;a<48;a++)e(a*33%400,90+a*7%20,3+a%16,1,"#7e463655");for(let a of[80,326,360])e(a,77,4,35,"#201b28"),e(a,78,3,7,"#cc853b"),e(a+1,80,1,2,"#ffcf73");t([[6,90],[10,66],[27,57],[61,57],[77,68],[82,96],[4,96]],ae),t([[10,90],[14,67],[33,58],[65,62],[76,91]],"#346077"),t([[11,77],[18,67],[31,66],[25,82],[12,85]],"#5793a1"),e(24,66,5,20,"#b46b40"),e(57,66,5,23,"#bb7247"),e(27,72,33,17,"#633744"),e(31,75,25,13,"#9c5141"),e(31,75,25,1,"#ea9151"),e(44,76,10,2,"#542f36");for(let a of[27,59])n(a,72,2,2,"#ffc969");t([[17,42],[14,16],[20,12],[37,23],[54,22],[68,13],[73,18],[70,42]],ae),t([[19,36],[17,17],[21,15],[34,25]],"#ffb767"),t([[55,25],[69,16],[69,40]],"#ffb767"),t([[21,32],[20,20],[29,29]],"#863f37"),t([[60,28],[67,21],[66,32]],"#863f37"),n(44,43,27,23,ae),n(44,42,25,21,"#bc5032"),n(44,40,24,19,"#ef813b"),t([[19,39],[12,47],[18,47],[13,51],[26,59],[46,64],[62,58],[75,49],[70,48],[75,43],[66,35]],ae),t([[20,40],[16,45],[23,44],[17,50],[26,56],[44,62],[62,56],[71,49],[66,47],[71,44],[60,36]],"#ffdda1"),t([[22,38],[32,32],[45,36],[61,33],[67,43],[59,49],[54,49],[47,45],[38,48],[31,49],[22,43]],"#672e31"),n(35,42,3,4,ae),n(56,42,3,4,ae),e(35,40,2,2,"#fffcdc"),e(56,40,2,2,"#fffcdc"),s(29,37,35,36,"#fff1c3",2),s(54,36,60,37,"#fff1c3",2),n(46,50,9,6,"#fff5cc"),e(42,46,8,3,ae),e(44,49,4,2,ae),e(45,51,1,2,ae),s(46,53,50,52,ae),s(46,53,42,52,ae),e(17,28,52,6,ae),e(18,29,51,2,"#82503b");for(let a of[32,55])n(a,27,11,10,ae),n(a,27,9,8,"#be7337"),n(a,26,8,7,"#ffcd5c"),n(a,27,7,6,ae),n(a,27,6,5,"#216076"),n(a,25,5,3,"#4195a1"),s(a-4,27,a,23,"#c0fff1",2),e(a+3,27,1,2,"#64ddd0");t([[19,55],[44,61],[65,55],[63,65],[36,71],[24,65]],ae),t([[21,57],[43,63],[64,57],[60,64],[37,68],[25,63]],"#df5435"),s(27,60,44,64,"#ff9560");for(let a of[14,73]){n(a,83,9,7,ae),n(a,82,7,5,"#b85c38");for(let o=-1;o<=1;o++)e(a+o*4-1,81,3,5,"#f18a42"),e(a+o*4-1,85,3,2,"#ffe0ac")}}function su(i){const{box:e,poly:t,line:n}=Or(i,36,29),s="#ffbf53",r="#fff2a1",a="#b95c2b",o="#773923",l="#201b2b",c=i.dataset.open==="1";if(e(1,25,34,3,"#16132090"),c){e(3,1,30,15,l),e(5,2,26,12,a),e(6,3,24,1,s),e(7,5,22,7,o),e(4,10,28,5,l);for(let f of[6,25])e(f,2,3,9,s);for(let f=5;f<32;f+=3){let h=10+f%3+f%4;e(f,h-2,3,6,s),e(f,h-2,3,1,r)}t([[17,5],[21,9],[17,14],[13,9]],"#42bfce"),n(14,9,17,6,"#c2fcff",2)}else e(2,10,32,6,l),e(4,7,28,6,l),e(6,5,24,5,l),e(5,9,26,5,a),e(7,7,22,5,"#e88932"),e(7,7,21,1,r),e(5,11,26,1,o);e(2,14,32,12,l),e(4,16,28,8,a),e(4,19,28,2,o),e(4,23,28,1,o),e(3,14,30,2,s);for(let f of[6,26])e(f-1,15,5,10,l),e(f,15,3,9,s),e(f,17,2,1,r),e(f+1,21,1,2,o),c||(e(f,7,3,6,s),e(f,8,1,5,r));e(13,13,10,9,l),e(14,14,8,7,s),e(14,14,8,1,r),e(17,16,2,4,l),e(16,16,4,2,l)}const ru=[["#ffae72","#854030","#ffda9e"],["#c6e0f3","#57728d","#f5ffff"],["#ffc543","#ac5c17","#fff2a6"],["#53f5ff","#2772b2","#ecffff"]],au={K:"wolf four hammer chain motor two bullet clock belt sight steel bounce flame poison ice wire keg blast cell sunrise speed bolt wrench",D:"wolf gust sight keg wing",W:"left right speed clock one two three bolt gem steel wolf four",T:"wing bolt star flame blast ice skull bullet",R:"wing bolt star bullet skull clock",O:"left right clock one two three",X:"flame poison blast wire ice oil speed cell sunrise sight skull crown coin chest hammer wrench two wing motor flame ice wall",P:"wrench belt motor flame keg cell bolt poison sight",S:"speed bullet heal drum chain flame bounce flame",L:"shell heal skull",F:"two wrench blast"},ou={K:"dmg plus bolt wings spark clock dmg clock plus crit pierce spark fire skull snow bolt fire snow bolt clock dmg wings plus",X:"plus plus fire bolt clock slow clock plus dmg crit dmg dmg plus crit fire plus dmg crit bolt sun snow plus",P:"none none none wood dmg bolt spark skull clock",S:"flag pierce slash wings slow oil spark wing",L:"guard plus rage",F:"spark spark plus"},zr=new Map;function lu(i,e){var G,ee;const t=i+e;if(zr.has(t))return zr.get(t);const n=i[0],s=+i.slice(1)-(n==="P"?0:1),r=n==="T"?s+1:s;let a=n==="T"?4:n==="R"?3:"OW".includes(n)?2:1;const o=au[n].split(" ")[Math.floor(r/a)],l=((G=ou[n])==null?void 0:G.split(" ")[s])||((ee={T:[r===4?"wings":"bolt","dmg","crit","guard"],W:["dmg","crit"],R:["crit","fire","guard"],O:["bolt","wings"]}[n])==null?void 0:ee[r%a]),c=document.createElement("canvas");c.width=c.height=32;const f=c.getContext("2d"),h=(C,Q,_e,j,J)=>{f.fillStyle=J,f.fillRect(C,Q,_e,j)},d=(C,Q,_e,j)=>{for(let J=-_e;J<=_e;J++){let pe=Math.round(Math.sqrt(_e*_e-J*J));h(C-pe,Q+J,2*pe+1,1,j)}};function p(C,...Q){for(let _e=-1;_e<33;_e++){let j=[];for(let J=0,pe=Q.length;J<pe;J+=2){let le=Q[J],Te=Q[J+1],Xe=Q[(J+2)%pe],I=Q[(J+3)%pe];Te>_e!=I>_e&&j.push(Math.round(le+(Xe-le)*(_e-Te)/(I-Te)))}j.sort((J,pe)=>J-pe);for(let J=0;J<j.length;J+=2)h(j[J],_e,j[J+1]-j[J],1,C)}}const[_,g,m]=ru[e],u="#101327",b="#fff7d4",A="#fd5239",M="#ffbd47",R="#ab4529",S="#7394bf",E="#dbf8ff",P="#4bffd6",x="#3a9be9",v="#cc91ff",D="#243859",F="#ff7a98";let O="fire flame blast keg sunrise motor drum skull star".includes(o)?"#963934":"bolt wing gust speed poison wire cell heal".includes(o)?"#147767":"sight gem crown".includes(o)?"#783d78":"#365983";function q(C,Q,_e){h(C+Q,C,32-2*(C+Q),32-2*C,_e),h(C,C+Q,32-2*C,32-2*(C+Q),_e),Q>=2&&h(C+1,C+1,30-2*C,30-2*C,_e)}q(0,2,u),q(1,2,g),q(2,1,_),q(3,1,u);let N=f.createRadialGradient(15,14,1,16,15,15);N.addColorStop(0,O),N.addColorStop(1,u),q(4,1,N),h(4,1,23,1,m),h(1,4,1,17,_),h(4,29,24,1,g),h(5,30,22,1,_);for(let[C,Q]of[[2,2],[27,2],[2,27],[27,27]])h(C,Q,3,3,g),h(C,Q,2,2,_),h(C,Q,1,1,m);for(let C=0;C<17;C++)h(5+(C*11+s)%22,5+(C*7+r)%21,1,1,_+"52");if(n==="R"&&(h(6,8,2,16,"#3ec28a"),h(5,8,4,2,P),h(6,6,2,2,b)),n==="O")for(let C=6;C<=24;C+=4)h(C,23,2,2,C%8===6?b:S);function H(C,Q,_e){h(C-2,Q,5,1,_e),h(C,Q-2,1,5,_e),h(C,Q,1,1,b)}function se(C,Q,_e=1){h(C-2,Q-5,5,13,u),h(C-1,Q-7,3,2,u),h(C,Q-6,1,2,b),h(C-1,Q-4,3,9,M),h(C-1,Q-4,1,7,b),h(C+1,Q-4,1,9,R),h(C-1,Q+2,3,2,_e?A:x),h(C-2,Q+6,5,1,M)}switch(o){case"wolf":p(S,5,5,12,10,19,10,26,5,24,17,27,19,20,21,16,27,10,22,5,20,7,16),p(E,5,5,14,11,16,15,21,10,26,5,22,15,16,21,8,15),p(D,8,10,15,15,16,20,18,14,24,10,22,19,16,25,9,19),p(A,8,13,14,15,14,18,10,17),p(A,23,13,17,15,17,18,21,17),h(11,15,2,1,b),h(18,15,2,1,b),p(E,16,16,20,22,16,26,12,22),h(14,21,4,2,u);break;case"gust":case"wing":for(let C=0;C<3;C++){let Q=7+C*5,_e=5+C*2;p(C?x:P,_e,Q,25-C*2,Q+1,18-C,Q+6,_e+4,Q+4),h(_e,Q,15-3*C,1,E)}if(o==="gust")for(let C=0;C<3;C++){let Q=15+C*5;p(C?F:b,Q,5,Q-3,16,Q-11,26,Q-4,21,Q,15)}else p(M,20,8,27,8,20,16,25,16,13,27,16,19,12,19),p(b,21,9,24,9,17,16);break;case"sight":for(let[C,Q]of[[10,u],[9,A],[8,F],[7,D],[5,u],[3,M],[1,b]])d(16,16,C,Q);for(let C=0;C<4;C++)f.translate(16,16),f.rotate(Math.PI/2),f.translate(-16,-16),h(15,4,2,8,E),h(16,6,1,6,S);break;case"keg":case"drum":h(9,9,14,16,R);for(let C of[10,15,20])h(C,10,2,15,A),h(C+2,10,1,14,"#642533");for(let C of[9,21])h(8,C,16,4,D),h(8,C,16,2,S),h(10,C,7,1,E);o==="keg"?(h(15,7,7,2,M),H(22,7,M),p(M,16,12,18,15,21,16,17,18,16,21,14,18,11,16,14,15),h(15,15,2,3,b)):(p(M,4,6,6,5,24,17,22,19),p(b,26,5,27,7,10,19,8,17));break;case"wrench":case"hammer":p(D,5,23,18,10,23,14,10,27,5,27),p(M,5,22,19,9,22,13,9,26,5,26),p(b,5,22,19,9,20,10,5,25),h(7,22,2,2,R),o==="wrench"?(d(20,11,6,S),d(19,10,5,E),p(u,22,4,18,10,21,13,27,8,27,4),h(16,12,2,2,x)):p(E,11,8,16,5,26,15,21,20);break;case"motor":case"cell":if(h(9,8,14,17,D),h(12,6,8,2,E),h(10,8,12,17,S),h(12,10,8,13,u),o==="motor"){for(let C of[6,22])for(let Q of[11,15,19])h(C,Q,4,3,S),h(C,Q,4,1,E);for(let C=0;C<3;C++)h(13,11+C*4,6,3,[A,"#ff8830",M][C]),h(13,11+C*4,3,1,b);p(M,15,10,18,4,19,10)}else for(let C of[12,16,20])h(13,C,6,2,P);break;case"one":case"two":case"three":case"four":case"belt":{let C=["","one","two","three","four","belt"].indexOf(o);C===5&&(h(4,13,24,7,R),h(4,14,24,1,M));for(let Q=0;Q<C;Q++)se(16-Math.floor((C-1)*2.5)+5*Q,15+(C===5?2-Math.abs(Q-2)*2:0),Q%2);break}case"bullet":case"bounce":o==="bounce"&&p(P,5,23,13,7,24,20,12,14),p(R,5,20,18,7,25,6,24,14,11,26),p(M,5,19,17,7,24,6,22,12,10,24),p(b,8,17,18,7,22,7,10,19),p(A,11,13,17,19,15,21,9,15);break;case"left":case"right":case"speed":o==="left"&&(f.translate(32,0),f.scale(-1,1));for(let C of[6,15])p(x,C,7,C+5,7,C+11,15,C+4,23,C-1,23,C+5,15),p(P,C,7,C+4,7,C+10,15,C+5,15),h(C,7,5,1,E);o==="speed"&&(h(4,13,8,1,b),h(5,16,12,2,M),h(5,20,5,1,b)),f.resetTransform();break;case"clock":d(15,16,10,R),d(15,16,9,M),d(15,16,7,D),h(14,9,2,8,E),h(15,15,6,2,E),h(14,15,3,3,A),h(11,5,8,2,b);break;case"bolt":case"wire":if(o==="wire")for(let C of[10,14,18,22])d(C,16,6,R),d(C,16,4,u);p(x,15,6,24,6,17,14,24,14,9,28,13,18,6,18),p(P,15,5,22,5,15,13,22,13,10,26,14,16,8,16),p(E,16,6,19,6,11,15),H(8,9,M);break;case"gem":case"ice":if(o==="gem")p(v,5,13,10,7,22,7,27,13,16,26),p("#8c50e2",6,13,26,13,16,25),p(E,10,13,16,7,21,13),p(F,10,13,21,13,16,25),H(23,8,b);else{for(let C=0;C<4;C++)f.translate(16,16),f.rotate(Math.PI/2),f.translate(-16,-16),h(15,5,2,12,E),h(11,8,10,2,x),p(P,6,6,11,8,16,16,9,12);d(16,16,3,x),d(16,16,1,b),f.resetTransform()}break;case"steel":for(let C of[8,14,20])p(S,7,C,21,C,25,C+5,5,C+5),h(8,C,12,2,E),h(6,C+3,5,1,b);break;case"flame":case"oil":case"poison":p(o==="flame"?A:o==="oil"?S:"#8adb38",6,20,8,11,11,15,17,4,19,11,24,15,24,22,19,26,10,25),p(o==="flame"?M:o==="oil"?u:"#318b56",10,21,16,11,21,21,18,26,13,26),p(b,13,23,16,17,18,24,15,26),H(23,9,M);break;case"star":case"blast":for(let C=0;C<4;C++)f.translate(16,16),f.rotate(Math.PI/2),f.translate(-16,-16),p(o==="star"?F:A,16,4,18,12,25,7,20,16,11,16),p(M,16,7,19,16,12,16);f.resetTransform(),d(16,16,4,b);break;case"skull":d(15,14,9,S),d(15,13,8,b),h(10,19,10,5,E);for(let C of[9,17])h(C,12,4,5,u),h(C,14,3,2,A);for(let C of[12,16])h(C,21,2,3,D);break;case"crown":p(M,5,8,11,14,16,6,21,14,27,8,23,23,9,23),h(8,20,16,3,R),d(16,16,3,A),H(16,6,b);break;case"coin":d(15,15,10,R),d(15,14,9,M),d(15,14,6,R),h(13,10,4,9,M),H(10,8,b);break;case"chest":h(6,9,20,14,R),h(6,9,20,3,M),h(6,15,20,2,u),h(13,14,6,5,M),h(15,15,2,3,u),H(9,9,b);break;case"heal":h(6,12,20,7,A),h(12,6,7,19,A),h(7,12,17,5,E),h(13,6,5,18,E);break;case"chain":for(let C=0;C<3;C++)d(9+6*C,21-6*C,5,S),d(9+6*C,21-6*C,3,u),h(7+6*C,16-6*C,4,1,b);break;case"sunrise":d(16,17,9,A),d(16,17,7,M),h(5,18,22,8,u),h(5,19,22,1,b),h(9,22,14,1,A),H(9,9,b);break;case"shell":case"wall":p(S,6,9,16,5,26,9,24,19,16,26,8,19),p(x,8,10,16,7,24,10,22,18,16,24,10,18),p(E,8,10,16,7,16,23,10,18);break;default:throw Error(i)}if(l&&l!=="none")switch(d(23,22,6,u),d(23,22,5,D),l){case"crit":d(23,22,4,F),d(23,22,3,u),h(22,21,3,3,E);break;case"guard":p(P,19,19,27,19,26,24,23,27,20,24),h(20,19,6,1,E);break;case"dmg":case"pierce":p(M,19,24,25,18,28,18,28,21,22,27),h(24,20,2,2,b);break;case"wings":case"slow":case"wing":for(let C of[19,23])p(l==="slow"?F:P,C,19,C+2,19,C+5,22,C+2,26,C,26,C+3,22);break;case"plus":h(22,18,3,9,P),h(19,21,9,3,P);break;case"bolt":p(M,23,18,27,18,24,21,27,21,20,28,22,23,19,23);break;case"fire":case"rage":p(A,19,24,24,17,27,24,24,27),h(22,22,2,4,M);break;case"wood":case"slash":p(l==="wood"?M:A,19,24,25,18,27,20,21,26),p(R,19,20,21,18,27,24,25,26);break;case"clock":d(23,22,4,E),h(22,19,2,4,D),h(22,22,4,1,D);break;case"oil":p(v,19,24,23,17,27,24,23,27);break;case"skull":d(23,22,4,E),h(20,21,2,2,u),h(24,21,2,2,u);break;case"sun":case"snow":d(23,22,4,l==="snow"?x:A),H(23,22,b);break;case"flag":h(20,18,2,9,E),h(22,18,5,5,A);break;default:H(23,22,M),H(21,20,b)}for(let C=0;C<=e;C++){let Q=15-2*e+4*C;h(Q-1,27,4,4,u),h(Q,28,2,2,m)}let W=c.toDataURL();return zr.set(t,W),W}const cu=[["#2b202e","#733d3c","#d57c43","#ffca73"],["#1a243a","#465e7d","#86abc4","#e2f6ed"],["#342030","#a45527","#ec9e34","#fff2a3"],["#182346","#225586","#30c9db","#ccfff5"]];function hu(i,e,t,n){const s=[1,2,3,9,16,4,14,11,13,6,64,8,18,22,20,12].indexOf(e),r=n*40,a=54,{c:o,box:l,oval:c,poly:f,line:h,grad:d}=Or(i,r,a);let[p,_,g,m]=cu[t],u=r>>1,b=Math.round(a*.414);d(0,a,[p,_,p]);for(let G=0;G<11;G++)h(u,b,G*r/10,-4,g+"3d",2),h(u,b,G*r/10,a,_+"aa",2);for(let G=0;G<41;G++)l(G*83%r,(G*29+11)%a,1,1,m+"68");c(u,b+12,Math.round(r*.33),3,"#0d101c75");let M=["#7af0cf","#ffbb54","#ff855e","#f29054","#74e2ff","#ff7072","#86d8f6","#ffac49","#8afaab","#ffe978","#91f7f2","#ef8e66","#c9aaff","#ffca45"][s]||"#ffb154",R="#313d56",S="#748ba3",E="#d9efe5",P="#9f512f",x="#ffb84d";function v(G,ee,C,Q,_e,j,J=ae){l(G-1,ee-1,C+2,Q+2,ae),l(G,ee,C,Q,_e),l(G,ee,C,1,j),l(G,ee+Q-1,C,1,J),l(G,ee,1,Q-1,j)}function D(G,ee,C){c(G,ee,C+1,C+1,ae),c(G,ee,C,C,S),c(G-1,ee-1,C-1,C-1,E),c(G,ee,C-1,C-1,R),l(G-1,ee-1,3,3,M)}function F(G,ee,C,Q){v(G,ee,C,Q,R,S),l(G+1,ee,C-2,1,E),v(G+C-4,ee-1,5,Q+2,S,E),l(G+C-1,ee,2,Q,ae)}function O(){v(-10,8,19,5,R,S),v(-7,5,13,4,S,E,R),l(-5,10,10,1,M)}function q(){if(s<0){const G="#64e6ff",ee="#83ec75",C="#ff5e3e",Q="#ed87fc",_e="#57efcb",j=(I,be)=>{f([[I-6,be],[I-6,be-7],[I-3,be-4],[I,be-13],[I+5,be-4],[I+6,be],[I+1,be+3]],C),f([[I-3,be+1],[I,be-7],[I+3,be+1]],x)},J=(I,be,Ue)=>{l(I-3,be,7,1,Ue),l(I,be-3,1,7,Ue),l(I,be,1,1,E)},pe=()=>{c(0,0,11,11,ae),c(0,0,9,9,C),c(0,0,7,7,R);for(let I of[-1,1])l(6*I-3,-1,7,2,E),l(-1,6*I-3,2,7,E);c(0,0,1,1,C)},le=I=>{c(0,3,10,9,ae),v(-4,-10,8,10,S,E),v(-5,-12,10,4,P,x),c(0,3,8,7,S),c(0,4,7,6,I),l(-7,1,15,1,E),l(-5,3,2,4,E),J(8,-7,I)},Te=()=>{c(0,0,11,11,ae),c(0,0,10,10,P),c(-1,-1,9,9,x),c(0,0,6,6,ae),h(-7,-6,-4,-8,E,2)},Xe=I=>{h(-9,8,6,-7,ae,6),h(-8,9,7,-6,P,3),h(-8,8,6,-6,x),f([[-7,-9],[-1,-15],[14,0],[7,7]],ae),f([[-5,-9],[-1,-13],[12,0],[7,4]],I),h(-4,-10,9,2,E,2),l(-7,10,3,1,x)};switch(e){case-1:f([[-12,2],[-1,-9],[7,-9],[13,-3],[13,2],[2,11],[-7,11],[-12,6]],ae),f([[-10,2],[0,-7],[6,-7],[11,-3],[1,6],[-7,6]],S),h(-6,4,4,-5,E,2),l(-7,7,8,2,R),J(-8,-8,x);break;case-2:le(_e);break;case-3:case 42:pe();break;case-4:j(0,3),v(-9,6,18,4,P,x);break;case-5:le(ee),l(-2,4,5,1,ae),l(-2,2,1,5,ae);break;case-6:h(-7,-12,1,3,ae,4),h(-6,-12,2,3,x,2),o.translate(2,4),o.scale(.7,.7),Te();break;case-7:c(0,0,10,10,R),c(0,0,8,8,G),f([[1,-7],[-5,1],[0,0],[-2,7],[5,-2],[2,-2]],E),J(7,-8,E);break;case-8:Te();break;case-9:case 32:case-13:h(-10,9,9,-10,ae,4),h(-9,9,9,-9,E,2),h(-8,9,3,-2,e===32?ee:e===-9?S:x,3),h(-12,5,-5,12,ae,3),h(-11,5,-5,11,P,2),J(10,-10,x),e===32&&v(-6,0,6,5,"#328453",ee);break;case-10:le(C);break;case-11:le(G);break;case-14:le(x);break;case-15:le("#3d9ddb");break;case-16:for(let I of[-6,0,6])h(-10,I-4,0,I+4,ae,4),h(0,I+4,10,I-5,ae,4),h(-10,I-4,0,I+4,x,2),h(0,I+4,10,I-5,G,2);break;case 10:case 28:case 36:case 40:case 54:case 65:{const I=e===10?C:e===28?"#ff7d33":e===36?G:e===40?_e:x;if(O(),F(-4,-6,e===40?21:15,5),v(-12,-5,13,9,R,S),v(-10,-3,8,4,P,I),D(-4,5,3),e===40&&(v(-5,-11,15,5,R,_e),l(8,-10,2,3,G)),e===36&&J(11,-5,I),e===28&&j(14,-2),e===65)for(let be=0;be<7;be+=2)l(be,2,1,6,E);e===54&&v(-9,1,7,8,P,x);break}case 7:f([[-13,6],[-1,-11],[4,-11],[13,7],[9,11],[0,-1],[-10,10]],ae),f([[-11,6],[0,-9],[3,-9],[11,6],[9,8],[1,-4],[-9,7]],x),h(-3,-6,5,-6,C,2);break;case 15:le("#aa70d2");break;case 17:for(let I=-2;I<3;I++)v(I*5-2,-6,4,15,P,x),l(I*5-1,-9,2,4,E);v(-13,-1,26,6,R,S);break;case 24:h(-10,8,0,-2,ae,6),h(-9,9,1,-1,P,4),c(4,-5,9,9,ae),c(4,-5,7,7,G),h(0,-6,4,-10,E,2);break;case 25:F(-10,-7,20,5),F(-10,1,20,5),v(-6,-8,4,16,R,x);break;case 27:case 37:Xe(e===27?S:G);break;case 29:f([[-11,-9],[9,-3],[12,0],[9,3],[-11,10]],P);for(let I of[-1,1])h(-11,I*9,9,I*2,x,2);for(let I=-7;I<5;I+=3)l(I,-4,2,9,ae);break;case 30:v(-2,-3,5,15,P,x),j(0,-1);break;case 31:case 66:if(v(-10,-7,20,18,R,S),v(-5,-12,10,5,R,S),v(-8,-1,16,11,ae,P),j(0,6),e===66)for(let I=-6;I<7;I+=4)l(I,-1,2,11,S);break;case 33:case 35:v(-9,-10,19,21,e===33?"#2e8548":P,e===33?ee:C);for(let I of[-10,6])v(-10,I,21,4,R,S);for(let I of[-1,1])h(-4,I*4,4,I*-4,E,2);e===35&&J(6,-13,x);break;case 34:f([[-9,-9],[8,-9],[10,-2],[3,8],[-5,12],[-2,4],[-4,-3]],ae),f([[-6,-7],[7,-7],[8,-2],[0,8],[0,2]],E),l(-5,-7,12,4,ee);break;case 38:v(-9,-12,18,24,S,E),v(-9,-12,18,9,G,E),l(-6,0,2,6,ae),J(4,-7,E);break;case 39:O(),l(-2,-10,4,18,S),l(-1,-12,1,12,E);for(let I of[-5,0,5])v(-5,I,11,3,P,x);J(0,-11,G);break;case 43:case 55:O(),o.rotate(-.92),F(-9,-6,23,11),v(-9,-7,6,13,P,e===43?C:x),e===43&&J(15,-2,Q);break;case 46:v(-13,-10,26,20,R,S);for(let I of[-6,6])D(I,-3,5);v(-9,4,19,4,ae,x);break;case 52:h(-10,10,11,-11,E,2),h(-10,-7,6,-7,P,3),h(6,-7,6,10,x,3),h(-10,-7,-7,7,E),h(-7,7,7,10,E);break;case 53:c(0,0,12,12,ae),c(0,0,10,10,Q),c(-2,-2,7,7,"#a759c7"),c(-5,-6,3,2,E);break;case 63:v(-6,-10,12,6,R,S),v(-12,-5,24,16,"#d04a30",x),v(-12,0,24,3,R,S),v(-2,-2,5,6,P,x);break;case 67:c(0,1,11,9,ae),c(0,1,10,8,"#e8808c"),v(-12,1,6,5,"#c95b6f","#ffbcb3"),l(-6,-2,2,2,ae),l(0,-7,5,2,ae),c(2,-11,3,3,x);for(let I of[-6,4])l(I,7,4,4,"#ffbcb3");break;case 68:{for(const[I,be,Ue]of[[10,-14,1],[5,-14,2],[-1,-13,3],[-9,-14,2]])c(I,be,Ue+1,Ue,S),c(I,be-1,Ue,1,E);v(-27,-9,14,14,"#ae3632",x),v(-29,-11,18,3,R,S);for(const I of[-25,-19])v(I,-6,4,6,x,E,P);v(-12,-9,4,6,P,x),v(-5,-8,6,4,x,E),v(10,-11,6,7,R,S),v(8,-12,10,3,P,x),v(-13,-6,34,12,R,S),l(-12,-4,30,2,"#4c6b84");for(const I of[-11,-2,7,16])v(I,-6,3,12,P,x);v(20,-5,4,11,R,S),v(23,-4,4,5,x,E),J(27,-3,"#fff3a4"),v(-29,4,55,4,"#a6312d",C);for(const I of[-22,-11,0,11,20])D(I,8,I===20?3:5);l(-12,8,25,2,P),l(-12,8,25,1,x);for(const I of[-11,0,11])l(I-1,7,2,2,E);for(const I of[24,28])h(I,6,I+4,11,C,2);l(-32,13,68,1,S);break}case 69:{v(-19,9,36,4,R,S),v(-13,5,23,5,S,E);for(const I of[-1,1]){const be=I*6-2;F(-4,be-2,33,5),l(5,be,19,2,I<0?G:Q);for(let Ue=-28;Ue<=-17;Ue+=5)v(Ue,be-3,4,8,R,x)}v(-22,-8,24,13,R,E);for(const[I,be]of[G,x,C,Q].entries())l(-20+I*3,-6,2,9,be);h(2,-2,35,-2,G,2),l(3,-2,32,1,E),c(-4,-1,11,11,ae),c(-4,-1,10,10,S),c(-4,-1,9,9,R);for(const I of[-12,7])l(-6,I,5,4,x);for(const I of[-15,4])l(I,-3,4,5,x);f([[-11,-1],[-4,-9],[4,-1],[-4,7]],G),f([[-8,-1],[-4,-6],[1,-1],[-4,4]],"#ffffff"),J(34,-2,E);break}case 70:f([[-5,1],[-15,5],[-9,6],[-13,12],[-1,5]],ae),h(-11,9,-4,3,x,2),h(-13,5,-4,2,_e),f([[-3,3],[-15,-12],[-6,-11],[0,-5],[0,2]],ae);for(let I=0;I<3;I++)h(-12+I*3,-10,-3+I,-2,I===1?E:_e,2);c(4,-4,5,5,ae),c(4,-4,4,4,x),l(5,-6,2,2,ae),h(8,-4,15,-2,ae,2),h(8,-4,15,-2,E),c(-1,2,6,6,ae),c(-1,2,5,5,P),c(-1,2,4,4,x),c(-1,2,3,3,R),h(-1,2,-1,0,E),h(-1,2,1,3,E),l(3,-1,3,2,C);break;case 71:O(),v(-17,-7,32,12,R,S);for(const I of[-1,1])v(I*16-2,-6,5,11,P,x),l(I*16,-3,2,5,C);for(let I=-1;I<=1;I++){const be=I===0?9:6;for(let Ue=-be;Ue<=be;Ue+=6){const ke=I*6-2;c(Ue,ke,3,4,ae),c(Ue,ke,2,3,x),c(Ue,ke,1,2,ae),l(Ue,ke-1,1,2,C),l(Ue,ke-1,1,1,E)}}break;case 72:O(),F(-2,-10,21,11);for(let I=2;I<14;I+=4)v(I,-9,3,9,P,C);l(1,-5,14,2,x),l(18,-8,3,7,C),l(19,-7,2,5,"#fff19a"),c(-6,-1,12,12,ae),c(-6,-1,11,11,S),c(-6,-1,10,10,R),c(-6,-1,8,8,P),j(-6,3),l(-7,1,3,4,"#fff4b4");for(const I of[-16,3])l(I,-2,2,3,x);break;case 74:O();for(const I of[-1,1])v(I*16-3,-8,7,18,R,S),v(I*16-2,-5,5,11,"#34875a","#bbfc58"),h(I*15,-7,I*8,-12,ae,4),h(I*15,-7,I*8,-12,_e,1);c(0,-2,13,13,ae),c(0,-2,11,11,S),c(0,-2,10,10,"#184448"),c(0,-2,8,8,"#67d240"),c(-2,-4,5,5,"#d6ff69"),l(-4,-7,3,2,E);for(const I of[-6,0,6])l(I-1,6,3,4,x);break;case 77:v(-22,4,44,8,R,S);for(const I of[-17,-6,5,16])v(I-4,-9,9,15,R,S),c(I,-7,5,5,ae),c(I,-7,3,3,G),l(I-1,-9,2,2,E);break;case 78:f([[-12,-14],[-4,-8],[4,-8],[12,-14],[10,4],[0,13],[-10,4]],ae),f([[-10,-10],[0,-5],[10,-10],[7,4],[0,10],[-7,4]],"#db4936");for(const I of[-1,1])h(I*2,0,I*7,-3,x,3),l(I*4-1,4,2,5,E);break;case 79:case 84:h(-9,10,10,-10,ae,8),h(-9,10,10,-10,S,5),h(-7,6,10,-11,E,2),h(-10,-1,2,10,x,3),e===84&&v(-13,-12,9,20,R,S);break;case 80:case 85:c(0,0,12,12,ae),c(0,0,10,10,S),c(0,0,8,8,R),h(0,-12,0,12,x,2),h(-12,0,12,0,x,2),J(0,0,e===80?E:G),e===85&&h(0,0,7,-5,G,3);break;case 81:case 83:c(0,0,15,13,ae),c(0,0,13,11,S),c(0,0,11,9,e===81?"#ce4323":"#22447b");for(const I of[-1,1])h(-8,I*6,8,-I*6,x,2);J(0,0,e===81?x:G);break;case 86:h(-11,-10,8,0,ae,6),h(-11,10,8,0,ae,6),h(-11,-10,8,0,G,3),h(-11,10,8,0,G,3),h(-10,-10,-10,10,E,1),h(-13,0,14,0,x,3),J(12,0,E);break;case 87:f([[0,-14],[12,9],[-12,9]],ae),f([[0,-10],[9,7],[-9,7]],G),f([[0,-8],[0,6],[-7,6]],E);break;case 88:v(-4,-12,8,8,R,S),c(0,2,10,10,ae),c(0,2,8,8,"#429075"),l(-6,2,12,5,"#85f667"),l(-5,-3,3,3,E),l(-5,-13,10,3,x);break;case 89:v(-16,-6,17,12,R,S),f([[1,-8],[18,0],[1,8]],x);for(const I of[0,4,8])h(I,5,I+3,-5,ae,2);break;case 90:f([[-12,-5],[-3,-11],[6,-9],[12,0],[3,3],[-6,12]],S),f([[4,-3],[12,0],[5,5]],x),l(0,-6,5,4,ae),l(2,-6,2,2,E);break;case 76:l(-23,8,46,6,ae),l(-20,8,40,3,"#3987bf");for(const I of[-18,-5,8])l(I,-11,11,20,ae),l(I+2,-9,7,15,"#2068c6"),l(I+2,-8,7,5,G),l(I+3,-8,5,2,E);l(-4,-5,30,10,ae),l(-3,-3,31,6,G),l(-2,-2,32,2,E),c(20,0,6,9,ae),c(20,0,4,7,G),c(21,0,2,5,E),J(28,-6,E);break;case 75:for(const[I,be]of[[-11,6],[-7,3],[-3,6],[2,5],[6,1],[6,-5]])c(I,be,5,5,ae),c(I,be,4,4,"#5286e8"),c(I,be-1,3,3,G),l(I-2,be-3,2,2,E);h(3,-8,0,-13,G,2),h(8,-8,11,-12,G,2),l(6,-7,5,4,ae),l(8,-6,2,2,"#cbff74"),J(-7,-6,E);break;case 73:v(-3,-12,5,23,R,S),v(-10,7,20,6,P,x);for(let I=-6;I<=6;I+=4)l(I,9,2,2,ae);v(-13,-9,13,5,"#c83032",C),l(-10,-9,3,4,E),v(0,-1,13,5,"#20886f",_e),l(7,-1,3,4,E);for(const I of[-7,1])D(-1,I,4),c(-1,I,2,2,I<0?C:_e),l(-2,I-1,2,1,E);break}return}if([0,1,2,3,5,9,11].includes(s))if(O(),s===1)F(-7,-5,18,3),h(-7,2,6,-12,ae,3),h(-6,3,6,-10,x,1),h(-5,3,-10,-5,E),h(-9,-5,7,-10,E),v(-8,-4,11,7,P,x),D(-3,3,3);else if(s===5){for(let G=0;G<3;G++){let ee=-10+G*7;v(ee,-10,5,14,S,E),f([[ee,-10],[ee+2,-14],[ee+5,-10]],M),l(ee+1,-7,3,3,"#ba4333"),l(ee+1,2,3,3,x)}v(-10,0,21,6,R,S),l(-8,2,17,2,M)}else if(s===11){v(-10,-8,19,14,P,x);for(let G=0;G<3;G++)for(let ee=0;ee<2;ee++)c(-7+G*6,-5+ee*6,2,2,ae),l(-8+G*6,-6+ee*6,2,2,M)}else{let G=s===0?2:s===3?3:1,ee=s===9?23:19;for(let C=0;C<G;C++)F(-2,-6+C*4,ee,s===2?8:s===9?6:3);v(-14,-6,14,11,R,S),v(-12,-8,9,4,S,E),v(-11,-4,7,7,s===0?"#22736b":P,M);for(let C=0;C<3;C++)l(-10+C*2,-2,1,4,ae);if(v(0,-7,4,G===3?14:10,R,S),D(-4,4,4),l(-12,-8,5,1,M),s===9&&(l(6,-4,13,2,M),v(-16,-10,6,15,S,E),l(-15,-9,2,10,M)),s===3){v(10,-7,3,14,P,x);for(let C=0;C<4;C++)l(-14+C*3,5,2,4,x),l(-14+C*3,8,2,1,P)}}else if(s===4)f([[-11,11],[-6,-12],[-4,-14],[4,-14],[10,11]],ae),f([[-9,10],[-5,-11],[4,-11],[8,10]],P),f([[-6,8],[-3,-10],[2,-10],[6,8]],p),h(-5,-10,-9,10,x),h(2,-10,7,10,x),h(0,6,6,-12,E,2),v(2,-6,5,4,"#268fa0",M),v(-10,8,20,4,P,x),l(-3,9,6,1,M);else if(s===12){for(let G of[-1,1])h(G*4,4,G*8,11,ae,3),c(G*7,-10,5,4,ae),c(G*7,-10,4,3,x);c(0,0,11,11,ae),c(0,0,10,10,P),c(0,0,8,8,"#fff0c2"),h(0,0,0,-6,R,2),h(0,0,5,2,R,2),c(0,0,1,1,P)}else if(s===14)v(-4,-14,8,3,S,E),v(-8,-10,16,22,"#25826b",E),v(-8,-10,16,5,P,x),f([[0,-4],[-5,4],[0,3],[-2,10],[5,0],[1,1],[3,-4]],"#ffff9f");else if(s===15)v(-8,-1,16,14,"#c64632",x),v(-8,-5,13,5,S,E),D(5,-4,3),f([[-6,-5],[-8,-10],[-3,-15],[-1,-10],[-2,-5]],"#ff7424"),l(-5,-9,2,4,"#fff88c"),l(-5,2,3,7,x);else if(s===6){O(),v(-6,-9,12,15,R,S);for(let G=-7;G<=4;G+=4)v(-8,G,16,3,_,m),l(-6,G+1,12,1,M);c(0,-11,5,5,ae),c(0,-11,4,4,M),l(-2,-13,3,2,"#ffffff"),h(-7,-14,-10,-8,M),h(-10,-8,-7,-9,M),h(7,-14,11,-10,M)}else if(s===7||s===8)O(),F(-4,-7,18,6),v(-11,-8,14,14,s===7?"#ad602f":"#2f8888",M),v(-12,-10,16,4,R,S),v(-12,2,16,4,R,S),c(-4,-2,4,4,ae),f([[-7,-1],[-4,-5],[-1,-1],[-3,1],[-6,1]],M),D(6,2,3);else if(s===10){O(),c(0,-3,11,11,ae),c(0,-3,10,10,S),c(0,-3,8,8,E),c(0,-3,7,7,S),D(0,-3,4);for(let G=0;G<3;G++)h(6,-9,11+G,-13+4*G,x)}else{O(),c(0,-2,12,12,ae),c(0,-2,11,11,g),c(0,-2,9,9,p);for(let G=0;G<8;G++){let ee=G*Math.PI/4;h(0,-2,8*Math.cos(ee),8*Math.sin(ee)-2,S,2)}D(0,-2,4),l(-1,-3,3,3,M)}}let N=document.createElement("canvas");N.width=r,N.height=a;let H=o.getImageData(0,0,r,a);o.clearRect(0,0,r,a),o.save(),o.translate(u,b+1),q(),o.restore();let se=o.getImageData(0,0,r,a);N.getContext("2d").putImageData(se,0,0),o.putImageData(H,0,0),o.imageSmoothingEnabled=!1;let W=Math.min((r-3)/([0,2,3,9].includes(s)?40:31),(a-12)/30,1.58);o.translate(u,b),[0,2,3,9].includes(s)&&o.rotate(-.18),o.scale(W,W),o.drawImage(N,-u,-b)}const yo={fire:'<path fill="#fa7139" d="M12 1h3v4h3v5h3v10h-3v2H6v-2H3v-8h3V8h2v3h2V6h2z"/><path fill="#ffda72" d="M12 10h2v4h2v6h-2v2h-4v-2H8v-4h2v-3h2z"/>',shot:'<path fill="#ffca6e" d="M3 15 15 3h6v6L9 21z"/><path fill="#fff3ca" d="M8 13 16 5h3l-9 10z"/><path fill="#dc8751" d="m1 18 5 5 2-2-5-5z"/>',logo:'<path fill="#ffab48" d="M0 5h7l3 4V2h4v7l3-4h7l-6 8h-4v7l-2 3-2-3v-7H6z"/><path fill="#ffdf8e" d="M3 14h5v5H6zm13 0h5l-3 5h-2z"/>',coin:'<path fill="#d57d24" d="M7 1h10v2h4v4h2v10h-2v4h-4v2H7v-2H3v-4H1V7h2V3h4z"/><path fill="#ffd455" d="M7 2h10v2h3v3h2v8h-2v3h-3v2H7v-2H4v-3H2V7h2V4h3z"/><path fill="#b96323" d="M8 5h8v2h2v8h-2v2H8v-2H6V7h2z"/><path fill="#ffe376" d="M10 7h4v8h-4z"/><path fill="#fff6b0" d="M6 3h7v2H6z"/>',wall:'<path fill="currentColor" d="M1 3h5v4h4V3h4v4h4V3h5v7h-2v9h2v3H1v-3h2v-9H1z"/><path fill="#244151" d="M3 10h18v2H3zM9 22v-6h2v-2h2v2h2v6zM5 14h2v3H5zm12 0h2v3h-2z"/>',bag:"M2 7h20v14H2z M8 7V3h8v4 M2 12h8v3h4v-3h8",undo:"M4 10h11a6 6 0 1 1 0 12h-5 M4 10l6-6 M4 10l6 6",next:"M4 12h15m-7-7 7 7-7 7",sell:"M3 4h9l10 10-8 8L3 11z M8 8h1v1H8z",refresh:"M21 11a9 9 0 0 0-16-5L3 9m0-6v6h6m-6 4a9 9 0 0 0 16 5l2-3m0 6v-6h-6",gun:"M4 20h16v-4H4z M8 16V9h8v7 M6 9V4h12v5z M10 4V1m4 3V1",bolt:"M13 2 4 14h7l-1 8 10-13h-8z",help:"M12 1a11 11 0 1 1 0 22 11 11 0 1 1 0-22 M8 9a4 4 0 1 1 7 3l-3 2v1m0 2v2",sword:"M2 2l5 1 12 13-3 3L3 7z M14 20l6-6m-2 4 4 4 M2 22l7-7m6-6 6-6-1 5-4 4 M3 14l7 7",time:"M12 2a10 10 0 1 1 0 20 10 10 0 1 1 0-20 M12 5v7l4 2",crown:"M2 5l5 6 5-8 5 8 5-6-3 13H5z M5 21h14",bug:"M9 3l1 3h4l1-3 M6 12a6 6 0 1 1 12 0v3a6 6 0 1 1-12 0zM6 11h12 M2 13h3m14 0h3M6 7 3 5m15 2 3-2M6 18 3 21m15-3 3 3M12 11v9",aim:"M12 3a9 9 0 1 1 0 18 9 9 0 1 1 0-18M12 1v6m0 10v6M1 12h6m10 0h6M11 11h2v2h-2z",heart:'<path fill="#ff7967" d="M2 6h3V4h5v2h4V4h5v2h3v7l-10 9L2 13z"/><path fill="#ffcec2" d="M5 8h4v2H7v2H5z"/>',boltUp:"M2 18l10-10 10 10M2 12l10-10 10 10",lock:"M6 10V7a6 6 0 1 1 12 0v3M4 10h16v11H4zM12 14v3",shop:"M4 10v11h16V10M3 4h18l2 6a4 4 0 0 1-7 0 5 5 0 0 1-8 0 4 4 0 0 1-7 0zM10 21v-6h4v6",check:"M3 13l6 6L21 5",close:"M4 4l16 16M20 4 4 20",plus:"M4 12h16M12 4v16",haste:"M2 6l7 6-7 6m10-12 7 6-7 6",exit:"M12 3H3v18h9m3-14 6 5-6 5m-7-5h12",drop:"M12 2q-7 9-7 13a7 7 0 1 0 14 0q0-4-7-13M8 15q0 3 4 3",snow:"M12 1v22M2 7l20 10M2 17 22 7M9 3l3 3 3-3M9 21l3-3 3 3",poison:"M6 17a9 9 0 1 1 12 0v4H6zM7 10h2v2H7zm8 0h2v2h-2zm-5 8v3m4-3v3",burst:"M2 4l7 3 4-6 1 7 8-2-5 6 6 5-8-1 1 6-6-5-7 5 3-8-5-3 5-1z",gear:"M8 4l1-2h6l1 2 4 3 2 1v8l-3 1-3 3-1 2H9l-1-3-4-2-2-1V8l3-1zM12 8a4 4 0 1 1 0 8 4 4 0 1 1 0-8",star:"M12 2l3 6 7 1-5 5 2 7-7-4-7 4 2-7-5-5 7-1z",rune:"M12 1l10 10-10 12L2 11zM12 6l4 5-4 6-4-6z",repeat:"M2 10l5-5 5 5M7 5v13h13m-5-5 5 5-5 5M14 5h6v5",left:"M20 12H4m8-8-8 8 8 8",expand:"M3 10V3h7M14 3h7v7M21 14v7h-7M10 21H3v-7"},So=new Map;function Ns(i,e=0,t=1){const n=i+"-"+e+"-"+t,s=So.get(n);if(s)return s;const r=document.createElement("canvas");i==="scene"?iu(r):i.startsWith("chest")?(r.dataset.open=String(e),su(r)):hu(r,(i[0]==="J"?-1:1)*Number(i.slice(1)),e,t);const a=r.toDataURL();return So.set(n,a),a}function ce(i){const e=yo[i]??yo.star;return'<svg viewBox="0 0 24 24" aria-hidden="true">'+(e[0]==="<"?e:'<path fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" d="'+e+'"/>')+"</svg>"}const mn=["#ffac77","#bcdaf8","#ffcc50","#6cfff3"],si=["青铜","白银","黄金","钻石"],fu={E01:["fire","#ff7750"],E02:["poison","#95ef78"],E03:["shot","#ffca58"],E06:["drop","#5fbffa"],E07:["drop","#dda1ff"],E09:["haste","#7bffd0"],E12:["repeat","#e19aff"]},qe=i=>String(i??"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;"),wn=i=>qe(i).replace(/[+−-]?\d+(?:\.\d+)?%?/g,"<em>$&</em>"),Ii=i=>!["B","J","E"].includes(i[0]),Lt=i=>{var e;return Math.max(1,(((e=un[i.code])==null?void 0:e.size)??1)-+!!i.compact)},Ot=i=>{var e;return((e=un[i.code])==null?void 0:e.name)??i.code},Ui=i=>{var e;return((e=un[i.code])==null?void 0:e.desc[i.rank])??""},bo=i=>i.reduce((e,t)=>e+Lt(t),0),ri=i=>'<img draggable="false" alt="" src="'+i+'">',rn=i=>Ii(i.code)?ri(lu(i.code,i.rank)):i.code[0]==="E"?Fi(i.code):ri(Ns(i.code,i.rank,Lt(i))),Fi=i=>{const[e,t]=fu[i]??["rune","#ffca68"];return'<span class="fp-rune" style="color:'+t+'">'+ce(e)+"</span>"},Zi=i=>' data-hint="'+qe(i)+'" aria-label="'+qe(i)+'" ',et=(i,e,t,n="",s="")=>'<button type="button" class="fp-btn '+n+'" data-act="'+i+'" '+Zi(t)+s+">"+e+"</button>",Rn=i=>'<span class="fp-price">'+ce("coin")+i+"</span>",kr=(i,e,t="")=>'<button type="button" class="'+e+'" style="--rim:'+mn[i.rank]+'" data-ref="'+qe(i.code)+'" data-q="'+i.rank+'" aria-label="'+qe(Ot(i))+'" '+t+">"+rn(i)+"</button>",gn=i=>'<strong style="color:'+mn[i.rank]+'">'+qe(Ot(i))+"<small>"+(i.code[0]==="E"?"附魔":Ii(i.code)?"技能":si[i.rank])+"</small></strong><div>"+wn(Ui(i))+"</div>",du=[1,2,3,4,6,7,8,9,10,14,32,36,37,39,40,43,52,53,54,55,65,69,70,71,72,76,77,79,84,86,89,90],Bs=[12,28,30,72,81],uu=[3,4,8,11,33,35,37,55],an=i=>i!=null&&i.code.startsWith("B")?Number(i.code.slice(1)):NaN,pu=i=>Number(i.toFixed(2)),on=i=>du.includes(an(i)),mu=i=>on(i)&&an(i)!==37,Eo=i=>{var e;return i?Number(((e=Ui(i).match(/^([\d.]+)s/))==null?void 0:e[1])??0):0},ln=i=>an(i)===69||Eo(i)>0,Cn=i=>on(i)&&ln(i),To=i=>new Set(i.filter(ln).map(e=>e.code)).size;function gu(i,e){if(!e.code.startsWith("B")||e.loot.length>=3)return!1;const t=an(e),n=e.enchant;switch(i){case"E01":case"E02":case"E03":case"E06":case"E07":case"E09":case"E12":return!0;case"J03":return!0;case"J01":case"J09":return on(e);case"J02":return t!==69&&ln(e);case"J04":return Bs.includes(t)||n==="E01";case"J05":return[32,33,74,88].includes(t)||n==="E02";case"J06":return[16,18,22].includes(t)||n==="E09";case"J07":return[17,68].includes(t);case"J08":return uu.includes(t);case"J10":return Cn(e);case"J11":return t===38||t===75;case"J13":return t===6||t===52;case"J14":return t===11||t===15||n==="E07";case"J15":return t===13||t===36||t===76||n==="E06";case"J16":return t===14;default:return!1}}function Gr(i,e){var r;const t=e.find(a=>a.slot+Lt(a)===i.slot),n=e.find(a=>i.slot+Lt(i)===a.slot),s=((r=i.links)==null?void 0:r.includes("首尾"))&&e.length>1;return[t??(s&&e[0]===i?e.at(-1):void 0),n??(s&&e.at(-1)===i?e[0]:void 0)]}function Ao(i,e){const[t,n]=Gr(i,e),s=an(t),r=an(n);switch(an(i)){case 16:return[!!t&&ln(n),!!n&&ln(t)];case 17:{const a=(on(t)||[11,12,13,15,28,30,33,35].includes(s))&&ln(n);return[a,a]}case 18:return[ln(t),!1];case 20:return[!1,Cn(n)&&r!==76];case 78:return[Bs.includes(s),Bs.includes(r)];case 85:return[!!t,ln(n)];case 87:return[!1,!!n];case 46:return[!1,Cn(n)];case 24:return[on(t),!1];case 34:return[mu(t),!1];case 64:return[on(t),!1];case 25:return[!1,on(n)];case 42:return[on(t),on(n)];case 29:case 66:return[Bs.includes(s)||(t==null?void 0:t.enchant)==="E01",!1];case 37:{const a=ln(t)&&ln(n);return[a,a]}case 39:return[!1,Cn(n)&&To(e)>=3];case 73:{const a=l=>on(l)||ln(l)||[16,17,35,46,83,85].includes(an(l)),o=a(t)&&a(n);return[o,o]}case 74:return[!!t,!!n];case 75:return[[32,33,74,88].includes(s)||(t==null?void 0:t.enchant)==="E02",[32,33,74,88].includes(r)||(n==null?void 0:n.enchant)==="E02"];default:return[!1,!1]}}const _u={11:["drop","#e8a8f4"],12:["fire","#ff9950"],13:["drop","#6bccfe"],15:["drop","#e8a8f4"],16:["haste","#75f2df"],17:["bolt","#74e8ff"],18:["haste","#75f2df"],20:["bolt","#74e8ff"],22:["haste","#75f2df"],24:["shot","#ffe3a8"],25:["shot","#ffe3a8"],27:["sword","#ffba73"],28:["fire","#ff9950"],29:["fire","#ff9950"],30:["fire","#ff9950"],31:["fire","#ff9950"],33:["poison","#a5e872"],34:["poison","#a5e872"],35:["burst","#ff864e"],37:["snow","#bdeaff"],38:["snow","#bdeaff"],39:["bolt","#74e8ff"],42:["aim","#ff9baf"],46:["repeat","#83f4eb"],63:["bag","#ffe3a8"],64:["shot","#ffe3a8"],66:["fire","#ff9950"],67:["coin","#ffe3a8"],68:["bolt","#74e8ff"],73:["repeat","#83f4eb"],74:["poison","#a5e872"],75:["snow","#bdeaff"],78:["fire","#ff9950"],80:["aim","#ff9baf"],81:["fire","#ff9950"],83:["haste","#83f4eb"],85:["bolt","#74e8ff"],87:["aim","#ff9baf"],88:["poison","#a5e872"]},vu={J01:"shot",J02:"time",J03:"aim",J04:"fire",J05:"poison",J06:"haste",J07:"bolt",J08:"expand",J09:"sword",J10:"burst",J11:"snow",J13:"next",J14:"drop",J15:"drop",J16:"bolt"};function wo(i,e){var A,M,R;const t=an(i),n=i.rank,s=Ui(i),r="loot"in i?i:void 0,a=(S,E=P=>P+1)=>(r==null?void 0:r.loot.filter(P=>P.code===S).reduce((P,x)=>P+E(x.rank),0))??0,[o,l]=r&&e?Gr(r,e.deck):[],c=i.enchant,f=r==null?void 0:r.ultimate;if(f&&(f.damage||f.fire||f.poison)){const S=f.cooldown?ce("time")+pu(f.cooldown)+"s":ce("bolt");let E=f.damage?ce("shot")+f.damage+(f.shots>1?"×"+f.shots:""):"";return f.fire&&(E+=ce("fire")+f.fire),f.poison&&(E+=ce("poison")+f.poison),{top:S,bottom:E+(c?Fi(c):"")}}if(t===76)return{top:ce("time")+"8s",bottom:ce("shot")+(n===2?"45":"85")+(c?Fi(c):"")};if(t===69)return{top:ce("time")+"最快",bottom:ce("star")+(n===3?"复制 ×2":"复制")+(c?Fi(c):"")};const h=Math.round(Eo(i)*(r!=null&&r.machined?16:20)),d=(f==null?void 0:f.cooldown)??Math.max(Math.ceil(h*.7),h-a("J02"))/20,p=s.split(" · ")[0],_=d?ce("time")+d+"s":ce({常驻:"gear",开战:"sword",战后:"bag",暴击:"aim",冻结:"snow"}[p]??"bolt");if(i.code[0]==="J"){let S=((A=s.match(/[+−]?\d+(?:\.\d+)?s?/))==null?void 0:A[0])??"";return i.code==="J03"&&(S+="%"),{top:"",bottom:ce(vu[i.code])+S}}const[g,m]=_u[t]??["shot","#ffe3a8"];let u=((M=s.split(" · ").at(-1).match(/[+−]?\d+(?:\.\d+)?%?/))==null?void 0:M[0])??"";if(on(i)){let S=Number(((R=s.match(/(\d+)\s*伤/))==null?void 0:R[1])??0),E={1:[4,6,8,12][n],4:n+1,8:n-1,9:n,65:1+((r==null?void 0:r.loot.length)??0),71:4,77:n*3,84:2,86:n+2}[t]??1;if(E+=(r==null?void 0:r.extra_shots)??0,S+=((r==null?void 0:r.damage)??0)+((e==null?void 0:e.bonus)??0)+a("J01"),o&&an(o)===25&&(E+=o.rank),l&&an(l)===24&&(S+=[20,30,40,55][l.rank]),c==="E03"&&(S*=2),u=String(S)+(E>1?"×"+E:""),t===32&&(u+=ce("poison")+S),t===72){const P=(l==null?void 0:l.code)==="B29"?[1,2,3,5][l.rank]:0,x=(n===3?28:16)+((r==null?void 0:r.burn)??0)+a("J04",v=>v)+P;u+=ce("fire")+x*(c==="E01"?2:1)}}else[12,28,30].includes(t)?u=String((t===28?[2,3,10,18][n]:t===30?[4,6,9,12][n]:[4,6,9,14][n])+((r==null?void 0:r.burn)??0)+a("J04",S=>S)):t===33?u=String([2,3,12,24][n]+a("J05",S=>S)):t===63?u=si[n-1]:t===67?u="+"+(n+1):t===68?u="+"+(1+a("J07",S=>S)/20)+"s":t===73?u="×2":t===74?u="6":t===75?u="+"+2*n:t===17?u="+1s":t===22?u="1.25s":t===35?u=String([0,48,120,240][n]):t===81?u=String(n*5):t===83?u="1s":t===85?u=n/2+"s":t===87?u="+"+n+"%":t===88?u=String(n*4):[15,16,18].includes(t)&&(u+="s");const b='<span style="color:'+m+'">'+ce(g)+u+"</span>"+(c?Fi(c):"");return{top:_,bottom:b}}function Hr(i,e,t){var h;const{top:n,bottom:s}=wo(i,e==="deck"?t:void 0),r="price"in i?Rn(i.price):"",a=i.rank,o=Lt(i),l="slot"in i&&e!=="tray"?"grid-column:"+(i.slot+1)+" / span "+o+";":"",c="loot"in i?i.loot.map(d=>'<i style="background:'+mn[d.rank]+'"></i>').join(""):"",f=e==="deck"&&"slot"in i&&t?Ao(i,t.deck).map((d,p)=>d?'<i class="fp-link '+(p?"right":"left")+'"></i>':"").join(""):"";return'<button type="button" class="fp-card '+(i.code[0]==="J"?"fp-loot":"")+'" style="--rim:'+mn[a]+";"+l+'" data-zone="'+e+'" data-id="'+i.id+'" aria-label="'+qe(Ot(i))+'" data-size="'+o+'">'+rn(i)+("links"in i&&((h=i.links)!=null&&h.length)?'<span class="fp-role'+(i.links.includes("核心")?" hub":"")+'">'+qe(i.links[0])+(i.links.length>1?" +"+(i.links.length-1):"")+"</span>":"")+(n?'<span class="fp-cd">'+n+"</span>":"")+'<span class="fp-dots">'+c+'</span><span class="fp-stat">'+s+'</span><i class="fp-progress"></i>'+f+r+"</button>"}function Qi(i){var e;typeof FirepowerAudio<"u"&&((e=FirepowerAudio.firepower)==null||e.call(FirepowerAudio,i))}function es(i){return[i.damage&&i.damage+"伤"+(i.shots>1?" ×"+i.shots:""),i.fire&&"火 "+i.fire,i.poison&&"毒 "+i.poison,i.cooldown&&i.cooldown+"s",i.crit&&"暴击 "+i.crit+"%",i.ignore&&"穿甲 "+i.ignore+"%"].filter(Boolean).join(" · ")}const Ro=i=>ri(Jd(i.deck,i.seat_idx)),Co=i=>i.reduce((e,t)=>e+t,0),xu=i=>'<span class="fp-way">'+[1,2,3,4,5].map(e=>'<i class="'+(e<i.stop?"done":e===i.stop?"here":"")+'"></i>').join("")+ce("sword")+"</span>";function Po(i,e){return'<div class="fp-track"><i style="width:'+Math.min(100,Math.max(0,i/e*100))+'%"></i></div>'}function Do(i,e,t,n){const s=Array.from({length:10},(r,a)=>{const o=a>=t,l=a<4?1:a<6?2:a<8?4:6;return'<span class="fp-slot '+(o?"locked":"")+'" style="grid-column:'+(1+a)+'" data-spot="'+a+'" '+(o?Zi(a===9&&(n!=null&&n.skills.some(c=>c.code==="F02"))?"极限改装占用此格":"第 "+l+" 天开启"):"")+">"+(o?ce("lock"):"")+"</span>"}).join("");return'<div class="fp-rack" data-rack="'+i+'">'+s+e.map(r=>Hr(r,i,n)).join("")+"</div>"}function Lo(i,e,t=!1){const n=i.seat_idx;return'<button class="fp-hero '+(i.seat_idx===e?"own ":"")+(i.ready?"ready ":"")+(i.online?"":"offline")+'" data-seat="'+n+'" style="--team:'+Ji[n]+'" aria-label="'+qe(i.name)+'">'+(t?'<span class="fp-player">'+qe(i.name)+'</span><span class="fp-meter"><small>DPS</small><b data-live="rate-'+n+'">0</b>'+ce("burst")+'<b data-live="total-'+n+'">0</b></span>':Ro(i))+(i.ready?ce("check"):"")+"</button>"}function Vr(i){return i.map(e=>kr(e,"fp-skill")).join("")}function Io(i,e){const t=i.turrets.find(n=>n.seat===e.seat_idx);return t?ce("shot")+t.shots+ce("burst")+t.damage+ce("bug")+t.kills+ce("bolt")+t.reactions:""}function Uo(i,e){var t;return'<strong style="color:'+Ji[i.seat_idx]+'">'+qe(i.name)+"<small>"+(i.online?i.ready?"已就绪":e?"":"第 "+Math.min(5,i.stop)+" 站":"离线")+'</small></strong><div class="fp-inspect">'+i.deck.map(n=>'<div style="--rim:'+mn[n.rank]+";flex:"+Lt(n)+'">'+rn(n)+"</div>").join("")+'</div><div class="fp-mini">'+Vr(i.skills)+((t=i.choices)!=null&&t.length?" 候选 "+Vr(i.choices):"")+"</div>"+(e?'<div class="fp-totals">'+Io(e,i)+"</div>":"")}const Hn={搬运:"立即获得 3 金",押运:"立即获得 4 金",战利品:"获得一件同品质战利品",商会投资:"从明天起每天收入 +2 金",战争贷款:"立即 +7 金，以后每天收入 −1 金",旧城遗产:"获得一件同品质建筑",极寒仓库:"获得冰冻或潮湿建筑",燃料仓库:"获得火焰或浸油建筑",军械仓库:"获得一件直击武器",军工流水线:"青铜或白银建筑升一级",熟练铁匠:"青铜建筑升至白银",精密车床:"读条缩短 20%，每件限一次",微型化技术:"中大型建筑缩小一格，本局仅出现一次",废品回收站:"以双倍售价卖掉一件建筑",武器重铸:"同尺寸同品质二选一，清除原强化",零件拆解:"拆毁建筑，转移全部战利品",弹道研究所:"一件武器永久多射 1 发",危险化学品:"己方施毒和灼烧永久各 +2",军备演习:"今夜武器 +20 伤或全场浸油 2 秒",猎杀委托:"加一只精英撞锤虫，击杀得黄金建筑",军火订单:"完成直击或加速任务得 8 金",战地维修:"修复 8 点城墙或拿 4 金",临时工事:"今夜城墙获得 15 护盾"},Mu={全物品店:"B03",小型店:"B52",中型店:"B01",武器店:"B40",化工店:"B33",机械店:"B68",战利品店:"J01",极寒仓库:"B75",燃料仓库:"B11",军械仓库:"B04",危险化学品:"B74",弹道研究所:"B71",微型化技术:"B80",熟练铁匠:"B27",军工流水线:"B65",精密车床:"B46",武器重铸:"B64",军备演习:"B55",零件拆解:"B63"},Fo=i=>si[i.rank]+" · "+Ot(i)+" "+Ui(i);function Wr(i,e=0){return i==="补给"?"补给 +"+(2+2*e)+" 金":i==="附魔"?"附魔":i==="武器"?"武器店":i}function yu(i,e){if(["搬运","押运","补给","商会投资","战争贷款","废品回收站"].includes(i))return ce("coin");if(i==="猎杀委托")return ri(_o(4));const t=Mu[i];return!t&&!e.length?ri(Ns("chest",0)):(e.length?e:[{code:t,rank:un[t].min}]).map(s=>'<span style="--rim:'+mn[s.rank]+'">'+rn(s)+"</span>").join("")}function Su(i){return i==="搬运"||i==="押运"||i==="补给"?"完成工作，金币立即到账。":Hn[i]?Hn[i]:i==="战利品店"?"随机四件战利品，可存放或直接强化。":"随机四件物品。同名按已有品质出售，购买直接升品。"}class bu{constructor(e,t){K(this,"renderer");K(this,"view");K(this,"frame");K(this,"audioAt",0);K(this,"livePanels",[]);K(this,"top");K(this,"panel");K(this,"board");K(this,"shell");K(this,"tip");K(this,"modal");K(this,"ghost");K(this,"toasts");K(this,"timer");K(this,"deferred");K(this,"drag");K(this,"pick");K(this,"bag",!1);K(this,"intel",!1);K(this,"manual",!1);K(this,"pinned",!1);K(this,"tipAnchor");K(this,"lastKey","");K(this,"suppress",0);K(this,"tipAfter",0);K(this,"pending");K(this,"cleanup",new AbortController);K(this,"anchor",e=>{var t;return(t=e.target)==null?void 0:t.closest("button,[data-hint]")});K(this,"over",e=>{if(e.pointerType==="touch"||performance.now()<this.tipAfter||this.tip.contains(e.target))return;const t=this.anchor(e);t&&!t.contains(e.relatedTarget)&&this.show(t)});K(this,"out",e=>{const t=this.anchor(e);t&&!t.contains(e.relatedTarget)&&!this.pinned&&this.hide()});K(this,"focus",e=>{const t=this.anchor(e);t!=null&&t.matches(":focus-visible")&&!this.tip.contains(t)&&!this.drag&&this.show(t)});K(this,"click",e=>{var l,c;if(e.stopPropagation(),!this.view||performance.now()<this.suppress)return;const t=this.anchor(e);if(!t){if(e.target===this.modal)return this.close();const f=e.target.closest("[data-spot]");if(this.editable&&f&&this.pick&&!f.classList.contains("locked")&&!Ii(this.pick.item.code))return this.place(this.pick,((l=f.closest("[data-rack]"))==null?void 0:l.dataset.rack)==="bag",Number(f.dataset.spot));this.tip.contains(e.target)||this.clearPick();return}const{act:n,index:s,seat:r,zone:a}=t.dataset,o=this.pick;if(r)return this.inspect(+r);if(a){const f=this.from(t);if(!f)return;if(this.editable){if(o&&"slot"in f.item&&this.valid(o,f.item))return this.enhance(o,f.item);if(o&&o.item.id===f.item.id&&this.pinned)return this.clearPick();this.clearPick(),this.pick=f,this.light(f),(c=this.board.querySelector(".fp-actions .fp-flex"))==null||c.insertAdjacentHTML("afterend",et("cancel",rn(f.item)+ce("close"),"取消选择","fp-cancel"))}return this.show(t,!0)}if(!n){this.pinned&&this.tipAnchor===t?this.hide():(this.tipAnchor=t,this.show(t,!0));return}switch(this.hide(),n){case"fp-audio":FirepowerAudio.toggleMute(),this.top.innerHTML=this.header();break;case"test":this.send({Practice:{active:!0}});break;case"end":this.send({Practice:{active:!1}});break;case"aim":this.manual=!this.manual,this.renderer.setManual(this.manual),this.top.innerHTML=this.header(),this.frame&&this.updateCounters(this.frame);break;case"help":this.help();break;case"close":this.close();break;case"confirm":{const f=this.pending;this.close(),f==null||f();break}case"cancel":this.clearPick();break;case"draft":this.send({Event:{choice:Number(s)}});break;case"resolve":{const f=Number(t.dataset.item)||void 0,h=()=>this.send({Event:{choice:Number(s),target:f}});this.shop.location==="废品回收站"||this.shop.location==="零件拆解"&&this.shop.event_source||this.shop.location==="武器重铸"&&this.shop.event_source?this.confirm(this.shop.location,Hn[this.shop.location]+"，确认执行？",h):h();break}case"visit":this.send({Visit:{index:Number(s)}});break;case"next":this.send("Next");break;case"roll":this.send("Reroll");break;case"equip":case"stash":o&&this.place(o,n==="stash");break;case"learn":o&&this.buy(o);break;case"sell":o&&this.sell(o);break;case"chest":this.bag=!this.bag,this.intel=!1,this.render();break;case"intel":this.intel=!this.intel,this.bag=!1,this.clearPick(),this.render();break;case"ready":if(this.shop.tray.length)return this.note("先取走或出售托盘物品");this.send({Ready:{ready:!this.seat.ready}});break;case"continue":this.send("Continue");break;case"leave":this.player?this.confirm("返回酒馆","结束本桌所有人的对局？本局进度会丢失。",()=>this.cb.onReturnToHall()):this.cb.onReturnToHall();break;case"exit":this.cb.onReturnToHall();break}});K(this,"key",e=>{if(!(!this.view||this.drag&&e.key!=="Escape"||e.repeat||e.altKey||e.ctrlKey||e.metaKey||e.target instanceof HTMLInputElement)){if(e.key==="Escape")if(this.practice)this.send({Practice:{active:!1}});else if(this.drag)this.cancel();else if(!this.modal.hidden)this.close();else if(this.pinned||this.pick)this.clearPick();else if(this.bag||this.intel)this.bag=this.intel=!1,this.render();else return;else if(e.code==="KeyB"&&this.view.stage==="Prep"&&this.modal.hidden&&this.player)this.bag=!this.bag,this.intel=!1,this.render();else return;e.preventDefault(),e.stopPropagation()}});K(this,"down",e=>{if(!this.editable||this.drag||e.button!==0||!e.isPrimary||!this.modal.hidden)return;const t=this.anchor(e);if(!(t!=null&&t.dataset.zone))return;const n=this.from(t);if(!n||Ii(n.item.code))return;const s=this.map(e.clientX,e.clientY),r=this.bounds(t);this.drag={...n,pointer:e.pointerId,origin:s,anchor:t,ratio:(s.x-r.x)/r.w}});K(this,"move",e=>{var o;const t=this.drag;if(!t||t.pointer!==e.pointerId)return;const n=this.map(e.clientX,e.clientY);if(!t.clone){if(Math.hypot(n.x-t.origin.x,n.y-t.origin.y)<7)return;this.clearPick(),t.clone=t.anchor.cloneNode(!0),t.clone.removeAttribute("data-zone"),t.clone.style.width=this.bounds(t.anchor).w+"px",t.clone.style.height=this.bounds(t.anchor).h+"px",this.ghost.replaceChildren(t.clone),this.light(t),this.shell.classList.add("dragging"),t.zone!=="shop"&&(this.panel.classList.add("selling"),this.panel.dataset.amount="出售  +"+("sale"in t.item?t.item.sale:0))}this.ghost.style.transform="translate("+Math.round(n.x-t.ratio*t.clone.offsetWidth)+"px,"+Math.round(n.y-t.clone.offsetHeight*.5)+"px)",this.clearDrop();const s=this.target(e,t);s==null||s.targets.forEach(l=>l.classList.add("fp-drop"));const r=s==null?void 0:s.targets[0],a=r!=null&&r.dataset.zone?(o=this.from(r))==null?void 0:o.item:void 0;if(r&&a&&"slot"in a&&this.valid(t,a)){this.tip.className="fp-tip fp-preview",this.tip.innerHTML=this.comparison(t.item,a),this.tip.hidden=!1;const l=this.bounds(r);this.tip.style.left=Math.max(6,Math.min(l.x,this.shell.clientWidth-this.tip.offsetWidth-6))+"px",this.tip.style.top=Math.max(6,l.y-this.tip.offsetHeight-10)+"px"}else this.tip.hidden=!0});K(this,"up",e=>{const t=this.drag;if(!t||t.pointer!==e.pointerId)return;if(this.drag=void 0,!t.clone){this.flush();return}this.suppress=performance.now()+105;const n=this.target(e,t);this.cancel(),n==null||n.drop()});K(this,"cancel",()=>{this.drag=void 0,this.ghost.replaceChildren(),this.tip.classList.contains("fp-preview")&&(this.tip.hidden=!0),this.panel.classList.remove("selling"),this.shell.classList.remove("dragging"),this.clearDrop(),this.glowOff(),this.flush()});this.container=e,this.cb=t,e.innerHTML='<div class="fp-shell"><header class="fp-top"></header><div class="fp-stage"><canvas class="fp-canvas"></canvas><div class="fp-panel"></div></div><div class="fp-board"></div><div class="fp-modal" hidden></div><div class="fp-tip" role="tooltip" hidden></div><div class="fp-float"></div><div class="fp-toast" role="status" hidden></div></div>';const n=r=>e.querySelector(".fp-"+r);this.shell=n("shell"),this.top=n("top"),this.board=n("board"),this.panel=n("panel"),this.tip=n("tip"),this.modal=n("modal"),this.toasts=n("toast"),this.ghost=n("float"),this.renderer=new tu(n("canvas"),{onAimChange:(r,a,o)=>{this.player&&this.battle&&this.cb.sendAim(r,a,o)},onFocus:r=>{this.player&&this.battle&&!this.practice&&this.cb.sendAction({Focus:{id:r}})},onSelectSeat:r=>this.inspect(r)});const s={signal:this.cleanup.signal};e.addEventListener("click",this.click,s),e.addEventListener("pointerover",this.over,s),e.addEventListener("pointerout",this.out,s),e.addEventListener("focusin",this.focus,s),e.addEventListener("focusout",()=>{this.pinned||this.hide()},s),e.addEventListener("pointerdown",this.down,s),window.addEventListener("pointermove",this.move,s),window.addEventListener("pointerup",this.up,s),window.addEventListener("pointercancel",this.cancel,s),window.addEventListener("blur",this.cancel,s),window.addEventListener("keydown",this.key,{...s,capture:!0})}get player(){return this.view.seats.find(e=>e.seat_idx===this.view.me)}get seat(){return this.player??this.view.seats[0]}get shop(){return this.view.personal}get practice(){return this.view.stage==="Practice"}get battle(){return this.view.stage==="Battle"||this.practice}get editable(){var e;return((e=this.view)==null?void 0:e.stage)==="Prep"&&!!this.player&&!this.player.ready&&!!this.view.personal}dispose(){this.cleanup.abort(),clearTimeout(this.timer),this.renderer.dispose(),this.container.replaceChildren()}syncView(e){var a,o,l;if(!(e!=null&&e.seats.length))return;const t=this.view,n=!t||t.stage!==e.stage||t.day!==e.day||t.me!==e.me,s=t?(a=this.player)==null?void 0:a.stop:void 0;if(this.drag&&!n&&s===((o=e.seats.find(c=>c.seat_idx===e.me))==null?void 0:o.stop)){this.deferred=e;return}this.deferred=void 0,this.view=e,(n||s!==((l=this.player)==null?void 0:l.stop))&&(this.cancel(),this.close(),this.frame=void 0,this.livePanels=[],this.bag=this.intel=!1,this.pick=void 0,this.manual=!1),this.shell.classList.toggle("fighting",this.battle),this.renderer.setView(e);const r=JSON.stringify([e.stage,e.day,e.me,this.battle?0:e.wall,this.battle?null:this.seat,e.personal,e.won,e.ascension,e.wave,e.wave_hp]);if(this.lastKey===r){const c=this.top.querySelector(".fp-squad");c&&t&&JSON.stringify(t.seats.map(f=>[f.seat_idx,f.ready,f.online,f.deck]))!==JSON.stringify(e.seats.map(f=>[f.seat_idx,f.ready,f.online,f.deck]))&&(c.innerHTML=e.seats.map(f=>Lo(f,e.me,e.stage==="Battle")).join("")),e.stage==="Report"&&t&&t.seats.some((f,h)=>{var d;return f.ready!==((d=e.seats[h])==null?void 0:d.ready)})&&(this.panel.innerHTML=this.report());return}this.lastKey=r,this.pick&&(this.pick=this.piece(this.pick.zone,this.pick.item.id)),this.editable||(this.pick=void 0),this.render()}onBattleFrame(e){if(!this.view||!this.battle)return;const t=performance.now();if(t>=this.audioAt){const n=e.fx.filter(r=>r.seat===this.view.me||r.kind===7),s=n.some(r=>r.kind===7)?"wall":n.some(r=>r.crit)?"crit":n.some(r=>r.kind===2)?"burst":n.some(r=>r.kind===9)?"poison":n.some(r=>r.kind===8)?"fire":n.some(r=>r.kind===0)?"shot":e.turrets.some(r=>r.seat===this.view.me&&r.beam)?"water":"";s&&(Qi(s),this.audioAt=t+(s==="water"?210:95))}this.frame=e,this.renderer.onBattleFrame(e),this.updateCounters(e)}updateCounters(e){const t=(o,l)=>{const c=this.top.querySelector('[data-live="'+o+'"]');c&&c.textContent!==String(l)&&(c.textContent=String(l))};if(!this.practice)for(const o of e.turrets)t("rate-"+o.seat,o.dps),t("total-"+o.seat,o.damage);t("time",e.time.toFixed(1)+"s"),t("wall",e.shield?e.wall+" +"+e.shield:e.wall),t("count",e.enemies.length);const n=e.enemies.filter(o=>o.kind>=5);t("boss",n.length?n.map(o=>o.hp).join(" · "):"已击破");const s=this.top.querySelector(".fp-life i");s&&(s.style.width=Math.max(0,e.wall)+"%");const r=e.turrets.find(o=>o.seat===this.seat.seat_idx);if(!r)return;this.board.querySelectorAll('[data-zone="deck"]').forEach((o,l)=>{var p;const c=o.querySelector(".fp-progress");c.style.transform="scaleX("+(r.progress[l]||0)+")";const f=(p=r.panels)==null?void 0:p[l],h=this.seat.deck[l],d=o.querySelector(".fp-stat");if(f&&h&&d){this.livePanels[l]=f;const _=es(f);if(d.dataset.livePanel!==_){d.dataset.livePanel=_;const g=h.code==="B71"?"下轮 ":"";d.innerHTML=g+wo({...h,ultimate:f},this.seat).bottom;const m=this.tip.querySelector('[data-panel-id="'+h.id+'"]');m&&(m.innerHTML=wn(g+_)),d.style.fontSize="",d.scrollWidth>d.clientWidth&&(d.style.fontSize="12px")}}o.classList.toggle("haste",!!r.haste[l])});const a=this.board.querySelector('[data-live="stats"]');a&&(a.innerHTML=Io(e,this.seat))}difficulty(){const e=this.view.ascension??+!!this.view.advanced,t=e?"进阶 "+e:"普通";return'<span class="fp-row" data-difficulty="'+e+'" '+Zi(t+" · 每阶生命 +3%、移速 +1%。2、7 阶各减 1 日收，3、8 阶加怪，5 阶起后期护卫，10 阶双首领")+">"+ce(e?"boltUp":"rune")+t+"</span>"}header(){var o;const e=this.view,t=e.wall,n=this.seat,s=e.wave.findIndex((l,c)=>c>=5&&l>0),r=this.practice?'<div class="fp-clock">'+ce("time")+'<span data-live="time">0.0s</span> / 30s</div><span class="fp-count">'+ce("aim")+" 空场试射</span>":this.battle?'<div class="fp-clock">'+ce("time")+'<span data-live="time">0.0s</span></div>'+(s<0?'<span class="fp-count">'+ce("bug")+'<span data-live="count">'+Co(e.wave)+"</span></span>":'<span class="fp-count boss">'+ce("crown")+"<span>"+Pr[s][0]+'</span><span data-live="boss"></span></span>'):'<div class="fp-brand">'+ce("logo")+'火力过载</div><span class="fp-day">第 '+e.day+" 天</span>"+xu(n),a=this.practice?et("end",ce("close")+" 结束试射","结束试射","on"):this.battle?this.player?et("aim",ce("aim")+(this.manual?"手动":"自动"),this.manual?"移动准星控制炮口，点击切回自动":"点击敌人集火，按住拖动手控。点此锁定手动模式",this.manual?"on":""):et("leave",ce("exit"),"退出观战"):Rn(n.gold)+(n.income?"<small>"+(n.income>0?"+":"")+n.income+"/日</small>":"")+et("help",ce("help"),"操作帮助")+(e.stage!=="Finished"?et("leave",ce("exit"),this.player?"结束整桌对局":"退出观战"):"");return r+this.difficulty()+(typeof FirepowerAudio<"u"?et("fp-audio",FirepowerAudio.isMuted()?"静音":"音效","切换音效"):"")+'<div class="fp-squad'+(e.stage==="Battle"?" fp-scoreboard":"")+'">'+e.seats.map(l=>Lo(l,e.me,e.stage==="Battle")).join("")+'</div><div class="fp-life" '+Zi("共用城墙 · 耐久归零则防守失败")+">"+ce("wall")+'<div><span data-live="wall">'+t+((o=this.frame)!=null&&o.shield?" + "+this.frame.shield:"")+"</span> / 100"+Po(t,100)+"</div></div>"+a}rack(){const e=this.seat,t=this.view.personal,n=bo(e.deck)+" / "+e.capacity,s=(t==null?void 0:t.tray.map(a=>Hr(a,"tray")).join(""))??"";let r="";return t&&this.view.stage==="Prep"&&(r=et("chest",ri(Ns("chest",+this.bag))+bo(t.bag)+" / 10<kbd>B</kbd>","装备箱 · 拖到箱子上存放，按 B 打开","fp-chest "+(this.bag?"on":""))+'<div class="fp-tray">'+s+'</div><div class="fp-flex"></div>'+(this.pick?et("cancel",rn(this.pick.item)+ce("close"),"取消选择","fp-cancel"):"")+(this.editable?et("test",ce("aim"),"空场试射 · 30 秒，不消耗金币或改变战况"):"")+et("intel",ce("bug")+Co(this.view.wave),"查看今晚敌情",this.intel?"on":"")+(e.stop>5?et("ready",ce("sword")+(e.ready?"取消就绪":"就绪"),e.ready?"撤回就绪继续整理":"全员就绪后开始战斗",e.ready?"on":"gold"):"")),'<div class="fp-skills"><div>'+Vr(e.skills)+"</div>"+(this.battle?'<span class="fp-totals" data-live="stats"></span>':"")+'<span class="fp-space">'+ce("gun")+n+"</span></div>"+Do("deck",e.deck,e.capacity,e)+(r?'<div class="fp-actions">'+r+"</div>":"")}intelList(){const e=this.view;return'<div class="fp-enemies">'+e.wave.map((t,n)=>{var s,r;return t?'<button class="fp-enemy" data-enemy="'+n+'" aria-label="'+Pr[n][0]+'">'+(n===e.elite?ce("crown"):"")+((s=e.armor)!=null&&s[n]?'<small class="fp-armor">护甲 '+e.armor[n]+"%</small>":"")+ri(_o(n))+"<div>×"+t+(((r=e.wave_hp)==null?void 0:r[n])==null?"":"<span>"+ce("heart")+e.wave_hp[n]+"</span>")+"</div></button>":""}).join("")+"</div>"}station(){var a,o;const e=this.shop,t=this.seat;if(this.bag)return'<div class="fp-storage"><div class="fp-sell" data-sell>'+ce("sell")+" 拖到此处出售 "+et("chest",ce("close"),"收起装备箱")+"</div>"+Do("bag",e.bag,10)+"</div>";if(this.intel||t.stop>5||!this.view.personal){const l=[3,6,9].includes(this.view.day)?"精英来袭":this.view.wave.slice(5).some(Boolean)?"首领来袭":"今晚敌情",c=this.intel?et("intel",ce("close"),"返回"):"";return'<div class="fp-counter"><div class="fp-heading">'+ce("sword")+l+c+"</div>"+this.intelList()+'<div class="fp-foot">'+(t.ready?ce("check")+" 等待队友":"")+"</div></div>"}if((a=t.choices)!=null&&a.length){const l=t.choices.map((c,f)=>'<button class="fp-route fp-draft" data-act="draft" data-index="'+f+'">'+rn(c)+"<b>"+qe(Ot(c))+"</b><small>"+wn(Ui(c))+"</small></button>").join("");return'<div class="fp-counter"><div class="fp-heading">选择技能 · 第 '+(t.skills.length+1)+' / 3 次</div><div class="fp-routes">'+l+"</div></div>"}if((o=e.event_options)!=null&&o.length){const l=[...t.deck,...e.bag].filter(f=>{var h;return(h=e.event_targets)==null?void 0:h.includes(f.id)}),c=l.length?l.map(f=>et("resolve",rn(f)+qe(Ot(f)),this.eventPreview(e.location,f),"",' data-index="0" data-item="'+f.id+'" style="border-color:'+mn[f.rank]+'"')).join(""):e.event_options.map((f,h)=>{var p;const d={code:f,rank:((p=[...t.deck,...e.bag].find(_=>_.id===e.event_source))==null?void 0:p.rank)??0};return et("resolve",un[f]?rn(d)+qe(Ot(d)):qe(f),un[f]?Fo(d):f,"",' data-index="'+h+'"')}).join("");return'<div class="fp-counter"><div class="fp-heading">'+qe(e.location)+" · "+qe(e.location==="零件拆解"&&e.event_source?"选择接收建筑":Hn[e.location])+'</div><div class="fp-services">'+c+'</div><div class="fp-foot">'+et("next","放弃并离开","下一站")+"</div></div>"}if(!e.location){const l=e.routes.map((c,f)=>{const h=!c.name.endsWith("店"),d=c.quality??0,p=c.name==="附魔"&&c.preview.length?Ot(c.preview[0])+"附魔":Wr(c.name,d);return'<button type="button" class="fp-route'+(h?" fp-event":"")+'" data-act="visit" data-index="'+f+'" '+Zi(p)+(h?' style="border-color:'+mn[d]+'"':"")+'><div class="fp-poster">'+(h?'<b class="fp-event-grade" style="color:'+mn[d]+'">'+si[d]+"</b>":"")+yu(c.name,c.preview)+"</div><span>"+qe(p)+ce("next")+"</span>"+(Hn[c.name]?"<small>"+qe(Hn[c.name])+"</small>":"")+"</button>"}).join("");return'<div class="fp-counter"><div class="fp-heading">'+ce("shop")+" 第 "+t.stop+' 站</div><div class="fp-routes">'+l+"</div></div>"}const n=e.location==="补给"?"补给金已到账":e.bought&&Hn[e.location]?e.location+" · 已完成":Hn[e.location],s=e.offers.map(l=>{const c=t.gold<l.price?" poor":"";return Ii(l.code)||l.code[0]==="E"?'<button type="button" class="fp-talent'+c+'" data-zone="shop" data-id="'+l.id+'" aria-label="'+qe(Ot(l))+'" style="--rim:'+mn[l.rank]+'">'+rn(l)+"<span>"+qe(Ot(l))+"</span>"+Rn(l.price)+"</button>":'<div class="fp-product'+c+'" style="--size:'+Lt(l)+'">'+Hr(l,"shop")+(l.code.startsWith("B")&&l.targets.length?'<b class="fp-merge">升至'+si[l.rank+1]+"</b>":"")+"</div>"}).join(""),r=n?'<div class="fp-receipt">'+ce("check")+(e.reward.length?e.reward.map(l=>rn(l)+"<div>"+gn(l)+"</div>").join("")+(e.location==="拆箱"?"+1 金":""):qe(n))+"</div>":"";return'<div class="fp-counter"><div class="fp-heading">'+ce(n?"bag":"shop")+(n?"已领取":qe(Wr(e.location)))+(e.location==="武器"&&!t.deck.some(Cn)?"<span>先购买并上阵一把武器</span>":"")+'</div><div class="fp-offers">'+(r||s||'<div class="fp-empty">'+ce("check")+" 已售完</div>")+'</div><div class="fp-foot">'+(e.reroll?et("roll",ce("refresh")+Rn(2),"换一批 · 每店一次"):"")+'<div class="fp-flex"></div>'+et("next",(t.stop===5?"迎战":"下一站")+ce("next"),n?"结束这一站":"离开后不再保留本次选择","gold")+"</div></div>"}report(){var c;const e=this.view,t=e.report,n=e.stage==="Finished",s=this.player,r=n?e.won?"十二夜 · 胜利":"城墙失守":"第 "+e.day+" 夜 · 守住了",a=Math.max(1,...(t==null?void 0:t.turrets.map(f=>f.damage))??[]),o=e.seats.map(f=>{const h=t==null?void 0:t.turrets.find(d=>d.seat===f.seat_idx);return'<div class="fp-result" style="--team:'+Ji[f.seat_idx]+'">'+Ro(f)+"<span>"+qe(f.name)+"</span>"+Po((h==null?void 0:h.damage)??0,a)+'<b class="fp-avg">'+Math.round(((h==null?void 0:h.damage)??0)/Math.max(.05,(t==null?void 0:t.time)??0))+" DPS</b>"+ce("burst")+((h==null?void 0:h.damage)??0)+ce("bug")+((h==null?void 0:h.kills)??0)+(f.ready?ce("check"):"")+"</div>"}).join(""),l=n?et("exit",ce("exit")+" 回酒馆","返回酒馆","gold"):s?et("continue",s.ready?ce("check")+" 等待队友":"下一天 "+ce("next"),"查看下一天","gold",s.ready?" disabled":""):"";return'<div class="fp-counter"><div class="fp-heading">'+ce(n&&e.won?"crown":"sword")+r+'<div class="fp-flex"></div>'+ce("time")+((t==null?void 0:t.time.toFixed(1))??0)+"s "+ce("wall")+"−"+e.lost+(e.repaired?" +"+e.repaired:"")+'</div><div class="fp-recap">'+o+'</div><div class="fp-foot">'+(((c=e.personal)==null?void 0:c.reward.map(f=>kr(f,"fp-skill")).join(""))||"")+'<div class="fp-flex"></div>'+l+"</div></div>"}render(){this.tipAfter=performance.now()+60,this.hide(),this.top.innerHTML=this.header(),this.panel.style.backgroundImage=this.battle?"":"url("+Ns("scene")+")",this.panel.innerHTML=this.battle?"":this.view.stage==="Prep"?this.station():this.report(),this.board.innerHTML=this.rack(),this.battle&&this.frame&&this.updateCounters(this.frame),this.pick&&this.light(this.pick)}piece(e,t){var r;const n=this.view.personal,s=e==="deck"?this.seat.deck.find(a=>a.id===t):(r=e==="shop"?n==null?void 0:n.offers:e==="bag"?n==null?void 0:n.bag:n==null?void 0:n.tray)==null?void 0:r.find(a=>a.id===t);return s?{zone:e,item:s}:void 0}from(e){return this.piece(e.dataset.zone,Number(e.dataset.id))}valid(e,t){const n=e.item;return n.id===t.id?!1:"targets"in n?n.targets.includes(t.id):n.code[0]==="J"?gu(n.code,t):n.code===t.code&&n.rank===t.rank&&n.rank<un[n.code].max&&!n.enchant&&!n.loot.length&&!n.burn&&!n.bank&&!n.damage}glowOff(){this.shell.querySelectorAll(".fp-lit,.fp-chosen").forEach(e=>e.classList.remove("fp-lit","fp-chosen"))}light(e){this.glowOff(),this.shell.querySelectorAll(".fp-card,.fp-talent").forEach(t=>{const n=this.from(t);n&&(n.item.id===e.item.id?t.classList.add("fp-chosen"):"slot"in n.item&&this.valid(e,n.item)&&t.classList.add("fp-lit"))})}eventPreview(e,t){const n=e==="熟练铁匠"||e==="军工流水线",s=n?{...t,rank:t.rank+1}:t;return(n?"升至"+si[s.rank]+" · ":"")+Fo(s)+this.previewText(0,t.id)}previewText(e,t){var a,o;const n=(o=(a=this.shop)==null?void 0:a.previews)==null?void 0:o.find(l=>l.source===e&&l.target===t);if(!n)return"";const s=es(n.before),r=es(n.after);return s!==r?" "+(s||"无基础数值")+" → "+(r||"无基础数值"):""}comparison(e,t){const n=e.code.startsWith("B"),s=gn(n?{code:t.code,rank:t.rank+1}:e),r=e.code.startsWith("E")&&t.enchant?"替换 "+qe(un[t.enchant].name)+" · ":"";return"<strong>"+qe(Ot(t))+" · "+r+(n?"升品":"强化")+"</strong>"+s+'<div class="fp-good">'+wn(this.previewText(e.id,t.id))+"</div>"}send(e){var t;typeof e=="object"&&e?("Buy"in e&&Qi("buy"),"Visit"in e&&Qi("shop"),("Apply"in e||"Event"in e)&&Qi("upgrade")):e==="Reroll"&&Qi("shop"),this.hide(),this.pick=void 0,this.glowOff(),(t=this.board.querySelector(".fp-cancel"))==null||t.remove(),this.cb.sendAction(e)}buy(e,t=!1,n,s){if("price"in e.item){if(e.item.price>this.seat.gold)return this.note("还差 "+(e.item.price-this.seat.gold)+" 金");this.send({Buy:{id:e.item.id,bag:t,slot:n,target:s}})}}enhance(e,t){const n=()=>e.zone==="shop"?this.buy(e,!1,void 0,t.id):this.send({Apply:{id:e.item.id,target:t.id}});e.item.code.startsWith("E")&&t.enchant?this.confirm("替换附魔",gn({code:t.enchant,rank:0})+"<hr>"+gn(e.item),n):e.item.code.startsWith("B")?this.confirm("合并升品",gn({...t,rank:t.rank+1})+("price"in e.item?Rn(e.item.price):""),n):n()}place(e,t,n,s){if("targets"in e.item&&e.item.code[0]==="B"&&e.item.targets.length)return this.buy(e);if(s&&this.valid(e,s))return this.enhance(e,s);const{item:r}=e,a=r.id,o=r.code[0];if(o==="E"||o==="J"&&(!t||s&&s.code[0]==="B"))return this.note("请放到亮起的装备上");const l=t?this.shop.bag:this.seat.deck,c=Lt(r),f=t?10:this.seat.capacity;if(n===void 0&&(n=Array.from({length:f},(h,d)=>d).find(h=>h+c<=f&&l.every(d=>d.id===a||h+c<=d.slot||h>=d.slot+Lt(d)))),n===void 0||n+c>f||n<0)return this.note("需要 "+c+" 个相连的空格");if(e.zone==="shop")return l.some(h=>n<h.slot+Lt(h)&&n+c>h.slot)?this.note("请放入空格，或拖到同级装备升品"):this.buy(e,t,n);if(e.zone==="deck"&&t&&!this.seat.deck.some(h=>h.id!==a&&Cn(h))&&!(s&&Cn(s)))return this.note("请留一把能主动开火的武器");this.send({Move:{id:a,bag:t,slot:n}})}sell(e){const t=e.item;if("sale"in t){if(e.zone==="deck"&&!this.seat.deck.some(n=>n.id!==t.id&&Cn(n)))return this.note("请留一把能主动开火的武器");this.send({Sell:{id:t.id}})}}note(e){clearTimeout(this.timer),this.toasts.textContent=e,this.toasts.hidden=!1,this.timer=window.setTimeout(()=>this.toasts.hidden=!0,1700)}close(){this.pending=void 0,this.modal.hidden=!0,this.modal.replaceChildren(),this.hide()}confirm(e,t,n){var s;this.hide(),this.pending=n,this.modal.innerHTML='<div role="dialog" aria-modal="true" class="fp-box"><div class="fp-heading">'+e+et("close",ce("close"),"关闭")+'</div><div class="fp-body">'+t+"</div>"+(n?'<div class="fp-foot">'+et("close","取消","取消")+et("confirm","确认","确认","gold")+"</div>":"")+"</div>",this.modal.hidden=!1,(s=this.modal.querySelector("button"))==null||s.focus()}inspect(e){const t=this.view.seats.find(n=>n.seat_idx===e);t&&this.confirm("出战阵容",'<div class="fp-roster">'+Uo(t,this.frame)+'</div><div class="fp-badges">'+t.deck.map(n=>kr(n,"fp-skill")).join("")+"</div>")}help(){this.confirm("火力过载",[["shop","首站选武器，之后每天五站，选商店或事件。全员就绪后迎战，守住十二夜获胜。"],["gun","拖入下栏上阵。拖到同排其他物品上可插队，后面的物品自动让位。"],["boltUp","购买同款自动升品，背包也算。钻石满级后退出商店。"],["bag","按 B 开箱，拖入收纳。拖到上方出售。战利品拖至亮起的装备上使用。"],["bag","存钱罐和工具箱放在箱里也会结算。箱满时在托盘领取战利品。"],["shop","物品店第 7 天起至少一件黄金或更高，第 10 天起至少一件钻石。"],["aim","点击敌人集火，按住拖动接管炮台，准星按钮锁定手动模式。"],["fire","灼烧每 0.5 秒、毒素每秒结算。每个来源独立暴击、计入直击，每跳扣除 10% 层数，向上取整。"],["poison","护甲按百分比减免子弹与灼烧伤害，毒素无视护甲。潮湿使敌人减速 20%，受到的直击伤害增加 10%。"],["burst","DPS 取最近 3 秒的实际伤害，旁边是本夜总伤害。战报显示本夜平均 DPS。"],["heart","共用 100 点耐久。开局、第 5 和第 10 夜后各选一项技能。"]].map(([e,t])=>'<div class="fp-row">'+ce(e)+t+"</div>").join(""))}hide(){this.tip.hidden=!0,this.pinned=!1,this.tipAnchor=void 0,!this.drag&&!this.pick&&this.glowOff()}map(e,t){const n=this.shell.getBoundingClientRect();return document.body.dataset.stageRotated==="1"?{x:(t-n.top)/n.height*this.shell.clientWidth,y:(n.right-e)/n.width*this.shell.clientHeight}:{x:(e-n.left)/n.width*this.shell.clientWidth,y:(t-n.top)/n.height*this.shell.clientHeight}}bounds(e){const t=e.getBoundingClientRect(),n=this.map(t.left,t.top),s=this.map(t.right,t.bottom);return{x:Math.min(n.x,s.x),y:Math.min(n.y,s.y),w:Math.abs(s.x-n.x),h:Math.abs(s.y-n.y)}}explain(e,t){var o;const n=e.item,s=un[n.code];let r=gn(n),a="";if(s.target&&(r+="<small>"+qe(s.target)+"</small>"),"slot"in n){(o=n.links)!=null&&o.length&&(r+='<small class="fp-good">'+qe(n.links.join(" · "))+"</small>");const l=this.livePanels[this.seat.deck.findIndex(c=>c.id===n.id)]??n.ultimate;if(l&&es(l)){const c=this.battle&&n.code==="B71"?"下轮 ":"";r+='<small class="fp-good" data-panel-id="'+n.id+'">'+wn(c+es(l))+"</small>"}if(n.compact&&(r+="<small>已微型化</small>"),n.machined&&(r+="<small>精密车床 · 读条 −20%</small>"),n.extra_shots&&(r+="<small>额外弹丸 +"+n.extra_shots+"</small>"),n.enchant&&(r+="<hr>"+Fi(n.enchant)+qe(Ot({code:n.enchant}))+" "+wn(un[n.enchant].desc[0])),(n.damage||n.burn||n.bank)&&(r+="<hr>"+(n.damage?ce("shot")+" +"+n.damage:"")+(n.burn?ce("fire")+" +"+n.burn:"")+(n.bank?Rn(n.bank):"")),n.loot.length&&(r+="<hr>"+n.loot.map(c=>"<small>"+qe(Ot(c))+" · "+wn(Ui(c))+"</small>").join("")),n.code[0]==="B"&&e.zone==="deck"){const c=Gr(n,this.seat.deck),f=Ao(n,this.seat.deck);if(n.code==="B69"&&n.ultimate){const{damage:h,shots:d,fire:p,cooldown:_}=n.ultimate;r+='<small class="fp-good">'+wn(`开战时每轮 ${d} 发，每发 ${h} 伤、${p} 层灼烧，冷却 ${_}s。`)+"</small>"}if(n.code==="B73"&&!f[0]&&(r+='<small class="fp-warn">两侧各紧挨一件能发动的装备，互相提供双发。</small>'),n.code==="B37"&&!f[0]&&(r+='<small class="fp-warn">两侧都要紧挨读条装备。左边越快，越容易攒满。</small>'),n.code==="B39"){const h=3-To(this.seat.deck);h>0?r+='<small class="fp-warn">还缺 '+h+" 种不同的读条装备。</small>":Cn(c[1])||(r+='<small class="fp-warn">右边紧挨读条武器可让它额外开火。</small>')}f.some(Boolean)&&(r+='<small class="fp-good">'+f.map((h,d)=>h?ce(d?"next":"left")+qe(Ot(c[d])):"").join(" ")+"</small>")}this.editable&&(e.zone!=="deck"&&n.code[0]!=="J"&&(a+=et("equip","上阵","上阵","gold")),e.zone!=="bag"&&(a+=et("stash",ce("bag"),"存放")),a+=et("sell",ce("sell")+Rn(n.sale),"出售"))}else{if(n.code.startsWith("B")&&n.targets.length){const l=[...this.seat.deck,...this.shop.bag].find(c=>c.id===n.targets[0]);l&&(r+="<hr>"+this.comparison(n,l))}if(n.enchant&&(r+="<hr>"+gn({code:n.enchant,rank:0})),Ii(n.code))a=et("learn",ce("plus")+" 学习 "+Rn(n.price),"学习","gold");else{const l=n.code[0]==="B"&&n.targets.length>0;l?a=et("equip","升至"+si[n.rank+1]+Rn(n.price),"原地合成","gold"):n.code[0]==="B"&&(a+=et("equip",ce("gun")+" 上阵","购买并上阵","gold")),!l&&n.code[0]!=="E"&&(a+=et("stash",ce("bag")+" 存放","购买并存放")),n.targets.length&&(r+='<small class="fp-good">'+(n.code[0]==="B"?"购买后原地升品，保留附魔与战利品":"点选或拖到亮起的装备上")+"</small>"),n.code[0]==="E"&&!n.targets.length&&(r+="<small>没有合适的装备</small>")}n.price>this.seat.gold&&(r+='<small class="fp-warn">还差 '+(n.price-this.seat.gold)+" 金</small>")}return r+(a&&t&&this.editable?'<div class="fp-foot">'+a+"</div>":"")}show(e,t=!1){var c,f,h;if(!this.view||(c=this.drag)!=null&&c.clone)return;const n=e.dataset;if(this.pinned&&!t){const d=n.zone&&this.pick?(f=this.from(e))==null?void 0:f.item:void 0;if(!this.pick||!d||!("slot"in d)||!this.valid(this.pick,d))return}let s="";if(n.zone){const d=this.from(e);if(!d)return;this.editable&&!this.pick&&this.light(d),s=this.pick&&"slot"in d.item&&this.valid(this.pick,d.item)?this.comparison(this.pick.item,d.item):this.explain(d,t)}else if(n.ref)s=gn({code:n.ref,rank:Number(n.q)});else if(n.seat){const d=this.view.seats.find(p=>p.seat_idx===Number(n.seat));d&&(s=Uo(d,this.frame))}else if(n.enemy){const d=Number(n.enemy),[p,_,g,m,u]=Pr[d],b=(d===7?450:25)*this.view.seats.length;s="<strong>"+p+"<small>"+ce("haste")+_+" "+ce("wall")+" −"+g+"</small></strong>护甲 "+(((h=this.view.armor)==null?void 0:h[d])??0)+"% · 子弹和灼烧按比例减伤，毒素无视护甲。<hr>"+wn(m.replace("{heal}",String(b)))+"<hr>"+qe(u)}else if(n.act==="visit"){const d=this.shop.routes[Number(n.index)];s=d.preview.length?d.preview.map(gn).join("<hr>"):"<strong>"+qe(Wr(d.name,d.quality))+"</strong>"+Su(d.name)}else n.hint&&(s=qe(n.hint));if(!s)return;this.tip.className="fp-tip"+(t?" pinned":"")+(n.seat?" wide":""),this.tip.innerHTML=s,this.tip.hidden=!1,this.pinned=t;const r=this.bounds(e),a=this.tip.offsetWidth,o=this.tip.offsetHeight,l=r.x+r.w+a+14<=this.shell.clientWidth?r.x+r.w+10:r.x-a-10;this.tip.style.left=Math.max(6,Math.min(this.shell.clientWidth-a-6,l))+"px",this.tip.style.top=Math.max(6,Math.min(this.shell.clientHeight-o-6,r.y+r.h/2-o/2))+"px"}clearPick(){var e;this.pick=void 0,this.hide(),this.glowOff(),(e=this.board.querySelector(".fp-cancel"))==null||e.remove()}clearDrop(){this.shell.querySelectorAll(".fp-drop").forEach(e=>e.classList.remove("fp-drop"))}target(e,t){var a;const n=document.elementFromPoint(e.clientX,e.clientY),s=n==null?void 0:n.closest("[data-rack]");if(s){const o=s.dataset.rack==="bag",l=this.bounds(s),c=this.map(e.clientX,e.clientY).x,f=n==null?void 0:n.closest("[data-zone]"),h=f?(a=this.from(f))==null?void 0:a.item:void 0,d=h&&"slot"in h&&h.id!==t.item.id?h:void 0,p=d&&Lt(d)===Lt(t.item)?d.slot:Math.min((o?10:this.seat.capacity)-Lt(t.item),Math.max(0,Math.round((c-l.x)/l.w*10-t.ratio*Lt(t.item))));return{targets:d&&this.valid(t,d)&&f?[f]:Array.from(s.querySelectorAll("[data-spot]")).slice(p,p+Lt(t.item)),drop:()=>this.place(t,o,p,d)}}const r=n==null?void 0:n.closest('[data-act="chest"]');if(r&&t.zone!=="bag")return{targets:[r],drop:()=>this.place(t,!0)};if(t.zone!=="shop"&&n&&(this.panel.contains(n)&&!this.bag||n.closest("[data-sell]")))return{targets:[this.panel],drop:()=>this.sell(t)}}flush(){this.deferred&&this.syncView(this.deferred)}}let ze=null,Xr=null,Wt=null,qr=null;function Eu(i,e){return ze&&Xr===i&&i.querySelector("canvas.hd2d-canvas")||(No(),Xr=i,ze=new jd(i,e)),ze}function No(){ze&&(ze.dispose(),ze=null),Xr=null}function Tu(i,e){return Wt&&qr===i&&i.querySelector("canvas.fp-canvas")||(Bo(),qr=i,Wt=new bu(i,e)),Wt}function Bo(){Wt&&(Wt.dispose(),Wt=null),qr=null}function Au(i){Wt==null||Wt.syncView(i)}function wu(i){Wt==null||Wt.onBattleFrame(i)}function Ru(i,e){ze==null||ze.syncSnapshot(i,e)}function Cu(i){ze==null||ze.syncActors(i)}function Pu(i,e,t){ze==null||ze.onChatBubble(i,e,t)}function Du(i){ze==null||ze.onStickerBurst(i)}function Lu(i){ze==null||ze.onVfxBurst(i)}function Iu(i){ze==null||ze.onActionBurst(i)}function Uu(i,e){ze==null||ze.setJoystick(i,e)}function Fu(){ze==null||ze.triggerDash()}function Nu(){ze==null||ze.triggerHop()}function Bu(){ze==null||ze.triggerInteract()}function Ou(i){ze==null||ze.triggerTableAction(i)}return lt.mount=Eu,lt.mountFirepower=Tu,lt.onActionBurst=Iu,lt.onChatBubble=Pu,lt.onFirepowerFrame=wu,lt.onStickerBurst=Du,lt.onVfxBurst=Lu,lt.setJoystick=Uu,lt.syncActors=Cu,lt.syncFirepowerView=Au,lt.syncSnapshot=Ru,lt.triggerDash=Fu,lt.triggerHop=Nu,lt.triggerInteract=Bu,lt.triggerTableAction=Ou,lt.unmount=No,lt.unmountFirepower=Bo,Object.defineProperty(lt,Symbol.toStringTag,{value:"Module"}),lt})({});
