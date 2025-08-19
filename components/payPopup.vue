<template>
  <uni-popup
      ref="popup"
      background-color="#fff"
      :is-mask-click="false"
      borderRadius="10px 10px 0 0"
      @change="change"
  >
    <view v-if="showList" class="popup-template">
      <uni-icons class="close" type="closeempty" size="20" @click="close(false)"></uni-icons>
      <view class="title">支付方式</view>
      <radio-group class="content">
        <view class="row" v-for="(item, index) in payTypes" :key="index"  @click="changType(item)">
          <view class="type">
            <image :src="item.icon" />
            <view class="text">{{ item.label }}</view>
          </view>
          <view>
            <radio :value="item.value" :checked="item == typeInfo" />
          </view>
        </view>
      </radio-group>
    </view>
    <view v-else class="popup-template">
      <uni-icons class="close" type="closeempty" size="20" @click="close(false)"></uni-icons>
      <view class="title">支付</view>
      <view class="content">
        <view class="row">
          <view>支付金额</view>
          <view class="price">{{ Number(payInfo.payPrice)/100 }}元</view>
        </view>
        <view class="row">
          <view>支付方式</view>
          <view class="type" @click="showList = true">
            <image src="https://jbt.txzctech.com/lingyuanTest/files/uniapp/icon/pay/wx.png"/>
            <view class="text">微信支付</view>
            <uni-icons type="right" size="16"></uni-icons>
          </view>
        </view>
      </view>
      <view class="btn" @click="submit">
        确认支付
      </view>
    </view>
  </uni-popup>
</template>

<script>
import { wxPay } from "@/utils/pay/pay";
import { insertPayZero } from "@/api/pay/index";

export default {
  props: {
    mode: {
      type: String,
      default: ''
    },
    payInfo: {
      type: Object,
      default: ()=>{{}}
    },
  },
  data() {
    return {
      showList: false,
      payTypes: [
        {
          label: '微信支付',
          value: 'wx',
          icon: 'https://jbt.txzctech.com/lingyuanTest/files/uniapp/icon/pay/wx.png'
        }
      ],
      typeInfo: {}
    }
  },
  mounted() {
    this.typeInfo = this.payTypes[0]
    this.$refs.popup.open('bottom')
  },
  methods: {
    changType(e) {
      this.typeInfo = e.value
      this.showList = false
    },
    change() {},
    async submit() {
      if (this.payInfo.payOrderId && this.payInfo.payPrice != 0) {
        if(this.typeInfo.value == 'wx') {
          wxPay(this.payInfo.payOrderId).then(res => {
            this.close(res, 'wx')
          })
        }
      } else {
        const data = {
          orderNo: this.payInfo.orderNo,
          type: '0' //  0元用现金支付
        }
        insertPayZero(data).then(res => {
          this.close(true, 'zero')
        })
      }
    },
    close(status, type) {
      this.$emit("payCallBack", {status, type});
      this.$refs.popup.close()
    }
  }
}
</script>

<style scoped lang="less">
.popup-template{
  display: flex;
  flex-direction: column;
  align-items: center;
  position: relative;
  .close{
    position: absolute;
    top: 10rpx;
    right: 10rpx;
  }
  .title{
    font-size: 36rpx;
    font-weight: bold;
    color: rgba(0, 0, 0, 0.9);
    margin-top: 30rpx;
  }
  .content{
    min-height: 210rpx;
    width: calc(100% - 80rpx);
    display: flex;
    flex-direction: column;
    align-items: center;
    margin-bottom: 200rpx;
    .row{
      width: 100%;
      font-size: 32rpx;
      color: rgba(0, 0, 0, 0.9);
      display: flex;
      justify-content: space-between;
      border-bottom: 1rpx solid #E7E7E7;
      padding: 30rpx 0;
      image{
        width: 40rpx;
        height: 40rpx;
      }
      .price{
        color: #F6685D;
      }
      .type{
        display: flex;
        align-items: center;
        .text{
          margin-left: 10rpx;
        }
      }
    }
  }
  .btn{
    position: absolute;
    bottom: 30rpx;
    left: 30rpx;
    width: calc(100% - 80rpx);
    padding: 20rpx 0;
    display: flex;
    justify-content: center;
    align-items: center;
    border-radius: 10rpx;
    background-color: #3C7E56;
    font-size: 32rpx;
    color: #FFFFFF;
    font-weight: bold;
    text-align: center;
  }
}
</style>
