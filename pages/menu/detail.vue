<template>
  <view class="wrap" v-if="item">
    <view class="header">
      <image v-if="item.imageUrl" class="cover" :src="item.imageUrl" mode="aspectFill"></image>
      <view class="info">
        <view class="name">{{ item.name }}</view>
        <view class="price" v-if="item.price !== null && item.price !== undefined">
          <text class="unit">￥</text>{{ displayPrice }}
        </view>
        <view class="desc">{{ item.desc }}</view>
      </view>
    </view>

    <view class="card" v-if="(item.videoLinks || []).length">
      <view class="title">教程链接</view>
      <view class="links">
        <view
          class="link"
          v-for="(l,i) in item.videoLinks"
          :key="i"
          @click="copy(l)"
        >{{ l }}</view>
      </view>
      <view class="tips">点击链接复制到剪贴板</view>
    </view>
  </view>
</template>

<script>
export default {
  data() {
    return {
      id: '',
      item: null
    }
  },
  computed: {
    displayPrice() {
      if (this.item && this.item.price !== null && this.item.price !== undefined) {
        const n = Number(this.item.price)
        return isNaN(n) ? this.item.price : n.toFixed(2)
      }
      return ''
    }
  },
  onLoad(query) {
    this.id = query.id || ''
    if (this.id) this.fetch()
  },
  methods: {
    async fetch() {
      const db = uniCloud.database()
      const res = await db.collection('menu').doc(this.id).get()
      if (res && res.result.data && res.result.data.length) {
        this.item = res.result.data[0]
      }
    },
    copy(text) {
      // #ifdef MP-WEIXIN
      wx.setClipboardData({ data: text, success: () => uni.showToast({ title: '已复制', icon: 'none' }) })
      // #endif
      // #ifndef MP-WEIXIN
      uni.setClipboardData({ data: text, success: () => uni.showToast({ title: '已复制', icon: 'none' }) })
      // #endif
    }
  }
}
</script>

<style lang="scss" scoped>
.wrap { padding: 30rpx; }
.header {
  background: #fff;
  border-radius: 14rpx;
  overflow: hidden;
  box-shadow: 2px 0px 8px 0px rgba(243, 244, 246, 0.95);
}
.cover { width: 100%; height: 380rpx; }
.info { padding: 24rpx 30rpx 30rpx 30rpx; }
.name { font-size: 36rpx; font-weight: bold; margin-bottom: 10rpx; }
.price { color: #ff9ec7; font-size: 34rpx; font-weight: bold; margin: 6rpx 0; }
.price .unit { font-size: 24rpx; margin-right: 6rpx; }
.desc { font-size: 26rpx; color: #606266; margin-top: 10rpx; }
.card {
  margin-top: 30rpx;
  background: #fff;
  border-radius: 14rpx;
  padding: 24rpx 30rpx 30rpx 30rpx;
  box-shadow: 2px 0px 8px 0px rgba(243, 244, 246, 0.95);
}
.title { font-size: 30rpx; font-weight: bold; margin-bottom: 10rpx; }
.links .link {
  color: #2979ff;
  font-size: 26rpx;
  padding: 14rpx 0;
  border-bottom: 1px solid #f3f4f6;
}
.tips { color: #909399; font-size: 22rpx; margin-top: 10rpx; }
</style>
