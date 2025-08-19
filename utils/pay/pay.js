import { prepay } from "./prepay";

export const wxPay = async (id) => {
    return new Promise(async (resolve)=> {
        let res = await prepay(id, 'wx_pub');
        if(!res) {
            // 预下单失败
            resolve(false)
            return
        }
        let { code, data } = res
        if (code !== 0) {
            return;
        }
        const payConfig = JSON.parse(data.displayContent);
        uni.requestPayment({
            provider: 'wxpay',
            timeStamp: payConfig.timeStamp,
            nonceStr: payConfig.nonceStr,
            package: payConfig.packageValue,
            signType: payConfig.signType,
            paySign: payConfig.paySign,
            success: (res) => {
                resolve(true)
                console.log('支付成功')
            },
            fail: (err) => {
                if (err.errMsg === 'requestPayment:fail cancel') {
                    console.log('支付已手动取消')
                } else {
                    uni.showToast({
                        title: '支付失败'
                    })
                }
                resolve(false)
            },
        });
    })
}
