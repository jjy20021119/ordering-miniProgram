<template>
  <view class="wrap">
    <view class="panel">
      <view class="title">选择你的身份</view>
      <u-button :custom-style="btnA" @click="choose('A')">我是宝宝A</u-button>
      <u-button :custom-style="btnB" @click="choose('B')">我是宝宝B</u-button>
    </view>
  </view>
</template>

<script>
export default {
  data() {
    return {
      btnA: { backgroundImage: 'linear-gradient(135deg, #ff9ec7 0%, #FFD1DC 100%)', color: '#fff', borderRadius: '28rpx', height: '96rpx', marginTop: '30rpx' },
      btnB: { backgroundImage: 'linear-gradient(135deg, #FFD1DC 0%, #ff9ec7 100%)', color: '#fff', borderRadius: '28rpx', height: '96rpx', marginTop: '20rpx' }
    }
  },
  methods: {
    choose(who) {
      if (['A','B'].includes(who)) {
        uni.setStorageSync('currentUser', who)
        uni.reLaunch({ url: '/pages/index/index' })
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.wrap {
  min-height: 100vh;
  background-image: linear-gradient(180deg, #ffe6ee 0%, #ffd1dc 60%, #ffb3ca 100%);
  display: flex;
  align-items: center;
  justify-content: center;
}
.panel {
  width: 80%;
  background: rgba(255,255,255,0.85);
  backdrop-filter: blur(6px);
  border-radius: 24rpx;
  padding: 40rpx 30rpx 50rpx 30rpx;
  text-align: center;
  box-shadow: 0 6rpx 24rpx rgba(255, 158, 199, 0.35);
}
.title {
  font-size: 36rpx;
  font-weight: 700;
  color: #ff6fa3;
  margin-bottom: 20rpx;
}
</style>
