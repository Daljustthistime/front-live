<template>
  <view class="live-template">
    <view class="video-plate" id="mui-player">
<!--      <vue3videoPlay-->
<!--          v-if="options.src"-->
<!--          title="远程祭拜"-->
<!--          height="100%"-->
<!--          width="100%"-->
<!--          :src="options.src"-->
<!--          :type="options.type"-->
<!--          :autoPlay="false"-->
<!--      />-->
    </view>
    <view class="message-plate" v-if="options.src">
      <view class="template">
        <view class="plate-header">
          <view class="title">亲属追思</view>
          <view class="btn" @click="handleChange">
            <view v-if="showMsg">信箱</view>
            <view v-else>祭品</view>
            <image src="https://jbt.txzctech.com/lingyuanTest/files/uniapp/icon/switch.png" />
          </view>
        </view>
        <view class="plate-content">
          <view class="list" v-if="showMsg">
            <view class="item" v-for="(item, index) in msgList" :key="index">
              <view class="header">
                <image :src="item.createUser.avatar || 'https://jbt.txzctech.com/lingyuanTest/files/uniapp/logo.png'" />
                <view class="name">{{ item.createUser.nickname }}</view>
                <view class="time">{{ getTimeStr(item.createTime) }}</view>
              </view>
              <view class="content">
                {{ item.content }}
              </view>
            </view>
          </view>
          <view class="list">
            <view class="item" v-for="(item, index) in orderList" :key="index">
              <view class="header">
                <image :src="item.user.avatar || 'https://jbt.txzctech.com/lingyuanTest/files/uniapp/logo.png'" />
                <view class="name">{{ item.user.nickname }}</view>
                <view class="time">{{ getTimeStr(item.createTime) }}</view>
              </view>
              <view class="content">
                <view class="text">送出 {{ item.items[0].spuName }}</view>
                <image :src="item.items[0].picUrl" />
              </view>
            </view>
          </view>
        </view>
      </view>
    </view>
    <view class="footer-plate" v-if="options.src">
      <uni-easyinput prefixIcon="email" v-model="msgValue" placeholder="发送您的思念" @clear="inputBlur" @focus="inputFocus" @blur="inputBlur"></uni-easyinput>
      <view class="right text" v-if="inInput" @click="createMessage">发送</view>
      <view class="right" v-else>
        <image src="https://jbt.txzctech.com/lingyuanTest/files/uniapp/icon/xianglu.png" @click="showPopup(1)" />
        选购祭品
      </view>
    </view>
  </view>
  <view class="big-img-wrap" v-if="currentBigImg">
    <image :class="[bigDisplay ? '' : 'big-img-wrap-hidden']" :src="currentBigImg"></image>
  </view>
  <uni-popup ref="popupRef" type="bottom" background-color="#ffffff" border-radius="10px 10px 0 0">
    <view class="popup-template">
      <view class="categories-plate">
        <view
            :class="['category', {'checked': checkCategoryId === item.id}]"
            v-for="(item, index) in categories"
            :key="index"
            @click="checkCategory(item.id)"
        >
          {{ item.name }}
        </view>
      </view>
      <scroll-view class="spu-plate" scroll-y="true" @scrolltolower="scrolltolower">
        <uni-grid class="grid" :column="4" :showBorder="false" :highlight="false">
          <uni-grid-item v-for="(item, index) in spuList">
            <view
                :class="['spu', { 'checked': checkSpuId === item.id}]"
                :key="index"
                @click="checkSpu(item.id)"
            >
              <image :src="item.picUrl" />
              <view class="content">
                <view v-if="checkSpuId !== item.id" class="name">{{ item.name }}{{ item.name }}{{ item.name }}{{ item.name }}{{ item.name }}{{ item.name }}</view>
                <view class="price">{{ item.price/100 ? '￥'+item.price/100: '免费' }}</view>
                <view v-if="checkSpuId === item.id" class="btn" @click="handleGift(item)">赠送</view>
              </view>
            </view>
          </uni-grid-item>
        </uni-grid>
      </scroll-view>
    </view>
  </uni-popup>
  <payPopup v-if="payInfo" :payInfo="payInfo" @payCallBack="payCallBack" />
