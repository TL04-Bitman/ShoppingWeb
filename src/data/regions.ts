import type { LocaleText } from '@/types';

export interface RegionProvince {
  name: LocaleText;
  cities: {
    name: LocaleText;
    districts: LocaleText[];
  }[];
}

export const regions: RegionProvince[] = [
  {
    name: { zh: '北京市', en: 'Beijing' },
    cities: [
      {
        name: { zh: '北京市', en: 'Beijing' },
        districts: [
          { zh: '朝阳区', en: 'Chaoyang' },
          { zh: '海淀区', en: 'Haidian' },
          { zh: '东城区', en: 'Dongcheng' },
          { zh: '西城区', en: 'Xicheng' },
        ],
      },
    ],
  },
  {
    name: { zh: '上海市', en: 'Shanghai' },
    cities: [
      {
        name: { zh: '上海市', en: 'Shanghai' },
        districts: [
          { zh: '浦东新区', en: 'Pudong' },
          { zh: '徐汇区', en: 'Xuhui' },
          { zh: '静安区', en: 'Jing’an' },
          { zh: '长宁区', en: 'Changning' },
        ],
      },
    ],
  },
  {
    name: { zh: '广东省', en: 'Guangdong' },
    cities: [
      {
        name: { zh: '广州市', en: 'Guangzhou' },
        districts: [
          { zh: '天河区', en: 'Tianhe' },
          { zh: '越秀区', en: 'Yuexiu' },
          { zh: '海珠区', en: 'Haizhu' },
        ],
      },
      {
        name: { zh: '深圳市', en: 'Shenzhen' },
        districts: [
          { zh: '南山区', en: 'Nanshan' },
          { zh: '福田区', en: 'Futian' },
          { zh: '罗湖区', en: 'Luohu' },
        ],
      },
    ],
  },
  {
    name: { zh: '浙江省', en: 'Zhejiang' },
    cities: [
      {
        name: { zh: '杭州市', en: 'Hangzhou' },
        districts: [
          { zh: '西湖区', en: 'Xihu' },
          { zh: '滨江区', en: 'Binjiang' },
          { zh: '拱墅区', en: 'Gongshu' },
        ],
      },
      {
        name: { zh: '宁波市', en: 'Ningbo' },
        districts: [
          { zh: '鄞州区', en: 'Yinzhou' },
          { zh: '海曙区', en: 'Haishu' },
        ],
      },
    ],
  },
  {
    name: { zh: '江苏省', en: 'Jiangsu' },
    cities: [
      {
        name: { zh: '南京市', en: 'Nanjing' },
        districts: [
          { zh: '玄武区', en: 'Xuanwu' },
          { zh: '鼓楼区', en: 'Gulou' },
          { zh: '建邺区', en: 'Jianye' },
        ],
      },
      {
        name: { zh: '苏州市', en: 'Suzhou' },
        districts: [
          { zh: '姑苏区', en: 'Gusu' },
          { zh: '工业园区', en: 'Industrial Park' },
        ],
      },
    ],
  },
  {
    name: { zh: '四川省', en: 'Sichuan' },
    cities: [
      {
        name: { zh: '成都市', en: 'Chengdu' },
        districts: [
          { zh: '锦江区', en: 'Jinjiang' },
          { zh: '武侯区', en: 'Wuhou' },
          { zh: '高新区', en: 'High-tech Zone' },
        ],
      },
      {
        name: { zh: '绵阳市', en: 'Mianyang' },
        districts: [
          { zh: '涪城区', en: 'Fucheng' },
          { zh: '游仙区', en: 'Youxian' },
        ],
      },
    ],
  },
  {
    name: { zh: '湖北省', en: 'Hubei' },
    cities: [
      {
        name: { zh: '武汉市', en: 'Wuhan' },
        districts: [
          { zh: '武昌区', en: 'Wuchang' },
          { zh: '洪山区', en: 'Hongshan' },
          { zh: '江汉区', en: 'Jianghan' },
        ],
      },
      {
        name: { zh: '宜昌市', en: 'Yichang' },
        districts: [
          { zh: '西陵区', en: 'Xiling' },
          { zh: '伍家岗区', en: 'Wujiagang' },
        ],
      },
    ],
  },
];
