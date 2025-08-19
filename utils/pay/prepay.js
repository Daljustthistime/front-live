import { bind } from "../wechat/bind";
import { submit } from "@/api/pay/index";
import {isWeChatBrowser} from "../isWeChatBrowser";

export const prepay = (id, channelCode) => {
    return new Promise(async (resolve) => {
        let data = {
            id,
            channelCode,
            channelExtras: {},
        };
        // 微信公众号、小程序支付时，必须传入 openid
        if (['wx_pub', 'wx_lite'].includes(channelCode)) {
            const openid = uni.getStorageSync('openid');
            if (!openid) {
                if(isWeChatBrowser()) {
                    uni.showModal({
                        title: '微信支付',
                        content: '登录过期，请重新登录',
                        success: function (res) {
                            if (res.confirm) {
                                resolve(null)
                                uni.redirectTo({
                                    url: `/pages/login/index`,
                                })
                            }
                        },
                    });
                    return;
                } else {
                    uni.showToast({
                        title: '请在微信环境中支付',
                        icon: 'none'
                    })
                    resolve(null)
                    return
                }
            }
            data.channelExtras.openid = openid;
        }
        // 预支付
        submit(data).then((res) => {
            // 成功时
            res.code === 0 && resolve(res);
            // 失败时
            if (res.code !== 0 && res.msg.indexOf('无效的openid') >= 0) {
                // 特殊逻辑：微信公众号、小程序支付时，必须传入 openid 不正确的情况
                if (
                    res.msg.indexOf('无效的openid') >= 0 || // 获取的 openid 不正确时，或者随便输入了个 openid
                    res.msg.indexOf('下单账号与支付账号不一致') >= 0
                ) {
                    // https://developers.weixin.qq.com/community/develop/doc/00008c53c347804beec82aed051c00
                    uni.redirectTo({
                        url: `/pages/login/index`,
                    })
                }
                resolve(null)
            }
        });
    });
}
