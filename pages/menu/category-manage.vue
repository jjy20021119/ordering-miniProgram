<template>
  <view class="wrap">
    <view class="card">
      <view class="title">分类管理</view>
      <view class="desc u-type-info u-m-b-20" v-if="!list.length">
        这里还没有分类，快去添加一个吧~
      </view>
      <view class="list">
        <u-swipe-action
          v-for="(c, i) in list"
          :key="c._id"
          :show="isEditMode"
          :options="swipeOptions"
          @click="onSwipe(c, $event)"
        >
          <view
            class="item u-flex u-row-between u-col-center"
            :class="{ edit: isEditMode }"
            @click="isEditMode && rename(c)"
          >
            <view class="u-flex u-col-center">
              <template v-if="c.icon && c.icon.indexOf('/') !== -1">
                <image :src="c.icon" class="icon"></image>
              </template>
              <template v-else>
                <text class="emoji">🍽️</text>
              </template>
              <text class="name">{{ c.name }}</text>
            </view>
          </view>
        </u-swipe-action>
      </view>
      <view class="add u-flex u-row-center u-m-t-20">
        <u-button :custom-style="createBtnStyle" @click="openAdd"
          >添加分类</u-button
        >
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

    <u-popup v-model="addShow" mode="center" border-radius="14" width="620rpx">
      <view class="edit">
        <view class="edit-title">添加分类</view>
        <u-input
          v-model="addModel.name"
          placeholder="分类名称"
          :custom-style="inputStyle"
        />
        <u-input
          v-model="addModel.icon"
          placeholder="图标路径（默认粉色）"
          :custom-style="iconInputStyle"
        />
        <u-button :custom-style="createBtnStyle" @click="confirmAdd"
          >确定</u-button
        >
      </view>
    </u-popup>
  </view>
</template>

