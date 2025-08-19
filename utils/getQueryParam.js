export const getQueryParam = (name) => {
    name = name.replace(/[\[\]]/g, '\\$&');
    const regex = new RegExp('[?&]' + name + '(=([^&#]*)|&|#|$)');
    const results = regex.exec(window.location.search);
    if (!results) return null;
    if (!results[2]) return '';
    const value = decodeURIComponent(results[2].replace(/\+/g, ' '));
    console.log('参数' + name, value)
    return value
}
