<template>
  <view class="wrap">
    <view class="header u-flex u-row-between u-col-center">
      <view class="title u-flex u-col-center">
        <u-icon name="calendar" size="34" color="#ff9ec7"></u-icon>
        <text class="title-text">用餐计划</text>
      </view>
      <view class="tips">仅可预约未来7天</view>
    </view>

    <scroll-view scroll-x class="days">
      <view
        class="day"
        v-for="(d, i) in days"
        :key="d.key"
        :class="{ active: i === dayIndex }"
        @click="selectDay(i)"
      >
        <view class="day-week">{{ d.week }}</view>
        <view class="day-date">{{ d.date }}</view>
      </view>
    </scroll-view>

    <view class="slots u-flex u-row-between">
      <view
        v-for="s in slots"
        :key="s.key"
        class="slot-btn"
        :class="{ active: s.key === slot }"
        @click="slot = s.key"
      >
        <text>{{ s.name }}</text>
      </view>
    </view>

    <view class="card">
      <view class="card-title">已选菜品</view>
      <view v-if="currentMeals.length" class="meal-list">
        <view class="meal-item" v-for="(m, idx) in currentMeals" :key="m.id">
          <image class="meal-img" :src="m.imageUrl" mode="aspectFill"></image>
          <view class="meal-name">{{ m.name }}</view>
          <view class="meal-actions u-flex u-row-between">
            <u-button :custom-style="actionBtnStyle" @click="openRemark(idx, 'cancel')">取消</u-button>
            <u-button :custom-style="actionBtnStyle" @click="openRemark(idx, 'adjust')">调整</u-button>
          </view>
        </view>
      </view>
      <view v-else class="empty">暂无菜品，点击下方按钮添加</view>
      <u-button type="primary" :custom-style="addBtnStyle" @click="openSelect"
        >从菜品库添加</u-button
      >
    </view>

    <u-popup v-model="popupShow" mode="bottom" height="80%" border-radius="14">
      <view class="popup">
        <view class="popup-title">选择菜品</view>
        <scroll-view scroll-y class="popup-list">
          <view
            class="select-item"
            v-for="it in menuList"
            :key="it._id"
            @click="toggleSelect(it)"
          >
            <view class="u-flex u-col-center">
              <image
                class="select-img"
                :src="it.imageUrl"
                mode="aspectFill"
              ></image>
              <view class="select-name">{{ it.name }}</view>
            </view>
            <u-icon
              :name="isChecked(it) ? 'checkmark' : 'plus'"
              :color="isChecked(it) ? '#ff9ec7' : '#606266'"
            ></u-icon>
          </view>
        </scroll-view>
        <u-button
          type="primary"
          :custom-style="confirmBtnStyle"
          @click="confirmSelect"
          >确定</u-button
        >
      </view>
    </u-popup>

    <u-popup v-model="remarkPopupShow" mode="center" border-radius="14" width="600rpx">
      <view class="remark">
        <view class="remark-title">{{ remarkAction === 'cancel' ? '取消备注' : '调整备注' }}</view>
        <u-input v-model="remarkText" type="textarea" placeholder="填写备注，如：不想吃辣、太腻了等" :custom-style="remarkInputStyle" />
        <u-button type="primary" :custom-style="confirmBtnStyle" @click="confirmRemark">确定</u-button>
      </view>
    </u-popup>

    <u-popup v-model="notifyPopupShow" mode="center" border-radius="14" width="640rpx">
      <view class="notify">
        <view class="notify-title">对方备注</view>
        <view class="notify-list">
          <view v-for="(n,i) in notifyList" :key="i" class="notify-item">
            <text class="notify-time">{{ n.timeText }}</text>
            <text class="notify-text">{{ n.text }}</text>
          </view>
        </view>
        <u-button type="primary" :custom-style="confirmBtnStyle" @click="ackNotifications">我知道了</u-button>
      </view>
    </u-popup>
  </view>
</template>

