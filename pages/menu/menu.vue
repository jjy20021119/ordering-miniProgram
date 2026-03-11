<template>
  <view class="u-wrap">
    <!-- top pure color -->
    <view class="top-pink"></view>

    <!-- menu start -->
    <view class="u-menu-wrap">
      <scroll-view
        scroll-y
        scroll-with-animation
        class="u-tab-view menu-scroll-view"
        :scroll-top="scrollTop"
        :show-scrollbar="false"
        enhanced
      >
        <view
          v-for="(item, index) in categoriesWithManage"
          :key="item._id || item.name"
          class="u-tab-item"
          :class="[currentCatIndex == index ? 'u-tab-item-active' : '']"
          @tap.stop="switchCategory(index)"
        >
          <template v-if="item.icon && item.icon.indexOf('/') !== -1">
            <image
              :src="item.icon"
              style="
                width: 60rpx;
                height: 60rpx;
                border-radius: 12rpx;
                margin-bottom: 8rpx;
              "
            ></image>
          </template>
          <template v-else>
            <text class="cat-emoji">{{ item.icon || "🍽️" }}</text>
          </template>
          <text class="tabMenu-name">{{ item.name }}</text>
        </view>
        <u-gap height="300" bg-color="#FFFFFF"></u-gap>
      </scroll-view>
      <!-- right content：根据分类显示云端菜品 -->
      <scroll-view scroll-y class="right-box" :show-scrollbar="false" enhanced>
        <view class="right-box__swiper">
          <u-swiper :list="bannerList" :height="180"></u-swiper>
        </view>
        <view class="page-view">
          <view class="class-item">
            <view
              class="class-item-box"
              v-for="(m, idx) in filteredMenus"
              :key="m.id"
            >
              <image
                class="item-menu-image"
                :src="m.icon"
                mode="aspectFill"
              ></image>
              <view class="item-menu-name">
                <text class="item-menu-name__name">{{ m.name }}</text>
                <view class="item-menu-name__desc u-line-2">
                  {{ m.desc }}
                </view>
                <view class="item-menu-price">
                  <view class="item-menu-price__color">
                    <text class="item-menu-price__text">￥</text>
                    {{ m.price }}
                  </view>
                  <view>
                    <u-number-box
                      :min="0"
                      :max="100"
                      disabled-input
                      v-model="m.value"
                      :long-press="false"
                      color="#fff"
                      @plus="plusMenu(m)"
                      @minus="minusMenu(m)"
                    ></u-number-box>
                  </view>
                </view>
              </view>
            </view>
          </view>
        </view>
        <u-gap height="200" bg-color="#FAFAFA"></u-gap>
      </scroll-view>
    </view>
    <!-- menu end -->

    <!-- bottom start-->
    <view class="u-bottom">
      <view class="u-bottom__wrap" @click="MenuPopup">
        <view class="u-bottom__bags">
          <u-badge :count="menuNum" type="error" :offset="[-5, -10]"></u-badge>
          <u-icon name="/static/menu/bags.png" size="50"></u-icon>
        </view>
        <view class="u-bottom__price">
          <text>￥</text>
          {{ Math.abs(menuPrice) === 0 ? "0.00" : menuPrice.toFixed(2) }}
        </view>
        <view class="u-bottom__nums">共 {{ menuNum }} 件商品</view>
      </view>
      <view class="u-bottom__place" @click="settlement"> 去结算 </view>
    </view>
    <!-- bottom start -->

    <!-- popup start -->
    <u-popup v-model="PopupShow" mode="bottom" height="70%" border-radius="14">
      <view class="popup-wrap">
        <!-- clearshoppingCar -->
        <view class="emptyShop" @click="clickEmptyShop">
          <u-icon name="trash" class="emptyShop__icon"></u-icon>清空购物车
        </view>
        <u-gap height="80"></u-gap>
        <!-- menulist -->
        <view class="menulist" v-for="(item, index) in SelectMenu" :key="index">
          <image
            class="item-menu-images"
            :src="item.icon"
            mode="aspectFill"
          ></image>
          <view class="item-menu-name">
            <text class="item-menu-name__name">{{ item.name }}</text>
            <view class="item-menu-name__desc">
              {{ item.desc }}
            </view>
            <view class="item-menu-price">
              <view class="item-menu-price__color">
                <text class="item-menu-price__text">￥</text>
                {{ item.price }}
              </view>
              <view>
                <u-number-box
                  :min="0"
                  :max="100"
                  disabled-input
                  v-model="item.value"
                  :long-press="false"
                  color="#fff"
                  @plus="plusMenu(item)"
                  @minus="minusMenu(item)"
                ></u-number-box>
              </view>
            </view>
          </view>
        </view>
      </view>
    </u-popup>
    <!-- popup end -->
  </view>
