<template>
  <div id="bottomBox">
    <div class="cesium" id="cesiumContainer"></div>
    <div class="buttonBox">
      <button class="btn" @click="moveToCompany()">先点移动至公司</button>
      <div class="explain">Entity API 和 Primitive API都可以对实体进行增删改查等操作， 具体区别请查看README.md</div>
    </div>
    <div class="buttonBox secondLine">
      <div class="explain">所有实体点击可测试隐藏方法，并在控制台log相关数据</div>
    </div>
    <div class="buttonBox thirdRow">
      <button class="btn" @click="Entity.addRedLine(viewer)">添加线</button>
      <button class="btn" @click="Entity.addPoint(viewer)">添加点</button>
      <button class="btn" @click="Entity.addFace(viewer)">添加面</button>
      <button class="btn" @click="Entity.surfaceWithHoles(viewer)">添加带洞的面</button>
      <button class="btn" @click="Entity.addBillboard(viewer)">添加广告牌</button>
      <div class="explain">Entity API：高级API，使用简单，自动管理很多细节，适合快速开发和原型制作</div>
    </div>
    <div class="buttonBox fourthLine">
      <button class="btn" @click="addPrimitiveItem()">添加Primitive实体demo</button>
      <button class="btn" @click="addLabeledPoint()">先添加Primitive实体</button>
      <button class="btn" @click="changePrimitiveColor()">然后改变Primitive point颜色</button>
      <button class="btn" @click="hideObject('板面')">隐藏板面</button>
      <button class="btn" @click="showObject('板面')">显示板面</button>
      <div class="explain">Primitive API：底层API，性能更好，控制更精细，适合大量数据和复杂场景</div>
    </div>
    <div class="buttonBox fifthLine">
      <button class="btn green" @click="loadTopoJson.loadTopoJsonData(viewer, appStore.cesiumData)">添加TopoJson</button>
      <button class="btn green" @click="loadGeojson.loadGeojson(viewer, appStore.cesiumData)">添加测试数据面图层Geojson</button>
      <button class="btn green" @click="appStore.cesiumData.hideByMapName('测试数据面图层Geojson')">隐藏测试数据面图层Geojson</button>
      <button class="btn green" @click="appStore.cesiumData.showByMapName('测试数据面图层Geojson')">显示测试数据面图层Geojson</button>
      <button class="btn green" @click="loadGeojson.initCbzValue(viewer, appStore.cesiumData)">添加测试数据点图层Geojson</button>
      <button class="btn green" @click="appStore.cesiumData.removeByMapName('测试数据点图层Geojson')">删除测试数据点图层Geojson</button>
      <div class="explain">添加数据图层</div>
    </div>
  </div>
</template>

<script setup>
import {onMounted, onUnmounted, ref} from "vue"
import * as Cesium from "cesium"
import * as Entity from './Entity'
import * as Primitive from './Primitive'
import * as loadTopoJson from './loadTopoJson'
import * as loadGeojson from './loadGeojson'
import {initClickEvent} from './clickEvent'
import image from '../../public/banmian.jpg'
import appPinia from "../stores/counter"

const appStore = appPinia()

//位置坐标
const clickedPosition = ref({
  longitude: 118.17404844118202,
  latitude: 39.68471998248957,
  height: 0
})

let viewer
Cesium.Ion.defaultAccessToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJqdGkiOiJkYjU5YjAzYy1iOTllLTRjNzYtOTE5MC05YmUyNGJiYTBjMmYiLCJpZCI6MzI1OTU1LCJpYXQiOjE3NTM2NzMzNDJ9.Eay2pcYKJRnSbBYA1JcdIKTcyudBIoeLD96NAfb7SaY'

