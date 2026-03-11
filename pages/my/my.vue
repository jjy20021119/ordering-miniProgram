<template>
  <view>
    <!-- header start-->
    <view class="header">
      <view class="header__bg"></view>
      <view class="header__con">
        <view>
          <view class="header__name">{{ displayName }}</view>
          <view class="header__line">
            <u-line-progress
              active-color="#ff9ec7"
              percent="40"
            ></u-line-progress>
          </view>
          <view>
            <u-tag
              text="V7"
              mode="plain"
              border-color="#ff9ec7"
              color="#ff9ec7"
              size="mini"
              shape="circle"
            />
            <text class="header__linevipdesc">需消费1000元达到V8</text>
          </view>
        </view>
        <view class="header__avatar">
          <view class="avatar-frame" @click="changeAvatar">
            <u-avatar
              :src="avatarUrl || '/static/my/avatarurl.jpg'"
              size="180"
              show-level
              level-bg-color="#ff9ec7"
            ></u-avatar>
          </view>
        </view>
      </view>
    </view>
    <!-- header end -->

    <!-- login/admin start -->
    <view class="login-box u-m-l-30 u-m-r-30">
      <view v-if="!isAdmin" class="u-flex u-row-between">
        <u-button type="primary" :custom-style="btnStyle" @click="login('A')"
          >以 A 登录</u-button
        >
        <u-button type="primary" :custom-style="btnStyle" @click="login('B')"
          >以 B 登录</u-button
        >
      </view>
      <view v-else class="u-flex u-row-between u-col-center">
        <u-tag text="情侣双人模式 · 管理员" type="primary" shape="circle" />
        <u-button plain :custom-style="logoutBtnStyle" @click="logout">
          退出登录/切换账号
        </u-button>
      </view>
    </view>
    <!-- login/admin end -->

    <!-- content start-->
    <view class="content">我的服务</view>
    <view class="grid-box">
      <u-grid :col="4" :border="false">
        <u-grid-item>
          <u-icon name="/static/my/icon-1.png" :size="50"></u-icon>
          <view class="grid-box__text">积分签到</view>
        </u-grid-item>
        <u-grid-item>
          <u-icon name="/static/my/icon-2.png" :size="50"></u-icon>
          <view class="grid-box__text">积分商城</view>
        </u-grid-item>
        <u-grid-item>
          <u-icon name="/static/my/icon-3.png" :size="50"></u-icon>
          <view class="grid-box__text">领劵中心</view>
        </u-grid-item>
        <u-grid-item>
          <u-icon name="/static/my/icon-4.png" :size="50"></u-icon>
          <view class="grid-box__text">联系客服</view>
        </u-grid-item>
      </u-grid>
    </view>
    <!-- content end -->

    <!-- cell start -->
    <view class="u-m-l-30 u-m-r-30">
      <u-cell-group>
        <u-cell-item icon="rmb-circle" title="我的钱包"></u-cell-item>
        <u-cell-item icon="order" title="我的订单"></u-cell-item>
        <u-cell-item icon="coupon" title="我的优惠劵"></u-cell-item>
        <u-cell-item
          icon="calendar"
          title="用餐计划"
          @click="goPlan"
        ></u-cell-item>
        <u-cell-item
          icon="grid"
          title="菜品管理"
          v-if="isAdmin"
          @click="goManage"
        ></u-cell-item>
      </u-cell-group>
    </view>
    <!-- cell end -->
  </view>
</template>