<script>
export default {
  data() {
    return {
      days: [],
      dayIndex: 0,
      slots: [
        { key: "breakfast", name: "早餐" },
        { key: "lunch", name: "中餐" },
        { key: "dinner", name: "晚餐" },
      ],
      slot: "breakfast",
      planDoc: null,
      menuList: [],
      popupShow: false,
      tempSelected: [],
      addBtnStyle: {
        backgroundColor: "#FFD1DC",
        color: "#303133",
        borderRadius: "24rpx",
        border: "2rpx solid #ff9ec7",
      },
      confirmBtnStyle: {
        backgroundColor: "#ff9ec7",
        color: "#fff",
        borderRadius: "24rpx",
      },
      actionBtnStyle: {
        backgroundColor: "#FFD1DC",
        color: "#303133",
        borderRadius: "20rpx",
        border: "2rpx solid #ff9ec7",
        padding: "0 24rpx",
        height: "64rpx"
      },
      remarkPopupShow: false,
      remarkText: "",
      remarkAction: "",
      remarkIndex: -1,
      remarkInputStyle: { backgroundColor: "#f3f4f6", borderRadius: "20rpx", minHeight: "140rpx", padding: "20rpx" },
      notifyPopupShow: false,
      notifyList: [],
      _timer: null
    };
  },
  computed: {
    currentDateKey() {
      return this.days[this.dayIndex] ? this.days[this.dayIndex].key : "";
    },
    currentMeals() {
      if (!this.planDoc) return [];
      return this.planDoc[this.slot] || [];
    },
    currentUser() {
      return uni.getStorageSync("currentUser") || "";
    }
  },
  onLoad() {
    this.initDays();
    this.fetchPlan();
  },
  onShow() {
    if (this._timer) clearInterval(this._timer);
    this._timer = setInterval(() => {
      this.fetchPlan(true);
    }, 5000);
  },
  onHide() {
    if (this._timer) {
      clearInterval(this._timer);
      this._timer = null;
    }
  },
  methods: {
    initDays() {
      const names = ["日", "一", "二", "三", "四", "五", "六"];
      const today = new Date();
      this.days = Array.from({ length: 7 }).map((_, i) => {
        const d = new Date(
          today.getFullYear(),
          today.getMonth(),
          today.getDate() + i,
        );
        const month = (d.getMonth() + 1).toString().padStart(2, "0");
        const date = d.getDate().toString().padStart(2, "0");
        return {
          key: `${d.getFullYear()}-${month}-${date}`,
          week: `周${names[d.getDay()]}`,
          date: `${month}-${date}`,
        };
      });
    },
    selectDay(i) {
      this.dayIndex = i;
      this.fetchPlan();
    },
    async fetchPlan(silent = false) {
      const db = uniCloud.database();
      const res = await db
        .collection("meal_plans")
        .where({ date: this.currentDateKey })
        .limit(1)
        .get();
      if (res.result.data && res.result.data.length) {
        this.planDoc = Object.assign({ notifications: [] }, res.result.data[0]);
      } else {
        this.planDoc = {
          date: this.currentDateKey,
          breakfast: [],
          lunch: [],
          dinner: [],
          notifications: []
        };
      }
      if (!silent) this.checkNotifications();
    },
    async openSelect() {
      if (!this.$requireAdmin()) return;
      const db = uniCloud.database();
      const res = await db.collection("menu").get();
      this.menuList = (res.result.data || []).map((i) => ({
        _id: i._id,
        name: i.name,
        imageUrl: i.imageUrl || "",
      }));
      this.tempSelected = [];
      this.popupShow = true;
    },
    toggleSelect(it) {
      const idx = this.tempSelected.findIndex((x) => x._id === it._id);
      if (idx >= 0) this.tempSelected.splice(idx, 1);
      else this.tempSelected.push(it);
    },
    isChecked(it) {
      return this.tempSelected.some((x) => x._id === it._id);
    },
    async confirmSelect() {
      if (!this.tempSelected.length) {
        this.popupShow = false;
        return;
      }
      const toAdd = this.tempSelected.map((x) => ({
        id: x._id,
        name: x.name,
        imageUrl: x.imageUrl,
      }));
      const merged = (this.planDoc[this.slot] || []).concat(toAdd);
      this.planDoc[this.slot] = merged;
      this.addNotification("add", toAdd.map(i => i.name).join("、"), "");
      await this.savePlan();
      this.popupShow = false;
    },
    async savePlan() {
      const db = uniCloud.database();
      const { date, breakfast = [], lunch = [], dinner = [], notifications = [] } = this.planDoc;
      const exist = await db
        .collection("meal_plans")
        .where({ date })
        .limit(1)
        .get();
      if (exist.data && exist.data.length) {
        await db.collection("meal_plans").doc(exist.data[0]._id).update({
          breakfast,
          lunch,
          dinner,
          notifications,
          updatedAt: new Date(),
        });
      } else {
        await db.collection("meal_plans").add({
          date,
          breakfast,
          lunch,
          dinner,
          notifications,
          createdAt: new Date(),
          updatedAt: new Date(),
        });
      }
      this.$u.toast("已保存");
    },
    openRemark(idx, action) {
      this.remarkIndex = idx;
      this.remarkAction = action;
      this.remarkText = "";
      this.remarkPopupShow = true;
    },
    async confirmRemark() {
      const idx = this.remarkIndex;
      if (idx < 0) {
        this.remarkPopupShow = false;
        return;
      }
      const item = this.planDoc[this.slot][idx];
      if (this.remarkAction === "cancel") {
        this.planDoc[this.slot].splice(idx, 1);
        this.addNotification("cancel", item.name, this.remarkText);
      } else {
        this.addNotification("adjust", item.name, this.remarkText);
      }
      await this.savePlan();
      this.remarkPopupShow = false;
    },
    addNotification(action, itemName, note) {
      if (!this.planDoc.notifications) this.planDoc.notifications = [];
      this.planDoc.notifications.push({
        time: Date.now(),
        actor: this.currentUser || "unknown",
        action,
        slot: this.slot,
        itemName,
        note: note || "",
        acknowledgedBy: []
      });
    },
    checkNotifications() {
      const list = (this.planDoc.notifications || []).filter(n => (n.actor !== this.currentUser) && (!n.acknowledgedBy || n.acknowledgedBy.indexOf(this.currentUser) === -1));
      if (!list.length) return;
      this.notifyList = list.map(n => {
        const d = new Date(n.time);
        const mm = (d.getMonth()+1).toString().padStart(2,'0');
        const dd = d.getDate().toString().padStart(2,'0');
        const hh = d.getHours().toString().padStart(2,'0');
        const mi = d.getMinutes().toString().padStart(2,'0');
        let actionText = n.action === 'cancel' ? '取消了' : (n.action === 'adjust' ? '调整备注' : '添加了');
        return {
          timeText: `${mm}-${dd} ${hh}:${mi}`,
          text: `${n.actor}${actionText}「${n.itemName || ''}」${n.note ? '：' + n.note : ''}`
        }
      });
      this.notifyPopupShow = true;
    },
    async ackNotifications() {
      const user = this.currentUser;
      (this.planDoc.notifications || []).forEach(n => {
        if (n.actor !== user) {
          if (!n.acknowledgedBy) n.acknowledgedBy = [];
          if (n.acknowledgedBy.indexOf(user) === -1) n.acknowledgedBy.push(user);
        }
      });
      await this.savePlan();
      this.notifyPopupShow = false;
    }
  },
};
</script>

