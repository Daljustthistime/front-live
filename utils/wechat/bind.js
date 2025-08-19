export const bind = () => {
    const redirect_uri = encodeURIComponent('https://jbt.txzctech.com/newFrontLive/#/pages/login/index')
    const url = "https://open.weixin.qq.com/connect/oauth2/authorize?" +
        "appid=wx652b9491aca2aa8f" + "&" +
        "redirect_uri=" + redirect_uri + "&" +
        "response_type=code" + "&" +
        "scope=snsapi_base" +
        "#wechat_redirect"
    location.href = url
};