</template>

<script>
import menuList from "@/common/menu.js";
export default {
  data() {
    return {
      PopupShow: false,
      tabbar: menuList, // 兼容旧数据结构（可逐步弃用）
      scrollTop: 0,
      current: 0, // 原有右侧内部tab
      menuHeight: 0,
      menuItemHeight: 0,
      menuNum: 0,
      menuPrice: 0,
      SelectMenu: [],
      // 分类（来自云端）
      categories: [],
      currentCatIndex: 0,
      pendingCatId: "",
      // 云端菜品
      menus: [],
      subCurrent: 0,
      // bannerList
      bannerList: [
        "/static/menu/banner-1.jpg",
        "/static/menu/banner-2.jpg",
        "/static/menu/banner-3.jpg",
      ],
    };
  },
  onUnload() {
    // init
    this.clickEmptyShop();
  },
  onShow() {
    this.subCurrent = uni.getStorageSync("subCurrent") || 0;
    this.pendingCatId = uni.getStorageSync("pendingSelectCategoryId") || "";
    this.getCategories();
    this.loadMenus();
  },
  computed: {
    categoriesWithManage() {
      const end = [{ name: "分类管理", icon: "🛠️", _manage: true }];
      return [...this.categories, ...end];
    },
    currentCategoryId() {
      const c = this.categories[this.currentCatIndex];
      return c ? c._id : "";
    },
    filteredMenus() {
      const catId = this.currentCategoryId;
      if (!catId) return [];
      return (this.menus || []).filter((m) => m.categoryId === catId);
    },
  },
  methods: {
    // 加载分类（若空则初始化默认分类）
    async getCategories() {
      try {
        // 清理本地缓存
        uni.removeStorageSync("categoriesCache");
        console.log("menu.vue getCategories: fetching from cloud");
        const db = uniCloud.database();
        const res = await db.collection("categories").get();
        let list = res.result.data || [];
        list = list.map((item) => ({
          ...item,
          createdAt: item.createdAt || item.createTime,
        }));
        list.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
        if (!list.length) {
          list = await this.ensureDefaultCategories(db);
        }
        this.categories = list.map((it) => ({
          name: it.name,
          icon: it.icon || "",
          _id: it._id,
        }));
        console.log("categories set", this.categories);
        if (this.pendingCatId) {
          const idx = this.categories.findIndex(
            (c) => c._id === this.pendingCatId,
          );
          if (idx >= 0) this.currentCatIndex = idx;
          uni.removeStorageSync("pendingSelectCategoryId");
          this.pendingCatId = "";
        }
      } catch (e) {
        console.error("menu.vue getCategories error", e);
    /*    const db = uniCloud.database();
        const list = await this.ensureDefaultCategories(db);
        this.categories = list.map((it) => ({
          name: it.name,
          icon: it.icon || "",
          _id: it._id,
        })); */
      }
    },
    async loadMenus() {
      const db = uniCloud.database();
      const res = await db.collection("menu").get();
      // 适配数据为页面所需结构
      this.menus = (res.result.data || []).map((d) => ({
        id: d._id,
        name: d.name,
        desc: d.desc || "",
        price: d.price || 0,
        icon: d.imageUrl || "",
        value: 0,
        categoryId: d.categoryId || "",
      }));
    },
    async ensureDefaultCategories(db) {
      const defaults = [
        { name: "菜品", icon: "/static/icons/pink-category.png" },
        { name: "甜点", icon: "/static/icons/pink-category.png" },
        { name: "水果", icon: "/static/icons/pink-category.png" },
        { name: "零食", icon: "/static/icons/pink-category.png" },
        { name: "饮品", icon: "/static/icons/pink-category.png" },
        { name: "按摩", icon: "/static/icons/pink-category.png" },
      ];
      await Promise.all(
        defaults.map((d) =>
          db
            .collection("categories")
            .add({ ...d, createdAt: new Date(), updatedAt: new Date() }),
        ),
      );
      const res = await db.collection("categories").get();
      let list = res.result.data || [];
      list = list.map((item) => ({
        ...item,
        createdAt: item.createdAt || item.createTime,
      }));
      list.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
      return list;
    },
    switchCategory(index) {
      const item = this.categoriesWithManage[index];
      if (item && item._manage) {
        this.goCategoryManage();
        return;
      }
      this.currentCatIndex = index;
    },
    goCategoryManage() {
      if (!this.$requireAdmin()) return;
      uni.navigateTo({ url: "/pages/menu/category-manage" });
    },
    // addvariety
    plusMenu(param) {
      this.menuNum++;
      this.menuPrice += Number(param.price);

      let found = this.SelectMenu.find((product) => product.id == param.id);
      if (!found) {
        this.SelectMenu.push(param);
      }
    },
    // deletevariety
    minusMenu(param) {
      let product = this.SelectMenu.find((product) => product.id == param.id);
      if (product) {
        this.menuNum--;
        this.menuPrice -= Number(product.price);
      }
    },
    // goSettle
    settlement() {
      if (this.menuNum != 0 && this.menuPrice != 0) {
        // init
        this.SelectMenu = this.SelectMenu.filter((item) => item.value !== 0);
        let key = {
          order: this.SelectMenu,
          menuPrice: this.menuPrice,
          menuNum: this.menuNum,
        };
        uni.setStorage({
          key: "dishData",
          data: key,
          success: () => {
            uni.navigateTo({
              url:
                "/subPack/index/indexSettlement?subCurrent=" + this.subCurrent,
            });
          },
        });
      }
    },
    // clearshoppingCar
    clickEmptyShop() {
      // menuNuminit
      this.SelectMenu.forEach((food) => {
        food.value = 0;
      });
      //init
      this.SelectMenu = [];
      this.PopupShow = false;
      this.menuNum = 0;
      this.menuPrice = 0;
    },
    // popup
    MenuPopup() {
      if (this.menuNum != 0 && this.menuPrice != 0) {
        this.PopupShow = true;
        // init
        this.SelectMenu = this.SelectMenu.filter((item) => item.value !== 0);
      }
    },
    // clickLstMenuTabs
    async swichMenu(index) {
      if (index == this.current) return;
      this.current = index;
      if (this.menuHeight == 0 || this.menuItemHeight == 0) {
        await this.getElRect("menu-scroll-view", "menuHeight");
        await this.getElRect("u-tab-item", "menuItemHeight");
      }
      this.scrollTop =
        index * this.menuItemHeight +
        this.menuItemHeight / 2 -
        this.menuHeight / 2;
    },
    getElRect(elClass, dataVal) {
      new Promise((resolve, reject) => {
        const query = uni.createSelectorQuery().in(this);
        query
          .select("." + elClass)
          .fields(
            {
              size: true,
            },
            (res) => {
              if (!res) {
                setTimeout(() => {
                  this.getElRect(elClass);
                }, 10);
                return;
              }
              this[dataVal] = res.height;
            },
          )
          .exec();
      });
    },
  },
};
</script>

