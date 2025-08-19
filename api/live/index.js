import request from "../request";

export const streamingPlayStreaming = (bookCode) => {
    return request({
        url: '/app-api/worship/streaming/playStreaming',
        method: 'get',
        data: {
            bookCode
        }
    })
}

export const getBookOrderId = (bookCode) => {
    return request({
        url: '/app-api/worship/book-order/getBookOrderId',
        method: 'get',
        data: {
            bookCode
        }
    })
}

export const messageBoxList = (bookCode) => {
    return request({
        url: '/app-api/worship/message-box/list',
        method: 'get',
        data: {
            bookCode
        }
    })
}

export const createMessageBox = (data) => {
    return request({
        url: '/app-api/worship/message-box/create',
        method: 'post',
        data
    })
}

export const categoryList = (data) => {
    return request({
        url: '/app-api/product/category/list',
        method: 'get',
        data
    })
}
export const pageSpu = (data) => {
    return request({
        url: '/app-api/product/spu/page',
        method: 'get',
        data
    })
}

export const getSpuDetail = (id) => {
    return request({
        url: '/app-api/product/spu/get-detail',
        method: 'get',
        data: {
            id
        }
    });
}