</template>

<script setup>
import { ref, onMounted, nextTick } from 'vue'
import { onLoad } from '@dcloudio/uni-app'

import 'mui-player/dist/mui-player.min.css'
import MuiPlayer from 'mui-player'
import Hls from 'hls.js'

import { messageBoxList, streamingPlayStreaming } from "@/api/live/index";
import { createMessageBox, getBookOrderId, categoryList, pageSpu, getSpuDetail } from "@/api/live";
import payPopup from '@/components/payPopup.vue'
import { orderTrade } from "../../api/pay";
import { getQueryParam } from "../../utils/getQueryParam";
import { pageOrder } from "../../api/order";

const bookCode = ref('')
const bookOrderId = ref('')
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
const msgValue = ref('')
const showMsg = ref(true)
const orderList = ref([])

const inInput = ref(false)

const popupRef = ref()

const categories = ref([])
const checkCategoryId = ref(0)
const spuList = ref([])
const checkSpuId = ref(null)
const spuParams = ref({
  pageNo: 1,
  pageSize: 13,
  categoryId: null
})
const spuInfo = ref({})

const payInfo = ref(null)

const getVideo = () => {
  new MuiPlayer({
    container: '#mui-player',
    src: options.value.src,
    autoplay: false,
    parse: {
      type: 'hls',
      loader: Hls,
      config: {
        debug: true
      }
    }
  })
}

// 生命周期
onLoad(() => {
  if(getQueryParam('tenantId')) {
    uni.setStorageSync('tenantId', getQueryParam('tenantId'))
  }
  if(getQueryParam('bookCode')) {
    uni.setStorageSync('bookCode', getQueryParam('bookCode'))
  }

  if(uni.getStorageSync('bookCode')) {
    bookCode.value = uni.getStorageSync('bookCode')
    getBookOrderId(bookCode.value).then(res => {
      bookOrderId.value = res.data
      uni.setStorageSync('bookOrderId', res.data)
      loadLive()
    })
  }
})

const inputFocus = () => {
  inInput.value = true
}
const inputBlur = () => {
  if(!msgValue.value)inInput.value = false
}

const createMessage = () => {
  if(!msgValue.value)return
  createMessageBox({
    bookOrderId: uni.getStorageSync('bookOrderId'),
    content: msgValue.value,
  }).then(res => {
    msgValue.value = ''
    inInput.value = false
    uni.showToast({
      title: '发送成功',
      icon: 'none',
      duration: 1000,
    });
    showMsg.value = true
    loadMessage()
  })
}

const showPopup = (type) => {
  if(type) {
    categoryList().then(res => {
      categories.value = res.data?.filter(item => Number(item.type) === 1 && item.parentId !== 0 && item.parentId !== 16600)
      if(categories.value.length > 0) {
        checkCategory(categories.value[0].id)
        popupRef.value.open()
      }
    })
  } else {
    popupRef.value.close()
  }
}

const scrolltolower = () => {
  loadSpuList()
}

const checkCategory = (categoryId) => {
  checkCategoryId.value = categoryId
  spuParams.value.categoryId = categoryId
  spuList.value = []
  loadSpuList()
}

const loadSpuList = () => {
  pageSpu(spuParams.value).then(res => {
    spuList.value = [
        ...spuList.value,
      ...res.data.list
          // .filter(e => {
          //   return e.price === 0
          // })
    ]
  })
}

const checkSpu = (spuId) => {
  checkSpuId.value = spuId
}
const handleGift = (e) => {
  getSpuDetail(e.id).then(val => {
    spuInfo.value = val.data
    if(!spuInfo.value.stock) {
      uni.showToast({
        icon:'error',
        title: '该商品无库存'
      })
      return
    }
    payClick()
  })
}


