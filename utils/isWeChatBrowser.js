export const isWeChatBrowser = () => {
    const ua = navigator.userAgent.toLowerCase();
    console.log('微信环境：', ua.indexOf('micromessenger') !== -1)
    return ua.indexOf('micromessenger') !== -1;
}
