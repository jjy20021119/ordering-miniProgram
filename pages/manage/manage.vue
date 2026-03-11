<template>
  <view class="wrap">
    <view class="card">
      <view class="title">新增菜品</view>
      <u-input
        v-model="form.name"
        placeholder="菜品名称"
        :custom-style="inputStyle"
      />
      <u-gap height="20"></u-gap>
      <u-input
        v-model="form.price"
        placeholder="价格（可选）"
        type="number"
        :custom-style="inputStyle"
      />
      <u-gap height="20"></u-gap>
      <u-input
        v-model="form.desc"
        type="textarea"
        placeholder="描述"
        :custom-style="textareaStyle"
      />
      <u-gap height="30"></u-gap>

      <view class="sub-title">图片</view>
      <view class="u-flex u-row-left u-col-center">
        <u-button
          type="primary"
          :custom-style="btnStyle"
          @click="chooseAndUpload"
          >选择/上传图片</u-button
        >
        <view v-if="form.imageUrl" class="preview">
          <image :src="form.imageUrl" mode="aspectFill"></image>
        </view>
      </view>
      <u-gap height="30"></u-gap>

      <view class="sub-title">所属分类</view>
      <u-cell-item
        title="选择分类"
        :value="selectedCategoryName || '请选择'"
        @click="selectShow = true"
      ></u-cell-item>
      <u-select
        v-model="selectShow"
        :list="categoryOptions"
        @confirm="onSelectCategory"
      ></u-select>
      <u-gap height="30"></u-gap>

      <view class="sub-title">教程链接</view>
      <view class="u-flex">
        <u-input
          v-model="linkInput"
          placeholder="粘贴小红书/抖音链接"
          :custom-style="inputStyle"
        />
        <u-button type="primary" :custom-style="miniBtnStyle" @click="addLink"
          >添加</u-button
        >
      </view>
      <view class="links">
        <u-tag
          v-for="(l, i) in form.videoLinks"
          :key="i"
          :text="l"
          mode="plain"
          type="primary"
          shape="circle"
          @click="removeLink(i)"
        />
      </view>

      <u-gap height="40"></u-gap>
      <u-button type="primary" :custom-style="saveBtnStyle" @click="save"
        >保存</u-button
      >
    </view>
  </view>
</template>

<script>
export default {
  data() {
    return {
      form: {
        name: "",
        price: "",
        desc: "",
        imageUrl: "",
        videoLinks: [],
      },
      selectShow: false,
      categories: [],
      selectedCategoryId: "",
      linkInput: "",
      inputStyle: {
        backgroundColor: "#f3f4f6",
        borderRadius: "20rpx",
        padding: "24rpx",
      },
      textareaStyle: {
        backgroundColor: "#f3f4f6",
        borderRadius: "20rpx",
        padding: "24rpx",
        minHeight: "160rpx",
      },
      btnStyle: {
        backgroundColor: "#ff9ec7",
        color: "#fff",
        borderRadius: "20rpx",
        marginLeft: "20rpx",
      },
      miniBtnStyle: {
        backgroundColor: "#ff9ec7",
        color: "#fff",
        borderRadius: "20rpx",
        marginLeft: "20rpx",
        padding: "0 24rpx",
        height: "72rpx",
      },
      saveBtnStyle: {
        backgroundColor: "#ff9ec7",
        color: "#fff",
        borderRadius: "20rpx",
      },
    };
  },
  computed: {
    categoryOptions() {
      return (this.categories || []).map((c) => ({
        label: `${c.icon || "🍽️"} ${c.name}`,
        value: c._id,
      }));
    },
    selectedCategoryName() {
      const c = this.categories.find((x) => x._id === this.selectedCategoryId);
      return c ? c.name : "";
    },
  },
  onShow() {
    this.fetchCategories();
  },
  methods: {
    async fetchCategories() {
      try {
        const db = uniCloud.database();
        const res = await db.collection("categories").get();
        let list = res.result.data || [];
        list = list.map((item) => ({
          ...item,
          createdAt: item.createdAt || item.createTime,
        }));
        list.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
        this.categories = list;
      } catch (e) {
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
        this.categories = list;
        this.$u && this.$u.toast && this.$u.toast("已初始化分类");
      }
    },
    onSelectCategory(e) {
      // u-select returns array of selected items
      const item = Array.isArray(e) ? e[0] : e;
      this.selectedCategoryId = item && item.value ? item.value : "";
    },
    async chooseAndUpload() {
      const chooseRes = await new Promise((resolve, reject) => {
        uni.chooseImage({
          count: 1,
          sizeType: ["compressed"],
          sourceType: ["album", "camera"],
          success: resolve,
          fail: reject,
        });
      });
      const filePath = chooseRes.tempFilePaths[0];
      const cloudPath = `menu/${Date.now()}-${Math.floor(Math.random() * 10000)}.jpg`;
      const uploadRes = await uniCloud.uploadFile({ filePath, cloudPath });
      if (uploadRes && uploadRes.fileID) {
        this.form.imageUrl = uploadRes.fileID;
        this.$u.toast("上传成功");
      }
    },
    addLink() {
      const v = (this.linkInput || "").trim();
      if (!v) return;
      this.form.videoLinks.push(v);
      this.linkInput = "";
    },
    removeLink(i) {
      this.form.videoLinks.splice(i, 1);
    },
    async save() {
      if (!this.$requireAdmin()) return;
      if (!this.form.name) {
        this.$u.toast("请输入菜品名称");
        return;
      }
      if (!this.selectedCategoryId) {
        this.$u.toast("请选择分类");
        return;
      }
      const db = uniCloud.database();
      const data = {
        name: this.form.name,
        price: this.form.price ? Number(this.form.price) : null,
        desc: this.form.desc || "",
        imageUrl: this.form.imageUrl || "",
        videoLinks: this.form.videoLinks || [],
        categoryId: this.selectedCategoryId,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      const res = await db.collection("menu").add(data);
      if (res && res.id) {
        this.$u.toast("保存成功");
        setTimeout(() => {
          uni.navigateTo({ url: `/pages/menu/detail?id=${res.id}` });
        }, 500);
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
  padding: 30rpx;
  box-shadow: 2px 0px 8px 0px rgba(243, 244, 246, 0.95);
}
.title {
  font-size: 34rpx;
  font-weight: bold;
  margin-bottom: 30rpx;
}
.sub-title {
  font-size: 28rpx;
  font-weight: bold;
  margin-bottom: 16rpx;
}
.preview {
  margin-left: 20rpx;
  image {
    width: 180rpx;
    height: 180rpx;
    border-radius: 14rpx;
  }
}
.links {
  margin-top: 20rpx;
  .u-tag {
    margin-right: 10rpx;
    margin-bottom: 10rpx;
  }
}
</style>