<script>
export default {
  data() {
    return {
      user: "",
      avatarUrl: "",
      btnStyle: {
        backgroundColor: "#ff9ec7",
        color: "#fff",
        borderRadius: "20rpx",
      },
      logoutBtnStyle: {
        color: "#ff9ec7",
        borderColor: "#ff9ec7",
        borderRadius: "20rpx",
        height: "80rpx",
      },
    };
  },
  computed: {
    isAdmin() {
      return this.$isAdmin();
    },
    displayName() {
      return this.isAdmin
        ? uni.getStorageSync("currentUser") + " · 管理员"
        : "未登录";
    },
  },
  onShow() {
    this.user = uni.getStorageSync("currentUser") || "";
    this.fetchProfile();
  },
  methods: {
    async fetchProfile() {
      if (!this.user) return;
      const db = uniCloud.database();
      const res = await db
        .collection("profiles")
        .where({ userId: this.user })
        .limit(1)
        .get();
      if (res.result.data && res.result..length) {
        this.avatarUrl = res.result.data[0].avatarUrl || "";
      } else {
        this.avatarUrl = "";
      }
    },
    async changeAvatar() {
      if (!this.$isAdmin()) {
        this.$u.toast("请先登录 A/B");
        return;
      }
      let chosenPath = "";
      // #ifdef MP-WEIXIN
      const media = await new Promise((resolve, reject) => {
        wx.chooseMedia({
          count: 1,
          mediaType: ["image"],
          sourceType: ["album", "camera"],
          success: resolve,
          fail: reject,
        });
      });
      chosenPath =
        media.tempFiles &&
        media.tempFiles[0] &&
        media.tempFiles[0].tempFilePath;
      // #endif
      // #ifndef MP-WEIXIN
      const chooseRes = await new Promise((resolve, reject) => {
        uni.chooseImage({
          count: 1,
          sizeType: ["compressed"],
          sourceType: ["album", "camera"],
          success: resolve,
          fail: reject,
        });
      });
      chosenPath = chooseRes.tempFilePaths[0];
      // #endif
      if (!chosenPath) return;
      const cloudPath = `avatars/${this.user}-${Date.now()}.jpg`;
      const up = await uniCloud.uploadFile({ filePath: chosenPath, cloudPath });
      if (!(up && up.fileID)) {
        this.$u.toast("上传失败");
        return;
      }
      const db = uniCloud.database();
      const exist = await db
        .collection("profiles")
        .where({ userId: this.user })
        .limit(1)
        .get();
      if (exist.data && exist.data.length) {
        await db
          .collection("profiles")
          .doc(exist.data[0]._id)
          .update({ avatarUrl: up.fileID, updatedAt: new Date() });
      } else {
        await db.collection("profiles").add({
          userId: this.user,
          avatarUrl: up.fileID,
          createdAt: new Date(),
          updatedAt: new Date(),
        });
      }
      this.avatarUrl = up.fileID;
      this.$u.toast("头像已更新");
    },
    login(who) {
      if (["A", "B"].includes(who)) {
        uni.setStorageSync("currentUser", who);
        this.user = who;
        this.$u.toast("登录成功");
      }
    },
    logout() {
      // #ifdef MP-WEIXIN
      wx.clearStorage({
        success: () => {
          this.user = "";
          uni.reLaunch({ url: "/pages/login/choose" });
        },
      });
      // #endif
      // #ifndef MP-WEIXIN
      uni.clearStorage({
        success: () => {
          this.user = "";
          uni.reLaunch({ url: "/pages/login/choose" });
        },
      });
      // #endif
    },
    goManage() {
      uni.navigateTo({ url: "/pages/manage/manage" });
    },
    goPlan() {
      uni.navigateTo({ url: "/pages/plan/plan" });
    },
  },
};
</script>

<style lang="scss">
.login-box {
  margin-top: -100rpx;
  background: #fff;
  padding: 20rpx 30rpx 30rpx 30rpx;
  border-radius: 14rpx;
  box-shadow: 2px 0px 8px 0px rgba(243, 244, 246, 0.95);
}

.header {
  &__bg {
    height: 450rpx;
    background-color: #ff9ec7;
  }

  &__con {
    display: flex;
    justify-content: space-between;
    background-color: white;
    width: 90%;
    margin: -150rpx auto 0 auto;
    border-radius: 14rpx;
    padding: 20rpx 30rpx 30rpx 30rpx;
    box-shadow: 2px 0px 8px 0px rgba(243, 244, 246, 0.95);
  }

  &__avatar {
    margin-top: -50rpx;
  }
  .avatar-frame {
    padding: 10rpx;
    border: 4rpx solid #ff9ec7;
    border-radius: 200rpx;
    display: inline-block;
  }

  &__name {
    font-weight: bold;
    font-size: 34rpx;
  }

  &__line {
    margin: 15rpx 0 10rpx 0;
  }

  &__linevipdesc {
    font-size: 24rpx;
    color: $u-type-info;
    margin-left: 20rpx;
  }
}

.content {
  font-weight: bold;
  font-size: 30rpx;
  margin: 100rpx 30rpx 30rpx 30rpx;
}

.grid-box {
  margin: 0 30rpx;
  box-shadow: 2px 0px 8px 0px rgba(243, 244, 246, 0.95);
  border-radius: 14rpx;

  &__text {
    margin-top: 20rpx;
    font-size: 24rpx;
    font-weight: bold;
  }
}
</style>
