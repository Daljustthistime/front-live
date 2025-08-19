import request from "../request";

export const orderTrade = (data) => {
    return request({
        url: '/app-api/trade/order/create',
        method: 'post',
        data
    });
}

// 提交订单
export const insertPayZero = (params) => {
    return request({
        url: '/app-api/worship/sweep-payinfo/insertPayZero',
        method: 'post',
        data: params
    })
}

// 预下单
export const submit = (params) => {
    return request({
        url: '/app-api/pay/order/submit',
        method: 'post',
        data: params
    })
}
