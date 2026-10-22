import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "@phosphor-icons/react/dist/ssr";
import type { Work } from "../../data/portfolio";
import { withSiteBasePath } from "../../utils/site-path";
import "./mahjong-case.css";

// Established portfolio extension: actual product screens lead; inherited green/light palette.
// Story: choose a rule, enter tiles, see waits and explained payments, understand release scope.
// This is a product case, with development-tool captures and illustrative hands explicitly labeled.

function Screen({file, alt, priority = false}: {file: string; alt: string; priority?: boolean}) {
  const src = withSiteBasePath(`/images/mingfan/${file}.png`);
  return (
    <a className="mahjongScreen" href={src} target="_blank" rel="noreferrer" aria-label={`${alt}，打开原图`}>
      <Image src={src} alt={alt} width={468} height={1014} priority={priority} />
    </a>
  );
}

export function MahjongCase({work}: {work: Work}) {
  return (
    <main className="casePage mahjongCasePage">
      <Link className="backLink" href="/#work"><ArrowLeft size={18} weight="bold" />返回作品</Link>

      <section className="mahjongHero">
        <div className="mahjongHeroCopy">
          <h1>明番<span>麻将算番工具</span></h1>
          <p className="lead">把牌摆进去，<br />把分数看明白。</p>
          <p>从“这手能不能和”到“每家付多少”，把规则判断放进一次连续的录牌体验。选择国标、日麻或川麻，点选牌面，结果随输入更新。</p>
          <p className="mahjongReleaseStatus">{work.status}，尚未正式公开上线。</p>
          <div className="heroActions">
            <a className="button primary" href="#experience">查看功能效果<ArrowRight size={18} weight="bold" /></a>
            <a className="button secondary" href="#implementation">实现说明<ArrowRight size={18} /></a>
          </div>
        </div>
        <figure className="mahjongHeroFigure">
          <div className="mahjongScreenPair">
            <Screen file="home" alt="明番首页，三套具名规则与版本说明" priority />
            <Screen file="mcr-result" alt="国标自摸 23 番，列出番型和三家各 31 分付款" priority />
          </div>
          <figcaption>实际小程序界面 · 微信开发者工具截图 · 演示牌例<br />点击任意截图可查看原图。</figcaption>
        </figure>
      </section>

      <section id="experience" className="mahjongSection mahjongFlow">
        <div className="mahjongSectionCopy">
          <h2>录牌的时候，<br />答案就开始出现。</h2>
          <p>不用把一手牌变成文字，也不用每改一张就点一次“计算”。手牌按花色和数字自动整理；差一张时，直接显示可和的牌和对应分数。</p>
          <dl className="mahjongFeatureList">
            <div><dt>点一张，组成一组</dt><dd>选碰或杠后自动带上同牌；吃牌存在多种组合时再选择。已录手牌可转成副露，避免反复删除重录。</dd></div>
            <div><dt>牌数跟着副露变化</dt><dd>暗牌目标随副露更新，杠的第四张计入实际张数。同一种牌最多四张，支持撤销。</dd></div>
            <div><dt>差一张，先看待牌</dt><dd>国标示例中，13 张结构牌等待五条；当前自摸条件下显示 23 番，点击候选牌继续查看明细。</dd></div>
          </dl>
        </div>
        <div className="mahjongScreenPair mahjongFlowScreens">
          <figure><Screen file="riichi" alt="日本立直的自动理牌、表宝牌里宝牌输入和 1 番 40 符即时结果" /><figcaption>日麻：牌面与宝牌信息分开，补牌后即时计分。</figcaption></figure>
          <figure><Screen file="sichuan" alt="四川麻将定缺选项、无字牌牌池与基本分即时试算" /><figcaption>川麻：先确认定缺，再录牌；结果以基本分呈现。</figcaption></figure>
        </div>
      </section>

      <section className="mahjongSection">
        <div className="mahjongSectionHeading"><h2>三套规则，各算各的。</h2><p>熟悉的录牌操作保持一致，判胡、计分单位和支付方式分别处理。</p></div>
        <div className="mahjongRulesTableWrap">
          <table className="mahjongRulesTable">
            <caption className="mahjongVisuallyHidden">明番三个规则模块的基线与实现范围</caption>
            <thead><tr><th scope="col">规则基线</th><th scope="col">用户可以做什么</th><th scope="col">结果怎么看</th></tr></thead>
            <tbody>
              <tr><th scope="row">国标麻将<small>1998《中国麻将竞赛规则（试行）》</small></th><td>录入手牌、副露、花牌与和牌条件；即时待牌和牌面复核。</td><td>81 番种、8 番起和，花牌另计；逐项解释番数与积分支付。</td></tr>
              <tr><th scope="row">四川麻将<small>T/TFMJ 01—2024 四人赛</small></th><td>选择定缺，使用万、筒、条录牌，查看待牌与单手结算。</td><td>基本分与附加项分开；已和玩家、点和／自摸条件进入付款判断。</td></tr>
              <tr><th scope="row">日本立直<small>WRC 2025 v20250526</small></th><td>录入立直等场景、宝牌指示牌，区分门前与鸣牌。</td><td>役、番、符及宝牌明细；按庄闲与和法计算点数、本场和供托。</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="mahjongSection mahjongExplanation">
        <div><h2>给出分数，<br />也交代它从哪里来。</h2><p>结果页把牌型、分值与付款拆开显示。国标这手演示牌自摸共 23 番：清龙 16、不求人 4、平和 2、单钓将 1；三家各支付 31 分。</p><p>牌数异常、完整但不成和、起和门槛不足分别说明。报和罚则需要用户确认已经实际报和，罚分不写进正常番数或和牌付款。</p></div>
        <div className="mahjongDailyUse"><h3>一次使用之后，还能继续复核</h3><ul><li>草稿保存在当前设备，退出后可继续录牌。</li><li>三套历史分开保存，重开时保留当时牌面。</li><li>规则手册与开源许可可随时查阅。</li><li>三板块候选离线使用，无需账号，不主动上传牌面或历史。</li><li>更新说明放在首页角落，由用户点击展开。</li></ul></div>
      </section>

      <section className="mahjongSection mahjongDelivery">
        <div><h2>从可运行原型，走到发布候选。</h2><p>用真实交互和可重跑的牌例核对产品效果。已有候选验收记录包含 89 个测试文件、923 项测试，以及国标固定种子 5,000 手牌独立对照；模拟器走通三入口、待牌、即时结果与历史重开。</p><p>这些记录说明实现接受过检查，不代表全部规则组合已核准。本候选完整 iPhone／Android 验收仍需另行登记；备案正在办理。</p><details className="mahjongVerification"><summary>查看验证范围与未决项</summary><ul><li>自动化覆盖牌面、待牌、计分、付款、版本历史、导入校验与候选包范围。</li><li>模拟器验收结束后核对本地数据恢复；它不替代 iPhone／Android 真机验收。</li><li>国标全部组合与不计关系、日麻完整役表，以及部分川麻重叠计分仍需独立核验。</li></ul></details></div>
        <div className="mahjongNext"><h3>目前的边界与后续</h3><p>国标的全部组合、日麻的完整役表和部分川麻计分仍待独立核验。遇到影响付款的疑义，显示待复核；正式比赛以裁判核定为准。</p><p>自定义规则、版本快照与本地模拟投稿继续开发，公共云服务未接通，尚未进入三板块首发包。接下来优先修复使用问题、补规则证据，再逐步开放新能力。</p></div>
      </section>

      <section id="implementation" className="mahjongSection mahjongAccess">
        <div><h2>实现与交付方式。</h2><p>使用 TypeScript、微信原生界面与独立计分模块实现。源码、构建脚本、测试和规则证据在私有 GitHub 仓库维护；当前公开展示产品效果与实现说明。正式使用入口将在备案与发布流程完成后补充。</p><Link className="button primary" href="/#about">联系了解项目<ArrowRight size={18} /></Link></div>
        <ol>{work.quickStart?.map(step => <li key={step}>{step}</li>)}</ol>
      </section>
      <Link className="backLink mahjongBack" href="/#work"><ArrowLeft size={18} weight="bold" />返回全部作品</Link>
    </main>
  );
}