const payClick = () => {
  orderTrade({
    linkOrder: bookOrderId.value,
    items: [
      {
        skuId: spuInfo.value.skus[0].id,
        count: 1
      }
    ],
    appKey: 'wmp'
  }).then(res => {
    if(res.code === 0) {
      if(res.data.payPrice > 0) {
        payInfo.value = res.data
      } else {
        payCallBack({
          status: true
        })
      }
    }
  })
}

const currentBigImg = ref(null)
const bigDisplay = ref(false)
const showBigImg = () => {
  const img = spuInfo.value.picUrl
  currentBigImg.value = img
  bigDisplay.value = true
  setTimeout(() => {
    bigDisplay.value = false
    setTimeout(() => {
      currentBigImg.value = null
    }, 300)
  }, 1500)
}

const loadMessage = () => {
  messageBoxList(bookCode.value).then(res => {
    msgList.value = res.data
    setTimeout(() => {
      if(showMsg.value) {
        loadMessage()
      }
    }, 2000)
  })
}

const loadOrder = () => {
  showMsg.value = false
  pageOrder({
    linkOrder: uni.getStorageSync('bookOrderId')
  }).then(res => {
    orderList.value = res.data.list
    setTimeout(() => {
      if(!showMsg.value) {
        loadOrder()
      }
    }, 2000)
  })
}

const loadLive = async () => {
  streamingPlayStreaming(bookCode.value).then(res => {
    options.value.src = res.data
    loadMessage()
    getVideo()
  })
}

const payCallBack = (e) => {
  payInfo.value = null
  checkSpuId.value = null
  if(e.status) {
    popupRef.value.close()
    showBigImg()
    showMsg.value = false
    loadOrder()
  }
}

const handleChange = () => {
  showMsg.value = !showMsg.value
  if(showMsg.value) {
    loadMessage()
  } else {
    loadOrder()
  }
}

const getTimeStr = (str) => {
  let date = new Date(str)
  return `${date.getFullYear()}年${String(date.getMonth() + 1).padStart(2, '0')}月${String(date.getDate()).padStart(2, '0')}日 ` +
      `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}:${String(date.getSeconds()).padStart(2, '0')}`
}
</script>