<style lang="scss" scoped>
.u-wrap {
  height: calc(100vh);
  /* #ifdef H5 */
  height: calc(100vh - var(--window-top));
  /* #endif */
  display: flex;
  flex-direction: column;
}

.top-pink {
  height: 140rpx;
  background-color: #ff9ec7;
}

.menuimg {
  margin-bottom: 10rpx;
}

.logo {
  margin: -80rpx 0 15rpx 50rpx;

  image {
    width: 120rpx;
    height: 120rpx;
    border-radius: 50%;
    border: 20rpx solid #fff;
  }
}

.u-menu-wrap {
  flex: 1;
  display: flex;
  overflow: hidden;
}

.u-tab-view {
  width: 200rpx;
  height: 100%;
  background-color: #ffffff;
}

.tabMenu-name {
  text-align: center;
  padding: 0 10rpx;
}

.u-tab-item {
  height: 160rpx;
  background: #ffd1dc;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  font-size: 22rpx;
  font-weight: 600;
  color: #303133;
  font-weight: 400;
  line-height: 1;
}

.u-tab-item-active {
  position: relative;
  color: #fff;
  font-size: 22rpx;
  font-weight: 600;
  background: #ff9ec7;
}

.cat-emoji {
  font-size: 42rpx;
  margin-bottom: 8rpx;
}

