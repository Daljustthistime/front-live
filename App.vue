<script>
	import {getQueryParam} from "./utils/getQueryParam";

  export default {
		onLaunch: function(local) {
      const query = local.query
      if(query.tenantId) {
        uni.setStorageSync('tenantId', query.tenantId)
      }
      if(query.bookCode) {
        uni.setStorageSync('bookCode', query.bookCode)
      }
    },
		onShow: function() {},
		onHide: function() {}
	}
</script>

<style>
	/*每个页面公共css */
</style>
