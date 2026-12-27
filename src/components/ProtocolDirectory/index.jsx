import React, {useState} from 'react';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import catalog from './catalog.json';
import styles from './styles.module.css';

// Keep the industry order and use case labels in sync with the Resource Center.
const industries = {
  工业制造: 'Manufacturing',
  电力能源: 'Power and energy',
  新能源: 'New energy',
  水利环保: 'Water and environment',
  楼宇园区: 'Buildings and campuses',
  智能家居: 'Smart homes',
  安防消防: 'Security and fire safety',
  公用事业: 'Utilities',
  交通运输: 'Transportation',
  机器人: 'Robotics',
  无线设备: 'Wireless devices',
  通用接入: 'General connectivity',
};

const scenes = {
  PLC采集: 'PLC data collection',
  机床监测: 'Machine tool monitoring',
  产线监测: 'Production line monitoring',
  仪表采集: 'Instrument readings',
  传感器采集: 'Sensor readings',
  电表抄表: 'Electricity metering',
  住户用电: 'Household electricity',
  电网监测: 'Power grid monitoring',
  能耗监测: 'Energy monitoring',
  需求响应: 'Demand response',
  充电桩监测: 'EV charger monitoring',
  光伏发电: 'Solar power',
  逆变器监测: 'Inverter monitoring',
  水文监测: 'Hydrological monitoring',
  气象监测: 'Weather monitoring',
  污染源监测: 'Pollution source monitoring',
  野外通信: 'Field communications',
  空调监控: 'HVAC monitoring',
  智能照明: 'Smart lighting',
  水表抄表: 'Water metering',
  园区抄表: 'Campus metering',
  温湿度监测: 'Temperature and humidity',
  环境监测: 'Environmental monitoring',
  机房监控: 'Server room monitoring',
  室内定位: 'Indoor positioning',
  家居设备接入: 'Home devices',
  家居空调监测: 'Home AC monitoring',
  语音交互: 'Voice interaction',
  视频监控: 'Video surveillance',
  消防报警: 'Fire alarms',
  燃气账户: 'Gas accounts',
  车辆定位: 'Vehicle tracking',
  车载视频: 'In-vehicle video',
  车辆状态监测: 'Vehicle status',
  船舶导航: 'Marine navigation',
  移动机器人: 'Mobile robots',
  无人机监测: 'Drone monitoring',
  机器人状态监测: 'Robot status',
  蓝牙采集: 'Bluetooth data collection',
  无线组网监测: 'Wireless network monitoring',
  低功耗终端: 'Low-power devices',
  设备数据上报: 'Device reporting',
  自定义报文: 'Custom messages',
  运营商平台接入: 'Carrier IoT platforms',
};

const aliases = {
  工业制造: '工厂 车间 工业自动化 factory',
  机床监测: '数控 CNC',
  电表抄表: '用电量 电能表 远程抄表',
  水表抄表: '用水量 远程抄表',
  水文监测: '水务 水文站',
  污染源监测: '环保监测 环境监测',
  空调监控: '暖通 楼宇自控',
  视频监控: '摄像头 摄像机 camera',
  交通运输: '车联网',
  移动机器人: 'AGV AMR',
};

const uses = catalog.flatMap(row => row.uses);
const industryNames = Object.keys(industries).filter(name => uses.some(([i]) => i === name));

function scenesFor(industry) {
  return Object.keys(scenes).filter(name =>
    uses.some(([i, s]) => (!industry || industry === i) && name === s),
  );
}

function normalize(text) {
  return text.toLowerCase().replace(/[\s./_-]+/g, '');
}

const entries = catalog.map(row => ({
  ...row,
  keywords: [
    row.id, ...row.name, ...row.summary,
    ...(row.docs ?? []).flatMap(([, zh, en]) => [zh, en]),
    ...row.uses.flatMap(([i, s]) => [i, industries[i], aliases[i], s, scenes[s], aliases[s]]),
  ].filter(Boolean).map(normalize).join(' '),
}));