.u-tab-view {
  height: 100%;
}

.right-box {
  background-color: #fafafa;

  &__swiper {
    margin: 0 30rpx;
  }
}

.item-title {
  font-size: 22rpx;
  color: $u-main-color;
  font-weight: bold;
  padding: 16rpx 16rpx 0 16rpx;
}

.page-view {
  padding: 16rpx;
}

.class-item {
  margin-bottom: 30rpx;
  padding: 16rpx;
  border-radius: 8rpx;
}

.class-item-box {
  display: flex;
  background-color: white;
  padding: 20rpx;
  margin-bottom: 20rpx;
  box-shadow: 2px 0px 8px 0px rgba(244, 244, 245, 0.75);
  border-radius: 14rpx;
}

.item-menu-name {
  display: flex;
  flex-direction: column;
  margin-left: 20rpx;
  width: 100%;

  &__name {
    font-weight: bold;
    font-size: 30rpx;
  }

  &__desc {
    margin: 20rpx 0;
    font-size: 20rpx;
    color: $u-type-info;
  }
}

.item-menu-price {
  display: flex;
  justify-content: space-between;

  &__color {
    font-weight: bold;
    font-size: 36rpx;
    color: #ff9ec7;
  }

  &__text {
    font-size: 22rpx;
  }
}

.item-menu-image {
  width: 50%;
  height: 160rpx;
  border-radius: 20rpx;
}

.item-menu-images {
  width: 30%;
  height: 130rpx;
  border-radius: 20rpx;
}

.u-bottom {
  position: fixed;
  z-index: 7777;
  /* #ifdef MP-WEIXIN */
  bottom: 30rpx;
  /* #endif */
  /* #ifdef H5 */
  bottom: 130rpx;
  /* #endif */
  width: 92%;
  left: 0;
  right: 0;
  margin: 0 auto;
  display: flex;
  box-shadow: 2px 0px 8px 0px rgba(200, 201, 204, 0.75);
  border-radius: 14rpx;
  background-color: white;

  &__bags {
    position: relative;
    // display: flex;
    // flex-direction: column;
    // justify-content: space-around;
    // border: 1px solid #f00;
  }

  &__price {
    font-weight: bold;
    font-size: 40rpx;
    margin-left: 20rpx;

    text {
      font-size: 24rpx;
    }
  }

  &__nums {
    border-left: 1px solid #303133;
    font-size: 24rpx;
    margin-left: 20rpx;
    padding-left: 20rpx;
    font-weight: bold;
  }

  &__wrap,
  &__place {
    display: flex;
    color: #303133;
  }

  &__wrap {
    width: 70%;
    padding: 20rpx 0 20rpx 30rpx;
    align-items: center;
  }

  &__place {
    background-color: #ff9ec7;
    width: 30%;
    text-align: center;
    flex-direction: column;
    justify-content: center;
    font-size: 32rpx;
    font-weight: bold;
    color: white;
    border-top-right-radius: 14rpx;
    border-bottom-right-radius: 14rpx;
  }
}

.popup-wrap {
  margin: 20rpx 30rpx 0 30rpx;
  padding-bottom: 30rpx;
}

.emptyShop {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  background-color: #fff;
  color: $u-type-info;
  font-size: 24rpx;
  border-bottom: 1px solid #f3f4f6;
  z-index: 2;
  padding: 20rpx;
  display: flex;
  justify-content: flex-end;

  &__icon {
    margin-right: 20rpx;
  }
}

.menulist {
  display: flex;
  margin-bottom: 30rpx;
}
</style>
