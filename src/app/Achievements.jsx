// Modal Pencapaian (Tahap 3): daftar (ach), detail (acDet), dan Hadiah Diterima (acGot).
// Data dihitung main.js lalu dikirim lewat store achView / achDet / achGot. Event klik tetap delegasi di main.js (data-aclaim, data-ago, data-adet, data-acgift).
import { useSyncExternalStore } from 'react';
import ModalFrame from './ModalFrame.jsx';
import { getUi, subscribe } from './ui.js';

const hide = id => { const el = document.getElementById(id); if (el) el.hidden = true; };

function Reward({ rw }) {
  return (
    <>
      <span><img src={rw.curImg} alt="" /><b>{rw.curTx}</b></span>
      <span><img className="ch" src={rw.chestImg} alt="" /><b>{rw.chestTx}</b></span>
    </>
  );
}

const O = { modal: 'ach', title: 'Pencapaian', closeId: 'acX', size: 'lg' };

export function AchModal() {
  const { achView: v } = useSyncExternalStore(subscribe, getUi);
  return (
    <ModalFrame o={O}>
      <div className="acsum" id="acSum">
        {v && (
          <>
            <img className="acmed" src={v.sum.star} alt="" />
            <div className="acst"><small>Total Pencapaian</small><b>{v.sum.n} / {v.sum.tot}</b></div>
            <div className="qbar acbar"><i style={{ width: v.sum.pct + '%' }} /><span>{v.sum.pct}%</span></div>
          </>
        )}
      </div>
      <div className="shop-tabs qtabs actabs" id="acTabs">
        {(v ? v.tabs : []).map(t => (
          <button key={t.at} data-at={t.at} className={'ui-tab' + (t.on ? ' on' : '')}>
            <img src={t.img} alt="" /><span>{t.label}</span><i className="qdot" hidden={!t.dot} />
          </button>
        ))}
      </div>
      <div className="qbody acbody" id="acBody">
        {v && v.rows.map(r => (
          <div key={r.id} className={'qrow main acrow ' + r.st} data-adet={r.id}>
            <img className="qi" src={r.ic} alt="" />
            <div className="qm">
              <b>{r.t}<em>{r.stage}</em></b>
              <p>{r.desc}</p>
              <div className="qbar"><i style={{ width: r.pct + '%' }} /><span>{r.val} / {r.goal}</span></div>
            </div>
            <div className="acrw"><small>Hadiah</small><div className="acr"><Reward rw={r.rw} /></div></div>
            {r.st === 'claim' ? <button className="qbtn claim" data-aclaim={r.id}>Klaim</button>
              : r.st === 'done' ? <button className="qbtn done" disabled>Selesai</button>
              : <button className="qbtn go" data-ago={r.go}>Lanjut</button>}
          </div>
        ))}
      </div>
      <div className="accat" id="acCat">
        {v && (
          <>
            <img className="acci" src={v.cat.ic} alt="" />
            <div className="acct"><small>Progress Kategori</small><b>{v.cat.name}</b></div>
            <div className="qbar"><i style={{ width: v.cat.pct + '%' }} /><span>{v.cat.d} / {v.cat.t}</span></div>
            <button className={'acgift ' + (v.cat.ready ? 'ready' : '')} data-acgift={v.cat.k}>
              <img src={v.cat.giftImg} alt="" />{v.cat.got && <i className="ck" />}
            </button>
          </>
        )}
      </div>
    </ModalFrame>
  );
}

const DO = { modal: 'acDet', title: 'Detail Pencapaian', closeId: 'adX' };

export function AchDetail() {
  const { achDet: d } = useSyncExternalStore(subscribe, getUi);
  return (
    <ModalFrame o={DO}>
      <div className="acdet" id="adBody">
        {d && (
          <>
            <img className="acbig sm" src={d.ic} alt="" />
            <h4>{d.t}</h4>
            <p>{d.desc}</p>
            <div className="acstages">
              {d.stages.map((s, i) => (
                <div key={i} className={'acs ' + s.st}><b>{s.r}</b><span>{s.n}</span>{s.st === 'got' && <i className="ck" />}</div>
              ))}
            </div>
            <div className="qbar"><i style={{ width: d.pct + '%' }} /><span>{d.val} / {d.goal}</span></div>
            {d.st !== 'done' && (
              <>
                <small>Hadiah Stage {d.stgRo}</small>
                <div className="acr big"><Reward rw={d.rw} /></div>
              </>
            )}
            {d.st === 'claim' ? <button className="ubtn" data-aclaim={d.id}>Klaim</button>
              : d.st === 'done' ? <button className="ubtn off" disabled>Selesai</button>
              : <button className="ubtn b" id="adOk" onClick={() => hide('acDet')}>OK</button>}
          </>
        )}
      </div>
    </ModalFrame>
  );
}

const GO = { modal: 'acGot', title: 'Hadiah Diterima!', closeId: 'agX' };

export function AchGot() {
  const { achGot: g } = useSyncExternalStore(subscribe, getUi);
  return (
    <ModalFrame o={GO}>
      <div className="acdet" id="agBody">
        {g && (
          <>
            <img className="acbig" src={g.chestImg} alt="" />
            <small>{g.sub}</small>
            <div className="acgot">
              {g.items.map((x, i) => <span key={i}><img src={x.img} alt="" /><b>{x.tx}</b></span>)}
            </div>
            <p>Peti masuk ke Inventori.</p>
            <button className="ubtn" id="agOk" onClick={() => hide('acGot')}>OK</button>
          </>
        )}
      </div>
    </ModalFrame>
  );
}
