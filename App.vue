<script>
	export default {
		onLaunch: function() {
			try {
				const user = uni.getStorageSync('currentUser');
				if (!user) {
					uni.reLaunch({ url: '/pages/login/choose' });
				}
			} catch (e) {}
		},
		onShow: function() {
			console.log('App Show')
		},
		onHide: function() {
			console.log('App Hide')
		},
		onUnload() {
			uni.removeStorageSync('subCurrent');
		}
	}
</script>

<style lang="scss">
	/*每个页面公共css */
	@import "uview-ui/index.scss";
	
	/* 全局字体与基础风格 */
	page, view, text, button, input, textarea {
		font-family: "PingFang SC", "HarmonyOS Sans", "Microsoft YaHei", "Helvetica Neue", Arial, "Hiragino Sans GB", sans-serif;
	}
	
	/* 统一圆角视觉倾向 */
	image, .u-card, .u-grid, .u-cell, .u-tag, .u-popup, .u-progress, .u-avatar, .u-image {
		border-radius: 16rpx;
	}
	
	/* 粉色系交互强调 */
	.u-primary, .u-link {
		color: #ff9ec7;
	}
</style>