export default function ProtocolDirectory() {
  const {i18n} = useDocusaurusContext();
  const zh = i18n.currentLocale.startsWith('zh');
  const lang = zh ? 0 : 1;
  const icons = useBaseUrl('/img/protocols/');
  const [industry, setIndustry] = useState('');
  const [scene, setScene] = useState('');
  const [query, setQuery] = useState('');

  function changeIndustry(event) {
    const next = event.target.value;
    setIndustry(next);
    if (!scenesFor(next).includes(scene)) setScene('');
  }

  function clearFilters() {
    setIndustry('');
    setScene('');
    setQuery('');
  }

  const terms = query.trim().split(/\s+/).map(normalize).filter(Boolean);
  const groups = new Map(industryNames.map(name => [name, []]));
  let count = 0;
  for (const row of entries) {
    if (!terms.every(term => row.keywords.includes(term))) continue;
    const matches = row.uses.filter(([i, s]) => (!industry || i === industry) && (!scene || s === scene));
    if (!matches.length) continue;
    // A protocol appears once, under its first matching industry, even for cross-industry uses.
    const labels = [...new Set(matches.map(([, s]) => zh ? s : scenes[s]))];
    groups.get(matches[0][0]).push({...row, labels});
    count++;
  }

  return (
    <div className={styles.directory}>
      <div className={styles.filters} role="search" aria-label={zh ? '查找协议' : 'Find a protocol'}>
        <select aria-label={zh ? '行业' : 'Industry'} value={industry} onChange={changeIndustry}>
          <option value="">{zh ? '全部行业' : 'All industries'}</option>
          {industryNames.map(i => <option key={i} value={i}>{zh ? i : industries[i]}</option>)}
        </select>
        <select aria-label={zh ? '应用场景' : 'Use case'} value={scene} onChange={e => setScene(e.target.value)}>
          <option value="">{zh ? '全部场景' : 'All use cases'}</option>
          {scenesFor(industry).map(s => <option key={s} value={s}>{zh ? s : scenes[s]}</option>)}
        </select>
        <input
          type="search"
          aria-label={zh ? '搜索协议、设备或用途' : 'Search by protocol, device or use case'}
          placeholder={zh ? '搜索协议、设备或用途' : 'Search protocols or devices'}
          value={query}
          onChange={e => setQuery(e.target.value)}
        />
      </div>
      <div className={styles.status}>
        <span role="status">
          {zh ? `显示 ${count} 项，共 ${entries.length} 项` : `Showing ${count} of ${entries.length}`}
        </span>
        <button type="button" disabled={!industry && !scene && !query} onClick={clearFilters}>
          {zh ? '清除筛选' : 'Clear filters'}
        </button>
      </div>
      {!count ? (
        <p>{zh ? '没有匹配的协议。请换个关键词或清除筛选。' : 'No matches. Try another keyword or clear the filters.'}</p>
      ) : (
        <table className={styles.table} aria-label={zh ? '按行业查看接入协议' : 'Protocols by industry'}>
          <thead>
            <tr>
              <th scope="col">{zh ? '协议与场景' : 'Protocol and use case'}</th>
              <th scope="col">{zh ? '用途' : 'What it does'}</th>
              <th scope="col">{zh ? '接入资料' : 'Resources'}</th>
            </tr>
          </thead>
          {[...groups].map(([key, rows]) => rows.length > 0 && (
            <tbody key={key}>
              <tr className={styles.group}>
                <th colSpan={3} scope="rowgroup">
                  {zh ? key : industries[key]} <span>({rows.length})</span>
                </th>
              </tr>
              {rows.map(({id, name, summary, labels, docs, anchor, url}) => (
                <tr key={id}>
                  <th scope="row">
                    <div className={styles.protocol}>
                      {anchor && <img src={`${icons}${id}.svg`} width="28" height="28" loading="lazy" alt="" />}
                      <div>
                        {name[lang]}
                        <span>{labels.join(zh ? '、' : ' · ')}</span>
                      </div>
                    </div>
                  </th>
                  <td>{summary[lang]}</td>
                  <td>
                    <div className={styles.links}>
                      {docs?.map(([slug, cn, en]) => (
                        <Link key={slug} to={`/docs/device-connectivity/${slug}`}>{zh ? cn : en}</Link>
                      ))}
                      {anchor && <a href={`#${anchor}`}>{zh ? '配置参数' : 'Settings'}</a>}
                      {url && (
                        <a href={url} target="_blank" rel="noopener noreferrer">
                          {zh ? '资源中心' : 'Resource Center'}
                        </a>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          ))}
        </table>
      )}
    </div>
  );
}
