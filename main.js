import App from './App'

// #ifndef VUE3
import Vue from 'vue'

import uView from "uview-ui";
Vue.use(uView);

// 全局配置：情侣双人模式 + 管理员账号
Vue.prototype.$APP_CONFIG = {
	coupleMode: true,
	admins: ['A', 'B']
};

Vue.prototype.$isAdmin = function() {
	try {
		const user = uni.getStorageSync('currentUser');
		return !!(this.$APP_CONFIG.coupleMode && user && this.$APP_CONFIG.admins.includes(user));
	} catch (e) {
		return false;
	}
};

Vue.prototype.$requireAdmin = function() {
	if (!this.$isAdmin()) {
		uni.showToast({ title: '请使用情侣账号A/B登录', icon: 'none' });
		return false;
	}
	return true;
};

import './uni.promisify.adaptor'
Vue.config.productionTip = false
App.mpType = 'app'
const app = new Vue({
	...App
})

app.$mount()
// #endif

// #ifdef VUE3
import {
	createSSRApp
} from 'vue'
export function createApp() {
	const app = createSSRApp(App)
	return {
		app
	}
}
// #endif