<script>
export default {
  data() {
    return {
      list: [],
      isEditMode: false, // 控制编辑状态
      addShow: false,
      addModel: { name: "", icon: "/static/icons/pink-category.png" },
      // 重命名直接调用showModal，无需popup状态
      btnStyle: {
        backgroundColor: "#FFD1DC",
        color: "#303133",
        borderRadius: "16rpx",
        border: "2rpx solid #ff9ec7",
        padding: "0 20rpx",
        height: "64rpx",
      },
      swipeOptions: [
        {
          text: "重命名",
          style: { backgroundColor: "#FFD1DC", color: "#303133" },
        },
        { text: "删除", style: { backgroundColor: "#ff9ec7", color: "#fff" } },
      ],
      delBtnStyle: {
        color: "#ff9ec7",
        borderColor: "#ff9ec7",
        borderRadius: "16rpx",
        padding: "0 20rpx",
        height: "64rpx",
      },
      createBtnStyle: {
        backgroundColor: "#ff9ec7",
        color: "#fff",
        borderRadius: "16rpx",
      },
      inputStyle: {
        backgroundColor: "#f3f4f6",
        borderRadius: "16rpx",
        padding: "16rpx",
      },
      iconInputStyle: {
        backgroundColor: "#f3f4f6",
        borderRadius: "16rpx",
        padding: "16rpx",
        width: "200rpx",
        marginLeft: "16rpx",
      },
    };
  },
  onShow() {
    this.getCategories();
  },
  methods: {
    toggleEdit() {
      this.isEditMode = !this.isEditMode;
      if (!this.isEditMode) {
        // 退出编辑时刷新列表
        this.getCategories();
      }
    },
    async getCategories() {
      try {
        const db = uniCloud.database();
        const res = await db.collection("categories").get();
        let list = res.result.data || [];
        list = list.map((item) => ({
          ...item,
          createdAt: item.createdAt || item.createTime,
        }));
        list.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
        this.list = list;
      } catch (e) {
        // 自动初始化一个默认分类，解决首次本地调试 collection/permission 未生成导致的异常
        const db = uniCloud.database();
        await db.collection("categories").add({
          name: "菜品",
          icon: "/static/icons/pink-category.png",
          createdAt: new Date(),
          updatedAt: new Date(),
        });
        const res = await db.collection("categories").get();
        let list = res.result.data || [];
        list = list.map((item) => ({
          ...item,
          createdAt: item.createdAt || item.createTime,
        }));
        list.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
        this.list = list;
        this.$u && this.$u.toast && this.$u.toast("已初始化分类");
      }
    },
    // 直接点击名称进行重命名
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
      await db.collection("categories").doc(item._id).update({
        name: val,
        updatedAt: new Date(),
      });
      this.$u && this.$u.toast && this.$u.toast("已更新");
      if (!this.isEditMode) this.getCategories();
    },
    openAdd() {
      if (!this.$requireAdmin()) {
        this.$u && this.$u.toast && this.$u.toast("请先登录 A 或 B");
        return;
      }
      this.addModel = { name: "", icon: "/static/icons/pink-category.png" };
      this.addShow = true;
    },
    async confirmAdd() {
      if (!this.addModel.name) return this.$u.toast("请输入分类名称");
      try {
        const db = uniCloud.database();
        const res = await db.collection("categories").add({
          name: this.addModel.name,
          icon: this.addModel.icon || "/static/icons/pink-category.png",
          createdAt: new Date(),
          updatedAt: new Date(),
        });
        this.addShow = false;
        this.$u.toast("已新增");
        // 验证云端数据是否存在
        if (res && res.id) {
          const verify = await db.collection("categories").doc(res.id).get();
          if (!(verify.data && verify.data.length)) {
            this.$u.toast("新增成功但未在云端找到记录，请检查schema/权限");
          }
          uni.setStorageSync("pendingSelectCategoryId", res.id);
        }
        // 跳转并触发menu页面刷新
        uni.switchTab({ url: "/pages/menu/menu" });
      } catch (e) {
        console.error("confirmAdd error", e);
        let msg = "新增失败，请检查网络或权限";
        if (e.message && e.message.indexOf("schema") !== -1) {
          msg = "schema 未同步，请到 uniCloud 控制台保存一次schema";
        } else if (e.message && e.message.indexOf("permission") !== -1) {
          msg = "权限不足，请检查集合权限设置";
        }
        this.$u && this.$u.toast && this.$u.toast(msg);
      }
    },
    async remove(row) {
      if (!this.$requireAdmin()) return;
      const ok = await new Promise((resolve) => {
        uni.showModal({
          title: "删除确认",
          content: `删除分类「${row.name}」？`,
          success: (r) => resolve(r.confirm),
        });
      });
      if (!ok) return;
      const db = uniCloud.database();
      await db.collection("categories").doc(row._id).remove();
      this.$u.toast("已删除");
      this.getCategories();
    },
    onSwipe(item, e) {
      // 0=rename,1=delete
      if (!this.$requireAdmin()) return;
      if (e.index === 0) {
        this.rename(item);
      } else if (e.index === 1) {
        this.remove(item);
      }
    },
  },
};
</script>

<style lang="scss" scoped>
.wrap {
  padding: 30rpx;
}
.card {
  background: #fff;
  border-radius: 14rpx;
  padding: 24rpx 30rpx;
  box-shadow: 2px 0px 8px 0px rgba(243, 244, 246, 0.95);
  position: relative;
}
.title {
  font-size: 34rpx;
  font-weight: bold;
}
.list .item {
  padding: 18rpx 0 18rpx 24rpx;
  border-bottom: 1px solid #f3f4f6;
  background: #ffeef2;
  border-radius: 12rpx;
  margin-bottom: 10rpx;
}
.icon {
  width: 48rpx;
  height: 48rpx;
  border-radius: 8rpx;
  margin-right: 16rpx;
}
.emoji {
  font-size: 40rpx;
  margin-right: 16rpx;
}
.name {
  font-size: 28rpx;
}
.fab {
  position: fixed;
  right: 30rpx;
  bottom: 60rpx;
  background: linear-gradient(135deg, #ff9ec7, #ff76b6);
  border-radius: 100rpx;
  padding: 10rpx 20rpx;
  display: flex;
  align-items: center;
  z-index: 1000;
}
.fab-text {
  color: #fff;
  margin-left: 8rpx;
}
.actions .u-btn {
  margin-left: 16rpx;
}
.add {
  margin-top: 10rpx;
}
.edit {
  padding: 24rpx 30rpx 30rpx 30rpx;
}
.edit-title {
  font-size: 30rpx;
  font-weight: bold;
  margin-bottom: 16rpx;
}
</style>