//加载地图图层
const addMap = async () => {
  //天地图地图
  // let label = viewer.imageryLayers.addImageryProvider(
  //     new Cesium.WebMapTileServiceImageryProvider({
  //       url: "http://t0.tianditu.com/cia_w/wmts?service=wmts&request=GetTile&version=1.0.0&LAYER=cia&tileMatrixSet=w&TileMatrix={TileMatrix}&TileRow={TileRow}&TileCol={TileCol}&style=default.jpg"+"&tk="+"b81381195ecc0f9534210d538141acc0",
  //       layer: "tdtAnnoLayer",
  //       style: "default",
  //       maximumLevel: 18, //天地图的最大缩放级别
  //       format: "image/jpeg",
  //       tileMatrixSetID: "GoogleMapsCompatible",
  //       show: true,
  //     })
  // )

  //arcgis地图
  const esri = await Cesium.ArcGisMapServerImageryProvider.fromUrl(
      'https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer'
  )
  // 加载ArcGis地图
  viewer.imageryLayers.addImageryProvider(esri)
}

//设置初始位置
const moveToCompany = async () => {
  viewer.camera.setView({
    destination: Cesium.Cartesian3.fromDegrees(
        clickedPosition.value.longitude,
        clickedPosition.value.latitude,
        clickedPosition.value.height + 500 // 默认抬高500米
    ),
    orientation: {
      heading: Cesium.Math.toRadians(1000),
      pitch: Cesium.Math.toRadians(-90),
      roll: Cesium.Math.toRadians(-10)
    },
    duration: 2 // 2秒飞行过渡
  });
};

//添加Primitive实体demo
const addPrimitiveItem = () => {
  //可以使用Cesium.Color.fromCssColorString('#ffcc12')把十六进制颜色转换成Cesium.Color格式,withAlpha(0.5)是用来设置透明度

  // 多边形
  appStore.cesiumData.add({
    id: 'face1',
    name: '多边形',
    type: 'polygon',
    positions: Cesium.Cartesian3.fromDegreesArray(
        [
          118.17346865336506, 39.682855651437485,
          118.17347351330791, 39.6834112324404,
          118.17402407352627, 39.68341100090057,
          118.1740258765405, 39.682859186692035,
        ]
    ),
    hole:
        Cesium.Cartesian3.fromDegreesArray([
          118.17380869973353, 39.68299316953851,
          118.17380869931779, 39.68323698223813,
          118.1739601634935, 39.68309313283769,
        ]),
    style: {
      height: 0,
      extrudedHeight: 10,
      color: Cesium.Color.fromCssColorString('#0883d8').withAlpha(0.5),
    },
    label: {
      text: 'Primitive多边形',
      font: '20pt sans-serif',
    }
  });
  // 添加带标签的Billboard广告牌
  appStore.cesiumData.add({
    id: 'city_marker',
    name: '板面',
    type: 'billboard',
    position: Cesium.Cartesian3.fromDegrees(118.17144028870223, 39.68444723733022),
    imageUrl: image,
    width: 40,
    height: 40,
    color: Cesium.Color.WHITE,
    scale: 1.0,
    label: {
      text: '板面',
      font: 'bold 14px sans-serif',
      fillColor: Cesium.Color.WHITE,
      outlineColor: Cesium.Color.BLACK,
      outlineWidth: 2,
      pixelOffset: new Cesium.Cartesian2(-20, -30),
      showBackground: true,
      backgroundColor: new Cesium.Color(0.1, 0.1, 0.1, 0.7)
    }
  });
  //添加点
  appStore.cesiumData.add({
    id: 'home',
    name: '家',
    type: 'point',
    positions: [Cesium.Cartesian3.fromDegrees(118.17654874799854, 39.675909605074146)],
    style: {color: Cesium.Color.YELLOW, pixelSize: 20},
    label: {
      text: '家',
      pixelOffset: new Cesium.Cartesian2(-5, -20),
    }
  });
  //添加线
  appStore.cesiumData.add({
    id: 'route1',
    name: '吃面',
    type: 'polyline',
    positions: Cesium.Cartesian3.fromDegreesArray([
      118.17447601811381, 39.68464275258653,
      118.17465741446611, 39.68463703115229,
      118.17467962095387, 39.68397630189585,
      118.17116648370309, 39.68397056860538,
      118.1711590726341, 39.68445395778908,
      118.1712812371255, 39.68445681938302,
    ]),
    style: {
      // color: Cesium.Color.YELLOW, //单一颜色
      //渐变颜色
      color: [
        Cesium.Color.RED,    // 起点红色
        Cesium.Color.YELLOW, // 中间黄色
        Cesium.Color.GREEN   // 终点绿色
      ],
      width: 10,
      glowPower: 0.3,
      translucency: 0.3,
    }
  });
}

