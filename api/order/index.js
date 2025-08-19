import request from "../request";

export const pageOrder = (data) => {
    return request({
        url: '/app-api/trade/order/pageAll',
        method: 'get',
        data
    })
}
