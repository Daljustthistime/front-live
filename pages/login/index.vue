<template>
	<view class="login-template">
		<view class="header">
			<image class="logo" src="https://jbt.txzctech.com/lingyuanTest/files/uniapp/logo_logo.svg" mode=""></image>
			<image class="text" src="https://jbt.txzctech.com/lingyuanTest/files/uniapp/svg/YONGNIAN.svg" mode=""></image>
			<image class="name" src="https://jbt.txzctech.com/lingyuanTest/files/uniapp/svg/ZHIBOJIAN.svg" mode=""></image>
    </view>
		<view class="login-plate">
			<view class="row">
				<view class="label">手机号</view>
				<input v-model="phone" placeholder="请输入您的手机号" />
			</view>
			<view class="row">
        <view class="label">验证码</view>
				<view class="content">
          <input v-model="smsCode" placeholder="请输入获取的验证码" />
          <view :class="['button', isCounting?'isCounting':'']" @click="getVerificationCode">
            {{ isCounting ? `${countdown}秒后重试` : '获取验证码' }}
          </view>
        </view>
			</view>
			<view class="submit" @click="smsLoginClick">
        登录
			</view>
      <view>{{ code }}</view>
		</view>
	</view>
</template>

<script setup>
import { ref, onUnmounted } from 'vue';
import { onLoad } from '@dcloudio/uni-app'
import { sendSmsCode, smsLogin } from '@/api/login/index.js';
import { isWeChatBrowser } from "@/utils/isWeChatBrowser";
import { bind } from "@/utils/wechat/bind";
import {getQueryParam} from "../../utils/getQueryParam";

const countdown = ref(60); // 倒计时的初始值
const isCounting = ref(false); // 是否处于倒计时状态
let timer = null; // 用于存储定时器引用

const phone = ref('')
const smsCode = ref('')
const code = ref('')

onLoad(() => {
  if(getQueryParam('code')) {
    uni.setStorageSync('code', getQueryParam('code'))
    code.value = getQueryParam('code')
  }
})

const smsLoginClick = () => {
	if(!phone.value || !smsCode.value) {
		return
	}
  uni.showLoading({
    title: '登录中...',
    mask: true
  });
  handleLogin()
}

const handleLogin = () => {
  const data = {
    mobile: phone.value,
    code: smsCode.value,
  }
  // if(isWeChatBrowser()) {
  //   data.socialType = 31
  //   data.socialCode = uni.getStorageSync('code')
  //   data.socialState = "9b2ffbc1-7425-4155-9894-9d5c08541d62"
  // }
  smsLogin(data).then(res => {
    if(res.code === 0) {
      uni.setStorageSync('accessToken', res.data.accessToken)
      uni.setStorageSync('openid', res.data.openid)
      uni.setStorageSync('loginInfo', res.data)
      uni.hideLoading()
      switchLive()
    }
  })
}

const switchLive = () => {
  uni.redirectTo({
    url: `/pages/live/index`,
  })
}

// 获取验证码方法
const getVerificationCode = () => {
  if(isCounting.value) return
  if(phone.value.length != 11) {
    uni.showToast({
      title: '请输入手机号',
      icon: 'none'
    })
    return;
  }
	sendSmsCode({
		scene: 1,
		mobile: phone.value
	}).then(val => {
    uni.showToast({
      title: '验证码已发送',
      icon: 'none'
    })
    startCountdown();
	})
};

// 启动倒计时
const startCountdown = () => {
  isCounting.value = true;
	timer = setInterval(() => {
    isCounting.value = true
		countdown.value--
		if (countdown.value < 1) {
			clearInterval(timer)
			countdown.value = 60
			isCounting.value = false
		}
	}, 1000)
};

// 页面销毁时清除定时器
onUnmounted(() => {
	if (timer) {
		clearInterval(timer); // 清除定时器
	}
});
</script>

<style scoped lang="less">
.login-template {
	background-color: white;
	position: relative;
	.header {
    height: 550rpx;
    background-color: #3C7E56;
    display: flex;
    flex-direction: column;
    align-items: center;
    //justify-content: center;
    background-image: url('https://jbt.txzctech.com/lingyuanTest/files/uniapp/icon/hua.png');
    background-size: 650rpx 650rpx;
    background-repeat: no-repeat;
    background-position: center bottom -374rpx;
    .logo {
      width: 120rpx;
      height: 120rpx;
      margin-top: 90rpx;
    }
    .text{
      width: 300rpx;
      height: 80rpx;
    }
    .name{
      width: 220rpx;
      height: 60rpx;
    }
  }
  .login-plate{
    margin-top: -100rpx;
    background-color: #ffffff;
    border-radius: 50rpx;
    padding: 60rpx;
    .row{
      border-bottom: 2rpx solid #EDEEF2;
      margin-bottom: 40rpx;
      padding-bottom: 20rpx;
      .label{
        font-size: 28rpx;
        font-weight: bold;
        color: rgba(0, 0, 0, 0.9);
        margin-bottom: 10rpx;
      }
      ::v-deep .uni-input-input,.uni-input-placeholder{
        font-size: 28rpx;
      }
      .content{
        display: flex;
        input{
          flex: 1;
        }
        .button{
          width: 180rpx;
          padding: 4rpx 0;
          font-size: 28rpx;
          font-weight: bold;
          text-align: center;
          color: #3C7E56;
          background: #FFFFFF;
          border: 2rpx solid #3C7E56;
          border-radius: 100rpx;
        }
        .isCounting{
          color: #7A9E88;
          border-color: #7A9E88;
        }
      }
    }
    .submit{
      background-color: #3C7E56;
      border-radius: 20rpx;
      font-size: 32rpx;
      font-weight: bold;
      text-align: center;
      color: #FFFFFF;
      padding: 26rpx;
      margin-top: 100rpx;
    }
  }
}
</style>
