/*----------------------------- local_storage -----------------------------*/

class LocalStorage {
	static defaults = {
		objectCountLimit: 16, 
		separatorArrayKey: '|' 
	};
	
	constructor(options = {}){
		this.configs = Object.assign(
			{}, 
			this.constructor.defaults, 
			options 
		);
	} 
	
	getTimestampNow(){
		return parseInt(new Date() / 1000);
	} 
	
	confirmObject(data){
		return (
			typeof data === 'object' &&
			!Array.isArray(data) && 
			data !== null 
		);
	} 
	
	mergeObject(
		object0, 
		object1 
	){
		if(typeof object0 !== 'object')
		return object1;
		for(var key in object1){
			if(
				typeof object0[key] === 'undefined' || 
				typeof object1[key] !== 'object' 
			){
				object0[key] = object1[key];
			}else{
				object0[key] = this.mergeObject(
					object0[key], 
					object1[key] 
				);
			}
		}
		return object0;
	} 
	
	parseJson(value){
		try{
			var 
			object = JSON.parse(value);
			return this.confirmObject(object)?object:false;
		}catch(error){
			return false;
		}
	} 
	
	setItem(
		key, 
		value0 
	){
		const 
		splitkey = key.split(this.configs.separatorArrayKey), 
		lenSplitkey = splitkey.length;
		if(lenSplitkey === 1){
			localStorage.setItem(
				key, 
				typeof value0 === 'object'?JSON.stringify(value0):value0 
			);
			return;
		}
		const 
		object0 = this.parseJson(
			localStorage.getItem(splitkey[0]) 
		) || {};
		let 
		object1 = {
			[splitkey[lenSplitkey - 1]]:value0 
		};
		for(var i = lenSplitkey - 2, l = 1;i >= l;i--){
			let 
			object2 = {
				[splitkey[i]]:object1 
			};
			object1 = object2;
		}
		object1 = {
			[splitkey[1]]:{
				value:object1[splitkey[1]], 
				timestamp:this.getTimestampNow() 
			} 
		};
		let
		object2 = this.mergeObject(
			object0, 
			object1 
		);
		localStorage.setItem(
			splitkey[0], 
			JSON.stringify(
				Object.entries(object2)
				.sort((a, b) => b[1].timestamp - a[1].timestamp)
				.slice(0, this.configs.objectCountLimit)
				.reduce((obj, [key, value]) => {
					obj[key] = value;
					return obj;
				}, {}) 
			) 
		);
	} 
	
	getItem(key0){
		if(typeof key0 === 'string'){
			const 
			splitkey = key0.split(this.configs.separatorArrayKey), 
			lenSplitkey = splitkey.length;
			if(lenSplitkey === 1){
				const 
				value0 = localStorage.getItem(key0), 
				value1 = this.parseJson(value0);
				return value1 === false?value0:Object.fromEntries(
					Object.entries(value1).map(([key2, object2]) => [key2, object2.value])
				);
			}
			let 
			object0 = this.parseJson(
				localStorage.getItem(splitkey[0]) 
			);
			if(object0 === false)
			return null;
			let 
			i = 1, 
			object1 = {
				[splitkey[i]]:object0[splitkey[i]] 
			};
			for(var l = lenSplitkey; i < l; i++){
				if(typeof object1[splitkey[i]] === 'undefined')
				return null;
				object1 = i === 1?object1[splitkey[i]].value:object1[splitkey[i]];
			}
			return object1;
		}
		let 
		result = {};
		for(var key1 in localStorage){
			if(localStorage.hasOwnProperty(key1)){
				let 
				value0 = localStorage.getItem(key1), 
				object0 = this.parseJson(value0);
				result[key1] = object0 === false?value0:object0;
			}
		}
		return result;
	} 
	
	removeObject(
		object0, 
		keys0, 
		layer = 0 
	){
		const 
		isPlainObject = (obj) => {
			if (
				typeof obj !== 'object' || 
				obj === null 
			)
			return false;
			const 
			proto = Object.getPrototypeOf(obj);
			return proto === Object.prototype || proto === null;
		};
		let 
		object2 = (
			layer === 1 && 
			isPlainObject(object0) && 
			'value' in object0 
		)?object0.value:object0;
		if(this.confirmObject(object2) === false)
		return object0;
		const 
		lenKeys0 = keys0.length;
		let 
		object1 = {};
		for(var key in object2){
			if(key === keys0[0]){
				if(lenKeys0 === 1)
				continue;
				let 
				keys1 = keys0.slice(1);
				if(layer === 1){
					object1 = {
						value:{
							[key]:keys1.length === 0?object0.value[key]:this.removeObject(
								object0.value[key],  
								keys1, 
								layer + 1 
							)
						}, 
						timestamp:object0.timestamp 
					}
					if(Object.keys(object1.value[key]).length === 0)
					delete object1.value[key];
				}else{
					object1[key] = keys1.length === 0?object0[key]:this.removeObject(
						object0[key],  
						keys1, 
						layer + 1 
					);
					if(Object.keys(object1[key]).length === 0)
					delete object1[key];
				}
			}else{
				if(layer === 1){
					object1.value = object1.value || {};
					object1.value[key] = object0.value[key];
					object1.timestamp = object0.timestamp;
				}else{
					object1[key] = object0[key];
				}
			}
		}
		return object1;
	} 
	
	removeItem(key0){
		const 
		splitkey0 = key0.split(this.configs.separatorArrayKey), 
		lenSplitkey0 = splitkey0.length;
		if(lenSplitkey0 === 1){
			localStorage.removeItem(key0);
			return;
		}
		const 
		key1 = splitkey0[0];
		let 
		object0 = this.parseJson(
			localStorage.getItem(splitkey0[0]) 
		);
		if(object0 === false)
		return;
		splitkey0.shift();
		object0 = this.removeObject(
			object0, 
			splitkey0 
		);
		if(Object.keys(object0).length === 0){
			localStorage.removeItem(key1);
			return;
		}
		localStorage.setItem(
			key1, 
			JSON.stringify(object0) 
		);
	} 
	
	clear(){
		localStorage.clear();
	} 
}
/*----------------------------- /local_storage -----------------------------*/