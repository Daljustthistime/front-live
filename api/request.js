import { bind } from "@/utils/wechat/bind";
import {isWeChatBrowser} from "../utils/isWeChatBrowser";

// 全局请求封装
// const base_url = 'https://jbt.txzctech.com/prod/'
const base_url =  'https://jbt.txzctech.com/test'
// const base_url =  '/'
// const base_url = 'http://192.168.110.47:48081'

export default (params, showLoading) => {
	let url = params.url;
	let method = params.method || "get";
	let data = params.data || {};
	let header = {}
	if (method == "post") {
		header = {
			'Content-Type': 'application/json'
		};
	}
	if (method == "get") {
		url = buildUrl(url, data)
	}
	header['tenant-id'] = uni.getStorageSync('tenantId') ? uni.getStorageSync('tenantId') : '1';
	header['Authorization'] = 'Bearer ' + uni.getStorageSync("accessToken");

	if(showLoading) {
		uni.showLoading({title: ''});
	}
	return new Promise((resolve, reject) => {
		uni.request({
			url: base_url + url,
			method,
			header,
			data,
			success(res) {
				if (res.statusCode == 200) {
					switch (res.data.code) {
						case 0:
							resolve(res.data);
							break;
						case 200:
							resolve(res.data);
							break;
						case 401:
							gotoLogin(url)
							break;
						case 999:
							uni.showToast({
								title: res.data.msg,
								icon: 'none',
								duration: 1000,
							});
							break;
						case 403:
							uni.showToast({
								title: res.data.msg,
								icon: 'none',
								duration: 1000,
							});
							break;
							case 500:
							uni.showToast({
								title: "服务器异常",
								icon: 'none',
								duration: 1000,
							});
							break;
						default:
							uni.showToast({
								title: res.data.msg,
								icon: 'none',
								duration: 1000,
							})
							break;
					}
				} else {
					switch (res.statusCode) {
						case 401:
							gotoLogin(url)
							break;
						case 999:
							uni.showToast({
								title: res.data.msg,
								icon: 'none',
								duration: 1000,
							});
							break;
						case 404:
							uni.showToast({
								title: '请求地址不存在',
								icon: 'none',
								duration: 1000,
							})
							break;
						default:
							uni.showToast({
								title: '系统错误',
								icon: 'none',
								duration: 1000,
							})
							break;
					}
				}
			},
			fail(err) {
				if (err.errMsg.indexOf('request:fail') !== -1) {
					wx.showToast({
						title: '网络异常',
						icon: "error",
						duration: 1000
					})
				} else {
					wx.showToast({
						title: '未知异常',
						icon: 'none',
						duration: 1000
					})
				}
				reject(err);
			},
			complete() {
				if(showLoading) {
					uni.hideLoading();
				}
				setTimeout(() => {
					uni.hideToast();
				}, 1000);
			}
		});
	}).catch((e) => { });
};

function buildUrl(baseUrl, params) {
	let queryString = Object.keys(params)
		.map(key => `${encodeURIComponent(key)}=${encodeURIComponent(params[key])}`)
		.join('&');
	return baseUrl + (queryString ? `?${queryString}` : '');
}

function gotoLogin() {
	if(isWeChatBrowser()) {
		bind()
	} else {
		uni.redirectTo({
			url: '/pages/login/index'
		});
	}
}
