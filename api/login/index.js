import request from "../request";

// 发送短信验证码
export const sendSmsCode = (data) => {
    return request({
        url: '/app-api/member/auth/send-sms-code',
        method: 'post',
        data
    })
}

export const smsLogin = (data) => {
    return request({
        url: '/app-api/member/auth/sms-login',
        method: 'post',
        data
    })
}