<style lang="scss" scoped>
.wrap {
  padding: 30rpx;
}
.header {
  margin-bottom: 20rpx;
}
.title-text {
  margin-left: 12rpx;
  font-size: 34rpx;
  font-weight: bold;
}
.tips {
  color: #909399;
  font-size: 24rpx;
}
.days {
  white-space: nowrap;
  .day {
    display: inline-block;
    width: 140rpx;
    margin-right: 16rpx;
    background: #ffd1dc;
    border: 2rpx solid #ff9ec7;
    border-radius: 20rpx;
    text-align: center;
    padding: 12rpx 0;
    color: #303133;
  }
  .day.active {
    background: #ff9ec7;
    color: #fff;
  }
  .day-week {
    font-size: 24rpx;
  }
  .day-date {
    font-size: 28rpx;
    font-weight: bold;
  }
}
.slots {
  margin: 20rpx 0 10rpx 0;
  .slot-btn {
    flex: 1;
    margin-right: 16rpx;
    text-align: center;
    background: #ffd1dc;
    border: 2rpx solid #ff9ec7;
    border-radius: 24rpx;
    padding: 16rpx 0;
    color: #303133;
  }
  .slot-btn:last-child {
    margin-right: 0;
  }
  .slot-btn.active {
    background: #ff9ec7;
    color: #fff;
  }
}
.card {
  margin-top: 10rpx;
  background: #fff;
  border-radius: 14rpx;
  padding: 24rpx 30rpx 30rpx 30rpx;
  box-shadow: 2px 0px 8px 0px rgba(243, 244, 246, 0.95);
}
.card-title {
  font-size: 30rpx;
  font-weight: bold;
  margin-bottom: 10rpx;
}
.empty {
  color: #909399;
  font-size: 24rpx;
  margin: 20rpx 0;
}
.meal-list {
  display: flex;
  flex-wrap: wrap;
}
.meal-item {
  width: 32%;
  margin-right: 2%;
  margin-bottom: 16rpx;
  background: #fafafa;
  border-radius: 12rpx;
  padding: 10rpx;
  text-align: center;
}
.meal-item:nth-child(3n) {
  margin-right: 0;
}
.meal-img {
  width: 100%;
  height: 140rpx;
  border-radius: 10rpx;
}
.meal-name {
  font-size: 24rpx;
  margin-top: 8rpx;
}
.popup {
  padding: 20rpx 30rpx 30rpx 30rpx;
}
.popup-title {
  font-size: 30rpx;
  font-weight: bold;
}
.popup-list {
  height: 70vh;
  margin: 20rpx 0;
}
.select-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16rpx 0;
  border-bottom: 1px solid #f3f4f6;
}
.select-img {
  width: 120rpx;
  height: 120rpx;
  border-radius: 12rpx;
  background: #f4f4f5;
}
.select-name {
  margin-left: 20rpx;
  font-size: 28rpx;
  font-weight: 500;
}
</style>
