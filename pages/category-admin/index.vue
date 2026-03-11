<template>
  <view class="wrap">
    <view class="add-section">
      <u-input
        v-model="inputValue"
        placeholder="输入分类名称"
        @input="onInputChange"
        :custom-style="{ marginBottom: '20rpx' }"
      />
      <u-button
        type="primary"
        @click="addCategory"
        :custom-style="createBtnStyle"
        >添加分类</u-button
      >
    </view>
    <view v-if="!categories.length" class="empty">
      这里还没有分类，快去添加一个吧~
    </view>
    <view v-else class="list">
      <u-swipe-action
        v-for="item in categories"
        :key="item._id"
        :show="isEditMode"
        :options="swipeOptions"
        @click="onSwipe(item, $event)"
      >
        <view
          class="cell u-flex u-row-between u-col-center"
          @click="isEditMode && rename(item)"
        >
          <view class="u-flex u-col-center">
            <template v-if="item.icon && item.icon.indexOf('/') !== -1">
              <image :src="item.icon" class="icon"></image>
            </template>
            <template v-else>
              <text class="emoji">🍽️</text>
            </template>
            <text class="name">{{ item.name }}</text>
          </view>
          <u-icon v-if="isEditMode" name="edit-pen" color="#ff9ec7"></u-icon>
        </view>
      </u-swipe-action>
    </view>

    <view class="fab" @click="toggleEdit">
      <u-icon
        :name="isEditMode ? 'checkbox-mark' : 'setting'"
        color="#fff"
        size="40"
      ></u-icon>
      <text class="fab-text">{{ isEditMode ? "完成" : "管理" }}</text>
    </view>
  </view>
</template>

<script>
export default {
  data() {
    return {
      isEditMode: false,
      categories: [],
      inputValue: "",
      createBtnStyle: {
        backgroundColor: "#ff9ec7",
        color: "#fff",
        borderRadius: "16rpx",
      },
      swipeOptions: [
        {
          text: "重命名",
          style: { backgroundColor: "#FFD1DC", color: "#303133" },
        },
        { text: "删除", style: { backgroundColor: "#ff9ec7", color: "#fff" } },
      ],
    };
  },
  onShow() {
    this.fetchCategories();
  },
  methods: {
    // 获取分类列表
    async fetchCategories() {
      try {
        const db = uniCloud.database();
        const res = await db
          .collection("categories")
          .orderBy("createdAt", "desc")
          .get();
        this.categories = res.result.data;
      } catch (err) {
        console.error("读取分类失败", err);
      }
    },

    // 绑定输入框
    onInputChange(e) {
      this.inputValue = e.detail.value;
    },

    // 新增分类
    async addCategory() {
      if (!this.inputValue.trim()) return;

      uni.showLoading({ title: "添加中" });
      try {
        const db = uniCloud.database();
        await db.collection("categories").add({
          data: {
            name: this.inputValue,
            createdAt: db.serverDate(), // 使用服务器时间，方便排序
          },
        });
        this.inputValue = ""; // 清空输入框
        uni.hideLoading();
        uni.showToast({ title: "添加成功" });
        this.fetchCategories(); // 成功后立即刷新列表
      } catch (err) {
        uni.hideLoading();
        console.error("添加失败", err);
        uni.showModal({ title: "错误", content: "添加失败，请检查数据库权限" });
      }
    },

    toggleEdit() {
      this.isEditMode = !this.isEditMode;
      if (!this.isEditMode) {
        this.fetchCategories();
      }
    },
    async rename(item) {
      if (!this.$requireAdmin()) return;
      const modal = await new Promise((resolve) => {
        uni.showModal({
          title: "重命名",
          content: item.name,
          editable: true,
          placeholderText: "输入新名称",
          success: resolve,
        });
      });
      if (!modal.confirm) return;
      const val = (modal.content || "").trim();
      if (!val) return;
      const db = uniCloud.database();
      await db
        .collection("categories")
        .doc(item._id)
        .update({ name: val, updatedAt: new Date() });
      this.$u && this.$u.toast && this.$u.toast("已更新");
      this.fetchCategories();
    },
    async onSwipe(item, e) {
      if (!this.$requireAdmin()) return;
      const idx = e.index;
      if (idx === 0) {
        this.rename(item);
      } else if (idx === 1) {
        const ok = await new Promise((resolve) => {
          uni.showModal({
            title: "删除确认",
            content: `删除分类「${item.name}」？`,
            success: (r) => resolve(r.confirm),
          });
        });
        if (!ok) return;
        const db = uniCloud.database();
        await db.collection("categories").doc(item._id).remove();
        this.$u && this.$u.toast && this.$u.toast("已删除");
        this.fetchCategories();
      }
    },
    toggleEdit() {
      this.isEditMode = !this.isEditMode;
      if (!this.isEditMode) {
        this.fetchCategories();
      }
    },
    async rename(item) {
      if (!this.$requireAdmin()) return;
      const modal = await new Promise((resolve) => {
        uni.showModal({
          title: "重命名",
          content: item.name,
          editable: true,
          placeholderText: "输入新名称",
          success: resolve,
        });
      });
      if (!modal.confirm) return;
      const val = (modal.content || "").trim();
      if (!val) return;
      const db = uniCloud.database();
      await db
        .collection("categories")
        .doc(item._id)
        .update({ name: val, updatedAt: new Date() });
      this.$u && this.$u.toast && this.$u.toast("已更新");
      this.fetchCategories();
    },
    async onSwipe(item, e) {
      if (!this.$requireAdmin()) return;
      const idx = e.index;
      if (idx === 0) {
        this.rename(item);
      } else if (idx === 1) {
        const ok = await new Promise((resolve) => {
          uni.showModal({
            title: "删除确认",
            content: `删除分类「${item.name}」？`,
            success: (r) => resolve(r.confirm),
          });
        });
        if (!ok) return;
        const db = uniCloud.database();
        await db.collection("categories").doc(item._id).remove();
        this.$u && this.$u.toast && this.$u.toast("已删除");
        this.fetchCategories();
      }
    },
  },
};
</script>

<style lang="scss" scoped>
.wrap {
  padding: 24rpx 30rpx 100rpx 30rpx;
}
.add-section {
  margin-bottom: 30rpx;
}
.empty {
  margin-top: 60rpx;
  text-align: center;
  color: #909399;
}
.list {
}
.cell {
  background: #fff;
  border-radius: 16rpx;
  padding: 24rpx 20rpx;
  margin-bottom: 16rpx;
  box-shadow: 2px 0px 8px 0px rgba(243, 244, 246, 0.95);
}
.icon {
  width: 56rpx;
  height: 56rpx;
  border-radius: 12rpx;
  margin-right: 16rpx;
}
.emoji {
  font-size: 40rpx;
  margin-right: 16rpx;
}
.name {
  font-size: 30rpx;
  font-weight: 600;
}

.fab {
  position: fixed;
  right: 30rpx;
  bottom: 60rpx;
  background: linear-gradient(135deg, #ff9ec7, #ff76b6);
  border-radius: 100rpx;
  padding: 18rpx 26rpx;
  color: #fff;
  display: flex;
  align-items: center;
  box-shadow: 0 8rpx 20rpx rgba(255, 118, 182, 0.35);
}
.fab-text {
  margin-left: 10rpx;
  font-size: 26rpx;
}
</style>
