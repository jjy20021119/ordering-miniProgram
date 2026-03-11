<template>
  <view>
    <!-- header start -->
    <view>
      <u-swiper
        :list="bannerList"
        mode="rect"
        height="700"
        border-radius="0"
      ></u-swiper>
      <view class="identity" v-if="currentUser">
        <u-avatar :src="identityAvatar || defaultAvatar" size="64"></u-avatar>
        <text class="identity__text">当前：宝宝{{ currentUser }}</text>
      </view>
    </view>
    <!-- header end -->

    <!-- quick entry start -->
    <view class="quick">
      <view class="quick__card" @click="goPlan">
        <u-icon name="calendar" size="60" color="#ff9ec7"></u-icon>
        <view class="quick__text">一周用餐计划</view>
      </view>
      <view class="quick__card" @click="goManage">
        <u-icon name="grid" size="60" color="#ff9ec7"></u-icon>
        <view class="quick__text">菜品仓库管理</view>
      </view>
    </view>
    <!-- quick entry end -->

    <!-- body start -->
    <view class="body">
      <view class="hero" @click="goDineIn">
        <u-image
          src="/static/index/service.jpg"
          width="200"
          height="200"
        ></u-image>
        <view class="body__text">今天宝宝想吃什么呢？</view>
      </view>
    </view>
    <!-- body end -->
  </view>
</template>

<script>
export default {
  data() {
    return {
      // bannerlist
      bannerList: ["/static/index/banner.jpg"],
      currentUser: "",
      identityAvatar: "",
      defaultAvatar: "/static/my/avatarurl.jpg",
    };
  },
  onShow() {
    this.currentUser = uni.getStorageSync("currentUser") || "";
    this.fetchIdentityAvatar();
  },
  methods: {
    async fetchIdentityAvatar() {
      if (!this.currentUser) {
        this.identityAvatar = "";
        return;
      }
      const db = uniCloud.database();
      const res = await db
        .collection("profiles")
        .where({ userId: this.currentUser })
        .limit(1)
        .get();
      this.identityAvatar =
        res.result.data && res.result.data.length ? res.result.data[0].avatarUrl || "" : "";
    },
    goDineIn() {
      uni.setStorageSync("subCurrent", 0);
      uni.switchTab({
        url: "/pages/menu/menu",
      });
    },
    goPlan() {
      uni.navigateTo({
        url: "/pages/plan/plan",
      });
    },
    goManage() {
      if (this.$requireAdmin()) {
        uni.navigateTo({
          url: "/pages/manage/manage",
        });
      }
    },
  },
};
</script>

<style lang="scss">
.quick {
  display: flex;
  justify-content: space-between;
  margin: -80rpx 30rpx 20rpx 30rpx;
  z-index: 99999;
  position: relative;
}
.quick__card {
  flex: 1;
  background-color: #ffd1dc;
  border: 2rpx solid #ff9ec7;
  border-radius: 20rpx;
  margin-right: 16rpx;
  padding: 30rpx 0;
  display: flex;
  flex-direction: column;
  align-items: center;
}
.quick__card:last-child {
  margin-right: 0;
}
.quick__text {
  margin-top: 10rpx;
  font-weight: bold;
  color: #303133;
}

.identity {
  position: absolute;
  right: 20rpx;
  top: 20rpx;
  background: rgba(255, 255, 255, 0.88);
  border: 2rpx solid #ff9ec7;
  border-radius: 100rpx;
  display: flex;
  align-items: center;
  padding: 8rpx 16rpx 8rpx 8rpx;
}
.identity__text {
  margin-left: 10rpx;
  font-size: 24rpx;
  color: #ff6fa3;
}

.body {
  position: relative;
  z-index: 99999;
  margin: 10rpx 30rpx 0 30rpx;
  padding: 0 15rpx;
  background-color: white;
  border-radius: 14rpx;

  &__text {
    font-weight: bold;
    font-size: 30rpx;
    margin-top: 15rpx;
  }
}
.hero {
  padding: 30rpx 0;
  display: flex;
  flex-direction: column;
  align-items: center;
}
</style>
