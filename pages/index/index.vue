<template>
  <div>
    <vue3videoPlay
        v-if="options.src"
        title="远程祭拜"
        height="300px"
        width="300px"
        :src="options.src"
        :type="options.type"
        :autoPlay="false"
    />
  </div>
</template>

<script setup>
import { ref, onMounted, nextTick } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import "vue3-video-play/dist/style.css";
import vue3videoPlay from "vue3-video-play";
import { messageBoxLists, streamingPlayStreaming } from "@/api/netApi";

const bookCode = ref('')
const options = ref({
  width: "800px", //播放器宽度
  height: "450px", //播放器高度
  color: "#409eff", //主题色
  title: "", //视频名称
  src: null, //视频源
  type: "m3u8", //视频类型
  muted: false, //静音
  webFullScreen: false,
  speedRate: ["0.75", "1.0", "1.25", "1.5", "2.0"], //播放倍速
  autoPlay: false, //自动播放
  loop: false, //循环播放
  mirror: false, //镜像画面
  ligthOff: false, //关灯模式
  volume: 0.3, //默认音量大小
  control: true, //是否显示控制
  controlBtns: [
    "audioTrack",
    "quality",
    "speedRate",
    "volume",
    "setting",
    "pip",
    "pageFullScreen",
    "fullScreen",
  ], //显示所有按钮,
});
const msgList = ref([])

// 生命周期
onLoad((options) => {
  uni.setStorageSync('tenantId', options.tenantId)
  bookCode.value = options.bookCode
  // loadComments()
  // loadLivePlayUrl()
})

const loadComments = async () => {
  try {
    const res = await messageBoxLists(bookCode.value)
    msgList.value = res.data.map(item => {
      item.createTime = getTimeStr(item.createTime)
      return item
    })
  } catch (error) {
    console.error('加载评论失败:', error)
  }
}

const loadLivePlayUrl = async () => {
  try {
    const res = await streamingPlayStreaming(bookCode.value)
    options.value.src = res.data
  } catch (error) {
    console.error('加载直播URL失败:', error)
  }
}

const getTimeStr = (str) => {
  let date = new Date(str)
  return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日 ${date.getHours()}:${date.getMinutes()}:${date.getSeconds()}`
}
</script>

<style scoped></style>
