var QueueHD2D=(function(nt){"use strict";var of=Object.defineProperty;var lf=(nt,on,si)=>on in nt?of(nt,on,{enumerable:!0,configurable:!0,writable:!0,value:si}):nt[on]=si;var W=(nt,on,si)=>lf(nt,typeof on!="symbol"?on+"":on,si);/**
 * @license
 * Copyright 2010-2025 Three.js Authors
 * SPDX-License-Identifier: MIT
 */const Et="srgb",Ln="srgb-linear",xi="linear",Ze="srgb",Ks="300 es";class In{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});const n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){const n=this._listeners;return n===void 0?!1:n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){const n=this._listeners;if(n===void 0)return;const i=n[e];if(i!==void 0){const r=i.indexOf(t);r!==-1&&i.splice(r,1)}}dispatchEvent(e){const t=this._listeners;if(t===void 0)return;const n=t[e.type];if(n!==void 0){e.target=this;const i=n.slice(0);for(let r=0,a=i.length;r<a;r++)i[r].call(this,e);e.target=null}}}const vt=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],es=Math.PI/180,ts=180/Math.PI;function ri(){const s=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(vt[s&255]+vt[s>>8&255]+vt[s>>16&255]+vt[s>>24&255]+"-"+vt[e&255]+vt[e>>8&255]+"-"+vt[e>>16&15|64]+vt[e>>24&255]+"-"+vt[t&63|128]+vt[t>>8&255]+"-"+vt[t>>16&255]+vt[t>>24&255]+vt[n&255]+vt[n>>8&255]+vt[n>>16&255]+vt[n>>24&255]).toLowerCase()}function Be(s,e,t){return Math.max(e,Math.min(t,s))}function wa(s,e){return(s%e+e)%e}function ns(s,e,t){return(1-t)*s+t*e}function ai(s,e){switch(e.constructor){case Float32Array:return s;case Uint32Array:return s/4294967295;case Uint16Array:return s/65535;case Uint8Array:return s/255;case Int32Array:return Math.max(s/2147483647,-1);case Int16Array:return Math.max(s/32767,-1);case Int8Array:return Math.max(s/127,-1);default:throw new Error("Invalid component type.")}}function At(s,e){switch(e.constructor){case Float32Array:return s;case Uint32Array:return Math.round(s*4294967295);case Uint16Array:return Math.round(s*65535);case Uint8Array:return Math.round(s*255);case Int32Array:return Math.round(s*2147483647);case Int16Array:return Math.round(s*32767);case Int8Array:return Math.round(s*127);default:throw new Error("Invalid component type.")}}class Oe{constructor(e=0,t=0){Oe.prototype.isVector2=!0,this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){const t=this.x,n=this.y,i=e.elements;return this.x=i[0]*t+i[3]*n+i[6],this.y=i[1]*t+i[4]*n+i[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=Be(this.x,e.x,t.x),this.y=Be(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=Be(this.x,e,t),this.y=Be(this.y,e,t),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Be(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const n=this.dot(e)/t;return Math.acos(Be(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){const n=Math.cos(t),i=Math.sin(t),r=this.x-e.x,a=this.y-e.y;return this.x=r*n-a*i+e.x,this.y=r*i+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class Ce{constructor(e,t,n,i,r,a,l,o,c){Ce.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,i,r,a,l,o,c)}set(e,t,n,i,r,a,l,o,c){const h=this.elements;return h[0]=e,h[1]=i,h[2]=l,h[3]=t,h[4]=r,h[5]=o,h[6]=n,h[7]=a,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){const t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){const t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const n=e.elements,i=t.elements,r=this.elements,a=n[0],l=n[3],o=n[6],c=n[1],h=n[4],f=n[7],u=n[2],m=n[5],g=n[8],v=i[0],p=i[3],d=i[6],E=i[1],T=i[4],S=i[7],P=i[2],A=i[5],R=i[8];return r[0]=a*v+l*E+o*P,r[3]=a*p+l*T+o*A,r[6]=a*d+l*S+o*R,r[1]=c*v+h*E+f*P,r[4]=c*p+h*T+f*A,r[7]=c*d+h*S+f*R,r[2]=u*v+m*E+g*P,r[5]=u*p+m*T+g*A,r[8]=u*d+m*S+g*R,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){const e=this.elements,t=e[0],n=e[1],i=e[2],r=e[3],a=e[4],l=e[5],o=e[6],c=e[7],h=e[8];return t*a*h-t*l*c-n*r*h+n*l*o+i*r*c-i*a*o}invert(){const e=this.elements,t=e[0],n=e[1],i=e[2],r=e[3],a=e[4],l=e[5],o=e[6],c=e[7],h=e[8],f=h*a-l*c,u=l*o-h*r,m=c*r-a*o,g=t*f+n*u+i*m;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);const v=1/g;return e[0]=f*v,e[1]=(i*c-h*n)*v,e[2]=(l*n-i*a)*v,e[3]=u*v,e[4]=(h*t-i*o)*v,e[5]=(i*r-l*t)*v,e[6]=m*v,e[7]=(n*o-c*t)*v,e[8]=(a*t-n*r)*v,this}transpose(){let e;const t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){const t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,i,r,a,l){const o=Math.cos(r),c=Math.sin(r);return this.set(n*o,n*c,-n*(o*a+c*l)+a+e,-i*c,i*o,-i*(-c*a+o*l)+l+t,0,0,1),this}scale(e,t){return this.premultiply(is.makeScale(e,t)),this}rotate(e){return this.premultiply(is.makeRotation(-e)),this}translate(e,t){return this.premultiply(is.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){const t=this.elements,n=e.elements;for(let i=0;i<9;i++)if(t[i]!==n[i])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){const n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}}const is=new Ce;function Zs(s){for(let e=s.length-1;e>=0;--e)if(s[e]>=65535)return!0;return!1}function Mi(s){return document.createElementNS("http://www.w3.org/1999/xhtml",s)}function Ra(){const s=Mi("canvas");return s.style.display="block",s}const Js={};function _n(s){s in Js||(Js[s]=!0,console.warn(s))}function Ca(s,e,t){return new Promise(function(n,i){function r(){switch(s.clientWaitSync(e,s.SYNC_FLUSH_COMMANDS_BIT,0)){case s.WAIT_FAILED:i();break;case s.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:n()}}setTimeout(r,t)})}function Pa(s){const e=s.elements;e[2]=.5*e[2]+.5*e[3],e[6]=.5*e[6]+.5*e[7],e[10]=.5*e[10]+.5*e[11],e[14]=.5*e[14]+.5*e[15]}function Da(s){const e=s.elements;e[11]===-1?(e[10]=-e[10]-1,e[14]=-e[14]):(e[10]=-e[10],e[14]=-e[14]+1)}const Qs=new Ce().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),er=new Ce().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function La(){const s={enabled:!0,workingColorSpace:Ln,spaces:{},convert:function(i,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===Ze&&(i.r=Zt(i.r),i.g=Zt(i.g),i.b=Zt(i.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(i.applyMatrix3(this.spaces[r].toXYZ),i.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===Ze&&(i.r=Fn(i.r),i.g=Fn(i.g),i.b=Fn(i.b))),i},fromWorkingColorSpace:function(i,r){return this.convert(i,this.workingColorSpace,r)},toWorkingColorSpace:function(i,r){return this.convert(i,r,this.workingColorSpace)},getPrimaries:function(i){return this.spaces[i].primaries},getTransfer:function(i){return i===""?xi:this.spaces[i].transfer},getLuminanceCoefficients:function(i,r=this.workingColorSpace){return i.fromArray(this.spaces[r].luminanceCoefficients)},define:function(i){Object.assign(this.spaces,i)},_getMatrix:function(i,r,a){return i.copy(this.spaces[r].toXYZ).multiply(this.spaces[a].fromXYZ)},_getDrawingBufferColorSpace:function(i){return this.spaces[i].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(i=this.workingColorSpace){return this.spaces[i].workingColorSpaceConfig.unpackColorSpace}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],n=[.3127,.329];return s.define({[Ln]:{primaries:e,whitePoint:n,transfer:xi,toXYZ:Qs,fromXYZ:er,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:Et},outputColorSpaceConfig:{drawingBufferColorSpace:Et}},[Et]:{primaries:e,whitePoint:n,transfer:Ze,toXYZ:Qs,fromXYZ:er,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:Et}}}),s}const Xe=La();function Zt(s){return s<.04045?s*.0773993808:Math.pow(s*.9478672986+.0521327014,2.4)}function Fn(s){return s<.0031308?s*12.92:1.055*Math.pow(s,.41666)-.055}let Un;class Ia{static getDataURL(e){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let t;if(e instanceof HTMLCanvasElement)t=e;else{Un===void 0&&(Un=Mi("canvas")),Un.width=e.width,Un.height=e.height;const n=Un.getContext("2d");e instanceof ImageData?n.putImageData(e,0,0):n.drawImage(e,0,0,e.width,e.height),t=Un}return t.toDataURL("image/png")}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){const t=Mi("canvas");t.width=e.width,t.height=e.height;const n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);const i=n.getImageData(0,0,e.width,e.height),r=i.data;for(let a=0;a<r.length;a++)r[a]=Zt(r[a]/255)*255;return n.putImageData(i,0,0),t}else if(e.data){const t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(Zt(t[n]/255)*255):t[n]=Zt(t[n]);return{data:t,width:e.width,height:e.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}}let Fa=0;class ss{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:Fa++}),this.uuid=ri(),this.data=e,this.dataReady=!0,this.version=0}set needsUpdate(e){e===!0&&this.version++}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];const n={uuid:this.uuid,url:""},i=this.data;if(i!==null){let r;if(Array.isArray(i)){r=[];for(let a=0,l=i.length;a<l;a++)i[a].isDataTexture?r.push(rs(i[a].image)):r.push(rs(i[a]))}else r=rs(i);n.url=r}return t||(e.images[this.uuid]=n),n}}function rs(s){return typeof HTMLImageElement<"u"&&s instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&s instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&s instanceof ImageBitmap?Ia.getDataURL(s):s.data?{data:Array.from(s.data),width:s.width,height:s.height,type:s.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}let Ua=0;class xt extends In{constructor(e=xt.DEFAULT_IMAGE,t=xt.DEFAULT_MAPPING,n=1001,i=1001,r=1006,a=1008,l=1023,o=1009,c=xt.DEFAULT_ANISOTROPY,h=""){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Ua++}),this.uuid=ri(),this.name="",this.source=new ss(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=i,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=l,this.internalFormat=null,this.type=o,this.offset=new Oe(0,0),this.repeat=new Oe(1,1),this.center=new Oe(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Ce,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.pmremVersion=0}get image(){return this.source.data}set image(e=null){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];const n={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==300)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case 1e3:e.x=e.x-Math.floor(e.x);break;case 1001:e.x=e.x<0?0:1;break;case 1002:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case 1e3:e.y=e.y-Math.floor(e.y);break;case 1001:e.y=e.y<0?0:1;break;case 1002:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}}xt.DEFAULT_IMAGE=null,xt.DEFAULT_MAPPING=300,xt.DEFAULT_ANISOTROPY=1;class Je{constructor(e=0,t=0,n=0,i=1){Je.prototype.isVector4=!0,this.x=e,this.y=t,this.z=n,this.w=i}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,i){return this.x=e,this.y=t,this.z=n,this.w=i,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){const t=this.x,n=this.y,i=this.z,r=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*i+a[12]*r,this.y=a[1]*t+a[5]*n+a[9]*i+a[13]*r,this.z=a[2]*t+a[6]*n+a[10]*i+a[14]*r,this.w=a[3]*t+a[7]*n+a[11]*i+a[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);const t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,i,r;const o=e.elements,c=o[0],h=o[4],f=o[8],u=o[1],m=o[5],g=o[9],v=o[2],p=o[6],d=o[10];if(Math.abs(h-u)<.01&&Math.abs(f-v)<.01&&Math.abs(g-p)<.01){if(Math.abs(h+u)<.1&&Math.abs(f+v)<.1&&Math.abs(g+p)<.1&&Math.abs(c+m+d-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;const T=(c+1)/2,S=(m+1)/2,P=(d+1)/2,A=(h+u)/4,R=(f+v)/4,U=(g+p)/4;return T>S&&T>P?T<.01?(n=0,i=.707106781,r=.707106781):(n=Math.sqrt(T),i=A/n,r=R/n):S>P?S<.01?(n=.707106781,i=0,r=.707106781):(i=Math.sqrt(S),n=A/i,r=U/i):P<.01?(n=.707106781,i=.707106781,r=0):(r=Math.sqrt(P),n=R/r,i=U/r),this.set(n,i,r,t),this}let E=Math.sqrt((p-g)*(p-g)+(f-v)*(f-v)+(u-h)*(u-h));return Math.abs(E)<.001&&(E=1),this.x=(p-g)/E,this.y=(f-v)/E,this.z=(u-h)/E,this.w=Math.acos((c+m+d-1)/2),this}setFromMatrixPosition(e){const t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=Be(this.x,e.x,t.x),this.y=Be(this.y,e.y,t.y),this.z=Be(this.z,e.z,t.z),this.w=Be(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=Be(this.x,e,t),this.y=Be(this.y,e,t),this.z=Be(this.z,e,t),this.w=Be(this.w,e,t),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Be(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class Na extends In{constructor(e=1,t=1,n={}){super(),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=1,this.scissor=new Je(0,0,e,t),this.scissorTest=!1,this.viewport=new Je(0,0,e,t);const i={width:e,height:t,depth:1};n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:1006,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1},n);const r=new xt(i,n.mapping,n.wrapS,n.wrapT,n.magFilter,n.minFilter,n.format,n.type,n.anisotropy,n.colorSpace);r.flipY=!1,r.generateMipmaps=n.generateMipmaps,r.internalFormat=n.internalFormat,this.textures=[];const a=n.count;for(let l=0;l<a;l++)this.textures[l]=r.clone(),this.textures[l].isRenderTargetTexture=!0,this.textures[l].renderTarget=this;this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),e!==null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let i=0,r=this.textures.length;i<r;i++)this.textures[i].image.width=e,this.textures[i].image.height=t,this.textures[i].image.depth=n;this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;const i=Object.assign({},e.textures[t].image);this.textures[t].source=new ss(i)}return this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,e.depthTexture!==null&&(this.depthTexture=e.depthTexture.clone()),this.samples=e.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}}class ln extends Na{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}}class tr extends xt{constructor(e=null,t=1,n=1,i=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:i},this.magFilter=1003,this.minFilter=1003,this.wrapR=1001,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}}class Ba extends xt{constructor(e=null,t=1,n=1,i=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:i},this.magFilter=1003,this.minFilter=1003,this.wrapR=1001,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class oi{constructor(e=0,t=0,n=0,i=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=i}static slerpFlat(e,t,n,i,r,a,l){let o=n[i+0],c=n[i+1],h=n[i+2],f=n[i+3];const u=r[a+0],m=r[a+1],g=r[a+2],v=r[a+3];if(l===0){e[t+0]=o,e[t+1]=c,e[t+2]=h,e[t+3]=f;return}if(l===1){e[t+0]=u,e[t+1]=m,e[t+2]=g,e[t+3]=v;return}if(f!==v||o!==u||c!==m||h!==g){let p=1-l;const d=o*u+c*m+h*g+f*v,E=d>=0?1:-1,T=1-d*d;if(T>Number.EPSILON){const P=Math.sqrt(T),A=Math.atan2(P,d*E);p=Math.sin(p*A)/P,l=Math.sin(l*A)/P}const S=l*E;if(o=o*p+u*S,c=c*p+m*S,h=h*p+g*S,f=f*p+v*S,p===1-l){const P=1/Math.sqrt(o*o+c*c+h*h+f*f);o*=P,c*=P,h*=P,f*=P}}e[t]=o,e[t+1]=c,e[t+2]=h,e[t+3]=f}static multiplyQuaternionsFlat(e,t,n,i,r,a){const l=n[i],o=n[i+1],c=n[i+2],h=n[i+3],f=r[a],u=r[a+1],m=r[a+2],g=r[a+3];return e[t]=l*g+h*f+o*m-c*u,e[t+1]=o*g+h*u+c*f-l*m,e[t+2]=c*g+h*m+l*u-o*f,e[t+3]=h*g-l*f-o*u-c*m,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,i){return this._x=e,this._y=t,this._z=n,this._w=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){const n=e._x,i=e._y,r=e._z,a=e._order,l=Math.cos,o=Math.sin,c=l(n/2),h=l(i/2),f=l(r/2),u=o(n/2),m=o(i/2),g=o(r/2);switch(a){case"XYZ":this._x=u*h*f+c*m*g,this._y=c*m*f-u*h*g,this._z=c*h*g+u*m*f,this._w=c*h*f-u*m*g;break;case"YXZ":this._x=u*h*f+c*m*g,this._y=c*m*f-u*h*g,this._z=c*h*g-u*m*f,this._w=c*h*f+u*m*g;break;case"ZXY":this._x=u*h*f-c*m*g,this._y=c*m*f+u*h*g,this._z=c*h*g+u*m*f,this._w=c*h*f-u*m*g;break;case"ZYX":this._x=u*h*f-c*m*g,this._y=c*m*f+u*h*g,this._z=c*h*g-u*m*f,this._w=c*h*f+u*m*g;break;case"YZX":this._x=u*h*f+c*m*g,this._y=c*m*f+u*h*g,this._z=c*h*g-u*m*f,this._w=c*h*f-u*m*g;break;case"XZY":this._x=u*h*f-c*m*g,this._y=c*m*f-u*h*g,this._z=c*h*g+u*m*f,this._w=c*h*f+u*m*g;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){const n=t/2,i=Math.sin(n);return this._x=e.x*i,this._y=e.y*i,this._z=e.z*i,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){const t=e.elements,n=t[0],i=t[4],r=t[8],a=t[1],l=t[5],o=t[9],c=t[2],h=t[6],f=t[10],u=n+l+f;if(u>0){const m=.5/Math.sqrt(u+1);this._w=.25/m,this._x=(h-o)*m,this._y=(r-c)*m,this._z=(a-i)*m}else if(n>l&&n>f){const m=2*Math.sqrt(1+n-l-f);this._w=(h-o)/m,this._x=.25*m,this._y=(i+a)/m,this._z=(r+c)/m}else if(l>f){const m=2*Math.sqrt(1+l-n-f);this._w=(r-c)/m,this._x=(i+a)/m,this._y=.25*m,this._z=(o+h)/m}else{const m=2*Math.sqrt(1+f-n-l);this._w=(a-i)/m,this._x=(r+c)/m,this._y=(o+h)/m,this._z=.25*m}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<Number.EPSILON?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(Be(this.dot(e),-1,1)))}rotateTowards(e,t){const n=this.angleTo(e);if(n===0)return this;const i=Math.min(1,t/n);return this.slerp(e,i),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){const n=e._x,i=e._y,r=e._z,a=e._w,l=t._x,o=t._y,c=t._z,h=t._w;return this._x=n*h+a*l+i*c-r*o,this._y=i*h+a*o+r*l-n*c,this._z=r*h+a*c+n*o-i*l,this._w=a*h-n*l-i*o-r*c,this._onChangeCallback(),this}slerp(e,t){if(t===0)return this;if(t===1)return this.copy(e);const n=this._x,i=this._y,r=this._z,a=this._w;let l=a*e._w+n*e._x+i*e._y+r*e._z;if(l<0?(this._w=-e._w,this._x=-e._x,this._y=-e._y,this._z=-e._z,l=-l):this.copy(e),l>=1)return this._w=a,this._x=n,this._y=i,this._z=r,this;const o=1-l*l;if(o<=Number.EPSILON){const m=1-t;return this._w=m*a+t*this._w,this._x=m*n+t*this._x,this._y=m*i+t*this._y,this._z=m*r+t*this._z,this.normalize(),this}const c=Math.sqrt(o),h=Math.atan2(c,l),f=Math.sin((1-t)*h)/c,u=Math.sin(t*h)/c;return this._w=a*f+this._w*u,this._x=n*f+this._x*u,this._y=i*f+this._y*u,this._z=r*f+this._z*u,this._onChangeCallback(),this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){const e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),i=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(i*Math.sin(e),i*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class I{constructor(e=0,t=0,n=0){I.prototype.isVector3=!0,this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(nr.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(nr.setFromAxisAngle(e,t))}applyMatrix3(e){const t=this.x,n=this.y,i=this.z,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6]*i,this.y=r[1]*t+r[4]*n+r[7]*i,this.z=r[2]*t+r[5]*n+r[8]*i,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){const t=this.x,n=this.y,i=this.z,r=e.elements,a=1/(r[3]*t+r[7]*n+r[11]*i+r[15]);return this.x=(r[0]*t+r[4]*n+r[8]*i+r[12])*a,this.y=(r[1]*t+r[5]*n+r[9]*i+r[13])*a,this.z=(r[2]*t+r[6]*n+r[10]*i+r[14])*a,this}applyQuaternion(e){const t=this.x,n=this.y,i=this.z,r=e.x,a=e.y,l=e.z,o=e.w,c=2*(a*i-l*n),h=2*(l*t-r*i),f=2*(r*n-a*t);return this.x=t+o*c+a*f-l*h,this.y=n+o*h+l*c-r*f,this.z=i+o*f+r*h-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){const t=this.x,n=this.y,i=this.z,r=e.elements;return this.x=r[0]*t+r[4]*n+r[8]*i,this.y=r[1]*t+r[5]*n+r[9]*i,this.z=r[2]*t+r[6]*n+r[10]*i,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=Be(this.x,e.x,t.x),this.y=Be(this.y,e.y,t.y),this.z=Be(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=Be(this.x,e,t),this.y=Be(this.y,e,t),this.z=Be(this.z,e,t),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Be(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){const n=e.x,i=e.y,r=e.z,a=t.x,l=t.y,o=t.z;return this.x=i*o-r*l,this.y=r*a-n*o,this.z=n*l-i*a,this}projectOnVector(e){const t=e.lengthSq();if(t===0)return this.set(0,0,0);const n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return as.copy(this).projectOnVector(e),this.sub(as)}reflect(e){return this.sub(as.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const n=this.dot(e)/t;return Math.acos(Be(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,n=this.y-e.y,i=this.z-e.z;return t*t+n*n+i*i}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){const i=Math.sin(t)*e;return this.x=i*Math.sin(n),this.y=Math.cos(t)*e,this.z=i*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){const t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){const t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),i=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=i,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}const as=new I,nr=new oi;class vn{constructor(e=new I(1/0,1/0,1/0),t=new I(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(kt.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(kt.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){const n=kt.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);const n=e.geometry;if(n!==void 0){const r=n.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0)for(let a=0,l=r.count;a<l;a++)e.isMesh===!0?e.getVertexPosition(a,kt):kt.fromBufferAttribute(r,a),kt.applyMatrix4(e.matrixWorld),this.expandByPoint(kt);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),Si.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Si.copy(n.boundingBox)),Si.applyMatrix4(e.matrixWorld),this.union(Si)}const i=e.children;for(let r=0,a=i.length;r<a;r++)this.expandByObject(i[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,kt),kt.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(li),yi.subVectors(this.max,li),Nn.subVectors(e.a,li),Bn.subVectors(e.b,li),On.subVectors(e.c,li),cn.subVectors(Bn,Nn),hn.subVectors(On,Bn),xn.subVectors(Nn,On);let t=[0,-cn.z,cn.y,0,-hn.z,hn.y,0,-xn.z,xn.y,cn.z,0,-cn.x,hn.z,0,-hn.x,xn.z,0,-xn.x,-cn.y,cn.x,0,-hn.y,hn.x,0,-xn.y,xn.x,0];return!os(t,Nn,Bn,On,yi)||(t=[1,0,0,0,1,0,0,0,1],!os(t,Nn,Bn,On,yi))?!1:(bi.crossVectors(cn,hn),t=[bi.x,bi.y,bi.z],os(t,Nn,Bn,On,yi))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,kt).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(kt).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(Jt[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),Jt[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),Jt[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),Jt[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),Jt[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),Jt[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),Jt[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),Jt[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(Jt),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}}const Jt=[new I,new I,new I,new I,new I,new I,new I,new I],kt=new I,Si=new vn,Nn=new I,Bn=new I,On=new I,cn=new I,hn=new I,xn=new I,li=new I,yi=new I,bi=new I,Mn=new I;function os(s,e,t,n,i){for(let r=0,a=s.length-3;r<=a;r+=3){Mn.fromArray(s,r);const l=i.x*Math.abs(Mn.x)+i.y*Math.abs(Mn.y)+i.z*Math.abs(Mn.z),o=e.dot(Mn),c=t.dot(Mn),h=n.dot(Mn);if(Math.max(-Math.max(o,c,h),Math.min(o,c,h))>l)return!1}return!0}const Oa=new vn,ci=new I,ls=new I;class kn{constructor(e=new I,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){const n=this.center;t!==void 0?n.copy(t):Oa.setFromPoints(e).getCenter(n);let i=0;for(let r=0,a=e.length;r<a;r++)i=Math.max(i,n.distanceToSquared(e[r]));return this.radius=Math.sqrt(i),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){const t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){const n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;ci.subVectors(e,this.center);const t=ci.lengthSq();if(t>this.radius*this.radius){const n=Math.sqrt(t),i=(n-this.radius)*.5;this.center.addScaledVector(ci,i/n),this.radius+=i}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(ls.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(ci.copy(e.center).add(ls)),this.expandByPoint(ci.copy(e.center).sub(ls))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}}const Qt=new I,cs=new I,Ti=new I,dn=new I,hs=new I,Ei=new I,ds=new I;class fs{constructor(e=new I,t=new I(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,Qt)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);const n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){const t=Qt.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(Qt.copy(this.origin).addScaledVector(this.direction,t),Qt.distanceToSquared(e))}distanceSqToSegment(e,t,n,i){cs.copy(e).add(t).multiplyScalar(.5),Ti.copy(t).sub(e).normalize(),dn.copy(this.origin).sub(cs);const r=e.distanceTo(t)*.5,a=-this.direction.dot(Ti),l=dn.dot(this.direction),o=-dn.dot(Ti),c=dn.lengthSq(),h=Math.abs(1-a*a);let f,u,m,g;if(h>0)if(f=a*o-l,u=a*l-o,g=r*h,f>=0)if(u>=-g)if(u<=g){const v=1/h;f*=v,u*=v,m=f*(f+a*u+2*l)+u*(a*f+u+2*o)+c}else u=r,f=Math.max(0,-(a*u+l)),m=-f*f+u*(u+2*o)+c;else u=-r,f=Math.max(0,-(a*u+l)),m=-f*f+u*(u+2*o)+c;else u<=-g?(f=Math.max(0,-(-a*r+l)),u=f>0?-r:Math.min(Math.max(-r,-o),r),m=-f*f+u*(u+2*o)+c):u<=g?(f=0,u=Math.min(Math.max(-r,-o),r),m=u*(u+2*o)+c):(f=Math.max(0,-(a*r+l)),u=f>0?r:Math.min(Math.max(-r,-o),r),m=-f*f+u*(u+2*o)+c);else u=a>0?-r:r,f=Math.max(0,-(a*u+l)),m=-f*f+u*(u+2*o)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,f),i&&i.copy(cs).addScaledVector(Ti,u),m}intersectSphere(e,t){Qt.subVectors(e.center,this.origin);const n=Qt.dot(this.direction),i=Qt.dot(Qt)-n*n,r=e.radius*e.radius;if(i>r)return null;const a=Math.sqrt(r-i),l=n-a,o=n+a;return o<0?null:l<0?this.at(o,t):this.at(l,t)}intersectsSphere(e){return this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){const t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;const n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){const n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){const t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,i,r,a,l,o;const c=1/this.direction.x,h=1/this.direction.y,f=1/this.direction.z,u=this.origin;return c>=0?(n=(e.min.x-u.x)*c,i=(e.max.x-u.x)*c):(n=(e.max.x-u.x)*c,i=(e.min.x-u.x)*c),h>=0?(r=(e.min.y-u.y)*h,a=(e.max.y-u.y)*h):(r=(e.max.y-u.y)*h,a=(e.min.y-u.y)*h),n>a||r>i||((r>n||isNaN(n))&&(n=r),(a<i||isNaN(i))&&(i=a),f>=0?(l=(e.min.z-u.z)*f,o=(e.max.z-u.z)*f):(l=(e.max.z-u.z)*f,o=(e.min.z-u.z)*f),n>o||l>i)||((l>n||n!==n)&&(n=l),(o<i||i!==i)&&(i=o),i<0)?null:this.at(n>=0?n:i,t)}intersectsBox(e){return this.intersectBox(e,Qt)!==null}intersectTriangle(e,t,n,i,r){hs.subVectors(t,e),Ei.subVectors(n,e),ds.crossVectors(hs,Ei);let a=this.direction.dot(ds),l;if(a>0){if(i)return null;l=1}else if(a<0)l=-1,a=-a;else return null;dn.subVectors(this.origin,e);const o=l*this.direction.dot(Ei.crossVectors(dn,Ei));if(o<0)return null;const c=l*this.direction.dot(hs.cross(dn));if(c<0||o+c>a)return null;const h=-l*dn.dot(ds);return h<0?null:this.at(h/a,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class Qe{constructor(e,t,n,i,r,a,l,o,c,h,f,u,m,g,v,p){Qe.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,i,r,a,l,o,c,h,f,u,m,g,v,p)}set(e,t,n,i,r,a,l,o,c,h,f,u,m,g,v,p){const d=this.elements;return d[0]=e,d[4]=t,d[8]=n,d[12]=i,d[1]=r,d[5]=a,d[9]=l,d[13]=o,d[2]=c,d[6]=h,d[10]=f,d[14]=u,d[3]=m,d[7]=g,d[11]=v,d[15]=p,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new Qe().fromArray(this.elements)}copy(e){const t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){const t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){const t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){const t=this.elements,n=e.elements,i=1/zn.setFromMatrixColumn(e,0).length(),r=1/zn.setFromMatrixColumn(e,1).length(),a=1/zn.setFromMatrixColumn(e,2).length();return t[0]=n[0]*i,t[1]=n[1]*i,t[2]=n[2]*i,t[3]=0,t[4]=n[4]*r,t[5]=n[5]*r,t[6]=n[6]*r,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){const t=this.elements,n=e.x,i=e.y,r=e.z,a=Math.cos(n),l=Math.sin(n),o=Math.cos(i),c=Math.sin(i),h=Math.cos(r),f=Math.sin(r);if(e.order==="XYZ"){const u=a*h,m=a*f,g=l*h,v=l*f;t[0]=o*h,t[4]=-o*f,t[8]=c,t[1]=m+g*c,t[5]=u-v*c,t[9]=-l*o,t[2]=v-u*c,t[6]=g+m*c,t[10]=a*o}else if(e.order==="YXZ"){const u=o*h,m=o*f,g=c*h,v=c*f;t[0]=u+v*l,t[4]=g*l-m,t[8]=a*c,t[1]=a*f,t[5]=a*h,t[9]=-l,t[2]=m*l-g,t[6]=v+u*l,t[10]=a*o}else if(e.order==="ZXY"){const u=o*h,m=o*f,g=c*h,v=c*f;t[0]=u-v*l,t[4]=-a*f,t[8]=g+m*l,t[1]=m+g*l,t[5]=a*h,t[9]=v-u*l,t[2]=-a*c,t[6]=l,t[10]=a*o}else if(e.order==="ZYX"){const u=a*h,m=a*f,g=l*h,v=l*f;t[0]=o*h,t[4]=g*c-m,t[8]=u*c+v,t[1]=o*f,t[5]=v*c+u,t[9]=m*c-g,t[2]=-c,t[6]=l*o,t[10]=a*o}else if(e.order==="YZX"){const u=a*o,m=a*c,g=l*o,v=l*c;t[0]=o*h,t[4]=v-u*f,t[8]=g*f+m,t[1]=f,t[5]=a*h,t[9]=-l*h,t[2]=-c*h,t[6]=m*f+g,t[10]=u-v*f}else if(e.order==="XZY"){const u=a*o,m=a*c,g=l*o,v=l*c;t[0]=o*h,t[4]=-f,t[8]=c*h,t[1]=u*f+v,t[5]=a*h,t[9]=m*f-g,t[2]=g*f-m,t[6]=l*h,t[10]=v*f+u}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(ka,e,za)}lookAt(e,t,n){const i=this.elements;return Ct.subVectors(e,t),Ct.lengthSq()===0&&(Ct.z=1),Ct.normalize(),fn.crossVectors(n,Ct),fn.lengthSq()===0&&(Math.abs(n.z)===1?Ct.x+=1e-4:Ct.z+=1e-4,Ct.normalize(),fn.crossVectors(n,Ct)),fn.normalize(),Ai.crossVectors(Ct,fn),i[0]=fn.x,i[4]=Ai.x,i[8]=Ct.x,i[1]=fn.y,i[5]=Ai.y,i[9]=Ct.y,i[2]=fn.z,i[6]=Ai.z,i[10]=Ct.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const n=e.elements,i=t.elements,r=this.elements,a=n[0],l=n[4],o=n[8],c=n[12],h=n[1],f=n[5],u=n[9],m=n[13],g=n[2],v=n[6],p=n[10],d=n[14],E=n[3],T=n[7],S=n[11],P=n[15],A=i[0],R=i[4],U=i[8],y=i[12],M=i[1],C=i[5],G=i[9],N=i[13],z=i[2],K=i[6],X=i[10],Q=i[14],H=i[3],re=i[7],de=i[11],xe=i[15];return r[0]=a*A+l*M+o*z+c*H,r[4]=a*R+l*C+o*K+c*re,r[8]=a*U+l*G+o*X+c*de,r[12]=a*y+l*N+o*Q+c*xe,r[1]=h*A+f*M+u*z+m*H,r[5]=h*R+f*C+u*K+m*re,r[9]=h*U+f*G+u*X+m*de,r[13]=h*y+f*N+u*Q+m*xe,r[2]=g*A+v*M+p*z+d*H,r[6]=g*R+v*C+p*K+d*re,r[10]=g*U+v*G+p*X+d*de,r[14]=g*y+v*N+p*Q+d*xe,r[3]=E*A+T*M+S*z+P*H,r[7]=E*R+T*C+S*K+P*re,r[11]=E*U+T*G+S*X+P*de,r[15]=E*y+T*N+S*Q+P*xe,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){const e=this.elements,t=e[0],n=e[4],i=e[8],r=e[12],a=e[1],l=e[5],o=e[9],c=e[13],h=e[2],f=e[6],u=e[10],m=e[14],g=e[3],v=e[7],p=e[11],d=e[15];return g*(+r*o*f-i*c*f-r*l*u+n*c*u+i*l*m-n*o*m)+v*(+t*o*m-t*c*u+r*a*u-i*a*m+i*c*h-r*o*h)+p*(+t*c*f-t*l*m-r*a*f+n*a*m+r*l*h-n*c*h)+d*(-i*l*h-t*o*f+t*l*u+i*a*f-n*a*u+n*o*h)}transpose(){const e=this.elements;let t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){const i=this.elements;return e.isVector3?(i[12]=e.x,i[13]=e.y,i[14]=e.z):(i[12]=e,i[13]=t,i[14]=n),this}invert(){const e=this.elements,t=e[0],n=e[1],i=e[2],r=e[3],a=e[4],l=e[5],o=e[6],c=e[7],h=e[8],f=e[9],u=e[10],m=e[11],g=e[12],v=e[13],p=e[14],d=e[15],E=f*p*c-v*u*c+v*o*m-l*p*m-f*o*d+l*u*d,T=g*u*c-h*p*c-g*o*m+a*p*m+h*o*d-a*u*d,S=h*v*c-g*f*c+g*l*m-a*v*m-h*l*d+a*f*d,P=g*f*o-h*v*o-g*l*u+a*v*u+h*l*p-a*f*p,A=t*E+n*T+i*S+r*P;if(A===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const R=1/A;return e[0]=E*R,e[1]=(v*u*r-f*p*r-v*i*m+n*p*m+f*i*d-n*u*d)*R,e[2]=(l*p*r-v*o*r+v*i*c-n*p*c-l*i*d+n*o*d)*R,e[3]=(f*o*r-l*u*r-f*i*c+n*u*c+l*i*m-n*o*m)*R,e[4]=T*R,e[5]=(h*p*r-g*u*r+g*i*m-t*p*m-h*i*d+t*u*d)*R,e[6]=(g*o*r-a*p*r-g*i*c+t*p*c+a*i*d-t*o*d)*R,e[7]=(a*u*r-h*o*r+h*i*c-t*u*c-a*i*m+t*o*m)*R,e[8]=S*R,e[9]=(g*f*r-h*v*r-g*n*m+t*v*m+h*n*d-t*f*d)*R,e[10]=(a*v*r-g*l*r+g*n*c-t*v*c-a*n*d+t*l*d)*R,e[11]=(h*l*r-a*f*r-h*n*c+t*f*c+a*n*m-t*l*m)*R,e[12]=P*R,e[13]=(h*v*i-g*f*i+g*n*u-t*v*u-h*n*p+t*f*p)*R,e[14]=(g*l*i-a*v*i-g*n*o+t*v*o+a*n*p-t*l*p)*R,e[15]=(a*f*i-h*l*i+h*n*o-t*f*o-a*n*u+t*l*u)*R,this}scale(e){const t=this.elements,n=e.x,i=e.y,r=e.z;return t[0]*=n,t[4]*=i,t[8]*=r,t[1]*=n,t[5]*=i,t[9]*=r,t[2]*=n,t[6]*=i,t[10]*=r,t[3]*=n,t[7]*=i,t[11]*=r,this}getMaxScaleOnAxis(){const e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],i=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,i))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){const t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){const n=Math.cos(t),i=Math.sin(t),r=1-n,a=e.x,l=e.y,o=e.z,c=r*a,h=r*l;return this.set(c*a+n,c*l-i*o,c*o+i*l,0,c*l+i*o,h*l+n,h*o-i*a,0,c*o-i*l,h*o+i*a,r*o*o+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,i,r,a){return this.set(1,n,r,0,e,1,a,0,t,i,1,0,0,0,0,1),this}compose(e,t,n){const i=this.elements,r=t._x,a=t._y,l=t._z,o=t._w,c=r+r,h=a+a,f=l+l,u=r*c,m=r*h,g=r*f,v=a*h,p=a*f,d=l*f,E=o*c,T=o*h,S=o*f,P=n.x,A=n.y,R=n.z;return i[0]=(1-(v+d))*P,i[1]=(m+S)*P,i[2]=(g-T)*P,i[3]=0,i[4]=(m-S)*A,i[5]=(1-(u+d))*A,i[6]=(p+E)*A,i[7]=0,i[8]=(g+T)*R,i[9]=(p-E)*R,i[10]=(1-(u+v))*R,i[11]=0,i[12]=e.x,i[13]=e.y,i[14]=e.z,i[15]=1,this}decompose(e,t,n){const i=this.elements;let r=zn.set(i[0],i[1],i[2]).length();const a=zn.set(i[4],i[5],i[6]).length(),l=zn.set(i[8],i[9],i[10]).length();this.determinant()<0&&(r=-r),e.x=i[12],e.y=i[13],e.z=i[14],zt.copy(this);const c=1/r,h=1/a,f=1/l;return zt.elements[0]*=c,zt.elements[1]*=c,zt.elements[2]*=c,zt.elements[4]*=h,zt.elements[5]*=h,zt.elements[6]*=h,zt.elements[8]*=f,zt.elements[9]*=f,zt.elements[10]*=f,t.setFromRotationMatrix(zt),n.x=r,n.y=a,n.z=l,this}makePerspective(e,t,n,i,r,a,l=2e3){const o=this.elements,c=2*r/(t-e),h=2*r/(n-i),f=(t+e)/(t-e),u=(n+i)/(n-i);let m,g;if(l===2e3)m=-(a+r)/(a-r),g=-2*a*r/(a-r);else if(l===2001)m=-a/(a-r),g=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+l);return o[0]=c,o[4]=0,o[8]=f,o[12]=0,o[1]=0,o[5]=h,o[9]=u,o[13]=0,o[2]=0,o[6]=0,o[10]=m,o[14]=g,o[3]=0,o[7]=0,o[11]=-1,o[15]=0,this}makeOrthographic(e,t,n,i,r,a,l=2e3){const o=this.elements,c=1/(t-e),h=1/(n-i),f=1/(a-r),u=(t+e)*c,m=(n+i)*h;let g,v;if(l===2e3)g=(a+r)*f,v=-2*f;else if(l===2001)g=r*f,v=-1*f;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+l);return o[0]=2*c,o[4]=0,o[8]=0,o[12]=-u,o[1]=0,o[5]=2*h,o[9]=0,o[13]=-m,o[2]=0,o[6]=0,o[10]=v,o[14]=-g,o[3]=0,o[7]=0,o[11]=0,o[15]=1,this}equals(e){const t=this.elements,n=e.elements;for(let i=0;i<16;i++)if(t[i]!==n[i])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){const n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}}const zn=new I,zt=new Qe,ka=new I(0,0,0),za=new I(1,1,1),fn=new I,Ai=new I,Ct=new I,ir=new Qe,sr=new oi;class jt{constructor(e=0,t=0,n=0,i=jt.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=i}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,i=this._order){return this._x=e,this._y=t,this._z=n,this._order=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){const i=e.elements,r=i[0],a=i[4],l=i[8],o=i[1],c=i[5],h=i[9],f=i[2],u=i[6],m=i[10];switch(t){case"XYZ":this._y=Math.asin(Be(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,m),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(u,c),this._z=0);break;case"YXZ":this._x=Math.asin(-Be(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(l,m),this._z=Math.atan2(o,c)):(this._y=Math.atan2(-f,r),this._z=0);break;case"ZXY":this._x=Math.asin(Be(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(-f,m),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(o,r));break;case"ZYX":this._y=Math.asin(-Be(f,-1,1)),Math.abs(f)<.9999999?(this._x=Math.atan2(u,m),this._z=Math.atan2(o,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(Be(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-f,r)):(this._x=0,this._y=Math.atan2(l,m));break;case"XZY":this._z=Math.asin(-Be(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(u,c),this._y=Math.atan2(l,r)):(this._x=Math.atan2(-h,m),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return ir.makeRotationFromQuaternion(e),this.setFromRotationMatrix(ir,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return sr.setFromEuler(this),this.setFromQuaternion(sr,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}jt.DEFAULT_ORDER="XYZ";class us{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}}let Ga=0;const rr=new I,Gn=new oi,en=new Qe,wi=new I,hi=new I,Ha=new I,Va=new oi,ar=new I(1,0,0),or=new I(0,1,0),lr=new I(0,0,1),cr={type:"added"},Wa={type:"removed"},Hn={type:"childadded",child:null},ps={type:"childremoved",child:null};class dt extends In{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Ga++}),this.uuid=ri(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=dt.DEFAULT_UP.clone();const e=new I,t=new jt,n=new oi,i=new I(1,1,1);function r(){n.setFromEuler(t,!1)}function a(){t.setFromQuaternion(n,void 0,!1)}t._onChange(r),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new Qe},normalMatrix:{value:new Ce}}),this.matrix=new Qe,this.matrixWorld=new Qe,this.matrixAutoUpdate=dt.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=dt.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new us,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return Gn.setFromAxisAngle(e,t),this.quaternion.multiply(Gn),this}rotateOnWorldAxis(e,t){return Gn.setFromAxisAngle(e,t),this.quaternion.premultiply(Gn),this}rotateX(e){return this.rotateOnAxis(ar,e)}rotateY(e){return this.rotateOnAxis(or,e)}rotateZ(e){return this.rotateOnAxis(lr,e)}translateOnAxis(e,t){return rr.copy(e).applyQuaternion(this.quaternion),this.position.add(rr.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(ar,e)}translateY(e){return this.translateOnAxis(or,e)}translateZ(e){return this.translateOnAxis(lr,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(en.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?wi.copy(e):wi.set(e,t,n);const i=this.parent;this.updateWorldMatrix(!0,!1),hi.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?en.lookAt(hi,wi,this.up):en.lookAt(wi,hi,this.up),this.quaternion.setFromRotationMatrix(en),i&&(en.extractRotation(i.matrixWorld),Gn.setFromRotationMatrix(en),this.quaternion.premultiply(Gn.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(cr),Hn.child=e,this.dispatchEvent(Hn),Hn.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}const t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(Wa),ps.child=e,this.dispatchEvent(ps),ps.child=null),this}removeFromParent(){const e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),en.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),en.multiply(e.parent.matrixWorld)),e.applyMatrix4(en),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(cr),Hn.child=e,this.dispatchEvent(Hn),Hn.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,i=this.children.length;n<i;n++){const a=this.children[n].getObjectByProperty(e,t);if(a!==void 0)return a}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);const i=this.children;for(let r=0,a=i.length;r<a;r++)i[r].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(hi,e,Ha),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(hi,Va,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);const t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);const t=this.children;for(let n=0,i=t.length;n<i;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);const t=this.children;for(let n=0,i=t.length;n<i;n++)t[n].traverseVisible(e)}traverseAncestors(e){const t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);const t=this.children;for(let n=0,i=t.length;n<i;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t){const n=this.parent;if(e===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),t===!0){const i=this.children;for(let r=0,a=i.length;r<a;r++)i[r].updateWorldMatrix(!1,!0)}}toJSON(e){const t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});const i={};i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.castShadow===!0&&(i.castShadow=!0),this.receiveShadow===!0&&(i.receiveShadow=!0),this.visible===!1&&(i.visible=!1),this.frustumCulled===!1&&(i.frustumCulled=!1),this.renderOrder!==0&&(i.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(i.userData=this.userData),i.layers=this.layers.mask,i.matrix=this.matrix.toArray(),i.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(i.matrixAutoUpdate=!1),this.isInstancedMesh&&(i.type="InstancedMesh",i.count=this.count,i.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(i.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(i.type="BatchedMesh",i.perObjectFrustumCulled=this.perObjectFrustumCulled,i.sortObjects=this.sortObjects,i.drawRanges=this._drawRanges,i.reservedRanges=this._reservedRanges,i.visibility=this._visibility,i.active=this._active,i.bounds=this._bounds.map(l=>({boxInitialized:l.boxInitialized,boxMin:l.box.min.toArray(),boxMax:l.box.max.toArray(),sphereInitialized:l.sphereInitialized,sphereRadius:l.sphere.radius,sphereCenter:l.sphere.center.toArray()})),i.maxInstanceCount=this._maxInstanceCount,i.maxVertexCount=this._maxVertexCount,i.maxIndexCount=this._maxIndexCount,i.geometryInitialized=this._geometryInitialized,i.geometryCount=this._geometryCount,i.matricesTexture=this._matricesTexture.toJSON(e),this._colorsTexture!==null&&(i.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(i.boundingSphere={center:i.boundingSphere.center.toArray(),radius:i.boundingSphere.radius}),this.boundingBox!==null&&(i.boundingBox={min:i.boundingBox.min.toArray(),max:i.boundingBox.max.toArray()}));function r(l,o){return l[o.uuid]===void 0&&(l[o.uuid]=o.toJSON(e)),o.uuid}if(this.isScene)this.background&&(this.background.isColor?i.background=this.background.toJSON():this.background.isTexture&&(i.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(i.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){i.geometry=r(e.geometries,this.geometry);const l=this.geometry.parameters;if(l!==void 0&&l.shapes!==void 0){const o=l.shapes;if(Array.isArray(o))for(let c=0,h=o.length;c<h;c++){const f=o[c];r(e.shapes,f)}else r(e.shapes,o)}}if(this.isSkinnedMesh&&(i.bindMode=this.bindMode,i.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),i.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const l=[];for(let o=0,c=this.material.length;o<c;o++)l.push(r(e.materials,this.material[o]));i.material=l}else i.material=r(e.materials,this.material);if(this.children.length>0){i.children=[];for(let l=0;l<this.children.length;l++)i.children.push(this.children[l].toJSON(e).object)}if(this.animations.length>0){i.animations=[];for(let l=0;l<this.animations.length;l++){const o=this.animations[l];i.animations.push(r(e.animations,o))}}if(t){const l=a(e.geometries),o=a(e.materials),c=a(e.textures),h=a(e.images),f=a(e.shapes),u=a(e.skeletons),m=a(e.animations),g=a(e.nodes);l.length>0&&(n.geometries=l),o.length>0&&(n.materials=o),c.length>0&&(n.textures=c),h.length>0&&(n.images=h),f.length>0&&(n.shapes=f),u.length>0&&(n.skeletons=u),m.length>0&&(n.animations=m),g.length>0&&(n.nodes=g)}return n.object=i,n;function a(l){const o=[];for(const c in l){const h=l[c];delete h.metadata,o.push(h)}return o}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){const i=e.children[n];this.add(i.clone())}return this}}dt.DEFAULT_UP=new I(0,1,0),dt.DEFAULT_MATRIX_AUTO_UPDATE=!0,dt.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;const Gt=new I,tn=new I,ms=new I,nn=new I,Vn=new I,Wn=new I,hr=new I,gs=new I,_s=new I,vs=new I,xs=new Je,Ms=new Je,Ss=new Je;class Ht{constructor(e=new I,t=new I,n=new I){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,i){i.subVectors(n,t),Gt.subVectors(e,t),i.cross(Gt);const r=i.lengthSq();return r>0?i.multiplyScalar(1/Math.sqrt(r)):i.set(0,0,0)}static getBarycoord(e,t,n,i,r){Gt.subVectors(i,t),tn.subVectors(n,t),ms.subVectors(e,t);const a=Gt.dot(Gt),l=Gt.dot(tn),o=Gt.dot(ms),c=tn.dot(tn),h=tn.dot(ms),f=a*c-l*l;if(f===0)return r.set(0,0,0),null;const u=1/f,m=(c*o-l*h)*u,g=(a*h-l*o)*u;return r.set(1-m-g,g,m)}static containsPoint(e,t,n,i){return this.getBarycoord(e,t,n,i,nn)===null?!1:nn.x>=0&&nn.y>=0&&nn.x+nn.y<=1}static getInterpolation(e,t,n,i,r,a,l,o){return this.getBarycoord(e,t,n,i,nn)===null?(o.x=0,o.y=0,"z"in o&&(o.z=0),"w"in o&&(o.w=0),null):(o.setScalar(0),o.addScaledVector(r,nn.x),o.addScaledVector(a,nn.y),o.addScaledVector(l,nn.z),o)}static getInterpolatedAttribute(e,t,n,i,r,a){return xs.setScalar(0),Ms.setScalar(0),Ss.setScalar(0),xs.fromBufferAttribute(e,t),Ms.fromBufferAttribute(e,n),Ss.fromBufferAttribute(e,i),a.setScalar(0),a.addScaledVector(xs,r.x),a.addScaledVector(Ms,r.y),a.addScaledVector(Ss,r.z),a}static isFrontFacing(e,t,n,i){return Gt.subVectors(n,t),tn.subVectors(e,t),Gt.cross(tn).dot(i)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,i){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[i]),this}setFromAttributeAndIndices(e,t,n,i){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,i),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return Gt.subVectors(this.c,this.b),tn.subVectors(this.a,this.b),Gt.cross(tn).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(.3333333333333333)}getNormal(e){return Ht.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return Ht.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,n,i,r){return Ht.getInterpolation(e,this.a,this.b,this.c,t,n,i,r)}containsPoint(e){return Ht.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return Ht.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){const n=this.a,i=this.b,r=this.c;let a,l;Vn.subVectors(i,n),Wn.subVectors(r,n),gs.subVectors(e,n);const o=Vn.dot(gs),c=Wn.dot(gs);if(o<=0&&c<=0)return t.copy(n);_s.subVectors(e,i);const h=Vn.dot(_s),f=Wn.dot(_s);if(h>=0&&f<=h)return t.copy(i);const u=o*f-h*c;if(u<=0&&o>=0&&h<=0)return a=o/(o-h),t.copy(n).addScaledVector(Vn,a);vs.subVectors(e,r);const m=Vn.dot(vs),g=Wn.dot(vs);if(g>=0&&m<=g)return t.copy(r);const v=m*c-o*g;if(v<=0&&c>=0&&g<=0)return l=c/(c-g),t.copy(n).addScaledVector(Wn,l);const p=h*g-m*f;if(p<=0&&f-h>=0&&m-g>=0)return hr.subVectors(r,i),l=(f-h)/(f-h+(m-g)),t.copy(i).addScaledVector(hr,l);const d=1/(p+v+u);return a=v*d,l=u*d,t.copy(n).addScaledVector(Vn,a).addScaledVector(Wn,l)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}}const dr={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},un={h:0,s:0,l:0},Ri={h:0,s:0,l:0};function ys(s,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<.16666666666666666?s+(e-s)*6*t:t<.5?e:t<.6666666666666666?s+(e-s)*6*(.6666666666666666-t):s}class De{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){const i=e;i&&i.isColor?this.copy(i):typeof i=="number"?this.setHex(i):typeof i=="string"&&this.setStyle(i)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=Et){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,Xe.toWorkingColorSpace(this,t),this}setRGB(e,t,n,i=Xe.workingColorSpace){return this.r=e,this.g=t,this.b=n,Xe.toWorkingColorSpace(this,i),this}setHSL(e,t,n,i=Xe.workingColorSpace){if(e=wa(e,1),t=Be(t,0,1),n=Be(n,0,1),t===0)this.r=this.g=this.b=n;else{const r=n<=.5?n*(1+t):n+t-n*t,a=2*n-r;this.r=ys(a,r,e+.3333333333333333),this.g=ys(a,r,e),this.b=ys(a,r,e-.3333333333333333)}return Xe.toWorkingColorSpace(this,i),this}setStyle(e,t=Et){function n(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+e+" will be ignored.")}let i;if(i=/^(\w+)\(([^\)]*)\)/.exec(e)){let r;const a=i[1],l=i[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(l))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(l))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,t);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(l))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:console.warn("THREE.Color: Unknown color model "+e)}}else if(i=/^\#([A-Fa-f\d]+)$/.exec(e)){const r=i[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(a===6)return this.setHex(parseInt(r,16),t);console.warn("THREE.Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=Et){const n=dr[e.toLowerCase()];return n!==void 0?this.setHex(n,t):console.warn("THREE.Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=Zt(e.r),this.g=Zt(e.g),this.b=Zt(e.b),this}copyLinearToSRGB(e){return this.r=Fn(e.r),this.g=Fn(e.g),this.b=Fn(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=Et){return Xe.fromWorkingColorSpace(Mt.copy(this),e),Math.round(Be(Mt.r*255,0,255))*65536+Math.round(Be(Mt.g*255,0,255))*256+Math.round(Be(Mt.b*255,0,255))}getHexString(e=Et){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=Xe.workingColorSpace){Xe.fromWorkingColorSpace(Mt.copy(this),t);const n=Mt.r,i=Mt.g,r=Mt.b,a=Math.max(n,i,r),l=Math.min(n,i,r);let o,c;const h=(l+a)/2;if(l===a)o=0,c=0;else{const f=a-l;switch(c=h<=.5?f/(a+l):f/(2-a-l),a){case n:o=(i-r)/f+(i<r?6:0);break;case i:o=(r-n)/f+2;break;case r:o=(n-i)/f+4;break}o/=6}return e.h=o,e.s=c,e.l=h,e}getRGB(e,t=Xe.workingColorSpace){return Xe.fromWorkingColorSpace(Mt.copy(this),t),e.r=Mt.r,e.g=Mt.g,e.b=Mt.b,e}getStyle(e=Et){Xe.fromWorkingColorSpace(Mt.copy(this),e);const t=Mt.r,n=Mt.g,i=Mt.b;return e!==Et?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${i.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(i*255)})`}offsetHSL(e,t,n){return this.getHSL(un),this.setHSL(un.h+e,un.s+t,un.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(un),e.getHSL(Ri);const n=ns(un.h,Ri.h,t),i=ns(un.s,Ri.s,t),r=ns(un.l,Ri.l,t);return this.setHSL(n,i,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){const t=this.r,n=this.g,i=this.b,r=e.elements;return this.r=r[0]*t+r[3]*n+r[6]*i,this.g=r[1]*t+r[4]*n+r[7]*i,this.b=r[2]*t+r[5]*n+r[8]*i,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const Mt=new De;De.NAMES=dr;let Xa=0;class Xn extends In{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Xa++}),this.uuid=ri(),this.name="",this.type="Material",this.blending=1,this.side=0,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=204,this.blendDst=205,this.blendEquation=100,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new De(0,0,0),this.blendAlpha=0,this.depthFunc=3,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=519,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=7680,this.stencilZFail=7680,this.stencilZPass=7680,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(const t in e){const n=e[t];if(n===void 0){console.warn(`THREE.Material: parameter '${t}' has value of undefined.`);continue}const i=this[t];if(i===void 0){console.warn(`THREE.Material: '${t}' is not a property of THREE.${this.type}.`);continue}i&&i.isColor?i.set(n):i&&i.isVector3&&n&&n.isVector3?i.copy(n):this[t]=n}}toJSON(e){const t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});const n={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==1&&(n.blending=this.blending),this.side!==0&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==204&&(n.blendSrc=this.blendSrc),this.blendDst!==205&&(n.blendDst=this.blendDst),this.blendEquation!==100&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==3&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==519&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==7680&&(n.stencilFail=this.stencilFail),this.stencilZFail!==7680&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==7680&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function i(r){const a=[];for(const l in r){const o=r[l];delete o.metadata,a.push(o)}return a}if(t){const r=i(e.textures),a=i(e.images);r.length>0&&(n.textures=r),a.length>0&&(n.images=a)}return n}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;const t=e.clippingPlanes;let n=null;if(t!==null){const i=t.length;n=new Array(i);for(let r=0;r!==i;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}onBuild(){console.warn("Material: onBuild() has been removed.")}}class Vt extends Xn{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new De(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new jt,this.combine=0,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}}const ct=new I,Ci=new Oe;let $a=0;class Wt{constructor(e,t,n=!1){if(Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:$a++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=35044,this.updateRanges=[],this.gpuType=1015,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let i=0,r=this.itemSize;i<r;i++)this.array[e+i]=t.array[n+i];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)Ci.fromBufferAttribute(this,t),Ci.applyMatrix3(e),this.setXY(t,Ci.x,Ci.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)ct.fromBufferAttribute(this,t),ct.applyMatrix3(e),this.setXYZ(t,ct.x,ct.y,ct.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)ct.fromBufferAttribute(this,t),ct.applyMatrix4(e),this.setXYZ(t,ct.x,ct.y,ct.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)ct.fromBufferAttribute(this,t),ct.applyNormalMatrix(e),this.setXYZ(t,ct.x,ct.y,ct.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)ct.fromBufferAttribute(this,t),ct.transformDirection(e),this.setXYZ(t,ct.x,ct.y,ct.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=ai(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=At(n,this.array)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=ai(t,this.array)),t}setX(e,t){return this.normalized&&(t=At(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=ai(t,this.array)),t}setY(e,t){return this.normalized&&(t=At(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=ai(t,this.array)),t}setZ(e,t){return this.normalized&&(t=At(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=ai(t,this.array)),t}setW(e,t){return this.normalized&&(t=At(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=At(t,this.array),n=At(n,this.array)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,i){return e*=this.itemSize,this.normalized&&(t=At(t,this.array),n=At(n,this.array),i=At(i,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=i,this}setXYZW(e,t,n,i,r){return e*=this.itemSize,this.normalized&&(t=At(t,this.array),n=At(n,this.array),i=At(i,this.array),r=At(r,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=i,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(e.name=this.name),this.usage!==35044&&(e.usage=this.usage),e}}class fr extends Wt{constructor(e,t,n){super(new Uint16Array(e),t,n)}}class ur extends Wt{constructor(e,t,n){super(new Uint32Array(e),t,n)}}class wt extends Wt{constructor(e,t,n){super(new Float32Array(e),t,n)}}let qa=0;const Ft=new Qe,bs=new dt,$n=new I,Pt=new vn,di=new vn,pt=new I;class Xt extends In{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:qa++}),this.uuid=ri(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(Zs(e)?ur:fr)(e,1):this.index=e,this}setIndirect(e){return this.indirect=e,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){const t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);const n=this.attributes.normal;if(n!==void 0){const r=new Ce().getNormalMatrix(e);n.applyNormalMatrix(r),n.needsUpdate=!0}const i=this.attributes.tangent;return i!==void 0&&(i.transformDirection(e),i.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(e){return Ft.makeRotationFromQuaternion(e),this.applyMatrix4(Ft),this}rotateX(e){return Ft.makeRotationX(e),this.applyMatrix4(Ft),this}rotateY(e){return Ft.makeRotationY(e),this.applyMatrix4(Ft),this}rotateZ(e){return Ft.makeRotationZ(e),this.applyMatrix4(Ft),this}translate(e,t,n){return Ft.makeTranslation(e,t,n),this.applyMatrix4(Ft),this}scale(e,t,n){return Ft.makeScale(e,t,n),this.applyMatrix4(Ft),this}lookAt(e){return bs.lookAt(e),bs.updateMatrix(),this.applyMatrix4(bs.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter($n).negate(),this.translate($n.x,$n.y,$n.z),this}setFromPoints(e){const t=this.getAttribute("position");if(t===void 0){const n=[];for(let i=0,r=e.length;i<r;i++){const a=e[i];n.push(a.x,a.y,a.z||0)}this.setAttribute("position",new wt(n,3))}else{const n=Math.min(e.length,t.count);for(let i=0;i<n;i++){const r=e[i];t.setXYZ(i,r.x,r.y,r.z||0)}e.length>t.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new vn);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new I(-1/0,-1/0,-1/0),new I(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,i=t.length;n<i;n++){const r=t[n];Pt.setFromBufferAttribute(r),this.morphTargetsRelative?(pt.addVectors(this.boundingBox.min,Pt.min),this.boundingBox.expandByPoint(pt),pt.addVectors(this.boundingBox.max,Pt.max),this.boundingBox.expandByPoint(pt)):(this.boundingBox.expandByPoint(Pt.min),this.boundingBox.expandByPoint(Pt.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new kn);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new I,1/0);return}if(e){const n=this.boundingSphere.center;if(Pt.setFromBufferAttribute(e),t)for(let r=0,a=t.length;r<a;r++){const l=t[r];di.setFromBufferAttribute(l),this.morphTargetsRelative?(pt.addVectors(Pt.min,di.min),Pt.expandByPoint(pt),pt.addVectors(Pt.max,di.max),Pt.expandByPoint(pt)):(Pt.expandByPoint(di.min),Pt.expandByPoint(di.max))}Pt.getCenter(n);let i=0;for(let r=0,a=e.count;r<a;r++)pt.fromBufferAttribute(e,r),i=Math.max(i,n.distanceToSquared(pt));if(t)for(let r=0,a=t.length;r<a;r++){const l=t[r],o=this.morphTargetsRelative;for(let c=0,h=l.count;c<h;c++)pt.fromBufferAttribute(l,c),o&&($n.fromBufferAttribute(e,c),pt.add($n)),i=Math.max(i,n.distanceToSquared(pt))}this.boundingSphere.radius=Math.sqrt(i),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const n=t.position,i=t.normal,r=t.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new Wt(new Float32Array(4*n.count),4));const a=this.getAttribute("tangent"),l=[],o=[];for(let U=0;U<n.count;U++)l[U]=new I,o[U]=new I;const c=new I,h=new I,f=new I,u=new Oe,m=new Oe,g=new Oe,v=new I,p=new I;function d(U,y,M){c.fromBufferAttribute(n,U),h.fromBufferAttribute(n,y),f.fromBufferAttribute(n,M),u.fromBufferAttribute(r,U),m.fromBufferAttribute(r,y),g.fromBufferAttribute(r,M),h.sub(c),f.sub(c),m.sub(u),g.sub(u);const C=1/(m.x*g.y-g.x*m.y);isFinite(C)&&(v.copy(h).multiplyScalar(g.y).addScaledVector(f,-m.y).multiplyScalar(C),p.copy(f).multiplyScalar(m.x).addScaledVector(h,-g.x).multiplyScalar(C),l[U].add(v),l[y].add(v),l[M].add(v),o[U].add(p),o[y].add(p),o[M].add(p))}let E=this.groups;E.length===0&&(E=[{start:0,count:e.count}]);for(let U=0,y=E.length;U<y;++U){const M=E[U],C=M.start,G=M.count;for(let N=C,z=C+G;N<z;N+=3)d(e.getX(N+0),e.getX(N+1),e.getX(N+2))}const T=new I,S=new I,P=new I,A=new I;function R(U){P.fromBufferAttribute(i,U),A.copy(P);const y=l[U];T.copy(y),T.sub(P.multiplyScalar(P.dot(y))).normalize(),S.crossVectors(A,y);const C=S.dot(o[U])<0?-1:1;a.setXYZW(U,T.x,T.y,T.z,C)}for(let U=0,y=E.length;U<y;++U){const M=E[U],C=M.start,G=M.count;for(let N=C,z=C+G;N<z;N+=3)R(e.getX(N+0)),R(e.getX(N+1)),R(e.getX(N+2))}}computeVertexNormals(){const e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new Wt(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let u=0,m=n.count;u<m;u++)n.setXYZ(u,0,0,0);const i=new I,r=new I,a=new I,l=new I,o=new I,c=new I,h=new I,f=new I;if(e)for(let u=0,m=e.count;u<m;u+=3){const g=e.getX(u+0),v=e.getX(u+1),p=e.getX(u+2);i.fromBufferAttribute(t,g),r.fromBufferAttribute(t,v),a.fromBufferAttribute(t,p),h.subVectors(a,r),f.subVectors(i,r),h.cross(f),l.fromBufferAttribute(n,g),o.fromBufferAttribute(n,v),c.fromBufferAttribute(n,p),l.add(h),o.add(h),c.add(h),n.setXYZ(g,l.x,l.y,l.z),n.setXYZ(v,o.x,o.y,o.z),n.setXYZ(p,c.x,c.y,c.z)}else for(let u=0,m=t.count;u<m;u+=3)i.fromBufferAttribute(t,u+0),r.fromBufferAttribute(t,u+1),a.fromBufferAttribute(t,u+2),h.subVectors(a,r),f.subVectors(i,r),h.cross(f),n.setXYZ(u+0,h.x,h.y,h.z),n.setXYZ(u+1,h.x,h.y,h.z),n.setXYZ(u+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){const e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)pt.fromBufferAttribute(e,t),pt.normalize(),e.setXYZ(t,pt.x,pt.y,pt.z)}toNonIndexed(){function e(l,o){const c=l.array,h=l.itemSize,f=l.normalized,u=new c.constructor(o.length*h);let m=0,g=0;for(let v=0,p=o.length;v<p;v++){l.isInterleavedBufferAttribute?m=o[v]*l.data.stride+l.offset:m=o[v]*h;for(let d=0;d<h;d++)u[g++]=c[m++]}return new Wt(u,h,f)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const t=new Xt,n=this.index.array,i=this.attributes;for(const l in i){const o=i[l],c=e(o,n);t.setAttribute(l,c)}const r=this.morphAttributes;for(const l in r){const o=[],c=r[l];for(let h=0,f=c.length;h<f;h++){const u=c[h],m=e(u,n);o.push(m)}t.morphAttributes[l]=o}t.morphTargetsRelative=this.morphTargetsRelative;const a=this.groups;for(let l=0,o=a.length;l<o;l++){const c=a[l];t.addGroup(c.start,c.count,c.materialIndex)}return t}toJSON(){const e={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.type,this.name!==""&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0){const o=this.parameters;for(const c in o)o[c]!==void 0&&(e[c]=o[c]);return e}e.data={attributes:{}};const t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});const n=this.attributes;for(const o in n){const c=n[o];e.data.attributes[o]=c.toJSON(e.data)}const i={};let r=!1;for(const o in this.morphAttributes){const c=this.morphAttributes[o],h=[];for(let f=0,u=c.length;f<u;f++){const m=c[f];h.push(m.toJSON(e.data))}h.length>0&&(i[o]=h,r=!0)}r&&(e.data.morphAttributes=i,e.data.morphTargetsRelative=this.morphTargetsRelative);const a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));const l=this.boundingSphere;return l!==null&&(e.data.boundingSphere={center:l.center.toArray(),radius:l.radius}),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const t={};this.name=e.name;const n=e.index;n!==null&&this.setIndex(n.clone(t));const i=e.attributes;for(const c in i){const h=i[c];this.setAttribute(c,h.clone(t))}const r=e.morphAttributes;for(const c in r){const h=[],f=r[c];for(let u=0,m=f.length;u<m;u++)h.push(f[u].clone(t));this.morphAttributes[c]=h}this.morphTargetsRelative=e.morphTargetsRelative;const a=e.groups;for(let c=0,h=a.length;c<h;c++){const f=a[c];this.addGroup(f.start,f.count,f.materialIndex)}const l=e.boundingBox;l!==null&&(this.boundingBox=l.clone());const o=e.boundingSphere;return o!==null&&(this.boundingSphere=o.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}}const pr=new Qe,Sn=new fs,Pi=new kn,mr=new I,Di=new I,Li=new I,Ii=new I,Ts=new I,Fi=new I,gr=new I,Ui=new I;class Ue extends dt{constructor(e=new Xt,t=new Vt){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){const t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){const i=t[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=i.length;r<a;r++){const l=i[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[l]=r}}}}getVertexPosition(e,t){const n=this.geometry,i=n.attributes.position,r=n.morphAttributes.position,a=n.morphTargetsRelative;t.fromBufferAttribute(i,e);const l=this.morphTargetInfluences;if(r&&l){Fi.set(0,0,0);for(let o=0,c=r.length;o<c;o++){const h=l[o],f=r[o];h!==0&&(Ts.fromBufferAttribute(f,e),a?Fi.addScaledVector(Ts,h):Fi.addScaledVector(Ts.sub(t),h))}t.add(Fi)}return t}raycast(e,t){const n=this.geometry,i=this.material,r=this.matrixWorld;i!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Pi.copy(n.boundingSphere),Pi.applyMatrix4(r),Sn.copy(e.ray).recast(e.near),!(Pi.containsPoint(Sn.origin)===!1&&(Sn.intersectSphere(Pi,mr)===null||Sn.origin.distanceToSquared(mr)>(e.far-e.near)**2))&&(pr.copy(r).invert(),Sn.copy(e.ray).applyMatrix4(pr),!(n.boundingBox!==null&&Sn.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,Sn)))}_computeIntersections(e,t,n){let i;const r=this.geometry,a=this.material,l=r.index,o=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,f=r.attributes.normal,u=r.groups,m=r.drawRange;if(l!==null)if(Array.isArray(a))for(let g=0,v=u.length;g<v;g++){const p=u[g],d=a[p.materialIndex],E=Math.max(p.start,m.start),T=Math.min(l.count,Math.min(p.start+p.count,m.start+m.count));for(let S=E,P=T;S<P;S+=3){const A=l.getX(S),R=l.getX(S+1),U=l.getX(S+2);i=Ni(this,d,e,n,c,h,f,A,R,U),i&&(i.faceIndex=Math.floor(S/3),i.face.materialIndex=p.materialIndex,t.push(i))}}else{const g=Math.max(0,m.start),v=Math.min(l.count,m.start+m.count);for(let p=g,d=v;p<d;p+=3){const E=l.getX(p),T=l.getX(p+1),S=l.getX(p+2);i=Ni(this,a,e,n,c,h,f,E,T,S),i&&(i.faceIndex=Math.floor(p/3),t.push(i))}}else if(o!==void 0)if(Array.isArray(a))for(let g=0,v=u.length;g<v;g++){const p=u[g],d=a[p.materialIndex],E=Math.max(p.start,m.start),T=Math.min(o.count,Math.min(p.start+p.count,m.start+m.count));for(let S=E,P=T;S<P;S+=3){const A=S,R=S+1,U=S+2;i=Ni(this,d,e,n,c,h,f,A,R,U),i&&(i.faceIndex=Math.floor(S/3),i.face.materialIndex=p.materialIndex,t.push(i))}}else{const g=Math.max(0,m.start),v=Math.min(o.count,m.start+m.count);for(let p=g,d=v;p<d;p+=3){const E=p,T=p+1,S=p+2;i=Ni(this,a,e,n,c,h,f,E,T,S),i&&(i.faceIndex=Math.floor(p/3),t.push(i))}}}}function Ya(s,e,t,n,i,r,a,l){let o;if(e.side===1?o=n.intersectTriangle(a,r,i,!0,l):o=n.intersectTriangle(i,r,a,e.side===0,l),o===null)return null;Ui.copy(l),Ui.applyMatrix4(s.matrixWorld);const c=t.ray.origin.distanceTo(Ui);return c<t.near||c>t.far?null:{distance:c,point:Ui.clone(),object:s}}function Ni(s,e,t,n,i,r,a,l,o,c){s.getVertexPosition(l,Di),s.getVertexPosition(o,Li),s.getVertexPosition(c,Ii);const h=Ya(s,e,t,n,Di,Li,Ii,gr);if(h){const f=new I;Ht.getBarycoord(gr,Di,Li,Ii,f),i&&(h.uv=Ht.getInterpolatedAttribute(i,l,o,c,f,new Oe)),r&&(h.uv1=Ht.getInterpolatedAttribute(r,l,o,c,f,new Oe)),a&&(h.normal=Ht.getInterpolatedAttribute(a,l,o,c,f,new I),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));const u={a:l,b:o,c,normal:new I,materialIndex:0};Ht.getNormal(Di,Li,Ii,u.normal),h.face=u,h.barycoord=f}return h}class mt extends Xt{constructor(e=1,t=1,n=1,i=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:i,heightSegments:r,depthSegments:a};const l=this;i=Math.floor(i),r=Math.floor(r),a=Math.floor(a);const o=[],c=[],h=[],f=[];let u=0,m=0;g("z","y","x",-1,-1,n,t,e,a,r,0),g("z","y","x",1,-1,n,t,-e,a,r,1),g("x","z","y",1,1,e,n,t,i,a,2),g("x","z","y",1,-1,e,n,-t,i,a,3),g("x","y","z",1,-1,e,t,n,i,r,4),g("x","y","z",-1,-1,e,t,-n,i,r,5),this.setIndex(o),this.setAttribute("position",new wt(c,3)),this.setAttribute("normal",new wt(h,3)),this.setAttribute("uv",new wt(f,2));function g(v,p,d,E,T,S,P,A,R,U,y){const M=S/R,C=P/U,G=S/2,N=P/2,z=A/2,K=R+1,X=U+1;let Q=0,H=0;const re=new I;for(let de=0;de<X;de++){const xe=de*C-N;for(let Ne=0;Ne<K;Ne++){const et=Ne*M-G;re[v]=et*E,re[p]=xe*T,re[d]=z,c.push(re.x,re.y,re.z),re[v]=0,re[p]=0,re[d]=A>0?1:-1,h.push(re.x,re.y,re.z),f.push(Ne/R),f.push(1-de/U),Q+=1}}for(let de=0;de<U;de++)for(let xe=0;xe<R;xe++){const Ne=u+xe+K*de,et=u+xe+K*(de+1),q=u+(xe+1)+K*(de+1),te=u+(xe+1)+K*de;o.push(Ne,et,te),o.push(et,q,te),H+=6}l.addGroup(m,H,y),m+=H,u+=Q}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new mt(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}}function qn(s){const e={};for(const t in s){e[t]={};for(const n in s[t]){const i=s[t][n];i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)?i.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=i.clone():Array.isArray(i)?e[t][n]=i.slice():e[t][n]=i}}return e}function bt(s){const e={};for(let t=0;t<s.length;t++){const n=qn(s[t]);for(const i in n)e[i]=n[i]}return e}function ja(s){const e=[];for(let t=0;t<s.length;t++)e.push(s[t].clone());return e}function _r(s){const e=s.getRenderTarget();return e===null?s.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:Xe.workingColorSpace}const Ka={clone:qn,merge:bt};var Za=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Ja=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class sn extends Xn{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Za,this.fragmentShader=Ja,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=qn(e.uniforms),this.uniformsGroups=ja(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this}toJSON(e){const t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(const i in this.uniforms){const a=this.uniforms[i].value;a&&a.isTexture?t.uniforms[i]={type:"t",value:a.toJSON(e).uuid}:a&&a.isColor?t.uniforms[i]={type:"c",value:a.getHex()}:a&&a.isVector2?t.uniforms[i]={type:"v2",value:a.toArray()}:a&&a.isVector3?t.uniforms[i]={type:"v3",value:a.toArray()}:a&&a.isVector4?t.uniforms[i]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?t.uniforms[i]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?t.uniforms[i]={type:"m4",value:a.toArray()}:t.uniforms[i]={value:a}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;const n={};for(const i in this.extensions)this.extensions[i]===!0&&(n[i]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}}class vr extends dt{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Qe,this.projectionMatrix=new Qe,this.projectionMatrixInverse=new Qe,this.coordinateSystem=2e3}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(e,t){super.updateWorldMatrix(e,t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}}const pn=new I,xr=new Oe,Mr=new Oe;class Dt extends vr{constructor(e=50,t=1,n=.1,i=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=i,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){const t=.5*this.getFilmHeight()/e;this.fov=ts*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){const e=Math.tan(es*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return ts*2*Math.atan(Math.tan(es*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){pn.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(pn.x,pn.y).multiplyScalar(-e/pn.z),pn.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(pn.x,pn.y).multiplyScalar(-e/pn.z)}getViewSize(e,t){return this.getViewBounds(e,xr,Mr),t.subVectors(Mr,xr)}setViewOffset(e,t,n,i,r,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=i,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=this.near;let t=e*Math.tan(es*.5*this.fov)/this.zoom,n=2*t,i=this.aspect*n,r=-.5*i;const a=this.view;if(this.view!==null&&this.view.enabled){const o=a.fullWidth,c=a.fullHeight;r+=a.offsetX*i/o,t-=a.offsetY*n/c,i*=a.width/o,n*=a.height/c}const l=this.filmOffset;l!==0&&(r+=e*l/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+i,t,t-n,e,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}}const Yn=-90,jn=1;class Qa extends dt{constructor(e,t,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;const i=new Dt(Yn,jn,e,t);i.layers=this.layers,this.add(i);const r=new Dt(Yn,jn,e,t);r.layers=this.layers,this.add(r);const a=new Dt(Yn,jn,e,t);a.layers=this.layers,this.add(a);const l=new Dt(Yn,jn,e,t);l.layers=this.layers,this.add(l);const o=new Dt(Yn,jn,e,t);o.layers=this.layers,this.add(o);const c=new Dt(Yn,jn,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){const e=this.coordinateSystem,t=this.children.concat(),[n,i,r,a,l,o]=t;for(const c of t)this.remove(c);if(e===2e3)n.up.set(0,1,0),n.lookAt(1,0,0),i.up.set(0,1,0),i.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),l.up.set(0,1,0),l.lookAt(0,0,1),o.up.set(0,1,0),o.lookAt(0,0,-1);else if(e===2001)n.up.set(0,-1,0),n.lookAt(-1,0,0),i.up.set(0,-1,0),i.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),l.up.set(0,-1,0),l.lookAt(0,0,1),o.up.set(0,-1,0),o.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(const c of t)this.add(c),c.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();const{renderTarget:n,activeMipmapLevel:i}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());const[r,a,l,o,c,h]=this.children,f=e.getRenderTarget(),u=e.getActiveCubeFace(),m=e.getActiveMipmapLevel(),g=e.xr.enabled;e.xr.enabled=!1;const v=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,e.setRenderTarget(n,0,i),e.render(t,r),e.setRenderTarget(n,1,i),e.render(t,a),e.setRenderTarget(n,2,i),e.render(t,l),e.setRenderTarget(n,3,i),e.render(t,o),e.setRenderTarget(n,4,i),e.render(t,c),n.texture.generateMipmaps=v,e.setRenderTarget(n,5,i),e.render(t,h),e.setRenderTarget(f,u,m),e.xr.enabled=g,n.texture.needsPMREMUpdate=!0}}class Sr extends xt{constructor(e,t,n,i,r,a,l,o,c,h){e=e!==void 0?e:[],t=t!==void 0?t:301,super(e,t,n,i,r,a,l,o,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}}class eo extends ln{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;const n={width:e,height:e,depth:1},i=[n,n,n,n,n,n];this.texture=new Sr(i,t.mapping,t.wrapS,t.wrapT,t.magFilter,t.minFilter,t.format,t.type,t.anisotropy,t.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=t.generateMipmaps!==void 0?t.generateMipmaps:!1,this.texture.minFilter=t.minFilter!==void 0?t.minFilter:1006}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;const n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},i=new mt(5,5,5),r=new sn({name:"CubemapFromEquirect",uniforms:qn(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:1,blending:0});r.uniforms.tEquirect.value=t;const a=new Ue(i,r),l=t.minFilter;return t.minFilter===1008&&(t.minFilter=1006),new Qa(1,10,this).update(e,a),t.minFilter=l,a.geometry.dispose(),a.material.dispose(),this}clear(e,t,n,i){const r=e.getRenderTarget();for(let a=0;a<6;a++)e.setRenderTarget(this,a),e.clear(t,n,i);e.setRenderTarget(r)}}class Kn extends dt{constructor(){super(),this.isGroup=!0,this.type="Group"}}const to={type:"move"};class Es{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Kn,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Kn,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new I,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new I),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Kn,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new I,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new I),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){const t=this._hand;if(t)for(const n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let i=null,r=null,a=null;const l=this._targetRay,o=this._grip,c=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(c&&e.hand){a=!0;for(const v of e.hand.values()){const p=t.getJointPose(v,n),d=this._getHandJoint(c,v);p!==null&&(d.matrix.fromArray(p.transform.matrix),d.matrix.decompose(d.position,d.rotation,d.scale),d.matrixWorldNeedsUpdate=!0,d.jointRadius=p.radius),d.visible=p!==null}const h=c.joints["index-finger-tip"],f=c.joints["thumb-tip"],u=h.position.distanceTo(f.position),m=.02,g=.005;c.inputState.pinching&&u>m+g?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!c.inputState.pinching&&u<=m-g&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else o!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,n),r!==null&&(o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,r.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(r.linearVelocity)):o.hasLinearVelocity=!1,r.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(r.angularVelocity)):o.hasAngularVelocity=!1));l!==null&&(i=t.getPose(e.targetRaySpace,n),i===null&&r!==null&&(i=r),i!==null&&(l.matrix.fromArray(i.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,i.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(i.linearVelocity)):l.hasLinearVelocity=!1,i.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(i.angularVelocity)):l.hasAngularVelocity=!1,this.dispatchEvent(to)))}return l!==null&&(l.visible=i!==null),o!==null&&(o.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){const n=new Kn;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}}class As{constructor(e,t=25e-5){this.isFogExp2=!0,this.name="",this.color=new De(e),this.density=t}clone(){return new As(this.color,this.density)}toJSON(){return{type:"FogExp2",name:this.name,color:this.color.getHex(),density:this.density}}}class yr extends dt{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new jt,this.environmentIntensity=1,this.environmentRotation=new jt,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){const t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(t.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(t.object.backgroundIntensity=this.backgroundIntensity),t.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(t.object.environmentIntensity=this.environmentIntensity),t.object.environmentRotation=this.environmentRotation.toArray(),t}}class no extends xt{constructor(e=null,t=1,n=1,i,r,a,l,o,c=1003,h=1003,f,u){super(null,a,l,o,c,h,i,r,f,u),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class br extends Wt{constructor(e,t,n,i=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=i}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){const e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}}const Zn=new Qe,Tr=new Qe,Bi=[],Er=new vn,io=new Qe,fi=new Ue,ui=new kn;class so extends Ue{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new br(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let i=0;i<n;i++)this.setMatrixAt(i,io)}computeBoundingBox(){const e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new vn),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Zn),Er.copy(e.boundingBox).applyMatrix4(Zn),this.boundingBox.union(Er)}computeBoundingSphere(){const e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new kn),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Zn),ui.copy(e.boundingSphere).applyMatrix4(Zn),this.boundingSphere.union(ui)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),e.morphTexture!==null&&(this.morphTexture=e.morphTexture.clone()),e.instanceColor!==null&&(this.instanceColor=e.instanceColor.clone()),this.count=e.count,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}getColorAt(e,t){t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){const n=t.morphTargetInfluences,i=this.morphTexture.source.data.data,r=n.length+1,a=e*r+1;for(let l=0;l<n.length;l++)n[l]=i[a+l]}raycast(e,t){const n=this.matrixWorld,i=this.count;if(fi.geometry=this.geometry,fi.material=this.material,fi.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),ui.copy(this.boundingSphere),ui.applyMatrix4(n),e.ray.intersectsSphere(ui)!==!1))for(let r=0;r<i;r++){this.getMatrixAt(r,Zn),Tr.multiplyMatrices(n,Zn),fi.matrixWorld=Tr,fi.raycast(e,Bi);for(let a=0,l=Bi.length;a<l;a++){const o=Bi[a];o.instanceId=r,o.object=this,t.push(o)}Bi.length=0}}setColorAt(e,t){this.instanceColor===null&&(this.instanceColor=new br(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3)}setMatrixAt(e,t){t.toArray(this.instanceMatrix.array,e*16)}setMorphAt(e,t){const n=t.morphTargetInfluences,i=n.length+1;this.morphTexture===null&&(this.morphTexture=new no(new Float32Array(i*this.count),i,this.count,1028,1015));const r=this.morphTexture.source.data.data;let a=0;for(let c=0;c<n.length;c++)a+=n[c];const l=this.geometry.morphTargetsRelative?1:1-a,o=i*e;r[o]=l,r.set(n,o+1)}updateMorphTargets(){}dispose(){this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}}const ws=new I,ro=new I,ao=new Ce;class mn{constructor(e=new I(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,i){return this.normal.set(e,t,n),this.constant=i,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){const i=ws.subVectors(n,t).cross(ro.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(i,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){const e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t){const n=e.delta(ws),i=this.normal.dot(n);if(i===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;const r=-(e.start.dot(this.normal)+this.constant)/i;return r<0||r>1?null:t.copy(e.start).addScaledVector(n,r)}intersectsLine(e){const t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){const n=t||ao.getNormalMatrix(e),i=this.coplanarPoint(ws).applyMatrix4(e),r=this.normal.applyMatrix3(n).normalize();return this.constant=-i.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}}const yn=new kn,Oi=new I;class Rs{constructor(e=new mn,t=new mn,n=new mn,i=new mn,r=new mn,a=new mn){this.planes=[e,t,n,i,r,a]}set(e,t,n,i,r,a){const l=this.planes;return l[0].copy(e),l[1].copy(t),l[2].copy(n),l[3].copy(i),l[4].copy(r),l[5].copy(a),this}copy(e){const t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=2e3){const n=this.planes,i=e.elements,r=i[0],a=i[1],l=i[2],o=i[3],c=i[4],h=i[5],f=i[6],u=i[7],m=i[8],g=i[9],v=i[10],p=i[11],d=i[12],E=i[13],T=i[14],S=i[15];if(n[0].setComponents(o-r,u-c,p-m,S-d).normalize(),n[1].setComponents(o+r,u+c,p+m,S+d).normalize(),n[2].setComponents(o+a,u+h,p+g,S+E).normalize(),n[3].setComponents(o-a,u-h,p-g,S-E).normalize(),n[4].setComponents(o-l,u-f,p-v,S-T).normalize(),t===2e3)n[5].setComponents(o+l,u+f,p+v,S+T).normalize();else if(t===2001)n[5].setComponents(l,f,v,T).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),yn.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{const t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),yn.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(yn)}intersectsSprite(e){return yn.center.set(0,0,0),yn.radius=.7071067811865476,yn.applyMatrix4(e.matrixWorld),this.intersectsSphere(yn)}intersectsSphere(e){const t=this.planes,n=e.center,i=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(n)<i)return!1;return!0}intersectsBox(e){const t=this.planes;for(let n=0;n<6;n++){const i=t[n];if(Oi.x=i.normal.x>0?e.max.x:e.min.x,Oi.y=i.normal.y>0?e.max.y:e.min.y,Oi.z=i.normal.z>0?e.max.z:e.min.z,i.distanceToPoint(Oi)<0)return!1}return!0}containsPoint(e){const t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}class Ar extends Xn{constructor(e){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new De(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}}const ki=new I,zi=new I,wr=new Qe,pi=new fs,Gi=new kn,Cs=new I,Rr=new I;class oo extends dt{constructor(e=new Xt,t=new Ar){super(),this.isLine=!0,this.type="Line",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){const e=this.geometry;if(e.index===null){const t=e.attributes.position,n=[0];for(let i=1,r=t.count;i<r;i++)ki.fromBufferAttribute(t,i-1),zi.fromBufferAttribute(t,i),n[i]=n[i-1],n[i]+=ki.distanceTo(zi);e.setAttribute("lineDistance",new wt(n,1))}else console.warn("THREE.Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}raycast(e,t){const n=this.geometry,i=this.matrixWorld,r=e.params.Line.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Gi.copy(n.boundingSphere),Gi.applyMatrix4(i),Gi.radius+=r,e.ray.intersectsSphere(Gi)===!1)return;wr.copy(i).invert(),pi.copy(e.ray).applyMatrix4(wr);const l=r/((this.scale.x+this.scale.y+this.scale.z)/3),o=l*l,c=this.isLineSegments?2:1,h=n.index,u=n.attributes.position;if(h!==null){const m=Math.max(0,a.start),g=Math.min(h.count,a.start+a.count);for(let v=m,p=g-1;v<p;v+=c){const d=h.getX(v),E=h.getX(v+1),T=Hi(this,e,pi,o,d,E,v);T&&t.push(T)}if(this.isLineLoop){const v=h.getX(g-1),p=h.getX(m),d=Hi(this,e,pi,o,v,p,g-1);d&&t.push(d)}}else{const m=Math.max(0,a.start),g=Math.min(u.count,a.start+a.count);for(let v=m,p=g-1;v<p;v+=c){const d=Hi(this,e,pi,o,v,v+1,v);d&&t.push(d)}if(this.isLineLoop){const v=Hi(this,e,pi,o,g-1,m,g-1);v&&t.push(v)}}}updateMorphTargets(){const t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){const i=t[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=i.length;r<a;r++){const l=i[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[l]=r}}}}}function Hi(s,e,t,n,i,r,a){const l=s.geometry.attributes.position;if(ki.fromBufferAttribute(l,i),zi.fromBufferAttribute(l,r),t.distanceSqToSegment(ki,zi,Cs,Rr)>n)return;Cs.applyMatrix4(s.matrixWorld);const c=e.ray.origin.distanceTo(Cs);if(!(c<e.near||c>e.far))return{distance:c,point:Rr.clone().applyMatrix4(s.matrixWorld),index:a,face:null,faceIndex:null,barycoord:null,object:s}}class lo extends xt{constructor(e,t,n,i,r,a,l,o,c){super(e,t,n,i,r,a,l,o,c),this.isCanvasTexture=!0,this.needsUpdate=!0}}class Cr extends xt{constructor(e,t,n,i,r,a,l,o,c,h=1026){if(h!==1026&&h!==1027)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");n===void 0&&h===1026&&(n=1014),n===void 0&&h===1027&&(n=1020),super(null,i,r,a,l,o,h,n,c),this.isDepthTexture=!0,this.image={width:e,height:t},this.magFilter=l!==void 0?l:1003,this.minFilter=o!==void 0?o:1003,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new ss(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){const t=super.toJSON(e);return this.compareFunction!==null&&(t.compareFunction=this.compareFunction),t}}class Jn extends Xt{constructor(e=1,t=1,n=1,i=32,r=1,a=!1,l=0,o=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:i,heightSegments:r,openEnded:a,thetaStart:l,thetaLength:o};const c=this;i=Math.floor(i),r=Math.floor(r);const h=[],f=[],u=[],m=[];let g=0;const v=[],p=n/2;let d=0;E(),a===!1&&(e>0&&T(!0),t>0&&T(!1)),this.setIndex(h),this.setAttribute("position",new wt(f,3)),this.setAttribute("normal",new wt(u,3)),this.setAttribute("uv",new wt(m,2));function E(){const S=new I,P=new I;let A=0;const R=(t-e)/n;for(let U=0;U<=r;U++){const y=[],M=U/r,C=M*(t-e)+e;for(let G=0;G<=i;G++){const N=G/i,z=N*o+l,K=Math.sin(z),X=Math.cos(z);P.x=C*K,P.y=-M*n+p,P.z=C*X,f.push(P.x,P.y,P.z),S.set(K,R,X).normalize(),u.push(S.x,S.y,S.z),m.push(N,1-M),y.push(g++)}v.push(y)}for(let U=0;U<i;U++)for(let y=0;y<r;y++){const M=v[y][U],C=v[y+1][U],G=v[y+1][U+1],N=v[y][U+1];(e>0||y!==0)&&(h.push(M,C,N),A+=3),(t>0||y!==r-1)&&(h.push(C,G,N),A+=3)}c.addGroup(d,A,0),d+=A}function T(S){const P=g,A=new Oe,R=new I;let U=0;const y=S===!0?e:t,M=S===!0?1:-1;for(let G=1;G<=i;G++)f.push(0,p*M,0),u.push(0,M,0),m.push(.5,.5),g++;const C=g;for(let G=0;G<=i;G++){const z=G/i*o+l,K=Math.cos(z),X=Math.sin(z);R.x=y*X,R.y=p*M,R.z=y*K,f.push(R.x,R.y,R.z),u.push(0,M,0),A.x=K*.5+.5,A.y=X*.5*M+.5,m.push(A.x,A.y),g++}for(let G=0;G<i;G++){const N=P+G,z=C+G;S===!0?h.push(z,z+1,N):h.push(z+1,z,N),U+=3}c.addGroup(d,U,S===!0?1:2),d+=U}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Jn(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}}class Ut extends Xt{constructor(e=1,t=1,n=1,i=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:i};const r=e/2,a=t/2,l=Math.floor(n),o=Math.floor(i),c=l+1,h=o+1,f=e/l,u=t/o,m=[],g=[],v=[],p=[];for(let d=0;d<h;d++){const E=d*u-a;for(let T=0;T<c;T++){const S=T*f-r;g.push(S,-E,0),v.push(0,0,1),p.push(T/l),p.push(1-d/o)}}for(let d=0;d<o;d++)for(let E=0;E<l;E++){const T=E+c*d,S=E+c*(d+1),P=E+1+c*(d+1),A=E+1+c*d;m.push(T,S,A),m.push(S,P,A)}this.setIndex(m),this.setAttribute("position",new wt(g,3)),this.setAttribute("normal",new wt(v,3)),this.setAttribute("uv",new wt(p,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Ut(e.width,e.height,e.widthSegments,e.heightSegments)}}class mi extends Xt{constructor(e=.5,t=1,n=32,i=1,r=0,a=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:e,outerRadius:t,thetaSegments:n,phiSegments:i,thetaStart:r,thetaLength:a},n=Math.max(3,n),i=Math.max(1,i);const l=[],o=[],c=[],h=[];let f=e;const u=(t-e)/i,m=new I,g=new Oe;for(let v=0;v<=i;v++){for(let p=0;p<=n;p++){const d=r+p/n*a;m.x=f*Math.cos(d),m.y=f*Math.sin(d),o.push(m.x,m.y,m.z),c.push(0,0,1),g.x=(m.x/t+1)/2,g.y=(m.y/t+1)/2,h.push(g.x,g.y)}f+=u}for(let v=0;v<i;v++){const p=v*(n+1);for(let d=0;d<n;d++){const E=d+p,T=E,S=E+n+1,P=E+n+2,A=E+1;l.push(T,S,A),l.push(S,P,A)}}this.setIndex(l),this.setAttribute("position",new wt(o,3)),this.setAttribute("normal",new wt(c,3)),this.setAttribute("uv",new wt(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new mi(e.innerRadius,e.outerRadius,e.thetaSegments,e.phiSegments,e.thetaStart,e.thetaLength)}}class St extends Xn{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new De(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new De(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=0,this.normalScale=new Oe(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new jt,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}}class co extends Xn{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=3200,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}}class ho extends Xn{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}}class Vi extends dt{constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new De(e),this.intensity=t}dispose(){}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){const t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,this.groundColor!==void 0&&(t.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(t.object.distance=this.distance),this.angle!==void 0&&(t.object.angle=this.angle),this.decay!==void 0&&(t.object.decay=this.decay),this.penumbra!==void 0&&(t.object.penumbra=this.penumbra),this.shadow!==void 0&&(t.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(t.object.target=this.target.uuid),t}}class fo extends Vi{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(dt.DEFAULT_UP),this.updateMatrix(),this.groundColor=new De(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}}const Ps=new Qe,Pr=new I,Dr=new I;class Lr{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Oe(512,512),this.map=null,this.mapPass=null,this.matrix=new Qe,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Rs,this._frameExtents=new Oe(1,1),this._viewportCount=1,this._viewports=[new Je(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(e){const t=this.camera,n=this.matrix;Pr.setFromMatrixPosition(e.matrixWorld),t.position.copy(Pr),Dr.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(Dr),t.updateMatrixWorld(),Ps.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Ps),n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(Ps)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.mapSize.copy(e.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){const e={};return this.intensity!==1&&(e.intensity=this.intensity),this.bias!==0&&(e.bias=this.bias),this.normalBias!==0&&(e.normalBias=this.normalBias),this.radius!==1&&(e.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(e.mapSize=this.mapSize.toArray()),e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}}const Ir=new Qe,gi=new I,Ds=new I;class uo extends Lr{constructor(){super(new Dt(90,1,.5,500)),this.isPointLightShadow=!0,this._frameExtents=new Oe(4,2),this._viewportCount=6,this._viewports=[new Je(2,1,1,1),new Je(0,1,1,1),new Je(3,1,1,1),new Je(1,1,1,1),new Je(3,0,1,1),new Je(1,0,1,1)],this._cubeDirections=[new I(1,0,0),new I(-1,0,0),new I(0,0,1),new I(0,0,-1),new I(0,1,0),new I(0,-1,0)],this._cubeUps=[new I(0,1,0),new I(0,1,0),new I(0,1,0),new I(0,1,0),new I(0,0,1),new I(0,0,-1)]}updateMatrices(e,t=0){const n=this.camera,i=this.matrix,r=e.distance||n.far;r!==n.far&&(n.far=r,n.updateProjectionMatrix()),gi.setFromMatrixPosition(e.matrixWorld),n.position.copy(gi),Ds.copy(n.position),Ds.add(this._cubeDirections[t]),n.up.copy(this._cubeUps[t]),n.lookAt(Ds),n.updateMatrixWorld(),i.makeTranslation(-gi.x,-gi.y,-gi.z),Ir.multiplyMatrices(n.projectionMatrix,n.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Ir)}}class bn extends Vi{constructor(e,t,n=0,i=2){super(e,t),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=i,this.shadow=new uo}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}}class Ls extends vr{constructor(e=-1,t=1,n=1,i=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=i,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,i,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=i,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,i=(this.top+this.bottom)/2;let r=n-e,a=n+e,l=i+t,o=i-t;if(this.view!==null&&this.view.enabled){const c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,l-=h*this.view.offsetY,o=l-h*this.view.height}this.projectionMatrix.makeOrthographic(r,a,l,o,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}}class po extends Lr{constructor(){super(new Ls(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class mo extends Vi{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(dt.DEFAULT_UP),this.updateMatrix(),this.target=new dt,this.shadow=new po}dispose(){this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}}class go extends Vi{constructor(e,t){super(e,t),this.isAmbientLight=!0,this.type="AmbientLight"}}class _o extends Dt{constructor(e=[]){super(),this.isArrayCamera=!0,this.cameras=e,this.index=0}}const Fr=new Qe;class vo{constructor(e,t,n=0,i=1/0){this.ray=new fs(e,t),this.near=n,this.far=i,this.camera=null,this.layers=new us,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,t){this.ray.set(e,t)}setFromCamera(e,t){t.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(e.x,e.y,.5).unproject(t).sub(this.ray.origin).normalize(),this.camera=t):t.isOrthographicCamera?(this.ray.origin.set(e.x,e.y,(t.near+t.far)/(t.near-t.far)).unproject(t),this.ray.direction.set(0,0,-1).transformDirection(t.matrixWorld),this.camera=t):console.error("THREE.Raycaster: Unsupported camera type: "+t.type)}setFromXRController(e){return Fr.identity().extractRotation(e.matrixWorld),this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(Fr),this}intersectObject(e,t=!0,n=[]){return Is(e,this,n,t),n.sort(Ur),n}intersectObjects(e,t=!0,n=[]){for(let i=0,r=e.length;i<r;i++)Is(e[i],this,n,t);return n.sort(Ur),n}}function Ur(s,e){return s.distance-e.distance}function Is(s,e,t,n){let i=!0;if(s.layers.test(e.layers)&&s.raycast(e,t)===!1&&(i=!1),i===!0&&n===!0){const r=s.children;for(let a=0,l=r.length;a<l;a++)Is(r[a],e,t,!0)}}function Nr(s,e,t,n){const i=xo(n);switch(t){case 1021:return s*e;case 1024:return s*e;case 1025:return s*e*2;case 1028:return s*e/i.components*i.byteLength;case 1029:return s*e/i.components*i.byteLength;case 1030:return s*e*2/i.components*i.byteLength;case 1031:return s*e*2/i.components*i.byteLength;case 1022:return s*e*3/i.components*i.byteLength;case 1023:return s*e*4/i.components*i.byteLength;case 1033:return s*e*4/i.components*i.byteLength;case 33776:case 33777:return Math.floor((s+3)/4)*Math.floor((e+3)/4)*8;case 33778:case 33779:return Math.floor((s+3)/4)*Math.floor((e+3)/4)*16;case 35841:case 35843:return Math.max(s,16)*Math.max(e,8)/4;case 35840:case 35842:return Math.max(s,8)*Math.max(e,8)/2;case 36196:case 37492:return Math.floor((s+3)/4)*Math.floor((e+3)/4)*8;case 37496:return Math.floor((s+3)/4)*Math.floor((e+3)/4)*16;case 37808:return Math.floor((s+3)/4)*Math.floor((e+3)/4)*16;case 37809:return Math.floor((s+4)/5)*Math.floor((e+3)/4)*16;case 37810:return Math.floor((s+4)/5)*Math.floor((e+4)/5)*16;case 37811:return Math.floor((s+5)/6)*Math.floor((e+4)/5)*16;case 37812:return Math.floor((s+5)/6)*Math.floor((e+5)/6)*16;case 37813:return Math.floor((s+7)/8)*Math.floor((e+4)/5)*16;case 37814:return Math.floor((s+7)/8)*Math.floor((e+5)/6)*16;case 37815:return Math.floor((s+7)/8)*Math.floor((e+7)/8)*16;case 37816:return Math.floor((s+9)/10)*Math.floor((e+4)/5)*16;case 37817:return Math.floor((s+9)/10)*Math.floor((e+5)/6)*16;case 37818:return Math.floor((s+9)/10)*Math.floor((e+7)/8)*16;case 37819:return Math.floor((s+9)/10)*Math.floor((e+9)/10)*16;case 37820:return Math.floor((s+11)/12)*Math.floor((e+9)/10)*16;case 37821:return Math.floor((s+11)/12)*Math.floor((e+11)/12)*16;case 36492:case 36494:case 36495:return Math.ceil(s/4)*Math.ceil(e/4)*16;case 36283:case 36284:return Math.ceil(s/4)*Math.ceil(e/4)*8;case 36285:case 36286:return Math.ceil(s/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function xo(s){switch(s){case 1009:case 1010:return{byteLength:1,components:1};case 1012:case 1011:case 1016:return{byteLength:2,components:1};case 1017:case 1018:return{byteLength:2,components:4};case 1014:case 1013:case 1015:return{byteLength:4,components:1};case 35902:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${s}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"174"}})),typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="174");/**
 * @license
 * Copyright 2010-2025 Three.js Authors
 * SPDX-License-Identifier: MIT
 */function Br(){let s=null,e=!1,t=null,n=null;function i(r,a){t(r,a),n=s.requestAnimationFrame(i)}return{start:function(){e!==!0&&t!==null&&(n=s.requestAnimationFrame(i),e=!0)},stop:function(){s.cancelAnimationFrame(n),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){s=r}}}function Mo(s){const e=new WeakMap;function t(l,o){const c=l.array,h=l.usage,f=c.byteLength,u=s.createBuffer();s.bindBuffer(o,u),s.bufferData(o,c,h),l.onUploadCallback();let m;if(c instanceof Float32Array)m=s.FLOAT;else if(c instanceof Uint16Array)l.isFloat16BufferAttribute?m=s.HALF_FLOAT:m=s.UNSIGNED_SHORT;else if(c instanceof Int16Array)m=s.SHORT;else if(c instanceof Uint32Array)m=s.UNSIGNED_INT;else if(c instanceof Int32Array)m=s.INT;else if(c instanceof Int8Array)m=s.BYTE;else if(c instanceof Uint8Array)m=s.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)m=s.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:u,type:m,bytesPerElement:c.BYTES_PER_ELEMENT,version:l.version,size:f}}function n(l,o,c){const h=o.array,f=o.updateRanges;if(s.bindBuffer(c,l),f.length===0)s.bufferSubData(c,0,h);else{f.sort((m,g)=>m.start-g.start);let u=0;for(let m=1;m<f.length;m++){const g=f[u],v=f[m];v.start<=g.start+g.count+1?g.count=Math.max(g.count,v.start+v.count-g.start):(++u,f[u]=v)}f.length=u+1;for(let m=0,g=f.length;m<g;m++){const v=f[m];s.bufferSubData(c,v.start*h.BYTES_PER_ELEMENT,h,v.start,v.count)}o.clearUpdateRanges()}o.onUploadCallback()}function i(l){return l.isInterleavedBufferAttribute&&(l=l.data),e.get(l)}function r(l){l.isInterleavedBufferAttribute&&(l=l.data);const o=e.get(l);o&&(s.deleteBuffer(o.buffer),e.delete(l))}function a(l,o){if(l.isInterleavedBufferAttribute&&(l=l.data),l.isGLBufferAttribute){const h=e.get(l);(!h||h.version<l.version)&&e.set(l,{buffer:l.buffer,type:l.type,bytesPerElement:l.elementSize,version:l.version});return}const c=e.get(l);if(c===void 0)e.set(l,t(l,o));else if(c.version<l.version){if(c.size!==l.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(c.buffer,l,o),c.version=l.version}}return{get:i,remove:r,update:a}}var So=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,yo=`#ifdef USE_ALPHAHASH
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
#endif`,bo=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,To=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Eo=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Ao=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,wo=`#ifdef USE_AOMAP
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
#endif`,Ro=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Co=`#ifdef USE_BATCHING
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
#endif`,Po=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Do=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Lo=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Io=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,Fo=`#ifdef USE_IRIDESCENCE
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
#endif`,Uo=`#ifdef USE_BUMPMAP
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
#endif`,No=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,Bo=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Oo=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,ko=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,zo=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,Go=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,Ho=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,Vo=`#if defined( USE_COLOR_ALPHA )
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
#endif`,Wo=`#define PI 3.141592653589793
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
} // validated`,Xo=`#ifdef ENVMAP_TYPE_CUBE_UV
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
#endif`,$o=`vec3 transformedNormal = objectNormal;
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
#endif`,qo=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Yo=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,jo=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Ko=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Zo="gl_FragColor = linearToOutputTexel( gl_FragColor );",Jo=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Qo=`#ifdef USE_ENVMAP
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
#endif`,el=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,tl=`#ifdef USE_ENVMAP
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
#endif`,nl=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,il=`#ifdef USE_ENVMAP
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
#endif`,sl=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,rl=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,al=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,ol=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,ll=`#ifdef USE_GRADIENTMAP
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
}`,cl=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,hl=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,dl=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,fl=`uniform bool receiveShadow;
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
#endif`,ul=`#ifdef USE_ENVMAP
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
#endif`,pl=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,ml=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,gl=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,_l=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,vl=`PhysicalMaterial material;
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
#endif`,xl=`struct PhysicalMaterial {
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
}`,Ml=`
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
#endif`,Sl=`#if defined( RE_IndirectDiffuse )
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
#endif`,yl=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,bl=`#if defined( USE_LOGDEPTHBUF )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Tl=`#if defined( USE_LOGDEPTHBUF )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,El=`#ifdef USE_LOGDEPTHBUF
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Al=`#ifdef USE_LOGDEPTHBUF
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,wl=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Rl=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Cl=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,Pl=`#if defined( USE_POINTS_UV )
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
#endif`,Dl=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Ll=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Il=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Fl=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Ul=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Nl=`#ifdef USE_MORPHTARGETS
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
#endif`,Bl=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Ol=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,kl=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,zl=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Gl=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Hl=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,Vl=`#ifdef USE_NORMALMAP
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
#endif`,Wl=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Xl=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,$l=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,ql=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Yl=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,jl=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,Kl=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Zl=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Jl=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Ql=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,ec=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,tc=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,nc=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,ic=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,sc=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,rc=`float getShadowMask() {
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
}`,ac=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,oc=`#ifdef USE_SKINNING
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
#endif`,lc=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,cc=`#ifdef USE_SKINNING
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
#endif`,hc=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,dc=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,fc=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,uc=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,pc=`#ifdef USE_TRANSMISSION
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
#endif`,mc=`#ifdef USE_TRANSMISSION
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
#endif`,gc=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,_c=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,vc=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,xc=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const Le={alphahash_fragment:So,alphahash_pars_fragment:yo,alphamap_fragment:bo,alphamap_pars_fragment:To,alphatest_fragment:Eo,alphatest_pars_fragment:Ao,aomap_fragment:wo,aomap_pars_fragment:Ro,batching_pars_vertex:Co,batching_vertex:Po,begin_vertex:Do,beginnormal_vertex:Lo,bsdfs:Io,iridescence_fragment:Fo,bumpmap_pars_fragment:Uo,clipping_planes_fragment:No,clipping_planes_pars_fragment:Bo,clipping_planes_pars_vertex:Oo,clipping_planes_vertex:ko,color_fragment:zo,color_pars_fragment:Go,color_pars_vertex:Ho,color_vertex:Vo,common:Wo,cube_uv_reflection_fragment:Xo,defaultnormal_vertex:$o,displacementmap_pars_vertex:qo,displacementmap_vertex:Yo,emissivemap_fragment:jo,emissivemap_pars_fragment:Ko,colorspace_fragment:Zo,colorspace_pars_fragment:Jo,envmap_fragment:Qo,envmap_common_pars_fragment:el,envmap_pars_fragment:tl,envmap_pars_vertex:nl,envmap_physical_pars_fragment:ul,envmap_vertex:il,fog_vertex:sl,fog_pars_vertex:rl,fog_fragment:al,fog_pars_fragment:ol,gradientmap_pars_fragment:ll,lightmap_pars_fragment:cl,lights_lambert_fragment:hl,lights_lambert_pars_fragment:dl,lights_pars_begin:fl,lights_toon_fragment:pl,lights_toon_pars_fragment:ml,lights_phong_fragment:gl,lights_phong_pars_fragment:_l,lights_physical_fragment:vl,lights_physical_pars_fragment:xl,lights_fragment_begin:Ml,lights_fragment_maps:Sl,lights_fragment_end:yl,logdepthbuf_fragment:bl,logdepthbuf_pars_fragment:Tl,logdepthbuf_pars_vertex:El,logdepthbuf_vertex:Al,map_fragment:wl,map_pars_fragment:Rl,map_particle_fragment:Cl,map_particle_pars_fragment:Pl,metalnessmap_fragment:Dl,metalnessmap_pars_fragment:Ll,morphinstance_vertex:Il,morphcolor_vertex:Fl,morphnormal_vertex:Ul,morphtarget_pars_vertex:Nl,morphtarget_vertex:Bl,normal_fragment_begin:Ol,normal_fragment_maps:kl,normal_pars_fragment:zl,normal_pars_vertex:Gl,normal_vertex:Hl,normalmap_pars_fragment:Vl,clearcoat_normal_fragment_begin:Wl,clearcoat_normal_fragment_maps:Xl,clearcoat_pars_fragment:$l,iridescence_pars_fragment:ql,opaque_fragment:Yl,packing:jl,premultiplied_alpha_fragment:Kl,project_vertex:Zl,dithering_fragment:Jl,dithering_pars_fragment:Ql,roughnessmap_fragment:ec,roughnessmap_pars_fragment:tc,shadowmap_pars_fragment:nc,shadowmap_pars_vertex:ic,shadowmap_vertex:sc,shadowmask_pars_fragment:rc,skinbase_vertex:ac,skinning_pars_vertex:oc,skinning_vertex:lc,skinnormal_vertex:cc,specularmap_fragment:hc,specularmap_pars_fragment:dc,tonemapping_fragment:fc,tonemapping_pars_fragment:uc,transmission_fragment:pc,transmission_pars_fragment:mc,uv_pars_fragment:gc,uv_pars_vertex:_c,uv_vertex:vc,worldpos_vertex:xc,background_vert:`varying vec2 vUv;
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
}`},ne={common:{diffuse:{value:new De(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Ce},alphaMap:{value:null},alphaMapTransform:{value:new Ce},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Ce}},envmap:{envMap:{value:null},envMapRotation:{value:new Ce},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Ce}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Ce}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Ce},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Ce},normalScale:{value:new Oe(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Ce},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Ce}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Ce}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Ce}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new De(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new De(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Ce},alphaTest:{value:0},uvTransform:{value:new Ce}},sprite:{diffuse:{value:new De(16777215)},opacity:{value:1},center:{value:new Oe(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Ce},alphaMap:{value:null},alphaMapTransform:{value:new Ce},alphaTest:{value:0}}},Kt={basic:{uniforms:bt([ne.common,ne.specularmap,ne.envmap,ne.aomap,ne.lightmap,ne.fog]),vertexShader:Le.meshbasic_vert,fragmentShader:Le.meshbasic_frag},lambert:{uniforms:bt([ne.common,ne.specularmap,ne.envmap,ne.aomap,ne.lightmap,ne.emissivemap,ne.bumpmap,ne.normalmap,ne.displacementmap,ne.fog,ne.lights,{emissive:{value:new De(0)}}]),vertexShader:Le.meshlambert_vert,fragmentShader:Le.meshlambert_frag},phong:{uniforms:bt([ne.common,ne.specularmap,ne.envmap,ne.aomap,ne.lightmap,ne.emissivemap,ne.bumpmap,ne.normalmap,ne.displacementmap,ne.fog,ne.lights,{emissive:{value:new De(0)},specular:{value:new De(1118481)},shininess:{value:30}}]),vertexShader:Le.meshphong_vert,fragmentShader:Le.meshphong_frag},standard:{uniforms:bt([ne.common,ne.envmap,ne.aomap,ne.lightmap,ne.emissivemap,ne.bumpmap,ne.normalmap,ne.displacementmap,ne.roughnessmap,ne.metalnessmap,ne.fog,ne.lights,{emissive:{value:new De(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Le.meshphysical_vert,fragmentShader:Le.meshphysical_frag},toon:{uniforms:bt([ne.common,ne.aomap,ne.lightmap,ne.emissivemap,ne.bumpmap,ne.normalmap,ne.displacementmap,ne.gradientmap,ne.fog,ne.lights,{emissive:{value:new De(0)}}]),vertexShader:Le.meshtoon_vert,fragmentShader:Le.meshtoon_frag},matcap:{uniforms:bt([ne.common,ne.bumpmap,ne.normalmap,ne.displacementmap,ne.fog,{matcap:{value:null}}]),vertexShader:Le.meshmatcap_vert,fragmentShader:Le.meshmatcap_frag},points:{uniforms:bt([ne.points,ne.fog]),vertexShader:Le.points_vert,fragmentShader:Le.points_frag},dashed:{uniforms:bt([ne.common,ne.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Le.linedashed_vert,fragmentShader:Le.linedashed_frag},depth:{uniforms:bt([ne.common,ne.displacementmap]),vertexShader:Le.depth_vert,fragmentShader:Le.depth_frag},normal:{uniforms:bt([ne.common,ne.bumpmap,ne.normalmap,ne.displacementmap,{opacity:{value:1}}]),vertexShader:Le.meshnormal_vert,fragmentShader:Le.meshnormal_frag},sprite:{uniforms:bt([ne.sprite,ne.fog]),vertexShader:Le.sprite_vert,fragmentShader:Le.sprite_frag},background:{uniforms:{uvTransform:{value:new Ce},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Le.background_vert,fragmentShader:Le.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Ce}},vertexShader:Le.backgroundCube_vert,fragmentShader:Le.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Le.cube_vert,fragmentShader:Le.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Le.equirect_vert,fragmentShader:Le.equirect_frag},distanceRGBA:{uniforms:bt([ne.common,ne.displacementmap,{referencePosition:{value:new I},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Le.distanceRGBA_vert,fragmentShader:Le.distanceRGBA_frag},shadow:{uniforms:bt([ne.lights,ne.fog,{color:{value:new De(0)},opacity:{value:1}}]),vertexShader:Le.shadow_vert,fragmentShader:Le.shadow_frag}};Kt.physical={uniforms:bt([Kt.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Ce},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Ce},clearcoatNormalScale:{value:new Oe(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Ce},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Ce},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Ce},sheen:{value:0},sheenColor:{value:new De(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Ce},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Ce},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Ce},transmissionSamplerSize:{value:new Oe},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Ce},attenuationDistance:{value:0},attenuationColor:{value:new De(0)},specularColor:{value:new De(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Ce},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Ce},anisotropyVector:{value:new Oe},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Ce}}]),vertexShader:Le.meshphysical_vert,fragmentShader:Le.meshphysical_frag};const Wi={r:0,b:0,g:0},Tn=new jt,Mc=new Qe;function Sc(s,e,t,n,i,r,a){const l=new De(0);let o=r===!0?0:1,c,h,f=null,u=0,m=null;function g(T){let S=T.isScene===!0?T.background:null;return S&&S.isTexture&&(S=(T.backgroundBlurriness>0?t:e).get(S)),S}function v(T){let S=!1;const P=g(T);P===null?d(l,o):P&&P.isColor&&(d(P,1),S=!0);const A=s.xr.getEnvironmentBlendMode();A==="additive"?n.buffers.color.setClear(0,0,0,1,a):A==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,a),(s.autoClear||S)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),s.clear(s.autoClearColor,s.autoClearDepth,s.autoClearStencil))}function p(T,S){const P=g(S);P&&(P.isCubeTexture||P.mapping===306)?(h===void 0&&(h=new Ue(new mt(1,1,1),new sn({name:"BackgroundCubeMaterial",uniforms:qn(Kt.backgroundCube.uniforms),vertexShader:Kt.backgroundCube.vertexShader,fragmentShader:Kt.backgroundCube.fragmentShader,side:1,depthTest:!1,depthWrite:!1,fog:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(A,R,U){this.matrixWorld.copyPosition(U.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(h)),Tn.copy(S.backgroundRotation),Tn.x*=-1,Tn.y*=-1,Tn.z*=-1,P.isCubeTexture&&P.isRenderTargetTexture===!1&&(Tn.y*=-1,Tn.z*=-1),h.material.uniforms.envMap.value=P,h.material.uniforms.flipEnvMap.value=P.isCubeTexture&&P.isRenderTargetTexture===!1?-1:1,h.material.uniforms.backgroundBlurriness.value=S.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=S.backgroundIntensity,h.material.uniforms.backgroundRotation.value.setFromMatrix4(Mc.makeRotationFromEuler(Tn)),h.material.toneMapped=Xe.getTransfer(P.colorSpace)!==Ze,(f!==P||u!==P.version||m!==s.toneMapping)&&(h.material.needsUpdate=!0,f=P,u=P.version,m=s.toneMapping),h.layers.enableAll(),T.unshift(h,h.geometry,h.material,0,0,null)):P&&P.isTexture&&(c===void 0&&(c=new Ue(new Ut(2,2),new sn({name:"BackgroundMaterial",uniforms:qn(Kt.background.uniforms),vertexShader:Kt.background.vertexShader,fragmentShader:Kt.background.fragmentShader,side:0,depthTest:!1,depthWrite:!1,fog:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(c)),c.material.uniforms.t2D.value=P,c.material.uniforms.backgroundIntensity.value=S.backgroundIntensity,c.material.toneMapped=Xe.getTransfer(P.colorSpace)!==Ze,P.matrixAutoUpdate===!0&&P.updateMatrix(),c.material.uniforms.uvTransform.value.copy(P.matrix),(f!==P||u!==P.version||m!==s.toneMapping)&&(c.material.needsUpdate=!0,f=P,u=P.version,m=s.toneMapping),c.layers.enableAll(),T.unshift(c,c.geometry,c.material,0,0,null))}function d(T,S){T.getRGB(Wi,_r(s)),n.buffers.color.setClear(Wi.r,Wi.g,Wi.b,S,a)}function E(){h!==void 0&&(h.geometry.dispose(),h.material.dispose(),h=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return l},setClearColor:function(T,S=1){l.set(T),o=S,d(l,o)},getClearAlpha:function(){return o},setClearAlpha:function(T){o=T,d(l,o)},render:v,addToRenderList:p,dispose:E}}function yc(s,e){const t=s.getParameter(s.MAX_VERTEX_ATTRIBS),n={},i=u(null);let r=i,a=!1;function l(M,C,G,N,z){let K=!1;const X=f(N,G,C);r!==X&&(r=X,c(r.object)),K=m(M,N,G,z),K&&g(M,N,G,z),z!==null&&e.update(z,s.ELEMENT_ARRAY_BUFFER),(K||a)&&(a=!1,S(M,C,G,N),z!==null&&s.bindBuffer(s.ELEMENT_ARRAY_BUFFER,e.get(z).buffer))}function o(){return s.createVertexArray()}function c(M){return s.bindVertexArray(M)}function h(M){return s.deleteVertexArray(M)}function f(M,C,G){const N=G.wireframe===!0;let z=n[M.id];z===void 0&&(z={},n[M.id]=z);let K=z[C.id];K===void 0&&(K={},z[C.id]=K);let X=K[N];return X===void 0&&(X=u(o()),K[N]=X),X}function u(M){const C=[],G=[],N=[];for(let z=0;z<t;z++)C[z]=0,G[z]=0,N[z]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:C,enabledAttributes:G,attributeDivisors:N,object:M,attributes:{},index:null}}function m(M,C,G,N){const z=r.attributes,K=C.attributes;let X=0;const Q=G.getAttributes();for(const H in Q)if(Q[H].location>=0){const de=z[H];let xe=K[H];if(xe===void 0&&(H==="instanceMatrix"&&M.instanceMatrix&&(xe=M.instanceMatrix),H==="instanceColor"&&M.instanceColor&&(xe=M.instanceColor)),de===void 0||de.attribute!==xe||xe&&de.data!==xe.data)return!0;X++}return r.attributesNum!==X||r.index!==N}function g(M,C,G,N){const z={},K=C.attributes;let X=0;const Q=G.getAttributes();for(const H in Q)if(Q[H].location>=0){let de=K[H];de===void 0&&(H==="instanceMatrix"&&M.instanceMatrix&&(de=M.instanceMatrix),H==="instanceColor"&&M.instanceColor&&(de=M.instanceColor));const xe={};xe.attribute=de,de&&de.data&&(xe.data=de.data),z[H]=xe,X++}r.attributes=z,r.attributesNum=X,r.index=N}function v(){const M=r.newAttributes;for(let C=0,G=M.length;C<G;C++)M[C]=0}function p(M){d(M,0)}function d(M,C){const G=r.newAttributes,N=r.enabledAttributes,z=r.attributeDivisors;G[M]=1,N[M]===0&&(s.enableVertexAttribArray(M),N[M]=1),z[M]!==C&&(s.vertexAttribDivisor(M,C),z[M]=C)}function E(){const M=r.newAttributes,C=r.enabledAttributes;for(let G=0,N=C.length;G<N;G++)C[G]!==M[G]&&(s.disableVertexAttribArray(G),C[G]=0)}function T(M,C,G,N,z,K,X){X===!0?s.vertexAttribIPointer(M,C,G,z,K):s.vertexAttribPointer(M,C,G,N,z,K)}function S(M,C,G,N){v();const z=N.attributes,K=G.getAttributes(),X=C.defaultAttributeValues;for(const Q in K){const H=K[Q];if(H.location>=0){let re=z[Q];if(re===void 0&&(Q==="instanceMatrix"&&M.instanceMatrix&&(re=M.instanceMatrix),Q==="instanceColor"&&M.instanceColor&&(re=M.instanceColor)),re!==void 0){const de=re.normalized,xe=re.itemSize,Ne=e.get(re);if(Ne===void 0)continue;const et=Ne.buffer,q=Ne.type,te=Ne.bytesPerElement,ge=q===s.INT||q===s.UNSIGNED_INT||re.gpuType===1013;if(re.isInterleavedBufferAttribute){const ae=re.data,be=ae.stride,qe=re.offset;if(ae.isInstancedInterleavedBuffer){for(let Ee=0;Ee<H.locationSize;Ee++)d(H.location+Ee,ae.meshPerAttribute);M.isInstancedMesh!==!0&&N._maxInstanceCount===void 0&&(N._maxInstanceCount=ae.meshPerAttribute*ae.count)}else for(let Ee=0;Ee<H.locationSize;Ee++)p(H.location+Ee);s.bindBuffer(s.ARRAY_BUFFER,et);for(let Ee=0;Ee<H.locationSize;Ee++)T(H.location+Ee,xe/H.locationSize,q,de,be*te,(qe+xe/H.locationSize*Ee)*te,ge)}else{if(re.isInstancedBufferAttribute){for(let ae=0;ae<H.locationSize;ae++)d(H.location+ae,re.meshPerAttribute);M.isInstancedMesh!==!0&&N._maxInstanceCount===void 0&&(N._maxInstanceCount=re.meshPerAttribute*re.count)}else for(let ae=0;ae<H.locationSize;ae++)p(H.location+ae);s.bindBuffer(s.ARRAY_BUFFER,et);for(let ae=0;ae<H.locationSize;ae++)T(H.location+ae,xe/H.locationSize,q,de,xe*te,xe/H.locationSize*ae*te,ge)}}else if(X!==void 0){const de=X[Q];if(de!==void 0)switch(de.length){case 2:s.vertexAttrib2fv(H.location,de);break;case 3:s.vertexAttrib3fv(H.location,de);break;case 4:s.vertexAttrib4fv(H.location,de);break;default:s.vertexAttrib1fv(H.location,de)}}}}E()}function P(){U();for(const M in n){const C=n[M];for(const G in C){const N=C[G];for(const z in N)h(N[z].object),delete N[z];delete C[G]}delete n[M]}}function A(M){if(n[M.id]===void 0)return;const C=n[M.id];for(const G in C){const N=C[G];for(const z in N)h(N[z].object),delete N[z];delete C[G]}delete n[M.id]}function R(M){for(const C in n){const G=n[C];if(G[M.id]===void 0)continue;const N=G[M.id];for(const z in N)h(N[z].object),delete N[z];delete G[M.id]}}function U(){y(),a=!0,r!==i&&(r=i,c(r.object))}function y(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:l,reset:U,resetDefaultState:y,dispose:P,releaseStatesOfGeometry:A,releaseStatesOfProgram:R,initAttributes:v,enableAttribute:p,disableUnusedAttributes:E}}function bc(s,e,t){let n;function i(c){n=c}function r(c,h){s.drawArrays(n,c,h),t.update(h,n,1)}function a(c,h,f){f!==0&&(s.drawArraysInstanced(n,c,h,f),t.update(h,n,f))}function l(c,h,f){if(f===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,c,0,h,0,f);let m=0;for(let g=0;g<f;g++)m+=h[g];t.update(m,n,1)}function o(c,h,f,u){if(f===0)return;const m=e.get("WEBGL_multi_draw");if(m===null)for(let g=0;g<c.length;g++)a(c[g],h[g],u[g]);else{m.multiDrawArraysInstancedWEBGL(n,c,0,h,0,u,0,f);let g=0;for(let v=0;v<f;v++)g+=h[v]*u[v];t.update(g,n,1)}}this.setMode=i,this.render=r,this.renderInstances=a,this.renderMultiDraw=l,this.renderMultiDrawInstances=o}function Tc(s,e,t,n){let i;function r(){if(i!==void 0)return i;if(e.has("EXT_texture_filter_anisotropic")===!0){const R=e.get("EXT_texture_filter_anisotropic");i=s.getParameter(R.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i}function a(R){return!(R!==1023&&n.convert(R)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_FORMAT))}function l(R){const U=R===1016&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(R!==1009&&n.convert(R)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_TYPE)&&R!==1015&&!U)}function o(R){if(R==="highp"){if(s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.HIGH_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.HIGH_FLOAT).precision>0)return"highp";R="mediump"}return R==="mediump"&&s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.MEDIUM_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=t.precision!==void 0?t.precision:"highp";const h=o(c);h!==c&&(console.warn("THREE.WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);const f=t.logarithmicDepthBuffer===!0,u=t.reverseDepthBuffer===!0&&e.has("EXT_clip_control"),m=s.getParameter(s.MAX_TEXTURE_IMAGE_UNITS),g=s.getParameter(s.MAX_VERTEX_TEXTURE_IMAGE_UNITS),v=s.getParameter(s.MAX_TEXTURE_SIZE),p=s.getParameter(s.MAX_CUBE_MAP_TEXTURE_SIZE),d=s.getParameter(s.MAX_VERTEX_ATTRIBS),E=s.getParameter(s.MAX_VERTEX_UNIFORM_VECTORS),T=s.getParameter(s.MAX_VARYING_VECTORS),S=s.getParameter(s.MAX_FRAGMENT_UNIFORM_VECTORS),P=g>0,A=s.getParameter(s.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:o,textureFormatReadable:a,textureTypeReadable:l,precision:c,logarithmicDepthBuffer:f,reverseDepthBuffer:u,maxTextures:m,maxVertexTextures:g,maxTextureSize:v,maxCubemapSize:p,maxAttributes:d,maxVertexUniforms:E,maxVaryings:T,maxFragmentUniforms:S,vertexTextures:P,maxSamples:A}}function Ec(s){const e=this;let t=null,n=0,i=!1,r=!1;const a=new mn,l=new Ce,o={value:null,needsUpdate:!1};this.uniform=o,this.numPlanes=0,this.numIntersection=0,this.init=function(f,u){const m=f.length!==0||u||n!==0||i;return i=u,n=f.length,m},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(f,u){t=h(f,u,0)},this.setState=function(f,u,m){const g=f.clippingPlanes,v=f.clipIntersection,p=f.clipShadows,d=s.get(f);if(!i||g===null||g.length===0||r&&!p)r?h(null):c();else{const E=r?0:n,T=E*4;let S=d.clippingState||null;o.value=S,S=h(g,u,T,m);for(let P=0;P!==T;++P)S[P]=t[P];d.clippingState=S,this.numIntersection=v?this.numPlanes:0,this.numPlanes+=E}};function c(){o.value!==t&&(o.value=t,o.needsUpdate=n>0),e.numPlanes=n,e.numIntersection=0}function h(f,u,m,g){const v=f!==null?f.length:0;let p=null;if(v!==0){if(p=o.value,g!==!0||p===null){const d=m+v*4,E=u.matrixWorldInverse;l.getNormalMatrix(E),(p===null||p.length<d)&&(p=new Float32Array(d));for(let T=0,S=m;T!==v;++T,S+=4)a.copy(f[T]).applyMatrix4(E,l),a.normal.toArray(p,S),p[S+3]=a.constant}o.value=p,o.needsUpdate=!0}return e.numPlanes=v,e.numIntersection=0,p}}function Ac(s){let e=new WeakMap;function t(a,l){return l===303?a.mapping=301:l===304&&(a.mapping=302),a}function n(a){if(a&&a.isTexture){const l=a.mapping;if(l===303||l===304)if(e.has(a)){const o=e.get(a).texture;return t(o,a.mapping)}else{const o=a.image;if(o&&o.height>0){const c=new eo(o.height);return c.fromEquirectangularTexture(s,a),e.set(a,c),a.addEventListener("dispose",i),t(c.texture,a.mapping)}else return null}}return a}function i(a){const l=a.target;l.removeEventListener("dispose",i);const o=e.get(l);o!==void 0&&(e.delete(l),o.dispose())}function r(){e=new WeakMap}return{get:n,dispose:r}}const Qn=4,Or=[.125,.215,.35,.446,.526,.582],En=20,Fs=new Ls,kr=new De;let Us=null,Ns=0,Bs=0,Os=!1;const An=(1+Math.sqrt(5))/2,ei=1/An,zr=[new I(-An,ei,0),new I(An,ei,0),new I(-ei,0,An),new I(ei,0,An),new I(0,An,-ei),new I(0,An,ei),new I(-1,1,-1),new I(1,1,-1),new I(-1,1,1),new I(1,1,1)],wc=new I;class Gr{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(e,t=0,n=.1,i=100,r={}){const{size:a=256,position:l=wc}=r;Us=this._renderer.getRenderTarget(),Ns=this._renderer.getActiveCubeFace(),Bs=this._renderer.getActiveMipmapLevel(),Os=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(a);const o=this._allocateTargets();return o.depthBuffer=!0,this._sceneToCubeUV(e,n,i,o,l),t>0&&this._blur(o,0,0,t),this._applyPMREM(o),this._cleanup(o),o}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Wr(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Vr(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodPlanes.length;e++)this._lodPlanes[e].dispose()}_cleanup(e){this._renderer.setRenderTarget(Us,Ns,Bs),this._renderer.xr.enabled=Os,e.scissorTest=!1,Xi(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===301||e.mapping===302?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),Us=this._renderer.getRenderTarget(),Ns=this._renderer.getActiveCubeFace(),Bs=this._renderer.getActiveMipmapLevel(),Os=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;const n=t||this._allocateTargets();return this._textureToCubeUV(e,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){const e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,n={magFilter:1006,minFilter:1006,generateMipmaps:!1,type:1016,format:1023,colorSpace:Ln,depthBuffer:!1},i=Hr(e,t,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=Hr(e,t,n);const{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=Rc(r)),this._blurMaterial=Cc(r,e,t)}return i}_compileMaterial(e){const t=new Ue(this._lodPlanes[0],e);this._renderer.compile(t,Fs)}_sceneToCubeUV(e,t,n,i,r){const o=new Dt(90,1,t,n),c=[1,-1,1,1,1,1],h=[1,1,1,-1,-1,-1],f=this._renderer,u=f.autoClear,m=f.toneMapping;f.getClearColor(kr),f.toneMapping=0,f.autoClear=!1;const g=new Vt({name:"PMREM.Background",side:1,depthWrite:!1,depthTest:!1}),v=new Ue(new mt,g);let p=!1;const d=e.background;d?d.isColor&&(g.color.copy(d),e.background=null,p=!0):(g.color.copy(kr),p=!0);for(let E=0;E<6;E++){const T=E%3;T===0?(o.up.set(0,c[E],0),o.position.set(r.x,r.y,r.z),o.lookAt(r.x+h[E],r.y,r.z)):T===1?(o.up.set(0,0,c[E]),o.position.set(r.x,r.y,r.z),o.lookAt(r.x,r.y+h[E],r.z)):(o.up.set(0,c[E],0),o.position.set(r.x,r.y,r.z),o.lookAt(r.x,r.y,r.z+h[E]));const S=this._cubeSize;Xi(i,T*S,E>2?S:0,S,S),f.setRenderTarget(i),p&&f.render(v,o),f.render(e,o)}v.geometry.dispose(),v.material.dispose(),f.toneMapping=m,f.autoClear=u,e.background=d}_textureToCubeUV(e,t){const n=this._renderer,i=e.mapping===301||e.mapping===302;i?(this._cubemapMaterial===null&&(this._cubemapMaterial=Wr()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Vr());const r=i?this._cubemapMaterial:this._equirectMaterial,a=new Ue(this._lodPlanes[0],r),l=r.uniforms;l.envMap.value=e;const o=this._cubeSize;Xi(t,0,0,3*o,2*o),n.setRenderTarget(t),n.render(a,Fs)}_applyPMREM(e){const t=this._renderer,n=t.autoClear;t.autoClear=!1;const i=this._lodPlanes.length;for(let r=1;r<i;r++){const a=Math.sqrt(this._sigmas[r]*this._sigmas[r]-this._sigmas[r-1]*this._sigmas[r-1]),l=zr[(i-r-1)%zr.length];this._blur(e,r-1,r,a,l)}t.autoClear=n}_blur(e,t,n,i,r){const a=this._pingPongRenderTarget;this._halfBlur(e,a,t,n,i,"latitudinal",r),this._halfBlur(a,e,n,n,i,"longitudinal",r)}_halfBlur(e,t,n,i,r,a,l){const o=this._renderer,c=this._blurMaterial;a!=="latitudinal"&&a!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");const h=3,f=new Ue(this._lodPlanes[i],c),u=c.uniforms,m=this._sizeLods[n]-1,g=isFinite(r)?Math.PI/(2*m):2*Math.PI/(2*En-1),v=r/g,p=isFinite(r)?1+Math.floor(h*v):En;p>En&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${p} samples when the maximum is set to ${En}`);const d=[];let E=0;for(let R=0;R<En;++R){const U=R/v,y=Math.exp(-U*U/2);d.push(y),R===0?E+=y:R<p&&(E+=2*y)}for(let R=0;R<d.length;R++)d[R]=d[R]/E;u.envMap.value=e.texture,u.samples.value=p,u.weights.value=d,u.latitudinal.value=a==="latitudinal",l&&(u.poleAxis.value=l);const{_lodMax:T}=this;u.dTheta.value=g,u.mipInt.value=T-n;const S=this._sizeLods[i],P=3*S*(i>T-Qn?i-T+Qn:0),A=4*(this._cubeSize-S);Xi(t,P,A,3*S,2*S),o.setRenderTarget(t),o.render(f,Fs)}}function Rc(s){const e=[],t=[],n=[];let i=s;const r=s-Qn+1+Or.length;for(let a=0;a<r;a++){const l=Math.pow(2,i);t.push(l);let o=1/l;a>s-Qn?o=Or[a-s+Qn-1]:a===0&&(o=0),n.push(o);const c=1/(l-2),h=-c,f=1+c,u=[h,h,f,h,f,f,h,h,f,f,h,f],m=6,g=6,v=3,p=2,d=1,E=new Float32Array(v*g*m),T=new Float32Array(p*g*m),S=new Float32Array(d*g*m);for(let A=0;A<m;A++){const R=A%3*2/3-1,U=A>2?0:-1,y=[R,U,0,R+2/3,U,0,R+2/3,U+1,0,R,U,0,R+2/3,U+1,0,R,U+1,0];E.set(y,v*g*A),T.set(u,p*g*A);const M=[A,A,A,A,A,A];S.set(M,d*g*A)}const P=new Xt;P.setAttribute("position",new Wt(E,v)),P.setAttribute("uv",new Wt(T,p)),P.setAttribute("faceIndex",new Wt(S,d)),e.push(P),i>Qn&&i--}return{lodPlanes:e,sizeLods:t,sigmas:n}}function Hr(s,e,t){const n=new ln(s,e,t);return n.texture.mapping=306,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function Xi(s,e,t,n,i){s.viewport.set(e,t,n,i),s.scissor.set(e,t,n,i)}function Cc(s,e,t){const n=new Float32Array(En),i=new I(0,1,0);return new sn({name:"SphericalGaussianBlur",defines:{n:En,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${s}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:i}},vertexShader:ks(),fragmentShader:`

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
		`,blending:0,depthTest:!1,depthWrite:!1})}function Vr(){return new sn({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:ks(),fragmentShader:`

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
		`,blending:0,depthTest:!1,depthWrite:!1})}function Wr(){return new sn({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:ks(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:0,depthTest:!1,depthWrite:!1})}function ks(){return`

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
	`}function Pc(s){let e=new WeakMap,t=null;function n(l){if(l&&l.isTexture){const o=l.mapping,c=o===303||o===304,h=o===301||o===302;if(c||h){let f=e.get(l);const u=f!==void 0?f.texture.pmremVersion:0;if(l.isRenderTargetTexture&&l.pmremVersion!==u)return t===null&&(t=new Gr(s)),f=c?t.fromEquirectangular(l,f):t.fromCubemap(l,f),f.texture.pmremVersion=l.pmremVersion,e.set(l,f),f.texture;if(f!==void 0)return f.texture;{const m=l.image;return c&&m&&m.height>0||h&&m&&i(m)?(t===null&&(t=new Gr(s)),f=c?t.fromEquirectangular(l):t.fromCubemap(l),f.texture.pmremVersion=l.pmremVersion,e.set(l,f),l.addEventListener("dispose",r),f.texture):null}}}return l}function i(l){let o=0;const c=6;for(let h=0;h<c;h++)l[h]!==void 0&&o++;return o===c}function r(l){const o=l.target;o.removeEventListener("dispose",r);const c=e.get(o);c!==void 0&&(e.delete(o),c.dispose())}function a(){e=new WeakMap,t!==null&&(t.dispose(),t=null)}return{get:n,dispose:a}}function Dc(s){const e={};function t(n){if(e[n]!==void 0)return e[n];let i;switch(n){case"WEBGL_depth_texture":i=s.getExtension("WEBGL_depth_texture")||s.getExtension("MOZ_WEBGL_depth_texture")||s.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":i=s.getExtension("EXT_texture_filter_anisotropic")||s.getExtension("MOZ_EXT_texture_filter_anisotropic")||s.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":i=s.getExtension("WEBGL_compressed_texture_s3tc")||s.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||s.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":i=s.getExtension("WEBGL_compressed_texture_pvrtc")||s.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:i=s.getExtension(n)}return e[n]=i,i}return{has:function(n){return t(n)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(n){const i=t(n);return i===null&&_n("THREE.WebGLRenderer: "+n+" extension not supported."),i}}}function Lc(s,e,t,n){const i={},r=new WeakMap;function a(f){const u=f.target;u.index!==null&&e.remove(u.index);for(const g in u.attributes)e.remove(u.attributes[g]);u.removeEventListener("dispose",a),delete i[u.id];const m=r.get(u);m&&(e.remove(m),r.delete(u)),n.releaseStatesOfGeometry(u),u.isInstancedBufferGeometry===!0&&delete u._maxInstanceCount,t.memory.geometries--}function l(f,u){return i[u.id]===!0||(u.addEventListener("dispose",a),i[u.id]=!0,t.memory.geometries++),u}function o(f){const u=f.attributes;for(const m in u)e.update(u[m],s.ARRAY_BUFFER)}function c(f){const u=[],m=f.index,g=f.attributes.position;let v=0;if(m!==null){const E=m.array;v=m.version;for(let T=0,S=E.length;T<S;T+=3){const P=E[T+0],A=E[T+1],R=E[T+2];u.push(P,A,A,R,R,P)}}else if(g!==void 0){const E=g.array;v=g.version;for(let T=0,S=E.length/3-1;T<S;T+=3){const P=T+0,A=T+1,R=T+2;u.push(P,A,A,R,R,P)}}else return;const p=new(Zs(u)?ur:fr)(u,1);p.version=v;const d=r.get(f);d&&e.remove(d),r.set(f,p)}function h(f){const u=r.get(f);if(u){const m=f.index;m!==null&&u.version<m.version&&c(f)}else c(f);return r.get(f)}return{get:l,update:o,getWireframeAttribute:h}}function Ic(s,e,t){let n;function i(u){n=u}let r,a;function l(u){r=u.type,a=u.bytesPerElement}function o(u,m){s.drawElements(n,m,r,u*a),t.update(m,n,1)}function c(u,m,g){g!==0&&(s.drawElementsInstanced(n,m,r,u*a,g),t.update(m,n,g))}function h(u,m,g){if(g===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,m,0,r,u,0,g);let p=0;for(let d=0;d<g;d++)p+=m[d];t.update(p,n,1)}function f(u,m,g,v){if(g===0)return;const p=e.get("WEBGL_multi_draw");if(p===null)for(let d=0;d<u.length;d++)c(u[d]/a,m[d],v[d]);else{p.multiDrawElementsInstancedWEBGL(n,m,0,r,u,0,v,0,g);let d=0;for(let E=0;E<g;E++)d+=m[E]*v[E];t.update(d,n,1)}}this.setMode=i,this.setIndex=l,this.render=o,this.renderInstances=c,this.renderMultiDraw=h,this.renderMultiDrawInstances=f}function Fc(s){const e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,a,l){switch(t.calls++,a){case s.TRIANGLES:t.triangles+=l*(r/3);break;case s.LINES:t.lines+=l*(r/2);break;case s.LINE_STRIP:t.lines+=l*(r-1);break;case s.LINE_LOOP:t.lines+=l*r;break;case s.POINTS:t.points+=l*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",a);break}}function i(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:i,update:n}}function Uc(s,e,t){const n=new WeakMap,i=new Je;function r(a,l,o){const c=a.morphTargetInfluences,h=l.morphAttributes.position||l.morphAttributes.normal||l.morphAttributes.color,f=h!==void 0?h.length:0;let u=n.get(l);if(u===void 0||u.count!==f){let y=function(){R.dispose(),n.delete(l),l.removeEventListener("dispose",y)};u!==void 0&&u.texture.dispose();const m=l.morphAttributes.position!==void 0,g=l.morphAttributes.normal!==void 0,v=l.morphAttributes.color!==void 0,p=l.morphAttributes.position||[],d=l.morphAttributes.normal||[],E=l.morphAttributes.color||[];let T=0;m===!0&&(T=1),g===!0&&(T=2),v===!0&&(T=3);let S=l.attributes.position.count*T,P=1;S>e.maxTextureSize&&(P=Math.ceil(S/e.maxTextureSize),S=e.maxTextureSize);const A=new Float32Array(S*P*4*f),R=new tr(A,S,P,f);R.type=1015,R.needsUpdate=!0;const U=T*4;for(let M=0;M<f;M++){const C=p[M],G=d[M],N=E[M],z=S*P*4*M;for(let K=0;K<C.count;K++){const X=K*U;m===!0&&(i.fromBufferAttribute(C,K),A[z+X+0]=i.x,A[z+X+1]=i.y,A[z+X+2]=i.z,A[z+X+3]=0),g===!0&&(i.fromBufferAttribute(G,K),A[z+X+4]=i.x,A[z+X+5]=i.y,A[z+X+6]=i.z,A[z+X+7]=0),v===!0&&(i.fromBufferAttribute(N,K),A[z+X+8]=i.x,A[z+X+9]=i.y,A[z+X+10]=i.z,A[z+X+11]=N.itemSize===4?i.w:1)}}u={count:f,texture:R,size:new Oe(S,P)},n.set(l,u),l.addEventListener("dispose",y)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)o.getUniforms().setValue(s,"morphTexture",a.morphTexture,t);else{let m=0;for(let v=0;v<c.length;v++)m+=c[v];const g=l.morphTargetsRelative?1:1-m;o.getUniforms().setValue(s,"morphTargetBaseInfluence",g),o.getUniforms().setValue(s,"morphTargetInfluences",c)}o.getUniforms().setValue(s,"morphTargetsTexture",u.texture,t),o.getUniforms().setValue(s,"morphTargetsTextureSize",u.size)}return{update:r}}function Nc(s,e,t,n){let i=new WeakMap;function r(o){const c=n.render.frame,h=o.geometry,f=e.get(o,h);if(i.get(f)!==c&&(e.update(f),i.set(f,c)),o.isInstancedMesh&&(o.hasEventListener("dispose",l)===!1&&o.addEventListener("dispose",l),i.get(o)!==c&&(t.update(o.instanceMatrix,s.ARRAY_BUFFER),o.instanceColor!==null&&t.update(o.instanceColor,s.ARRAY_BUFFER),i.set(o,c))),o.isSkinnedMesh){const u=o.skeleton;i.get(u)!==c&&(u.update(),i.set(u,c))}return f}function a(){i=new WeakMap}function l(o){const c=o.target;c.removeEventListener("dispose",l),t.remove(c.instanceMatrix),c.instanceColor!==null&&t.remove(c.instanceColor)}return{update:r,dispose:a}}const Xr=new xt,$r=new Cr(1,1),qr=new tr,Yr=new Ba,jr=new Sr,Kr=[],Zr=[],Jr=new Float32Array(16),Qr=new Float32Array(9),ea=new Float32Array(4);function ti(s,e,t){const n=s[0];if(n<=0||n>0)return s;const i=e*t;let r=Kr[i];if(r===void 0&&(r=new Float32Array(i),Kr[i]=r),e!==0){n.toArray(r,0);for(let a=1,l=0;a!==e;++a)l+=t,s[a].toArray(r,l)}return r}function ft(s,e){if(s.length!==e.length)return!1;for(let t=0,n=s.length;t<n;t++)if(s[t]!==e[t])return!1;return!0}function ut(s,e){for(let t=0,n=e.length;t<n;t++)s[t]=e[t]}function $i(s,e){let t=Zr[e];t===void 0&&(t=new Int32Array(e),Zr[e]=t);for(let n=0;n!==e;++n)t[n]=s.allocateTextureUnit();return t}function Bc(s,e){const t=this.cache;t[0]!==e&&(s.uniform1f(this.addr,e),t[0]=e)}function Oc(s,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(s.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(ft(t,e))return;s.uniform2fv(this.addr,e),ut(t,e)}}function kc(s,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(s.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(s.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(ft(t,e))return;s.uniform3fv(this.addr,e),ut(t,e)}}function zc(s,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(s.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(ft(t,e))return;s.uniform4fv(this.addr,e),ut(t,e)}}function Gc(s,e){const t=this.cache,n=e.elements;if(n===void 0){if(ft(t,e))return;s.uniformMatrix2fv(this.addr,!1,e),ut(t,e)}else{if(ft(t,n))return;ea.set(n),s.uniformMatrix2fv(this.addr,!1,ea),ut(t,n)}}function Hc(s,e){const t=this.cache,n=e.elements;if(n===void 0){if(ft(t,e))return;s.uniformMatrix3fv(this.addr,!1,e),ut(t,e)}else{if(ft(t,n))return;Qr.set(n),s.uniformMatrix3fv(this.addr,!1,Qr),ut(t,n)}}function Vc(s,e){const t=this.cache,n=e.elements;if(n===void 0){if(ft(t,e))return;s.uniformMatrix4fv(this.addr,!1,e),ut(t,e)}else{if(ft(t,n))return;Jr.set(n),s.uniformMatrix4fv(this.addr,!1,Jr),ut(t,n)}}function Wc(s,e){const t=this.cache;t[0]!==e&&(s.uniform1i(this.addr,e),t[0]=e)}function Xc(s,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(s.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(ft(t,e))return;s.uniform2iv(this.addr,e),ut(t,e)}}function $c(s,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(s.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(ft(t,e))return;s.uniform3iv(this.addr,e),ut(t,e)}}function qc(s,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(s.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(ft(t,e))return;s.uniform4iv(this.addr,e),ut(t,e)}}function Yc(s,e){const t=this.cache;t[0]!==e&&(s.uniform1ui(this.addr,e),t[0]=e)}function jc(s,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(s.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(ft(t,e))return;s.uniform2uiv(this.addr,e),ut(t,e)}}function Kc(s,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(s.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(ft(t,e))return;s.uniform3uiv(this.addr,e),ut(t,e)}}function Zc(s,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(s.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(ft(t,e))return;s.uniform4uiv(this.addr,e),ut(t,e)}}function Jc(s,e,t){const n=this.cache,i=t.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i);let r;this.type===s.SAMPLER_2D_SHADOW?($r.compareFunction=515,r=$r):r=Xr,t.setTexture2D(e||r,i)}function Qc(s,e,t){const n=this.cache,i=t.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),t.setTexture3D(e||Yr,i)}function eh(s,e,t){const n=this.cache,i=t.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),t.setTextureCube(e||jr,i)}function th(s,e,t){const n=this.cache,i=t.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),t.setTexture2DArray(e||qr,i)}function nh(s){switch(s){case 5126:return Bc;case 35664:return Oc;case 35665:return kc;case 35666:return zc;case 35674:return Gc;case 35675:return Hc;case 35676:return Vc;case 5124:case 35670:return Wc;case 35667:case 35671:return Xc;case 35668:case 35672:return $c;case 35669:case 35673:return qc;case 5125:return Yc;case 36294:return jc;case 36295:return Kc;case 36296:return Zc;case 35678:case 36198:case 36298:case 36306:case 35682:return Jc;case 35679:case 36299:case 36307:return Qc;case 35680:case 36300:case 36308:case 36293:return eh;case 36289:case 36303:case 36311:case 36292:return th}}function ih(s,e){s.uniform1fv(this.addr,e)}function sh(s,e){const t=ti(e,this.size,2);s.uniform2fv(this.addr,t)}function rh(s,e){const t=ti(e,this.size,3);s.uniform3fv(this.addr,t)}function ah(s,e){const t=ti(e,this.size,4);s.uniform4fv(this.addr,t)}function oh(s,e){const t=ti(e,this.size,4);s.uniformMatrix2fv(this.addr,!1,t)}function lh(s,e){const t=ti(e,this.size,9);s.uniformMatrix3fv(this.addr,!1,t)}function ch(s,e){const t=ti(e,this.size,16);s.uniformMatrix4fv(this.addr,!1,t)}function hh(s,e){s.uniform1iv(this.addr,e)}function dh(s,e){s.uniform2iv(this.addr,e)}function fh(s,e){s.uniform3iv(this.addr,e)}function uh(s,e){s.uniform4iv(this.addr,e)}function ph(s,e){s.uniform1uiv(this.addr,e)}function mh(s,e){s.uniform2uiv(this.addr,e)}function gh(s,e){s.uniform3uiv(this.addr,e)}function _h(s,e){s.uniform4uiv(this.addr,e)}function vh(s,e,t){const n=this.cache,i=e.length,r=$i(t,i);ft(n,r)||(s.uniform1iv(this.addr,r),ut(n,r));for(let a=0;a!==i;++a)t.setTexture2D(e[a]||Xr,r[a])}function xh(s,e,t){const n=this.cache,i=e.length,r=$i(t,i);ft(n,r)||(s.uniform1iv(this.addr,r),ut(n,r));for(let a=0;a!==i;++a)t.setTexture3D(e[a]||Yr,r[a])}function Mh(s,e,t){const n=this.cache,i=e.length,r=$i(t,i);ft(n,r)||(s.uniform1iv(this.addr,r),ut(n,r));for(let a=0;a!==i;++a)t.setTextureCube(e[a]||jr,r[a])}function Sh(s,e,t){const n=this.cache,i=e.length,r=$i(t,i);ft(n,r)||(s.uniform1iv(this.addr,r),ut(n,r));for(let a=0;a!==i;++a)t.setTexture2DArray(e[a]||qr,r[a])}function yh(s){switch(s){case 5126:return ih;case 35664:return sh;case 35665:return rh;case 35666:return ah;case 35674:return oh;case 35675:return lh;case 35676:return ch;case 5124:case 35670:return hh;case 35667:case 35671:return dh;case 35668:case 35672:return fh;case 35669:case 35673:return uh;case 5125:return ph;case 36294:return mh;case 36295:return gh;case 36296:return _h;case 35678:case 36198:case 36298:case 36306:case 35682:return vh;case 35679:case 36299:case 36307:return xh;case 35680:case 36300:case 36308:case 36293:return Mh;case 36289:case 36303:case 36311:case 36292:return Sh}}class bh{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=nh(t.type)}}class Th{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=yh(t.type)}}class Eh{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){const i=this.seq;for(let r=0,a=i.length;r!==a;++r){const l=i[r];l.setValue(e,t[l.id],n)}}}const zs=/(\w+)(\])?(\[|\.)?/g;function ta(s,e){s.seq.push(e),s.map[e.id]=e}function Ah(s,e,t){const n=s.name,i=n.length;for(zs.lastIndex=0;;){const r=zs.exec(n),a=zs.lastIndex;let l=r[1];const o=r[2]==="]",c=r[3];if(o&&(l=l|0),c===void 0||c==="["&&a+2===i){ta(t,c===void 0?new bh(l,s,e):new Th(l,s,e));break}else{let f=t.map[l];f===void 0&&(f=new Eh(l),ta(t,f)),t=f}}}class qi{constructor(e,t){this.seq=[],this.map={};const n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let i=0;i<n;++i){const r=e.getActiveUniform(t,i),a=e.getUniformLocation(t,r.name);Ah(r,a,this)}}setValue(e,t,n,i){const r=this.map[t];r!==void 0&&r.setValue(e,n,i)}setOptional(e,t,n){const i=t[n];i!==void 0&&this.setValue(e,n,i)}static upload(e,t,n,i){for(let r=0,a=t.length;r!==a;++r){const l=t[r],o=n[l.id];o.needsUpdate!==!1&&l.setValue(e,o.value,i)}}static seqWithValue(e,t){const n=[];for(let i=0,r=e.length;i!==r;++i){const a=e[i];a.id in t&&n.push(a)}return n}}function na(s,e,t){const n=s.createShader(e);return s.shaderSource(n,t),s.compileShader(n),n}const wh=37297;let Rh=0;function Ch(s,e){const t=s.split(`
`),n=[],i=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let a=i;a<r;a++){const l=a+1;n.push(`${l===e?">":" "} ${l}: ${t[a]}`)}return n.join(`
`)}const ia=new Ce;function Ph(s){Xe._getMatrix(ia,Xe.workingColorSpace,s);const e=`mat3( ${ia.elements.map(t=>t.toFixed(4))} )`;switch(Xe.getTransfer(s)){case xi:return[e,"LinearTransferOETF"];case Ze:return[e,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",s),[e,"LinearTransferOETF"]}}function sa(s,e,t){const n=s.getShaderParameter(e,s.COMPILE_STATUS),i=s.getShaderInfoLog(e).trim();if(n&&i==="")return"";const r=/ERROR: 0:(\d+)/.exec(i);if(r){const a=parseInt(r[1]);return t.toUpperCase()+`

`+i+`

`+Ch(s.getShaderSource(e),a)}else return i}function Dh(s,e){const t=Ph(e);return[`vec4 ${s}( vec4 value ) {`,`	return ${t[1]}( vec4( value.rgb * ${t[0]}, value.a ) );`,"}"].join(`
`)}function Lh(s,e){let t;switch(e){case 1:t="Linear";break;case 2:t="Reinhard";break;case 3:t="Cineon";break;case 4:t="ACESFilmic";break;case 6:t="AgX";break;case 7:t="Neutral";break;case 5:t="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",e),t="Linear"}return"vec3 "+s+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}const Yi=new I;function Ih(){Xe.getLuminanceCoefficients(Yi);const s=Yi.x.toFixed(4),e=Yi.y.toFixed(4),t=Yi.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${s}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function Fh(s){return[s.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",s.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(_i).join(`
`)}function Uh(s){const e=[];for(const t in s){const n=s[t];n!==!1&&e.push("#define "+t+" "+n)}return e.join(`
`)}function Nh(s,e){const t={},n=s.getProgramParameter(e,s.ACTIVE_ATTRIBUTES);for(let i=0;i<n;i++){const r=s.getActiveAttrib(e,i),a=r.name;let l=1;r.type===s.FLOAT_MAT2&&(l=2),r.type===s.FLOAT_MAT3&&(l=3),r.type===s.FLOAT_MAT4&&(l=4),t[a]={type:r.type,location:s.getAttribLocation(e,a),locationSize:l}}return t}function _i(s){return s!==""}function ra(s,e){const t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return s.replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows)}function aa(s,e){return s.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}const Bh=/^[ \t]*#include +<([\w\d./]+)>/gm;function Gs(s){return s.replace(Bh,kh)}const Oh=new Map;function kh(s,e){let t=Le[e];if(t===void 0){const n=Oh.get(e);if(n!==void 0)t=Le[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',e,n);else throw new Error("Can not resolve #include <"+e+">")}return Gs(t)}const zh=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function oa(s){return s.replace(zh,Gh)}function Gh(s,e,t,n){let i="";for(let r=parseInt(e);r<parseInt(t);r++)i+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return i}function la(s){let e=`precision ${s.precision} float;
	precision ${s.precision} int;
	precision ${s.precision} sampler2D;
	precision ${s.precision} samplerCube;
	precision ${s.precision} sampler3D;
	precision ${s.precision} sampler2DArray;
	precision ${s.precision} sampler2DShadow;
	precision ${s.precision} samplerCubeShadow;
	precision ${s.precision} sampler2DArrayShadow;
	precision ${s.precision} isampler2D;
	precision ${s.precision} isampler3D;
	precision ${s.precision} isamplerCube;
	precision ${s.precision} isampler2DArray;
	precision ${s.precision} usampler2D;
	precision ${s.precision} usampler3D;
	precision ${s.precision} usamplerCube;
	precision ${s.precision} usampler2DArray;
	`;return s.precision==="highp"?e+=`
#define HIGH_PRECISION`:s.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:s.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}function Hh(s){let e="SHADOWMAP_TYPE_BASIC";return s.shadowMapType===1?e="SHADOWMAP_TYPE_PCF":s.shadowMapType===2?e="SHADOWMAP_TYPE_PCF_SOFT":s.shadowMapType===3&&(e="SHADOWMAP_TYPE_VSM"),e}function Vh(s){let e="ENVMAP_TYPE_CUBE";if(s.envMap)switch(s.envMapMode){case 301:case 302:e="ENVMAP_TYPE_CUBE";break;case 306:e="ENVMAP_TYPE_CUBE_UV";break}return e}function Wh(s){let e="ENVMAP_MODE_REFLECTION";if(s.envMap)switch(s.envMapMode){case 302:e="ENVMAP_MODE_REFRACTION";break}return e}function Xh(s){let e="ENVMAP_BLENDING_NONE";if(s.envMap)switch(s.combine){case 0:e="ENVMAP_BLENDING_MULTIPLY";break;case 1:e="ENVMAP_BLENDING_MIX";break;case 2:e="ENVMAP_BLENDING_ADD";break}return e}function $h(s){const e=s.envMapCubeUVHeight;if(e===null)return null;const t=Math.log2(e)-2,n=1/e;return{texelWidth:1/(3*Math.max(Math.pow(2,t),112)),texelHeight:n,maxMip:t}}function qh(s,e,t,n){const i=s.getContext(),r=t.defines;let a=t.vertexShader,l=t.fragmentShader;const o=Hh(t),c=Vh(t),h=Wh(t),f=Xh(t),u=$h(t),m=Fh(t),g=Uh(r),v=i.createProgram();let p,d,E=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(p=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g].filter(_i).join(`
`),p.length>0&&(p+=`
`),d=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g].filter(_i).join(`
`),d.length>0&&(d+=`
`)):(p=[la(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+h:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+o:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",t.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(_i).join(`
`),d=[la(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+c:"",t.envMap?"#define "+h:"",t.envMap?"#define "+f:"",u?"#define CUBEUV_TEXEL_WIDTH "+u.texelWidth:"",u?"#define CUBEUV_TEXEL_HEIGHT "+u.texelHeight:"",u?"#define CUBEUV_MAX_MIP "+u.maxMip+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor||t.batchingColor?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+o:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",t.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==0?"#define TONE_MAPPING":"",t.toneMapping!==0?Le.tonemapping_pars_fragment:"",t.toneMapping!==0?Lh("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",Le.colorspace_pars_fragment,Dh("linearToOutputTexel",t.outputColorSpace),Ih(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(_i).join(`
`)),a=Gs(a),a=ra(a,t),a=aa(a,t),l=Gs(l),l=ra(l,t),l=aa(l,t),a=oa(a),l=oa(l),t.isRawShaderMaterial!==!0&&(E=`#version 300 es
`,p=[m,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+p,d=["#define varying in",t.glslVersion===Ks?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===Ks?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+d);const T=E+p+a,S=E+d+l,P=na(i,i.VERTEX_SHADER,T),A=na(i,i.FRAGMENT_SHADER,S);i.attachShader(v,P),i.attachShader(v,A),t.index0AttributeName!==void 0?i.bindAttribLocation(v,0,t.index0AttributeName):t.morphTargets===!0&&i.bindAttribLocation(v,0,"position"),i.linkProgram(v);function R(C){if(s.debug.checkShaderErrors){const G=i.getProgramInfoLog(v).trim(),N=i.getShaderInfoLog(P).trim(),z=i.getShaderInfoLog(A).trim();let K=!0,X=!0;if(i.getProgramParameter(v,i.LINK_STATUS)===!1)if(K=!1,typeof s.debug.onShaderError=="function")s.debug.onShaderError(i,v,P,A);else{const Q=sa(i,P,"vertex"),H=sa(i,A,"fragment");console.error("THREE.WebGLProgram: Shader Error "+i.getError()+" - VALIDATE_STATUS "+i.getProgramParameter(v,i.VALIDATE_STATUS)+`

Material Name: `+C.name+`
Material Type: `+C.type+`

Program Info Log: `+G+`
`+Q+`
`+H)}else G!==""?console.warn("THREE.WebGLProgram: Program Info Log:",G):(N===""||z==="")&&(X=!1);X&&(C.diagnostics={runnable:K,programLog:G,vertexShader:{log:N,prefix:p},fragmentShader:{log:z,prefix:d}})}i.deleteShader(P),i.deleteShader(A),U=new qi(i,v),y=Nh(i,v)}let U;this.getUniforms=function(){return U===void 0&&R(this),U};let y;this.getAttributes=function(){return y===void 0&&R(this),y};let M=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return M===!1&&(M=i.getProgramParameter(v,wh)),M},this.destroy=function(){n.releaseStatesOfProgram(this),i.deleteProgram(v),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=Rh++,this.cacheKey=e,this.usedTimes=1,this.program=v,this.vertexShader=P,this.fragmentShader=A,this}let Yh=0;class jh{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e){const t=e.vertexShader,n=e.fragmentShader,i=this._getShaderStage(t),r=this._getShaderStage(n),a=this._getShaderCacheForMaterial(e);return a.has(i)===!1&&(a.add(i),i.usedTimes++),a.has(r)===!1&&(a.add(r),r.usedTimes++),this}remove(e){const t=this.materialCache.get(e);for(const n of t)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderID(e){return this._getShaderStage(e.vertexShader).id}getFragmentShaderID(e){return this._getShaderStage(e.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){const t=this.materialCache;let n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){const t=this.shaderCache;let n=t.get(e);return n===void 0&&(n=new Kh(e),t.set(e,n)),n}}class Kh{constructor(e){this.id=Yh++,this.code=e,this.usedTimes=0}}function Zh(s,e,t,n,i,r,a){const l=new us,o=new jh,c=new Set,h=[],f=i.logarithmicDepthBuffer,u=i.vertexTextures;let m=i.precision;const g={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function v(y){return c.add(y),y===0?"uv":`uv${y}`}function p(y,M,C,G,N){const z=G.fog,K=N.geometry,X=y.isMeshStandardMaterial?G.environment:null,Q=(y.isMeshStandardMaterial?t:e).get(y.envMap||X),H=Q&&Q.mapping===306?Q.image.height:null,re=g[y.type];y.precision!==null&&(m=i.getMaxPrecision(y.precision),m!==y.precision&&console.warn("THREE.WebGLProgram.getParameters:",y.precision,"not supported, using",m,"instead."));const de=K.morphAttributes.position||K.morphAttributes.normal||K.morphAttributes.color,xe=de!==void 0?de.length:0;let Ne=0;K.morphAttributes.position!==void 0&&(Ne=1),K.morphAttributes.normal!==void 0&&(Ne=2),K.morphAttributes.color!==void 0&&(Ne=3);let et,q,te,ge;if(re){const Ke=Kt[re];et=Ke.vertexShader,q=Ke.fragmentShader}else et=y.vertexShader,q=y.fragmentShader,o.update(y),te=o.getVertexShaderID(y),ge=o.getFragmentShaderID(y);const ae=s.getRenderTarget(),be=s.state.buffers.depth.getReversed(),qe=N.isInstancedMesh===!0,Ee=N.isBatchedMesh===!0,lt=!!y.map,rt=!!y.matcap,ke=!!Q,w=!!y.aoMap,Nt=!!y.lightMap,ze=!!y.bumpMap,Ge=!!y.normalMap,Me=!!y.displacementMap,it=!!y.emissiveMap,ve=!!y.metalnessMap,b=!!y.roughnessMap,_=y.anisotropy>0,B=y.clearcoat>0,Y=y.dispersion>0,Z=y.iridescence>0,$=y.sheen>0,_e=y.transmission>0,oe=_&&!!y.anisotropyMap,fe=B&&!!y.clearcoatMap,Ve=B&&!!y.clearcoatNormalMap,ee=B&&!!y.clearcoatRoughnessMap,ue=Z&&!!y.iridescenceMap,Te=Z&&!!y.iridescenceThicknessMap,Ae=$&&!!y.sheenColorMap,pe=$&&!!y.sheenRoughnessMap,He=!!y.specularMap,Fe=!!y.specularColorMap,tt=!!y.specularIntensityMap,D=_e&&!!y.transmissionMap,ie=_e&&!!y.thicknessMap,V=!!y.gradientMap,j=!!y.alphaMap,ce=y.alphaTest>0,le=!!y.alphaHash,Pe=!!y.extensions;let at=0;y.toneMapped&&(ae===null||ae.isXRRenderTarget===!0)&&(at=s.toneMapping);const yt={shaderID:re,shaderType:y.type,shaderName:y.name,vertexShader:et,fragmentShader:q,defines:y.defines,customVertexShaderID:te,customFragmentShaderID:ge,isRawShaderMaterial:y.isRawShaderMaterial===!0,glslVersion:y.glslVersion,precision:m,batching:Ee,batchingColor:Ee&&N._colorsTexture!==null,instancing:qe,instancingColor:qe&&N.instanceColor!==null,instancingMorph:qe&&N.morphTexture!==null,supportsVertexTextures:u,outputColorSpace:ae===null?s.outputColorSpace:ae.isXRRenderTarget===!0?ae.texture.colorSpace:Ln,alphaToCoverage:!!y.alphaToCoverage,map:lt,matcap:rt,envMap:ke,envMapMode:ke&&Q.mapping,envMapCubeUVHeight:H,aoMap:w,lightMap:Nt,bumpMap:ze,normalMap:Ge,displacementMap:u&&Me,emissiveMap:it,normalMapObjectSpace:Ge&&y.normalMapType===1,normalMapTangentSpace:Ge&&y.normalMapType===0,metalnessMap:ve,roughnessMap:b,anisotropy:_,anisotropyMap:oe,clearcoat:B,clearcoatMap:fe,clearcoatNormalMap:Ve,clearcoatRoughnessMap:ee,dispersion:Y,iridescence:Z,iridescenceMap:ue,iridescenceThicknessMap:Te,sheen:$,sheenColorMap:Ae,sheenRoughnessMap:pe,specularMap:He,specularColorMap:Fe,specularIntensityMap:tt,transmission:_e,transmissionMap:D,thicknessMap:ie,gradientMap:V,opaque:y.transparent===!1&&y.blending===1&&y.alphaToCoverage===!1,alphaMap:j,alphaTest:ce,alphaHash:le,combine:y.combine,mapUv:lt&&v(y.map.channel),aoMapUv:w&&v(y.aoMap.channel),lightMapUv:Nt&&v(y.lightMap.channel),bumpMapUv:ze&&v(y.bumpMap.channel),normalMapUv:Ge&&v(y.normalMap.channel),displacementMapUv:Me&&v(y.displacementMap.channel),emissiveMapUv:it&&v(y.emissiveMap.channel),metalnessMapUv:ve&&v(y.metalnessMap.channel),roughnessMapUv:b&&v(y.roughnessMap.channel),anisotropyMapUv:oe&&v(y.anisotropyMap.channel),clearcoatMapUv:fe&&v(y.clearcoatMap.channel),clearcoatNormalMapUv:Ve&&v(y.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:ee&&v(y.clearcoatRoughnessMap.channel),iridescenceMapUv:ue&&v(y.iridescenceMap.channel),iridescenceThicknessMapUv:Te&&v(y.iridescenceThicknessMap.channel),sheenColorMapUv:Ae&&v(y.sheenColorMap.channel),sheenRoughnessMapUv:pe&&v(y.sheenRoughnessMap.channel),specularMapUv:He&&v(y.specularMap.channel),specularColorMapUv:Fe&&v(y.specularColorMap.channel),specularIntensityMapUv:tt&&v(y.specularIntensityMap.channel),transmissionMapUv:D&&v(y.transmissionMap.channel),thicknessMapUv:ie&&v(y.thicknessMap.channel),alphaMapUv:j&&v(y.alphaMap.channel),vertexTangents:!!K.attributes.tangent&&(Ge||_),vertexColors:y.vertexColors,vertexAlphas:y.vertexColors===!0&&!!K.attributes.color&&K.attributes.color.itemSize===4,pointsUvs:N.isPoints===!0&&!!K.attributes.uv&&(lt||j),fog:!!z,useFog:y.fog===!0,fogExp2:!!z&&z.isFogExp2,flatShading:y.flatShading===!0,sizeAttenuation:y.sizeAttenuation===!0,logarithmicDepthBuffer:f,reverseDepthBuffer:be,skinning:N.isSkinnedMesh===!0,morphTargets:K.morphAttributes.position!==void 0,morphNormals:K.morphAttributes.normal!==void 0,morphColors:K.morphAttributes.color!==void 0,morphTargetsCount:xe,morphTextureStride:Ne,numDirLights:M.directional.length,numPointLights:M.point.length,numSpotLights:M.spot.length,numSpotLightMaps:M.spotLightMap.length,numRectAreaLights:M.rectArea.length,numHemiLights:M.hemi.length,numDirLightShadows:M.directionalShadowMap.length,numPointLightShadows:M.pointShadowMap.length,numSpotLightShadows:M.spotShadowMap.length,numSpotLightShadowsWithMaps:M.numSpotLightShadowsWithMaps,numLightProbes:M.numLightProbes,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:y.dithering,shadowMapEnabled:s.shadowMap.enabled&&C.length>0,shadowMapType:s.shadowMap.type,toneMapping:at,decodeVideoTexture:lt&&y.map.isVideoTexture===!0&&Xe.getTransfer(y.map.colorSpace)===Ze,decodeVideoTextureEmissive:it&&y.emissiveMap.isVideoTexture===!0&&Xe.getTransfer(y.emissiveMap.colorSpace)===Ze,premultipliedAlpha:y.premultipliedAlpha,doubleSided:y.side===2,flipSided:y.side===1,useDepthPacking:y.depthPacking>=0,depthPacking:y.depthPacking||0,index0AttributeName:y.index0AttributeName,extensionClipCullDistance:Pe&&y.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Pe&&y.extensions.multiDraw===!0||Ee)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:y.customProgramCacheKey()};return yt.vertexUv1s=c.has(1),yt.vertexUv2s=c.has(2),yt.vertexUv3s=c.has(3),c.clear(),yt}function d(y){const M=[];if(y.shaderID?M.push(y.shaderID):(M.push(y.customVertexShaderID),M.push(y.customFragmentShaderID)),y.defines!==void 0)for(const C in y.defines)M.push(C),M.push(y.defines[C]);return y.isRawShaderMaterial===!1&&(E(M,y),T(M,y),M.push(s.outputColorSpace)),M.push(y.customProgramCacheKey),M.join()}function E(y,M){y.push(M.precision),y.push(M.outputColorSpace),y.push(M.envMapMode),y.push(M.envMapCubeUVHeight),y.push(M.mapUv),y.push(M.alphaMapUv),y.push(M.lightMapUv),y.push(M.aoMapUv),y.push(M.bumpMapUv),y.push(M.normalMapUv),y.push(M.displacementMapUv),y.push(M.emissiveMapUv),y.push(M.metalnessMapUv),y.push(M.roughnessMapUv),y.push(M.anisotropyMapUv),y.push(M.clearcoatMapUv),y.push(M.clearcoatNormalMapUv),y.push(M.clearcoatRoughnessMapUv),y.push(M.iridescenceMapUv),y.push(M.iridescenceThicknessMapUv),y.push(M.sheenColorMapUv),y.push(M.sheenRoughnessMapUv),y.push(M.specularMapUv),y.push(M.specularColorMapUv),y.push(M.specularIntensityMapUv),y.push(M.transmissionMapUv),y.push(M.thicknessMapUv),y.push(M.combine),y.push(M.fogExp2),y.push(M.sizeAttenuation),y.push(M.morphTargetsCount),y.push(M.morphAttributeCount),y.push(M.numDirLights),y.push(M.numPointLights),y.push(M.numSpotLights),y.push(M.numSpotLightMaps),y.push(M.numHemiLights),y.push(M.numRectAreaLights),y.push(M.numDirLightShadows),y.push(M.numPointLightShadows),y.push(M.numSpotLightShadows),y.push(M.numSpotLightShadowsWithMaps),y.push(M.numLightProbes),y.push(M.shadowMapType),y.push(M.toneMapping),y.push(M.numClippingPlanes),y.push(M.numClipIntersection),y.push(M.depthPacking)}function T(y,M){l.disableAll(),M.supportsVertexTextures&&l.enable(0),M.instancing&&l.enable(1),M.instancingColor&&l.enable(2),M.instancingMorph&&l.enable(3),M.matcap&&l.enable(4),M.envMap&&l.enable(5),M.normalMapObjectSpace&&l.enable(6),M.normalMapTangentSpace&&l.enable(7),M.clearcoat&&l.enable(8),M.iridescence&&l.enable(9),M.alphaTest&&l.enable(10),M.vertexColors&&l.enable(11),M.vertexAlphas&&l.enable(12),M.vertexUv1s&&l.enable(13),M.vertexUv2s&&l.enable(14),M.vertexUv3s&&l.enable(15),M.vertexTangents&&l.enable(16),M.anisotropy&&l.enable(17),M.alphaHash&&l.enable(18),M.batching&&l.enable(19),M.dispersion&&l.enable(20),M.batchingColor&&l.enable(21),y.push(l.mask),l.disableAll(),M.fog&&l.enable(0),M.useFog&&l.enable(1),M.flatShading&&l.enable(2),M.logarithmicDepthBuffer&&l.enable(3),M.reverseDepthBuffer&&l.enable(4),M.skinning&&l.enable(5),M.morphTargets&&l.enable(6),M.morphNormals&&l.enable(7),M.morphColors&&l.enable(8),M.premultipliedAlpha&&l.enable(9),M.shadowMapEnabled&&l.enable(10),M.doubleSided&&l.enable(11),M.flipSided&&l.enable(12),M.useDepthPacking&&l.enable(13),M.dithering&&l.enable(14),M.transmission&&l.enable(15),M.sheen&&l.enable(16),M.opaque&&l.enable(17),M.pointsUvs&&l.enable(18),M.decodeVideoTexture&&l.enable(19),M.decodeVideoTextureEmissive&&l.enable(20),M.alphaToCoverage&&l.enable(21),y.push(l.mask)}function S(y){const M=g[y.type];let C;if(M){const G=Kt[M];C=Ka.clone(G.uniforms)}else C=y.uniforms;return C}function P(y,M){let C;for(let G=0,N=h.length;G<N;G++){const z=h[G];if(z.cacheKey===M){C=z,++C.usedTimes;break}}return C===void 0&&(C=new qh(s,M,y,r),h.push(C)),C}function A(y){if(--y.usedTimes===0){const M=h.indexOf(y);h[M]=h[h.length-1],h.pop(),y.destroy()}}function R(y){o.remove(y)}function U(){o.dispose()}return{getParameters:p,getProgramCacheKey:d,getUniforms:S,acquireProgram:P,releaseProgram:A,releaseShaderCache:R,programs:h,dispose:U}}function Jh(){let s=new WeakMap;function e(a){return s.has(a)}function t(a){let l=s.get(a);return l===void 0&&(l={},s.set(a,l)),l}function n(a){s.delete(a)}function i(a,l,o){s.get(a)[l]=o}function r(){s=new WeakMap}return{has:e,get:t,remove:n,update:i,dispose:r}}function Qh(s,e){return s.groupOrder!==e.groupOrder?s.groupOrder-e.groupOrder:s.renderOrder!==e.renderOrder?s.renderOrder-e.renderOrder:s.material.id!==e.material.id?s.material.id-e.material.id:s.z!==e.z?s.z-e.z:s.id-e.id}function ca(s,e){return s.groupOrder!==e.groupOrder?s.groupOrder-e.groupOrder:s.renderOrder!==e.renderOrder?s.renderOrder-e.renderOrder:s.z!==e.z?e.z-s.z:s.id-e.id}function ha(){const s=[];let e=0;const t=[],n=[],i=[];function r(){e=0,t.length=0,n.length=0,i.length=0}function a(f,u,m,g,v,p){let d=s[e];return d===void 0?(d={id:f.id,object:f,geometry:u,material:m,groupOrder:g,renderOrder:f.renderOrder,z:v,group:p},s[e]=d):(d.id=f.id,d.object=f,d.geometry=u,d.material=m,d.groupOrder=g,d.renderOrder=f.renderOrder,d.z=v,d.group=p),e++,d}function l(f,u,m,g,v,p){const d=a(f,u,m,g,v,p);m.transmission>0?n.push(d):m.transparent===!0?i.push(d):t.push(d)}function o(f,u,m,g,v,p){const d=a(f,u,m,g,v,p);m.transmission>0?n.unshift(d):m.transparent===!0?i.unshift(d):t.unshift(d)}function c(f,u){t.length>1&&t.sort(f||Qh),n.length>1&&n.sort(u||ca),i.length>1&&i.sort(u||ca)}function h(){for(let f=e,u=s.length;f<u;f++){const m=s[f];if(m.id===null)break;m.id=null,m.object=null,m.geometry=null,m.material=null,m.group=null}}return{opaque:t,transmissive:n,transparent:i,init:r,push:l,unshift:o,finish:h,sort:c}}function ed(){let s=new WeakMap;function e(n,i){const r=s.get(n);let a;return r===void 0?(a=new ha,s.set(n,[a])):i>=r.length?(a=new ha,r.push(a)):a=r[i],a}function t(){s=new WeakMap}return{get:e,dispose:t}}function td(){const s={};return{get:function(e){if(s[e.id]!==void 0)return s[e.id];let t;switch(e.type){case"DirectionalLight":t={direction:new I,color:new De};break;case"SpotLight":t={position:new I,direction:new I,color:new De,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new I,color:new De,distance:0,decay:0};break;case"HemisphereLight":t={direction:new I,skyColor:new De,groundColor:new De};break;case"RectAreaLight":t={color:new De,position:new I,halfWidth:new I,halfHeight:new I};break}return s[e.id]=t,t}}}function nd(){const s={};return{get:function(e){if(s[e.id]!==void 0)return s[e.id];let t;switch(e.type){case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Oe};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Oe};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Oe,shadowCameraNear:1,shadowCameraFar:1e3};break}return s[e.id]=t,t}}}let id=0;function sd(s,e){return(e.castShadow?2:0)-(s.castShadow?2:0)+(e.map?1:0)-(s.map?1:0)}function rd(s){const e=new td,t=nd(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)n.probe.push(new I);const i=new I,r=new Qe,a=new Qe;function l(c){let h=0,f=0,u=0;for(let y=0;y<9;y++)n.probe[y].set(0,0,0);let m=0,g=0,v=0,p=0,d=0,E=0,T=0,S=0,P=0,A=0,R=0;c.sort(sd);for(let y=0,M=c.length;y<M;y++){const C=c[y],G=C.color,N=C.intensity,z=C.distance,K=C.shadow&&C.shadow.map?C.shadow.map.texture:null;if(C.isAmbientLight)h+=G.r*N,f+=G.g*N,u+=G.b*N;else if(C.isLightProbe){for(let X=0;X<9;X++)n.probe[X].addScaledVector(C.sh.coefficients[X],N);R++}else if(C.isDirectionalLight){const X=e.get(C);if(X.color.copy(C.color).multiplyScalar(C.intensity),C.castShadow){const Q=C.shadow,H=t.get(C);H.shadowIntensity=Q.intensity,H.shadowBias=Q.bias,H.shadowNormalBias=Q.normalBias,H.shadowRadius=Q.radius,H.shadowMapSize=Q.mapSize,n.directionalShadow[m]=H,n.directionalShadowMap[m]=K,n.directionalShadowMatrix[m]=C.shadow.matrix,E++}n.directional[m]=X,m++}else if(C.isSpotLight){const X=e.get(C);X.position.setFromMatrixPosition(C.matrixWorld),X.color.copy(G).multiplyScalar(N),X.distance=z,X.coneCos=Math.cos(C.angle),X.penumbraCos=Math.cos(C.angle*(1-C.penumbra)),X.decay=C.decay,n.spot[v]=X;const Q=C.shadow;if(C.map&&(n.spotLightMap[P]=C.map,P++,Q.updateMatrices(C),C.castShadow&&A++),n.spotLightMatrix[v]=Q.matrix,C.castShadow){const H=t.get(C);H.shadowIntensity=Q.intensity,H.shadowBias=Q.bias,H.shadowNormalBias=Q.normalBias,H.shadowRadius=Q.radius,H.shadowMapSize=Q.mapSize,n.spotShadow[v]=H,n.spotShadowMap[v]=K,S++}v++}else if(C.isRectAreaLight){const X=e.get(C);X.color.copy(G).multiplyScalar(N),X.halfWidth.set(C.width*.5,0,0),X.halfHeight.set(0,C.height*.5,0),n.rectArea[p]=X,p++}else if(C.isPointLight){const X=e.get(C);if(X.color.copy(C.color).multiplyScalar(C.intensity),X.distance=C.distance,X.decay=C.decay,C.castShadow){const Q=C.shadow,H=t.get(C);H.shadowIntensity=Q.intensity,H.shadowBias=Q.bias,H.shadowNormalBias=Q.normalBias,H.shadowRadius=Q.radius,H.shadowMapSize=Q.mapSize,H.shadowCameraNear=Q.camera.near,H.shadowCameraFar=Q.camera.far,n.pointShadow[g]=H,n.pointShadowMap[g]=K,n.pointShadowMatrix[g]=C.shadow.matrix,T++}n.point[g]=X,g++}else if(C.isHemisphereLight){const X=e.get(C);X.skyColor.copy(C.color).multiplyScalar(N),X.groundColor.copy(C.groundColor).multiplyScalar(N),n.hemi[d]=X,d++}}p>0&&(s.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=ne.LTC_FLOAT_1,n.rectAreaLTC2=ne.LTC_FLOAT_2):(n.rectAreaLTC1=ne.LTC_HALF_1,n.rectAreaLTC2=ne.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=f,n.ambient[2]=u;const U=n.hash;(U.directionalLength!==m||U.pointLength!==g||U.spotLength!==v||U.rectAreaLength!==p||U.hemiLength!==d||U.numDirectionalShadows!==E||U.numPointShadows!==T||U.numSpotShadows!==S||U.numSpotMaps!==P||U.numLightProbes!==R)&&(n.directional.length=m,n.spot.length=v,n.rectArea.length=p,n.point.length=g,n.hemi.length=d,n.directionalShadow.length=E,n.directionalShadowMap.length=E,n.pointShadow.length=T,n.pointShadowMap.length=T,n.spotShadow.length=S,n.spotShadowMap.length=S,n.directionalShadowMatrix.length=E,n.pointShadowMatrix.length=T,n.spotLightMatrix.length=S+P-A,n.spotLightMap.length=P,n.numSpotLightShadowsWithMaps=A,n.numLightProbes=R,U.directionalLength=m,U.pointLength=g,U.spotLength=v,U.rectAreaLength=p,U.hemiLength=d,U.numDirectionalShadows=E,U.numPointShadows=T,U.numSpotShadows=S,U.numSpotMaps=P,U.numLightProbes=R,n.version=id++)}function o(c,h){let f=0,u=0,m=0,g=0,v=0;const p=h.matrixWorldInverse;for(let d=0,E=c.length;d<E;d++){const T=c[d];if(T.isDirectionalLight){const S=n.directional[f];S.direction.setFromMatrixPosition(T.matrixWorld),i.setFromMatrixPosition(T.target.matrixWorld),S.direction.sub(i),S.direction.transformDirection(p),f++}else if(T.isSpotLight){const S=n.spot[m];S.position.setFromMatrixPosition(T.matrixWorld),S.position.applyMatrix4(p),S.direction.setFromMatrixPosition(T.matrixWorld),i.setFromMatrixPosition(T.target.matrixWorld),S.direction.sub(i),S.direction.transformDirection(p),m++}else if(T.isRectAreaLight){const S=n.rectArea[g];S.position.setFromMatrixPosition(T.matrixWorld),S.position.applyMatrix4(p),a.identity(),r.copy(T.matrixWorld),r.premultiply(p),a.extractRotation(r),S.halfWidth.set(T.width*.5,0,0),S.halfHeight.set(0,T.height*.5,0),S.halfWidth.applyMatrix4(a),S.halfHeight.applyMatrix4(a),g++}else if(T.isPointLight){const S=n.point[u];S.position.setFromMatrixPosition(T.matrixWorld),S.position.applyMatrix4(p),u++}else if(T.isHemisphereLight){const S=n.hemi[v];S.direction.setFromMatrixPosition(T.matrixWorld),S.direction.transformDirection(p),v++}}}return{setup:l,setupView:o,state:n}}function da(s){const e=new rd(s),t=[],n=[];function i(h){c.camera=h,t.length=0,n.length=0}function r(h){t.push(h)}function a(h){n.push(h)}function l(){e.setup(t)}function o(h){e.setupView(t,h)}const c={lightsArray:t,shadowsArray:n,camera:null,lights:e,transmissionRenderTarget:{}};return{init:i,state:c,setupLights:l,setupLightsView:o,pushLight:r,pushShadow:a}}function ad(s){let e=new WeakMap;function t(i,r=0){const a=e.get(i);let l;return a===void 0?(l=new da(s),e.set(i,[l])):r>=a.length?(l=new da(s),a.push(l)):l=a[r],l}function n(){e=new WeakMap}return{get:t,dispose:n}}const od=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,ld=`uniform sampler2D shadow_pass;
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
}`;function cd(s,e,t){let n=new Rs;const i=new Oe,r=new Oe,a=new Je,l=new co({depthPacking:3201}),o=new ho,c={},h=t.maxTextureSize,f={0:1,1:0,2:2},u=new sn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Oe},radius:{value:4}},vertexShader:od,fragmentShader:ld}),m=u.clone();m.defines.HORIZONTAL_PASS=1;const g=new Xt;g.setAttribute("position",new Wt(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const v=new Ue(g,u),p=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=1;let d=this.type;this.render=function(A,R,U){if(p.enabled===!1||p.autoUpdate===!1&&p.needsUpdate===!1||A.length===0)return;const y=s.getRenderTarget(),M=s.getActiveCubeFace(),C=s.getActiveMipmapLevel(),G=s.state;G.setBlending(0),G.buffers.color.setClear(1,1,1,1),G.buffers.depth.setTest(!0),G.setScissorTest(!1);const N=d!==3&&this.type===3,z=d===3&&this.type!==3;for(let K=0,X=A.length;K<X;K++){const Q=A[K],H=Q.shadow;if(H===void 0){console.warn("THREE.WebGLShadowMap:",Q,"has no shadow.");continue}if(H.autoUpdate===!1&&H.needsUpdate===!1)continue;i.copy(H.mapSize);const re=H.getFrameExtents();if(i.multiply(re),r.copy(H.mapSize),(i.x>h||i.y>h)&&(i.x>h&&(r.x=Math.floor(h/re.x),i.x=r.x*re.x,H.mapSize.x=r.x),i.y>h&&(r.y=Math.floor(h/re.y),i.y=r.y*re.y,H.mapSize.y=r.y)),H.map===null||N===!0||z===!0){const xe=this.type!==3?{minFilter:1003,magFilter:1003}:{};H.map!==null&&H.map.dispose(),H.map=new ln(i.x,i.y,xe),H.map.texture.name=Q.name+".shadowMap",H.camera.updateProjectionMatrix()}s.setRenderTarget(H.map),s.clear();const de=H.getViewportCount();for(let xe=0;xe<de;xe++){const Ne=H.getViewport(xe);a.set(r.x*Ne.x,r.y*Ne.y,r.x*Ne.z,r.y*Ne.w),G.viewport(a),H.updateMatrices(Q,xe),n=H.getFrustum(),S(R,U,H.camera,Q,this.type)}H.isPointLightShadow!==!0&&this.type===3&&E(H,U),H.needsUpdate=!1}d=this.type,p.needsUpdate=!1,s.setRenderTarget(y,M,C)};function E(A,R){const U=e.update(v);u.defines.VSM_SAMPLES!==A.blurSamples&&(u.defines.VSM_SAMPLES=A.blurSamples,m.defines.VSM_SAMPLES=A.blurSamples,u.needsUpdate=!0,m.needsUpdate=!0),A.mapPass===null&&(A.mapPass=new ln(i.x,i.y)),u.uniforms.shadow_pass.value=A.map.texture,u.uniforms.resolution.value=A.mapSize,u.uniforms.radius.value=A.radius,s.setRenderTarget(A.mapPass),s.clear(),s.renderBufferDirect(R,null,U,u,v,null),m.uniforms.shadow_pass.value=A.mapPass.texture,m.uniforms.resolution.value=A.mapSize,m.uniforms.radius.value=A.radius,s.setRenderTarget(A.map),s.clear(),s.renderBufferDirect(R,null,U,m,v,null)}function T(A,R,U,y){let M=null;const C=U.isPointLight===!0?A.customDistanceMaterial:A.customDepthMaterial;if(C!==void 0)M=C;else if(M=U.isPointLight===!0?o:l,s.localClippingEnabled&&R.clipShadows===!0&&Array.isArray(R.clippingPlanes)&&R.clippingPlanes.length!==0||R.displacementMap&&R.displacementScale!==0||R.alphaMap&&R.alphaTest>0||R.map&&R.alphaTest>0){const G=M.uuid,N=R.uuid;let z=c[G];z===void 0&&(z={},c[G]=z);let K=z[N];K===void 0&&(K=M.clone(),z[N]=K,R.addEventListener("dispose",P)),M=K}if(M.visible=R.visible,M.wireframe=R.wireframe,y===3?M.side=R.shadowSide!==null?R.shadowSide:R.side:M.side=R.shadowSide!==null?R.shadowSide:f[R.side],M.alphaMap=R.alphaMap,M.alphaTest=R.alphaTest,M.map=R.map,M.clipShadows=R.clipShadows,M.clippingPlanes=R.clippingPlanes,M.clipIntersection=R.clipIntersection,M.displacementMap=R.displacementMap,M.displacementScale=R.displacementScale,M.displacementBias=R.displacementBias,M.wireframeLinewidth=R.wireframeLinewidth,M.linewidth=R.linewidth,U.isPointLight===!0&&M.isMeshDistanceMaterial===!0){const G=s.properties.get(M);G.light=U}return M}function S(A,R,U,y,M){if(A.visible===!1)return;if(A.layers.test(R.layers)&&(A.isMesh||A.isLine||A.isPoints)&&(A.castShadow||A.receiveShadow&&M===3)&&(!A.frustumCulled||n.intersectsObject(A))){A.modelViewMatrix.multiplyMatrices(U.matrixWorldInverse,A.matrixWorld);const N=e.update(A),z=A.material;if(Array.isArray(z)){const K=N.groups;for(let X=0,Q=K.length;X<Q;X++){const H=K[X],re=z[H.materialIndex];if(re&&re.visible){const de=T(A,re,y,M);A.onBeforeShadow(s,A,R,U,N,de,H),s.renderBufferDirect(U,null,N,de,A,H),A.onAfterShadow(s,A,R,U,N,de,H)}}}else if(z.visible){const K=T(A,z,y,M);A.onBeforeShadow(s,A,R,U,N,K,null),s.renderBufferDirect(U,null,N,K,A,null),A.onAfterShadow(s,A,R,U,N,K,null)}}const G=A.children;for(let N=0,z=G.length;N<z;N++)S(G[N],R,U,y,M)}function P(A){A.target.removeEventListener("dispose",P);for(const U in c){const y=c[U],M=A.target.uuid;M in y&&(y[M].dispose(),delete y[M])}}}const hd={0:1,2:6,4:7,3:5,1:0,6:2,7:4,5:3};function dd(s,e){function t(){let D=!1;const ie=new Je;let V=null;const j=new Je(0,0,0,0);return{setMask:function(ce){V!==ce&&!D&&(s.colorMask(ce,ce,ce,ce),V=ce)},setLocked:function(ce){D=ce},setClear:function(ce,le,Pe,at,yt){yt===!0&&(ce*=at,le*=at,Pe*=at),ie.set(ce,le,Pe,at),j.equals(ie)===!1&&(s.clearColor(ce,le,Pe,at),j.copy(ie))},reset:function(){D=!1,V=null,j.set(-1,0,0,0)}}}function n(){let D=!1,ie=!1,V=null,j=null,ce=null;return{setReversed:function(le){if(ie!==le){const Pe=e.get("EXT_clip_control");ie?Pe.clipControlEXT(Pe.LOWER_LEFT_EXT,Pe.ZERO_TO_ONE_EXT):Pe.clipControlEXT(Pe.LOWER_LEFT_EXT,Pe.NEGATIVE_ONE_TO_ONE_EXT);const at=ce;ce=null,this.setClear(at)}ie=le},getReversed:function(){return ie},setTest:function(le){le?ae(s.DEPTH_TEST):be(s.DEPTH_TEST)},setMask:function(le){V!==le&&!D&&(s.depthMask(le),V=le)},setFunc:function(le){if(ie&&(le=hd[le]),j!==le){switch(le){case 0:s.depthFunc(s.NEVER);break;case 1:s.depthFunc(s.ALWAYS);break;case 2:s.depthFunc(s.LESS);break;case 3:s.depthFunc(s.LEQUAL);break;case 4:s.depthFunc(s.EQUAL);break;case 5:s.depthFunc(s.GEQUAL);break;case 6:s.depthFunc(s.GREATER);break;case 7:s.depthFunc(s.NOTEQUAL);break;default:s.depthFunc(s.LEQUAL)}j=le}},setLocked:function(le){D=le},setClear:function(le){ce!==le&&(ie&&(le=1-le),s.clearDepth(le),ce=le)},reset:function(){D=!1,V=null,j=null,ce=null,ie=!1}}}function i(){let D=!1,ie=null,V=null,j=null,ce=null,le=null,Pe=null,at=null,yt=null;return{setTest:function(Ke){D||(Ke?ae(s.STENCIL_TEST):be(s.STENCIL_TEST))},setMask:function(Ke){ie!==Ke&&!D&&(s.stencilMask(Ke),ie=Ke)},setFunc:function(Ke,qt,an){(V!==Ke||j!==qt||ce!==an)&&(s.stencilFunc(Ke,qt,an),V=Ke,j=qt,ce=an)},setOp:function(Ke,qt,an){(le!==Ke||Pe!==qt||at!==an)&&(s.stencilOp(Ke,qt,an),le=Ke,Pe=qt,at=an)},setLocked:function(Ke){D=Ke},setClear:function(Ke){yt!==Ke&&(s.clearStencil(Ke),yt=Ke)},reset:function(){D=!1,ie=null,V=null,j=null,ce=null,le=null,Pe=null,at=null,yt=null}}}const r=new t,a=new n,l=new i,o=new WeakMap,c=new WeakMap;let h={},f={},u=new WeakMap,m=[],g=null,v=!1,p=null,d=null,E=null,T=null,S=null,P=null,A=null,R=new De(0,0,0),U=0,y=!1,M=null,C=null,G=null,N=null,z=null;const K=s.getParameter(s.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let X=!1,Q=0;const H=s.getParameter(s.VERSION);H.indexOf("WebGL")!==-1?(Q=parseFloat(/^WebGL (\d)/.exec(H)[1]),X=Q>=1):H.indexOf("OpenGL ES")!==-1&&(Q=parseFloat(/^OpenGL ES (\d)/.exec(H)[1]),X=Q>=2);let re=null,de={};const xe=s.getParameter(s.SCISSOR_BOX),Ne=s.getParameter(s.VIEWPORT),et=new Je().fromArray(xe),q=new Je().fromArray(Ne);function te(D,ie,V,j){const ce=new Uint8Array(4),le=s.createTexture();s.bindTexture(D,le),s.texParameteri(D,s.TEXTURE_MIN_FILTER,s.NEAREST),s.texParameteri(D,s.TEXTURE_MAG_FILTER,s.NEAREST);for(let Pe=0;Pe<V;Pe++)D===s.TEXTURE_3D||D===s.TEXTURE_2D_ARRAY?s.texImage3D(ie,0,s.RGBA,1,1,j,0,s.RGBA,s.UNSIGNED_BYTE,ce):s.texImage2D(ie+Pe,0,s.RGBA,1,1,0,s.RGBA,s.UNSIGNED_BYTE,ce);return le}const ge={};ge[s.TEXTURE_2D]=te(s.TEXTURE_2D,s.TEXTURE_2D,1),ge[s.TEXTURE_CUBE_MAP]=te(s.TEXTURE_CUBE_MAP,s.TEXTURE_CUBE_MAP_POSITIVE_X,6),ge[s.TEXTURE_2D_ARRAY]=te(s.TEXTURE_2D_ARRAY,s.TEXTURE_2D_ARRAY,1,1),ge[s.TEXTURE_3D]=te(s.TEXTURE_3D,s.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),l.setClear(0),ae(s.DEPTH_TEST),a.setFunc(3),ze(!1),Ge(1),ae(s.CULL_FACE),w(0);function ae(D){h[D]!==!0&&(s.enable(D),h[D]=!0)}function be(D){h[D]!==!1&&(s.disable(D),h[D]=!1)}function qe(D,ie){return f[D]!==ie?(s.bindFramebuffer(D,ie),f[D]=ie,D===s.DRAW_FRAMEBUFFER&&(f[s.FRAMEBUFFER]=ie),D===s.FRAMEBUFFER&&(f[s.DRAW_FRAMEBUFFER]=ie),!0):!1}function Ee(D,ie){let V=m,j=!1;if(D){V=u.get(ie),V===void 0&&(V=[],u.set(ie,V));const ce=D.textures;if(V.length!==ce.length||V[0]!==s.COLOR_ATTACHMENT0){for(let le=0,Pe=ce.length;le<Pe;le++)V[le]=s.COLOR_ATTACHMENT0+le;V.length=ce.length,j=!0}}else V[0]!==s.BACK&&(V[0]=s.BACK,j=!0);j&&s.drawBuffers(V)}function lt(D){return g!==D?(s.useProgram(D),g=D,!0):!1}const rt={100:s.FUNC_ADD,101:s.FUNC_SUBTRACT,102:s.FUNC_REVERSE_SUBTRACT};rt[103]=s.MIN,rt[104]=s.MAX;const ke={200:s.ZERO,201:s.ONE,202:s.SRC_COLOR,204:s.SRC_ALPHA,210:s.SRC_ALPHA_SATURATE,208:s.DST_COLOR,206:s.DST_ALPHA,203:s.ONE_MINUS_SRC_COLOR,205:s.ONE_MINUS_SRC_ALPHA,209:s.ONE_MINUS_DST_COLOR,207:s.ONE_MINUS_DST_ALPHA,211:s.CONSTANT_COLOR,212:s.ONE_MINUS_CONSTANT_COLOR,213:s.CONSTANT_ALPHA,214:s.ONE_MINUS_CONSTANT_ALPHA};function w(D,ie,V,j,ce,le,Pe,at,yt,Ke){if(D===0){v===!0&&(be(s.BLEND),v=!1);return}if(v===!1&&(ae(s.BLEND),v=!0),D!==5){if(D!==p||Ke!==y){if((d!==100||S!==100)&&(s.blendEquation(s.FUNC_ADD),d=100,S=100),Ke)switch(D){case 1:s.blendFuncSeparate(s.ONE,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case 2:s.blendFunc(s.ONE,s.ONE);break;case 3:s.blendFuncSeparate(s.ZERO,s.ONE_MINUS_SRC_COLOR,s.ZERO,s.ONE);break;case 4:s.blendFuncSeparate(s.ZERO,s.SRC_COLOR,s.ZERO,s.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",D);break}else switch(D){case 1:s.blendFuncSeparate(s.SRC_ALPHA,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case 2:s.blendFunc(s.SRC_ALPHA,s.ONE);break;case 3:s.blendFuncSeparate(s.ZERO,s.ONE_MINUS_SRC_COLOR,s.ZERO,s.ONE);break;case 4:s.blendFunc(s.ZERO,s.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",D);break}E=null,T=null,P=null,A=null,R.set(0,0,0),U=0,p=D,y=Ke}return}ce=ce||ie,le=le||V,Pe=Pe||j,(ie!==d||ce!==S)&&(s.blendEquationSeparate(rt[ie],rt[ce]),d=ie,S=ce),(V!==E||j!==T||le!==P||Pe!==A)&&(s.blendFuncSeparate(ke[V],ke[j],ke[le],ke[Pe]),E=V,T=j,P=le,A=Pe),(at.equals(R)===!1||yt!==U)&&(s.blendColor(at.r,at.g,at.b,yt),R.copy(at),U=yt),p=D,y=!1}function Nt(D,ie){D.side===2?be(s.CULL_FACE):ae(s.CULL_FACE);let V=D.side===1;ie&&(V=!V),ze(V),D.blending===1&&D.transparent===!1?w(0):w(D.blending,D.blendEquation,D.blendSrc,D.blendDst,D.blendEquationAlpha,D.blendSrcAlpha,D.blendDstAlpha,D.blendColor,D.blendAlpha,D.premultipliedAlpha),a.setFunc(D.depthFunc),a.setTest(D.depthTest),a.setMask(D.depthWrite),r.setMask(D.colorWrite);const j=D.stencilWrite;l.setTest(j),j&&(l.setMask(D.stencilWriteMask),l.setFunc(D.stencilFunc,D.stencilRef,D.stencilFuncMask),l.setOp(D.stencilFail,D.stencilZFail,D.stencilZPass)),it(D.polygonOffset,D.polygonOffsetFactor,D.polygonOffsetUnits),D.alphaToCoverage===!0?ae(s.SAMPLE_ALPHA_TO_COVERAGE):be(s.SAMPLE_ALPHA_TO_COVERAGE)}function ze(D){M!==D&&(D?s.frontFace(s.CW):s.frontFace(s.CCW),M=D)}function Ge(D){D!==0?(ae(s.CULL_FACE),D!==C&&(D===1?s.cullFace(s.BACK):D===2?s.cullFace(s.FRONT):s.cullFace(s.FRONT_AND_BACK))):be(s.CULL_FACE),C=D}function Me(D){D!==G&&(X&&s.lineWidth(D),G=D)}function it(D,ie,V){D?(ae(s.POLYGON_OFFSET_FILL),(N!==ie||z!==V)&&(s.polygonOffset(ie,V),N=ie,z=V)):be(s.POLYGON_OFFSET_FILL)}function ve(D){D?ae(s.SCISSOR_TEST):be(s.SCISSOR_TEST)}function b(D){D===void 0&&(D=s.TEXTURE0+K-1),re!==D&&(s.activeTexture(D),re=D)}function _(D,ie,V){V===void 0&&(re===null?V=s.TEXTURE0+K-1:V=re);let j=de[V];j===void 0&&(j={type:void 0,texture:void 0},de[V]=j),(j.type!==D||j.texture!==ie)&&(re!==V&&(s.activeTexture(V),re=V),s.bindTexture(D,ie||ge[D]),j.type=D,j.texture=ie)}function B(){const D=de[re];D!==void 0&&D.type!==void 0&&(s.bindTexture(D.type,null),D.type=void 0,D.texture=void 0)}function Y(){try{s.compressedTexImage2D(...arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function Z(){try{s.compressedTexImage3D(...arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function $(){try{s.texSubImage2D(...arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function _e(){try{s.texSubImage3D(...arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function oe(){try{s.compressedTexSubImage2D(...arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function fe(){try{s.compressedTexSubImage3D(...arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function Ve(){try{s.texStorage2D(...arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function ee(){try{s.texStorage3D(...arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function ue(){try{s.texImage2D(...arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function Te(){try{s.texImage3D(...arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function Ae(D){et.equals(D)===!1&&(s.scissor(D.x,D.y,D.z,D.w),et.copy(D))}function pe(D){q.equals(D)===!1&&(s.viewport(D.x,D.y,D.z,D.w),q.copy(D))}function He(D,ie){let V=c.get(ie);V===void 0&&(V=new WeakMap,c.set(ie,V));let j=V.get(D);j===void 0&&(j=s.getUniformBlockIndex(ie,D.name),V.set(D,j))}function Fe(D,ie){const j=c.get(ie).get(D);o.get(ie)!==j&&(s.uniformBlockBinding(ie,j,D.__bindingPointIndex),o.set(ie,j))}function tt(){s.disable(s.BLEND),s.disable(s.CULL_FACE),s.disable(s.DEPTH_TEST),s.disable(s.POLYGON_OFFSET_FILL),s.disable(s.SCISSOR_TEST),s.disable(s.STENCIL_TEST),s.disable(s.SAMPLE_ALPHA_TO_COVERAGE),s.blendEquation(s.FUNC_ADD),s.blendFunc(s.ONE,s.ZERO),s.blendFuncSeparate(s.ONE,s.ZERO,s.ONE,s.ZERO),s.blendColor(0,0,0,0),s.colorMask(!0,!0,!0,!0),s.clearColor(0,0,0,0),s.depthMask(!0),s.depthFunc(s.LESS),a.setReversed(!1),s.clearDepth(1),s.stencilMask(4294967295),s.stencilFunc(s.ALWAYS,0,4294967295),s.stencilOp(s.KEEP,s.KEEP,s.KEEP),s.clearStencil(0),s.cullFace(s.BACK),s.frontFace(s.CCW),s.polygonOffset(0,0),s.activeTexture(s.TEXTURE0),s.bindFramebuffer(s.FRAMEBUFFER,null),s.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),s.bindFramebuffer(s.READ_FRAMEBUFFER,null),s.useProgram(null),s.lineWidth(1),s.scissor(0,0,s.canvas.width,s.canvas.height),s.viewport(0,0,s.canvas.width,s.canvas.height),h={},re=null,de={},f={},u=new WeakMap,m=[],g=null,v=!1,p=null,d=null,E=null,T=null,S=null,P=null,A=null,R=new De(0,0,0),U=0,y=!1,M=null,C=null,G=null,N=null,z=null,et.set(0,0,s.canvas.width,s.canvas.height),q.set(0,0,s.canvas.width,s.canvas.height),r.reset(),a.reset(),l.reset()}return{buffers:{color:r,depth:a,stencil:l},enable:ae,disable:be,bindFramebuffer:qe,drawBuffers:Ee,useProgram:lt,setBlending:w,setMaterial:Nt,setFlipSided:ze,setCullFace:Ge,setLineWidth:Me,setPolygonOffset:it,setScissorTest:ve,activeTexture:b,bindTexture:_,unbindTexture:B,compressedTexImage2D:Y,compressedTexImage3D:Z,texImage2D:ue,texImage3D:Te,updateUBOMapping:He,uniformBlockBinding:Fe,texStorage2D:Ve,texStorage3D:ee,texSubImage2D:$,texSubImage3D:_e,compressedTexSubImage2D:oe,compressedTexSubImage3D:fe,scissor:Ae,viewport:pe,reset:tt}}function fd(s,e,t,n,i,r,a){const l=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,o=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new Oe,h=new WeakMap;let f;const u=new WeakMap;let m=!1;try{m=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(b,_){return m?new OffscreenCanvas(b,_):Mi("canvas")}function v(b,_,B){let Y=1;const Z=ve(b);if((Z.width>B||Z.height>B)&&(Y=B/Math.max(Z.width,Z.height)),Y<1)if(typeof HTMLImageElement<"u"&&b instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&b instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&b instanceof ImageBitmap||typeof VideoFrame<"u"&&b instanceof VideoFrame){const $=Math.floor(Y*Z.width),_e=Math.floor(Y*Z.height);f===void 0&&(f=g($,_e));const oe=_?g($,_e):f;return oe.width=$,oe.height=_e,oe.getContext("2d").drawImage(b,0,0,$,_e),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+Z.width+"x"+Z.height+") to ("+$+"x"+_e+")."),oe}else return"data"in b&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+Z.width+"x"+Z.height+")."),b;return b}function p(b){return b.generateMipmaps}function d(b){s.generateMipmap(b)}function E(b){return b.isWebGLCubeRenderTarget?s.TEXTURE_CUBE_MAP:b.isWebGL3DRenderTarget?s.TEXTURE_3D:b.isWebGLArrayRenderTarget||b.isCompressedArrayTexture?s.TEXTURE_2D_ARRAY:s.TEXTURE_2D}function T(b,_,B,Y,Z=!1){if(b!==null){if(s[b]!==void 0)return s[b];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+b+"'")}let $=_;if(_===s.RED&&(B===s.FLOAT&&($=s.R32F),B===s.HALF_FLOAT&&($=s.R16F),B===s.UNSIGNED_BYTE&&($=s.R8)),_===s.RED_INTEGER&&(B===s.UNSIGNED_BYTE&&($=s.R8UI),B===s.UNSIGNED_SHORT&&($=s.R16UI),B===s.UNSIGNED_INT&&($=s.R32UI),B===s.BYTE&&($=s.R8I),B===s.SHORT&&($=s.R16I),B===s.INT&&($=s.R32I)),_===s.RG&&(B===s.FLOAT&&($=s.RG32F),B===s.HALF_FLOAT&&($=s.RG16F),B===s.UNSIGNED_BYTE&&($=s.RG8)),_===s.RG_INTEGER&&(B===s.UNSIGNED_BYTE&&($=s.RG8UI),B===s.UNSIGNED_SHORT&&($=s.RG16UI),B===s.UNSIGNED_INT&&($=s.RG32UI),B===s.BYTE&&($=s.RG8I),B===s.SHORT&&($=s.RG16I),B===s.INT&&($=s.RG32I)),_===s.RGB_INTEGER&&(B===s.UNSIGNED_BYTE&&($=s.RGB8UI),B===s.UNSIGNED_SHORT&&($=s.RGB16UI),B===s.UNSIGNED_INT&&($=s.RGB32UI),B===s.BYTE&&($=s.RGB8I),B===s.SHORT&&($=s.RGB16I),B===s.INT&&($=s.RGB32I)),_===s.RGBA_INTEGER&&(B===s.UNSIGNED_BYTE&&($=s.RGBA8UI),B===s.UNSIGNED_SHORT&&($=s.RGBA16UI),B===s.UNSIGNED_INT&&($=s.RGBA32UI),B===s.BYTE&&($=s.RGBA8I),B===s.SHORT&&($=s.RGBA16I),B===s.INT&&($=s.RGBA32I)),_===s.RGB&&B===s.UNSIGNED_INT_5_9_9_9_REV&&($=s.RGB9_E5),_===s.RGBA){const _e=Z?xi:Xe.getTransfer(Y);B===s.FLOAT&&($=s.RGBA32F),B===s.HALF_FLOAT&&($=s.RGBA16F),B===s.UNSIGNED_BYTE&&($=_e===Ze?s.SRGB8_ALPHA8:s.RGBA8),B===s.UNSIGNED_SHORT_4_4_4_4&&($=s.RGBA4),B===s.UNSIGNED_SHORT_5_5_5_1&&($=s.RGB5_A1)}return($===s.R16F||$===s.R32F||$===s.RG16F||$===s.RG32F||$===s.RGBA16F||$===s.RGBA32F)&&e.get("EXT_color_buffer_float"),$}function S(b,_){let B;return b?_===null||_===1014||_===1020?B=s.DEPTH24_STENCIL8:_===1015?B=s.DEPTH32F_STENCIL8:_===1012&&(B=s.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):_===null||_===1014||_===1020?B=s.DEPTH_COMPONENT24:_===1015?B=s.DEPTH_COMPONENT32F:_===1012&&(B=s.DEPTH_COMPONENT16),B}function P(b,_){return p(b)===!0||b.isFramebufferTexture&&b.minFilter!==1003&&b.minFilter!==1006?Math.log2(Math.max(_.width,_.height))+1:b.mipmaps!==void 0&&b.mipmaps.length>0?b.mipmaps.length:b.isCompressedTexture&&Array.isArray(b.image)?_.mipmaps.length:1}function A(b){const _=b.target;_.removeEventListener("dispose",A),U(_),_.isVideoTexture&&h.delete(_)}function R(b){const _=b.target;_.removeEventListener("dispose",R),M(_)}function U(b){const _=n.get(b);if(_.__webglInit===void 0)return;const B=b.source,Y=u.get(B);if(Y){const Z=Y[_.__cacheKey];Z.usedTimes--,Z.usedTimes===0&&y(b),Object.keys(Y).length===0&&u.delete(B)}n.remove(b)}function y(b){const _=n.get(b);s.deleteTexture(_.__webglTexture);const B=b.source,Y=u.get(B);delete Y[_.__cacheKey],a.memory.textures--}function M(b){const _=n.get(b);if(b.depthTexture&&(b.depthTexture.dispose(),n.remove(b.depthTexture)),b.isWebGLCubeRenderTarget)for(let Y=0;Y<6;Y++){if(Array.isArray(_.__webglFramebuffer[Y]))for(let Z=0;Z<_.__webglFramebuffer[Y].length;Z++)s.deleteFramebuffer(_.__webglFramebuffer[Y][Z]);else s.deleteFramebuffer(_.__webglFramebuffer[Y]);_.__webglDepthbuffer&&s.deleteRenderbuffer(_.__webglDepthbuffer[Y])}else{if(Array.isArray(_.__webglFramebuffer))for(let Y=0;Y<_.__webglFramebuffer.length;Y++)s.deleteFramebuffer(_.__webglFramebuffer[Y]);else s.deleteFramebuffer(_.__webglFramebuffer);if(_.__webglDepthbuffer&&s.deleteRenderbuffer(_.__webglDepthbuffer),_.__webglMultisampledFramebuffer&&s.deleteFramebuffer(_.__webglMultisampledFramebuffer),_.__webglColorRenderbuffer)for(let Y=0;Y<_.__webglColorRenderbuffer.length;Y++)_.__webglColorRenderbuffer[Y]&&s.deleteRenderbuffer(_.__webglColorRenderbuffer[Y]);_.__webglDepthRenderbuffer&&s.deleteRenderbuffer(_.__webglDepthRenderbuffer)}const B=b.textures;for(let Y=0,Z=B.length;Y<Z;Y++){const $=n.get(B[Y]);$.__webglTexture&&(s.deleteTexture($.__webglTexture),a.memory.textures--),n.remove(B[Y])}n.remove(b)}let C=0;function G(){C=0}function N(){const b=C;return b>=i.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+b+" texture units while this GPU supports only "+i.maxTextures),C+=1,b}function z(b){const _=[];return _.push(b.wrapS),_.push(b.wrapT),_.push(b.wrapR||0),_.push(b.magFilter),_.push(b.minFilter),_.push(b.anisotropy),_.push(b.internalFormat),_.push(b.format),_.push(b.type),_.push(b.generateMipmaps),_.push(b.premultiplyAlpha),_.push(b.flipY),_.push(b.unpackAlignment),_.push(b.colorSpace),_.join()}function K(b,_){const B=n.get(b);if(b.isVideoTexture&&Me(b),b.isRenderTargetTexture===!1&&b.version>0&&B.__version!==b.version){const Y=b.image;if(Y===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(Y.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{q(B,b,_);return}}t.bindTexture(s.TEXTURE_2D,B.__webglTexture,s.TEXTURE0+_)}function X(b,_){const B=n.get(b);if(b.version>0&&B.__version!==b.version){q(B,b,_);return}t.bindTexture(s.TEXTURE_2D_ARRAY,B.__webglTexture,s.TEXTURE0+_)}function Q(b,_){const B=n.get(b);if(b.version>0&&B.__version!==b.version){q(B,b,_);return}t.bindTexture(s.TEXTURE_3D,B.__webglTexture,s.TEXTURE0+_)}function H(b,_){const B=n.get(b);if(b.version>0&&B.__version!==b.version){te(B,b,_);return}t.bindTexture(s.TEXTURE_CUBE_MAP,B.__webglTexture,s.TEXTURE0+_)}const re={1e3:s.REPEAT,1001:s.CLAMP_TO_EDGE,1002:s.MIRRORED_REPEAT},de={1003:s.NEAREST,1004:s.NEAREST_MIPMAP_NEAREST,1005:s.NEAREST_MIPMAP_LINEAR,1006:s.LINEAR,1007:s.LINEAR_MIPMAP_NEAREST,1008:s.LINEAR_MIPMAP_LINEAR},xe={512:s.NEVER,519:s.ALWAYS,513:s.LESS,515:s.LEQUAL,514:s.EQUAL,518:s.GEQUAL,516:s.GREATER,517:s.NOTEQUAL};function Ne(b,_){if(_.type===1015&&e.has("OES_texture_float_linear")===!1&&(_.magFilter===1006||_.magFilter===1007||_.magFilter===1005||_.magFilter===1008||_.minFilter===1006||_.minFilter===1007||_.minFilter===1005||_.minFilter===1008)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),s.texParameteri(b,s.TEXTURE_WRAP_S,re[_.wrapS]),s.texParameteri(b,s.TEXTURE_WRAP_T,re[_.wrapT]),(b===s.TEXTURE_3D||b===s.TEXTURE_2D_ARRAY)&&s.texParameteri(b,s.TEXTURE_WRAP_R,re[_.wrapR]),s.texParameteri(b,s.TEXTURE_MAG_FILTER,de[_.magFilter]),s.texParameteri(b,s.TEXTURE_MIN_FILTER,de[_.minFilter]),_.compareFunction&&(s.texParameteri(b,s.TEXTURE_COMPARE_MODE,s.COMPARE_REF_TO_TEXTURE),s.texParameteri(b,s.TEXTURE_COMPARE_FUNC,xe[_.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(_.magFilter===1003||_.minFilter!==1005&&_.minFilter!==1008||_.type===1015&&e.has("OES_texture_float_linear")===!1)return;if(_.anisotropy>1||n.get(_).__currentAnisotropy){const B=e.get("EXT_texture_filter_anisotropic");s.texParameterf(b,B.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(_.anisotropy,i.getMaxAnisotropy())),n.get(_).__currentAnisotropy=_.anisotropy}}}function et(b,_){let B=!1;b.__webglInit===void 0&&(b.__webglInit=!0,_.addEventListener("dispose",A));const Y=_.source;let Z=u.get(Y);Z===void 0&&(Z={},u.set(Y,Z));const $=z(_);if($!==b.__cacheKey){Z[$]===void 0&&(Z[$]={texture:s.createTexture(),usedTimes:0},a.memory.textures++,B=!0),Z[$].usedTimes++;const _e=Z[b.__cacheKey];_e!==void 0&&(Z[b.__cacheKey].usedTimes--,_e.usedTimes===0&&y(_)),b.__cacheKey=$,b.__webglTexture=Z[$].texture}return B}function q(b,_,B){let Y=s.TEXTURE_2D;(_.isDataArrayTexture||_.isCompressedArrayTexture)&&(Y=s.TEXTURE_2D_ARRAY),_.isData3DTexture&&(Y=s.TEXTURE_3D);const Z=et(b,_),$=_.source;t.bindTexture(Y,b.__webglTexture,s.TEXTURE0+B);const _e=n.get($);if($.version!==_e.__version||Z===!0){t.activeTexture(s.TEXTURE0+B);const oe=Xe.getPrimaries(Xe.workingColorSpace),fe=_.colorSpace===""?null:Xe.getPrimaries(_.colorSpace),Ve=_.colorSpace===""||oe===fe?s.NONE:s.BROWSER_DEFAULT_WEBGL;s.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,_.flipY),s.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,_.premultiplyAlpha),s.pixelStorei(s.UNPACK_ALIGNMENT,_.unpackAlignment),s.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,Ve);let ee=v(_.image,!1,i.maxTextureSize);ee=it(_,ee);const ue=r.convert(_.format,_.colorSpace),Te=r.convert(_.type);let Ae=T(_.internalFormat,ue,Te,_.colorSpace,_.isVideoTexture);Ne(Y,_);let pe;const He=_.mipmaps,Fe=_.isVideoTexture!==!0,tt=_e.__version===void 0||Z===!0,D=$.dataReady,ie=P(_,ee);if(_.isDepthTexture)Ae=S(_.format===1027,_.type),tt&&(Fe?t.texStorage2D(s.TEXTURE_2D,1,Ae,ee.width,ee.height):t.texImage2D(s.TEXTURE_2D,0,Ae,ee.width,ee.height,0,ue,Te,null));else if(_.isDataTexture)if(He.length>0){Fe&&tt&&t.texStorage2D(s.TEXTURE_2D,ie,Ae,He[0].width,He[0].height);for(let V=0,j=He.length;V<j;V++)pe=He[V],Fe?D&&t.texSubImage2D(s.TEXTURE_2D,V,0,0,pe.width,pe.height,ue,Te,pe.data):t.texImage2D(s.TEXTURE_2D,V,Ae,pe.width,pe.height,0,ue,Te,pe.data);_.generateMipmaps=!1}else Fe?(tt&&t.texStorage2D(s.TEXTURE_2D,ie,Ae,ee.width,ee.height),D&&t.texSubImage2D(s.TEXTURE_2D,0,0,0,ee.width,ee.height,ue,Te,ee.data)):t.texImage2D(s.TEXTURE_2D,0,Ae,ee.width,ee.height,0,ue,Te,ee.data);else if(_.isCompressedTexture)if(_.isCompressedArrayTexture){Fe&&tt&&t.texStorage3D(s.TEXTURE_2D_ARRAY,ie,Ae,He[0].width,He[0].height,ee.depth);for(let V=0,j=He.length;V<j;V++)if(pe=He[V],_.format!==1023)if(ue!==null)if(Fe){if(D)if(_.layerUpdates.size>0){const ce=Nr(pe.width,pe.height,_.format,_.type);for(const le of _.layerUpdates){const Pe=pe.data.subarray(le*ce/pe.data.BYTES_PER_ELEMENT,(le+1)*ce/pe.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,V,0,0,le,pe.width,pe.height,1,ue,Pe)}_.clearLayerUpdates()}else t.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,V,0,0,0,pe.width,pe.height,ee.depth,ue,pe.data)}else t.compressedTexImage3D(s.TEXTURE_2D_ARRAY,V,Ae,pe.width,pe.height,ee.depth,0,pe.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else Fe?D&&t.texSubImage3D(s.TEXTURE_2D_ARRAY,V,0,0,0,pe.width,pe.height,ee.depth,ue,Te,pe.data):t.texImage3D(s.TEXTURE_2D_ARRAY,V,Ae,pe.width,pe.height,ee.depth,0,ue,Te,pe.data)}else{Fe&&tt&&t.texStorage2D(s.TEXTURE_2D,ie,Ae,He[0].width,He[0].height);for(let V=0,j=He.length;V<j;V++)pe=He[V],_.format!==1023?ue!==null?Fe?D&&t.compressedTexSubImage2D(s.TEXTURE_2D,V,0,0,pe.width,pe.height,ue,pe.data):t.compressedTexImage2D(s.TEXTURE_2D,V,Ae,pe.width,pe.height,0,pe.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):Fe?D&&t.texSubImage2D(s.TEXTURE_2D,V,0,0,pe.width,pe.height,ue,Te,pe.data):t.texImage2D(s.TEXTURE_2D,V,Ae,pe.width,pe.height,0,ue,Te,pe.data)}else if(_.isDataArrayTexture)if(Fe){if(tt&&t.texStorage3D(s.TEXTURE_2D_ARRAY,ie,Ae,ee.width,ee.height,ee.depth),D)if(_.layerUpdates.size>0){const V=Nr(ee.width,ee.height,_.format,_.type);for(const j of _.layerUpdates){const ce=ee.data.subarray(j*V/ee.data.BYTES_PER_ELEMENT,(j+1)*V/ee.data.BYTES_PER_ELEMENT);t.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,j,ee.width,ee.height,1,ue,Te,ce)}_.clearLayerUpdates()}else t.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,0,ee.width,ee.height,ee.depth,ue,Te,ee.data)}else t.texImage3D(s.TEXTURE_2D_ARRAY,0,Ae,ee.width,ee.height,ee.depth,0,ue,Te,ee.data);else if(_.isData3DTexture)Fe?(tt&&t.texStorage3D(s.TEXTURE_3D,ie,Ae,ee.width,ee.height,ee.depth),D&&t.texSubImage3D(s.TEXTURE_3D,0,0,0,0,ee.width,ee.height,ee.depth,ue,Te,ee.data)):t.texImage3D(s.TEXTURE_3D,0,Ae,ee.width,ee.height,ee.depth,0,ue,Te,ee.data);else if(_.isFramebufferTexture){if(tt)if(Fe)t.texStorage2D(s.TEXTURE_2D,ie,Ae,ee.width,ee.height);else{let V=ee.width,j=ee.height;for(let ce=0;ce<ie;ce++)t.texImage2D(s.TEXTURE_2D,ce,Ae,V,j,0,ue,Te,null),V>>=1,j>>=1}}else if(He.length>0){if(Fe&&tt){const V=ve(He[0]);t.texStorage2D(s.TEXTURE_2D,ie,Ae,V.width,V.height)}for(let V=0,j=He.length;V<j;V++)pe=He[V],Fe?D&&t.texSubImage2D(s.TEXTURE_2D,V,0,0,ue,Te,pe):t.texImage2D(s.TEXTURE_2D,V,Ae,ue,Te,pe);_.generateMipmaps=!1}else if(Fe){if(tt){const V=ve(ee);t.texStorage2D(s.TEXTURE_2D,ie,Ae,V.width,V.height)}D&&t.texSubImage2D(s.TEXTURE_2D,0,0,0,ue,Te,ee)}else t.texImage2D(s.TEXTURE_2D,0,Ae,ue,Te,ee);p(_)&&d(Y),_e.__version=$.version,_.onUpdate&&_.onUpdate(_)}b.__version=_.version}function te(b,_,B){if(_.image.length!==6)return;const Y=et(b,_),Z=_.source;t.bindTexture(s.TEXTURE_CUBE_MAP,b.__webglTexture,s.TEXTURE0+B);const $=n.get(Z);if(Z.version!==$.__version||Y===!0){t.activeTexture(s.TEXTURE0+B);const _e=Xe.getPrimaries(Xe.workingColorSpace),oe=_.colorSpace===""?null:Xe.getPrimaries(_.colorSpace),fe=_.colorSpace===""||_e===oe?s.NONE:s.BROWSER_DEFAULT_WEBGL;s.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,_.flipY),s.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,_.premultiplyAlpha),s.pixelStorei(s.UNPACK_ALIGNMENT,_.unpackAlignment),s.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,fe);const Ve=_.isCompressedTexture||_.image[0].isCompressedTexture,ee=_.image[0]&&_.image[0].isDataTexture,ue=[];for(let j=0;j<6;j++)!Ve&&!ee?ue[j]=v(_.image[j],!0,i.maxCubemapSize):ue[j]=ee?_.image[j].image:_.image[j],ue[j]=it(_,ue[j]);const Te=ue[0],Ae=r.convert(_.format,_.colorSpace),pe=r.convert(_.type),He=T(_.internalFormat,Ae,pe,_.colorSpace),Fe=_.isVideoTexture!==!0,tt=$.__version===void 0||Y===!0,D=Z.dataReady;let ie=P(_,Te);Ne(s.TEXTURE_CUBE_MAP,_);let V;if(Ve){Fe&&tt&&t.texStorage2D(s.TEXTURE_CUBE_MAP,ie,He,Te.width,Te.height);for(let j=0;j<6;j++){V=ue[j].mipmaps;for(let ce=0;ce<V.length;ce++){const le=V[ce];_.format!==1023?Ae!==null?Fe?D&&t.compressedTexSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+j,ce,0,0,le.width,le.height,Ae,le.data):t.compressedTexImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+j,ce,He,le.width,le.height,0,le.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Fe?D&&t.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+j,ce,0,0,le.width,le.height,Ae,pe,le.data):t.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+j,ce,He,le.width,le.height,0,Ae,pe,le.data)}}}else{if(V=_.mipmaps,Fe&&tt){V.length>0&&ie++;const j=ve(ue[0]);t.texStorage2D(s.TEXTURE_CUBE_MAP,ie,He,j.width,j.height)}for(let j=0;j<6;j++)if(ee){Fe?D&&t.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+j,0,0,0,ue[j].width,ue[j].height,Ae,pe,ue[j].data):t.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+j,0,He,ue[j].width,ue[j].height,0,Ae,pe,ue[j].data);for(let ce=0;ce<V.length;ce++){const Pe=V[ce].image[j].image;Fe?D&&t.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+j,ce+1,0,0,Pe.width,Pe.height,Ae,pe,Pe.data):t.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+j,ce+1,He,Pe.width,Pe.height,0,Ae,pe,Pe.data)}}else{Fe?D&&t.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+j,0,0,0,Ae,pe,ue[j]):t.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+j,0,He,Ae,pe,ue[j]);for(let ce=0;ce<V.length;ce++){const le=V[ce];Fe?D&&t.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+j,ce+1,0,0,Ae,pe,le.image[j]):t.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+j,ce+1,He,Ae,pe,le.image[j])}}}p(_)&&d(s.TEXTURE_CUBE_MAP),$.__version=Z.version,_.onUpdate&&_.onUpdate(_)}b.__version=_.version}function ge(b,_,B,Y,Z,$){const _e=r.convert(B.format,B.colorSpace),oe=r.convert(B.type),fe=T(B.internalFormat,_e,oe,B.colorSpace),Ve=n.get(_),ee=n.get(B);if(ee.__renderTarget=_,!Ve.__hasExternalTextures){const ue=Math.max(1,_.width>>$),Te=Math.max(1,_.height>>$);Z===s.TEXTURE_3D||Z===s.TEXTURE_2D_ARRAY?t.texImage3D(Z,$,fe,ue,Te,_.depth,0,_e,oe,null):t.texImage2D(Z,$,fe,ue,Te,0,_e,oe,null)}t.bindFramebuffer(s.FRAMEBUFFER,b),Ge(_)?l.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,Y,Z,ee.__webglTexture,0,ze(_)):(Z===s.TEXTURE_2D||Z>=s.TEXTURE_CUBE_MAP_POSITIVE_X&&Z<=s.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&s.framebufferTexture2D(s.FRAMEBUFFER,Y,Z,ee.__webglTexture,$),t.bindFramebuffer(s.FRAMEBUFFER,null)}function ae(b,_,B){if(s.bindRenderbuffer(s.RENDERBUFFER,b),_.depthBuffer){const Y=_.depthTexture,Z=Y&&Y.isDepthTexture?Y.type:null,$=S(_.stencilBuffer,Z),_e=_.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,oe=ze(_);Ge(_)?l.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,oe,$,_.width,_.height):B?s.renderbufferStorageMultisample(s.RENDERBUFFER,oe,$,_.width,_.height):s.renderbufferStorage(s.RENDERBUFFER,$,_.width,_.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,_e,s.RENDERBUFFER,b)}else{const Y=_.textures;for(let Z=0;Z<Y.length;Z++){const $=Y[Z],_e=r.convert($.format,$.colorSpace),oe=r.convert($.type),fe=T($.internalFormat,_e,oe,$.colorSpace),Ve=ze(_);B&&Ge(_)===!1?s.renderbufferStorageMultisample(s.RENDERBUFFER,Ve,fe,_.width,_.height):Ge(_)?l.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,Ve,fe,_.width,_.height):s.renderbufferStorage(s.RENDERBUFFER,fe,_.width,_.height)}}s.bindRenderbuffer(s.RENDERBUFFER,null)}function be(b,_){if(_&&_.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(t.bindFramebuffer(s.FRAMEBUFFER,b),!(_.depthTexture&&_.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");const Y=n.get(_.depthTexture);Y.__renderTarget=_,(!Y.__webglTexture||_.depthTexture.image.width!==_.width||_.depthTexture.image.height!==_.height)&&(_.depthTexture.image.width=_.width,_.depthTexture.image.height=_.height,_.depthTexture.needsUpdate=!0),K(_.depthTexture,0);const Z=Y.__webglTexture,$=ze(_);if(_.depthTexture.format===1026)Ge(_)?l.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,s.DEPTH_ATTACHMENT,s.TEXTURE_2D,Z,0,$):s.framebufferTexture2D(s.FRAMEBUFFER,s.DEPTH_ATTACHMENT,s.TEXTURE_2D,Z,0);else if(_.depthTexture.format===1027)Ge(_)?l.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,s.DEPTH_STENCIL_ATTACHMENT,s.TEXTURE_2D,Z,0,$):s.framebufferTexture2D(s.FRAMEBUFFER,s.DEPTH_STENCIL_ATTACHMENT,s.TEXTURE_2D,Z,0);else throw new Error("Unknown depthTexture format")}function qe(b){const _=n.get(b),B=b.isWebGLCubeRenderTarget===!0;if(_.__boundDepthTexture!==b.depthTexture){const Y=b.depthTexture;if(_.__depthDisposeCallback&&_.__depthDisposeCallback(),Y){const Z=()=>{delete _.__boundDepthTexture,delete _.__depthDisposeCallback,Y.removeEventListener("dispose",Z)};Y.addEventListener("dispose",Z),_.__depthDisposeCallback=Z}_.__boundDepthTexture=Y}if(b.depthTexture&&!_.__autoAllocateDepthBuffer){if(B)throw new Error("target.depthTexture not supported in Cube render targets");be(_.__webglFramebuffer,b)}else if(B){_.__webglDepthbuffer=[];for(let Y=0;Y<6;Y++)if(t.bindFramebuffer(s.FRAMEBUFFER,_.__webglFramebuffer[Y]),_.__webglDepthbuffer[Y]===void 0)_.__webglDepthbuffer[Y]=s.createRenderbuffer(),ae(_.__webglDepthbuffer[Y],b,!1);else{const Z=b.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,$=_.__webglDepthbuffer[Y];s.bindRenderbuffer(s.RENDERBUFFER,$),s.framebufferRenderbuffer(s.FRAMEBUFFER,Z,s.RENDERBUFFER,$)}}else if(t.bindFramebuffer(s.FRAMEBUFFER,_.__webglFramebuffer),_.__webglDepthbuffer===void 0)_.__webglDepthbuffer=s.createRenderbuffer(),ae(_.__webglDepthbuffer,b,!1);else{const Y=b.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,Z=_.__webglDepthbuffer;s.bindRenderbuffer(s.RENDERBUFFER,Z),s.framebufferRenderbuffer(s.FRAMEBUFFER,Y,s.RENDERBUFFER,Z)}t.bindFramebuffer(s.FRAMEBUFFER,null)}function Ee(b,_,B){const Y=n.get(b);_!==void 0&&ge(Y.__webglFramebuffer,b,b.texture,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,0),B!==void 0&&qe(b)}function lt(b){const _=b.texture,B=n.get(b),Y=n.get(_);b.addEventListener("dispose",R);const Z=b.textures,$=b.isWebGLCubeRenderTarget===!0,_e=Z.length>1;if(_e||(Y.__webglTexture===void 0&&(Y.__webglTexture=s.createTexture()),Y.__version=_.version,a.memory.textures++),$){B.__webglFramebuffer=[];for(let oe=0;oe<6;oe++)if(_.mipmaps&&_.mipmaps.length>0){B.__webglFramebuffer[oe]=[];for(let fe=0;fe<_.mipmaps.length;fe++)B.__webglFramebuffer[oe][fe]=s.createFramebuffer()}else B.__webglFramebuffer[oe]=s.createFramebuffer()}else{if(_.mipmaps&&_.mipmaps.length>0){B.__webglFramebuffer=[];for(let oe=0;oe<_.mipmaps.length;oe++)B.__webglFramebuffer[oe]=s.createFramebuffer()}else B.__webglFramebuffer=s.createFramebuffer();if(_e)for(let oe=0,fe=Z.length;oe<fe;oe++){const Ve=n.get(Z[oe]);Ve.__webglTexture===void 0&&(Ve.__webglTexture=s.createTexture(),a.memory.textures++)}if(b.samples>0&&Ge(b)===!1){B.__webglMultisampledFramebuffer=s.createFramebuffer(),B.__webglColorRenderbuffer=[],t.bindFramebuffer(s.FRAMEBUFFER,B.__webglMultisampledFramebuffer);for(let oe=0;oe<Z.length;oe++){const fe=Z[oe];B.__webglColorRenderbuffer[oe]=s.createRenderbuffer(),s.bindRenderbuffer(s.RENDERBUFFER,B.__webglColorRenderbuffer[oe]);const Ve=r.convert(fe.format,fe.colorSpace),ee=r.convert(fe.type),ue=T(fe.internalFormat,Ve,ee,fe.colorSpace,b.isXRRenderTarget===!0),Te=ze(b);s.renderbufferStorageMultisample(s.RENDERBUFFER,Te,ue,b.width,b.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+oe,s.RENDERBUFFER,B.__webglColorRenderbuffer[oe])}s.bindRenderbuffer(s.RENDERBUFFER,null),b.depthBuffer&&(B.__webglDepthRenderbuffer=s.createRenderbuffer(),ae(B.__webglDepthRenderbuffer,b,!0)),t.bindFramebuffer(s.FRAMEBUFFER,null)}}if($){t.bindTexture(s.TEXTURE_CUBE_MAP,Y.__webglTexture),Ne(s.TEXTURE_CUBE_MAP,_);for(let oe=0;oe<6;oe++)if(_.mipmaps&&_.mipmaps.length>0)for(let fe=0;fe<_.mipmaps.length;fe++)ge(B.__webglFramebuffer[oe][fe],b,_,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+oe,fe);else ge(B.__webglFramebuffer[oe],b,_,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+oe,0);p(_)&&d(s.TEXTURE_CUBE_MAP),t.unbindTexture()}else if(_e){for(let oe=0,fe=Z.length;oe<fe;oe++){const Ve=Z[oe],ee=n.get(Ve);t.bindTexture(s.TEXTURE_2D,ee.__webglTexture),Ne(s.TEXTURE_2D,Ve),ge(B.__webglFramebuffer,b,Ve,s.COLOR_ATTACHMENT0+oe,s.TEXTURE_2D,0),p(Ve)&&d(s.TEXTURE_2D)}t.unbindTexture()}else{let oe=s.TEXTURE_2D;if((b.isWebGL3DRenderTarget||b.isWebGLArrayRenderTarget)&&(oe=b.isWebGL3DRenderTarget?s.TEXTURE_3D:s.TEXTURE_2D_ARRAY),t.bindTexture(oe,Y.__webglTexture),Ne(oe,_),_.mipmaps&&_.mipmaps.length>0)for(let fe=0;fe<_.mipmaps.length;fe++)ge(B.__webglFramebuffer[fe],b,_,s.COLOR_ATTACHMENT0,oe,fe);else ge(B.__webglFramebuffer,b,_,s.COLOR_ATTACHMENT0,oe,0);p(_)&&d(oe),t.unbindTexture()}b.depthBuffer&&qe(b)}function rt(b){const _=b.textures;for(let B=0,Y=_.length;B<Y;B++){const Z=_[B];if(p(Z)){const $=E(b),_e=n.get(Z).__webglTexture;t.bindTexture($,_e),d($),t.unbindTexture()}}}const ke=[],w=[];function Nt(b){if(b.samples>0){if(Ge(b)===!1){const _=b.textures,B=b.width,Y=b.height;let Z=s.COLOR_BUFFER_BIT;const $=b.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,_e=n.get(b),oe=_.length>1;if(oe)for(let fe=0;fe<_.length;fe++)t.bindFramebuffer(s.FRAMEBUFFER,_e.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+fe,s.RENDERBUFFER,null),t.bindFramebuffer(s.FRAMEBUFFER,_e.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+fe,s.TEXTURE_2D,null,0);t.bindFramebuffer(s.READ_FRAMEBUFFER,_e.__webglMultisampledFramebuffer),t.bindFramebuffer(s.DRAW_FRAMEBUFFER,_e.__webglFramebuffer);for(let fe=0;fe<_.length;fe++){if(b.resolveDepthBuffer&&(b.depthBuffer&&(Z|=s.DEPTH_BUFFER_BIT),b.stencilBuffer&&b.resolveStencilBuffer&&(Z|=s.STENCIL_BUFFER_BIT)),oe){s.framebufferRenderbuffer(s.READ_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.RENDERBUFFER,_e.__webglColorRenderbuffer[fe]);const Ve=n.get(_[fe]).__webglTexture;s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,Ve,0)}s.blitFramebuffer(0,0,B,Y,0,0,B,Y,Z,s.NEAREST),o===!0&&(ke.length=0,w.length=0,ke.push(s.COLOR_ATTACHMENT0+fe),b.depthBuffer&&b.resolveDepthBuffer===!1&&(ke.push($),w.push($),s.invalidateFramebuffer(s.DRAW_FRAMEBUFFER,w)),s.invalidateFramebuffer(s.READ_FRAMEBUFFER,ke))}if(t.bindFramebuffer(s.READ_FRAMEBUFFER,null),t.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),oe)for(let fe=0;fe<_.length;fe++){t.bindFramebuffer(s.FRAMEBUFFER,_e.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+fe,s.RENDERBUFFER,_e.__webglColorRenderbuffer[fe]);const Ve=n.get(_[fe]).__webglTexture;t.bindFramebuffer(s.FRAMEBUFFER,_e.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+fe,s.TEXTURE_2D,Ve,0)}t.bindFramebuffer(s.DRAW_FRAMEBUFFER,_e.__webglMultisampledFramebuffer)}else if(b.depthBuffer&&b.resolveDepthBuffer===!1&&o){const _=b.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;s.invalidateFramebuffer(s.DRAW_FRAMEBUFFER,[_])}}}function ze(b){return Math.min(i.maxSamples,b.samples)}function Ge(b){const _=n.get(b);return b.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&_.__useRenderToTexture!==!1}function Me(b){const _=a.render.frame;h.get(b)!==_&&(h.set(b,_),b.update())}function it(b,_){const B=b.colorSpace,Y=b.format,Z=b.type;return b.isCompressedTexture===!0||b.isVideoTexture===!0||B!==Ln&&B!==""&&(Xe.getTransfer(B)===Ze?(Y!==1023||Z!==1009)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",B)),_}function ve(b){return typeof HTMLImageElement<"u"&&b instanceof HTMLImageElement?(c.width=b.naturalWidth||b.width,c.height=b.naturalHeight||b.height):typeof VideoFrame<"u"&&b instanceof VideoFrame?(c.width=b.displayWidth,c.height=b.displayHeight):(c.width=b.width,c.height=b.height),c}this.allocateTextureUnit=N,this.resetTextureUnits=G,this.setTexture2D=K,this.setTexture2DArray=X,this.setTexture3D=Q,this.setTextureCube=H,this.rebindTextures=Ee,this.setupRenderTarget=lt,this.updateRenderTargetMipmap=rt,this.updateMultisampleRenderTarget=Nt,this.setupDepthRenderbuffer=qe,this.setupFrameBufferTexture=ge,this.useMultisampledRTT=Ge}function ud(s,e){function t(n,i=""){let r;const a=Xe.getTransfer(i);if(n===1009)return s.UNSIGNED_BYTE;if(n===1017)return s.UNSIGNED_SHORT_4_4_4_4;if(n===1018)return s.UNSIGNED_SHORT_5_5_5_1;if(n===35902)return s.UNSIGNED_INT_5_9_9_9_REV;if(n===1010)return s.BYTE;if(n===1011)return s.SHORT;if(n===1012)return s.UNSIGNED_SHORT;if(n===1013)return s.INT;if(n===1014)return s.UNSIGNED_INT;if(n===1015)return s.FLOAT;if(n===1016)return s.HALF_FLOAT;if(n===1021)return s.ALPHA;if(n===1022)return s.RGB;if(n===1023)return s.RGBA;if(n===1024)return s.LUMINANCE;if(n===1025)return s.LUMINANCE_ALPHA;if(n===1026)return s.DEPTH_COMPONENT;if(n===1027)return s.DEPTH_STENCIL;if(n===1028)return s.RED;if(n===1029)return s.RED_INTEGER;if(n===1030)return s.RG;if(n===1031)return s.RG_INTEGER;if(n===1033)return s.RGBA_INTEGER;if(n===33776||n===33777||n===33778||n===33779)if(a===Ze)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===33776)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===33777)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===33778)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===33779)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===33776)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===33777)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===33778)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===33779)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===35840||n===35841||n===35842||n===35843)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===35840)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===35841)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===35842)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===35843)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===36196||n===37492||n===37496)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(n===36196||n===37492)return a===Ze?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===37496)return a===Ze?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(n===37808||n===37809||n===37810||n===37811||n===37812||n===37813||n===37814||n===37815||n===37816||n===37817||n===37818||n===37819||n===37820||n===37821)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(n===37808)return a===Ze?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===37809)return a===Ze?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===37810)return a===Ze?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===37811)return a===Ze?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===37812)return a===Ze?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===37813)return a===Ze?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===37814)return a===Ze?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===37815)return a===Ze?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===37816)return a===Ze?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===37817)return a===Ze?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===37818)return a===Ze?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===37819)return a===Ze?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===37820)return a===Ze?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===37821)return a===Ze?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===36492||n===36494||n===36495)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(n===36492)return a===Ze?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===36494)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===36495)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===36283||n===36284||n===36285||n===36286)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(n===36492)return r.COMPRESSED_RED_RGTC1_EXT;if(n===36284)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===36285)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===36286)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===1020?s.UNSIGNED_INT_24_8:s[n]!==void 0?s[n]:null}return{convert:t}}const pd=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,md=`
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

}`;class gd{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t,n){if(this.texture===null){const i=new xt,r=e.properties.get(i);r.__webglTexture=t.texture,(t.depthNear!==n.depthNear||t.depthFar!==n.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=i}}getMesh(e){if(this.texture!==null&&this.mesh===null){const t=e.cameras[0].viewport,n=new sn({vertexShader:pd,fragmentShader:md,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new Ue(new Ut(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class _d extends In{constructor(e,t){super();const n=this;let i=null,r=1,a=null,l="local-floor",o=1,c=null,h=null,f=null,u=null,m=null,g=null;const v=new gd,p=t.getContextAttributes();let d=null,E=null;const T=[],S=[],P=new Oe;let A=null;const R=new Dt;R.viewport=new Je;const U=new Dt;U.viewport=new Je;const y=[R,U],M=new _o;let C=null,G=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(q){let te=T[q];return te===void 0&&(te=new Es,T[q]=te),te.getTargetRaySpace()},this.getControllerGrip=function(q){let te=T[q];return te===void 0&&(te=new Es,T[q]=te),te.getGripSpace()},this.getHand=function(q){let te=T[q];return te===void 0&&(te=new Es,T[q]=te),te.getHandSpace()};function N(q){const te=S.indexOf(q.inputSource);if(te===-1)return;const ge=T[te];ge!==void 0&&(ge.update(q.inputSource,q.frame,c||a),ge.dispatchEvent({type:q.type,data:q.inputSource}))}function z(){i.removeEventListener("select",N),i.removeEventListener("selectstart",N),i.removeEventListener("selectend",N),i.removeEventListener("squeeze",N),i.removeEventListener("squeezestart",N),i.removeEventListener("squeezeend",N),i.removeEventListener("end",z),i.removeEventListener("inputsourceschange",K);for(let q=0;q<T.length;q++){const te=S[q];te!==null&&(S[q]=null,T[q].disconnect(te))}C=null,G=null,v.reset(),e.setRenderTarget(d),m=null,u=null,f=null,i=null,E=null,et.stop(),n.isPresenting=!1,e.setPixelRatio(A),e.setSize(P.width,P.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(q){r=q,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(q){l=q,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(q){c=q},this.getBaseLayer=function(){return u!==null?u:m},this.getBinding=function(){return f},this.getFrame=function(){return g},this.getSession=function(){return i},this.setSession=async function(q){if(i=q,i!==null){if(d=e.getRenderTarget(),i.addEventListener("select",N),i.addEventListener("selectstart",N),i.addEventListener("selectend",N),i.addEventListener("squeeze",N),i.addEventListener("squeezestart",N),i.addEventListener("squeezeend",N),i.addEventListener("end",z),i.addEventListener("inputsourceschange",K),p.xrCompatible!==!0&&await t.makeXRCompatible(),A=e.getPixelRatio(),e.getSize(P),typeof XRWebGLBinding<"u"&&"createProjectionLayer"in XRWebGLBinding.prototype){let ge=null,ae=null,be=null;p.depth&&(be=p.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,ge=p.stencil?1027:1026,ae=p.stencil?1020:1014);const qe={colorFormat:t.RGBA8,depthFormat:be,scaleFactor:r};f=new XRWebGLBinding(i,t),u=f.createProjectionLayer(qe),i.updateRenderState({layers:[u]}),e.setPixelRatio(1),e.setSize(u.textureWidth,u.textureHeight,!1),E=new ln(u.textureWidth,u.textureHeight,{format:1023,type:1009,depthTexture:new Cr(u.textureWidth,u.textureHeight,ae,void 0,void 0,void 0,void 0,void 0,void 0,ge),stencilBuffer:p.stencil,colorSpace:e.outputColorSpace,samples:p.antialias?4:0,resolveDepthBuffer:u.ignoreDepthValues===!1,resolveStencilBuffer:u.ignoreDepthValues===!1})}else{const ge={antialias:p.antialias,alpha:!0,depth:p.depth,stencil:p.stencil,framebufferScaleFactor:r};m=new XRWebGLLayer(i,t,ge),i.updateRenderState({baseLayer:m}),e.setPixelRatio(1),e.setSize(m.framebufferWidth,m.framebufferHeight,!1),E=new ln(m.framebufferWidth,m.framebufferHeight,{format:1023,type:1009,colorSpace:e.outputColorSpace,stencilBuffer:p.stencil,resolveDepthBuffer:m.ignoreDepthValues===!1,resolveStencilBuffer:m.ignoreDepthValues===!1})}E.isXRRenderTarget=!0,this.setFoveation(o),c=null,a=await i.requestReferenceSpace(l),et.setContext(i),et.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(i!==null)return i.environmentBlendMode},this.getDepthTexture=function(){return v.getDepthTexture()};function K(q){for(let te=0;te<q.removed.length;te++){const ge=q.removed[te],ae=S.indexOf(ge);ae>=0&&(S[ae]=null,T[ae].disconnect(ge))}for(let te=0;te<q.added.length;te++){const ge=q.added[te];let ae=S.indexOf(ge);if(ae===-1){for(let qe=0;qe<T.length;qe++)if(qe>=S.length){S.push(ge),ae=qe;break}else if(S[qe]===null){S[qe]=ge,ae=qe;break}if(ae===-1)break}const be=T[ae];be&&be.connect(ge)}}const X=new I,Q=new I;function H(q,te,ge){X.setFromMatrixPosition(te.matrixWorld),Q.setFromMatrixPosition(ge.matrixWorld);const ae=X.distanceTo(Q),be=te.projectionMatrix.elements,qe=ge.projectionMatrix.elements,Ee=be[14]/(be[10]-1),lt=be[14]/(be[10]+1),rt=(be[9]+1)/be[5],ke=(be[9]-1)/be[5],w=(be[8]-1)/be[0],Nt=(qe[8]+1)/qe[0],ze=Ee*w,Ge=Ee*Nt,Me=ae/(-w+Nt),it=Me*-w;if(te.matrixWorld.decompose(q.position,q.quaternion,q.scale),q.translateX(it),q.translateZ(Me),q.matrixWorld.compose(q.position,q.quaternion,q.scale),q.matrixWorldInverse.copy(q.matrixWorld).invert(),be[10]===-1)q.projectionMatrix.copy(te.projectionMatrix),q.projectionMatrixInverse.copy(te.projectionMatrixInverse);else{const ve=Ee+Me,b=lt+Me,_=ze-it,B=Ge+(ae-it),Y=rt*lt/b*ve,Z=ke*lt/b*ve;q.projectionMatrix.makePerspective(_,B,Y,Z,ve,b),q.projectionMatrixInverse.copy(q.projectionMatrix).invert()}}function re(q,te){te===null?q.matrixWorld.copy(q.matrix):q.matrixWorld.multiplyMatrices(te.matrixWorld,q.matrix),q.matrixWorldInverse.copy(q.matrixWorld).invert()}this.updateCamera=function(q){if(i===null)return;let te=q.near,ge=q.far;v.texture!==null&&(v.depthNear>0&&(te=v.depthNear),v.depthFar>0&&(ge=v.depthFar)),M.near=U.near=R.near=te,M.far=U.far=R.far=ge,(C!==M.near||G!==M.far)&&(i.updateRenderState({depthNear:M.near,depthFar:M.far}),C=M.near,G=M.far),R.layers.mask=q.layers.mask|2,U.layers.mask=q.layers.mask|4,M.layers.mask=R.layers.mask|U.layers.mask;const ae=q.parent,be=M.cameras;re(M,ae);for(let qe=0;qe<be.length;qe++)re(be[qe],ae);be.length===2?H(M,R,U):M.projectionMatrix.copy(R.projectionMatrix),de(q,M,ae)};function de(q,te,ge){ge===null?q.matrix.copy(te.matrixWorld):(q.matrix.copy(ge.matrixWorld),q.matrix.invert(),q.matrix.multiply(te.matrixWorld)),q.matrix.decompose(q.position,q.quaternion,q.scale),q.updateMatrixWorld(!0),q.projectionMatrix.copy(te.projectionMatrix),q.projectionMatrixInverse.copy(te.projectionMatrixInverse),q.isPerspectiveCamera&&(q.fov=ts*2*Math.atan(1/q.projectionMatrix.elements[5]),q.zoom=1)}this.getCamera=function(){return M},this.getFoveation=function(){if(!(u===null&&m===null))return o},this.setFoveation=function(q){o=q,u!==null&&(u.fixedFoveation=q),m!==null&&m.fixedFoveation!==void 0&&(m.fixedFoveation=q)},this.hasDepthSensing=function(){return v.texture!==null},this.getDepthSensingMesh=function(){return v.getMesh(M)};let xe=null;function Ne(q,te){if(h=te.getViewerPose(c||a),g=te,h!==null){const ge=h.views;m!==null&&(e.setRenderTargetFramebuffer(E,m.framebuffer),e.setRenderTarget(E));let ae=!1;ge.length!==M.cameras.length&&(M.cameras.length=0,ae=!0);for(let Ee=0;Ee<ge.length;Ee++){const lt=ge[Ee];let rt=null;if(m!==null)rt=m.getViewport(lt);else{const w=f.getViewSubImage(u,lt);rt=w.viewport,Ee===0&&(e.setRenderTargetTextures(E,w.colorTexture,u.ignoreDepthValues?void 0:w.depthStencilTexture),e.setRenderTarget(E))}let ke=y[Ee];ke===void 0&&(ke=new Dt,ke.layers.enable(Ee),ke.viewport=new Je,y[Ee]=ke),ke.matrix.fromArray(lt.transform.matrix),ke.matrix.decompose(ke.position,ke.quaternion,ke.scale),ke.projectionMatrix.fromArray(lt.projectionMatrix),ke.projectionMatrixInverse.copy(ke.projectionMatrix).invert(),ke.viewport.set(rt.x,rt.y,rt.width,rt.height),Ee===0&&(M.matrix.copy(ke.matrix),M.matrix.decompose(M.position,M.quaternion,M.scale)),ae===!0&&M.cameras.push(ke)}const be=i.enabledFeatures;if(be&&be.includes("depth-sensing")&&i.depthUsage=="gpu-optimized"&&f){const Ee=f.getDepthInformation(ge[0]);Ee&&Ee.isValid&&Ee.texture&&v.init(e,Ee,i.renderState)}}for(let ge=0;ge<T.length;ge++){const ae=S[ge],be=T[ge];ae!==null&&be!==void 0&&be.update(ae,te,c||a)}xe&&xe(q,te),te.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:te}),g=null}const et=new Br;et.setAnimationLoop(Ne),this.setAnimationLoop=function(q){xe=q},this.dispose=function(){}}}const wn=new jt,vd=new Qe;function xd(s,e){function t(p,d){p.matrixAutoUpdate===!0&&p.updateMatrix(),d.value.copy(p.matrix)}function n(p,d){d.color.getRGB(p.fogColor.value,_r(s)),d.isFog?(p.fogNear.value=d.near,p.fogFar.value=d.far):d.isFogExp2&&(p.fogDensity.value=d.density)}function i(p,d,E,T,S){d.isMeshBasicMaterial||d.isMeshLambertMaterial?r(p,d):d.isMeshToonMaterial?(r(p,d),f(p,d)):d.isMeshPhongMaterial?(r(p,d),h(p,d)):d.isMeshStandardMaterial?(r(p,d),u(p,d),d.isMeshPhysicalMaterial&&m(p,d,S)):d.isMeshMatcapMaterial?(r(p,d),g(p,d)):d.isMeshDepthMaterial?r(p,d):d.isMeshDistanceMaterial?(r(p,d),v(p,d)):d.isMeshNormalMaterial?r(p,d):d.isLineBasicMaterial?(a(p,d),d.isLineDashedMaterial&&l(p,d)):d.isPointsMaterial?o(p,d,E,T):d.isSpriteMaterial?c(p,d):d.isShadowMaterial?(p.color.value.copy(d.color),p.opacity.value=d.opacity):d.isShaderMaterial&&(d.uniformsNeedUpdate=!1)}function r(p,d){p.opacity.value=d.opacity,d.color&&p.diffuse.value.copy(d.color),d.emissive&&p.emissive.value.copy(d.emissive).multiplyScalar(d.emissiveIntensity),d.map&&(p.map.value=d.map,t(d.map,p.mapTransform)),d.alphaMap&&(p.alphaMap.value=d.alphaMap,t(d.alphaMap,p.alphaMapTransform)),d.bumpMap&&(p.bumpMap.value=d.bumpMap,t(d.bumpMap,p.bumpMapTransform),p.bumpScale.value=d.bumpScale,d.side===1&&(p.bumpScale.value*=-1)),d.normalMap&&(p.normalMap.value=d.normalMap,t(d.normalMap,p.normalMapTransform),p.normalScale.value.copy(d.normalScale),d.side===1&&p.normalScale.value.negate()),d.displacementMap&&(p.displacementMap.value=d.displacementMap,t(d.displacementMap,p.displacementMapTransform),p.displacementScale.value=d.displacementScale,p.displacementBias.value=d.displacementBias),d.emissiveMap&&(p.emissiveMap.value=d.emissiveMap,t(d.emissiveMap,p.emissiveMapTransform)),d.specularMap&&(p.specularMap.value=d.specularMap,t(d.specularMap,p.specularMapTransform)),d.alphaTest>0&&(p.alphaTest.value=d.alphaTest);const E=e.get(d),T=E.envMap,S=E.envMapRotation;T&&(p.envMap.value=T,wn.copy(S),wn.x*=-1,wn.y*=-1,wn.z*=-1,T.isCubeTexture&&T.isRenderTargetTexture===!1&&(wn.y*=-1,wn.z*=-1),p.envMapRotation.value.setFromMatrix4(vd.makeRotationFromEuler(wn)),p.flipEnvMap.value=T.isCubeTexture&&T.isRenderTargetTexture===!1?-1:1,p.reflectivity.value=d.reflectivity,p.ior.value=d.ior,p.refractionRatio.value=d.refractionRatio),d.lightMap&&(p.lightMap.value=d.lightMap,p.lightMapIntensity.value=d.lightMapIntensity,t(d.lightMap,p.lightMapTransform)),d.aoMap&&(p.aoMap.value=d.aoMap,p.aoMapIntensity.value=d.aoMapIntensity,t(d.aoMap,p.aoMapTransform))}function a(p,d){p.diffuse.value.copy(d.color),p.opacity.value=d.opacity,d.map&&(p.map.value=d.map,t(d.map,p.mapTransform))}function l(p,d){p.dashSize.value=d.dashSize,p.totalSize.value=d.dashSize+d.gapSize,p.scale.value=d.scale}function o(p,d,E,T){p.diffuse.value.copy(d.color),p.opacity.value=d.opacity,p.size.value=d.size*E,p.scale.value=T*.5,d.map&&(p.map.value=d.map,t(d.map,p.uvTransform)),d.alphaMap&&(p.alphaMap.value=d.alphaMap,t(d.alphaMap,p.alphaMapTransform)),d.alphaTest>0&&(p.alphaTest.value=d.alphaTest)}function c(p,d){p.diffuse.value.copy(d.color),p.opacity.value=d.opacity,p.rotation.value=d.rotation,d.map&&(p.map.value=d.map,t(d.map,p.mapTransform)),d.alphaMap&&(p.alphaMap.value=d.alphaMap,t(d.alphaMap,p.alphaMapTransform)),d.alphaTest>0&&(p.alphaTest.value=d.alphaTest)}function h(p,d){p.specular.value.copy(d.specular),p.shininess.value=Math.max(d.shininess,1e-4)}function f(p,d){d.gradientMap&&(p.gradientMap.value=d.gradientMap)}function u(p,d){p.metalness.value=d.metalness,d.metalnessMap&&(p.metalnessMap.value=d.metalnessMap,t(d.metalnessMap,p.metalnessMapTransform)),p.roughness.value=d.roughness,d.roughnessMap&&(p.roughnessMap.value=d.roughnessMap,t(d.roughnessMap,p.roughnessMapTransform)),d.envMap&&(p.envMapIntensity.value=d.envMapIntensity)}function m(p,d,E){p.ior.value=d.ior,d.sheen>0&&(p.sheenColor.value.copy(d.sheenColor).multiplyScalar(d.sheen),p.sheenRoughness.value=d.sheenRoughness,d.sheenColorMap&&(p.sheenColorMap.value=d.sheenColorMap,t(d.sheenColorMap,p.sheenColorMapTransform)),d.sheenRoughnessMap&&(p.sheenRoughnessMap.value=d.sheenRoughnessMap,t(d.sheenRoughnessMap,p.sheenRoughnessMapTransform))),d.clearcoat>0&&(p.clearcoat.value=d.clearcoat,p.clearcoatRoughness.value=d.clearcoatRoughness,d.clearcoatMap&&(p.clearcoatMap.value=d.clearcoatMap,t(d.clearcoatMap,p.clearcoatMapTransform)),d.clearcoatRoughnessMap&&(p.clearcoatRoughnessMap.value=d.clearcoatRoughnessMap,t(d.clearcoatRoughnessMap,p.clearcoatRoughnessMapTransform)),d.clearcoatNormalMap&&(p.clearcoatNormalMap.value=d.clearcoatNormalMap,t(d.clearcoatNormalMap,p.clearcoatNormalMapTransform),p.clearcoatNormalScale.value.copy(d.clearcoatNormalScale),d.side===1&&p.clearcoatNormalScale.value.negate())),d.dispersion>0&&(p.dispersion.value=d.dispersion),d.iridescence>0&&(p.iridescence.value=d.iridescence,p.iridescenceIOR.value=d.iridescenceIOR,p.iridescenceThicknessMinimum.value=d.iridescenceThicknessRange[0],p.iridescenceThicknessMaximum.value=d.iridescenceThicknessRange[1],d.iridescenceMap&&(p.iridescenceMap.value=d.iridescenceMap,t(d.iridescenceMap,p.iridescenceMapTransform)),d.iridescenceThicknessMap&&(p.iridescenceThicknessMap.value=d.iridescenceThicknessMap,t(d.iridescenceThicknessMap,p.iridescenceThicknessMapTransform))),d.transmission>0&&(p.transmission.value=d.transmission,p.transmissionSamplerMap.value=E.texture,p.transmissionSamplerSize.value.set(E.width,E.height),d.transmissionMap&&(p.transmissionMap.value=d.transmissionMap,t(d.transmissionMap,p.transmissionMapTransform)),p.thickness.value=d.thickness,d.thicknessMap&&(p.thicknessMap.value=d.thicknessMap,t(d.thicknessMap,p.thicknessMapTransform)),p.attenuationDistance.value=d.attenuationDistance,p.attenuationColor.value.copy(d.attenuationColor)),d.anisotropy>0&&(p.anisotropyVector.value.set(d.anisotropy*Math.cos(d.anisotropyRotation),d.anisotropy*Math.sin(d.anisotropyRotation)),d.anisotropyMap&&(p.anisotropyMap.value=d.anisotropyMap,t(d.anisotropyMap,p.anisotropyMapTransform))),p.specularIntensity.value=d.specularIntensity,p.specularColor.value.copy(d.specularColor),d.specularColorMap&&(p.specularColorMap.value=d.specularColorMap,t(d.specularColorMap,p.specularColorMapTransform)),d.specularIntensityMap&&(p.specularIntensityMap.value=d.specularIntensityMap,t(d.specularIntensityMap,p.specularIntensityMapTransform))}function g(p,d){d.matcap&&(p.matcap.value=d.matcap)}function v(p,d){const E=e.get(d).light;p.referencePosition.value.setFromMatrixPosition(E.matrixWorld),p.nearDistance.value=E.shadow.camera.near,p.farDistance.value=E.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:i}}function Md(s,e,t,n){let i={},r={},a=[];const l=s.getParameter(s.MAX_UNIFORM_BUFFER_BINDINGS);function o(E,T){const S=T.program;n.uniformBlockBinding(E,S)}function c(E,T){let S=i[E.id];S===void 0&&(g(E),S=h(E),i[E.id]=S,E.addEventListener("dispose",p));const P=T.program;n.updateUBOMapping(E,P);const A=e.render.frame;r[E.id]!==A&&(u(E),r[E.id]=A)}function h(E){const T=f();E.__bindingPointIndex=T;const S=s.createBuffer(),P=E.__size,A=E.usage;return s.bindBuffer(s.UNIFORM_BUFFER,S),s.bufferData(s.UNIFORM_BUFFER,P,A),s.bindBuffer(s.UNIFORM_BUFFER,null),s.bindBufferBase(s.UNIFORM_BUFFER,T,S),S}function f(){for(let E=0;E<l;E++)if(a.indexOf(E)===-1)return a.push(E),E;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function u(E){const T=i[E.id],S=E.uniforms,P=E.__cache;s.bindBuffer(s.UNIFORM_BUFFER,T);for(let A=0,R=S.length;A<R;A++){const U=Array.isArray(S[A])?S[A]:[S[A]];for(let y=0,M=U.length;y<M;y++){const C=U[y];if(m(C,A,y,P)===!0){const G=C.__offset,N=Array.isArray(C.value)?C.value:[C.value];let z=0;for(let K=0;K<N.length;K++){const X=N[K],Q=v(X);typeof X=="number"||typeof X=="boolean"?(C.__data[0]=X,s.bufferSubData(s.UNIFORM_BUFFER,G+z,C.__data)):X.isMatrix3?(C.__data[0]=X.elements[0],C.__data[1]=X.elements[1],C.__data[2]=X.elements[2],C.__data[3]=0,C.__data[4]=X.elements[3],C.__data[5]=X.elements[4],C.__data[6]=X.elements[5],C.__data[7]=0,C.__data[8]=X.elements[6],C.__data[9]=X.elements[7],C.__data[10]=X.elements[8],C.__data[11]=0):(X.toArray(C.__data,z),z+=Q.storage/Float32Array.BYTES_PER_ELEMENT)}s.bufferSubData(s.UNIFORM_BUFFER,G,C.__data)}}}s.bindBuffer(s.UNIFORM_BUFFER,null)}function m(E,T,S,P){const A=E.value,R=T+"_"+S;if(P[R]===void 0)return typeof A=="number"||typeof A=="boolean"?P[R]=A:P[R]=A.clone(),!0;{const U=P[R];if(typeof A=="number"||typeof A=="boolean"){if(U!==A)return P[R]=A,!0}else if(U.equals(A)===!1)return U.copy(A),!0}return!1}function g(E){const T=E.uniforms;let S=0;const P=16;for(let R=0,U=T.length;R<U;R++){const y=Array.isArray(T[R])?T[R]:[T[R]];for(let M=0,C=y.length;M<C;M++){const G=y[M],N=Array.isArray(G.value)?G.value:[G.value];for(let z=0,K=N.length;z<K;z++){const X=N[z],Q=v(X),H=S%P,re=H%Q.boundary,de=H+re;S+=re,de!==0&&P-de<Q.storage&&(S+=P-de),G.__data=new Float32Array(Q.storage/Float32Array.BYTES_PER_ELEMENT),G.__offset=S,S+=Q.storage}}}const A=S%P;return A>0&&(S+=P-A),E.__size=S,E.__cache={},this}function v(E){const T={boundary:0,storage:0};return typeof E=="number"||typeof E=="boolean"?(T.boundary=4,T.storage=4):E.isVector2?(T.boundary=8,T.storage=8):E.isVector3||E.isColor?(T.boundary=16,T.storage=12):E.isVector4?(T.boundary=16,T.storage=16):E.isMatrix3?(T.boundary=48,T.storage=48):E.isMatrix4?(T.boundary=64,T.storage=64):E.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",E),T}function p(E){const T=E.target;T.removeEventListener("dispose",p);const S=a.indexOf(T.__bindingPointIndex);a.splice(S,1),s.deleteBuffer(i[T.id]),delete i[T.id],delete r[T.id]}function d(){for(const E in i)s.deleteBuffer(i[E]);a=[],i={},r={}}return{bind:o,update:c,dispose:d}}class Sd{constructor(e={}){const{canvas:t=Ra(),context:n=null,depth:i=!0,stencil:r=!1,alpha:a=!1,antialias:l=!1,premultipliedAlpha:o=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:f=!1,reverseDepthBuffer:u=!1}=e;this.isWebGLRenderer=!0;let m;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");m=n.getContextAttributes().alpha}else m=a;const g=new Uint32Array(4),v=new Int32Array(4);let p=null,d=null;const E=[],T=[];this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=Et,this.toneMapping=0,this.toneMappingExposure=1;const S=this;let P=!1,A=0,R=0,U=null,y=-1,M=null;const C=new Je,G=new Je;let N=null;const z=new De(0);let K=0,X=t.width,Q=t.height,H=1,re=null,de=null;const xe=new Je(0,0,X,Q),Ne=new Je(0,0,X,Q);let et=!1;const q=new Rs;let te=!1,ge=!1;this.transmissionResolutionScale=1;const ae=new Qe,be=new Qe,qe=new I,Ee=new Je,lt={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let rt=!1;function ke(){return U===null?H:1}let w=n;function Nt(x,L){return t.getContext(x,L)}try{const x={alpha:!0,depth:i,stencil:r,antialias:l,premultipliedAlpha:o,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:f};if("setAttribute"in t&&t.setAttribute("data-engine","three.js r174"),t.addEventListener("webglcontextlost",j,!1),t.addEventListener("webglcontextrestored",ce,!1),t.addEventListener("webglcontextcreationerror",le,!1),w===null){const L="webgl2";if(w=Nt(L,x),w===null)throw Nt(L)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(x){throw console.error("THREE.WebGLRenderer: "+x.message),x}let ze,Ge,Me,it,ve,b,_,B,Y,Z,$,_e,oe,fe,Ve,ee,ue,Te,Ae,pe,He,Fe,tt,D;function ie(){ze=new Dc(w),ze.init(),Fe=new ud(w,ze),Ge=new Tc(w,ze,e,Fe),Me=new dd(w,ze),Ge.reverseDepthBuffer&&u&&Me.buffers.depth.setReversed(!0),it=new Fc(w),ve=new Jh,b=new fd(w,ze,Me,ve,Ge,Fe,it),_=new Ac(S),B=new Pc(S),Y=new Mo(w),tt=new yc(w,Y),Z=new Lc(w,Y,it,tt),$=new Nc(w,Z,Y,it),Ae=new Uc(w,Ge,b),ee=new Ec(ve),_e=new Zh(S,_,B,ze,Ge,tt,ee),oe=new xd(S,ve),fe=new ed,Ve=new ad(ze),Te=new Sc(S,_,B,Me,$,m,o),ue=new cd(S,$,Ge),D=new Md(w,it,Ge,Me),pe=new bc(w,ze,it),He=new Ic(w,ze,it),it.programs=_e.programs,S.capabilities=Ge,S.extensions=ze,S.properties=ve,S.renderLists=fe,S.shadowMap=ue,S.state=Me,S.info=it}ie();const V=new _d(S,w);this.xr=V,this.getContext=function(){return w},this.getContextAttributes=function(){return w.getContextAttributes()},this.forceContextLoss=function(){const x=ze.get("WEBGL_lose_context");x&&x.loseContext()},this.forceContextRestore=function(){const x=ze.get("WEBGL_lose_context");x&&x.restoreContext()},this.getPixelRatio=function(){return H},this.setPixelRatio=function(x){x!==void 0&&(H=x,this.setSize(X,Q,!1))},this.getSize=function(x){return x.set(X,Q)},this.setSize=function(x,L,O=!0){if(V.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}X=x,Q=L,t.width=Math.floor(x*H),t.height=Math.floor(L*H),O===!0&&(t.style.width=x+"px",t.style.height=L+"px"),this.setViewport(0,0,x,L)},this.getDrawingBufferSize=function(x){return x.set(X*H,Q*H).floor()},this.setDrawingBufferSize=function(x,L,O){X=x,Q=L,H=O,t.width=Math.floor(x*O),t.height=Math.floor(L*O),this.setViewport(0,0,x,L)},this.getCurrentViewport=function(x){return x.copy(C)},this.getViewport=function(x){return x.copy(xe)},this.setViewport=function(x,L,O,k){x.isVector4?xe.set(x.x,x.y,x.z,x.w):xe.set(x,L,O,k),Me.viewport(C.copy(xe).multiplyScalar(H).round())},this.getScissor=function(x){return x.copy(Ne)},this.setScissor=function(x,L,O,k){x.isVector4?Ne.set(x.x,x.y,x.z,x.w):Ne.set(x,L,O,k),Me.scissor(G.copy(Ne).multiplyScalar(H).round())},this.getScissorTest=function(){return et},this.setScissorTest=function(x){Me.setScissorTest(et=x)},this.setOpaqueSort=function(x){re=x},this.setTransparentSort=function(x){de=x},this.getClearColor=function(x){return x.copy(Te.getClearColor())},this.setClearColor=function(){Te.setClearColor(...arguments)},this.getClearAlpha=function(){return Te.getClearAlpha()},this.setClearAlpha=function(){Te.setClearAlpha(...arguments)},this.clear=function(x=!0,L=!0,O=!0){let k=0;if(x){let F=!1;if(U!==null){const J=U.texture.format;F=J===1033||J===1031||J===1029}if(F){const J=U.texture.type,se=J===1009||J===1014||J===1012||J===1020||J===1017||J===1018,he=Te.getClearColor(),me=Te.getClearAlpha(),we=he.r,Re=he.g,Se=he.b;se?(g[0]=we,g[1]=Re,g[2]=Se,g[3]=me,w.clearBufferuiv(w.COLOR,0,g)):(v[0]=we,v[1]=Re,v[2]=Se,v[3]=me,w.clearBufferiv(w.COLOR,0,v))}else k|=w.COLOR_BUFFER_BIT}L&&(k|=w.DEPTH_BUFFER_BIT),O&&(k|=w.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),w.clear(k)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){t.removeEventListener("webglcontextlost",j,!1),t.removeEventListener("webglcontextrestored",ce,!1),t.removeEventListener("webglcontextcreationerror",le,!1),Te.dispose(),fe.dispose(),Ve.dispose(),ve.dispose(),_.dispose(),B.dispose(),$.dispose(),tt.dispose(),D.dispose(),_e.dispose(),V.dispose(),V.removeEventListener("sessionstart",Ma),V.removeEventListener("sessionend",Sa),Pn.stop()};function j(x){x.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),P=!0}function ce(){console.log("THREE.WebGLRenderer: Context Restored."),P=!1;const x=it.autoReset,L=ue.enabled,O=ue.autoUpdate,k=ue.needsUpdate,F=ue.type;ie(),it.autoReset=x,ue.enabled=L,ue.autoUpdate=O,ue.needsUpdate=k,ue.type=F}function le(x){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",x.statusMessage)}function Pe(x){const L=x.target;L.removeEventListener("dispose",Pe),at(L)}function at(x){yt(x),ve.remove(x)}function yt(x){const L=ve.get(x).programs;L!==void 0&&(L.forEach(function(O){_e.releaseProgram(O)}),x.isShaderMaterial&&_e.releaseShaderCache(x))}this.renderBufferDirect=function(x,L,O,k,F,J){L===null&&(L=lt);const se=F.isMesh&&F.matrixWorld.determinant()<0,he=ef(x,L,O,k,F);Me.setMaterial(k,se);let me=O.index,we=1;if(k.wireframe===!0){if(me=Z.getWireframeAttribute(O),me===void 0)return;we=2}const Re=O.drawRange,Se=O.attributes.position;let We=Re.start*we,Ye=(Re.start+Re.count)*we;J!==null&&(We=Math.max(We,J.start*we),Ye=Math.min(Ye,(J.start+J.count)*we)),me!==null?(We=Math.max(We,0),Ye=Math.min(Ye,me.count)):Se!=null&&(We=Math.max(We,0),Ye=Math.min(Ye,Se.count));const ht=Ye-We;if(ht<0||ht===1/0)return;tt.setup(F,k,he,O,me);let ot,$e=pe;if(me!==null&&(ot=Y.get(me),$e=He,$e.setIndex(ot)),F.isMesh)k.wireframe===!0?(Me.setLineWidth(k.wireframeLinewidth*ke()),$e.setMode(w.LINES)):$e.setMode(w.TRIANGLES);else if(F.isLine){let ye=k.linewidth;ye===void 0&&(ye=1),Me.setLineWidth(ye*ke()),F.isLineSegments?$e.setMode(w.LINES):F.isLineLoop?$e.setMode(w.LINE_LOOP):$e.setMode(w.LINE_STRIP)}else F.isPoints?$e.setMode(w.POINTS):F.isSprite&&$e.setMode(w.TRIANGLES);if(F.isBatchedMesh)if(F._multiDrawInstances!==null)_n("THREE.WebGLRenderer: renderMultiDrawInstances has been deprecated and will be removed in r184. Append to renderMultiDraw arguments and use indirection."),$e.renderMultiDrawInstances(F._multiDrawStarts,F._multiDrawCounts,F._multiDrawCount,F._multiDrawInstances);else if(ze.get("WEBGL_multi_draw"))$e.renderMultiDraw(F._multiDrawStarts,F._multiDrawCounts,F._multiDrawCount);else{const ye=F._multiDrawStarts,_t=F._multiDrawCounts,je=F._multiDrawCount,Yt=me?Y.get(me).bytesPerElement:1,ii=ve.get(k).currentProgram.getUniforms();for(let It=0;It<je;It++)ii.setValue(w,"_gl_DrawID",It),$e.render(ye[It]/Yt,_t[It])}else if(F.isInstancedMesh)$e.renderInstances(We,ht,F.count);else if(O.isInstancedBufferGeometry){const ye=O._maxInstanceCount!==void 0?O._maxInstanceCount:1/0,_t=Math.min(O.instanceCount,ye);$e.renderInstances(We,ht,_t)}else $e.render(We,ht)};function Ke(x,L,O){x.transparent===!0&&x.side===2&&x.forceSinglePass===!1?(x.side=1,x.needsUpdate=!0,Qi(x,L,O),x.side=0,x.needsUpdate=!0,Qi(x,L,O),x.side=2):Qi(x,L,O)}this.compile=function(x,L,O=null){O===null&&(O=x),d=Ve.get(O),d.init(L),T.push(d),O.traverseVisible(function(F){F.isLight&&F.layers.test(L.layers)&&(d.pushLight(F),F.castShadow&&d.pushShadow(F))}),x!==O&&x.traverseVisible(function(F){F.isLight&&F.layers.test(L.layers)&&(d.pushLight(F),F.castShadow&&d.pushShadow(F))}),d.setupLights();const k=new Set;return x.traverse(function(F){if(!(F.isMesh||F.isPoints||F.isLine||F.isSprite))return;const J=F.material;if(J)if(Array.isArray(J))for(let se=0;se<J.length;se++){const he=J[se];Ke(he,O,F),k.add(he)}else Ke(J,O,F),k.add(J)}),d=T.pop(),k},this.compileAsync=function(x,L,O=null){const k=this.compile(x,L,O);return new Promise(F=>{function J(){if(k.forEach(function(se){ve.get(se).currentProgram.isReady()&&k.delete(se)}),k.size===0){F(x);return}setTimeout(J,10)}ze.get("KHR_parallel_shader_compile")!==null?J():setTimeout(J,10)})};let qt=null;function an(x){qt&&qt(x)}function Ma(){Pn.stop()}function Sa(){Pn.start()}const Pn=new Br;Pn.setAnimationLoop(an),typeof self<"u"&&Pn.setContext(self),this.setAnimationLoop=function(x){qt=x,V.setAnimationLoop(x),x===null?Pn.stop():Pn.start()},V.addEventListener("sessionstart",Ma),V.addEventListener("sessionend",Sa),this.render=function(x,L){if(L!==void 0&&L.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(P===!0)return;if(x.matrixWorldAutoUpdate===!0&&x.updateMatrixWorld(),L.parent===null&&L.matrixWorldAutoUpdate===!0&&L.updateMatrixWorld(),V.enabled===!0&&V.isPresenting===!0&&(V.cameraAutoUpdate===!0&&V.updateCamera(L),L=V.getCamera()),x.isScene===!0&&x.onBeforeRender(S,x,L,U),d=Ve.get(x,T.length),d.init(L),T.push(d),be.multiplyMatrices(L.projectionMatrix,L.matrixWorldInverse),q.setFromProjectionMatrix(be),ge=this.localClippingEnabled,te=ee.init(this.clippingPlanes,ge),p=fe.get(x,E.length),p.init(),E.push(p),V.enabled===!0&&V.isPresenting===!0){const J=S.xr.getDepthSensingMesh();J!==null&&Ys(J,L,-1/0,S.sortObjects)}Ys(x,L,0,S.sortObjects),p.finish(),S.sortObjects===!0&&p.sort(re,de),rt=V.enabled===!1||V.isPresenting===!1||V.hasDepthSensing()===!1,rt&&Te.addToRenderList(p,x),this.info.render.frame++,te===!0&&ee.beginShadows();const O=d.state.shadowsArray;ue.render(O,x,L),te===!0&&ee.endShadows(),this.info.autoReset===!0&&this.info.reset();const k=p.opaque,F=p.transmissive;if(d.setupLights(),L.isArrayCamera){const J=L.cameras;if(F.length>0)for(let se=0,he=J.length;se<he;se++){const me=J[se];ba(k,F,x,me)}rt&&Te.render(x);for(let se=0,he=J.length;se<he;se++){const me=J[se];ya(p,x,me,me.viewport)}}else F.length>0&&ba(k,F,x,L),rt&&Te.render(x),ya(p,x,L);U!==null&&R===0&&(b.updateMultisampleRenderTarget(U),b.updateRenderTargetMipmap(U)),x.isScene===!0&&x.onAfterRender(S,x,L),tt.resetDefaultState(),y=-1,M=null,T.pop(),T.length>0?(d=T[T.length-1],te===!0&&ee.setGlobalState(S.clippingPlanes,d.state.camera)):d=null,E.pop(),E.length>0?p=E[E.length-1]:p=null};function Ys(x,L,O,k){if(x.visible===!1)return;if(x.layers.test(L.layers)){if(x.isGroup)O=x.renderOrder;else if(x.isLOD)x.autoUpdate===!0&&x.update(L);else if(x.isLight)d.pushLight(x),x.castShadow&&d.pushShadow(x);else if(x.isSprite){if(!x.frustumCulled||q.intersectsSprite(x)){k&&Ee.setFromMatrixPosition(x.matrixWorld).applyMatrix4(be);const se=$.update(x),he=x.material;he.visible&&p.push(x,se,he,O,Ee.z,null)}}else if((x.isMesh||x.isLine||x.isPoints)&&(!x.frustumCulled||q.intersectsObject(x))){const se=$.update(x),he=x.material;if(k&&(x.boundingSphere!==void 0?(x.boundingSphere===null&&x.computeBoundingSphere(),Ee.copy(x.boundingSphere.center)):(se.boundingSphere===null&&se.computeBoundingSphere(),Ee.copy(se.boundingSphere.center)),Ee.applyMatrix4(x.matrixWorld).applyMatrix4(be)),Array.isArray(he)){const me=se.groups;for(let we=0,Re=me.length;we<Re;we++){const Se=me[we],We=he[Se.materialIndex];We&&We.visible&&p.push(x,se,We,O,Ee.z,Se)}}else he.visible&&p.push(x,se,he,O,Ee.z,null)}}const J=x.children;for(let se=0,he=J.length;se<he;se++)Ys(J[se],L,O,k)}function ya(x,L,O,k){const F=x.opaque,J=x.transmissive,se=x.transparent;d.setupLightsView(O),te===!0&&ee.setGlobalState(S.clippingPlanes,O),k&&Me.viewport(C.copy(k)),F.length>0&&Ji(F,L,O),J.length>0&&Ji(J,L,O),se.length>0&&Ji(se,L,O),Me.buffers.depth.setTest(!0),Me.buffers.depth.setMask(!0),Me.buffers.color.setMask(!0),Me.setPolygonOffset(!1)}function ba(x,L,O,k){if((O.isScene===!0?O.overrideMaterial:null)!==null)return;d.state.transmissionRenderTarget[k.id]===void 0&&(d.state.transmissionRenderTarget[k.id]=new ln(1,1,{generateMipmaps:!0,type:ze.has("EXT_color_buffer_half_float")||ze.has("EXT_color_buffer_float")?1016:1009,minFilter:1008,samples:4,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:Xe.workingColorSpace}));const J=d.state.transmissionRenderTarget[k.id],se=k.viewport||C;J.setSize(se.z*S.transmissionResolutionScale,se.w*S.transmissionResolutionScale);const he=S.getRenderTarget();S.setRenderTarget(J),S.getClearColor(z),K=S.getClearAlpha(),K<1&&S.setClearColor(16777215,.5),S.clear(),rt&&Te.render(O);const me=S.toneMapping;S.toneMapping=0;const we=k.viewport;if(k.viewport!==void 0&&(k.viewport=void 0),d.setupLightsView(k),te===!0&&ee.setGlobalState(S.clippingPlanes,k),Ji(x,O,k),b.updateMultisampleRenderTarget(J),b.updateRenderTargetMipmap(J),ze.has("WEBGL_multisampled_render_to_texture")===!1){let Re=!1;for(let Se=0,We=L.length;Se<We;Se++){const Ye=L[Se],ht=Ye.object,ot=Ye.geometry,$e=Ye.material,ye=Ye.group;if($e.side===2&&ht.layers.test(k.layers)){const _t=$e.side;$e.side=1,$e.needsUpdate=!0,Ta(ht,O,k,ot,$e,ye),$e.side=_t,$e.needsUpdate=!0,Re=!0}}Re===!0&&(b.updateMultisampleRenderTarget(J),b.updateRenderTargetMipmap(J))}S.setRenderTarget(he),S.setClearColor(z,K),we!==void 0&&(k.viewport=we),S.toneMapping=me}function Ji(x,L,O){const k=L.isScene===!0?L.overrideMaterial:null;for(let F=0,J=x.length;F<J;F++){const se=x[F],he=se.object,me=se.geometry,we=k===null?se.material:k,Re=se.group;he.layers.test(O.layers)&&Ta(he,L,O,me,we,Re)}}function Ta(x,L,O,k,F,J){x.onBeforeRender(S,L,O,k,F,J),x.modelViewMatrix.multiplyMatrices(O.matrixWorldInverse,x.matrixWorld),x.normalMatrix.getNormalMatrix(x.modelViewMatrix),F.onBeforeRender(S,L,O,k,x,J),F.transparent===!0&&F.side===2&&F.forceSinglePass===!1?(F.side=1,F.needsUpdate=!0,S.renderBufferDirect(O,L,k,F,x,J),F.side=0,F.needsUpdate=!0,S.renderBufferDirect(O,L,k,F,x,J),F.side=2):S.renderBufferDirect(O,L,k,F,x,J),x.onAfterRender(S,L,O,k,F,J)}function Qi(x,L,O){L.isScene!==!0&&(L=lt);const k=ve.get(x),F=d.state.lights,J=d.state.shadowsArray,se=F.state.version,he=_e.getParameters(x,F.state,J,L,O),me=_e.getProgramCacheKey(he);let we=k.programs;k.environment=x.isMeshStandardMaterial?L.environment:null,k.fog=L.fog,k.envMap=(x.isMeshStandardMaterial?B:_).get(x.envMap||k.environment),k.envMapRotation=k.environment!==null&&x.envMap===null?L.environmentRotation:x.envMapRotation,we===void 0&&(x.addEventListener("dispose",Pe),we=new Map,k.programs=we);let Re=we.get(me);if(Re!==void 0){if(k.currentProgram===Re&&k.lightsStateVersion===se)return Aa(x,he),Re}else he.uniforms=_e.getUniforms(x),x.onBeforeCompile(he,S),Re=_e.acquireProgram(he,me),we.set(me,Re),k.uniforms=he.uniforms;const Se=k.uniforms;return(!x.isShaderMaterial&&!x.isRawShaderMaterial||x.clipping===!0)&&(Se.clippingPlanes=ee.uniform),Aa(x,he),k.needsLights=nf(x),k.lightsStateVersion=se,k.needsLights&&(Se.ambientLightColor.value=F.state.ambient,Se.lightProbe.value=F.state.probe,Se.directionalLights.value=F.state.directional,Se.directionalLightShadows.value=F.state.directionalShadow,Se.spotLights.value=F.state.spot,Se.spotLightShadows.value=F.state.spotShadow,Se.rectAreaLights.value=F.state.rectArea,Se.ltc_1.value=F.state.rectAreaLTC1,Se.ltc_2.value=F.state.rectAreaLTC2,Se.pointLights.value=F.state.point,Se.pointLightShadows.value=F.state.pointShadow,Se.hemisphereLights.value=F.state.hemi,Se.directionalShadowMap.value=F.state.directionalShadowMap,Se.directionalShadowMatrix.value=F.state.directionalShadowMatrix,Se.spotShadowMap.value=F.state.spotShadowMap,Se.spotLightMatrix.value=F.state.spotLightMatrix,Se.spotLightMap.value=F.state.spotLightMap,Se.pointShadowMap.value=F.state.pointShadowMap,Se.pointShadowMatrix.value=F.state.pointShadowMatrix),k.currentProgram=Re,k.uniformsList=null,Re}function Ea(x){if(x.uniformsList===null){const L=x.currentProgram.getUniforms();x.uniformsList=qi.seqWithValue(L.seq,x.uniforms)}return x.uniformsList}function Aa(x,L){const O=ve.get(x);O.outputColorSpace=L.outputColorSpace,O.batching=L.batching,O.batchingColor=L.batchingColor,O.instancing=L.instancing,O.instancingColor=L.instancingColor,O.instancingMorph=L.instancingMorph,O.skinning=L.skinning,O.morphTargets=L.morphTargets,O.morphNormals=L.morphNormals,O.morphColors=L.morphColors,O.morphTargetsCount=L.morphTargetsCount,O.numClippingPlanes=L.numClippingPlanes,O.numIntersection=L.numClipIntersection,O.vertexAlphas=L.vertexAlphas,O.vertexTangents=L.vertexTangents,O.toneMapping=L.toneMapping}function ef(x,L,O,k,F){L.isScene!==!0&&(L=lt),b.resetTextureUnits();const J=L.fog,se=k.isMeshStandardMaterial?L.environment:null,he=U===null?S.outputColorSpace:U.isXRRenderTarget===!0?U.texture.colorSpace:Ln,me=(k.isMeshStandardMaterial?B:_).get(k.envMap||se),we=k.vertexColors===!0&&!!O.attributes.color&&O.attributes.color.itemSize===4,Re=!!O.attributes.tangent&&(!!k.normalMap||k.anisotropy>0),Se=!!O.morphAttributes.position,We=!!O.morphAttributes.normal,Ye=!!O.morphAttributes.color;let ht=0;k.toneMapped&&(U===null||U.isXRRenderTarget===!0)&&(ht=S.toneMapping);const ot=O.morphAttributes.position||O.morphAttributes.normal||O.morphAttributes.color,$e=ot!==void 0?ot.length:0,ye=ve.get(k),_t=d.state.lights;if(te===!0&&(ge===!0||x!==M)){const Tt=x===M&&k.id===y;ee.setState(k,x,Tt)}let je=!1;k.version===ye.__version?(ye.needsLights&&ye.lightsStateVersion!==_t.state.version||ye.outputColorSpace!==he||F.isBatchedMesh&&ye.batching===!1||!F.isBatchedMesh&&ye.batching===!0||F.isBatchedMesh&&ye.batchingColor===!0&&F.colorTexture===null||F.isBatchedMesh&&ye.batchingColor===!1&&F.colorTexture!==null||F.isInstancedMesh&&ye.instancing===!1||!F.isInstancedMesh&&ye.instancing===!0||F.isSkinnedMesh&&ye.skinning===!1||!F.isSkinnedMesh&&ye.skinning===!0||F.isInstancedMesh&&ye.instancingColor===!0&&F.instanceColor===null||F.isInstancedMesh&&ye.instancingColor===!1&&F.instanceColor!==null||F.isInstancedMesh&&ye.instancingMorph===!0&&F.morphTexture===null||F.isInstancedMesh&&ye.instancingMorph===!1&&F.morphTexture!==null||ye.envMap!==me||k.fog===!0&&ye.fog!==J||ye.numClippingPlanes!==void 0&&(ye.numClippingPlanes!==ee.numPlanes||ye.numIntersection!==ee.numIntersection)||ye.vertexAlphas!==we||ye.vertexTangents!==Re||ye.morphTargets!==Se||ye.morphNormals!==We||ye.morphColors!==Ye||ye.toneMapping!==ht||ye.morphTargetsCount!==$e)&&(je=!0):(je=!0,ye.__version=k.version);let Yt=ye.currentProgram;je===!0&&(Yt=Qi(k,L,F));let ii=!1,It=!1,vi=!1;const st=Yt.getUniforms(),Bt=ye.uniforms;if(Me.useProgram(Yt.program)&&(ii=!0,It=!0,vi=!0),k.id!==y&&(y=k.id,It=!0),ii||M!==x){Me.buffers.depth.getReversed()?(ae.copy(x.projectionMatrix),Pa(ae),Da(ae),st.setValue(w,"projectionMatrix",ae)):st.setValue(w,"projectionMatrix",x.projectionMatrix),st.setValue(w,"viewMatrix",x.matrixWorldInverse);const Rt=st.map.cameraPosition;Rt!==void 0&&Rt.setValue(w,qe.setFromMatrixPosition(x.matrixWorld)),Ge.logarithmicDepthBuffer&&st.setValue(w,"logDepthBufFC",2/(Math.log(x.far+1)/Math.LN2)),(k.isMeshPhongMaterial||k.isMeshToonMaterial||k.isMeshLambertMaterial||k.isMeshBasicMaterial||k.isMeshStandardMaterial||k.isShaderMaterial)&&st.setValue(w,"isOrthographic",x.isOrthographicCamera===!0),M!==x&&(M=x,It=!0,vi=!0)}if(F.isSkinnedMesh){st.setOptional(w,F,"bindMatrix"),st.setOptional(w,F,"bindMatrixInverse");const Tt=F.skeleton;Tt&&(Tt.boneTexture===null&&Tt.computeBoneTexture(),st.setValue(w,"boneTexture",Tt.boneTexture,b))}F.isBatchedMesh&&(st.setOptional(w,F,"batchingTexture"),st.setValue(w,"batchingTexture",F._matricesTexture,b),st.setOptional(w,F,"batchingIdTexture"),st.setValue(w,"batchingIdTexture",F._indirectTexture,b),st.setOptional(w,F,"batchingColorTexture"),F._colorsTexture!==null&&st.setValue(w,"batchingColorTexture",F._colorsTexture,b));const Ot=O.morphAttributes;if((Ot.position!==void 0||Ot.normal!==void 0||Ot.color!==void 0)&&Ae.update(F,O,Yt),(It||ye.receiveShadow!==F.receiveShadow)&&(ye.receiveShadow=F.receiveShadow,st.setValue(w,"receiveShadow",F.receiveShadow)),k.isMeshGouraudMaterial&&k.envMap!==null&&(Bt.envMap.value=me,Bt.flipEnvMap.value=me.isCubeTexture&&me.isRenderTargetTexture===!1?-1:1),k.isMeshStandardMaterial&&k.envMap===null&&L.environment!==null&&(Bt.envMapIntensity.value=L.environmentIntensity),It&&(st.setValue(w,"toneMappingExposure",S.toneMappingExposure),ye.needsLights&&tf(Bt,vi),J&&k.fog===!0&&oe.refreshFogUniforms(Bt,J),oe.refreshMaterialUniforms(Bt,k,H,Q,d.state.transmissionRenderTarget[x.id]),qi.upload(w,Ea(ye),Bt,b)),k.isShaderMaterial&&k.uniformsNeedUpdate===!0&&(qi.upload(w,Ea(ye),Bt,b),k.uniformsNeedUpdate=!1),k.isSpriteMaterial&&st.setValue(w,"center",F.center),st.setValue(w,"modelViewMatrix",F.modelViewMatrix),st.setValue(w,"normalMatrix",F.normalMatrix),st.setValue(w,"modelMatrix",F.matrixWorld),k.isShaderMaterial||k.isRawShaderMaterial){const Tt=k.uniformsGroups;for(let Rt=0,js=Tt.length;Rt<js;Rt++){const Dn=Tt[Rt];D.update(Dn,Yt),D.bind(Dn,Yt)}}return Yt}function tf(x,L){x.ambientLightColor.needsUpdate=L,x.lightProbe.needsUpdate=L,x.directionalLights.needsUpdate=L,x.directionalLightShadows.needsUpdate=L,x.pointLights.needsUpdate=L,x.pointLightShadows.needsUpdate=L,x.spotLights.needsUpdate=L,x.spotLightShadows.needsUpdate=L,x.rectAreaLights.needsUpdate=L,x.hemisphereLights.needsUpdate=L}function nf(x){return x.isMeshLambertMaterial||x.isMeshToonMaterial||x.isMeshPhongMaterial||x.isMeshStandardMaterial||x.isShadowMaterial||x.isShaderMaterial&&x.lights===!0}this.getActiveCubeFace=function(){return A},this.getActiveMipmapLevel=function(){return R},this.getRenderTarget=function(){return U},this.setRenderTargetTextures=function(x,L,O){ve.get(x.texture).__webglTexture=L,ve.get(x.depthTexture).__webglTexture=O;const k=ve.get(x);k.__hasExternalTextures=!0,k.__autoAllocateDepthBuffer=O===void 0,k.__autoAllocateDepthBuffer||ze.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),k.__useRenderToTexture=!1)},this.setRenderTargetFramebuffer=function(x,L){const O=ve.get(x);O.__webglFramebuffer=L,O.__useDefaultFramebuffer=L===void 0};const sf=w.createFramebuffer();this.setRenderTarget=function(x,L=0,O=0){U=x,A=L,R=O;let k=!0,F=null,J=!1,se=!1;if(x){const me=ve.get(x);if(me.__useDefaultFramebuffer!==void 0)Me.bindFramebuffer(w.FRAMEBUFFER,null),k=!1;else if(me.__webglFramebuffer===void 0)b.setupRenderTarget(x);else if(me.__hasExternalTextures)b.rebindTextures(x,ve.get(x.texture).__webglTexture,ve.get(x.depthTexture).__webglTexture);else if(x.depthBuffer){const Se=x.depthTexture;if(me.__boundDepthTexture!==Se){if(Se!==null&&ve.has(Se)&&(x.width!==Se.image.width||x.height!==Se.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");b.setupDepthRenderbuffer(x)}}const we=x.texture;(we.isData3DTexture||we.isDataArrayTexture||we.isCompressedArrayTexture)&&(se=!0);const Re=ve.get(x).__webglFramebuffer;x.isWebGLCubeRenderTarget?(Array.isArray(Re[L])?F=Re[L][O]:F=Re[L],J=!0):x.samples>0&&b.useMultisampledRTT(x)===!1?F=ve.get(x).__webglMultisampledFramebuffer:Array.isArray(Re)?F=Re[O]:F=Re,C.copy(x.viewport),G.copy(x.scissor),N=x.scissorTest}else C.copy(xe).multiplyScalar(H).floor(),G.copy(Ne).multiplyScalar(H).floor(),N=et;if(O!==0&&(F=sf),Me.bindFramebuffer(w.FRAMEBUFFER,F)&&k&&Me.drawBuffers(x,F),Me.viewport(C),Me.scissor(G),Me.setScissorTest(N),J){const me=ve.get(x.texture);w.framebufferTexture2D(w.FRAMEBUFFER,w.COLOR_ATTACHMENT0,w.TEXTURE_CUBE_MAP_POSITIVE_X+L,me.__webglTexture,O)}else if(se){const me=ve.get(x.texture),we=L;w.framebufferTextureLayer(w.FRAMEBUFFER,w.COLOR_ATTACHMENT0,me.__webglTexture,O,we)}else if(x!==null&&O!==0){const me=ve.get(x.texture);w.framebufferTexture2D(w.FRAMEBUFFER,w.COLOR_ATTACHMENT0,w.TEXTURE_2D,me.__webglTexture,O)}y=-1},this.readRenderTargetPixels=function(x,L,O,k,F,J,se){if(!(x&&x.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let he=ve.get(x).__webglFramebuffer;if(x.isWebGLCubeRenderTarget&&se!==void 0&&(he=he[se]),he){Me.bindFramebuffer(w.FRAMEBUFFER,he);try{const me=x.texture,we=me.format,Re=me.type;if(!Ge.textureFormatReadable(we)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!Ge.textureTypeReadable(Re)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}L>=0&&L<=x.width-k&&O>=0&&O<=x.height-F&&w.readPixels(L,O,k,F,Fe.convert(we),Fe.convert(Re),J)}finally{const me=U!==null?ve.get(U).__webglFramebuffer:null;Me.bindFramebuffer(w.FRAMEBUFFER,me)}}},this.readRenderTargetPixelsAsync=async function(x,L,O,k,F,J,se){if(!(x&&x.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let he=ve.get(x).__webglFramebuffer;if(x.isWebGLCubeRenderTarget&&se!==void 0&&(he=he[se]),he){const me=x.texture,we=me.format,Re=me.type;if(!Ge.textureFormatReadable(we))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!Ge.textureTypeReadable(Re))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");if(L>=0&&L<=x.width-k&&O>=0&&O<=x.height-F){Me.bindFramebuffer(w.FRAMEBUFFER,he);const Se=w.createBuffer();w.bindBuffer(w.PIXEL_PACK_BUFFER,Se),w.bufferData(w.PIXEL_PACK_BUFFER,J.byteLength,w.STREAM_READ),w.readPixels(L,O,k,F,Fe.convert(we),Fe.convert(Re),0);const We=U!==null?ve.get(U).__webglFramebuffer:null;Me.bindFramebuffer(w.FRAMEBUFFER,We);const Ye=w.fenceSync(w.SYNC_GPU_COMMANDS_COMPLETE,0);return w.flush(),await Ca(w,Ye,4),w.bindBuffer(w.PIXEL_PACK_BUFFER,Se),w.getBufferSubData(w.PIXEL_PACK_BUFFER,0,J),w.deleteBuffer(Se),w.deleteSync(Ye),J}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")}},this.copyFramebufferToTexture=function(x,L=null,O=0){x.isTexture!==!0&&(_n("WebGLRenderer: copyFramebufferToTexture function signature has changed."),L=arguments[0]||null,x=arguments[1]);const k=Math.pow(2,-O),F=Math.floor(x.image.width*k),J=Math.floor(x.image.height*k),se=L!==null?L.x:0,he=L!==null?L.y:0;b.setTexture2D(x,0),w.copyTexSubImage2D(w.TEXTURE_2D,O,0,0,se,he,F,J),Me.unbindTexture()};const rf=w.createFramebuffer(),af=w.createFramebuffer();this.copyTextureToTexture=function(x,L,O=null,k=null,F=0,J=null){x.isTexture!==!0&&(_n("WebGLRenderer: copyTextureToTexture function signature has changed."),k=arguments[0]||null,x=arguments[1],L=arguments[2],J=arguments[3]||0,O=null),J===null&&(F!==0?(_n("WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels."),J=F,F=0):J=0);let se,he,me,we,Re,Se,We,Ye,ht;const ot=x.isCompressedTexture?x.mipmaps[J]:x.image;if(O!==null)se=O.max.x-O.min.x,he=O.max.y-O.min.y,me=O.isBox3?O.max.z-O.min.z:1,we=O.min.x,Re=O.min.y,Se=O.isBox3?O.min.z:0;else{const Ot=Math.pow(2,-F);se=Math.floor(ot.width*Ot),he=Math.floor(ot.height*Ot),x.isDataArrayTexture?me=ot.depth:x.isData3DTexture?me=Math.floor(ot.depth*Ot):me=1,we=0,Re=0,Se=0}k!==null?(We=k.x,Ye=k.y,ht=k.z):(We=0,Ye=0,ht=0);const $e=Fe.convert(L.format),ye=Fe.convert(L.type);let _t;L.isData3DTexture?(b.setTexture3D(L,0),_t=w.TEXTURE_3D):L.isDataArrayTexture||L.isCompressedArrayTexture?(b.setTexture2DArray(L,0),_t=w.TEXTURE_2D_ARRAY):(b.setTexture2D(L,0),_t=w.TEXTURE_2D),w.pixelStorei(w.UNPACK_FLIP_Y_WEBGL,L.flipY),w.pixelStorei(w.UNPACK_PREMULTIPLY_ALPHA_WEBGL,L.premultiplyAlpha),w.pixelStorei(w.UNPACK_ALIGNMENT,L.unpackAlignment);const je=w.getParameter(w.UNPACK_ROW_LENGTH),Yt=w.getParameter(w.UNPACK_IMAGE_HEIGHT),ii=w.getParameter(w.UNPACK_SKIP_PIXELS),It=w.getParameter(w.UNPACK_SKIP_ROWS),vi=w.getParameter(w.UNPACK_SKIP_IMAGES);w.pixelStorei(w.UNPACK_ROW_LENGTH,ot.width),w.pixelStorei(w.UNPACK_IMAGE_HEIGHT,ot.height),w.pixelStorei(w.UNPACK_SKIP_PIXELS,we),w.pixelStorei(w.UNPACK_SKIP_ROWS,Re),w.pixelStorei(w.UNPACK_SKIP_IMAGES,Se);const st=x.isDataArrayTexture||x.isData3DTexture,Bt=L.isDataArrayTexture||L.isData3DTexture;if(x.isDepthTexture){const Ot=ve.get(x),Tt=ve.get(L),Rt=ve.get(Ot.__renderTarget),js=ve.get(Tt.__renderTarget);Me.bindFramebuffer(w.READ_FRAMEBUFFER,Rt.__webglFramebuffer),Me.bindFramebuffer(w.DRAW_FRAMEBUFFER,js.__webglFramebuffer);for(let Dn=0;Dn<me;Dn++)st&&(w.framebufferTextureLayer(w.READ_FRAMEBUFFER,w.COLOR_ATTACHMENT0,ve.get(x).__webglTexture,F,Se+Dn),w.framebufferTextureLayer(w.DRAW_FRAMEBUFFER,w.COLOR_ATTACHMENT0,ve.get(L).__webglTexture,J,ht+Dn)),w.blitFramebuffer(we,Re,se,he,We,Ye,se,he,w.DEPTH_BUFFER_BIT,w.NEAREST);Me.bindFramebuffer(w.READ_FRAMEBUFFER,null),Me.bindFramebuffer(w.DRAW_FRAMEBUFFER,null)}else if(F!==0||x.isRenderTargetTexture||ve.has(x)){const Ot=ve.get(x),Tt=ve.get(L);Me.bindFramebuffer(w.READ_FRAMEBUFFER,rf),Me.bindFramebuffer(w.DRAW_FRAMEBUFFER,af);for(let Rt=0;Rt<me;Rt++)st?w.framebufferTextureLayer(w.READ_FRAMEBUFFER,w.COLOR_ATTACHMENT0,Ot.__webglTexture,F,Se+Rt):w.framebufferTexture2D(w.READ_FRAMEBUFFER,w.COLOR_ATTACHMENT0,w.TEXTURE_2D,Ot.__webglTexture,F),Bt?w.framebufferTextureLayer(w.DRAW_FRAMEBUFFER,w.COLOR_ATTACHMENT0,Tt.__webglTexture,J,ht+Rt):w.framebufferTexture2D(w.DRAW_FRAMEBUFFER,w.COLOR_ATTACHMENT0,w.TEXTURE_2D,Tt.__webglTexture,J),F!==0?w.blitFramebuffer(we,Re,se,he,We,Ye,se,he,w.COLOR_BUFFER_BIT,w.NEAREST):Bt?w.copyTexSubImage3D(_t,J,We,Ye,ht+Rt,we,Re,se,he):w.copyTexSubImage2D(_t,J,We,Ye,we,Re,se,he);Me.bindFramebuffer(w.READ_FRAMEBUFFER,null),Me.bindFramebuffer(w.DRAW_FRAMEBUFFER,null)}else Bt?x.isDataTexture||x.isData3DTexture?w.texSubImage3D(_t,J,We,Ye,ht,se,he,me,$e,ye,ot.data):L.isCompressedArrayTexture?w.compressedTexSubImage3D(_t,J,We,Ye,ht,se,he,me,$e,ot.data):w.texSubImage3D(_t,J,We,Ye,ht,se,he,me,$e,ye,ot):x.isDataTexture?w.texSubImage2D(w.TEXTURE_2D,J,We,Ye,se,he,$e,ye,ot.data):x.isCompressedTexture?w.compressedTexSubImage2D(w.TEXTURE_2D,J,We,Ye,ot.width,ot.height,$e,ot.data):w.texSubImage2D(w.TEXTURE_2D,J,We,Ye,se,he,$e,ye,ot);w.pixelStorei(w.UNPACK_ROW_LENGTH,je),w.pixelStorei(w.UNPACK_IMAGE_HEIGHT,Yt),w.pixelStorei(w.UNPACK_SKIP_PIXELS,ii),w.pixelStorei(w.UNPACK_SKIP_ROWS,It),w.pixelStorei(w.UNPACK_SKIP_IMAGES,vi),J===0&&L.generateMipmaps&&w.generateMipmap(_t),Me.unbindTexture()},this.copyTextureToTexture3D=function(x,L,O=null,k=null,F=0){return x.isTexture!==!0&&(_n("WebGLRenderer: copyTextureToTexture3D function signature has changed."),O=arguments[0]||null,k=arguments[1]||null,x=arguments[2],L=arguments[3],F=arguments[4]||0),_n('WebGLRenderer: copyTextureToTexture3D function has been deprecated. Use "copyTextureToTexture" instead.'),this.copyTextureToTexture(x,L,O,k,F)},this.initRenderTarget=function(x){ve.get(x).__webglFramebuffer===void 0&&b.setupRenderTarget(x)},this.initTexture=function(x){x.isCubeTexture?b.setTextureCube(x,0):x.isData3DTexture?b.setTexture3D(x,0):x.isDataArrayTexture||x.isCompressedArrayTexture?b.setTexture2DArray(x,0):b.setTexture2D(x,0),Me.unbindTexture()},this.resetState=function(){A=0,R=0,U=null,Me.reset(),tt.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return 2e3}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;const t=this.getContext();t.drawingBufferColorspace=Xe._getDrawingBufferColorSpace(e),t.unpackColorSpace=Xe._getUnpackColorSpace()}}function rn(s,e,t,n=1,i=1){const r=document.createElement("canvas");r.width=s,r.height=e;const a=r.getContext("2d");a.imageSmoothingEnabled=!1,t(a,s,e);const l=new lo(r);return l.magFilter=1003,l.minFilter=1003,l.generateMipmaps=!1,l.colorSpace=Et,(n>1||i>1)&&(l.wrapS=1e3,l.wrapT=1e3,l.repeat.set(n,i)),l.needsUpdate=!0,l}function yd(){return rn(32,32,s=>{const e=["#7d563c","#744e36","#865e43","#6e4932"];for(let t=0;t<4;t++){const n=t*8;s.fillStyle=e[t],s.fillRect(0,n,32,8),s.fillStyle="rgba(255, 234, 196, 0.16)",s.fillRect(2,n+1,26,1),s.fillStyle="rgba(28, 16, 10, 0.34)",s.fillRect(0,n+7,32,1);const i=t%2*16+6;s.fillStyle="#4a2e1d",s.fillRect(i,n,1,8),s.fillStyle="#362014",s.fillRect((i+2)%32,n+2,1,1),s.fillRect((i+2)%32,n+5,1,1)}},11,6)}function bd(){return rn(64,32,s=>{s.fillStyle="#40364c",s.fillRect(0,0,64,20);const e=["#574a66","#4e425c","#615372","#493e56"];for(let t=0;t<4;t++){const n=t*5,i=t%2*8;for(let r=0;r<5;r++){const a=(r*16+i)%64;s.fillStyle=e[(t*3+r)%e.length],s.fillRect(a,n,15,4),s.fillStyle="rgba(255,240,215,0.12)",s.fillRect(a,n,15,1)}}s.fillStyle="#8c5e3c",s.fillRect(0,20,64,2),s.fillStyle="#69442b",s.fillRect(0,22,64,10);for(let t=0;t<64;t+=8)s.fillStyle="#4a2d1b",s.fillRect(t,22,1,10),s.fillStyle="rgba(255,224,180,0.14)",s.fillRect(t+1,22,1,10)},6,1)}function Td(){return rn(64,40,(s,e,t)=>{s.fillStyle="#9c2c3f",s.fillRect(0,0,e,t),s.strokeStyle="#f5cb62",s.lineWidth=2,s.strokeRect(3,3,e-6,t-6),s.strokeStyle="#c43e52",s.strokeRect(6,6,e-12,t-12),s.fillStyle="#f7d576";for(let n=-7;n<=7;n++){const i=7-Math.abs(n);s.fillRect(e/2-i,t/2+n,i*2,1)}s.fillStyle="#b53449";for(let n=-4;n<=4;n++){const i=4-Math.abs(n);s.fillRect(e/2-i,t/2+n,i*2,1)}s.fillStyle="#ffe28e";for(let n=2;n<e-2;n+=4)s.fillRect(n,0,2,2),s.fillRect(n,t-2,2,2)})}function Hs(s,e,t){return rn(48,48,(n,i,r)=>{n.fillStyle="#7a5034",n.fillRect(0,0,i,r),n.fillStyle="#9c6a48",n.fillRect(1,1,i-2,2),n.fillStyle=s,n.fillRect(4,4,i-8,r-8),n.fillStyle=e;for(let a=5;a<r-5;a+=2)for(let l=5+(a%4===1?0:1);l<i-5;l+=3)n.fillRect(l,a,1,1);n.strokeStyle=t,n.lineWidth=1,n.strokeRect(6.5,6.5,i-13,r-13)})}function Ed(s,e){return rn(32,48,t=>{if(t.fillStyle="#1b1524",t.fillRect(0,0,32,48),t.fillStyle=s,t.fillRect(2,2,28,6),t.fillStyle="#fff5d6",t.fillRect(5,4,22,2),t.fillStyle="#0c0910",t.fillRect(3,10,26,18),t.fillStyle=e==="duel"?"#241838":"#102430",t.fillRect(4,11,24,16),e==="duel")t.fillStyle="#ff6d59",t.fillRect(7,17,5,7),t.fillStyle="#85d6ff",t.fillRect(20,17,5,7),t.fillStyle="#ffe585",t.fillRect(14,18,4,3);else{const n=["#7ef4ff","#ff74a4","#ffe578"];for(let i=0;i<12;i++){const r=i/12*Math.PI*2,a=16+Math.round(Math.cos(r)*6),l=19+Math.round(Math.sin(r)*5);t.fillStyle=n[i%3],t.fillRect(a,l,2,2)}t.fillStyle="#ffffff",t.fillRect(15,18,2,2)}t.fillStyle="#332842",t.fillRect(2,30,28,5),t.fillStyle="#ff5757",t.fillRect(7,31,3,3),t.fillStyle="#ffd562",t.fillRect(18,32,2,2),t.fillStyle="#5ee6a0",t.fillRect(22,32,2,2),t.fillStyle="#2a2136",t.fillRect(10,38,12,7),t.fillStyle=s,t.fillRect(13,40,2,3),t.fillRect(17,40,2,3)})}function fa(s){return rn(48,36,e=>{e.fillStyle="#3c3442",e.fillRect(0,0,48,36),e.fillStyle="#5c402c",e.fillRect(0,2,48,5),e.fillStyle="#2a2330";for(let n=8;n<36;n+=6)e.fillRect(0,n,48,1);e.fillStyle="#120b10",e.fillRect(10,12,28,24),e.fillStyle="#5a321e",e.fillRect(14,30,20,4);const t=s===0?0:1;e.fillStyle="#d93829",e.fillRect(14,20-t,20,11+t),e.fillStyle="#ff8c2c",e.fillRect(16+t,17,16-t,13),e.fillStyle="#ffd85c",e.fillRect(19,21-t,10,9),e.fillStyle="#fff9d6",e.fillRect(22-t,25,4,5)})}function Vs(s){return rn(32,32,e=>{s==="revolver"?(e.fillStyle="#140f17",e.fillRect(7,7,18,18),e.fillStyle="#5a6375",e.fillRect(8,8,16,16),e.fillStyle="#9aa6ba",e.fillRect(9,9,14,2),[[16,11],[20,13],[20,18],[16,20],[12,18],[12,13]].forEach(([n,i],r)=>{e.fillStyle=r===0?"#ff5e4d":"#f2c15a",e.fillRect(n-1,i-1,3,3)}),e.fillStyle="#140f17",e.fillRect(15,15,2,2)):s==="jokers"?(e.fillStyle="#140f17",e.fillRect(4,5,13,19),e.fillStyle="#fbf4e4",e.fillRect(5,6,11,17),e.fillStyle="#d12438",e.fillRect(7,8,2,4),e.fillRect(8,13,5,5),e.fillStyle="#140f17",e.fillRect(15,8,13,19),e.fillStyle="#fbf4e4",e.fillRect(16,9,11,17),e.fillStyle="#1e7a56",e.fillRect(18,11,2,4),e.fillRect(19,16,5,5)):s==="board"?(e.fillStyle="#5c3c28",e.fillRect(2,4,28,24),e.fillStyle="#2d2018",e.fillRect(4,6,24,20),e.fillStyle="#f2d9a0",e.fillRect(6,8,9,11),e.fillStyle="#ffd25a",e.fillRect(17,9,9,7),e.fillStyle="#d94848",e.fillRect(10,8,2,2),e.fillRect(21,9,2,2)):(e.fillStyle="#c89b3c",e.fillRect(6,2,20,28),e.fillStyle="#6eb8d6",e.fillRect(9,5,14,22),e.fillStyle="#c9f3ff",e.fillRect(11,7,3,10),e.fillRect(15,10,2,6))})}function Ad(){return rn(16,16,s=>{for(let e=0;e<16;e++)for(let t=0;t<16;t++){const n=(t-7.5)/7,i=(e-7.5)/5.5,r=n*n+i*i;r<.6?(s.fillStyle="rgba(8, 5, 12, 0.52)",s.fillRect(t,e,1,1)):r<1&&(s.fillStyle="rgba(8, 5, 12, 0.25)",s.fillRect(t,e,1,1))}})}const ji=[{head:"#d98236",face:"#fae6c3",ear:"#b86220",cloak:"#a82c38",trim:"#f2c15a",eye:"#140f17"},{head:"#2b2638",face:"#3e364f",ear:"#574a70",cloak:"#2c5c4a",trim:"#66f0b0",eye:"#ffd954"},{head:"#f0e8da",face:"#ffffff",ear:"#d1c4b2",cloak:"#352a45",trim:"#c592ff",eye:"#ff5c5c"},{head:"#50c482",face:"#7aeaa8",ear:"#349660",cloak:"#29486b",trim:"#82d8ff",eye:"#140f17"},{head:"#e35d3b",face:"#ffd9b8",ear:"#b33c22",cloak:"#3b2e2a",trim:"#ff9a3c",eye:"#140f17"},{head:"#e8c49a",face:"#f7dec0",ear:"#3a3240",cloak:"#2e3c5e",trim:"#6ad8ff",eye:"#140f17"},{head:"#62b856",face:"#92e07c",ear:"#418a3a",cloak:"#6b3e26",trim:"#f4c752",eye:"#140f17"},{head:"#a87ce6",face:"#d8c2ff",ear:"#7848b8",cloak:"#21192e",trim:"#ff75a8",eye:"#ffe878"}],ua=new Map;function pa(s,e){const t=(s%ji.length+ji.length)%ji.length,n=e%4,i=`${t}_${n}`,r=ua.get(i);if(r)return r;const a=ji[t],l=rn(20,24,o=>{const c=n===1?1:0,h=n===2?-1:n===3?1:0,f=-h,u=(m,g,v,p,d)=>{o.fillStyle=d,o.fillRect(m,g,v,p)};u(4,2+c,3,3,"#140f17"),u(13,2+c,3,3,"#140f17"),u(5,3+c,2,2,a.ear),u(13,3+c,2,2,a.ear),u(4,4+c,12,9,"#140f17"),u(5,5+c,10,7,a.head),u(6,7+c,8,5,a.face),t===5?(u(5,7+c,10,3,"#140f17"),u(6,8+c,3,1,"#78e6ff"),u(11,8+c,3,1,"#78e6ff")):(u(6,8+c,2,2,a.eye),u(12,8+c,2,2,a.eye),u(6,8+c,1,1,"#ffffff"),u(12,8+c,1,1,"#ffffff")),u(4,13+c,12,7,"#140f17"),u(5,14+c,10,5,a.cloak),u(5,14+c,10,1,a.trim),u(9,15+c,2,4,a.trim),u(3,14+c+(h>0?1:0),2,4,"#140f17"),u(15,14+c+(f>0?1:0),2,4,"#140f17"),u(5,20+Math.min(0,h),4,3,"#140f17"),u(6,20+Math.min(0,h),2,2,"#5c3c28"),u(11,20+Math.min(0,f),4,3,"#140f17"),u(12,20+Math.min(0,f),2,2,"#5c3c28")});return ua.set(i,l),l}const Rn=2048;class wd{constructor(e){W(this,"inst");W(this,"slots");W(this,"cursor",0);W(this,"dummy",new dt);W(this,"tmpColor",new De);W(this,"rings",[]);W(this,"bolts",[]);W(this,"scene");W(this,"spellLight");W(this,"lightLife",0);W(this,"lightMax",.4);W(this,"lightPeak",0);W(this,"ambientIndices",[]);this.scene=e;const t=new mt(.14,.14,.14),n=new Vt({color:16777215,transparent:!0,opacity:.95});this.inst=new so(t,n,Rn),this.inst.instanceMatrix.setUsage(35048),this.inst.frustumCulled=!1,this.slots=Array.from({length:Rn},()=>({active:!1,x:0,y:-99,z:0,vx:0,vy:0,vz:0,g:0,drag:.96,life:0,maxLife:1,size:1,bounce:0,spin:!1,r:1,gr:1,b:1})),this.dummy.position.set(0,-99,0),this.dummy.scale.set(0,0,0),this.dummy.updateMatrix();for(let i=0;i<Rn;i++)this.inst.setMatrixAt(i,this.dummy.matrix),this.inst.setColorAt(i,this.tmpColor.setHex(16777215));e.add(this.inst),this.spellLight=new bn(16758876,0,12,1.6),this.spellLight.position.set(0,2.2,0),e.add(this.spellLight);for(let i=0;i<36;i++){const r=this.alloc();this.ambientIndices.push(r);const a=this.slots[r];a.active=!0,a.x=(Math.random()-.5)*16,a.y=.3+Math.random()*4.2,a.z=(Math.random()-.5)*9.5,a.vx=(Math.random()-.5)*.25,a.vy=.18+Math.random()*.28,a.vz=(Math.random()-.5)*.2,a.maxLife=9999,a.size=i<12?.65:.42;const l=i<12?16754764:16770224;this.tmpColor.setHex(l),a.r=this.tmpColor.r,a.gr=this.tmpColor.g,a.b=this.tmpColor.b}}alloc(){for(let t=0;t<64;t++){const n=this.cursor;if(this.cursor=(this.cursor+1)%Rn,this.slots[n].maxLife<9e3&&!this.slots[n].active)return n}for(;this.slots[this.cursor].maxLife>=9e3;)this.cursor=(this.cursor+1)%Rn;const e=this.cursor;return this.cursor=(this.cursor+1)%Rn,e}emit(e){const t=this.alloc(),n=this.slots[t];n.active=!0,n.x=e.x,n.y=e.y,n.z=e.z,n.vx=e.vx,n.vy=e.vy,n.vz=e.vz,n.g=e.g??-9.5,n.drag=e.drag??.96,n.life=0,n.maxLife=e.maxLife,n.size=e.size??1,n.bounce=e.bounce??0,n.spin=e.spin??!1,this.tmpColor.setHex(e.color),n.r=this.tmpColor.r,n.gr=this.tmpColor.g,n.b=this.tmpColor.b}flashLight(e,t,n,i,r,a){this.spellLight.color.setHex(i),this.spellLight.position.set(e,t,n),this.lightPeak=r,this.lightMax=a,this.lightLife=a}addFloorRing(e,t,n,i,r,a=!0,l=0){const o=new mi(.76,1,a?8:20),c=new Vt({color:n,side:2,transparent:!0,opacity:.9}),h=new Ue(o,c);h.rotation.x=-Math.PI/2,h.position.set(e,.06,t),h.scale.set(.25,.25,1),this.scene.add(h),this.rings.push({mesh:h,life:0,maxLife:r,maxScale:i,rotSpeed:l})}spawnFootstepDust(e,t){for(let n=0;n<3;n++)this.emit({x:e+(Math.random()-.5)*.28,y:.08,z:t+(Math.random()-.5)*.2,vx:(Math.random()-.5)*.8,vy:.6+Math.random()*.7,vz:(Math.random()-.5)*.8,g:-1.5,drag:.9,maxLife:.32+Math.random()*.16,size:.65,color:14271136})}spawnDashBurst(e,t){this.addFloorRing(e,t,9367807,1.15,.28,!0,2.5);for(let n=0;n<12;n++){const i=Math.random()*Math.PI*2;this.emit({x:e,y:.35+Math.random()*.5,z:t,vx:Math.cos(i)*(1.2+Math.random()*2.2),vy:.8+Math.random()*1.6,vz:Math.sin(i)*(1.2+Math.random()*2.2),g:-4,drag:.92,maxLife:.3+Math.random()*.2,size:.85,color:n%2===0?16777215:7923455})}}spawnDanmakuPreview(e,t){this.flashLight(e,1.6,t,7006463,9,.55),this.addFloorRing(e,t,7006463,3.2,.6,!1,4);const n=[7926015,16740518,16770155,12092159];for(let i=0;i<64;i++){const r=i/16*Math.PI*2+i*.14,a=2.4+i%4*1.15;this.emit({x:e,y:.75,z:t,vx:Math.cos(r)*a,vy:.2,vz:Math.sin(r)*a,g:0,drag:.992,maxLife:1.15,size:1.1,color:n[i%n.length]})}}castSpell(e,t,n){switch(e){case"FireBurst":{this.flashLight(t,1.6,n,16742958,14,.55),this.addFloorRing(t,n,16747566,2.2,.42,!1);const i=[16774850,16762954,16739878,14233124];for(let r=0;r<42;r++){const a=Math.random()*Math.PI*2,l=1+Math.random()*3.8;this.emit({x:t+(Math.random()-.5)*.4,y:.25+Math.random()*.4,z:n+(Math.random()-.5)*.4,vx:Math.cos(a)*l,vy:2.4+Math.random()*4.4,vz:Math.sin(a)*l,g:r<16?1.5:-9,drag:.94,maxLife:.45+Math.random()*.45,size:r<14?1.5:.9,bounce:.4,color:i[r%i.length]})}break}case"Lightning":{this.flashLight(t,2.8,n,9368319,18,.36),this.addFloorRing(t,n,9368319,2.1,.36,!0);const i=[];for(let o=0;o<=9;o++){const c=o/9,h=o===0||o===9?0:.7;i.push(new I(t+(Math.random()-.5)*h,7.5*(1-c)+.15,n+(Math.random()-.5)*h))}const r=new Xt().setFromPoints(i),a=new Ar({color:12122367,transparent:!0,opacity:1}),l=new oo(r,a);this.scene.add(l),this.bolts.push({line:l,life:0,maxLife:.35});for(let o=0;o<28;o++){const c=Math.random()*Math.PI*2,h=2+Math.random()*4.2;this.emit({x:t,y:.4,z:n,vx:Math.cos(c)*h,vy:2+Math.random()*3.8,vz:Math.sin(c)*h,g:-13,drag:.94,maxLife:.35+Math.random()*.28,size:.85,bounce:.55,color:o%2===0?16777215:7137535})}break}case"FrostNova":{this.flashLight(t,1.4,n,7133439,11,.55),this.addFloorRing(t,n,9629951,3,.55,!0,1.4),this.addFloorRing(t,n,16777215,1.9,.4,!0,-2);for(let i=0;i<32;i++){const r=i/32*Math.PI*2,a=2.6+Math.random()*2.4;this.emit({x:t,y:.35,z:n,vx:Math.cos(r)*a,vy:1+Math.random()*2.2,vz:Math.sin(r)*a,g:-5.5,drag:.93,maxLife:.55+Math.random()*.3,size:1.15,bounce:.3,color:i%3===0?16777215:7529215})}break}case"SwordSlash":{this.flashLight(t,1.4,n,16769154,12,.32),this.addFloorRing(t,n,16769154,2,.3,!1);for(let i=0;i<34;i++){const r=i/34*2-1,a=i%2===0?1:-1;this.emit({x:t+r*1.4,y:.9+r*a*.7,z:n+(Math.random()-.5)*.3,vx:r*3.2,vy:1.6+Math.random()*2,vz:(Math.random()-.5)*2.4,g:-10,drag:.92,maxLife:.3+Math.random()*.25,size:i%3===0?1.3:.85,bounce:.45,color:i%3===0?16777215:16760402})}break}case"MagicCircle":{this.flashLight(t,1.5,n,13208319,12,.85),this.addFloorRing(t,n,13208319,2.4,.95,!0,3.2),this.addFloorRing(t,n,16777215,1.6,.8,!0,-4);for(let i=0;i<30;i++){const r=i/30*Math.PI*2;this.emit({x:t+Math.cos(r)*1.4,y:.12,z:n+Math.sin(r)*1.4,vx:0,vy:2.2+Math.random()*2.6,vz:0,g:.5,drag:.97,maxLife:.65+Math.random()*.35,size:.95,color:i%2===0?14264575:16777215})}break}case"CoinRain":{this.flashLight(t,2,n,16765530,9,.6);for(let i=0;i<36;i++){const r=Math.random()*Math.PI*2,a=1+Math.random()*3;this.emit({x:t+(Math.random()-.5)*1.2,y:1.6+Math.random()*1.5,z:n+(Math.random()-.5)*1.2,vx:Math.cos(r)*a,vy:2.5+Math.random()*3.2,vz:Math.sin(r)*a,g:-13.5,drag:.99,maxLife:1.15+Math.random()*.45,size:1.15,bounce:.58,spin:!0,color:i%3===0?16774584:16106818})}break}case"PixelNuke":{this.flashLight(t,2.2,n,16749624,22,.72),this.addFloorRing(t,n,16739894,4.2,.62,!1),this.addFloorRing(t,n,16773298,2.8,.45,!0,3);const i=[16777215,16770162,16747564,15218732,6037546];for(let r=0;r<80;r++){const a=Math.random()*Math.PI*2,l=1.4+Math.random()*6.4;this.emit({x:t,y:.35,z:n,vx:Math.cos(a)*l,vy:2.8+Math.random()*6.5,vz:Math.sin(a)*l,g:r<24?-3:-12.5,drag:.94,maxLife:.55+Math.random()*.6,size:r<24?1.8:1,bounce:.5,color:i[r%i.length]})}break}default:{this.flashLight(t,1.8,n,16752328,8,.45);const i=[16739211,16765286,6746288,7002367,13208319,16774622];for(let r=0;r<42;r++){const a=Math.random()*Math.PI*2,l=1.2+Math.random()*3.4;this.emit({x:t,y:.9,z:n,vx:Math.cos(a)*l,vy:3+Math.random()*3.8,vz:Math.sin(a)*l,g:-7.5,drag:.96,maxLife:.95+Math.random()*.5,size:1,bounce:.35,spin:!0,color:i[r%i.length]})}break}}}step(e,t){if(this.lightLife>0){this.lightLife=Math.max(0,this.lightLife-e);const i=this.lightLife/this.lightMax;this.spellLight.intensity=this.lightPeak*i*i}else this.spellLight.intensity=0;let n=!1;for(let i=0;i<Rn;i++){const r=this.slots[i];if(!r.active)continue;if(n=!0,r.maxLife>=9e3){r.x+=(r.vx+Math.sin(t*.9+i)*.16)*e,r.y+=r.vy*e,r.z+=r.vz*e,r.y>4.6&&(r.y=.25,r.x=(Math.random()-.5)*16,r.z=(Math.random()-.5)*9.5);const o=.55+.45*Math.sin(t*2.5+i*1.7);this.dummy.position.set(r.x,r.y,r.z),this.dummy.rotation.set(0,0,0),this.dummy.scale.setScalar(r.size*o),this.dummy.updateMatrix(),this.inst.setMatrixAt(i,this.dummy.matrix),this.inst.setColorAt(i,this.tmpColor.setRGB(r.r,r.gr,r.b));continue}if(r.life+=e,r.life>=r.maxLife){r.active=!1,this.dummy.position.set(0,-99,0),this.dummy.scale.set(0,0,0),this.dummy.updateMatrix(),this.inst.setMatrixAt(i,this.dummy.matrix);continue}const a=r.life/r.maxLife;r.vx*=r.drag,r.vz*=r.drag,r.vy=r.vy*r.drag+r.g*e,r.x+=r.vx*e,r.y+=r.vy*e,r.z+=r.vz*e,r.y<.07&&(r.y=.07,r.bounce>0&&Math.abs(r.vy)>.6?(r.vy=Math.abs(r.vy)*r.bounce,r.vx*=.8,r.vz*=.8):r.vy=0);const l=r.size*(a>.65?(1-a)/.35:1);this.dummy.position.set(r.x,r.y,r.z),r.spin?this.dummy.rotation.set(t*8+i,t*12+i,0):this.dummy.rotation.set(0,0,0),this.dummy.scale.setScalar(Math.max(.01,l)),this.dummy.updateMatrix(),this.inst.setMatrixAt(i,this.dummy.matrix),this.inst.setColorAt(i,this.tmpColor.setRGB(r.r,r.gr,r.b))}n&&(this.inst.instanceMatrix.needsUpdate=!0,this.inst.instanceColor&&(this.inst.instanceColor.needsUpdate=!0));for(let i=this.rings.length-1;i>=0;i--){const r=this.rings[i];if(r.life+=e,r.life>=r.maxLife){this.scene.remove(r.mesh),r.mesh.geometry.dispose(),r.mesh.material.dispose(),this.rings.splice(i,1);continue}const a=r.life/r.maxLife,l=1-(1-a)*(1-a),o=.25+(r.maxScale-.25)*l;r.mesh.scale.set(o,o,1),r.mesh.rotation.z+=r.rotSpeed*e,r.mesh.material.opacity=Math.max(0,(1-a)*.92)}for(let i=this.bolts.length-1;i>=0;i--){const r=this.bolts[i];if(r.life+=e,r.life>=r.maxLife){this.scene.remove(r.line),r.line.geometry.dispose(),r.line.material.dispose(),this.bolts.splice(i,1);continue}r.line.material.opacity=1-r.life/r.maxLife}}}function Rd(s,e){if(s==="liars"){const t=[[-6.4,-.25,3],[-3.2,-.25,2],[-4.8,1.05,1],[-4.8,-1.55,0],[-6.05,.9,3],[-3.55,.9,2]];return t[e%t.length]}if(s==="doudizhu"){const t=[[3.25,0,3],[6.35,0,2],[4.8,-1.5,0]];return t[e%t.length]}if(s==="duel"){const t=[[6.3,-2.95,1],[7.3,-2.95,1]];return t[e%t.length]}if(s==="firepower"){const t=[[-1.45,-.35,3],[1.45,-.35,2],[-.65,.9,1],[.65,.9,1]];return t[e%t.length]}return[0,1.8,1]}const Cd=`
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`,Pd=`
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
`;class Dd{constructor(e,t){W(this,"container");W(this,"labelsLayer");W(this,"cb");W(this,"renderer");W(this,"scene");W(this,"camera");W(this,"rt");W(this,"postScene");W(this,"postCam");W(this,"postMat");W(this,"vfx");W(this,"hearthLight");W(this,"hearthMesh");W(this,"hearthTex0");W(this,"hearthTex1");W(this,"shadowTex");W(this,"stations",[]);W(this,"barrels",[]);W(this,"actors",new Map);W(this,"myId","");W(this,"currentRoomMode","LiarsDeck");W(this,"isRoomPlaying",!1);W(this,"onlineCount",1);W(this,"tables",[]);W(this,"myTableId",null);W(this,"mySeatIdx",null);W(this,"seatGraceTimer",0);W(this,"moveOutAccum",0);W(this,"keys",new Set);W(this,"joyX",0);W(this,"joyY",0);W(this,"waypoint",null);W(this,"waypointMesh");W(this,"nearestStation",null);W(this,"nearestFriend",null);W(this,"rafId",0);W(this,"lastNow",0);W(this,"elapsed",0);W(this,"hitStopTimer",0);W(this,"cameraTrauma",0);W(this,"lastNetSend",0);W(this,"lastSentMoving",!1);W(this,"disposed",!1);W(this,"BOUND_X",9.2);W(this,"BOUND_Z_MIN",-4.5);W(this,"BOUND_Z_MAX",4.5);W(this,"keyDownHandler");W(this,"keyUpHandler");W(this,"pointerDownHandler");this.container=e,this.cb=t;const n=1160,i=584;this.renderer=new Sd({antialias:!1,alpha:!1,powerPreference:"high-performance"}),this.renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5)),this.renderer.setSize(n,i,!1),this.renderer.shadowMap.enabled=!0,this.renderer.shadowMap.type=2,this.renderer.outputColorSpace=Et,this.renderer.toneMapping=4,this.renderer.toneMappingExposure=1.32,this.renderer.domElement.className="hd2d-canvas",this.container.innerHTML="",this.container.appendChild(this.renderer.domElement),this.labelsLayer=document.createElement("div"),this.labelsLayer.className="hd2d-labels-layer",this.container.appendChild(this.labelsLayer),this.scene=new yr,this.scene.background=new De(2300715),this.scene.fog=new As(2497839,.008),this.camera=new Dt(35,n/i,.2,65),this.camera.position.set(0,9.6,12.2),this.camera.lookAt(0,.4,-.5);const r=Math.round(n*Math.min(window.devicePixelRatio||1,1.5)),a=Math.round(i*Math.min(window.devicePixelRatio||1,1.5));this.rt=new ln(r,a,{minFilter:1006,magFilter:1006}),this.postScene=new yr,this.postCam=new Ls(-1,1,1,-1,0,1),this.postMat=new sn({vertexShader:Cd,fragmentShader:Pd,uniforms:{tDiffuse:{value:this.rt.texture},uTexel:{value:new Oe(1/r,1/a)},uTime:{value:0},uTrauma:{value:0}}});const l=new Ue(new Ut(2,2),this.postMat);this.postScene.add(l),this.shadowTex=Ad(),this.vfx=new wd(this.scene),this.buildTavernWorld(),this.buildWaypointRing(),this.keyDownHandler=o=>this.onKeyDown(o),this.keyUpHandler=o=>this.onKeyUp(o),this.pointerDownHandler=o=>this.onCanvasClick(o),window.addEventListener("keydown",this.keyDownHandler),window.addEventListener("keyup",this.keyUpHandler),this.renderer.domElement.addEventListener("pointerdown",this.pointerDownHandler),this.lastNow=performance.now(),this.rafId=requestAnimationFrame(o=>this.loop(o))}buildTavernWorld(){const e=new go(16773596,1.25);this.scene.add(e);const t=new fo(16774885,7033466,1.35);this.scene.add(t);for(const f of[-5.2,0,5.2]){const u=new bn(16769197,9.5,22,.85);u.position.set(f,5.4,.8),this.scene.add(u)}const n=new mo(16774626,1.25);n.position.set(-5,14,9),n.castShadow=!0,n.shadow.mapSize.set(1024,1024),n.shadow.camera.near=2,n.shadow.camera.far=34,n.shadow.camera.left=-13,n.shadow.camera.right=13,n.shadow.camera.top=9,n.shadow.camera.bottom=-9,n.shadow.bias=-.001,this.scene.add(n);const i=new Ue(new Ut(23,12.5),new St({map:yd(),roughness:.82,metalness:.04}));i.rotation.x=-Math.PI/2,i.receiveShadow=!0,this.scene.add(i);const r=new Ue(new Ut(6.2,3.8),new St({map:Td(),roughness:.9}));r.rotation.x=-Math.PI/2,r.position.set(0,.02,.85),r.receiveShadow=!0,this.scene.add(r);const a=bd(),l=new Ue(new mt(23,4.6,.5),new St({map:a,roughness:.86}));l.position.set(0,2.3,-5.8),l.receiveShadow=!0,this.scene.add(l);const o=new St({color:4535624,roughness:.88}),c=new Ue(new mt(.5,4.6,12.5),o);c.position.set(-10.8,2.3,0),this.scene.add(c);const h=new Ue(new mt(.5,4.6,12.5),o);h.position.set(10.8,2.3,0),this.scene.add(h);for(const f of[-3.4,3.4,-8.8,8.8]){const u=new Ue(new mt(.32,.48,.28),new Vt({color:16769674}));u.position.set(f,2.85,-5.42),this.scene.add(u);const m=new bn(16763248,5.5,11,1);m.position.set(f,2.75,-4.9),this.scene.add(m)}this.hearthTex0=fa(0),this.hearthTex1=fa(1),this.hearthMesh=new Ue(new mt(3,2.3,.95),new St({map:this.hearthTex0,roughness:.82})),this.hearthMesh.position.set(0,1.15,-5.15),this.hearthMesh.castShadow=!0,this.hearthMesh.receiveShadow=!0,this.scene.add(this.hearthMesh),this.hearthLight=new bn(16751172,11.5,15,1.1),this.hearthLight.position.set(0,1.4,-4.35),this.hearthLight.castShadow=!0,this.scene.add(this.hearthLight),this.stations=[{id:"liars",label:"骗子酒馆",sub:"2-6人 · 左轮赌桌",x:-4.8,z:-.25,radius:2.35,colHalfW:1.35,colHalfD:1.1,color:16174964},{id:"doudizhu",label:"欢乐斗地主",sub:"3人 · 抢地主方桌",x:4.8,z:-.25,radius:2.35,colHalfW:1.35,colHalfD:1.1,color:6613930},{id:"duel",label:"蓄能对决",sub:"1V1 · 格斗街机",x:6.8,z:-4.1,radius:1.95,colHalfW:.9,colHalfD:.75,color:13673215},{id:"firepower",label:"火力过载",sub:"1-4人 · 合作防线战台",x:0,z:-.35,radius:2.25,colHalfW:1.15,colHalfD:.8,color:16752451},{id:"danmaku",label:"弹幕试炼机",sub:"万级弹幕预览 · 按E体验",x:-6.8,z:-4.1,radius:1.95,colHalfW:.9,colHalfD:.75,color:7794687},{id:"board",label:"车队处刑榜",sub:"战绩排行公告牌",x:0,z:-4.3,radius:1.85,colHalfW:1.4,colHalfD:.5,color:16767093},{id:"mirror",label:"换装穿衣镜",sub:"修改昵称与像素头像",x:-7,z:1.85,radius:1.85,colHalfW:.75,colHalfD:.55,color:9367807}];for(const f of this.stations)this.buildStationProp(f);this.addBarrel(-1.7,2.35),this.addBarrel(1.9,2.25)}buildStationProp(e){const t=new mi(e.radius-.16,e.radius,24),n=new Vt({color:e.color,side:2,transparent:!0,opacity:.28}),i=new Ue(t,n);i.rotation.x=-Math.PI/2,i.position.set(e.x,.04,e.z),this.scene.add(i),e.ringMesh=i;const r=new St({color:4927263,roughness:.9}),a=new St({color:7029547,roughness:.85});if(e.id==="liars"||e.id==="doudizhu"){const o=e.id==="liars"?Hs("#2d5945","#234736","#f2c766"):Hs("#1f6e50","#17573e","#76f5b8"),c=new Ue(new mt(2.55,.22,1.9),new St({map:o,roughness:.82}));c.position.set(e.x,.86,e.z),c.castShadow=!0,c.receiveShadow=!0,this.scene.add(c);const h=new Ue(new mt(.9,.8,.9),r);h.position.set(e.x,.4,e.z),h.castShadow=!0,this.scene.add(h);const f=e.id==="liars"?[[-1.6,0],[1.6,0],[0,1.3],[0,-1.3],[-1.25,1.15],[1.25,1.15]]:[[-1.55,.25],[1.55,.25],[0,-1.25]];for(const[g,v]of f){const p=new Ue(new Jn(.28,.24,.48,8),a);p.position.set(e.x+g,.24,e.z+v),p.castShadow=!0,this.scene.add(p)}const u=new Ue(new Ut(1.15,1.15),new Vt({map:Vs(e.id==="liars"?"revolver":"jokers"),transparent:!0,alphaTest:.2,side:2}));u.position.set(e.x,1.85,e.z),this.scene.add(u),e.emblemMesh=u;const m=new bn(e.color,5.5,7.5,1.8);m.position.set(e.x,3,e.z+.2),this.scene.add(m)}else if(e.id==="firepower"){const o=new St({color:2503746,roughness:.65,metalness:.35}),c=Hs("#17382e","#112922","#ff9f43"),h=new Ue(new mt(2.2,.24,1.5),new St({map:c,emissive:new De(2245688),emissiveIntensity:.55,roughness:.55}));h.position.set(e.x,.88,e.z),h.castShadow=!0,h.receiveShadow=!0,this.scene.add(h);const f=new Ue(new mt(1.1,.8,.85),o);f.position.set(e.x,.4,e.z),f.castShadow=!0,this.scene.add(f);const u=[[-1.45,0],[1.45,0],[-.65,1.25],[.65,1.25]];for(const[v,p]of u){const d=new Ue(new Jn(.28,.24,.48,8),o);d.position.set(e.x+v,.24,e.z+p),d.castShadow=!0,this.scene.add(d)}const m=new Ue(new mt(.65,.35,.35),new St({color:16752451,emissive:new De(16743209),emissiveIntensity:.85,roughness:.3}));m.position.set(e.x,1.75,e.z),this.scene.add(m),e.emblemMesh=m;const g=new bn(16752451,6.2,7.5,1.6);g.position.set(e.x,2.8,e.z+.1),this.scene.add(g)}else if(e.id==="duel"||e.id==="danmaku"){const o=Ed(e.id==="duel"?"#c592ff":"#6ce8ff",e.id==="duel"?"duel":"danmaku"),c=new St({color:2103341,roughness:.8}),h=new St({map:o,emissive:new De(e.color),emissiveIntensity:.42,roughness:.55}),f=new Ue(new mt(1.45,2.35,1.15),[c,c,c,c,h,c]);f.position.set(e.x,1.18,e.z-.15),f.castShadow=!0,f.receiveShadow=!0,this.scene.add(f);const u=new bn(e.color,8.5,8.5,1);u.position.set(e.x,1.7,e.z+.9),this.scene.add(u)}else if(e.id==="board"){const o=new Ue(new Ut(1.45,1.25),new Vt({map:Vs("board"),transparent:!0,alphaTest:.2}));o.position.set(e.x,3.05,-5.25),this.scene.add(o),e.emblemMesh=o}else if(e.id==="mirror"){const o=new Ue(new Ut(1.15,1.65),new Vt({map:Vs("mirror"),transparent:!0,alphaTest:.2,side:2}));o.position.set(e.x,1,e.z),o.rotation.y=.4,this.scene.add(o),e.emblemMesh=o}const l=document.createElement("div");l.className="hd2d-station-tag",l.innerHTML=`<span class="st-title">${e.label}</span><span class="st-sub">${e.sub}</span>`,l.addEventListener("pointerdown",o=>{o.stopPropagation(),this.activateStation(e)}),this.labelsLayer.appendChild(l),e.labelEl=l}addBarrel(e,t){const n=new Kn,i=new Ue(new Jn(.36,.34,.72,10),new St({color:7226150,roughness:.88}));i.position.y=.36,i.castShadow=!0;const r=new Ue(new Jn(.375,.375,.08,10),new St({color:2893874,metalness:.5,roughness:.5}));r.position.y=.2;const a=r.clone();a.position.y=.54,n.add(i,r,a),n.position.set(e,0,t),this.scene.add(n),this.barrels.push({mesh:n,x:e,z:t,vx:0,vz:0})}buildWaypointRing(){this.waypointMesh=new Ue(new mi(.24,.38,8),new Vt({color:16769666,side:2,transparent:!0,opacity:.85})),this.waypointMesh.rotation.x=-Math.PI/2,this.waypointMesh.visible=!1,this.scene.add(this.waypointMesh)}createActorEntity(e,t){const n=new Kn;n.position.set(e.x,0,e.z);const i=new Ue(new Ut(1.15,.75),new Vt({map:this.shadowTex,transparent:!0,depthWrite:!1}));i.rotation.x=-Math.PI/2,i.position.y=.03,n.add(i);const r=pa(e.avatar,0),a=new St({map:r,transparent:!0,alphaTest:.25,roughness:.75,metalness:.04,side:2,emissive:new De(3812386),emissiveIntensity:.35}),l=new Ue(new Ut(1.18,1.42),a);l.position.y=.74,l.castShadow=!0,n.add(l),this.scene.add(n);const o=document.createElement("div");return o.className=`hd2d-actor-hud ${t?"is-me":""}`,o.innerHTML=`<div class="actor-bubble"></div><div class="actor-name">${this.esc(e.name)}</div>`,t||o.addEventListener("pointerdown",c=>{c.stopPropagation(),this.cb.onPokePlayer(e.device_id)}),this.labelsLayer.appendChild(o),{id:e.device_id,name:e.name,avatar:e.avatar,title:e.title,isMe:t,x:e.x,z:e.z,y:0,vy:0,tx:e.x,tz:e.z,vx:e.vx,vz:e.vz,facing:e.facing,anim:e.anim||"Idle",animClock:Math.random()*4,dashTimer:0,dashCd:0,squashX:1,squashY:1,flashTimer:0,stepAccum:0,group:n,spriteMesh:l,spriteMat:a,labelEl:o,bubbleText:null,bubbleSticker:null,bubbleUntil:0,seatedTable:null,seatIdx:null}}syncSnapshot(e,t){this.myId=t,this.currentRoomMode=e.game_mode||"LiarsDeck",this.isRoomPlaying=!!e.game_view;const n=(e.seats||[]).filter(o=>o.online);this.onlineCount=Math.max(1,n.length),this.tables=Array.isArray(e.tables)?e.tables:[];const i=this.myTableId,r=this.mySeatIdx;this.myTableId=e.my_table_id||null,this.mySeatIdx=typeof e.my_seat_idx=="number"?e.my_seat_idx:null;let a=e.hall_actors||[];!a.length&&n.length&&(a=n.map((o,c)=>({device_id:o.device_id,name:o.name,avatar:o.avatar,title:o.title||"",x:(c%5-Math.min(2,(n.length-1)/2))*1.45,z:2.8,vx:0,vz:0,facing:1,anim:"Idle",station:null}))),this.syncActors(a);const l=new Map;for(const o of this.tables)for(const c of o.seats||[])l.set(c.device_id,{tableId:o.table_id,seatIdx:c.seat_idx});for(const[o,c]of this.actors.entries()){const h=l.get(o);if(h){const[f,u,m]=Rd(h.tableId,h.seatIdx),g=c.seatedTable!==h.tableId||c.seatIdx!==h.seatIdx;c.seatedTable=h.tableId,c.seatIdx=h.seatIdx,c.tx=f,c.tz=u,c.facing=m,c.anim="Sit",g&&(c.vy=Math.max(c.vy,4.1),c.squashX=.84,c.squashY=1.24,c.isMe&&(this.seatGraceTimer=.48,this.moveOutAccum=0,this.waypoint=null,this.waypointMesh.visible=!1,this.vfx.spawnFootstepDust(f,u)))}else{const f=c.seatedTable!==null;if(c.seatedTable=null,c.seatIdx=null,f&&(c.anim="Idle",c.vy=Math.max(c.vy,3.6),c.isMe)){const u=a.find(m=>m.device_id===o);u&&(c.x=u.x,c.z=u.z)}}}(i!==this.myTableId||r!==this.mySeatIdx)&&(this.moveOutAccum=0),this.updateStationBadges()}syncActors(e){const t=new Set;for(const n of e){t.add(n.device_id);const i=n.device_id===this.myId;let r=this.actors.get(n.device_id);if(!r)r=this.createActorEntity(n,i),this.actors.set(n.device_id,r);else{r.name=n.name,r.avatar=n.avatar,r.title=n.title,i||(r.tx=n.x,r.tz=n.z,r.vx=n.vx,r.vz=n.vz,r.facing=n.facing,r.anim=n.anim||"Idle");const a=r.labelEl.querySelector(".actor-name");a&&(a.textContent=n.name)}}for(const[n,i]of this.actors.entries())t.has(n)||(this.scene.remove(i.group),i.labelEl.remove(),this.actors.delete(n))}updateStationBadges(){var t,n,i,r;const e=new Map;for(const a of this.tables)e.set(a.table_id,a);for(const a of this.stations){const l=(t=a.labelEl)==null?void 0:t.querySelector(".st-sub");if(!l)continue;const o=e.get(a.id);if(!o)continue;const c=(o.seats||[]).length;if((n=a.labelEl)==null||n.classList.remove("is-live","is-playing"),o.phase==="InGame")l.textContent=`对局中 (${c}/${o.max_seats}) · 按 E 观战`,(i=a.labelEl)==null||i.classList.add("is-playing");else if(c>0){const h=(o.seats||[]).slice(0,2).map(u=>u.name).join("、"),f=c>2?`等${c}人`:"";l.textContent=`等待中 (${c}/${o.max_seats}) · ${h}${f}`,(r=a.labelEl)==null||r.classList.add("is-live")}else l.textContent=`${a.sub} · 按 E 坐下`}}onChatBubble(e,t,n){const i=this.actors.get(e);i&&(i.bubbleText=t,i.bubbleSticker=n,i.bubbleUntil=performance.now()+3600,i.squashX=1.24,i.squashY=.82,this.refreshBubbleDom(i))}onStickerBurst(e){this.onChatBubble(e.device_id,e.label||null,e.sticker);const t=this.actors.get(e.device_id),n=t?t.x:0,i=t?t.z:0;this.vfx.castSpell(e.vfxKind||"Confetti",n,i),t&&(t.vy=4.6,t.flashTimer=.14)}onVfxBurst(e){const t=e.target_id&&this.actors.get(e.target_id)||this.actors.get(e.from_id),n=t?t.x:0,i=t?t.z:0;this.vfx.castSpell(e.kind,n,i),(e.kind==="PixelNuke"||e.kind==="Lightning"||e.kind==="SwordSlash")&&(this.hitStopTimer=e.kind==="PixelNuke"?.065:.042,this.cameraTrauma=Math.min(1,this.cameraTrauma+(e.kind==="PixelNuke"?.85:.45))),t&&(t.flashTimer=.18,t.squashX=1.32,t.squashY=.74,t.vy=Math.max(t.vy,3.6))}onActionBurst(e){const t=this.actors.get(e.device_id);e.kind==="Dash"?(this.vfx.spawnDashBurst(e.x,e.z),t&&(t.squashX=1.35,t.squashY=.78)):e.kind==="Hop"?(this.vfx.castSpell("Confetti",e.x,e.z),t&&(t.vy=5.4,t.squashX=.82,t.squashY=1.28)):e.kind==="KickProp"?(this.vfx.spawnFootstepDust(e.x,e.z),this.cameraTrauma=Math.min(1,this.cameraTrauma+.22)):e.kind==="Wave"?(this.vfx.castSpell("MagicCircle",e.x,e.z),t&&(t.vy=4.6,t.squashX=.85,t.squashY=1.25,this.onChatBubble(e.device_id,"招手！快来坐！",null))):e.kind==="TableSlam"?(this.vfx.castSpell("FireBurst",e.x,e.z),this.hitStopTimer=.032,this.cameraTrauma=Math.min(1,this.cameraTrauma+.42),t&&(t.vy=3.8,t.squashX=1.42,t.squashY=.68,t.flashTimer=.12,this.onChatBubble(e.device_id,"拍桌！搞快点！",null))):e.kind==="Toast"?(this.vfx.castSpell("CoinRain",e.x,e.z),this.vfx.castSpell("Confetti",e.x,e.z),t&&(t.vy=5,t.squashX=.86,t.squashY=1.24,this.onChatBubble(e.device_id,"干杯！这把必赢！",null))):e.kind==="SitDown"?(this.vfx.spawnFootstepDust(e.x,e.z),t&&(t.vy=Math.max(t.vy,3.8),t.squashX=1.24,t.squashY=.8,this.onChatBubble(e.device_id,"入座！",null))):e.kind==="StandUp"&&(this.vfx.spawnFootstepDust(e.x,e.z),t&&(t.vy=Math.max(t.vy,3.6),t.squashX=.86,t.squashY=1.22))}triggerTableAction(e){const t=this.actors.get(this.myId),n=this.myTableId?this.stations.find(a=>a.id===this.myTableId):null,i=e==="Wave"?(t==null?void 0:t.x)??0:(n==null?void 0:n.x)??(t==null?void 0:t.x)??0,r=e==="Wave"?(t==null?void 0:t.z)??0:(n==null?void 0:n.z)??(t==null?void 0:t.z)??0;this.onActionBurst({device_id:this.myId,kind:e,x:i,z:r}),this.cb.onSound(e==="TableSlam"?"slam":e==="Toast"?"spell":"hop"),this.cb.onAction(e,i,r)}refreshBubbleDom(e){const t=e.labelEl.querySelector(".actor-bubble");if(!t)return;if(!e.bubbleText&&!e.bubbleSticker){t.style.display="none",t.innerHTML="";return}t.style.display="inline-flex";const n=e.bubbleSticker&&this.cb.getStickerHtml?this.cb.getStickerHtml(e.bubbleSticker):"",i=e.bubbleText?`<span>${this.esc(e.bubbleText)}</span>`:"";t.innerHTML=n+i}setJoystick(e,t){this.joyX=Math.max(-1,Math.min(1,e)),this.joyY=Math.max(-1,Math.min(1,t)),Math.hypot(this.joyX,this.joyY)>.15&&(this.waypoint=null)}triggerDash(){const e=this.actors.get(this.myId);if(!(!e||e.dashCd>0)){if(e.seatedTable){this.triggerHop();return}e.dashTimer=.18,e.dashCd=.55,e.squashX=1.36,e.squashY=.76,this.vfx.spawnDashBurst(e.x,e.z),this.cameraTrauma=Math.min(1,this.cameraTrauma+.18),this.cb.onSound("dash"),this.cb.onAction("Dash",e.x,e.z)}}triggerHop(){const e=this.actors.get(this.myId);!e||e.y>.05||(e.vy=5.6,e.squashX=.8,e.squashY=1.3,this.vfx.castSpell("Confetti",e.x,e.z),this.cb.onSound("hop"),this.cb.onAction("Hop",e.x,e.z))}triggerInteract(){if(this.nearestStation){this.activateStation(this.nearestStation);return}if(this.nearestFriend){this.cb.onPokePlayer(this.nearestFriend.id);return}this.triggerHop()}activateStation(e){this.cb.onSound("interact"),e.id==="liars"||e.id==="doudizhu"||e.id==="duel"||e.id==="firepower"?this.cb.onSitTable(e.id):e.id==="board"?this.cb.onOpenLeaderboard():e.id==="mirror"?this.cb.onOpenProfile():e.id==="danmaku"&&(this.vfx.spawnDanmakuPreview(e.x,e.z+1),this.hitStopTimer=.04,this.cameraTrauma=Math.min(1,this.cameraTrauma+.3),this.cb.onToast("万级弹幕引擎已就绪 · M5 即将开放弹幕生存街机！"))}onKeyDown(e){var i;const t=(i=e.target)==null?void 0:i.tagName;if(t==="INPUT"||t==="TEXTAREA"||document.querySelector(".modal-backdrop"))return;const n=e.key.toLowerCase();["w","a","s","d","arrowup","arrowdown","arrowleft","arrowright"].includes(n)?(this.keys.add(n),this.waypoint=null):n===" "||n==="shift"?e.repeat||(e.preventDefault(),this.triggerDash()):n==="j"||n==="f"?e.repeat||this.triggerHop():n==="e"&&(e.repeat||this.triggerInteract())}onKeyUp(e){this.keys.delete(e.key.toLowerCase())}onCanvasClick(e){if(this.myTableId)return;const t=this.renderer.domElement.getBoundingClientRect(),n=document.getElementById("stage-scaler"),i=n==null?void 0:n.classList.contains("is-rotated");let r,a;i?(r=(e.clientY-t.top)/t.height,a=1-(e.clientX-t.left)/t.width):(r=(e.clientX-t.left)/t.width,a=(e.clientY-t.top)/t.height);const l=new Oe(r*2-1,-(a*2-1)),o=new vo;o.setFromCamera(l,this.camera);const c=new mn(new I(0,1,0),0),h=new I;if(o.ray.intersectPlane(c,h)){const f=Math.max(-this.BOUND_X,Math.min(this.BOUND_X,h.x)),u=Math.max(this.BOUND_Z_MIN,Math.min(this.BOUND_Z_MAX,h.z));this.waypoint={x:f,z:u},this.waypointMesh.position.set(f,.06,u),this.waypointMesh.visible=!0,this.vfx.spawnFootstepDust(f,u)}}loop(e){if(this.disposed||(this.rafId=requestAnimationFrame(i=>this.loop(i)),e-this.lastNow<15.8))return;const t=Math.min(.05,(e-this.lastNow)/1e3);if(this.lastNow=e,document.hidden)return;if(this.hitStopTimer>0){this.hitStopTimer=Math.max(0,this.hitStopTimer-t),this.renderFrame();return}const n=t;this.elapsed+=n,this.stepLocalPlayer(n,e),this.stepActors(n,e),this.stepBarrels(n),this.stepEnvironment(n),this.vfx.step(n,this.elapsed),this.stepCamera(n),this.renderFrame(),this.projectHudLabels()}stepLocalPlayer(e,t){const n=this.actors.get(this.myId);if(!n)return;let i=this.joyX,r=this.joyY;if((this.keys.has("w")||this.keys.has("arrowup"))&&(r-=1),(this.keys.has("s")||this.keys.has("arrowdown"))&&(r+=1),(this.keys.has("a")||this.keys.has("arrowleft"))&&(i-=1),(this.keys.has("d")||this.keys.has("arrowright"))&&(i+=1),n.seatedTable){this.seatGraceTimer>0?this.seatGraceTimer=Math.max(0,this.seatGraceTimer-e):Math.hypot(i,r)>.35?(this.moveOutAccum+=e,this.moveOutAccum>.28&&(this.moveOutAccum=0,this.cb.onLeaveTable())):this.moveOutAccum=0;const p=1-Math.exp(-15*e);n.x+=(n.tx-n.x)*p,n.z+=(n.tz-n.z)*p,n.vx=0,n.vz=0,n.anim="Sit",this.nearestStation=this.stations.find(d=>d.id===n.seatedTable)||null;return}if(Math.hypot(i,r)<.08&&this.waypoint){const p=this.waypoint.x-n.x,d=this.waypoint.z-n.z,E=Math.hypot(p,d);E<.35?(this.waypoint=null,this.waypointMesh.visible=!1):(i=p/E,r=d/E)}const a=Math.hypot(i,r);a>1&&(i/=a,r/=a),n.dashCd>0&&(n.dashCd=Math.max(0,n.dashCd-e));const l=n.dashTimer>0;l&&(n.dashTimer=Math.max(0,n.dashTimer-e));const o=l?12.6:5.4;if(a>.08)n.vx=i*o,n.vz=r*o,Math.abs(i)>Math.abs(r)?n.facing=i<0?2:3:n.facing=r<0?1:0,n.anim=l?"Dash":"Walk";else if(l){const p=n.facing===2?-1:n.facing===3?1:0,d=n.facing===1?-1:n.facing===0?1:0;n.vx=p*o,n.vz=d*o,n.anim="Dash"}else n.vx*=Math.pow(.001,e),n.vz*=Math.pow(.001,e),n.anim=n.y>.05?"Hop":"Idle";let c=Math.max(-this.BOUND_X,Math.min(this.BOUND_X,n.x+n.vx*e)),h=Math.max(this.BOUND_Z_MIN,Math.min(this.BOUND_Z_MAX,n.z+n.vz*e));for(const p of this.stations){const d=p.colHalfW+.36,E=p.colHalfD+.32,T=c-p.x,S=h-p.z;if(Math.abs(T)<d&&Math.abs(S)<E){const P=d-Math.abs(T),A=E-Math.abs(S);P<A?c=p.x+(T>=0?d:-d):h=p.z+(S>=0?E:-E)}}n.x=c,n.z=h;let f=null,u=99;for(const p of this.stations){const d=Math.hypot(n.x-p.x,n.z-p.z);d<=p.radius+.35&&d<u&&(u=d,f=p)}this.nearestStation=f;let m=null,g=2;for(const p of this.actors.values()){if(p.isMe)continue;const d=Math.hypot(n.x-p.x,n.z-p.z);d<g&&(g=d,m=p)}this.nearestFriend=m;const v=Math.hypot(n.vx,n.vz)>.15||n.y>.05;(v||this.lastSentMoving)&&t-this.lastNetSend>=50&&(this.lastNetSend=t,this.lastSentMoving=v,this.cb.onMove({x:Math.round(n.x*100)/100,z:Math.round(n.z*100)/100,vx:Math.round(n.vx*100)/100,vz:Math.round(n.vz*100)/100,facing:n.facing,anim:n.anim,station:f?f.id:null}))}stepActors(e,t){for(const n of this.actors.values()){if(!n.isMe){const u=1-Math.exp(-14*e);n.x+=(n.tx-n.x)*u,n.z+=(n.tz-n.z)*u}(n.y>0||n.vy!==0)&&(n.vy-=17.5*e,n.y+=n.vy*e,n.y<=0&&(n.y=0,n.vy=0,n.squashX=1.24,n.squashY=.78,this.vfx.spawnFootstepDust(n.x,n.z)));const i=1-Math.exp(-12*e);n.squashX+=(1-n.squashX)*i,n.squashY+=(1-n.squashY)*i,n.flashTimer>0&&(n.flashTimer=Math.max(0,n.flashTimer-e),n.flashTimer>0?(n.spriteMat.emissive.setHex(16777215),n.spriteMat.emissiveIntensity=1.6):(n.spriteMat.emissive.setHex(3812386),n.spriteMat.emissiveIntensity=.35));const r=Math.hypot(n.vx,n.vz);n.animClock+=e*(r>.35?9.5:2.6);const a=r>.35?2+Math.floor(n.animClock)%2:Math.floor(n.animClock)%2,l=pa(n.avatar,a);n.spriteMat.map!==l&&(n.spriteMat.map=l,n.spriteMat.needsUpdate=!0),r>1.2&&n.y<.05&&(n.stepAccum+=e*r,n.stepAccum>1.85&&(n.stepAccum=0,this.vfx.spawnFootstepDust(n.x,n.z)));const o=n.seatedTable!==null,c=o?n.seatedTable==="duel"?.04:.26:0,h=o&&n.y<.02?Math.sin(this.elapsed*3.4+(n.seatIdx||0)*1.4)*.035:0,f=n.facing===2?-1:1;n.group.position.set(n.x,0,n.z),n.spriteMesh.position.y=.72*n.squashY+n.y+c+h,n.spriteMesh.scale.set(n.squashX*f,n.squashY,1),n.bubbleUntil>0&&t>=n.bubbleUntil&&(n.bubbleUntil=0,n.bubbleText=null,n.bubbleSticker=null,this.refreshBubbleDom(n))}}stepBarrels(e){const t=this.actors.get(this.myId);for(const n of this.barrels){if(t){const i=n.x-t.x,r=n.z-t.z,a=Math.hypot(i,r);if(a<.78&&a>.01){const l=Math.max(4.5,Math.hypot(t.vx,t.vz)*1.15);n.vx=i/a*l,n.vz=r/a*l,this.vfx.spawnFootstepDust(n.x,n.z),this.cameraTrauma=Math.min(1,this.cameraTrauma+.12),this.cb.onAction("KickProp",n.x,n.z)}}n.vx*=Math.pow(.06,e),n.vz*=Math.pow(.06,e),n.x+=n.vx*e,n.z+=n.vz*e,Math.abs(n.x)>this.BOUND_X-.5&&(n.x=Math.sign(n.x)*(this.BOUND_X-.5),n.vx*=-.6),(n.z<this.BOUND_Z_MIN+.5||n.z>this.BOUND_Z_MAX-.3)&&(n.z=Math.max(this.BOUND_Z_MIN+.5,Math.min(this.BOUND_Z_MAX-.3,n.z)),n.vz*=-.6),n.mesh.position.set(n.x,0,n.z),n.mesh.rotation.z-=n.vx*e*.4}}stepEnvironment(e){var r;const t=9.5+Math.sin(this.elapsed*13)*1.1+Math.cos(this.elapsed*21)*.8;this.hearthLight.intensity=t;const n=Math.floor(this.elapsed*6)%2===0?this.hearthTex0:this.hearthTex1,i=this.hearthMesh.material;i.map!==n&&(i.map=n,i.needsUpdate=!0);for(const a of this.stations){const l=((r=this.nearestStation)==null?void 0:r.id)===a.id;if(a.ringMesh){const o=a.ringMesh.material;o.opacity=l?.65+.25*Math.sin(this.elapsed*8):.22,a.ringMesh.rotation.z+=e*(l?1.2:.25)}if(a.emblemMesh){const o=a.id==="board"?3.05:a.id==="mirror"?1:1.85;a.emblemMesh.position.y=o+Math.sin(this.elapsed*3+a.x)*.1}a.labelEl&&a.labelEl.classList.toggle("is-near",l&&this.myTableId!==a.id)}this.waypointMesh.visible&&(this.waypointMesh.rotation.z+=e*3.5)}stepCamera(e){const t=this.actors.get(this.myId);let n,i;const r=this.myTableId&&this.stations.find(h=>h.id===this.myTableId)||null;if(r)r.id==="duel"?(n=new I(r.x-.15,5.2,r.z+6.4),i=new I(r.x-.15,.85,r.z+.55)):(n=new I(r.x,6.1,r.z+7.2),i=new I(r.x,.35,r.z+.55));else{const h=t?t.x*.42:0,f=t?t.z*.34:0,u=this.nearestStation?-.9:0;n=new I(h,9.8+u*.45,12.5+f+u*.75),i=new I(h,.35,f-.65)}const a=1-Math.exp(-5.5*e);this.camera.position.lerp(n,a),this.cameraTrauma=Math.max(0,this.cameraTrauma-e*1.9);const l=this.cameraTrauma*this.cameraTrauma,o=(Math.random()-.5)*l*.55,c=(Math.random()-.5)*l*.45;this.camera.lookAt(i.x+o,i.y+c,i.z),this.postMat.uniforms.uTime.value=this.elapsed,this.postMat.uniforms.uTrauma.value=l}renderFrame(){this.renderer.setRenderTarget(this.rt),this.renderer.render(this.scene,this.camera),this.renderer.setRenderTarget(null),this.renderer.render(this.postScene,this.postCam)}projectHudLabels(){const e=new I;for(const t of this.stations){if(!t.labelEl)continue;if(this.myTableId&&t.id!==this.myTableId){t.labelEl.style.display="none";continue}const n=t.id==="board"?2.55:t.id==="duel"||t.id==="danmaku"?2.15:2.25;if(e.set(t.x,n,t.z).project(this.camera),e.z>1){t.labelEl.style.display="none";continue}t.labelEl.style.display="";const i=Math.max(7,Math.min(93,(e.x*.5+.5)*100)),r=Math.max(8.5,Math.min(92,(-e.y*.5+.5)*100));t.labelEl.style.left=`${i.toFixed(2)}%`,t.labelEl.style.top=`${r.toFixed(2)}%`}for(const t of this.actors.values()){const n=t.seatedTable?t.seatedTable==="duel"?.04:.26:0;if(e.set(t.x,1.65+t.y+n,t.z).project(this.camera),e.z>1||e.x<-1.15||e.x>1.15||e.y<-1.15||e.y>1.15){t.labelEl.style.display="none";continue}t.labelEl.style.display="";const i=(e.x*.5+.5)*100,r=(-e.y*.5+.5)*100;t.labelEl.style.left=`${i.toFixed(2)}%`,t.labelEl.style.top=`${r.toFixed(2)}%`}}esc(e){return e.replace(/[&<>"']/g,t=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[t]||t)}dispose(){this.disposed=!0,cancelAnimationFrame(this.rafId),window.removeEventListener("keydown",this.keyDownHandler),window.removeEventListener("keyup",this.keyUpHandler),this.renderer.domElement.removeEventListener("pointerdown",this.pointerDownHandler),this.rt.dispose(),this.renderer.dispose(),this.container.innerHTML=""}}const Cn=["#4be8a8","#f5b942","#5cc2ff","#e879d2"],ni=["甲","乙","丙","丁"],Ws=[1.5,4.5,7.5,10.5],Xs=[2,6,10],Ki={Oil:{name:"油脂",color:"#e5a43b",short:"油"},Flame:{name:"炽芯",color:"#ff6d3b",short:"火"},Water:{name:"水囊",color:"#45caff",short:"水"},Volt:{name:"电核",color:"#a8d8ff",short:"电"}},ma=[{kind:"MachineGun",code:1,name:"扫射机枪",slots:2,gold:4,baseCd:3,cat:"weapon",canEnchant:!0,isVisualTurret:!0,color:"#4be8a8",shortDesc:"3s 连续射出 6 发（6伤/发），整轮算 1 次发动。"},{kind:"Repeater",code:2,name:"连弩",slots:1,gold:3,baseCd:.8,cat:"weapon",canEnchant:!0,isVisualTurret:!0,color:"#78e6d0",shortDesc:"0.8s 射 1 箭（9伤），高频拦截前排快虫。"},{kind:"HeavyCannon",code:3,name:"重炮",slots:2,gold:5,baseCd:4,cat:"weapon",canEnchant:!0,isVisualTurret:!0,color:"#f5b942",shortDesc:"4s 抛射（0.65s落地），中心60伤 / 外圈24溅射。"},{kind:"RocketRack",code:4,name:"火箭架",slots:2,gold:5,baseCd:1.8,cat:"weapon",canEnchant:!0,isVisualTurret:!0,color:"#e879d2",shortDesc:"1.8s 发射 2 枚追踪火箭（12伤/枚），失锁可改追一次。"},{kind:"ShotgunTower",code:5,name:"霰弹塔",slots:2,gold:4,baseCd:2.4,cat:"weapon",canEnchant:!1,isVisualTurret:!0,color:"#ffa95c",shortDesc:"2.4s 扇形齐射 7 枚弹丸（5伤/枚），近距离多发命中。"},{kind:"Railgun",code:6,name:"轨道炮",slots:3,gold:7,baseCd:5,cat:"weapon",canEnchant:!1,isVisualTurret:!0,color:"#5cc2ff",shortDesc:"5s 直线贯穿最多 6 名敌人，每名 65 伤。"},{kind:"BoomerangTower",code:7,name:"回旋刃塔",slots:2,gold:4,baseCd:2.8,cat:"weapon",canEnchant:!1,isVisualTurret:!0,color:"#a5f06b",shortDesc:"2.8s 抛刃至边界折返，去回各 18 伤。"},{kind:"HiveMissile",code:8,name:"蜂巢导弹井",slots:2,gold:5,baseCd:0,cat:"weapon",canEnchant:!1,isVisualTurret:!0,color:"#ff7070",shortDesc:"本栏其他建筑每累计直击 12 次，发 1 枚范围 32 伤导弹。"},{kind:"Gatling",code:9,name:"加特林",slots:2,gold:5,baseCd:0,cat:"weapon",canEnchant:!1,isVisualTurret:!0,color:"#ffd966",shortDesc:"本栏任一建筑有效加速即射 1 发(12伤)，每 6 次额外扫 6 发。"},{kind:"LaserCutter",code:10,name:"熔切激光",slots:2,gold:5,baseCd:.5,cat:"weapon",canEnchant:!1,isVisualTurret:!0,color:"#ff5277",shortDesc:"0.5s 瞬时 5 伤，连打同一目标每次 +1 伤（最高+10）。"},{kind:"OilCannon",code:11,name:"油桶炮",slots:2,gold:4,baseCd:4,cat:"element",canEnchant:!1,isVisualTurret:!0,color:"#e5a43b",shortDesc:"4s 抛射 2.5 格浸油 6s（减速30%），遇火爆燃。"},{kind:"FireCrossbow",code:12,name:"引火弩",slots:1,gold:3,baseCd:1.5,cat:"element",canEnchant:!1,isVisualTurret:!0,color:"#ff6d3b",shortDesc:"1.5s 优先打浸油目标（8伤+燃烧3s），触发油火爆燃。"},{kind:"Sprinkler",code:13,name:"洒水机",slots:1,gold:3,baseCd:3,cat:"element",canEnchant:!1,isVisualTurret:!0,color:"#45caff",shortDesc:"3s 喷湿窄带最多 6 敌（5s，直击+10%），配雷导电。"},{kind:"ArcCoil",code:14,name:"电弧线圈",slots:2,gold:0,craftText:"电核×2 + 零件×2",baseCd:2,cat:"element",canEnchant:!1,isVisualTurret:!0,color:"#9ee7ff",shortDesc:"2s 优先电击潮湿目标（18伤）并触发 3 目标导电弹跳。"},{kind:"TarSprayer",code:15,name:"沥青喷射器",slots:2,gold:0,craftText:"油脂×2 + 零件×2",baseCd:2,cat:"element",canEnchant:!1,isVisualTurret:!0,color:"#d49a38",shortDesc:"2s 直射前排 10 伤并浸油 6s，适合高频反复补油。"},{kind:"Metronome",code:16,name:"节拍器",slots:1,gold:4,baseCd:0,cat:"haste",canEnchant:!1,isVisualTurret:!1,color:"#6b9cff",dirHint:"← →",shortDesc:"左右均为自然冷却武器时，一侧发动给另一侧 1s 加速。"},{kind:"BallisticCounter",code:17,name:"弹道计数器",slots:1,gold:3,baseCd:0,cat:"haste",canEnchant:!1,isVisualTurret:!1,color:"#6b9cff",dirHint:"左→右",shortDesc:"左侧每发射 12 枚主弹，给右侧主动建筑充能 0.6s。"},{kind:"PulseClock",code:18,name:"脉冲钟",slots:1,gold:3,baseCd:3,cat:"haste",canEnchant:!1,isVisualTurret:!1,color:"#6b9cff",dirHint:"← →",shortDesc:"每 3s 同时给左右两侧各一座主动建筑 0.6s 加速。"},{kind:"DriveShaft",code:19,name:"传动轴",slots:1,gold:3,baseCd:0,cat:"haste",canEnchant:!1,isVisualTurret:!1,color:"#6b9cff",dirHint:"左→右",shortDesc:"左侧每发动 4 次，给右侧主动建筑 1.2s 加速。"},{kind:"Preheater",code:20,name:"预热器",slots:1,gold:2,baseCd:0,cat:"haste",canEnchant:!1,isVisualTurret:!1,color:"#6b9cff",dirHint:"→右",shortDesc:"开战及连续 3s 无敌时，给右侧充能 50% 基础冷却。"},{kind:"RewindGear",code:21,name:"回拨齿轮",slots:1,gold:4,baseCd:0,cat:"haste",canEnchant:!1,isVisualTurret:!1,color:"#6b9cff",dirHint:"左←右",shortDesc:"右侧基础冷却≥3s 的建筑发动时，给左侧充能 0.8s。"},{kind:"OverclockTurbine",code:22,name:"超频汽轮机",slots:2,gold:5,baseCd:6,cat:"haste",canEnchant:!1,isVisualTurret:!1,color:"#7ea8ff",dirHint:"全栏",shortDesc:"每 6s 给本栏其余所有主动建筑各 0.8s 加速。"},{kind:"ReactionRecycler",code:23,name:"反应回收器",slots:1,gold:4,baseCd:0,cat:"haste",canEnchant:!1,isVisualTurret:!1,color:"#6b9cff",dirHint:"← →",shortDesc:"本人参与 4 次爆燃/导电后，给左右主动建筑各充能 0.8s。"},{kind:"FocusLens",code:24,name:"聚焦镜",slots:1,gold:3,baseCd:0,cat:"modifier",canEnchant:!1,isVisualTurret:!1,color:"#c88cff",dirHint:"←左",shortDesc:"左侧武器自动锁最高血且直击 +35%（手动需打中标记目标）。"},{kind:"SideBarrel",code:25,name:"并排枪管",slots:1,gold:4,baseCd:0,cat:"modifier",canEnchant:!1,isVisualTurret:!1,color:"#c88cff",dirHint:"→右",shortDesc:"右侧直射武器每轮多 1 枚中线主弹，单发伤害 ×0.85。"},{kind:"WideNozzle",code:26,name:"扩散喷嘴",slots:1,gold:3,baseCd:0,cat:"modifier",canEnchant:!1,isVisualTurret:!1,color:"#c88cff",dirHint:"←左",shortDesc:"左侧圆形落点半径或洒水宽度提升 30%（03/08/11/13）。"},{kind:"ArmorBreaker",code:27,name:"破甲锤",slots:1,gold:3,baseCd:0,cat:"modifier",canEnchant:!1,isVisualTurret:!1,color:"#c88cff",dirHint:"← →",shortDesc:"左右相邻武器直击忽略 2 点固定护甲（最低至 0）。"}],$t=Object.fromEntries(ma.map(s=>[s.kind,s])),Zi=[{kind:"M01DoubleTap",code:1,name:"双发",parts:5,fitsCodes:[1,2,3,4,5,6,7,10,12,14,15],shortDesc:"发动 0.2s 后再独立发动一次，两轮伤害 ×0.65，均可打节拍。"},{kind:"M02Scatter",code:2,name:"散射",parts:4,fitsCodes:[1,2,5,9,12,15],shortDesc:"每发直射变为 -9°/0°/+9° 三发主弹，每发 ×0.48。"},{kind:"M03Pierce",code:3,name:"穿透",parts:3,fitsCodes:[1,2,5,9,12,15],shortDesc:"单发主弹最多穿透 3 个目标（100% / 70% / 49%）。"},{kind:"M04Split",code:4,name:"分裂",parts:4,fitsCodes:[1,2,5,9,12,15],shortDesc:"首击向 2 格内另两名敌人各射 1 枚 35% 绕甲碎片。"},{kind:"M05Lightweight",code:5,name:"轻量",parts:3,fitsCodes:[1,2,3,4,5,6,7,10,12,14,15],shortDesc:"自然冷却 ×0.8，基础伤害 ×0.85，高频触发邻居。"},{kind:"M06ChargeUp",code:6,name:"蓄力",parts:3,fitsCodes:[1,2,3,4,5,6,7,12,15],shortDesc:"自然冷却 ×1.6，主弹与原生范围伤害 ×1.9。"},{kind:"M07Reverse",code:7,name:"反向",parts:2,fitsCodes:[17,19,20,21,24,25,26],shortDesc:"交换单向装置的左/右生效方向。"},{kind:"M08Extend",code:8,name:"延时",parts:4,fitsCodes:[16,22],shortDesc:"节拍器/汽轮机每次提供的加速时长 +25%。"},{kind:"M09WideSpray",code:9,name:"广口喷头",parts:1,special:"Oil",specialQty:1,fitsCodes:[11],shortDesc:"油桶炮浸油半径 +0.5 格（2.5→3.0 格）。"},{kind:"M10HighPressure",code:10,name:"增压喷头",parts:1,special:"Water",specialQty:1,fitsCodes:[13],shortDesc:"洒水机每轮最多喷湿 9 名敌人（原 6 名）。"},{kind:"M11Ricochet",code:11,name:"跳弹",parts:3,special:"Volt",specialQty:1,fitsCodes:[1,2,5,9,12,15],shortDesc:"首击后弹射 3 格内另一敌，第二击 55% 直击带元素。"},{kind:"M12SplitWarhead",code:12,name:"分导弹头",parts:3,special:"Flame",specialQty:1,fitsCodes:[3,4,8],shortDesc:"每发分为 2 枚主弹锁不同目标，各 60% 伤害。"},{kind:"M13ResidueNozzle",code:13,name:"留痕喷头",parts:2,special:"Water",specialQty:1,fitsCodes:[11,13],shortDesc:"喷洒区残留 2s，最多再给 4 名新入场敌人挂状态。"},{kind:"M14Stagger",code:14,name:"错峰",parts:3,special:"Volt",specialQty:1,fitsCodes:[16,18,19,22],shortDesc:"一次加速拆成 2 段（间隔 0.4s），可触发加特林两次。"},{kind:"M15Gearbox",code:15,name:"变速器",parts:2,special:"Volt",specialQty:1,fitsCodes:[17,20,21,23],shortDesc:"将充能改为等时长加速，可驱动加特林。"},{kind:"M16JumperWire",code:16,name:"跨接线",parts:3,needsSide:!0,fitsCodes:[16,17,18,19,20,21,23,24,25,26,27],shortDesc:"跳过指定一侧紧邻的 1 座建筑，改接再下一座。"},{kind:"M17OneWayBoost",code:17,name:"单向强化",parts:2,needsSide:!0,fitsCodes:[18,23,27],shortDesc:"仅强化选定一侧（脉冲1s / 回收1.3s / 破甲3），另侧失效。"},{kind:"M18MicroDrive",code:18,name:"小步传动",parts:3,fitsCodes:[17,19,23],shortDesc:"门槛减半且单次效果减半，更早高频触发。"},{kind:"M19QuickLoad",code:19,name:"快装",parts:3,special:"Flame",specialQty:1,fitsCodes:[8,9],shortDesc:"导弹井 6 命中发 16 伤弹；加特林每 3 次加速额外扫 3 发。"},{kind:"M20Backflow",code:20,name:"回流",parts:2,special:"Oil",specialQty:1,fitsCodes:[11,12,13,14,15],shortDesc:"本塔直接参与爆燃/导电后给自己充能 0.5s（每塔每秒1次）。"}],gn=Object.fromEntries(Zi.map(s=>[s.kind,s])),ga=Object.fromEntries(Zi.map(s=>[s.code,s])),Ld={T1Rush:{label:"T1 急行",desc:"进场第 2s 加速 30% 持续 2s"},T2ThinShield:{label:"T2 薄盾",desc:"进场带 10 护盾持续 3s"},T3HeavyRivet:{label:"T3 重铆",desc:"直击护甲 +2（最高 5）"},T4Cushion:{label:"T4 软垫",desc:"首次直击伤害上限 10"},T5Relay:{label:"T5 接力",desc:"死亡给 2 格内友军 8 盾 2s"},T6DashLine:{label:"T6 冲线",desc:"x=8 蓄势 1s 冲刺 1.5 格"},T7Trailing:{label:"T7 拖尾",desc:"金边单位晚 2s 进场"},T8SpreadOut:{label:"T8 散开",desc:"纵向队形偏移 ×1.8"},T9ReArmor:{label:"T9 回甲",desc:"首次半血获 12 盾 3s"},T10Aftershock:{label:"T10 余震",desc:"首击停 0.6s 后 1.35× 加速 1.5s"}},_a={N1Infantry:{name:"步兵",color:"#e27456",accent:"#ffd3b5",shape:"std"},N2FastBug:{name:"快虫",color:"#ff964f",accent:"#fff0a8",shape:"fast"},N3ShieldGuard:{name:"盾卫",color:"#7b93b0",accent:"#d8e9ff",shape:"heavy"},N4MedicBug:{name:"修复虫",color:"#5be08a",accent:"#ffffff",shape:"medic"},N5ThinShell:{name:"薄壳虫",color:"#d8b44c",accent:"#fff3b8",shape:"std"},N6ForkTail:{name:"叉尾虫",color:"#d65f95",accent:"#ffc2df",shape:"fast"},N7DrillCar:{name:"钻车",color:"#a8835b",accent:"#ffe199",shape:"heavy"},N8Scout:{name:"斥候",color:"#ffb84d",accent:"#ff4747",shape:"fast"},N9ShieldWeaver:{name:"织盾虫",color:"#61b8ff",accent:"#d9f4ff",shape:"medic"},N10Jumper:{name:"跃虫",color:"#b7eb4b",accent:"#f3ffba",shape:"fast"},N11Bannerman:{name:"扛旗兵",color:"#f25c54",accent:"#ffe066",shape:"std"},N12CastIron:{name:"铸铁车",color:"#5c6675",accent:"#ff9955",shape:"heavy"},S1Bagpiper:{name:"风笛手",color:"#ff9e4a",accent:"#fff2a6",shape:"special"},S2TowTruck:{name:"牵引车",color:"#8d7f6e",accent:"#f5cb5c",shape:"heavy"},S3BroodSac:{name:"孵化囊",color:"#b85fe0",accent:"#f5b8ff",shape:"special"},S4HeatShield:{name:"隔热伞",color:"#5ea7b8",accent:"#d9faff",shape:"special"},S5TrackWheel:{name:"变轨轮",color:"#e877a8",accent:"#ffdbec",shape:"special"},S6PrismBug:{name:"镜灯虫",color:"#78e2ff",accent:"#ffffff",shape:"special"},E1GuardCaptain:{name:"护卫长",color:"#5482c9",accent:"#ffe078",shape:"elite"},E2PaceRunner:{name:"领跑者",color:"#e67e22",accent:"#fff08a",shape:"elite"},E3TwinGuard:{name:"双卫",color:"#9b64e8",accent:"#ffe57f",shape:"elite"},B1RivetCarrier:{name:"铆钉母车",color:"#c44536",accent:"#ffd166",shape:"boss"},B2BellowsBeast:{name:"风箱巨兽",color:"#d96b27",accent:"#ffea8a",shape:"boss"},B3DualFurnace:{name:"双轨熔炉",color:"#b8293d",accent:"#ff8a5b",shape:"boss"},MiniBug:{name:"幼体",color:"#f08db8",accent:"#ffe0ee",shape:"fast"}},Id={1:["钻头兵","折射虫","M03 穿透","M11 跳弹"],2:["扇盾兵","分裂虫","M02 散射","M04 分裂"],3:["双生虫","轻足虫","M01 双发","M05 轻量"],4:["蓄能甲","分导甲","M06 蓄力","M12 分导弹头"],5:["油囊虫","水囊虫","M09 广口喷头","M10 增压喷头"],6:["余迹虫","回流虫","M13 留痕喷头","M20 回流"],7:["脉冲水母","长鸣水母","M14 错峰","M08 延时"],8:["变速虫","快装虫","M15 变速器","M19 快装"],9:["反向虫","跨接虫","M07 反向","M16 跨接线"],10:["独角甲","步进甲","M17 单向强化","M18 小步传动"]},Fd={Converge:"双翼合流",Parallel:"三股平推",Cross:"交叉换位",Split:"中路分流",Column:"单口纵队",Alternate:"交替直行",BossCenter:"首领中线"};function Ud(s,e,t){const n=Math.max(0,Math.min(1,(20-s)/12)),i=n*n*(3-2*n);return e+(t-e)*i}const Nd=1e3/60;class Bd{constructor(e,t){W(this,"canvas");W(this,"ctx");W(this,"bgCanvas");W(this,"bgDirty",!0);W(this,"lastWallTier",3);W(this,"cb");W(this,"rafId",0);W(this,"lastRafMs",0);W(this,"nextFrameAt",0);W(this,"disposed",!1);W(this,"fpsAccum",0);W(this,"fpsFrames",0);W(this,"currentFps",60);W(this,"width",960);W(this,"height",396);W(this,"wallW",128);W(this,"gateW",72);W(this,"fieldX",128);W(this,"fieldY",16);W(this,"fieldW",760);W(this,"fieldH",368);W(this,"showRoutes",!0);W(this,"showAimLines",!0);W(this,"showGrid",!0);W(this,"graphicsMode","standard");W(this,"view",null);W(this,"frame",null);W(this,"frameReceivedAt",0);W(this,"enemies",new Map);W(this,"projs",new Map);W(this,"fxList",[]);W(this,"particles",[]);W(this,"shakeTime",0);W(this,"shakeAmp",0);W(this,"manualDown",!1);W(this,"pointerFieldX",14);W(this,"pointerFieldY",6);W(this,"lastAimSentAt",0);W(this,"mySeatIdx",null);W(this,"clockSec",0);W(this,"onPointerDown",e=>{var n,i,r,a,l;if(e.button!==0&&e.pointerType==="mouse")return;const t=this.clientToField(e.clientX,e.clientY);if(t.seatClicked!==null){(i=(n=this.cb).onSelectSeat)==null||i.call(n,t.seatClicked);return}!t.inField||((r=this.view)==null?void 0:r.stage)!=="Battle"||this.mySeatIdx===null||(this.manualDown=!0,this.pointerFieldX=t.fx,this.pointerFieldY=t.fy,(l=(a=this.canvas).setPointerCapture)==null||l.call(a,e.pointerId),this.cb.onAimChange(!0,t.fx,t.fy),this.lastAimSentAt=performance.now())});W(this,"onPointerMove",e=>{if(!this.manualDown)return;const t=this.clientToField(e.clientX,e.clientY);if(!t.inField){this.releaseManualAim();return}this.pointerFieldX=t.fx,this.pointerFieldY=t.fy});W(this,"onPointerUp",()=>{this.releaseManualAim()});W(this,"onBlur",()=>{this.releaseManualAim()});W(this,"handleResize",()=>{this.resize()});this.canvas=e;const n=e.getContext("2d",{alpha:!1});if(!n)throw new Error("2D canvas unavailable");this.ctx=n,this.ctx.imageSmoothingEnabled=!1,this.bgCanvas=document.createElement("canvas"),this.cb=t;for(let i=0;i<600;i++)this.particles.push({active:!1,x:0,y:0,vx:0,vy:0,life:0,maxLife:.3,size:2,color:"#fff"});this.resize(),this.bindEvents(),this.startLoop()}resize(){const e=Math.max(480,Math.round(this.canvas.clientWidth||1160)),t=Math.max(240,Math.round(this.canvas.clientHeight||460));(this.canvas.width!==e||this.canvas.height!==t)&&(this.canvas.width=e,this.canvas.height=t,this.bgCanvas.width=e,this.bgCanvas.height=t,this.width=e,this.height=t,this.wallW=Math.round(Math.max(108,Math.min(138,e*.135))),this.gateW=Math.round(Math.max(60,Math.min(78,e*.075))),this.fieldX=this.wallW,this.fieldY=18,this.fieldW=e-this.wallW-this.gateW,this.fieldH=t-30,this.bgDirty=!0)}setView(e){this.view=e,this.mySeatIdx=typeof(e==null?void 0:e.my_seat_idx)=="number"?e.my_seat_idx:null,(e==null?void 0:e.stage)!=="Battle"&&(this.releaseManualAim(),((e==null?void 0:e.stage)==="Prep"||(e==null?void 0:e.stage)==="StarterPick")&&(this.enemies.clear(),this.projs.clear(),this.fxList=[]));const t=this.wallDamageTier((e==null?void 0:e.wall_hp)??100);t!==this.lastWallTier&&(this.lastWallTier=t,this.bgDirty=!0)}onBattleFrame(e){const t=performance.now(),n=this.enemies,i=new Map;for(const o of e.enemies||[]){const c=n.get(o.id),h=c?o.hp<c.hp-.01?t+1500:c.hurtUntil:0;i.set(o.id,{id:o.id,kind:o.kind,prevX:c?c.x:o.x,prevY:c?c.y:o.y,x:o.x,y:o.y,r:o.r,hp:o.hp,maxHp:o.max_hp,shield:o.shield,armor:o.armor,flags:o.flags,carrierMod:o.carrier_mod??null,hurtUntil:h})}this.enemies=i;const r=new Map;for(const o of e.projs||[])r.set(o.id,{id:o.id,kind:o.kind,seat:o.seat,x:o.x,y:o.y,vx:o.vx,vy:o.vy,tx:o.tx||0,ty:o.ty||0,r:o.r||.14,elem:o.elem||0});this.projs=r;const a=this.graphicsMode==="lite"?160:600;for(const o of e.fx||[]){const c=o.kind===14?.12:o.kind===10||o.kind===11?.9:o.kind===4||o.kind===6||o.kind===8?.36:.24;this.fxList.push({kind:o.kind,seat:o.seat,x1:o.x1,y1:o.y1,x2:o.x2,y2:o.y2,val:o.val,age:0,maxAge:c}),o.kind===4||o.kind===6||o.kind===8?(this.spawnBurst(o.x1,o.y1,o.kind===4?"#ff7c3b":"#ffd166",this.graphicsMode==="lite"?6:16,a),this.graphicsMode!=="comfort"&&o.kind!==5&&(this.shakeTime=Math.max(this.shakeTime,.12),this.shakeAmp=Math.max(this.shakeAmp,o.kind===4?3.5:2.5))):o.kind===7?this.spawnBurst(o.x1,o.y1,"#d99b26",this.graphicsMode==="lite"?5:12,a):o.kind===9&&(this.spawnBurst(.3,o.y1,"#ff4757",12,a),this.graphicsMode!=="comfort"&&(this.shakeTime=.22,this.shakeAmp=5))}const l=this.wallDamageTier(e.wall_hp??100);l!==this.lastWallTier&&(this.lastWallTier=l,this.bgDirty=!0),this.frame=e,this.frameReceivedAt=t}wallDamageTier(e){return e>60?3:e>30?2:e>10?1:0}spawnBurst(e,t,n,i,r){let a=0;for(let l=0;l<this.particles.length&&l<r&&a<i;l++){const o=this.particles[l];if(!o.active){const c=Math.random()*Math.PI*2,h=1.2+Math.random()*4.5;o.active=!0,o.x=e,o.y=t,o.vx=Math.cos(c)*h,o.vy=Math.sin(c)*h,o.life=0,o.maxLife=.18+Math.random()*.24,o.size=2+Math.floor(Math.random()*3),o.color=n,a++}}}fieldToPxX(e){return this.fieldX+e/24*this.fieldW}fieldToPxY(e){return this.fieldY+e/12*this.fieldH}clientToField(e,t){const n=this.canvas.getBoundingClientRect(),i=n.height>n.width&&this.width>this.height;let r,a;if(i){const h=(t-n.top)/Math.max(1,n.height),f=1-(e-n.left)/Math.max(1,n.width);r=h*this.width,a=f*this.height}else{const h=this.width/Math.max(1,n.width),f=this.height/Math.max(1,n.height);r=(e-n.left)*h,a=(t-n.top)*f}if(r<this.wallW&&a>=this.fieldY&&a<=this.fieldY+this.fieldH){const h=Math.floor((a-this.fieldY)/this.fieldH*4);return{inField:!1,fx:0,fy:6,seatClicked:Math.max(0,Math.min(3,h))}}const l=r>=this.fieldX&&r<=this.fieldX+this.fieldW&&a>=this.fieldY&&a<=this.fieldY+this.fieldH,o=Math.max(0,Math.min(24,(r-this.fieldX)/this.fieldW*24)),c=Math.max(0,Math.min(12,(a-this.fieldY)/this.fieldH*12));return{inField:l,fx:o,fy:c,seatClicked:null}}releaseManualAim(){this.manualDown&&(this.manualDown=!1,this.cb.onAimChange(!1,this.pointerFieldX,this.pointerFieldY))}bindEvents(){this.canvas.addEventListener("pointerdown",this.onPointerDown),window.addEventListener("pointermove",this.onPointerMove),window.addEventListener("pointerup",this.onPointerUp),window.addEventListener("blur",this.onBlur),window.addEventListener("resize",this.handleResize)}dispose(){this.disposed=!0,cancelAnimationFrame(this.rafId),this.releaseManualAim(),this.canvas.removeEventListener("pointerdown",this.onPointerDown),window.removeEventListener("pointermove",this.onPointerMove),window.removeEventListener("pointerup",this.onPointerUp),window.removeEventListener("blur",this.onBlur),window.removeEventListener("resize",this.handleResize)}startLoop(){this.lastRafMs=performance.now(),this.nextFrameAt=this.lastRafMs;const e=t=>{if(this.disposed||(this.rafId=requestAnimationFrame(e),document.hidden)||t<this.nextFrameAt-2.5)return;const n=t-this.lastRafMs;this.nextFrameAt=Math.max(t,this.nextFrameAt+Nd);const i=Math.min(.05,Math.max(.001,n/1e3));this.lastRafMs=t,this.clockSec+=i,this.fpsAccum+=n,this.fpsFrames++,this.fpsAccum>=500&&(this.currentFps=Math.min(60,Math.round(this.fpsFrames*1e3/this.fpsAccum)),this.fpsAccum=0,this.fpsFrames=0),this.manualDown&&t-this.lastAimSentAt>=48&&(this.cb.onAimChange(!0,this.pointerFieldX,this.pointerFieldY),this.lastAimSentAt=t),this.updateFx(i),this.render(t)};this.rafId=requestAnimationFrame(e)}updateFx(e){this.shakeTime>0&&(this.shakeTime=Math.max(0,this.shakeTime-e));for(let t=this.fxList.length-1;t>=0;t--)this.fxList[t].age+=e,this.fxList[t].age>=this.fxList[t].maxAge&&this.fxList.splice(t,1);for(let t=0;t<this.particles.length;t++){const n=this.particles[t];if(n.active){if(n.life+=e,n.life>=n.maxLife){n.active=!1;continue}n.x+=n.vx*e,n.y+=n.vy*e,n.vx*=.92,n.vy*=.92}}}rebuildStaticBackground(){this.bgDirty=!1;const e=this.bgCanvas.getContext("2d");e.imageSmoothingEnabled=!1;const t=this.width,n=this.height;e.fillStyle="#0d151d",e.fillRect(0,0,t,n),e.fillStyle="#121c26",e.fillRect(0,0,t,this.fieldY),e.fillStyle="#8fa4b8",e.font='10px "Fusion Pixel", monospace',e.textAlign="center",e.fillText("共享城墙",this.wallW/2,12),e.fillText("入侵侧",t-this.gateW/2,12);for(const o of[4,8,12,16,20]){const c=this.fieldToPxX(o);e.fillStyle="#5c7285",e.fillText(`${o}格`,c,12)}const i=this.fieldW/24,r=this.fieldH/12;for(let o=0;o<24;o++)for(let c=0;c<12;c++){const h=(o+c)%2===0;e.fillStyle=h?"#1d3930":"#1f3d33",e.fillRect(Math.floor(this.fieldX+o*i),Math.floor(this.fieldY+c*r),Math.ceil(i),Math.ceil(r))}e.fillStyle="#3b664f";for(let o=0;o<42;o++){const c=this.fieldX+o*53%Math.max(10,Math.floor(this.fieldW-8)),h=o%2===0?this.fieldY+4+o%5*2:this.fieldY+this.fieldH-12+o%4*2;e.fillRect(c,h,2,5),e.fillRect(c+3,h+2,2,3),e.fillRect(c-2,h+2,2,3)}e.fillStyle="#151e28",e.fillRect(0,this.fieldY,this.wallW,this.fieldH),e.fillStyle="#2d3a48",e.fillRect(this.wallW-8,this.fieldY,8,this.fieldH);for(let o=this.fieldY;o<this.fieldY+this.fieldH;o+=12)e.fillStyle=Math.floor(o/12)%2===0?"#c89b3c":"#252b34",e.fillRect(this.wallW-4,o,4,8);if(this.lastWallTier<3){e.strokeStyle=this.lastWallTier===0?"#ff4757":"#e07a5f",e.lineWidth=2;const o=3-this.lastWallTier;for(let c=0;c<o*3;c++){const h=this.fieldY+24+c*36;e.beginPath(),e.moveTo(this.wallW-8,h),e.lineTo(this.wallW-22,h+8),e.lineTo(this.wallW-14,h+18),e.stroke()}}const a=this.fieldX+this.fieldW;e.fillStyle="#141c25",e.fillRect(a,this.fieldY,this.gateW,this.fieldH);const l=["上口","中口","下口"];for(let o=0;o<3;o++){const c=this.fieldToPxY(Xs[o]),h=this.fieldH*.27;e.fillStyle="#2e201e",e.fillRect(a+6,c-h/2,this.gateW-10,h),e.strokeStyle="#75463b",e.lineWidth=2,e.strokeRect(a+6,c-h/2,this.gateW-10,h),e.fillStyle="#8b5e4c",e.fillRect(a+10,c-h/2+4,3,3),e.fillRect(a+this.gateW-11,c-h/2+4,3,3),e.fillStyle="#d9b99b",e.font='bold 12px "Fusion Pixel", monospace',e.textAlign="center",e.fillText(l[o],a+this.gateW/2+1,c+4)}e.fillStyle="#0f1821",e.fillRect(0,this.fieldY+this.fieldH,t,n-(this.fieldY+this.fieldH))}render(e){var l,o,c,h;this.bgDirty&&this.rebuildStaticBackground();const t=this.ctx;if(t.save(),this.shakeTime>0&&this.graphicsMode!=="comfort"){const f=(Math.random()-.5)*2*this.shakeAmp,u=(Math.random()-.5)*2*this.shakeAmp;t.translate(Math.round(f),Math.round(u))}if(t.drawImage(this.bgCanvas,0,0),this.showGrid){t.strokeStyle="rgba(130, 190, 165, 0.08)",t.lineWidth=1,t.beginPath();for(let f=1;f<24;f++){const u=Math.round(this.fieldToPxX(f))+.5;t.moveTo(u,this.fieldY),t.lineTo(u,this.fieldY+this.fieldH)}for(let f=1;f<12;f++){const u=Math.round(this.fieldToPxY(f))+.5;t.moveTo(this.fieldX,u),t.lineTo(this.fieldX+this.fieldW,u)}t.stroke()}this.showRoutes&&((o=(l=this.view)==null?void 0:l.current_intel)!=null&&o.path_previews)&&this.drawRoutePreviews(t,this.view.current_intel.path_previews);const n=((c=this.frame)==null?void 0:c.entrance_warn)??0;if(n>0){const f=.45+.55*Math.abs(Math.sin(this.clockSec*9)),u=this.fieldX+this.fieldW;for(let m=0;m<3;m++)if((n&1<<m)!==0){const g=this.fieldToPxY(Xs[m]);t.fillStyle=`rgba(255, 196, 61, ${f.toFixed(2)})`,t.fillRect(u-4,g-22,8,44)}}for(const f of this.fxList)if(f.kind===14){const u=this.fieldToPxX(f.x1),m=this.fieldToPxY(f.y1),g=f.x2/24*this.fieldW,v=f.x2/12*this.fieldH;t.fillStyle=f.val<1.5?"rgba(218, 152, 42, 0.22)":"rgba(69, 202, 255, 0.20)",t.beginPath(),t.ellipse(u,m,g,v,0,0,Math.PI*2),t.fill()}else if(f.kind===10){const u=(1-f.age/f.maxAge)*.35;t.fillStyle=`rgba(255, 165, 64, ${u.toFixed(2)})`,t.fillRect(this.fieldX,this.fieldY,this.fieldW,this.fieldH)}this.drawTurretBays(t);const i=Math.max(0,Math.min(1,(e-this.frameReceivedAt)/50)),r=Math.max(0,Math.min(.06,(e-this.frameReceivedAt)/1e3));this.drawEnemies(t,i,e),this.drawProjectiles(t,r),this.drawForegroundFx(t),this.drawParticles(t),this.drawAimOverlays(t),t.fillStyle="#6f8599",t.font='10px "Fusion Pixel", monospace',t.textAlign="right";const a=((h=this.view)==null?void 0:h.stage)==="Battle"?`${this.currentFps} FPS · 20Hz同步`:`${this.currentFps} FPS · 整备预览`;t.fillText(a,this.fieldX+this.fieldW-6,this.fieldY+this.fieldH+11),t.restore()}drawRoutePreviews(e,t){e.save(),e.strokeStyle="rgba(215, 195, 130, 0.32)",e.lineWidth=1.5,e.setLineDash([6,6]);for(const[n,i]of t){const r=Xs[Math.min(2,n)];e.beginPath();for(let a=0;a<=24;a++){const l=24-a,o=Ud(l,r,i),c=this.fieldToPxX(l),h=this.fieldToPxY(o);a===0?e.moveTo(c,h):e.lineTo(c,h)}e.stroke()}e.restore()}drawTurretBays(e){var r,a,l;const t=((r=this.view)==null?void 0:r.seats)||[],n=((a=this.frame)==null?void 0:a.turrets)||[],i=this.fieldH/4;for(let o=0;o<4;o++){const c=t[o],h=n.find(N=>N.seat===o),f=Cn[o],u=this.fieldY+o*i+3,m=i-6,g=5,v=this.wallW-16,p=this.mySeatIdx===o;e.fillStyle=p?"#172830":"#121b24",e.fillRect(g,u,v,m),e.strokeStyle=p?f:"#2f4152",e.lineWidth=p?2:1,e.strokeRect(g+.5,u+.5,v-1,m-1),e.fillStyle=f,e.font='bold 11px "Fusion Pixel", monospace',e.textAlign="left";const d=c?`${ni[o]}·${p?"我":c.name.slice(0,4)}`:`${ni[o]}`;e.fillText(d,g+5,u+13);const E=(c==null?void 0:c.deck)||[],T=E.filter(N=>{var z;return(z=$t[N.kind])==null?void 0:z.isVisualTurret}),S=((l=T[0])==null?void 0:l.kind)||"MachineGun",P=$t[S];e.fillStyle="#9bb0c2",e.font='10px "Fusion Pixel", monospace',e.textAlign="right",e.fillText(P?P.name.slice(0,4):"",g+v-4,u+13);const A=g+v-26,R=u+m*.54;let U=h?h.aim_angle:0;p&&this.manualDown&&(U=Math.atan2(this.pointerFieldY-Ws[o],Math.max(.1,this.pointerFieldX))),e.fillStyle="#2d3b49",e.fillRect(A-14,R-11,22,22),e.strokeStyle=f,e.lineWidth=1,e.strokeRect(A-14,R-11,22,22),e.save(),e.translate(A,R),e.rotate(U),e.fillStyle=(P==null?void 0:P.color)||f,e.fillRect(0,-4,19,8),e.fillStyle="#dce8f2",e.fillRect(14,-2,6,4),e.restore();for(let N=1;N<=2;N++){const z=T[N],K=g+6,X=u+21+(N-1)*18;if(e.fillStyle="#1b2733",e.fillRect(K,X,24,14),z){const Q=$t[z.kind];e.fillStyle=(Q==null?void 0:Q.color)||f,e.fillRect(K+2,X+3,20,8)}}const y=(c==null?void 0:c.deck_capacity)??4,M=Math.floor((v-10)/12),C=u+m-8,G=new Array(12).fill(null);for(const N of E){const z=$t[N.kind],K=N.slot_pos??0,X=(z==null?void 0:z.slots)??1,Q=z&&(z.cat==="weapon"||z.cat==="element")?f:"#6a8fbf";for(let H=K;H<K+X&&H<12;H++)G[H]=Q}for(let N=0;N<12;N++){const z=g+5+N*M;G[N]?e.fillStyle=G[N]:N<y?e.fillStyle="#253545":e.fillStyle="#141d26",e.fillRect(z,C,Math.max(2,M-1),4)}}}drawEnemies(e,t,n){for(const i of this.enemies.values()){const r=i.prevX+(i.x-i.prevX)*t,a=i.prevY+(i.y-i.prevY)*t,l=Math.round(this.fieldToPxX(r)),o=Math.round(this.fieldToPxY(a)),c=Math.max(4,Math.round(i.r/24*this.fieldW)),h=_a[i.kind]||{color:"#e27456",accent:"#fff",shape:"std"},f=(i.flags&1)!==0,u=(i.flags&2)!==0,m=(i.flags&4)!==0,g=(i.flags&8)!==0,v=(i.flags&16)!==0,p=(i.flags&32)!==0,d=(i.flags&64)!==0;if(f&&(e.fillStyle="rgba(229, 164, 59, 0.45)",e.fillRect(l-c-2,o+c-2,(c+2)*2,4)),m&&(e.strokeStyle="#45caff",e.lineWidth=1.5,e.beginPath(),e.arc(l,o,c+3,0,Math.PI*2),e.stroke()),p&&(e.strokeStyle="#ff5252",e.lineWidth=1.5,e.beginPath(),e.arc(l,o,c+6+Math.sin(this.clockSec*14)*2,0,Math.PI*2),e.stroke()),e.fillStyle=d?"#ff3838":h.color,h.shape==="heavy"||h.shape==="boss"?(e.fillRect(l-c,o-c,c*2,c*2),e.fillStyle=h.accent,e.fillRect(l-c+2,o-c+2,c*2-4,Math.max(3,Math.floor(c*.45)))):h.shape==="fast"?(e.beginPath(),e.moveTo(l-c-2,o),e.lineTo(l+c,o-c+1),e.lineTo(l+c,o+c-1),e.closePath(),e.fill()):h.shape==="elite"?(e.fillRect(l-c,o-c,c*2,c*2),e.strokeStyle="#ffe066",e.lineWidth=2,e.strokeRect(l-c-1,o-c-1,c*2+2,c*2+2)):(e.fillRect(l-c,o-c+1,c*2,c*2-2),e.fillStyle=h.accent,e.fillRect(l-c+2,o-2,3,3)),g&&(e.strokeStyle="#ffd859",e.lineWidth=1.5,e.strokeRect(l-c-1,o-c-1,c*2+2,c*2+2)),v&&(e.fillStyle="#c88cff",e.fillRect(l-4,o-c-8,8,6),i.carrierMod)){const T=ga[i.carrierMod];T&&(e.fillStyle="#f2dcff",e.font="9px monospace",e.textAlign="center",e.fillText(`M${T.code}`,l,o-c-10))}if(u){e.fillStyle="#ff6d3b";const T=Math.sin(this.clockSec*18+i.id)*2;e.fillRect(l-2,o-c-4+T,4,4)}if(i.shield>.1&&(e.strokeStyle="#e0f4ff",e.lineWidth=2,e.beginPath(),e.arc(l,o,c+2,0,Math.PI*2),e.stroke()),h.shape==="elite"||h.shape==="boss"||i.hp<i.maxHp||n<i.hurtUntil){const T=Math.max(16,c*2+6),S=l-Math.floor(T/2),P=o-c-6;e.fillStyle="#0c1117",e.fillRect(S,P,T,3);const A=Math.max(0,Math.min(1,i.hp/Math.max(1,i.maxHp)));if(e.fillStyle=h.shape==="boss"?"#ff4d6d":h.shape==="elite"?"#ffbe0b":"#58e07c",e.fillRect(S,P,Math.ceil(T*A),3),i.shield>.1){const R=Math.min(1,i.shield/Math.max(1,i.maxHp*.4));e.fillStyle="#bfeaff",e.fillRect(S,P-2,Math.ceil(T*R),2)}}}}drawProjectiles(e,t){const n=this.graphicsMode==="lite";for(const i of this.projs.values()){const r=i.x+i.vx*t,a=i.y+i.vy*t,l=this.fieldToPxX(r),o=this.fieldToPxY(a),c=Cn[i.seat%4],h=i.elem===1?"#ff6d3b":i.elem===2?"#8ce8ff":i.elem===3?"#e5a43b":c;if(i.kind===2||i.kind===5){const u=this.fieldToPxX(i.tx),m=this.fieldToPxY(i.ty),g=i.r/24*this.fieldW,v=i.r/12*this.fieldH;e.strokeStyle=i.kind===5?"rgba(229,164,59,0.55)":"rgba(245,185,66,0.55)",e.lineWidth=1.2,e.beginPath(),e.ellipse(u,m,g,v,0,0,Math.PI*2),e.stroke()}const f=this.mySeatIdx!==null&&i.seat!==this.mySeatIdx;if(!n||!f){const u=i.kind===3||i.kind===6?12:8,m=Math.hypot(i.vx,i.vy)||1;e.strokeStyle=c,e.lineWidth=i.kind===2||i.kind===5?3:2,e.beginPath(),e.moveTo(l,o),e.lineTo(l-i.vx/m*u,o-i.vy/m*u),e.stroke()}e.fillStyle=h,i.kind===4?(e.save(),e.translate(l,o),e.rotate(this.clockSec*16),e.fillRect(-5,-2,10,4),e.fillRect(-2,-5,4,10),e.restore()):i.kind===2||i.kind===5?e.fillRect(l-4,o-4,8,8):i.kind===3||i.kind===6?(e.fillRect(l-3,o-3,6,6),e.fillStyle="#fff",e.fillRect(l-1,o-1,2,2)):e.fillRect(l-2,o-2,4,4)}}drawForegroundFx(e){for(const t of this.fxList){const n=1-t.age/t.maxAge;if(n<=0)continue;const i=this.fieldToPxX(t.x1),r=this.fieldToPxY(t.y1),a=this.fieldToPxX(t.x2),l=this.fieldToPxY(t.y2);if(t.kind===0)e.strokeStyle=`rgba(110, 220, 255, ${n.toFixed(2)})`,e.lineWidth=4*n+1,e.beginPath(),e.moveTo(i,r),e.lineTo(a,l),e.stroke();else if(t.kind===1)e.strokeStyle=`rgba(255, 82, 119, ${n.toFixed(2)})`,e.lineWidth=2.5,e.beginPath(),e.moveTo(i,r),e.lineTo(a,l),e.stroke();else if(t.kind===2)e.strokeStyle=`rgba(69, 202, 255, ${(n*.45).toFixed(2)})`,e.lineWidth=Math.max(8,t.val/12*this.fieldH*2),e.beginPath(),e.moveTo(i,r),e.lineTo(a,l),e.stroke();else if(t.kind===3){e.strokeStyle=`rgba(170, 235, 255, ${n.toFixed(2)})`,e.lineWidth=2;const o=(i+a)*.5+(Math.random()-.5)*14,c=(r+l)*.5+(Math.random()-.5)*14;e.beginPath(),e.moveTo(i,r),e.lineTo(o,c),e.lineTo(a,l),e.stroke()}else if(t.kind===4||t.kind===5||t.kind===6||t.kind===7||t.kind===8){const o=t.x2/24*this.fieldW*(.5+.5*(1-n)),c=t.x2/12*this.fieldH*(.5+.5*(1-n)),h=t.kind===4?`rgba(255, 110, 45, ${n*.7})`:t.kind===5?`rgba(255, 165, 65, ${n*.55})`:t.kind===7?`rgba(220, 155, 45, ${n*.55})`:`rgba(255, 210, 90, ${n*.65})`;e.strokeStyle=h,e.lineWidth=t.kind===4?3:2,e.beginPath(),e.ellipse(i,r,o,c,0,0,Math.PI*2),e.stroke()}else if(t.kind===11)e.strokeStyle=`rgba(255, 75, 95, ${n.toFixed(2)})`,e.lineWidth=2,e.strokeRect(i-14,r-18,28,36);else if(t.kind===12){const o=ga[Math.round(t.val)];e.fillStyle=`rgba(220, 160, 255, ${n.toFixed(2)})`,e.font='bold 11px "Fusion Pixel", monospace',e.textAlign="center",e.fillText(`+${o?o.name:"模块"}`,i,r-(1-n)*22)}}}drawParticles(e){for(let t=0;t<this.particles.length;t++){const n=this.particles[t];if(!n.active)continue;const i=Math.max(0,1-n.life/n.maxLife);e.globalAlpha=i,e.fillStyle=n.color,e.fillRect(Math.round(this.fieldToPxX(n.x)),Math.round(this.fieldToPxY(n.y)),n.size,n.size)}e.globalAlpha=1}drawAimOverlays(e){var t,n,i;if(this.showAimLines&&((t=this.frame)!=null&&t.turrets))for(const r of this.frame.turrets){if(!r.manual||r.seat===this.mySeatIdx)continue;const a=this.fieldToPxX(.2),l=this.fieldToPxY(Ws[r.seat%4]),o=this.fieldToPxX(r.aim_x),c=this.fieldToPxY(r.aim_y);e.save(),e.strokeStyle=`${Cn[r.seat%4]}55`,e.setLineDash([4,4]),e.lineWidth=1,e.beginPath(),e.moveTo(a,l),e.lineTo(o,c),e.stroke(),e.restore()}if(this.manualDown&&this.mySeatIdx!==null){const r=Cn[this.mySeatIdx%4],a=this.fieldToPxX(.2),l=this.fieldToPxY(Ws[this.mySeatIdx%4]),o=this.fieldToPxX(this.pointerFieldX),c=this.fieldToPxY(this.pointerFieldY);e.save(),this.showAimLines&&(e.strokeStyle=r,e.globalAlpha=.55,e.setLineDash([5,4]),e.lineWidth=1.5,e.beginPath(),e.moveTo(a,l),e.lineTo(o,c),e.stroke(),e.setLineDash([]),e.globalAlpha=1);const h=(i=(n=this.view)==null?void 0:n.seats)==null?void 0:i[this.mySeatIdx],f=((h==null?void 0:h.deck)||[]).some(m=>m.kind==="HeavyCannon"),u=((h==null?void 0:h.deck)||[]).some(m=>m.kind==="OilCannon");f&&(e.strokeStyle="rgba(245, 185, 66, 0.55)",e.lineWidth=1.2,e.beginPath(),e.ellipse(o,c,.075*this.fieldW,.15*this.fieldH,0,0,Math.PI*2),e.stroke()),u&&(e.strokeStyle="rgba(229, 164, 59, 0.45)",e.lineWidth=1.2,e.beginPath(),e.ellipse(o,c,.10416666666666667*this.fieldW,.20833333333333334*this.fieldH,0,0,Math.PI*2),e.stroke()),e.strokeStyle=r,e.lineWidth=2,e.beginPath(),e.arc(o,c,10,0,Math.PI*2),e.moveTo(o-15,c),e.lineTo(o-6,c),e.moveTo(o+6,c),e.lineTo(o+15,c),e.moveTo(o,c-15),e.lineTo(o,c-6),e.moveTo(o,c+6),e.lineTo(o,c+15),e.stroke(),e.restore()}}}function gt(s){return String(s??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}class Od{constructor(e,t){W(this,"container");W(this,"cb");W(this,"renderer",null);W(this,"view",null);W(this,"lastFrame",null);W(this,"topBarEl");W(this,"canvasEl");W(this,"overlayEl");W(this,"deckBarEl");W(this,"bossBarEl");W(this,"drawerOpen",!0);W(this,"drawerTab","shop");W(this,"selectedBuildingId",null);W(this,"inspectSeatIdx",null);W(this,"lastStage","");W(this,"lastViewKey","");W(this,"onKeyDown",e=>{this.view&&((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="z"&&this.view.stage==="Prep"?(e.preventDefault(),this.cb.sendAction("Undo")):e.key==="Escape"&&(this.selectedBuildingId!==null?(this.selectedBuildingId=null,this.renderPanels()):this.drawerOpen&&this.view.stage==="Battle"&&(this.drawerOpen=!1,this.renderPanels())))});W(this,"onClick",e=>{var a,l;const t=e.target.closest("[data-fp]");if(!t)return;const n=t.dataset.fp,i=t.dataset.v1||"",r=t.dataset.v2||"";switch(n){case"pick-starter":this.cb.sendAction({PickStarter:{kind:i}});break;case"pick-elite-mat":this.cb.sendAction({PickEliteMat:{mat:i}});break;case"shop-pref":this.cb.sendAction({SetShopPref:{pref:i}});break;case"buy-offer":this.cb.sendAction({BuyOffer:{idx:Number(i)}});break;case"lock-offer":this.cb.sendAction({ToggleLockOffer:{idx:Number(i)}});break;case"reroll-offer":this.cb.sendAction({RerollOffer:{idx:Number(i)}});break;case"buy-slot":this.cb.sendAction("BuyDeckSlot");break;case"select-building":{const o=Number(i);this.selectedBuildingId=this.selectedBuildingId===o?null:o,this.renderPanels();break}case"move-building":{const o=Number(i),c=Math.max(0,Number(r));this.cb.sendAction({MoveBuilding:{building_id:o,slot_pos:c}});break}case"deploy-building":this.cb.sendAction({DeployBuilding:{building_id:Number(i),slot_pos:null}});break;case"store-building":this.cb.sendAction({StoreBuilding:{building_id:Number(i)}}),this.selectedBuildingId=null;break;case"sell-building":this.cb.sendAction({SellBuilding:{building_id:Number(i)}}),this.selectedBuildingId=null;break;case"craft-module":this.cb.sendAction({CraftModule:{kind:i,target_building_id:this.selectedBuildingId,side:null}});break;case"craft-building":this.cb.sendAction({CraftBuilding:{kind:i}});break;case"craft-enchant":this.selectedBuildingId!==null&&this.cb.sendAction({CraftEnchant:{enchant:i,target_building_id:this.selectedBuildingId}});break;case"dismantle-mat":this.cb.sendAction({DismantleMat:{mat:i}});break;case"equip-module":this.selectedBuildingId!==null&&this.cb.sendAction({EquipModule:{module_id:Number(i),building_id:this.selectedBuildingId,side:null}});break;case"unequip-module":this.cb.sendAction({UnequipModule:{building_id:Number(i)}});break;case"set-mod-side":this.cb.sendAction({SetModuleSide:{building_id:Number(i),side:r}});break;case"dismantle-module":this.cb.sendAction({DismantleModule:{module_id:Number(i)}});break;case"undo":this.cb.sendAction("Undo");break;case"ready":this.cb.sendAction({SetReady:{ready:i==="1"}});break;case"extend-prep":this.cb.sendAction("ExtendPrep");break;case"pause":this.cb.sendAction("TogglePause");break;case"abandon":this.cb.sendAction("VoteAbandon");break;case"continue-report":this.cb.sendAction("ContinueReport");break;case"toggle-drawer":this.drawerOpen=!this.drawerOpen,this.renderPanels();break;case"tab":this.drawerTab=i,this.drawerOpen=!0,this.renderPanels();break;case"toggle-route":this.renderer&&(this.renderer.showRoutes=!this.renderer.showRoutes),this.renderPanels();break;case"toggle-grid":this.renderer&&(this.renderer.showGrid=!this.renderer.showGrid),this.renderPanels();break;case"toggle-aim":this.renderer&&(this.renderer.showAimLines=!this.renderer.showAimLines),this.renderPanels();break;case"cycle-gfx":if(this.renderer){const o=["standard","lite","comfort"],c=o[(o.indexOf(this.renderer.graphicsMode)+1)%o.length];this.renderer.graphicsMode=c}this.renderPanels();break;case"copy-seed":(a=this.view)!=null&&a.seed&&((l=navigator.clipboard)==null||l.writeText(String(this.view.seed)));break;case"return-hall":this.cb.onReturnToHall();break}});this.container=e,this.cb=t,this.buildShell(),this.bindEvents()}buildShell(){this.container.innerHTML=`
      <div class="fp-shell">
        <div class="fp-topbar" id="fp-topbar"></div>
        <div class="fp-stage-wrap">
          <div class="fp-bossbar" id="fp-bossbar" style="display:none"></div>
          <canvas class="fp-canvas" id="fp-canvas"></canvas>
          <div class="fp-overlay-layer" id="fp-overlay"></div>
        </div>
        <div class="fp-deckbar" id="fp-deckbar"></div>
      </div>
    `,this.topBarEl=this.container.querySelector("#fp-topbar"),this.bossBarEl=this.container.querySelector("#fp-bossbar"),this.canvasEl=this.container.querySelector("#fp-canvas"),this.overlayEl=this.container.querySelector("#fp-overlay"),this.deckBarEl=this.container.querySelector("#fp-deckbar"),this.renderer=new Bd(this.canvasEl,{onAimChange:(e,t,n)=>this.cb.sendAim(e,t,n),onSelectSeat:e=>{var t,n;this.inspectSeatIdx=e,(((t=this.view)==null?void 0:t.stage)==="Prep"||((n=this.view)==null?void 0:n.stage)==="Intermission")&&(this.drawerTab="team",this.drawerOpen=!0,this.renderPanels())}})}bindEvents(){this.container.addEventListener("click",this.onClick),window.addEventListener("keydown",this.onKeyDown)}dispose(){var e;this.container.removeEventListener("click",this.onClick),window.removeEventListener("keydown",this.onKeyDown),(e=this.renderer)==null||e.dispose(),this.renderer=null,this.container.innerHTML=""}syncView(e){var i,r;if(!e)return;const t=this.lastStage;this.view=e,this.lastStage=e.stage,(i=this.renderer)==null||i.setView(e),(r=this.renderer)==null||r.resize(),t!==e.stage&&(e.stage==="Prep"?(this.drawerOpen=!0,this.drawerTab="shop"):e.stage==="Battle"&&(this.drawerOpen=!1));const n=`${e.event_seq}|${e.stage}|${Math.ceil(e.phase_secs_left)}|${e.lock_countdown?Math.ceil(e.lock_countdown):""}|${e.paused}|${e.wall_hp}`;(n!==this.lastViewKey||t!==e.stage)&&(this.lastViewKey=n,this.renderPanels())}onBattleFrame(e){var a,l,o,c,h,f;this.lastFrame=e,(a=this.renderer)==null||a.onBattleFrame(e);const t=this.topBarEl.querySelector("[data-fp-wall]");t&&(t.textContent=`${e.wall_hp}/${((l=this.view)==null?void 0:l.wall_max_hp)??100}`);const n=this.topBarEl.querySelector("[data-fp-wall-fill]");n&&(n.style.width=`${Math.max(0,Math.min(100,e.wall_hp))}%`);const i=this.topBarEl.querySelector("[data-fp-wave]");if(i&&(i.textContent=`波次 ${e.waves_spawned}/${e.waves_total} · 场上 ${((o=e.enemies)==null?void 0:o.length)??0}`),e.boss_hp){const[u,m,g]=e.boss_hp;this.bossBarEl.style.display="flex";const v=Math.max(0,Math.min(100,u/Math.max(1,m)*100));this.bossBarEl.innerHTML=`
        <span class="fp-boss-tag">首领 ${gt(((h=(c=this.view)==null?void 0:c.current_intel)==null?void 0:h.title)||"")}</span>
        <div class="fp-boss-track"><div class="fp-boss-fill" style="width:${v.toFixed(1)}%"></div></div>
        <span class="fp-boss-num">${Math.ceil(u)} / ${Math.ceil(m)} · 预计抵墙 ${g.toFixed(0)}s</span>
      `}else this.bossBarEl.style.display="none";const r=(f=this.view)==null?void 0:f.my_seat_idx;if(typeof r=="number"&&Array.isArray(e.turrets)){const u=e.turrets.find(m=>m.seat===r);u&&Array.isArray(u.b_state)&&this.deckBarEl.querySelectorAll("[data-deck-idx]").forEach(g=>{const v=Number(g.dataset.deckIdx),p=u.b_state[v];if(!p)return;const[d,E,T,S]=p,P=g.querySelector(".fp-cd-fill");P&&(P.style.width=`${Math.round(d*100)}%`);const A=g.querySelector(".fp-haste-fill");A&&(A.style.width=`${Math.min(100,Math.round(E/2*100))}%`);const R=g.querySelector(".fp-rt-badge");R&&(S>0?R.textContent=`待发 ${S>99?"99+":S}`:T>0?R.textContent=`计数 ${T}`:R.textContent="")})}}mySeat(){var t,n,i;const e=(t=this.view)==null?void 0:t.my_seat_idx;return typeof e!="number"?null:((i=(n=this.view)==null?void 0:n.seats)==null?void 0:i[e])||null}renderPanels(){this.view&&(this.renderTopBar(),this.renderOverlay(),this.renderDeckBar())}renderTopBar(){var o,c,h,f,u,m;const e=this.view,t=e.current_intel,n=Math.max(0,Math.min(100,e.wall_hp/Math.max(1,e.wall_max_hp)*100)),i=((o=this.renderer)==null?void 0:o.graphicsMode)==="lite"?"精简弹幕":((c=this.renderer)==null?void 0:c.graphicsMode)==="comfort"?"舒适无震":"标准特效",r=["I","II","III"][Math.min(2,(e.act||1)-1)],a=(t==null?void 0:t.kind)==="Boss"?"首领":(t==null?void 0:t.kind)==="Elite"?"精英":"普通",l=e.lock_countdown?`<span class="fp-pill fp-pill-warn">锁定开战 ${Math.ceil(e.lock_countdown)}s</span>`:e.stage==="Prep"||e.stage==="StarterPick"||e.stage==="Intermission"?`<span class="fp-pill fp-pill-gold">${e.stage==="StarterPick"?"起手":e.stage==="Intermission"?"幕间":"整备"} ${Math.ceil(e.phase_secs_left)}s</span>`:`<span class="fp-pill fp-pill-live" data-fp-wave>波次 ${((h=this.lastFrame)==null?void 0:h.waves_spawned)??0}/${(t==null?void 0:t.wave_count)??1}</span>`;this.topBarEl.innerHTML=`
      <div class="fp-top-left">
        <span class="fp-brand">⚔ 火力过载</span>
        <span class="fp-pill">第 ${e.battle_num}/18 战 · 幕${r}</span>
        <span class="fp-pill fp-pill-sub">${gt((t==null?void 0:t.card_code)||"")} ${gt((t==null?void 0:t.title)||"")} (${a})</span>
        ${l}
      </div>
      <div class="fp-wall-box">
        <span class="fp-wall-lbl">城墙</span>
        <div class="fp-wall-track"><div class="fp-wall-fill" data-fp-wall-fill style="width:${n}%"></div></div>
        <span class="fp-wall-num" data-fp-wall>${e.wall_hp}/${e.wall_max_hp}</span>
      </div>
      <div class="fp-top-right">
        <button class="fp-btn sm ${(f=this.renderer)!=null&&f.showRoutes?"on":""}" data-fp="toggle-route">路线</button>
        <button class="fp-btn sm ${(u=this.renderer)!=null&&u.showAimLines?"on":""}" data-fp="toggle-aim">准星线</button>
        <button class="fp-btn sm ${(m=this.renderer)!=null&&m.showGrid?"on":""}" data-fp="toggle-grid">格网</button>
        <button class="fp-btn sm" data-fp="cycle-gfx">${i}</button>
        ${e.stage==="Prep"||e.stage==="Intermission"?`<button class="fp-btn sm ${this.drawerOpen?"on":""}" data-fp="toggle-drawer">${this.drawerOpen?"收起整备面板":"打开商店/加工"}</button>`:""}
        ${e.stage==="Prep"||e.stage==="Battle"?`<button class="fp-btn sm ${e.paused?"warn":""}" data-fp="pause">${e.paused?`恢复 (${Math.ceil(e.pause_secs_left)}s)`:"暂停"}</button>`:""}
        ${e.stage==="Battle"?`<button class="fp-btn sm danger" data-fp="abandon">${e.abandon_vote_secs?`弃局 ${e.abandon_yes_count}/${e.abandon_needed}`:"弃局"}</button>`:""}
        <button class="fp-btn sm danger" data-fp="return-hall">回大厅</button>
      </div>
    `}renderOverlay(){var i,r;const e=this.view,t=this.mySeat();if(e.stage==="StarterPick"){const a=["MachineGun","Repeater","HeavyCannon"],l=t==null?void 0:t.starter_picked;this.overlayEl.innerHTML=`
        <div class="fp-modal-backdrop">
          <div class="fp-modal fp-starter-modal">
            <div class="fp-modal-title">起手装备领取 · 免费选择一把初始武器</div>
            <div class="fp-modal-sub">${gt(e.act_boss_brief)}</div>
            <div class="fp-starter-grid">
              ${a.map(o=>{const c=$t[o];return`
                  <div class="fp-starter-card">
                    <div class="fp-sc-head" style="color:${c.color}">${String(c.code).padStart(2,"0")} ${c.name}</div>
                    <div class="fp-sc-meta">${c.slots} 格 · 冷却 ${c.baseCd}s</div>
                    <div class="fp-sc-desc">${c.shortDesc}</div>
                    <button class="fp-btn primary" data-fp="pick-starter" data-v1="${o}" ${l?"disabled":""}>${l?"等待队友...":"领取开局"}</button>
                  </div>
                `}).join("")}
            </div>
            <div class="fp-starter-team">
              ${(e.seats||[]).map(o=>`<span class="fp-pill ${o.starter_picked?"fp-pill-live":""}">${ni[o.seat_idx]}·${gt(o.name)} ${o.starter_picked?"✓已领":"选择中"}</span>`).join("")}
            </div>
          </div>
        </div>
      `;return}if(e.stage==="BattleReport"||e.stage==="Victory"||e.stage==="Defeat"||e.stage==="Abandoned"){const a=e.last_report,l=e.stage!=="BattleReport",o=e.stage==="Victory"?"🏆 全员凯旋 · 守卫成功！":e.stage==="Defeat"?"💥 城墙陷落 · 防线失守":e.stage==="Abandoned"?"🏳 全队提前结束本局":`✅ 第 ${(a==null?void 0:a.battle_num)??e.battle_num} 战守卫成功`,c=a!=null&&a.dropped_module?gn[a.dropped_module]:null;this.overlayEl.innerHTML=`
        <div class="fp-modal-backdrop">
          <div class="fp-modal fp-report-modal">
            <div class="fp-modal-title">${o}</div>
            <div class="fp-report-kpis">
              <div class="fp-kpi"><span>到达战次</span><b>${e.battle_num}/18</b></div>
              <div class="fp-kpi"><span>剩余城墙</span><b>${e.wall_hp}/100</b></div>
              <div class="fp-kpi"><span>本战漏怪</span><b>${(a==null?void 0:a.leaks_total)??0}</b></div>
              <div class="fp-kpi"><span>用时</span><b>${((a==null?void 0:a.duration_secs)??0).toFixed(1)}s</b></div>
            </div>
            ${c?`<div class="fp-drop-banner">🎁 携带者掉落成品模块：<b>${c.name}</b>（已自动存入个人背包）— ${c.shortDesc}</div>`:""}
            ${(i=a==null?void 0:a.notes)!=null&&i.length?`<div class="fp-notes">${a.notes.map(h=>`<div>• ${gt(h)}</div>`).join("")}</div>`:""}
            <div class="fp-team-stats">
              ${(e.seats||[]).map(h=>`
                <div class="fp-tstat-row" style="border-left:3px solid ${Cn[h.seat_idx]}">
                  <b>${ni[h.seat_idx]}·${gt(h.name)}</b>
                  <span>实伤 ${h.damage_dealt}</span>
                  <span>破盾 ${h.shield_damage}</span>
                  <span>控制 ${h.control_secs.toFixed(1)}s</span>
                  <span>铺设 ${h.reactions_provided} / 触发 ${h.reactions_triggered}</span>
                </div>
              `).join("")}
            </div>
            ${l&&((r=e.key_moments)!=null&&r.length)?`
              <div class="fp-moments">
                <div class="fp-sub-h">本局关键时刻</div>
                ${e.key_moments.map(h=>`<div class="fp-moment-row"><b>${gt(h.title)}</b>：${gt(h.detail)}</div>`).join("")}
              </div>
            `:""}
            <div class="fp-modal-actions">
              ${l?`<button class="fp-btn" data-fp="copy-seed">复制种子 ${e.seed}</button><button class="fp-btn primary" data-fp="return-hall">返回酒馆大厅</button>`:'<button class="fp-btn primary" data-fp="continue-report">进入下一阶段</button>'}
            </div>
          </div>
        </div>
      `;return}if(e.stage==="Battle"){e.paused?this.overlayEl.innerHTML=`
          <div class="fp-modal-backdrop">
            <div class="fp-modal" style="max-width:360px;text-align:center">
              <div class="fp-modal-title">⏸ 全队已暂停</div>
              <div class="fp-modal-sub">剩余暂停时间 ${Math.ceil(e.pause_secs_left)} 秒</div>
              <button class="fp-btn primary" data-fp="pause">立即恢复战斗</button>
            </div>
          </div>
        `:this.overlayEl.innerHTML='<div class="fp-battle-tip">按住战场左键接管本人炮台瞄准 · 松开立即恢复自动瞄准</div>';return}if(!this.drawerOpen){this.overlayEl.innerHTML="";return}const n=this.drawerTab==="shop"?this.renderShopTab(t):this.drawerTab==="craft"?this.renderCraftTab(t):this.drawerTab==="intel"?this.renderIntelTab():this.renderTeamTab();this.overlayEl.innerHTML=`
      <div class="fp-drawer">
        <div class="fp-drawer-tabs">
          <button class="fp-dtab ${this.drawerTab==="shop"?"active":""}" data-fp="tab" data-v1="shop">🛒 现货商店</button>
          <button class="fp-dtab ${this.drawerTab==="craft"?"active":""}" data-fp="tab" data-v1="craft">🔧 加工台 (20模块/附魔/特殊塔)</button>
          <button class="fp-dtab ${this.drawerTab==="intel"?"active":""}" data-fp="tab" data-v1="intel">📋 本战敌情</button>
          <button class="fp-dtab ${this.drawerTab==="team"?"active":""}" data-fp="tab" data-v1="team">👥 队友阵容</button>
          <div class="fp-drawer-spacer"></div>
          ${t!=null&&t.can_undo?'<button class="fp-btn sm" data-fp="undo">↩ 撤销 (Ctrl+Z)</button>':""}
          ${e.stage==="Prep"&&!(t!=null&&t.extend_used_this_act)?'<button class="fp-btn sm" data-fp="extend-prep">+15s延期</button>':""}
          <button class="fp-btn sm" data-fp="toggle-drawer">隐藏面板看路线</button>
        </div>
        ${t!=null&&t.pending_elite_mat_pick?`
          <div class="fp-elite-pick">
            <span>🌟 精英战奖励：任选 1 份专材 →</span>
            ${["Oil","Flame","Water","Volt"].map(a=>`<button class="fp-btn sm primary" data-fp="pick-elite-mat" data-v1="${a}">${Ki[a].name}</button>`).join("")}
          </div>
        `:""}
        <div class="fp-drawer-body">${n}</div>
      </div>
    `}renderShopTab(e){if(!e)return'<div class="fp-empty">观战模式中</div>';if(this.view.stage==="Intermission")return`<div class="fp-empty">幕间休整：城墙已修复 +15（当前 ${this.view.wall_hp}/100）。可以整理布局、加工合成或查看敌情，点击右下角「准备就绪」进入下一幕整备。</div>`;const t=e.shop_pref||"Weapon",n=e.shop||[],i=e.next_slot_cost;return`
      <div class="fp-shop-toolbar">
        <div class="fp-pref-group">
          <span>下轮进货偏好：</span>
          <button class="fp-btn sm ${t==="Weapon"?"on":""}" data-fp="shop-pref" data-v1="Weapon">武器优先</button>
          <button class="fp-btn sm ${t==="Device"?"on":""}" data-fp="shop-pref" data-v1="Device">装置优先</button>
        </div>
        <div class="fp-slot-buy">
          <span>卡组容量 ${e.deck_used}/${e.deck_capacity} 格（上限 12）</span>
          ${i?`<button class="fp-btn sm gold" data-fp="buy-slot" ${e.gold<i?"disabled":""}>扩建 +1 格（${i} 金）</button>`:'<span class="fp-muted">本幕扩格已满</span>'}
        </div>
      </div>
      <div class="fp-shop-grid">
        ${n.map((r,a)=>{const l=$t[r.kind];if(!l)return"";const o=(e.gold??0)>=l.gold;return`
            <div class="fp-offer-card ${r.bought?"bought":""} ${r.locked?"locked":""}">
              <div class="fp-oc-top">
                <span class="fp-oc-code" style="color:${l.color}">${String(l.code).padStart(2,"0")} ${l.name}</span>
                <span class="fp-oc-cost">${l.slots}格 · ${l.gold}金</span>
              </div>
              <div class="fp-oc-desc">${l.shortDesc}</div>
              <div class="fp-oc-actions">
                <button class="fp-btn sm primary" data-fp="buy-offer" data-v1="${a}" ${r.bought||!o?"disabled":""}>${r.bought?"已购":"购买"}</button>
                <button class="fp-btn sm ${r.locked?"on":""}" data-fp="lock-offer" data-v1="${a}" ${r.bought?"disabled":""}>${r.locked?"已锁":"锁"}</button>
                <button class="fp-btn sm" data-fp="reroll-offer" data-v1="${a}" ${r.bought||r.locked||e.rerolled_this_round||e.gold<1?"disabled":""}>换(1金)</button>
              </div>
            </div>
          `}).join("")}
      </div>
    `}renderCraftTab(e){if(!e)return'<div class="fp-empty">观战模式中</div>';const t=e.materials||{parts:0,oil:0,flame:0,water:0,volt:0},n=this.findSelectedBuilding(e),i=n?$t[n.kind]:null,r=i?Zi.filter(a=>a.fitsCodes.includes(i.code)):Zi;return`
      <div class="fp-craft-top">
        <div class="fp-mat-strip">
          <span class="fp-mat-chip">⚙ 零件 <b>${t.parts}</b></span>
          ${["Oil","Flame","Water","Volt"].map(a=>{const l=t[a.toLowerCase()]||0,o=Ki[a];return`
              <span class="fp-mat-chip" style="border-color:${o.color}">
                <span style="color:${o.color}">${o.name}</span> <b>${l}</b>
                ${l>0?`<button class="fp-mini-x" title="拆成 1 零件" data-fp="dismantle-mat" data-v1="${a}">拆</button>`:""}
              </span>
            `}).join("")}
          <span class="fp-muted">（缺 1 专材自动用 3 零件替代）</span>
        </div>
        <div class="fp-special-craft">
          <button class="fp-btn sm" data-fp="craft-building" data-v1="ArcCoil">合成 14 电弧线圈 (电核×2+零件×2)</button>
          <button class="fp-btn sm" data-fp="craft-building" data-v1="TarSprayer">合成 15 沥青喷射器 (油脂×2+零件×2)</button>
          ${i!=null&&i.canEnchant?`
            <button class="fp-btn sm warn" data-fp="craft-enchant" data-v1="Fire">🔥 给「${i.name}」火附魔 (炽芯1+零件1)</button>
            <button class="fp-btn sm on" data-fp="craft-enchant" data-v1="Lightning">⚡ 给「${i.name}」雷附魔 (电核1+零件1)</button>
          `:'<span class="fp-muted">点下方 01~04 武器可附魔火/雷，点任意建筑可筛选适配模块</span>'}
        </div>
      </div>
      <div class="fp-mod-grid">
        ${r.map(a=>{const l=a.special?` + ${Ki[a.special].name}×${a.specialQty}`:"";return`
            <div class="fp-mod-card">
              <div class="fp-mc-head"><b>M${String(a.code).padStart(2,"0")} ${a.name}</b><span>${a.parts}零件${l}</span></div>
              <div class="fp-mc-desc">${a.shortDesc}</div>
              <button class="fp-btn sm primary" data-fp="craft-module" data-v1="${a.kind}">${i?`制作并装到${i.name}`:"制作入背包"}</button>
            </div>
          `}).join("")}
      </div>
    `}renderIntelTab(){var n,i;const e=this.view.current_intel;if(!e)return"";const t=e.carrier_group?Id[e.carrier_group]:null;return`
      <div class="fp-intel-grid">
        <div class="fp-intel-card">
          <div class="fp-ic-title">本战编制：${gt(e.card_code)} ${gt(e.title)} · ${Fd[e.route]||e.route}${e.mirrored?" (镜像)":""}</div>
          <div class="fp-ic-tip">${gt(e.tip)}</div>
          <div class="fp-enemy-chips">
            ${(e.enemy_summary||[]).map(([r,a])=>{const l=_a[r]||{name:r,color:"#ccc"};return`<span class="fp-echip" style="border-color:${l.color}">${l.name} ×${a}</span>`}).join("")}
          </div>
          ${(n=e.affixes)!=null&&n.length?`
            <div class="fp-affix-list">
              ${e.affixes.map(r=>{const a=Ld[r]||{label:r,desc:""};return`<span class="fp-affix-tag">★ ${a.label}：${a.desc}</span>`}).join("")}
            </div>
          `:'<div class="fp-muted">本战无金边词条</div>'}
        </div>
        <div class="fp-intel-card">
          <div class="fp-ic-title">本战奖励与携带者掉落</div>
          <div>通关每人得：<b>${e.reward_gold} 金币</b> · <b>${e.reward_parts} 零件</b>${e.reward_special_mat?` · <b>${(i=Ki[e.reward_special_mat])==null?void 0:i.name}×1</b>`:""}${e.elite_mat_choice?" · <b>自选专材×1</b>":""}</div>
          ${t?`<div class="fp-carrier-box">🎁 携带者：<b>${t[0]} / ${t[1]}</b> → 过关每人随机得 <b>${t[2]}</b> 或 <b>${t[3]}</b></div>`:'<div class="fp-muted">本战无模块携带者</div>'}
          ${this.view.next_intel_brief?`<div class="fp-next-brief">${gt(this.view.next_intel_brief)}</div>`:""}
          <div class="fp-boss-brief">☠ ${gt(this.view.act_boss_brief)}</div>
        </div>
      </div>
    `}renderTeamTab(){return`
      <div class="fp-team-grid">
        ${(this.view.seats||[]).map(t=>{var n;return`
          <div class="fp-team-card ${this.inspectSeatIdx===t.seat_idx?"focused":""}" style="border-top:3px solid ${Cn[t.seat_idx]}">
            <div class="fp-tc-head">
              <b>${ni[t.seat_idx]}·${gt(t.name)} ${t.is_bot?"(AI)":""}</b>
              <span>${t.deck_used}/${t.deck_capacity}格 · ${t.ready?"✓就绪":"整备中"}</span>
            </div>
            <div class="fp-tc-elems">元素：${(n=t.provided_elements)!=null&&n.length?t.provided_elements.join(" / "):"无"}</div>
            <div class="fp-tc-deck">
              ${(t.deck||[]).map(i=>{const r=$t[i.kind],a=i.module?gn[i.module.kind]:null;return`<span class="fp-mini-b" style="border-color:${(r==null?void 0:r.color)||"#666"}">${(r==null?void 0:r.name)||i.kind}${a?`[${a.name}]`:""}${i.enchant==="Fire"?"🔥":i.enchant==="Lightning"?"⚡":""}</span>`}).join("")}
            </div>
          </div>
        `}).join("")}
      </div>
    `}findSelectedBuilding(e){return!e||this.selectedBuildingId===null?null:(e.deck||[]).find(t=>t.id===this.selectedBuildingId)||(e.warehouse||[]).find(t=>t.id===this.selectedBuildingId)||null}renderDeckBar(){var v,p;const e=this.view,t=this.mySeat();if(!t){this.deckBarEl.innerHTML='<div class="fp-spectate-bar">观战视角 · 点击左墙炮位可查看对应玩家阵容</div>';return}const n=t.materials||{parts:0,oil:0,flame:0,water:0,volt:0},i=(e.stage==="Prep"||e.stage==="Intermission")&&!e.lock_countdown,r=this.findSelectedBuilding(t),a=r?$t[r.kind]:null,l=r&&(t.deck||[]).some(d=>d.id===r.id);let o="";if(r&&a&&i){const d=(t.module_bag||[]).filter(T=>{const S=gn[T.kind];return S&&S.fitsCodes.includes(a.code)}),E=a.craftText?"拆除(返1专材)":r.is_starter?"移除(0金)":`出售(+${Math.floor(a.gold*7/10)}金)`;o=`
        <div class="fp-inspector">
          <span class="fp-insp-name" style="color:${a.color}">${String(a.code).padStart(2,"0")} ${a.name}</span>
          <span class="fp-insp-desc">${a.shortDesc}</span>
          ${l?`
            <button class="fp-btn sm" data-fp="move-building" data-v1="${r.id}" data-v2="${Math.max(0,(r.slot_pos??0)-1)}">◀ 左移</button>
            <button class="fp-btn sm" data-fp="move-building" data-v1="${r.id}" data-v2="${(r.slot_pos??0)+1}">右移 ▶</button>
            <button class="fp-btn sm" data-fp="store-building" data-v1="${r.id}">存仓库</button>
          `:`
            <button class="fp-btn sm primary" data-fp="deploy-building" data-v1="${r.id}">上阵</button>
          `}
          ${r.module?`<button class="fp-btn sm" data-fp="unequip-module" data-v1="${r.id}">卸下[${(v=gn[r.module.kind])==null?void 0:v.name}]</button>`:""}
          ${r.module&&((p=gn[r.module.kind])!=null&&p.needsSide)?`
            <button class="fp-btn sm on" data-fp="set-mod-side" data-v1="${r.id}" data-v2="${r.module.side==="Left"?"Right":"Left"}">方向:${r.module.side==="Left"?"←左":"右→"}</button>
          `:""}
          ${d.map(T=>{var S;return`<button class="fp-btn sm on" data-fp="equip-module" data-v1="${T.id}">装[${(S=gn[T.kind])==null?void 0:S.name}]</button>`}).join("")}
          <button class="fp-btn sm danger" data-fp="sell-building" data-v1="${r.id}">${E}</button>
        </div>
      `}const c=[...t.deck||[]].sort((d,E)=>(d.slot_pos??99)-(E.slot_pos??99)),h=[];let f=0;for(let d=0;d<c.length;d++){const E=c[d],T=E.slot_pos??f;for(;f<T&&f<t.deck_capacity;)h.push(`<div class="fp-slot-empty">空 ${f+1}</div>`),f++;const S=$t[E.kind]||ma[0],P=E.module?gn[E.module.kind]:null,A=this.selectedBuildingId===E.id;h.push(`
        <div class="fp-deck-card ${A?"selected":""}" style="flex:${S.slots};border-color:${A?"#ffe066":S.color}" data-fp="select-building" data-v1="${E.id}" data-deck-idx="${d}">
          <div class="fp-dc-top">
            <span class="fp-dc-name" style="color:${S.color}">${S.name}</span>
            ${S.slots>1?`<span class="fp-dc-sz">${S.slots}格</span>`:S.dirHint?`<span class="fp-dc-sz">${S.dirHint}</span>`:""}
          </div>
          <div class="fp-dc-badges">
            ${P?`<span class="fp-tag-mod">${P.name}${E.module.side?E.module.side==="Left"?"←":"→":""}</span>`:""}
            ${E.enchant==="Fire"?'<span class="fp-tag-fire">🔥火</span>':""}
            ${E.enchant==="Lightning"?'<span class="fp-tag-volt">⚡雷</span>':""}
            <span class="fp-rt-badge"></span>
          </div>
          <div class="fp-cd-track"><div class="fp-cd-fill"></div><div class="fp-haste-fill"></div></div>
        </div>
      `),f=T+S.slots}for(;f<t.deck_capacity;)h.push(`<div class="fp-slot-empty">空 ${f+1}</div>`),f++;for(let d=t.deck_capacity;d<12;d++)h.push('<div class="fp-slot-locked">🔒</div>');const u=(t.warehouse||[]).map(d=>{const E=$t[d.kind];return`<button class="fp-wh-item ${this.selectedBuildingId===d.id?"selected":""}" data-fp="select-building" data-v1="${d.id}">${(E==null?void 0:E.name)||d.kind}(${E==null?void 0:E.slots}格)</button>`}).join(""),m=(t.module_bag||[]).map(d=>{const E=gn[d.kind];return`
        <span class="fp-bag-chip" title="${gt((E==null?void 0:E.shortDesc)||"")}">
          ${(E==null?void 0:E.name)||d.kind}
          ${i&&d.dropped?`<button class="fp-mini-x" data-fp="dismantle-module" data-v1="${d.id}">拆+1件</button>`:""}
        </span>
      `}).join(""),g=(t.deck_warnings||[]).length?`<span class="fp-warn-txt">⚠ ${gt(t.deck_warnings[0])}</span>`:"";this.deckBarEl.innerHTML=`
      ${o}
      <div class="fp-deck-head">
        <div class="fp-dh-left">
          <b style="color:${Cn[t.seat_idx]}">${ni[t.seat_idx]}·我的卡组</b>
          <span>${t.deck_used}/${t.deck_capacity} 格</span>
          <span class="fp-res-gold">💰 ${t.gold??0}金</span>
          <span class="fp-res-parts">⚙ ${n.parts}零件</span>
          <span class="fp-res-mats">油${n.oil} 火${n.flame} 水${n.water} 电${n.volt}</span>
          ${g}
        </div>
        <div class="fp-dh-right">
          ${e.stage==="Prep"||e.stage==="Intermission"?`
            <button class="fp-btn ${t.ready?"warn":"primary"}" data-fp="ready" data-v1="${t.ready?"0":"1"}" ${!t.legal_deck&&!t.ready?"disabled":""}>
              ${t.ready?"取消准备":e.stage==="Intermission"?"准备进入下一幕":"准备开战"}
            </button>
          `:""}
        </div>
      </div>
      <div class="fp-deck-slots">${h.join("")}</div>
      <div class="fp-deck-foot">
        <div class="fp-wh-row"><span>仓库(${(t.warehouse||[]).length}/4):</span> ${u||'<span class="fp-muted">空</span>'}</div>
        <div class="fp-bag-row"><span>模块包(${(t.module_bag||[]).length}):</span> ${m||'<span class="fp-muted">空</span>'}</div>
      </div>
    `}}let Ie=null,$s=null,Lt=null,qs=null;function kd(s,e){return Ie&&$s===s&&s.querySelector("canvas.hd2d-canvas")||(va(),$s=s,Ie=new Dd(s,e)),Ie}function va(){Ie&&(Ie.dispose(),Ie=null),$s=null}function zd(s,e){return Lt&&qs===s&&s.querySelector("canvas.fp-canvas")||(xa(),qs=s,Lt=new Od(s,e)),Lt}function xa(){Lt&&(Lt.dispose(),Lt=null),qs=null}function Gd(s){Lt==null||Lt.syncView(s)}function Hd(s){Lt==null||Lt.onBattleFrame(s)}function Vd(s,e){Ie==null||Ie.syncSnapshot(s,e)}function Wd(s){Ie==null||Ie.syncActors(s)}function Xd(s,e,t){Ie==null||Ie.onChatBubble(s,e,t)}function $d(s){Ie==null||Ie.onStickerBurst(s)}function qd(s){Ie==null||Ie.onVfxBurst(s)}function Yd(s){Ie==null||Ie.onActionBurst(s)}function jd(s,e){Ie==null||Ie.setJoystick(s,e)}function Kd(){Ie==null||Ie.triggerDash()}function Zd(){Ie==null||Ie.triggerHop()}function Jd(){Ie==null||Ie.triggerInteract()}function Qd(s){Ie==null||Ie.triggerTableAction(s)}return nt.mount=kd,nt.mountFirepower=zd,nt.onActionBurst=Yd,nt.onChatBubble=Xd,nt.onFirepowerFrame=Hd,nt.onStickerBurst=$d,nt.onVfxBurst=qd,nt.setJoystick=jd,nt.syncActors=Wd,nt.syncFirepowerView=Gd,nt.syncSnapshot=Vd,nt.triggerDash=Kd,nt.triggerHop=Zd,nt.triggerInteract=Jd,nt.triggerTableAction=Qd,nt.unmount=va,nt.unmountFirepower=xa,Object.defineProperty(nt,Symbol.toStringTag,{value:"Module"}),nt})({});