//init地图
const initMap = async () => {
  const cesiumConfig = {
    // 主页按钮
    homeButton: true,
    // 场景模式选择器
    sceneModePicker: true,
    // 全屏按钮
    fullscreenButton: true,
    // 是否显示点击要素之后显示的信息
    infoBox: false,
    // 要素选中框
    selectionIndicator: false,
    // 影像切换
    baseLayerPicker: true,
    // 启用了阴影效果
    shadows: true,
    // 启用动画
    shouldAnimate: true,
    // 是否显示动画控件
    animation: true,
    // 是否显示时间线控件
    timeline: true,
    // 是否显示地名查找控件
    geocoder: true,
    // 是否显示帮助信息控件
    navigationHelpButton: true,
    contextOptions: {
      contextType: 2, // Webgl2:2 ; WebGPU:3
    },

    // terrainProvider: await Cesium.CesiumTerrainProvider.fromIonAssetId(1, {
    //   // 可以增加法线，用于提高光照效果
    //   requestVertexNormals: true,
    //   // 可以增加水面特效
    //   requestWaterMask: true
    // }),

    // 版权信息
    creditContainer: document.createElement('div'),
  }
  viewer = await new Cesium.Viewer('cesiumContainer', cesiumConfig)

  // 启用地形补偿 打开地形补偿后，clickEvent.addRedLine.polyline.clampToGround(贴地) 要设置成true
  // viewer.scene.globe.depthTestAgainstTerrain = true;


  //加载地图之后要进行的操作
  await addMap()

  /*
   * ***Primitive API******
   * */
  appStore.cesiumData = new Primitive.UltimatePrimitiveManager(viewer) //建立仓库，方便其他地方使用

  initClickEvent(viewer, appStore.cesiumData)//绑定点击事件
}

//添加Primitive实体
const addLabeledPoint = () => {
  appStore.cesiumData.add({
    id: new Date().getTime(),
    name: '对面公司',
    type: 'point',
    positions: [Cesium.Cartesian3.fromDegrees(118.17556810403481, 39.68476287590177)],
    style: {color: Cesium.Color.YELLOW, pixelSize: 20},
    label: {
      text: '对面公司',
      pixelOffset: new Cesium.Cartesian2(-5, -20),
    }
  });
}

//改变Primitive point颜色
const changePrimitiveColor = () => {
  let color = Cesium.Color.RED
  let object = appStore.cesiumData.getByName('对面公司')
  if (object && object.length > 0) {
    for (let item of object) {
      item.primitive.color = color;
      item.primitive.fillColor = color;
    }
  }
}

//隐藏Primitive
const hideObject = name => {
  appStore.cesiumData.hideByName(name)
}

//显示Primitive
const showObject = name => {
  appStore.cesiumData.showByName(name)
}

onMounted(() => {
  initMap();
})
onUnmounted(() => {
  appStore.cesiumData.destroyManager()
  if (viewer && !viewer.isDestroyed()) {
    viewer.destroy()
  }
});
</script>

<style scoped lang="less">
#bottomBox {
  width: 100%;
  height: 100%;
  position: fixed;
  left: 0;
  top: 0;

  #cesiumContainer {
    width: 100%;
    height: 100vh;
    position: absolute;
    left: 0;
    top: 0;
    z-index: 9;
  }

  .buttonBox {
    position: absolute;
    left: 0;
    top: 0;
    padding: 24px;
    z-index: 99;
    display: flex;
    align-items: center;

    .btn {
      padding: 8px;
      margin: 0 12px;
      font-size: 14px;
      background-color: #4d6bfe;
      color: #fff;
      &.green{
        background-color: green;
      }
      &.margin_right_24{
        margin-right: 24px;
      }
    }
    .explain{
      color: #fff;
      font-size: 16px;
    }
    &.secondLine{
      top: 60px;
    }
    &.thirdRow{
      top: 120px;
    }
    &.fourthLine{
      top: 180px;
    }
    &.fifthLine{
      top: 240px;
    }
  }
}
</style>
