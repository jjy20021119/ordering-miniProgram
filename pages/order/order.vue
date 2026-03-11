<template>
  <view class="wrap">
    <view class="filters">
      <picker mode="date" :value="filterDate" @change="onDateChange">
        <view class="date-picker u-flex u-row-between u-col-center">
          <text>{{ filterDate || "选择日期" }}</text>
          <u-icon name="calendar" color="#ff9ec7"></u-icon>
        </view>
      </picker>
      <view class="search u-flex u-col-center">
        <u-input
          v-model="keyword"
          placeholder="按菜品搜索，如 排骨"
          :custom-style="searchStyle"
        />
        <u-button :custom-style="searchBtnStyle" @click="fetchList"
          >搜索</u-button
        >
      </view>
    </view>

    <view v-if="list.length" class="list">
      <view class="card" v-for="it in list" :key="it._id">
        <view class="card__header">
          <view class="tag">{{ formatSlot(it.slot) }}</view>
          <view class="date">{{ it.date }}</view>
          <u-icon name="trash" color="#ff9ec7" @click="remove(it)"></u-icon>
        </view>
        <view class="card__body">
          <image class="img" :src="it.imageUrl" mode="aspectFill"></image>
          <view class="info">
            <view class="name">{{ it.itemName }}</view>
            <view class="remark" v-if="it.remark">{{ it.remark }}</view>
          </view>
        </view>
      </view>
    </view>
    <view v-else class="empty">暂无历史记录</view>
  </view>
</template>

<script>
export default {
  data() {
    return {
      list: [],
      filterDate: "",
      keyword: "",
      searchStyle: {
        backgroundColor: "#f3f4f6",
        borderRadius: "20rpx",
        padding: "18rpx",
      },
      searchBtnStyle: {
        backgroundColor: "#ff9ec7",
        color: "#fff",
        borderRadius: "20rpx",
        marginLeft: "16rpx",
        height: "76rpx",
      },
    };
  },
  onShow() {
    this.fetchList();
  },
  methods: {
    formatSlot(s) {
      return s === "breakfast" ? "早餐" : s === "lunch" ? "中餐" : "晚餐";
    },
    onDateChange(e) {
      this.filterDate = e.detail.value;
      this.fetchList();
    },
    async fetchList() {
      const db = uniCloud.database();
      const _ = db.command;
      let where = {};
      if (this.filterDate) where.date = this.filterDate;
      if (this.keyword) where.itemName = _.regex(this.keyword, "i");
      const res = await db
        .collection("menu_history")
        .where(where)
        .orderBy("date desc")
        .get();
      this.list = res.result.data || [];
    },
    async remove(it) {
      const ok = await new Promise((resolve) => {
        uni.showModal({
          title: "删除确认",
          content: "确认删除该条历史记录吗？",
          success: (r) => resolve(r.confirm),
        });
      });
      if (!ok) return;
      const db = uniCloud.database();
      await db.collection("menu_history").doc(it._id).remove();
      this.$u && this.$u.toast && this.$u.toast("已删除");
      this.fetchList();
    },
  },
};
</script>

<style lang="scss">
.wrap {
  padding: 20rpx 30rpx 40rpx 30rpx;
}
.filters {
  background: #fff;
  border-radius: 14rpx;
  box-shadow: 2px 0px 8px 0px rgba(243, 244, 246, 0.95);
  padding: 20rpx 20rpx 10rpx 20rpx;
}
.date-picker {
  background: #ffd1dc;
  border: 2rpx solid #ff9ec7;
  border-radius: 20rpx;
  padding: 16rpx 20rpx;
}
.search {
  margin-top: 16rpx;
}
.empty {
  text-align: center;
  color: #909399;
  margin-top: 60rpx;
}

.list {
  margin-top: 20rpx;
}
.card {
  background: #fff;
  border-radius: 14rpx;
  padding: 20rpx;
  box-shadow: 2px 0px 8px 0px rgba(243, 244, 246, 0.95);
  margin-bottom: 16rpx;
}
.card__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10rpx;
}
.tag {
  background: #ff9ec7;
  color: #fff;
  border-radius: 20rpx;
  font-size: 22rpx;
  padding: 6rpx 16rpx;
}
.date {
  color: #606266;
  font-size: 24rpx;
}
.card__body {
  display: flex;
  align-items: center;
}
.img {
  width: 140rpx;
  height: 140rpx;
  border-radius: 12rpx;
  background: #f5f5f5;
}
.info {
  margin-left: 16rpx;
}
.name {
  font-size: 30rpx;
  font-weight: 600;
}
.remark {
  margin-top: 6rpx;
  color: #909399;
  font-size: 24rpx;
}
</style>