<style lang="scss" scoped>
.live-template{
  width: 100vw;
  height: 100vh;
  background-color: #F6F6F4;
  position: relative;
  .video-plate{
    width: 100%;
    height: 420rpx;
    display: flex;
  }
  .message-plate{
    width: 100%;
    height: calc(100% - 420rpx - 120rpx);
    padding-right: 10rpx;
    overflow: auto;
    .template{
      width: calc(100% - 80rpx);
      margin: 20rpx;
      padding: 20rpx;
      background-color: #ffffff;
      border-radius: 10rpx;
    }
    .plate-header{
      display: flex;
      justify-content: space-between;
      align-items: start;
      .title{
        font-size: 36rpx;
        font-weight: bold;
        color: #1A1A1A;
      }
      .btn{
        display: flex;
        align-items: center;
        font-size: 24rpx;
        font-weight: bold;
        color: #3C7E56;
        image{
          margin-left: 6rpx;
          height: 20rpx;
          width: 20rpx;
        }
      }
    }
    .plate-content{
      margin-top: 20rpx;
      .list{
        .item{
          padding-bottom: 20rpx;
          margin-bottom: 20rpx;
          border-bottom: 2rpx solid #E7E7E7;
          .header{
            display: flex;
            align-items: center;
            image{
              width: 64rpx;
              height: 64rpx;
              border-radius: 100rpx;
            }
            .name{
              font-size: 28rpx;
              font-weight: bold;
              color: rgba(0, 0, 0, 0.9);
              margin-left: 10rpx;
            }
            .time{
              font-size: 24rpx;
              color: rgba(0, 0, 0, 0.4);
              margin-left: 10rpx;
            }
          }
          .content{
            margin-top: 10rpx;
            .text{
              font-size: 28rpx;
              color: rgba(0, 0, 0, 0.6);
              margin-bottom: 10rpx;
            }
            image{
              width: 120rpx;
              height: 120rpx;
            }
          }
        }
        :last-child{
          border-bottom: 0;
          padding-bottom: 0;
          margin-bottom: 0;
        }
      }
    }
  }
  .footer-plate{
    width: calc(100% - 40rpx);
    height: 120rpx;
    padding: 0 20rpx;
    background-color: #ffffff;
    display: flex;
    align-items: center;
    position: absolute;
    bottom: 0;
    left: 0;
    .right{
      width: 80rpx;
      height: 80rpx;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      font-size: 20rpx;
      color: #3C7E56;
      margin-left: 20rpx;
      image{
        width: 48rpx;
        height: 48rpx;
      }
    }
    .text{
      width: 100rpx;
      font-size: 28rpx;
      margin-left: 0;
    }
  }
}
.big-img-wrap{
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  z-index: 100;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  >image{
    width: 300rpx;
    height: 300rpx;
    transition: opacity 0.5s ease;
    opacity: 1;
  }
  .big-img-wrap-hidden{
    opacity: 0;
  }
}
.popup-template{
  width: 100vw;
  .categories-plate{
    width: calc(100% - 40rpx);
    margin: 20rpx;
    display: flex;
    justify-content: space-between;
    flex-wrap: wrap;
    border-bottom: 2rpx solid #E7E7E7;
    .category{
      width: calc(100% / 8);
      text-align: center;
      font-size: 28rpx;
      color: rgba(0, 0, 0, 0.9);
      position: relative;
      padding-bottom: 10rpx;
    }
    .checked{
      font-weight: bold;
      color: #3C7E56;
    }
    .checked:before{
      content: '';
      display: inline-block;
      position: absolute;
      background-color: #3C7E56;
      width: 32rpx;
      height: 6rpx;
      bottom: 0;
      left: 50%;
      transform: translateX(-50%);
    }
  }

  .spu-plate{
    width: calc(100% - 20rpx);
    height: 717rpx;
    margin: 10rpx;
    .grid{
      width: 100%;
      height: 100%;
    }
    ::v-deep .uni-grid-item{
      height: auto !important;
    }
    ::v-deep .uni-grid-item__box{
      display: flex;
      justify-content: center;
      align-items: center;
    }
    .spu{
      height: 220rpx;
      width: calc(100% - 20rpx);
      border: 2rpx solid #DCDCDC;
      border-radius: 10rpx;
      margin-bottom: 15rpx;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      image{
        width: 120rpx;
        height: 120rpx;
      }
      .content{
        width: 100%;
        height: 110rpx;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        .name{
          max-width: calc(100% - 20rpx);
          font-size: 24rpx;
          color: rgba(0, 0, 0, 0.9);
          white-space: nowrap;      /* 禁止换行 */
          overflow: hidden;         /* 隐藏溢出内容 */
          text-overflow: ellipsis;  /* 显示省略号 */
        }
        .price{
          max-width: calc(100% - 20rpx);
          font-size: 24rpx;
          color: #F6685D;
          margin: 10rpx;
          white-space: nowrap;      /* 禁止换行 */
          overflow: hidden;         /* 隐藏溢出内容 */
          text-overflow: ellipsis;  /* 显示省略号 */
        }
        .btn{
          flex: 1;
          width: 100%;
          background-color: #3C7E56;
          font-size: 24rpx;
          color: #FFFFFF;
          display: flex;
          justify-content: center;
          align-items: center;
        }
      }
    }
    .checked{
      border-color: #3C7E56;
    }
  }
}
</style>
