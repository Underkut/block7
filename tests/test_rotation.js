// 교역자 로테이션(rotation/index.html) 핵심 규칙 — 화면 없이 도는 덩어리(<script id="rotation-core">)를 떼어 시험한다.
// 사람 이름은 지어낸 것이다 (공개 저장소). 날짜는 실제 달력.
//
// 지키는 것:
//  ① 한 주 = **주일~토**(HB 11/14). 주일 · 화 · 수 · 금이 그 주일 하나로 묶인다. 부산 방문(금토일)은 방문 주일 기준(visitSun)
//  ② 부산 금요예배(금1 · 금2 · 금3) = 그 달 첫째~셋째 금요일 — 시트 실제 표시와 맞춘다
//  ③ 다듬기: 모르는 예배 · 역할 · 날짜가 안 맞는 자리는 버린다 · 방문은 주일이 아니어도 된다(성탄 목 · 송구영신 수)
//  ④ 맞추기: 줄마다 나중에 고친 것이 이긴다 · 한쪽에만 있는 줄은 남는다(지우지 않는다) · 순서와 상관없이 같은 답
//  ⑤ 지우기 표지: 내용을 비우고 남는다 · 낡은 기기의 줄이 되살리지 못한다
//  ⑥ 계정 맞추기: 계정이 비면 기기 것을 올린다 · 같으면 안 올린다 · 빈 기기 + 계정 = 계정 그대로(빈 기기가 계정을 지우지 않음)
//  ⑦ 한 주 보기 · 같은 사람 여러 예배 묶기 · 지운 사람 표시
//  ⑨ 머무는 날 → 실제 날짜 · 부산에 있는 날
//  ⑩ 겹침 검사: 부산에 머무는 날의 판교 자리(주일 · 금요 · 수요) = 빨강, 맡지 않는 일 · 두 주 연속 · 숙소 미정 · 극동방송 동행 없음 = 노랑
//  ⑪ 자리 넣고 빼기: 비면 지우기 표지 · 같은 값이면 안 씀
//  ⑫ 예배마다 들어가는지(HB 11/14): 일을 맡아도 빼 둔 예배가 있다 · 예전 자료는 '모두'
//  ㉔ 가능 일정(R6c): 고르기 판 '가능 일정' · 부재가 먼저
//  ㉓ 함께 쓰기(R6): 들어올 이메일 · 교역자 칸 · 받아들이기(자기 것만 · 칸마다 나중 것)
//  ⑬ 낡은 앱과 함께: 새 앱은 b2 칸에만 쓰고 book · b2 를 합쳐 읽는다 · 같은 때면 긴 사본이 이긴다
//  ⑭ 시트 기록 가져오기: 이름 → 사람 · 이미 적은 칸은 그대로 · 지운 것 안 살아남 · 두 번 해도 같음 · 지우지 않음
//  ⑮ 화요예배(옛 기록) · 지난 주 노랑 안 깔기
//  ⑱ 보기 틀(R4b) 읽기: 사람 × 주 · 내 일정 · 하루
//  ⑲ R5: 부재(빨강) · 고정 조건(노랑) · 챙길 것 · 지난 방문 복사 · 사람 한눈에
//  ⑳ HB 3차(R5b): 금요 이름 · WN 광고(마지막 금요일만) · 설교 접기(빈 칸 무시) · 담임 · 초청 사람 · 글 → 사람 · 계정 이메일 · 월 달력 줄 · 금요 · 수요 표 날들
//  ㉒ 부산 입력 A안(R5b-C): 고르는 목록(숙소 · 교통편 · 특이사항 갈래) 기본값 · 더하기 · 순서 · 고치기(지난 기록도) · 합치기 · 지우기 · 맞추기 / 특이사항 / 박수 / 가져오기 3판
//  ㉕ 내 일정(R8b): 오늘 · 다음 차례 · 가까운 부산 · 그다음 · 횟수 / 한 줄이 한 주 / 부산 준비 / 내 화면 취향(첫 화면 · 이름 서식) · 책에 안 섞임 / 내 이름 자리
//  ㉖ 예약 읽기(R9): AI 답 다듬기 · 맞는 방문 · 초안 채우기(목록 이름 · 원화만 금액 · 취소 기한 · 환불 불가 · 취소됨) · 예약번호 저장 · 책은 안 고침
//  ㉗ 메일에서 찾기(R9b): 찾는 말 · 메일 글 다듬기(주소 · 전화 · 링크 지움, 날짜 · 예약번호 남김) · 나중 메일이 이김 · 지난 예약 빼기 · 넣을 자리 · 열쇠 서버(메일 열쇠 따로 · 읽기만)
//  ㉘ 부산 인도(R11): 머무는 날과 따로 · 기본 비움 · 옛 칸 옮겨 읽기
//  ㉙ 부산 인도 세 갈래(R12 A): 금요 · 주일 · LL 마다 교역자 / 성도(이름) / 중계 · 성도 인도자 겹침 · b9 · 낡은 앱(b8)과 합치기 · 방문 창
//  ㉛ 부산 상영 계정 저장(R12 C4b): 주일 줄 shows · b10 · 낡은 앱(b9)과 합치기 · 교역자는 자기 방문 줄에(absorb) · 경고(금 · 토 · 주일 · 읽은 광고 기준) · 경고 자리
//  ㉜ 인도 싣기(R12 B): 내 일정(성도 인도자 줄) · 화면 자리
//  ㉞ 부산 요약 칸 누르기 · 동행 / 모임 나눔(1116-2 B): 칸 → 고칠 판 · 동행 = 성도 인도자 잇기 · 모임 셋 · 옛 글 옮겨 읽기 · b11 · 교역자도 모임(absorb)
//  ㉟ 숙소 판(1116-2 C): 호텔 / 성도님 댁 상태 · 옛 값 옮겨 읽기 · b12 · 숙소 쓰는 사람(동행 있을 때만) · 댁은 취소 기한 없음 · 알약 끌어 순서(optReorder)
//  ㊲ 특별예배(1116-2 D): 부산 일정 이름 · 더한 예배(날짜 · 때 · 이름 · 인도) · 범위 밖 버림 · 날짜순 · 인도 알약 · 성도 인도자 겹침 · 두 주 연속 빼기 ·
//     주일 광고 · 상영은 주일에 머무는 일정만 · 교역자 인도 날 저절로 머무는 날 · 내 일정 · b13 · 교역자는 못 씀 · 화면 용어
//  ㊴ 이번 주 표(C) 분당 판 축 바꿈(1117-G): 줄 = 설교 · 헌금 · 인도, 칸 = 예배(부산 띠와 같은 결)
//  ㊳ 분당 특별예배(1116-2 E): specs 한 줄 · 자리 '날짜|xk|역할' · 그 날 정해진 예배 쉼 · 부산 겹침 · 내 일정 · 지우면 자리도 · b14 · 화면
//  ㊵ 숙소 금액 · 취소 기한은 HB 전용(1117-Z 1): 교역자 화면 책에서 걷어 냄 · 교역자 칸의 값은 안 받음(이미 든 값은 그대로) · 교역자는 못 고침 · HB 화면은 그대로
//  (87)~(90) 내 자리 변경 알림(1128 F1): 바뀐 것 고르기(내 자리 · 내 부산 일정 · 남의 것 · 지난 날 안 셈) · 되돌림 · 기다리는 줄 · 글 · 앱 쓰기 자리
//  (60) 구글 자료 계정에 두기(1121-G G2): 지문(칸 차례 무관) · 다듬기 · 올릴지(같음 · 비면 · 절반 넘게 줄면 멈춤 · 그래도) · 고른 파일 · 한 시간
//  (61) 구글 자료 화면(1121-G G3 · G3b): 한 부산 주(월 ~ 주일) 예배 순서 · 카드 한 줄 · 내 이름(같은 이름 둘은 안 이음) · 월간 예배팀(빈 줄 숨김 · 중계 접기) · 예배위원 · 사람별 횟수(HB 만)
//  (62) 시트와 맞춰 보기(1121-G G4): 부산 교역자(예배팀 교역자 · 예배위원 광고 ↔ who) · 금요 인도 · 주일 · LL 중계 ↔ lead / 이름 맞추기 / 반영은 누를 때만 · 한 칸만 / 넘기기 열쇠 / 알림 판 한 줄(HB 만)
//  (63) 그 주 사람별(1123-B B1): 이름순 · 한 분이 맡은 것 한 줄 · 같은 역할 예배는 모음 · 봉독 한 번 · 토요모임 뺌 · 다른 주 안 섞임
//  (70) 카톡 글 프리셋(1123-B B3): 틀 채우기(예배 역할 · 갈래 · 시트 칸 이름 · 금요 이름) · 빈 칸 든 줄 빼기 · {날} 복사하는 날 기준 · 모르는 칸 그대로 · 칸 단추 · 프리셋 다듬기 · 합치기(HB · 함께 쓰기 · 교역자 것) · 쓸 것 · 저장 칸 · 화면
//  (71) 카톡 글 B3c(HB 사진 11/23): 예배 순서 판 높이 고정(알약 바꿔도) · 말풍선 아이콘 오른쪽 위(첫 줄 빈 듯 안 보이게, 광고 판도) · 생략 문구
//  (72) 처음 열기 B3d(HB 11/23 '맞추는 중…' 오래): 한 주 모으기(weekPlan)는 책을 한 번만 훑고 예전과 같은 답 · 열 때 요청 먼저 · 그리기는 덜 · 개발자만 맞춘 시간 · 책 크기
//  (73) 처음 열기 B3d-2(HB 아이패드 11/23 '오히려 오래' · 측정 줄 안 보임): 같은 이름 함수 없음(뒤의 것이 덮음) · 사파리 로그인이 구글 준비를 안 기다림(구글 로그인 복귀 중만) · 단계별 시각은 개발자만 · 이 기기에만
//  (75) 설교 본문 B3b(HB 결정 D2): Monday 본문 글(영어 · 한글 · 줄임말) → '마태복음 9:9-13'(66권 표 · AI ✗ · 모르면 빈 글) · 예배마다 맞는 본문 · 손으로 적은 것이 이김 · 안내 줄 · 이 기기에만(책 · 계정 ✗)
//  (74) 섬기는 분 불러오기 띠 B3e(HB 11/24): 표가 오기 전 문구 + 움직임 셋(등불 · 모여 한 몸 · 부르심) 무작위 · B 빠르게 · 동작 줄이기면 멈춤 · 오면 스르륵 · 표 없으면 접힘
//  (69) 이름 누르기 어디서든(1123-T T3): 글 속 이름 자리(긴 이름 먼저 · 겹침 없음 · 낱말 경계) · 다른 자료 이름도 같은 길(more) · 바깥 누르면 닫힘(pointerdown) · 고르는 자리는 안 건드림
//  (68) 연락처 성 · 이름 칸(1123-T T2b): 성 1 + 이름 2 · 거꾸로 · 한 칸에 세 글자 · 표시 이름 뒤집힘 · 끝 글자가 성 · 표시 이름이 딴 글이어도 N 칸으로
//  (67) 연락처 고르기(1123-T T2): 후보(꼭 같음 · 든 것 · 한 글자 다름 · 번호 모두) · 내 연락처 찾기(이름 · 번호) · 메뉴 자리 · 손으로 고른 것이 이김
//  (76) 연락처 1-1(1122-V S2d, HB 11/26 '골라 저장해도 28명이 다시 없음'): 계정에 둔 번호는 '아직 없는 분' 에서 빠짐(다시 열어도 · 새로 고침 · 다른 기기) · 고른 것이 저절로 맞춘 것을 이김(다음 저장에도) · 고름 표시는 계정에 남음 · 저장은 계정 최신 판에 더함
//  (66) 연락처(1123-T): vcf 읽기(자모 · QP · 접힌 줄 · +82) · 이름 맞추기(꼭 같은 이름 · 번호 하나만 · 띄어 적은 직분 뗌) · 셀 inside 번호 · 계정 문서 다듬기 · 더하기(지우지 않음) · 화면 자리
//  (65) 예배 순서 판 한 장 표 · 내 일정 명단 역할/이름 나눔(1123-B B2b, HB 시안 A2 · B1): 열 = 예배 · 묶음 둘 · 빈 줄 숨김 · 중계 접기 · 처음은 예배별(마지막 알약 기억)
//  (64) 이번 주 부산 띠 · 내 일정 명단(1123-B B2): 예배마다 한 줄(여덟 갈래 · 싱어 하나로 · 중계 · 교역자 뺌) · 띠(표 있을 때만 · 내 주) · 카드 주 고르기(두 번 안 보임) · 화면 자리
//  (59) 구글 자료(1121-G G1): 탭 이름 · 맨 뒤 판 · 합친 칸 펴기 · 날짜(해 넘김 · 특별예배 글) · 예배팀 / 예배위원 시트 읽기(글자로 찾기 · 판교중계 = 중계 · 옆 표 안 읽음) · 두 달 합치기 · 읽기만
//  ㊶ 알림 판(1117-Z 2): 두 달 안의 미정을 갈래(급함 · 부산 · 분당 · 확인)로 · 취소 기한 7일(오늘 포함) · 예약 완료 호텔만(댁 · 취소 · 예약 전 빼고) ·
//     두 달 경계 · 숙소 미정 기준 하나 · 부산 일정 없는 주일 · 상영은 받은 주일만 · 빈 자리 묶기 · 줄마다 갈 곳 · 교역자에게 판 없음
//  ㊷ 교역자 판 · 주보 담당(1117-Z 2c): 교역자 판 = 겹침 · 확인 + 자기 부산 일정 교통편 · 상영만 · 주보 담당 한 달씩 ㄱㄴㄷ · 그 달만 직접 · 주보 담당의 상영 고르기 받음 · b15
//  ㊸ 알림 판 기간(1117-Z 2b): 처음 값(부산 8주 · 분당 20일까지 이번 달 / 21일부터 다음 달) · 주 · 달 규칙 · 날짜(지나면 처음 값) · 갈래마다 끝날 · 겹침은 긴 쪽 · 내 프리셋 · ui 안 al(책 밖)
//  ㊹ 낡은 앱과 핑퐁 없음(같으면 안 씀) · 판 목록 스크롤 지킴 · 포커스 다시 그리기는 글자 칸만 · 넓은 화면 기둥 자리(1117-Z 2 고침)
//  ㊼ 부산 광고 판(1117-Z 4): 전달용 텍스트 — 고친 글은 책 adtx(공통) · ↻ = 지우기 표지 · 교역자 칸 tx → absorb(상영 고르는 사람만) · b16 · 아래 줄 · 날짜 칸 한 줄
//  ㊽ 숙소 목록 손잡이 · '더 보기' 줄(1117-Z 5): optReorder 가 OPT_MORE 를 받아 more 표시 · b17 · 달력표 꺾쇠 · 부산 목록 줄(날짜 아래 이름 · 인도 알약 · 빨간 특이사항 · 오른쪽 숙소)
//  ㊾ 메모 중요 · 일반(1117-Z 5b): hot = 빨강(목록 · 표) · note = 판 안만 · b18 · 부산 요약 특이사항 칸 · 분당 주일 꺾쇠 · 꺾쇠 삼등분 자리
//  (1201-3) 부산 불가한 날(1130 ⑨-2): 열림 · 마감 · 대상 달 · 다듬기 · 교역자 칸 → absorb · 상태 셋 · 빨강 · 고르기 판 · 알림 때 · 아직인 분만 · 화면 자리 · 규칙
//  ⑧ 저장 자리: rota/{uid} 한 장 · users · cellbook 는 안 건드림 · block7.my 로 열리면 sweeter.my 로 넘김
const fs = require('fs'), path = require('path'), vm = require('vm');
const { makeScorer } = require('./_load');
const sc = makeScorer();

const HTML = fs.readFileSync(path.join(__dirname, '..', 'rotation', 'index.html'), 'utf8');
const m = HTML.match(/<script id="rotation-core">([\s\S]*?)<\/script>/);
if (!m) { console.error('rotation-core 덩어리를 못 찾았습니다'); process.exit(2); }
const ctx = { console, Math, JSON, Number, Object, Array, String, Date, Map, Set, isNaN, TextEncoder, TextDecoder };
vm.createContext(ctx);
vm.runInContext(m[1] + `
this.A = { friPray, friWord, roleWord, APP_VERSION, SVC, GRID, sunOf, busanFri, monthSundays, addMonths, svcDate, slotId, visitId, markId,
  normBook, mergeBook, sameBook, pickBook, isEmptyBook, put, drop, live, weekPlan, groupRole, whoText, stayState, slotLabel,
  stayPeriod, dayS, stayWhole, visitLeads, normLead, leadOf, leadIs, leadOpen, leadDate, LEAD_SVC, myAhead, myWeeks, tripChecks, normUi, homeTo, nameSpans, HOMES, dayGap, stayDates, busyOn, conflicts, conflictText, levelMap, wkeysOf, sameWkeys, worshipOn, worshipClash, pickNote, countRole, setSlot, weekVisits, defaultDays, canDo, friKey, roleSvcsUI, friNoOpen, svcShortUI, FRI4K, normPerson, pickDoc, importBook, personIdFor, svcShown, sortDays, dayChoices, weekLabel, weekTags, myItems, dayItems, visitSun, weekFriName, weekStays, nearCls, busanOn, optList, optAdd, optMove, optEdit, optMerge, optId, ensureOpts, strayStays, autoNights, teamOf, normStaff, absorb, staffPatch, staffMerge, personByEmail, staffEdits, canOn, awayOn, pinOn, chores, copyVisit, personStats, friName, isLastFri, preachFold, textToPerson, countTextFor, dayLines, weekdayRows, bookingPrompt, normBooking, parseBookings, bookingNights, bookingVisit, bookingSeen, bookingToDraft, bookingLine, normStay, MAIL_Q, htmlText, mailClean, mailPrompt, mailBookings, mailRows, mailSlot, normAds, adsText, adsRep, adsRich, adsLinkLabel, adsByDay, ADS_NOGROUP, showId, normShow, showOf, bsWarnSun,
  normVisit, normMeet, MEET_K, MEET_G, meetText, mateText, mateLink, linkMates, colTarget, STAFF_COLS, OLD_FIELDS, WRITE_FIELD,
  STAY_ST, stayStOf, stayStName, STAY_FOR, stayForAsk, stayHotel, optReorder, OPT_MORE, normOpt, optList, optId,
  normEvs, evFixDays, evDates, vSun, titleGuess, evNameChips, TITLE_CHIPS,
  normSpec, specOf, specsIn, restOn, slotLabelB, dropSpec, nextSpecK, specId, isSpec,
  STAY_PRIV, STAY_HB, stayPub, stayShow, stayKeep, hidePriv, visitPics,
  adtxId, normAdtx, adtxOf, adtxPick, adtxClean, ADTX_MAX,
  alKey, chkNorm, chkPrune, chkSet, CHK_MAX,
  alertsOf, alertEnd, cancelSoon, dDay, ddText, ALERT_CATS, CANCEL_DAYS, colTarget: colTarget,
  normBul, bulId, bulOf, bulOrder, monthDiff,
  AL_DEF, AL_PRESETS, normAlC, normAl, alCfg, alEnd, alLabel, monthEndOf, weekWindow, soonText,
  GS_SRC, GS_RELAY, gsTabInfo, gsPickTabs, gsFill, gsDate, gsDateRest, gsSvc, gsNames, gsReadTeam, gsReadServe, gsRead, gsJoin, gsCount, gsLine, gsDemo, gsCanon, gsHash, gsPack, gsUnpack, gsSaveCheck, gsSrcNorm, gsSrcPick, gsStale, GS_STALE_MS, GS_RELAY_WORDS, gsRelayWord, gsRelayCell, gsRelayRoles,
  gsWeek, gsMain, gsSum, gsKeys, gsMine, gsModes, gsMonthTeam, gsMonthServe, gsPeople, GS_NOCOUNT, HOMES,
  gsWhoMap, gsPid, gsDiff, gsFix, gsSkipNorm, GS_SKIP_MAX, gsWeekPeople, gsPartsText, gsBrief, gsWeekBrief, gsInWeek, gsBand, gsMyWeeks, GS_BRIEF, gsBriefParts, gsWeekTable, phSpans, phParseVcf, phKey, phNames, phMatch, phFromCell, phDoc, phMerge, phOf, phFmt, PH_MAX, phCands, phSearch, phPrepAll, phPlan,
  KT_BASE, KT_MAX, ktTokens, ktSvc, ktNames, ktDay, ktFill, ktItem, ktDoc, ktList, ktPut, ktNextOrd, ktStaff,
  BV_BOOKS, BV_KO_MORE, verseKo, ktMonVerse, ktVerses, ktVerseNote,
  trviId, normTrvi, trvSlots, trvPicRows, trvPics, visitPicsAll, myTripPics, trviSet, TRV_IMG_MAX, trvK, chRetryDelay, CH_EK_WHY, CH_SOFT, CH_RETRY_MS, chCpMark,
  trvaId, normTrva, trvAlts, trvRows, trvaSet, trvSplit, ARRIVE_H, ARRIVE_BY, arriveMin, arriveBuf, arriveBasis, arriveHText, TRV_SAFE_DEF, TRV_SAFE_KEYS, normTrvs, trvSafe, trvSafeTotal, trvSafePut, trvSafeKey, trvKtMsg, trvKtTpl, trvKtTpls, trvKtTplPut, trvKtTplErr, TRV_KT_DEF, TRV_KT_MODES, MODE_BUS_ID, gsRoleChunk, gsChunkRows, SAT_PAD, SAT_FIX, SAT_DEFAULTS, satmId, satsId, normSatm, normSat, satList, satEnsure, satAdd, satEdit, arriveOf, satDayOf, satRec, satDone, satText, satMain, satAsk, satCheck, satNotes,
  CHG_QUIET, CHG_MAX, CHG_SHOW, chgSig, chgKey, chgNorm, chgOf, chgPut, chgLines, chgMsg, rpLinkRead, CHG_ASP, CHG_LISTS, chgBase, chgBaseAbsorb, chgAspSig, chgSpan,
  wsLeadSvc, wsLead, wsLeadCell, leadsFor, leadEff, leadShadow, slotImp, SLOT_IMP_AT, wsLeadSlots, slotsFor, leadOfferClash, busanWhoList, trvTimeSet, normGend, gendId, sexOf, setSex, sexStayMiss, SEX_STAY, sexBadSet,
  NOB_H, nthDow, nobTarget, bnoId, nobDays, normBno, nobRec, nobOn, nobTargets, nobState, nobStatus, nobBand, nobToggle, nobWeekends, nobPut, nobRemind, nobNeed, nobMsg, nobLinkRead, LISTS, rpYmd,
  NOB_LEAD_D, NOB_TRAIN_M, PNO_WIN, ymEnd, pnoId, bnokId, normPno, normBnok, normPnw, pnoRec, pnoOn, pnoTargets, nobHorizon, nobThru, nobAhead, nobThruPut, pnoWin, pnoOpen, pnoDue, pnoState, pnoStatus, pnoBand, pnoWinPut, nobDowAll,
  STAY_URGENT_D, staySoon, ALERT_SOON, soonIn, alertSoonDays, alertCatOf, ALERT_NOW, gsAlertText, BKM_DEFAULTS, bkmId, normBkm, bkmList, bkmEnsure, bkmAdd, sbkId, normSbk, stayBks, stayBkName, setStayBk, optEdit, optAdd, ensureOpts, optStore, normStay,
  BELL_DAYS, BELL_MAX, BELL_NEW, bellCard, bellNorm, bellAdd, bellShort, bellCards, bellUnread, bellBadge, bellTabs, bellNewOf, bellRead,
  BA_SVC, BA_BIT, BA_MAX, BA_WIN, BA_BACK, baKindOf, baLabel, baDone, baNote, baNoteSend, BA_NOTE_MAX, baPre, baOn, baTap, baSet, baDelta, baDayOk, baLast, BA_WIN_DEF, baNames, baTop, baPlan, baSvcs, baHave, baMissing, BA_START, BA_REM, BA_AFTER, BA_ALATE, BA_TICK, baStartMs, baStarted, baGap, baSlots, baAlarm, baNextAlarm, baAlarmMiss, baAlarmMsg, baHbMsg, baLinkRead, baWhenTxt, rpMs, attReadResp, attModel, attDemo, stayDates, BX_WEEKS, BX_LONG, BX_SHORT, bxCols, bxActive, bxRight, bxModel, bxDays };`, ctx);
const A = ctx.A, J = v => JSON.parse(JSON.stringify(v));

// ① 한 주
sc.eq('① 수요일(11/11)의 주는 11/8 주일에 시작', A.sunOf('2026-11-11'), '2026-11-08');
sc.eq('① 토요일(11/14)도 11/8 주', A.sunOf('2026-11-14'), '2026-11-08');
sc.eq('① 주일은 그 날 자신', A.sunOf('2026-11-15'), '2026-11-15');
sc.eq('① 월요일(11/16)은 11/15 주', A.sunOf('2026-11-16'), '2026-11-15');
sc.eq('① 부산 방문의 주일: 금(11/13) → 11/15 · 주일은 그 날', [A.visitSun('2026-11-13'), A.visitSun('2026-11-15')], ['2026-11-15', '2026-11-15']);
sc.eq('① 그 주 금요일의 부산 금요예배 이름 (11/15 주의 금요일 11/20 = 셋째)', A.weekFriName('2026-11-15'), 'ENCOUNTER');
sc.eq('① 그 주 금요 · 수요 날짜', [A.svcDate('2026-11-15', 'fri'), A.svcDate('2026-11-15', 'wed'), A.svcDate('2026-11-15', 'tue')], ['2026-11-20', '2026-11-18', '2026-11-17']);
sc.eq('① 2026년 11월 주일 다섯', A.monthSundays('2026-11'), ['2026-11-01', '2026-11-08', '2026-11-15', '2026-11-22', '2026-11-29']);
sc.eq('① 달 넘기기 (해 넘김 포함)', [A.addMonths('2026-12', 1), A.addMonths('2026-01', -1)], ['2027-01', '2025-12']);

// ② 시트 '로테이션 25-0412 세로' 의 금요 열과 맞춘다 (주일 → 금n, 빈칸은 0)
const sheet = { '2025-01-05': 1, '2025-01-12': 2, '2025-01-19': 3, '2025-01-26': 0, '2025-02-02': 0, '2025-02-09': 1, '2025-03-02': 0,
  '2025-03-30': 0, '2025-04-06': 1, '2025-06-01': 0, '2025-06-08': 1, '2025-11-02': 0, '2025-11-09': 1, '2025-11-30': 0,
  '2025-12-07': 1, '2025-12-21': 3, '2026-01-11': 2, '2026-01-18': 3, '2026-01-25': 0, '2026-03-08': 1, '2026-05-24': 0 };
sc.eq('② 금1 · 금2 · 금3 이 시트 21곳과 모두 같다', Object.keys(sheet).map(s => A.busanFri(s)), Object.values(sheet));

// ③ 다듬기
const raw = A.normBook({ at: 5, people: [{ id: 'p1', name: ' 가나다 ', roles: ['busan', 'preach', 'dance'], at: 1 }, { id: 'p2', name: '', at: 1 }, { name: 'id 없음' }],
  slots: [{ id: '2026-11-15|sun2|offer', who: ['p1', 'p1'], at: 1 }, { id: '2026-11-15|sun2|dance', at: 1 }, { id: '2026-11-15|wed|preach', at: 1 },
    { id: '2026-11-11|wed|preach', who: ['p1'], at: 1 }, { id: '2026-11-15|sun1|lead', at: 1 }],
  visits: [{ id: 'v|2026-11-15', who: ['p1'], days: '토일', stay: [{ kind: 'x', name: '호텔 A', status: '??' }], at: 1 }, { id: 'v|2026-12-31', days: '수목x', at: 1 }, { id: 'v|2026-13-01', at: 1 }, { id: 'x|2026-11-15', at: 1 }],
  marks: [{ id: 'm|2026-11-15', tags: ['성찬주', '성찬주', ''], at: 1 }] });
sc.eq('③ 이름 다듬기 · 모르는 역할 버림 · 이름 없는 사람 · id 없는 사람 버림', J(raw.people), [{ id: 'p1', at: 1, by: '', name: '가나다', roles: ['preach', 'busan'] }]);
sc.eq('③ 자리: 모르는 역할 · 수요일이 아닌 수요 자리 · 시트에 없는 칸(1부 예배인도) 버림, 같은 사람 두 번은 한 번', raw.slots.map(s => [s.id, s.who]), [['2026-11-11|wed|preach', ['p1']], ['2026-11-15|sun2|offer', ['p1']]]);
sc.eq('③ 방문: 없는 날짜 · 모르는 머리글은 버림 · 숙소 모르는 값은 기본값 · 수요일 방문도 된다', J(raw.visits.map(v => [v.id, v.stay])), [['v|2026-11-15', [{ kind: 'hotel', name: '호텔 A', status: '', cost: 0, nights: 0, for: '' }]], ['v|2026-12-31', []]]);
sc.eq('③ 머무는 날은 요일 글자만', raw.visits[1].days, '수목');
sc.eq('③ 교회 일정 표시: 같은 표시 한 번 · 빈 것 버림', raw.marks[0].tags, ['성찬주']);
sc.eq('③ 아무것도 아닌 것 → 빈 책', J(A.normBook(null)), { v: 1, at: 0, people: [], slots: [], visits: [], marks: [], opts: [], shows: [], specs: [], buls: [], adtx: [], satm: [], sats: [], gend: [], bnos: [], bkm: [], sbk: [], pnos: [], bnok: [], pnw: [], trvs: [], trva: [], trvi: [] });

// ④ 맞추기
const base = A.normBook(null);
A.put(base, 'people', { id: 'pa', name: '가가', roles: ['busan'] }, 'u', 100);
A.put(base, 'slots', { id: '2026-11-15|sun1|offer', who: ['pa'] }, 'u', 100);
const phone = J(base), pc = J(base);
A.put(phone, 'people', { id: 'pa', name: '가가', roles: ['busan', 'preach'] }, 'u', 200);   // 폰: 역할 더함
A.put(pc, 'people', { id: 'pb', name: '나나', roles: [] }, 'u', 150);                      // PC: 사람 더함
A.put(pc, 'slots', { id: '2026-11-15|sun1|offer', who: ['pb'] }, 'u', 300);                // PC: 자리 바꿈 (더 나중)
A.put(phone, 'slots', { id: '2026-11-15|sun1|offer', who: ['pa'], txt: '' }, 'u', 250);
const m1 = A.mergeBook(phone, pc), m2 = A.mergeBook(pc, phone);
sc.eq('④ 두 기기가 다른 줄을 고치면 둘 다 남는다', m1.people.map(p => [p.id, p.roles]), [['pa', ['preach', 'busan']], ['pb', []]]);
sc.eq('④ 같은 줄은 나중에 고친 쪽이 이긴다', m1.slots[0].who, ['pb']);
sc.eq('④ 어느 순서로 맞춰도 같은 답', JSON.stringify(m1), JSON.stringify(m2));
const tie1 = A.normBook({ people: [{ id: 'x', name: '가', at: 9 }] }), tie2 = A.normBook({ people: [{ id: 'x', name: '나', at: 9 }] });
sc.eq('④ 고친 때가 같아도 두 기기가 같은 답', JSON.stringify(A.mergeBook(tie1, tie2)), JSON.stringify(A.mergeBook(tie2, tie1)));
sc.eq('④ 맞춘 책의 at 은 둘 중 큰 것', m1.at, 300);

// ⑤ 지우기 표지
const del = J(m1);
sc.eq('⑤ 지우기는 한 번만', [A.drop(del, 'people', 'pb', 'u', 400), A.drop(del, 'people', 'pb', 'u', 401)], [true, false]);
sc.eq('⑤ 표지는 내용 없이 남는다', J(del.people.find(p => p.id === 'pb')), { id: 'pb', at: 400, by: 'u', del: true });
sc.eq('⑤ 낡은 기기(지우기 전 사본)와 맞춰도 되살아나지 않는다', A.live(A.mergeBook(m1, del).people).map(p => p.id), ['pa']);
sc.eq('⑤ 지운 뒤 다시 고치면(더 나중) 살아난다 — 사람이 한 일이 이긴다', A.live(A.mergeBook(del, A.normBook({ people: [{ id: 'pb', name: '나나', at: 500 }] })).people).map(p => p.id), ['pa', 'pb']);
const delSlot = J(m1); A.drop(delSlot, 'slots', '2026-11-15|sun1|offer', 'u', 400);
sc.eq('⑤ 자리 지우기 표지도 다듬기를 통과한다(날짜 · 예배 · 역할을 지님)', A.normBook(delSlot).slots.length, 1);
const delVisit = A.normBook(null); A.put(delVisit, 'visits', { id: 'v|2026-11-15', who: ['pa'] }, 'u', 1); A.drop(delVisit, 'visits', 'v|2026-11-15', 'u', 2);
sc.eq('⑤ 방문 지우기 표지도 남는다', J(A.normBook(delVisit).visits), [{ id: 'v|2026-11-15', at: 2, by: 'u', del: true, date: '2026-11-15' }]);

// ⑥ 계정 맞추기
sc.eq('⑥ 계정이 비었고 기기에 자료가 있으면 올린다', A.pickBook(m1, null).push, true);
sc.eq('⑥ 둘 다 비었으면 올리지 않는다', A.pickBook(null, null).push, false);
sc.eq('⑥ 같으면 올리지 않는다', A.pickBook(m1, J(m1)).push, false);
const empty = A.pickBook(null, J(m1));
sc.eq('⑥ ⭐ 빈 기기로 로그인 → 계정 자료 그대로, 올리지 않는다(지우지 않는다)', [empty.push, A.live(empty.book.people).length, empty.book.slots.length], [false, 2, 1]);
const ahead = J(m1); A.put(ahead, 'people', { id: 'pc', name: '다다', roles: [] }, 'u', 900);
sc.eq('⑥ 기기에만 있는 새 줄은 합쳐서 올린다', [A.pickBook(ahead, J(m1)).push, A.pickBook(ahead, J(m1)).book.people.length], [true, 3]);
const half = J(m1); half.people = half.people.slice(0, 1);
sc.eq('⑥ 계정에 줄이 빠져 와도(일부만) 기기의 줄은 남는다', A.pickBook(m1, half).book.people.length, 2);

// ⑦ 한 주 보기
const wk = A.normBook(null);
A.put(wk, 'people', { id: 'p1', name: '가가', roles: [] }, 'u', 1);
A.put(wk, 'people', { id: 'p2', name: '나나', roles: [] }, 'u', 1);
for (const s of ['sun1', 'sun2', 'sun3', 'll']) A.put(wk, 'slots', { id: A.slotId('2026-11-15', s, 'preach'), txt: '담임목사님' }, 'u', 1);
A.put(wk, 'slots', { id: A.slotId('2026-11-15', 'sun1', 'offer'), who: ['p1'] }, 'u', 1);
A.put(wk, 'slots', { id: A.slotId('2026-11-15', 'sun2', 'offer'), who: ['p2'] }, 'u', 1);
A.put(wk, 'slots', { id: A.slotId('2026-11-15', 'sun3', 'offer'), who: ['p1'] }, 'u', 1);
A.put(wk, 'slots', { id: A.slotId('2026-11-20', 'fri', 'preach'), who: ['p2'] }, 'u', 1);
A.put(wk, 'visits', { id: A.visitId('2026-11-15'), who: ['p2'], stay: [{ name: '호텔 A', status: 'done' }, { kind: 'home', status: 'ask' }] }, 'u', 1);
const pl = A.weekPlan(wk, '2026-11-15');
sc.eq('⑦ 한 주에 금요 · 수요 날짜와 그 금요일의 부산 금n', [pl.fri, pl.wed, pl.busanFri], ['2026-11-20', '2026-11-18', 3]);
sc.eq('⑦ 그 주 금요 자리를 찾는다', A.whoText(wk, pl.slots['fri|preach'].who, ''), '나나');
sc.eq('⑦ 같은 사람이 여러 예배 → 한 줄로 묶음', J(A.groupRole(wk, pl, 'preach', ['sun1', 'sun2', 'sun3', 'll'])), [{ text: '담임목사님', svcs: ['sun1', 'sun2', 'sun3', 'll'] }]);
sc.eq('⑦ 헌금: 가가(1 · 3부) · 나나(2부)', J(A.groupRole(wk, pl, 'offer', ['sun1', 'sun2', 'sun3', 'll'])), [{ text: '가가', svcs: ['sun1', 'sun3'] }, { text: '나나', svcs: ['sun2'] }]);
sc.eq('⑦ 숙소 하나라도 대화 중이면 미정', A.stayState(pl.visits[0]), 'open');
sc.eq('⑦ 취소한 숙소는 셈하지 않는다', A.stayState(A.normBook({ visits: [{ id: 'v|2026-11-15', stay: [{ status: 'cancel' }, { status: 'done' }] }] }).visits[0]), 'done');
const two = A.normBook({ visits: [{ id: 'v|2025-12-25', days: '목' }, { id: 'v|2025-12-28' }, { id: 'v|2025-12-31', days: '수목' }, { id: 'v|2026-01-04' }] });
sc.eq('⑦ 한 주에 방문이 여럿 — 주일~토로 묶는다 (시트 2025-12 성탄 · 송구영신 실제 모양)', [A.weekVisits(two, '2025-12-21').map(v => v.date), A.weekVisits(two, '2025-12-28').map(v => v.date), A.weekVisits(two, '2026-01-04').map(v => v.date)], [['2025-12-25'], ['2025-12-28', '2025-12-31'], ['2026-01-04']]);
sc.eq('⑦ 머무는 날이 걸친 방문: 토일 방문(12/28)은 앞 주(토 12/27)에도 보인다', [A.weekStays(two, '2025-12-21').map(v => v.date), A.weekStays(two, '2025-12-28').map(v => v.date)], [['2025-12-25', '2025-12-28'], ['2025-12-28', '2025-12-31', '2026-01-04']]);
A.drop(wk, 'people', 'p1', 'u', 2);
sc.eq('⑦ 지운 사람이 맡은 자리는 이름 대신 (지운 사람)', A.whoText(wk, ['p1', 'p2'], ''), '(지운 사람) · 나나');
sc.eq('⑦ 칸 이름', [A.slotLabel('sun2', 'lead'), A.slotLabel('fri', 'offer'), A.slotLabel('ll', 'offer'), A.slotLabel('wed', 'offer'), A.slotLabel('fri', 'notice')], ['2부 예배인도', '금요 헌금', 'LL 헌금인도', '수요 헌금', 'WN 광고']);
sc.eq('⑦ 시트 예배 구성의 칸은 열넷 + 옛 화요예배 둘 + WN 광고', A.GRID.length, 17);

// ⑨ 머무는 날
const V = (date, days) => A.normBook({ visits: [{ id: 'v|' + date, days }] }).visits[0];
sc.eq('⑨ 주일 + 비어 있음 → 토일', A.stayDates(V('2026-11-15', '')), ['2026-11-14', '2026-11-15']);
sc.eq('⑨ 주일 + 금토일월', A.stayDates(V('2026-11-15', '금토일월')), ['2026-11-13', '2026-11-14', '2026-11-15', '2026-11-16']);
sc.eq('⑨ 주일 + 목금토일 (성탄 주간)', A.stayDates(V('2025-12-28', '목금토일')), ['2025-12-25', '2025-12-26', '2025-12-27', '2025-12-28']);
sc.eq('⑨ 수요일 + 수목 (송구영신)', A.stayDates(V('2025-12-31', '수목')), ['2025-12-31', '2026-01-01']);
sc.eq('⑨ 목요일 + 비어 있음 → 그 날 하루', A.stayDates(V('2025-12-25', '')), ['2025-12-25']);
sc.eq('⑨ 요일 글 (1116-2 A): 하루만 주일 · 묶을 땐 일', [A.dayS('일'), A.dayS('토일'), A.dayS('금토일'), A.dayS('금')], ['주일', '토일', '금토일', '금']);
sc.eq('⑨ 머무는 기간 글 (R10): 금토주일 · 달 넘김 · 하루 · 비어 있음(토~주일)', [A.stayPeriod(V('2026-11-15', '금토일')), A.stayPeriod(V('2026-11-01', '토일')), A.stayPeriod(V('2025-12-31', '')), A.stayPeriod(V('2026-11-15', ''))],
  ['11/13(금)~15(주일)', '10/31(토)~11/1(주일)', '12/31(수)', '11/14(토)~15(주일)']);
sc.eq('⑨ 머무는 날이 이어지는가: 금토일 예 · 수토일 아니오', [A.stayWhole(V('2026-11-15', '금토일')), A.stayWhole(V('2026-11-15', '수토일'))], [true, false]);
sc.eq('⑨ 기본 머무는 날', [A.defaultDays('2026-11-15'), A.defaultDays('2025-12-31')], ['토일', '수']);

// ⑩ 겹침 검사
const cb = A.normBook(null);
for (const [id, nm, roles] of [['a', '가가', ['preach', 'offer', 'lead', 'busan']], ['b', '나나', ['preach', 'offer', 'lead', 'busan']], ['c', '다다', ['offer']]]) A.put(cb, 'people', { id, name: nm, roles }, 'u', 1);
A.put(cb, 'visits', { id: 'v|2026-11-15', who: ['a'], days: '금토일' }, 'u', 1);
A.put(cb, 'slots', { id: '2026-11-15|sun2|offer', who: ['a'] }, 'u', 1);      // 빨강: 주일
A.put(cb, 'slots', { id: '2026-11-13|fri|preach', who: ['a'] }, 'u', 1);      // 빨강: 금요 (금토일)
A.put(cb, 'slots', { id: '2026-11-11|wed|preach', who: ['a'] }, 'u', 1);      // 괜찮음: 수요는 머무는 날 아님
A.put(cb, 'slots', { id: '2026-11-15|sun1|offer', who: ['b'] }, 'u', 1);      // 괜찮음
A.put(cb, 'slots', { id: '2026-11-15|ll|lead', who: ['c'] }, 'u', 1);         // 노랑: 예배인도 안 맡는 분
const cf = A.conflicts(cb, '2026-11-09', '2026-11-15', '');
sc.eq('⑩ 빨강 둘(주일 · 금요) — 수요는 머무는 날이 아니라 괜찮다', cf.filter(c => c.level === 'bad').map(c => c.slot), ['2026-11-13|fri|preach', '2026-11-15|sun2|offer']);
sc.eq('⑩ 노랑 — 맡지 않는 일', cf.filter(c => c.level === 'warn').map(c => [c.kind, c.pid]), [['role', 'c']]);
sc.eq('⑩ 빨강이 먼저 · 글', A.conflictText(cb, cf[0]), '가가 — 11/13(금) 부산에 있는데 분당 금요 설교');
sc.eq('⑩ 칸 표시: 자리 · 방문 모두 빨강', [A.levelMap(cf)['2026-11-15|sun2|offer'], A.levelMap(cf)['v|2026-11-15'], A.levelMap(cf)['2026-11-15|ll|lead']], ['bad', 'bad', 'warn']);
A.put(cb, 'visits', { id: 'v|2026-11-15', who: ['a'], days: '토일' }, 'u', 2);
sc.eq('⑩ 머무는 날을 토일로 줄이면 금요는 풀린다', A.conflicts(cb, '2026-11-09', '2026-11-15', '').filter(c => c.level === 'bad').map(c => c.slot), ['2026-11-15|sun2|offer']);
A.put(cb, 'visits', { id: 'v|2025-12-31', who: ['b'], days: '수목' }, 'u', 1);
A.put(cb, 'slots', { id: '2025-12-31|wed|preach', who: ['b'] }, 'u', 1);
sc.eq('⑩ 수요일 방문(수목)이면 그 주 수요 자리가 빨강', A.conflicts(cb, '2025-12-29', '2026-01-04', '').filter(c => c.level === 'bad').map(c => c.slot), ['2025-12-31|wed|preach']);
A.put(cb, 'visits', { id: 'v|2026-11-22', who: ['a'] }, 'u', 1);
A.put(cb, 'visits', { id: 'v|2026-11-29', who: ['c'], stay: [{ status: 'ask' }] }, 'u', 1);
const cf2 = A.conflicts(cb, '2026-11-16', '2026-11-29', '2026-11-20');
sc.eq('⑩ 두 주 연속 부산', cf2.filter(c => c.kind === 'twice').map(c => [c.pid, c.prev, c.date]), [['a', '2026-11-15', '2026-11-22']]);
sc.eq('⑩ 부산 안 맡는 분이 방문', cf2.filter(c => c.kind === 'role').map(c => c.pid), ['c']);
sc.eq('⑩ 오늘부터 2주 안 · 숙소 미정 (11/22 없음, 11/29 대화 중)', cf2.filter(c => c.kind === 'stay').map(c => c.date), ['2026-11-22', '2026-11-29']);
sc.eq('⑩ 오늘을 모르면 숙소는 묻지 않는다', A.conflicts(cb, '2026-11-16', '2026-11-29', '').some(c => c.kind === 'stay'), false);
A.put(cb, 'marks', { id: 'm|2026-11-22', tags: ['극동방송'] }, 'u', 1);
sc.eq('⑩ 극동방송 주인데 동행 없음', A.conflicts(cb, '2026-11-16', '2026-11-22', '').filter(c => c.kind === 'staff').map(c => c.date), ['2026-11-22']);
A.put(cb, 'visits', { id: 'v|2026-11-22', who: ['a'], staff: '스텝 한 명' }, 'u', 3);
sc.eq('⑩ 동행을 적으면 풀린다', A.conflicts(cb, '2026-11-16', '2026-11-22', '').some(c => c.kind === 'staff'), false);
A.drop(cb, 'people', 'b', 'u', 5);
sc.eq('⑩ 지운 사람이 자리에 남아 있으면 노랑', A.conflicts(cb, '2026-11-15', '2026-11-15', '').filter(c => c.kind === 'gone').map(c => c.slot), ['2026-11-15|sun1|offer']);
sc.eq('⑩ 고르기 판 — 부산에 있는 날 · 안 맡는 일 · 괜찮음', [A.pickNote(cb, 'a', '2026-11-15', 'offer'), A.pickNote(cb, 'c', '2026-11-08', 'preach'), A.pickNote(cb, 'a', '2026-11-08', 'offer')],
  [{ level: 'bad', text: '11/15 부산' }, { level: 'warn', text: "'설교' 안 맡음" }, null]);
sc.eq('⑩ 그 달 맡은 횟수', [A.countRole(cb, 'a', 'offer', '2026-11'), A.countRole(cb, 'a', 'busan', '2026-11')], [1, 2]);

// ⑪ 자리 넣고 빼기
const sb = A.normBook(null);
sc.eq('⑪ 넣기', [A.setSlot(sb, '2026-11-15|sun1|offer', ['a'], '', 'u', 1), A.live(sb.slots).length], [true, 1]);
sc.eq('⑪ 같은 값이면 안 씀(고친 때가 바뀌지 않는다)', [A.setSlot(sb, '2026-11-15|sun1|offer', ['a'], '', 'u', 2), sb.slots[0].at], [false, 1]);
sc.eq('⑪ 글만 넣기', [A.setSlot(sb, '2026-11-15|sun1|preach', [], '담임목사님', 'u', 3), sb.slots.find(s => s.id === '2026-11-15|sun1|preach').txt], [true, '담임목사님']);
sc.eq('⑪ 다 빼면 지우기 표지', [A.setSlot(sb, '2026-11-15|sun1|offer', [], '', 'u', 4), J(sb.slots.find(s => s.id === '2026-11-15|sun1|offer'))], [true, { id: '2026-11-15|sun1|offer', at: 4, by: 'u', del: true, date: '2026-11-15', svc: 'sun1', role: 'offer' }]);
sc.eq('⑪ 없는 자리를 비우면 아무 일 없음', A.setSlot(sb, '2026-11-22|sun1|offer', [], '', 'u', 5), false);

// ⑫ 예배마다
const nb = A.normBook({ people: [{ id: 'x', name: '가가', roles: ['preach', 'offer', 'lead'], no: ['sun1|preach', 'fri|preach', 'sun1|lead', 'zz|preach', 7] }, { id: 'y', name: '나나', roles: ['offer'] }] });
sc.eq('⑫ 빼 둔 예배: 있는 칸만 남긴다(1부 예배인도 · 모르는 것 버림), 시트 순서로', nb.people[0].no, ['sun1|preach', 'fri|preach']);
sc.eq('⑫ 빼 둔 게 없으면 칸 자체가 없다 (예전 자료와 같은 모양)', 'no' in nb.people[1], false);
const px = nb.people[0];
sc.eq('⑫ 맡나', [A.canDo(px, 'sun1', 'preach'), A.canDo(px, 'sun2', 'preach'), A.canDo(px, 'fri', 'preach'), A.canDo(px, 'sun1', 'offer'), A.canDo(nb.people[1], 'sun1', 'preach')], [false, true, false, true, false]);
A.put(nb, 'slots', { id: '2026-11-15|sun1|preach', who: ['x'] }, 'u', 1);
A.put(nb, 'slots', { id: '2026-11-15|sun2|preach', who: ['x'] }, 'u', 1);
const nc = A.conflicts(nb, '2026-11-15', '2026-11-15', '');
sc.eq('⑫ 빼 둔 예배에 넣으면 노랑 (막지는 않음)', nc.map(c => [c.kind, c.slot]), [['role', '2026-11-15|sun1|preach']]);
sc.eq('⑫ 글', A.conflictText(nb, nc[0]), '가가 — 1부 설교에 들어가지 않는 분인데 11/15');
sc.eq('⑫ 고르기 판: 네 예배 모두 같게 고를 때 빠진 예배를 알려 줌', A.pickNote(nb, 'x', '2026-11-15', 'preach', ['sun1', 'sun2', 'sun3', 'll']), { level: 'warn', text: '1부 안 들어감' });

// ⑬ 낡은 앱(R1)과 함께 — R1 은 수요일 방문 · 빼 둔 예배를 몰라 떨군 채 'book' 칸에 다시 쓴다
const full = A.normBook({ people: [{ id: 'x', name: '가가', roles: ['preach'], no: ['sun1|preach'], at: 5 }], visits: [{ id: 'v|2025-12-31', days: '수목', who: ['x'], at: 5 }, { id: 'v|2025-12-28', who: ['x'], at: 5 }] });
const stripped = J(full); delete stripped.people[0].no; stripped.visits = stripped.visits.filter(v => v.date !== '2025-12-31');   // R1 이 떨군 모양 (같은 at)
sc.eq('⑬ 같은 때(at)면 칸이 더 많은 사본이 이긴다 — 어느 순서로 합쳐도', [A.mergeBook(full, stripped).people[0].no, A.mergeBook(stripped, full).people[0].no], [['sun1|preach'], ['sun1|preach']]);
const d1 = A.pickDoc(full, { b11: J(full), b10: stripped, b9: stripped, b8: stripped, b7: stripped, b6: stripped, b5: stripped, b4: stripped, b3: stripped, b2: stripped, book: stripped });
sc.eq('⑬ 낡은 앱이 옛 칸(book ~ b10)을 떨군 채 써도 b11 과 합쳐 모두 남고, 옛 칸을 치우려 한 번 쓴다', [d1.book.visits.length, d1.book.people[0].no, d1.push], [2, ['sun1|preach'], true]);
const d1b = A.pickDoc(full, { b18: J(full) });
sc.eq('⑬ 지금 칸(b16 — 1117-Z 4)만 있고 같으면 다시 쓰지 않는다(핑퐁 없음)', d1b.push, false);
const d2 = A.pickDoc(null, { book: J(full) });
sc.eq('⑬ R1 때 자료(book 만) → 빈 기기에서도 그대로 읽고 b10 으로 옮겨 쓴다', [d2.book.visits.length, d2.push], [2, true]);
const d2b = A.pickDoc(null, { b2: J(full) });
sc.eq('⑬ R2~ 자료(b2 만) → 그대로 읽고 b10 으로 옮겨 쓴다', [d2b.book.visits.length, d2b.book.people[0].no, d2b.push], [2, ['sun1|preach'], true]);
const old2 = J(stripped); old2.people.push({ id: 'y', name: '나나', roles: [], at: 9 });
const d3 = A.pickDoc(full, { b9: old2, b10: J(full) });
sc.eq('⑬ 낡은 앱(b9)에서 새로 적은 줄도 받아 b10 으로 올린다', [d3.book.people.map(p => p.id), d3.push], [['x', 'y'], true]);
sc.eq('⑬ 빈 문서 · 빈 기기 → 아무것도 안 씀', A.pickDoc(null, {}).push, false);
sc.eq('⑬ 쓰는 칸은 WRITE_FIELD 하나, 옛 칸은 지운다', /\[WRITE_FIELD\]: S\.book/.test(HTML) && /FieldValue\.delete\(\)/.test(HTML) && !/\.set\(\{ (book|b2|b3):/.test(HTML) && /WRITE_FIELD = 'b18'/.test(HTML) && /OLD_FIELDS = \[[^\]]*'b16', 'b17'\]/.test(HTML), true);

// ⑭ 가져오기 (지어낸 이름)
const hb = A.normBook(null);
A.put(hb, 'people', { id: 'p1', name: '가가가', roles: ['preach', 'offer', 'lead', 'busan'] }, 'u', 500);
A.put(hb, 'people', { id: 'p2', name: '나나나', roles: ['offer'] }, 'u', 500);
A.put(hb, 'slots', { id: '2026-11-15|sun1|offer', who: ['p2'] }, 'u', 600);         // 앱에서 이미 적은 칸
A.put(hb, 'visits', { id: 'v|2026-11-22', who: ['p1'] }, 'u', 600); A.drop(hb, 'visits', 'v|2026-11-22', 'u', 700);   // 앱에서 지운 방문
const imp = { kind: 'rota-import', v: 1, from: '시험',
  visits: [{ date: '2026-11-15', names: ['가가가'], days: '금토일', fri: true, stay: [{ kind: 'hotel', name: '호텔 가', status: 'done', cost: 80000, nights: 1 }], staff: '스텝', note: '메모' },
           { date: '2026-11-22', names: ['다다다'] }, { date: '2025-12-31', names: ['라라라', '가가가'], days: '수목' }],
  slots: [{ id: '2026-11-15|sun1|offer', names: ['가가가'], txt: '' }, { id: '2026-11-15|sun2|offer', names: ['다다다'], txt: '' },
          { id: '2026-11-15|sun1|preach', names: [], txt: '담임목사님' }, { id: '2026-05-12|tue|preach', names: ['나나나'], txt: '' }, { id: '2026-11-15|zz|preach', names: ['가가가'] }],
  marks: [{ sun: '2026-11-15', tags: ['성찬주'], note: '성찬주' }] };
const ir = A.importBook(hb, imp, 'u');
sc.eq('⑭ 가져오기 파일이 아니면 아무것도 안 함', [A.importBook(hb, { kind: 'x' }, 'u'), A.importBook(hb, null, 'u')], [null, null]);
sc.eq('⑭ 없는 이름은 새 사람(맡는 일 없음), 있는 이름은 그 사람', [ir.created, A.live(ir.book.people).filter(p => !p.roles.length).map(p => p.name)], [['다다다', '라라라'], ['다다다', '라라라']]);
sc.eq('⑭ 새 사람 id 는 이름에서 정해진다(두 기기가 따로 가져와도 한 사람)', ir.book.people.some(p => p.id === A.personIdFor('다다다')), true);
sc.eq('⑭ 앱에서 이미 적은 칸은 그대로 (시트 값으로 안 바뀜)', ir.book.slots.find(s => s.id === '2026-11-15|sun1|offer').who, ['p2']);
sc.eq('⑭ 앱에서 지운 방문은 되살아나지 않는다', A.live(ir.book.visits).some(v => v.date === '2026-11-22'), false);
sc.eq('⑭ 새 칸은 들어온다 (방문 · 자리 · 글 · 화요 · 일정), 모르는 칸은 버림', [A.live(ir.book.visits).map(v => v.date), A.live(ir.book.slots).map(s => s.id), A.live(ir.book.marks).length],
  [['2025-12-31', '2026-11-15'], ['2026-05-12|tue|preach', '2026-11-15|sun1|offer', '2026-11-15|sun1|preach', '2026-11-15|sun2|offer'], 1]);
sc.eq('⑭ 방문의 숙소 · 머무는 날 · 금요 · 메모도 들어온다', (v => [v.days, v.lead && v.lead.fri.m, v.stay[0].name, v.stay[0].cost, A.mateText(ir.book, v), v.note])(ir.book.visits.find(v => v.id === 'v|2026-11-15')), ['금토일', 'staff', '호텔 가', 80000, '스텝', '메모']);
sc.eq('⑭ 셈: 새로 · 고침 · 그대로', ir.counts, { visits: 2, visitsUpd: 0, visitsKept: 1, slots: 3, slotsUpd: 0, slotsKept: 1, marks: 1, marksUpd: 0, marksKept: 0 });
const ir2 = A.importBook(ir.book, imp, 'u');
sc.eq('⑭ 두 번 가져와도 같다', [A.sameBook(ir.book, ir2.book), ir2.created, ir2.counts.slots], [true, [], 0]);
sc.eq('⑭ 가져오기는 아무것도 지우지 않는다 (가져오기 전 줄이 모두 남음)', hb.people.concat(hb.slots, hb.visits).every(x => ir.book[x.id.startsWith('v|') ? 'visits' : x.id.includes('|') ? 'slots' : 'people'].some(y => y.id === x.id && JSON.stringify(y) === JSON.stringify(x))), true);
const later = J(ir.book); A.put(later, 'slots', { id: '2026-11-15|sun2|offer', who: ['p1'] }, 'u', 800);
sc.eq('⑭ 가져온 뒤 앱에서 고치면 그게 이긴다 (다시 가져와도)', A.importBook(later, imp, 'u').book.slots.find(s => s.id === '2026-11-15|sun2|offer').who, ['p1']);

// ⑮ 화요예배 · 지난 주 노랑
sc.eq('⑮ 화요 자리는 화요일만', [A.normBook({ slots: [{ id: '2026-05-12|tue|offer' }, { id: '2026-05-13|tue|offer' }] }).slots.map(s => s.id)], [['2026-05-12|tue|offer']]);
sc.eq('⑮ 화요는 그 달에 자료가 있을 때만 보인다', [A.svcShown(ir.book, 'tue', ['2026-05-10']), A.svcShown(ir.book, 'tue', ['2026-11-15']), A.svcShown(ir.book, 'wed', ['2026-11-15'])], [true, false, true]);
const pastB = A.normBook(null);
A.put(pastB, 'people', { id: 'o', name: '옛분', roles: [] }, 'u', 1);
A.put(pastB, 'slots', { id: '2026-10-04|sun1|offer', who: ['o'] }, 'u', 1);
A.put(pastB, 'slots', { id: '2026-11-15|sun1|offer', who: ['o'] }, 'u', 1);
A.put(pastB, 'visits', { id: 'v|2026-10-04', who: ['o'] }, 'u', 1);
const pcf = A.conflicts(pastB, '2026-10-01', '2026-11-15', '2026-11-12');
sc.eq('⑮ 지난 주들의 노랑은 깔지 않고(옛 기록), 이번 주부터 · 빨강은 지난 것도', [pcf.filter(c => c.level === 'warn').map(c => c.date), pcf.filter(c => c.level === 'bad').map(c => c.date)], [['2026-11-15'], ['2026-10-04']]);

// ⑯ 11/14 HB 2차 피드백: 요일 하나씩 · 숙소 칸 · 성도 인도자 · 주간 이름 · 가져오기 2판
sc.eq('⑯ 요일 순서는 방문 날짜 기준 (주일 방문: 목 금 토 일 월)', [A.sortDays('2026-11-15', '월일토금'), A.sortDays('2025-12-31', '목수'), A.sortDays('2026-11-15', '수일x')], ['금토일월', '수목', '수일']);
sc.eq('⑯ 띄엄띄엄 고른 요일도 그 날짜들 (금 · 일)', A.stayDates(V('2026-11-15', '금일')), ['2026-11-13', '2026-11-15']);
sc.eq('⑯ 주일 방문 + 수 → 그 주 수요일', A.stayDates(V('2026-11-15', '수토일')), ['2026-11-11', '2026-11-14', '2026-11-15']);
sc.eq('⑯ 고를 요일 판 (주일 방문 → 화 ~ 월)', A.dayChoices('2026-11-15'), ['화', '수', '목', '금', '토', '일', '월']);
sc.eq('⑯ 주간 이름 (주일~토, 달이 넘어가면 달도)', [A.weekLabel('2026-11-29'), A.weekLabel('2026-11-15'), A.weekLabel('2026-12-06'), A.weekLabel('2027-01-03')].slice(1), ['11/15~21', '12/6~12', '1/3~9']);
const st = A.normBook({ visits: [{ id: 'v|2026-11-15', stay: [{ name: '호텔 가', cancelBy: '2026-11-12', cancelAt: '18:00', nofree: 1, imgs: ['abc123xyz', 'BAD!', 7] }, { name: '호텔 나', cancelBy: 'x', cancelAt: '18:00' }] }] }).visits[0].stay;
sc.eq('⑯ 숙소: 취소 기한 · 시각(기한 있을 때만) · 환불 불가 · 사진 id', J(st), [{ kind: 'hotel', name: '호텔 가', status: '', cost: 0, nights: 0, for: '', cancelBy: '2026-11-12', cancelAt: '18:00', nofree: true, imgs: ['abc123xyz'] }, { kind: 'hotel', name: '호텔 나', status: '', cost: 0, nights: 0, for: '' }]);
sc.eq('⑯ 성도 인도자 구분 (없으면 교역자 — 예전 자료 그대로)', A.normBook({ people: [{ id: 'a', name: '가', kind: 'lay' }, { id: 'b', name: '나', kind: 'x' }] }).people.map(p => p.kind || '교역자'), ['lay', '교역자']);
const v1 = A.importBook(hb, imp, 'u').book;
const imp2 = J(imp); imp2.v = 2; imp2.visits[0].stay = [{ kind: 'hotel', name: '호텔 다', status: 'done', cost: 190000, nights: 2, cancelBy: '2026-11-12' }];
imp2.people = [{ name: '다다다', kind: 'lay' }, { name: '가가가', kind: 'lay' }];
const v2 = A.importBook(v1, imp2, 'u');
sc.eq('⑯ 가져오기 2판은 1판으로 들어온 것을 고친다 (숙소)', v2.book.visits.find(v => v.id === 'v|2026-11-15').stay[0].name, '호텔 다');
sc.eq('⑯ 2판 셈: 1판으로 들어온 방문 하나를 고침으로 센다 (새로 0)', [v2.counts.visits, v2.counts.visitsUpd], [0, 1]);
sc.eq('⑯ 2판의 사람 구분은 가져오기로 생긴 사람만 (앱에서 넣은 사람은 그대로)', [v2.book.people.find(p => p.name === '다다다').kind, v2.book.people.find(p => p.name === '가가가').kind || '교역자'], ['lay', '교역자']);
const edited = J(v1); A.put(edited, 'visits', Object.assign({}, edited.visits.find(v => v.id === 'v|2026-11-15'), { mates: [{ n: 'HB 가 고침' }] }), 'u', 900);
sc.eq('⑯ 앱에서 고친 방문은 2판이 덮지 않는다', A.importBook(edited, imp2, 'u').book.visits.find(v => v.id === 'v|2026-11-15').mates[0].n, 'HB 가 고침');
sc.eq('⑯ 모르는 판(4)은 안 받는다', A.importBook(hb, Object.assign(J(imp), { v: 4 }), 'u'), null);

// ⑱ 보기 틀 읽기 (지어낸 이름)
const vb = A.normBook(null);
A.put(vb, 'people', { id: 'a', name: '가가', roles: ['preach', 'offer', 'lead', 'busan'] }, 'u', 1);
for (const sv of ['sun1', 'sun3']) A.put(vb, 'slots', { id: '2026-11-15|' + sv + '|offer', who: ['a'] }, 'u', 1);
A.put(vb, 'slots', { id: '2026-11-15|sun2|lead', who: ['a'] }, 'u', 1);
A.put(vb, 'slots', { id: '2026-11-13|fri|preach', who: ['a'] }, 'u', 1);
A.put(vb, 'slots', { id: '2026-11-18|wed|offer', who: ['a'] }, 'u', 1);
A.put(vb, 'visits', { id: 'v|2026-11-22', who: ['a'], days: '금토일' }, 'u', 1);
sc.eq('⑱ 사람 × 주(주일~토): 주일 헌금(1 · 3부 하나로) · 주일 인도 · 그 주 수요 헌금', J(A.weekTags(vb, 'a', '2026-11-15').map(t => [t.t, t.svc])), [['헌', 'sun'], ['인', 'sun'], ['헌', 'wed']]);
sc.eq('⑱ 사람 × 주: 금요일(11/13)은 앞 주(11/8)에', J(A.weekTags(vb, 'a', '2026-11-08').map(t => [t.t, t.svc])), [['설', 'fri']]);
sc.eq('⑱ 사람 × 주: 부산 방문', J(A.weekTags(vb, 'a', '2026-11-22').map(t => [t.t, t.svc])), [['부', 'bs']]);
const mi = A.myItems(vb, 'a', '2026-11-01', '2026-11-30');
sc.eq('⑱ 내 일정: 날짜순(같은 날은 설교 → 헌금 → 인도), 같은 날 같은 일의 주일 예배는 한 줄, 부산은 머무는 첫날에', J(mi.map(r => [r.kind, r.date, r.svcs || r.end])), [['slot', '2026-11-13', ['fri']], ['slot', '2026-11-15', ['sun1', 'sun3']], ['slot', '2026-11-15', ['sun2']], ['slot', '2026-11-18', ['wed']], ['visit', '2026-11-20', '2026-11-22']]);
sc.eq('⑱ 하루: 그 날 자리 · 그 날 부산에 머무는 방문', [A.dayItems(vb, '2026-11-15').slots.map(s => s.id), A.dayItems(vb, '2026-11-21').visits.map(v => v.id)], [['2026-11-15|sun1|offer', '2026-11-15|sun3|offer', '2026-11-15|sun2|lead'], ['v|2026-11-22']]);

// ⑲ R5 (지어낸 이름)
const rb = A.normBook({ people: [
  { id: 'a', name: '가가', roles: ['preach', 'offer', 'lead', 'busan'], away: [{ from: '2026-11-20', to: '2026-11-23', note: '수술' }, { from: 'x' }, { from: '2026-12-01' }], pin: ['성찬주', '성찬주', ''] },
  { id: 'b', name: '나나', roles: ['preach', 'offer', 'lead', 'busan'] }, { id: 'c', name: '다다', roles: ['preach', 'offer', 'lead', 'busan'] }] });
sc.eq('⑲ 부재 다듬기: 날짜 없는 것 버림 · 끝 없으면 하루 · 고정 표시 한 번씩', [J(rb.people[0].away), rb.people[0].pin], [[{ from: '2026-11-20', to: '2026-11-23', note: '수술' }, { from: '2026-12-01', to: '2026-12-01' }], ['성찬주']]);
sc.eq('⑲ 부재 · 고정이 없으면 칸도 없다 (예전 자료 그대로)', ['away' in rb.people[1], 'pin' in rb.people[1]], [false, false]);
A.put(rb, 'slots', { id: '2026-11-22|sun1|offer', who: ['a'] }, 'u', 1);
A.put(rb, 'marks', { id: 'm|2026-12-06', tags: ['성찬주'] }, 'u', 1);
A.put(rb, 'visits', { id: 'v|2026-12-06', who: ['a'] }, 'u', 1);
const rc = A.conflicts(rb, '2026-11-16', '2026-12-06', '');
sc.eq('⑲ 부재인 날 자리 = 빨강, 고정 조건 주의 부산 = 노랑', rc.filter(c => c.kind === 'away' || c.kind === 'pin').map(c => [c.level, c.kind, c.date]), [['bad', 'away', '2026-11-22'], ['warn', 'pin', '2026-12-06']]);
sc.eq('⑲ 글', rc.filter(c => c.kind === 'away' || c.kind === 'pin').map(c => A.conflictText(rb, c)), ['가가 — 11/22 부재(수술)인데 분당 1부 헌금인도', '가가 — 성찬주 주에는 분당에 있어야 하는데 부산 일정 (12/6)']);
sc.eq('⑲ 고르기 판: 부재가 먼저 보인다', A.pickNote(rb, 'a', '2026-11-21', 'offer'), { level: 'bad', text: '부재 · 수술' });
const cb2 = A.normBook({ visits: [
  { id: 'v|2026-11-22', stay: [] }, { id: 'v|2026-11-29', stay: [{ status: 'done', name: '호텔 가', cancelBy: '2026-11-16', cancelAt: '18:00' }] },
  { id: 'v|2026-12-27', stay: [] }, { id: 'v|2026-11-08', stay: [] }] });
sc.eq('⑲ 챙길 것: 3주 안 숙소 미정 · 사흘 안 취소 기한 (지난 것 · 먼 것 빼고), 날짜순', J(A.chores(cb2, '2026-11-14').map(c => [c.kind, c.date])), [['cancel', '2026-11-16'], ['stay', '2026-11-22']]);
const src = A.normBook({ visits: [{ id: 'v|2026-11-08', stay: [{ kind: 'hotel', name: '호텔 가', status: 'done', cost: 80000, nights: 1, cancelBy: '2026-11-05', imgs: ['abc123def'] }, { name: '취소한 곳', status: 'cancel' }], travel: [{ dir: 'down', mode: 'KTX', time: '토 14:38' }], staff: '스텝', group: '청년셀' }] }).visits[0];
const dst = A.normBook({ visits: [{ id: 'v|2026-11-29', who: ['b'], days: '토일', note: '그대로', group: '희남셀' }] }).visits[0];
const cv = A.copyVisit(src, dst);
sc.eq('⑲ 복사: 숙소는 상태 미정으로(기한 · 사진 · 취소한 곳 빼고) · 교통 · 동행, 사람 · 날짜 · 메모 · 이미 적힌 모임은 그대로', [J(cv.stay), cv.travel[0].mode, J(cv.mates), J(cv.meet), cv.who, cv.date, cv.note],
  [[{ kind: 'hotel', name: '호텔 가', status: '', cost: 80000, nights: 1, for: '' }], 'KTX', [{ n: '스텝' }], { k: 'dept', g: '기타', memo: '희남셀' }, ['b'], '2026-11-29', '그대로']);
const tb = A.normBook(null);
A.put(tb, 'people', { id: 'a', name: '가가', roles: [] }, 'u', 1); A.put(tb, 'people', { id: 'b', name: '나나', roles: [] }, 'u', 1);
for (const sv of ['sun1', 'sun2', 'sun3', 'll']) A.put(tb, 'slots', { id: '2026-11-01|' + sv + '|preach', txt: '담임목사님' }, 'u', 1);
A.put(tb, 'slots', { id: '2026-11-01|sun1|offer', who: ['a'] }, 'u', 1); A.put(tb, 'slots', { id: '2026-11-01|sun2|lead', who: ['b'] }, 'u', 1);
A.put(tb, 'visits', { id: 'v|2026-11-01', who: ['b'] }, 'u', 1); A.put(tb, 'slots', { id: '2026-11-06|fri|preach', who: ['a', 'b'] }, 'u', 1);
const ps1 = A.personStats(Object.assign(A.normBook(J(rb)), {}), 'a', '2026-11-14');
sc.eq('⑲ 사람 한눈에: 다가오는 자리 · 앞으로의 부재', [ps1.next.map(r => r.date), ps1.away.length], [['2026-11-22', '2026-12-05'], 2]);

// ⑳ HB 3차 (지어낸 이름)
sc.eq('⑳ 금요 이름: 첫째 AWAKE · 둘째 REVIVED · 셋째 ENCOUNTER · 넷째 없음', ['2026-11-08', '2026-11-15', '2026-11-22', '2026-11-29'].map(A.friName), ['AWAKE', 'REVIVED', 'ENCOUNTER', '']);
sc.eq('⑳ 마지막 금요일', ['2026-11-27', '2026-11-20', '2026-10-30', '2026-11-29'].map(A.isLastFri), [true, false, true, false]);
sc.eq('⑳ WN 광고 칸은 마지막 금요일에만 (다른 금요일 칸은 버림)', A.normBook({ slots: [{ id: '2026-11-27|fri|notice' }, { id: '2026-11-20|fri|notice' }, { id: '2026-11-29|sun1|notice' }] }).slots.map(s => s.id), ['2026-11-27|fri|notice']);
const nb2 = A.normBook({ people: [{ id: 'p', name: '가가', roles: ['offer'] }, { id: 'q', name: '나나', roles: ['preach'] }] });
sc.eq('⑳ WN 광고는 헌금 맡는 분이', [A.canDo(nb2.people[0], 'fri', 'notice'), A.canDo(nb2.people[1], 'fri', 'notice')], [true, false]);
sc.eq('⑳ WN 광고 고르기 판 표시도 헌금 기준', [A.pickNote(nb2, 'p', '2026-11-27', 'notice'), A.pickNote(nb2, 'q', '2026-11-27', 'notice')], [null, { level: 'warn', text: "'헌금' 안 맡음" }]);
const fb = A.normBook(null);
A.put(fb, 'slots', { id: '2026-11-01|sun2|preach', txt: '담임목사님' }, 'u', 1); A.put(fb, 'slots', { id: '2026-11-01|sun3|preach', txt: '담임목사님' }, 'u', 1);
const fp = A.weekPlan(fb, '2026-11-01');
sc.eq('⑳ 설교 접기: 빈 칸(1부)이 있어도 나머지가 같으면 접는다', A.preachFold(fb, fp), true);
A.put(fb, 'slots', { id: '2026-11-01|ll|preach', txt: '초청 강사' }, 'u', 1);
sc.eq('⑳ 설교 접기: 다른 설교자가 있으면 안 접는다', A.preachFold(fb, A.weekPlan(fb, '2026-11-01')), false);
const tp = A.normBook({ people: [{ id: 'pastor', name: '담임 목사님', kind: 'other', roles: ['preach'], alias: ['목사님 (영상)', ''], email: ' Someone@Example.COM ' }, { id: 'x', name: '가가', roles: [], email: 'nope' }] });
sc.eq('⑳ 담임 · 초청 구분 · 다른 이름 · 계정 이메일(소문자, 모양 틀리면 버림)', [tp.people[0].kind, tp.people[0].alias, tp.people[0].email, 'email' in tp.people[1]], ['other', ['목사님 (영상)'], 'someone@example.com', false]);
for (const [id, txt] of [['2026-11-01|sun1|preach', '담임목사님'], ['2026-11-01|sun2|preach', '담임목사님(녹화)'], ['2026-11-01|sun3|preach', '담임목사님 / 가가 나나'], ['2026-11-06|fri|preach', '초청 강사'], ['2026-11-08|ll|preach', '목사님(영상)']]) A.put(tp, 'slots', { id, txt }, 'u', 1);
sc.eq('⑳ 글 → 사람: 옮길 칸 셈', A.countTextFor(tp, 'pastor'), 3);
sc.eq('⑳ 글 → 사람: 옮긴 수', A.textToPerson(tp, 'pastor', 'u', 5), 3);
sc.eq('⑳ 글 → 사람: 이름만이면 글 비움 · 괄호는 남김 · 다른 글이 붙은 칸 · 초청 강사는 그대로', A.live(tp.slots).map(s => [s.id.split('|')[1], s.who, s.txt]),
  [['sun1', ['pastor'], ''], ['sun2', ['pastor'], '(녹화)'], ['sun3', [], '담임목사님 / 가가 나나'], ['fri', [], '초청 강사'], ['ll', ['pastor'], '']]);
sc.eq('⑳ 글 → 사람: 두 번 해도 같다', A.textToPerson(tp, 'pastor', 'u', 6), 0);
const dl = A.normBook({ people: [{ id: 'a', name: '가가', roles: [] }, { id: 'b', name: '나나', roles: [] }],
  slots: [{ id: '2026-11-29|sun2|offer', who: ['b'] }, { id: '2026-11-29|sun1|offer', who: ['a'] }, { id: '2026-11-29|sun2|lead', who: ['a'] }, { id: '2026-11-27|fri|notice', who: ['b'] }, { id: '2026-11-27|fri|offer', who: ['a'] }],
  visits: [{ id: 'v|2026-11-29', who: ['b'], days: '금토일' }] });
sc.eq('⑳ 월 달력 줄: 헌금(주일은 예배마다, 시트 순서) · WN 광고도 헌금에', [A.dayLines(dl, '2026-11-29', 'offer').map(x => x.label + ' ' + x.text), A.dayLines(dl, '2026-11-27', 'offer').map(x => x.label + ' ' + x.text)], [['1부 가가', '2부 나나'], ['금요 가가', 'WN 나나']]);
sc.eq('⑳ 월 달력 줄: 예배인도 · 부산(머무는 날마다)', [A.dayLines(dl, '2026-11-29', 'lead').map(x => x.text), A.dayLines(dl, '2026-11-27', 'busan').map(x => x.text)], [['가가'], ['나나']]);
sc.eq('⑳ 금요 · 수요 표의 날: 그 달 안만 · 앞 · 뒤 주 펼치기', [A.weekdayRows('2026-11', 'fri', 0, 0), A.weekdayRows('2026-11', 'wed', 1, 1)], [['2026-11-06', '2026-11-13', '2026-11-20', '2026-11-27'], ['2026-10-28', '2026-11-04', '2026-11-11', '2026-11-18', '2026-11-25', '2026-12-02']]);

// ㉑ 칠할 칸 · 금요일에 부산에 있는 분
sc.eq('㉑ 오늘 = tdy, 뒤 엿새 안 = soon, 어제 · 이레 뒤 = 없음', ['2026-11-14', '2026-11-15', '2026-11-20', '2026-11-21', '2026-11-13'].map(d => A.nearCls(d, '2026-11-14')), ['tdy', 'soon', 'soon', '', '']);
sc.eq('㉑ 그 금요일에 부산에 있는 방문 (금토일 방문의 금요일)', [A.busanOn(vb, '2026-11-20').map(v => v.id), A.busanOn(vb, '2026-11-13').length], [['v|2026-11-22'], 0]);

// ㉒ 고르는 목록 (지어낸 이름)
const ob = A.normBook({ visits: [
  { id: 'v|2026-11-01', stay: [{ kind: 'hotel', name: '호텔 가', status: 'done' }, { kind: 'home', name: '가정 하나', status: 'ask' }], travel: [{ dir: 'down', mode: 'KTX' }], issues: [{ cat: '예배팀', text: '건반 없음' }, { cat: '', text: 'x' }, { cat: '시설', text: '' }] },
  { id: 'v|2026-11-08', stay: [{ kind: 'hotel', name: '호텔 가' }, { kind: 'hotel', name: '호텔 나' }, { kind: 'hotel', name: '취소한 곳', status: 'cancel' }] }] });
sc.eq('㉒ 특이사항: 갈래 · 글이 다 있는 것만', J(ob.visits[0].issues), [{ cat: '예배팀', text: '건반 없음' }]);
sc.eq('㉒ 특이사항이 없으면 칸도 없다 (예전 자료 그대로)', 'issues' in ob.visits[1], false);
sc.eq('㉒ 손대지 않은 목록은 기본값: 교통편 · 갈래', [A.optList(ob, 'mode').map(o => o.name), A.optList(ob, 'cat').length, ob.opts.length], [['KTX', '자차', '버스'], 10, 0]);
sc.eq('㉒ 숙소 기본값은 지금까지 적힌 이름(많이 쓴 순, 취소한 곳 빼고)', A.optList(ob, 'stay').map(o => o.kind + ':' + o.name), ['hotel:호텔 가', 'home:가정 하나', 'hotel:호텔 나']);
const o2 = J(ob); A.optAdd(o2, 'mode', 'SRT', null, 'u', 10);
sc.eq('㉒ 처음 더하면 기본값도 같이 적힌다 (정해진 id)', [A.optList(o2, 'mode').map(o => o.name), o2.opts.some(o => o.id === A.optId('mode', 'KTX'))], [['KTX', '자차', '버스', 'SRT'], true]);
sc.eq('㉒ 같은 이름을 또 더하면 그대로', [A.optAdd(o2, 'mode', 'SRT', null, 'u', 11) === A.optId('mode', 'SRT'), A.optList(o2, 'mode').length], [true, 4]);
A.optMove(o2, 'mode', A.optId('mode', 'SRT'), -1, 'u', 12);
sc.eq('㉒ 순서 바꾸기', A.optList(o2, 'mode').map(o => o.name), ['KTX', '자차', 'SRT', '버스']);
sc.eq('㉒ 맨 위를 더 올리면 아무 일 없음', A.optMove(o2, 'mode', A.optId('mode', 'KTX'), -1, 'u', 13), false);
A.drop(o2, 'opts', A.optId('mode', '자차'), 'u', 14);
sc.eq('㉒ 지우면 목록에서 빠지고(표지는 남음), 기본값으로 되살아나지 않는다', [A.optList(o2, 'mode').map(o => o.name), o2.opts.filter(o => o.type === 'mode').length], [['KTX', 'SRT', '버스'], 4]);
const o3 = J(ob); A.optAdd(o3, 'mode', '비행기', null, 'v', 9);   // 다른 기기가 따로 처음 손댐
const om = A.mergeBook(o2, o3);
sc.eq('㉒ 두 기기가 따로 처음 손대도 기본값은 한 줄씩 · 지운 것은 지워진 채 · 각자 더한 것은 다 남음', A.optList(om, 'mode').map(o => o.name).sort(), ['KTX', 'SRT', '버스', '비행기']);
const o4 = J(ob); A.ensureOpts(o4, 'stay', 'u', 20);
const idA = A.optId('stay', '호텔 가', 'hotel'), idB = A.optId('stay', '호텔 나', 'hotel');
sc.eq('㉒ 숙소 이름 · 평소 금액 고치기 → 지난 방문 기록 2건의 이름도 같이', [A.optEdit(o4, idA, { name: '호텔 가나다', cost: 95000 }, 'u', 21), o4.visits.map(v => v.stay[0].name), A.optList(o4, 'stay')[0].cost], [2, ['호텔 가나다', '호텔 가나다'], 95000]);
sc.eq('㉒ 합치기: 호텔 나 → 호텔 가나다 (기록 1건 바뀌고 목록에서 빠짐)', [A.optMerge(o4, idB, idA, 'u', 22), o4.visits[1].stay.map(x => x.name), A.optList(o4, 'stay').map(o => o.name)], [1, ['호텔 가나다', '호텔 가나다', '취소한 곳'], ['호텔 가나다', '가정 하나']]);
sc.eq('㉒ 목록에 없고 기록에만 있는 이름', A.strayStays(o4).map(x => x.name), ['취소한 곳']);
const o5 = J(ob); A.optAdd(o5, 'cat', '주차', null, 'u', 30); A.optEdit(o5, A.optId('cat', '예배팀'), { name: '찬양팀' }, 'u', 31);
sc.eq('㉒ 갈래 이름을 고치면 적힌 특이사항의 갈래도 같이', [o5.visits[0].issues[0].cat, A.optList(o5, 'cat').length], ['찬양팀', 11]);
sc.eq('㉒ 박수는 요일에서: 토일 1 · 금토일 2 · 금토일월 3 · 하루 1', ['', '금토일', '금토일월'].map(d => A.autoNights(V('2026-11-15', d))).concat(A.autoNights(V('2025-12-25', '목'))), [1, 2, 3, 1]);
const imp3 = { kind: 'rota-import', v: 3, visits: [{ date: '2026-11-01', names: [], stay: [{ kind: 'hotel', name: '호텔 정리됨', status: 'done' }] }], slots: [], marks: [], opts: [{ type: 'stay', name: '호텔 정리됨', kind: 'hotel', cost: 80000 }, { type: 'stay', name: '가정 하나', kind: 'home' }] };
const i1 = A.importBook(A.normBook({ visits: [{ id: 'v|2026-11-01', stay: [{ name: '호텔 2박 아무개' }], at: 2 }] }), imp3, 'u');
sc.eq('㉒ 가져오기 3판: 앞 판으로 들어온 방문의 숙소를 바로잡고 숙소 목록도 넣는다', [i1.book.visits[0].stay[0].name, A.optList(i1.book, 'stay').map(o => o.name + ':' + o.cost)], ['호텔 정리됨', ['호텔 정리됨:80000', '가정 하나:0']]);

// ⑧ 저장 자리 · 집 주소
sc.eq('⑧ 계정 문서는 rota/{uid}', /collection\('rota'\)\.doc\(u\.uid\)/.test(HTML) && /collection\('rota'\)\.doc\(FB\.user\.uid\)/.test(HTML), true);
sc.eq('⑧ users 는 부르지 않는다 · cellbook 은 읽기 한 곳뿐(cbRead — AI 열쇠 R9 · 셀원 번호 1123-T)', [/collection\('users'\)/.test(HTML), (HTML.match(/collection\('cellbook'\)/g) || []).length, /collection\('cellbook'\)\.doc\(FB\.user\.uid\)\.get\(\)/.test(HTML)], [false, 1, true]);
sc.eq('⑧ 로그인 칸 이름은 rota (다른 앱 로그인과 섞이지 않게)', HTML.includes("firebase.initializeApp(FB_CFG, 'rota')"), true);
sc.eq('⑧ block7.my 로 열리면 sweeter.my/rotation/ 으로', HTML.includes("location.replace('https://sweeter.my/rotation/'"), true);
sc.eq('⑧ 버전 두 곳이 같다(2번째 줄 주석 · APP_VERSION)', HTML.split('\n')[1].includes(A.APP_VERSION), true);
sc.eq('⑧ 미리보기는 따로 저장 칸(rota_demo_v1) — 진짜 사본을 덮지 않는다', /DEMO \? 'rota_demo_v1' : 'rota_book_v1'/.test(HTML), true);
sc.eq('⑧ 가져오기 파일 칸은 메뉴 밖에 한 번만 (메뉴가 다시 그려져도 고른 파일을 잃지 않게, 11/14)', (HTML.match(/id="imp-file"/g) || []).length === 1 && !/renderMenu\(\)[\s\S]{0,1500}id="imp-file"/.test(HTML.split('function renderMenu')[1].slice(0, 1600)), true);
// 판 종류마다 그리는 함수가 다 있어야 한다 (11/14: 다시 쓰다 내보내기 함수를 빠뜨려 모든 판이 안 열렸다)
{ const m2 = HTML.match(/\{ (pick: panePick[^}]*)\}\[S\.pane\.kind\]/); const fns = m2 ? m2[1].split(',').map(x => x.split(':')[1].trim()) : ['?'];
  sc.eq('⑧ 판 그리는 함수가 모두 있다', fns.filter(f => !new RegExp('function ' + f + '\\(').test(HTML)), []); }
sc.eq('⑧ 페이지는 옆으로 움직이지 않는다 (아이폰 왼쪽 잘림 11/14) · 표 가로 스크롤은 막지 않는다(touch-action 없음)', /html\{overflow-x:hidden/.test(HTML) && /\.stage\{overflow:hidden/.test(HTML) && !/touch-action:pan-y/.test(HTML.replace(/\n\.bkp\{[^}]*\}/, '')), true);   // 예외 하나: 부산 캠퍼스 출석 알약(1207-3 ⑩ — 옆으로 끌어 고르기, 페이지가 아니라 알약만)

// ㉓ 함께 쓰기 (R6) — 지어낸 이름 · 이메일
{
  const T0 = 1000;
  const bk = A.normBook({
    people: [{ id: 'pa', name: '가나다', roles: ['preach'], email: 'Ga@Example.com', at: T0 }, { id: 'pb', name: '라마바', roles: [], email: 'ra@example.com', at: T0 },
      { id: 'pc', name: '사아자', roles: [], at: T0 }, { id: 'pd', name: '지운분', email: 'del@example.com', at: T0, del: true }],
    visits: [{ id: 'v|2026-11-22', who: ['pa'], days: '토일', note: '처음', stay: [{ kind: 'hotel', name: '첫 호텔', status: '' }], at: T0 },
      { id: 'v|2026-11-29', who: ['pb'], days: '토일', at: T0 }, { id: 'v|2026-12-06', who: ['pa', 'pb'], days: '토일', at: T0 }] });
  const hotel = (n) => [{ kind: 'hotel', name: n, status: 'done', cost: 90000 }];
  sc.eq('㉓ 들어올 이메일 = 사람 탭 계정 이메일(작은 글자 · 지운 분 · 이메일 없는 분 빼고)', A.teamOf(bk), ['ga@example.com', 'ra@example.com']);
  sc.eq('㉓ 로그인 이메일 → 그 사람 (대소문자 상관없이)', [A.personByEmail(bk, 'GA@example.com').id, A.personByEmail(bk, 'zz@example.com'), A.personByEmail(bk, '')], ['pa', null, null]);
  // 교역자 칸 다듬기
  const st = A.normStaff({ email: 'GA@example.com', at: 5, visits: { 'v|2026-11-22': { stay: hotel('새 호텔'), stayAt: 2000, who: ['pb'], note: '몰래' }, 'bad': { stay: [], stayAt: 9 }, 'v|2026-13-01': { stay: [], stayAt: 9 }, 'v|2026-11-29': { travel: [{ dir: 'down', mode: 'KTX' }] } }, away: [{ from: '2026-12-01', to: '2026-12-03', note: '수술' }], awayAt: 2100, role: 'owner' });
  sc.eq('㉓ 교역자 칸: 이메일은 작은 글자 · 모르는 칸(who · note · role) · 틀린 날짜 · 고친 때 없는 칸은 버린다', [st.email, Object.keys(st.visits), Object.keys(st.visits['v|2026-11-22']), st.away.length, st.role], ['ga@example.com', ['v|2026-11-22'], ['stay', 'stayAt'], 1, undefined]);
  sc.eq('㉓ 이메일이 없거나 틀린 칸은 통째로 버린다', [A.normStaff({ visits: {} }), A.normStaff({ email: 'nope' }), A.normStaff(null)], [null, null, null]);
  // 받아들이기
  const sA = { email: 'ga@example.com', visits: { 'v|2026-11-22': { stay: hotel('새 호텔'), stayAt: 2000 }, 'v|2026-11-29': { stay: hotel('남의 방문'), stayAt: 2000 } }, away: [{ from: '2026-12-01', to: '2026-12-03' }], awayAt: 2100 };
  const r1 = A.absorb(bk, [sA]);
  const v1 = r1.book.visits.find(v => v.id === 'v|2026-11-22');
  sc.eq('㉓ 자기가 든 방문의 숙소를 받는다 — 고친 때 · 누가(그 사람) · 줄 at 은 커진다', [v1.stay[0].name, v1.stayAt, v1.stayBy, v1.at > T0, v1.note], ['새 호텔', 2000, 'pa', true, '처음']);
  sc.eq('㉓ 자기가 안 든 방문은 받지 않는다', r1.book.visits.find(v => v.id === 'v|2026-11-29').stay, []);
  sc.eq('㉓ 자기 부재를 받는다', [r1.book.people.find(p => p.id === 'pa').away, r1.book.people.find(p => p.id === 'pa').awayBy], [[{ from: '2026-12-01', to: '2026-12-03' }], 'pa']);
  sc.eq('㉓ 넣은 책은 그대로 (새 책을 돌려준다)', bk.visits.find(v => v.id === 'v|2026-11-22').stay[0].name, '첫 호텔');
  sc.eq('㉓ 바뀐 줄 id', r1.changed.sort(), ['pa', 'v|2026-11-22']);
  const r1b = A.absorb(r1.book, [sA]);
  sc.eq('㉓ 두 번 받아도 같다(바뀐 줄 없음 · 책 같음)', [r1b.changed, JSON.stringify(r1b.book) === JSON.stringify(r1.book)], [[], true]);
  sc.eq('㉓ 사람 탭에서 이메일을 지우면 그 분 칸은 받지 않는다', A.absorb(A.normBook(Object.assign(J(bk), { people: bk.people.map(p => p.id === 'pa' ? Object.assign({}, p, { email: '' }) : p) })), [sA]).changed, []);
  sc.eq('㉓ 지운 분의 이메일로는 받지 않는다', A.absorb(bk, [{ email: 'del@example.com', away: [{ from: '2026-12-01' }], awayAt: 3000 }]).changed, []);
  // HB 가 나중에 숙소를 고쳤으면 HB 가 이긴다 / 메모만 고쳤으면 교역자 숙소는 그대로 받는다
  const hb1 = J(bk); hb1.visits[0] = Object.assign({}, hb1.visits[0], { stay: hotel('HB 호텔'), stayAt: 2500, at: 2500 });
  sc.eq('㉓ HB 가 그 뒤에 숙소를 고쳤으면 HB 것', A.absorb(A.normBook(hb1), [sA]).book.visits.find(v => v.id === 'v|2026-11-22').stay[0].name, 'HB 호텔');
  const hb2 = J(bk); hb2.visits[0] = Object.assign({}, hb2.visits[0], { note: 'HB 메모', at: 2500 });
  const r2 = A.absorb(A.normBook(hb2), [sA]).book.visits.find(v => v.id === 'v|2026-11-22');
  sc.eq('㉓ HB 가 그 뒤에 메모만 고쳤으면 메모는 HB · 숙소는 교역자 (줄 at 이 아니라 칸마다 고친 때)', [r2.note, r2.stay[0].name, r2.at > 2500], ['HB 메모', '새 호텔', true]);
  // 두 분이 함께 간 방문: 나중 것이 이기고 순서와 상관없다
  const sB = { email: 'ra@example.com', visits: { 'v|2026-12-06': { stay: hotel('라 호텔'), stayAt: 3000 } } };
  const sA2 = { email: 'ga@example.com', visits: { 'v|2026-12-06': { stay: hotel('가 호텔'), stayAt: 2900 }, 'v|2026-12-06x': {} } };
  const o1 = A.absorb(bk, [sA2, sB]).book, o2 = A.absorb(bk, [sB, sA2]).book;
  sc.eq('㉓ 함께 간 방문 — 나중에 적은 분 것 · 순서 상관없이 같은 책', [o1.visits.find(v => v.id === 'v|2026-12-06').stay[0].name, JSON.stringify(o1) === JSON.stringify(o2)], ['라 호텔', true]);
  // 두 HB 기기: A 는 받아들였고 B 는 모른 채 메모를 고쳤다 → 합치면 숙소가 밀렸다가, 다시 받아들이면 돌아온다
  const devA = r1.book, devB = A.normBook(J(bk)); devB.visits[0] = A.normBook({ visits: [Object.assign({}, devB.visits[0], { note: 'B 메모', at: v1.at + 5 })] }).visits[0];
  const merged = A.mergeBook(devA, devB), healed = A.absorb(merged, [sA]).book.visits.find(v => v.id === 'v|2026-11-22');
  sc.eq('㉓ 두 HB 기기가 엇갈려도 교역자 칸을 다시 받으면 숙소가 돌아온다(교역자 칸은 지우지 않으므로)', [healed.note, healed.stay[0].name], ['B 메모', '새 호텔']);
  // 교역자가 숙소를 다 지웠으면 빈 것으로
  sc.eq('㉓ 교역자가 나중에 비우면 빈 숙소', A.absorb(r1.book, [{ email: 'ga@example.com', visits: { 'v|2026-11-22': { stay: [], stayAt: 4000 } } }]).book.visits.find(v => v.id === 'v|2026-11-22').stay, []);
  // 맞추기 · 계정 칸에 고친 때가 남는다
  const rt = A.normBook(J(r1.book));
  sc.eq('㉓ 고친 때 · 누가 · 가능 일정은 다듬기를 지나도 남는다', [rt.visits.find(v => v.id === 'v|2026-11-22').stayAt, A.normBook({ people: [{ id: 'q', name: '하하', can: [{ from: '2026-12-20' }], canAt: 7, canBy: 'q' }] }).people[0].can], [2000, [{ from: '2026-12-20', to: '2026-12-20' }]]);
  // 교역자 앱이 쓰는 조각
  const pt = A.staffPatch('ga@example.com', 'stay', 'v|2026-11-22', hotel('조각'), 5000);
  sc.eq('㉓ 쓰는 조각 — 그 방문 · 그 칸만 (금액은 싣지 않음 — 1117-Z 1)', pt, { email: 'ga@example.com', at: 5000, visits: { 'v|2026-11-22': { stay: [{ kind: 'hotel', name: '조각', status: 'done', cost: 0 }], stayAt: 5000 } } });
  const doc0 = { email: 'ga@example.com', visits: { 'v|2026-11-22': { travel: [{ dir: 'down', mode: 'KTX' }], travelAt: 10 }, 'v|2026-12-06': { stay: [], stayAt: 9 } }, away: [], awayAt: 3 };
  const doc1 = A.staffMerge(doc0, pt);
  sc.eq('㉓ 조각을 합쳐도 다른 방문 · 다른 칸은 그대로', [doc1.visits['v|2026-11-22'].travelAt, doc1.visits['v|2026-11-22'].stayAt, doc1.visits['v|2026-12-06'].stayAt, doc1.awayAt], [10, 5000, 9, 3]);
  // HB 가 고칠 때(put): 숙소 · 교통 · 부재가 바뀌면 그 칸의 고친 때가 지금, 다른 칸만 바뀌면 그대로
  { const b = A.normBook(J(r1.book)); const v = J(b.visits.find(x => x.id === 'v|2026-11-22'));
    A.put(b, 'visits', Object.assign({}, v, { note: '메모만' }), 'hb', 6000);
    const a1 = b.visits.find(x => x.id === 'v|2026-11-22');
    sc.eq('㉓ HB 가 메모만 고치면 숙소의 고친 때 · 누가는 그대로', [a1.stayAt, a1.stayBy, a1.at], [2000, 'pa', 6000]);
    A.put(b, 'visits', Object.assign({}, J(a1), { stay: hotel('HB 가 바꿈') }), 'hb', 7000);
    const a2 = b.visits.find(x => x.id === 'v|2026-11-22');
    sc.eq('㉓ HB 가 숙소를 고치면 숙소의 고친 때 = 지금, 누가 표시는 지움 · 교통은 그대로', [a2.stayAt, a2.stayBy, a2.travelAt], [7000, undefined, undefined]);
    sc.eq('㉓ … 그 뒤 예전 교역자 칸은 HB 것을 못 이긴다', A.absorb(b, [sA]).book.visits.find(x => x.id === 'v|2026-11-22').stay[0].name, 'HB 가 바꿈');
    const p0 = J(b.people.find(x => x.id === 'pa')); A.put(b, 'people', Object.assign({}, p0, { away: [] }), 'hb', 8000);
    const p1 = b.people.find(x => x.id === 'pa');
    sc.eq('㉓ HB 가 부재를 지우면 부재의 고친 때 = 지금(교역자 예전 부재가 되살아나지 않음)', [p1.away, p1.awayAt, A.absorb(b, [sA]).changed], [undefined, 8000, []]);
    const nb = A.normBook({}); A.put(nb, 'visits', { id: 'v|2026-12-13', who: [], note: 'x' }, 'hb', 9000);
    sc.eq('㉓ 숙소 없는 새 방문은 고친 때를 두지 않는다', nb.visits[0].stayAt, undefined);
  }
  // 콘솔에 붙이는 덩어리(문서) = 에뮬레이터로 시험한 규칙(tests/rules/rota.rules)
  { const blk = (txt) => { const m = txt.match(/^[ \t]*\/\/ ── 교역자 로테이션\(rota\) — 여기서부터 ──[\s\S]*?^[ \t]*\/\/ ── 교역자 로테이션 — 여기까지 ──/m); return m ? m[0].split('\n').map(l => l.trim()).filter(Boolean).join('\n') : null; };
    const doc = blk(fs.readFileSync(path.join(__dirname, '..', 'docs', 'rotation', 'firestore-rules.md'), 'utf8')), rules = blk(fs.readFileSync(path.join(__dirname, 'rules', 'rota.rules'), 'utf8'));
    sc.eq('㉓ 문서의 규칙 덩어리 = 에뮬레이터로 시험한 규칙', [!!doc, doc === rules], [true, true]);
    sc.eq('㉓ 규칙: 교역자 칸에 넣을 수 있는 칸 = normStaff 가 읽는 칸(+ 부산 불가한 날 nob, 1130 ⑨-2) + 내 화면 취향(ui)', /hasOnly\(\['email', 'at', 'v', 'visits', 'away', 'awayAt', 'can', 'canAt', 'ui', 'nob'\]\)/.test(rules || ''), true); }
  // 교역자 앱이 고친 방문 → 자기 칸에 쓸 것
  { const v0 = J(bk.visits.find(x => x.id === 'v|2026-11-22'));
    const v1 = Object.assign(J(v0), { stay: hotel('바꾼 호텔'), note: '몰래 메모', who: ['pb'] });
    sc.eq('㉓ 교역자가 고친 방문 → 숙소만 쓴다(메모 · 교역자는 버림)', A.staffEdits(v0, v1).map(x => [x.kind, x.val[0].name]), [['stay', '바꾼 호텔']]);
    sc.eq('㉓ 교통만 바꾸면 교통만', A.staffEdits(v0, Object.assign(J(v0), { travel: [{ dir: 'down', mode: 'KTX', time: '금 09:10', who: '' }] })).map(x => x.kind), ['travel']);
    sc.eq('㉓ 아무것도 안 바뀌면 없음 · 다른 방문이면 없음', [A.staffEdits(v0, J(v0)), A.staffEdits(v0, Object.assign(J(v0), { id: 'v|2026-11-29' }))], [[], []]);
  }
  // 교역자 화면은 HB 책에 쓰지 않는다 (실제 흐름은 tests/rules/rota.e2e.mjs)
  sc.eq('㉓ 계정에 쓰는 것은 주인(HB)만 · 교역자 화면은 이 기기 HB 칸에도 안 씀', [/function cloudSave\(\) \{\n  if \(VA\.on\) return;\n  if \(DEMO \|\| !FB\.user \|\| !FB\.db \|\| FB\.role !== 'owner'\) return;/.test(HTML), /function saveBook\(\) \{\n  if \(VA\.on\) \{[^\n]*\n  if \(FB\.role !== 'owner' && !DEMO && FB\.user\) return;/.test(HTML)], [true, true]);   // S3: 교역자 · 성도 · 손님 모두
  sc.eq('㉓ 교역자 누름은 한 곳에서 거른다(클릭 · 글자 칸)', [/if \(isStaff\(\) && !staffOk\(t, d\)\) return (?:VA\.on \? vaToast\('write'\) : )?toast/.test(HTML), /if \(isStaff\(\) && !t\.closest\('#pane'\)\) return;/.test(HTML)], [true, true]);
  sc.eq('㉓ 교역자가 고친 방문은 자기 칸에만(staffEdits → staffWrite)', /if \(isStaff\(\)\) \{ if \(!myVisit\(v\)\) return toast\(staffNoMsg\(\)\); for \(const x of staffEdits\(v, next\)\) staffWrite/.test(HTML), true);
  sc.eq('㉓ 모르는 갈래는 조각을 만들지 않는다', A.staffPatch('ga@example.com', 'note', 'v|2026-11-22', 'x', 1), null);
}

// ㉔ 가능 일정 (R6c) — 지어낸 이름
{
  const mk = () => { const b = A.normBook(null);
    ['가가', '나나', '다다'].forEach((n, i) => A.put(b, 'people', { id: 'c' + i, name: n, roles: ['preach', 'offer', 'lead', 'busan'] }, 'u', 1));
    A.put(b, 'visits', { id: 'v|2026-10-04', who: ['c0'] }, 'u', 1); A.put(b, 'visits', { id: 'v|2026-10-11', who: ['c1'] }, 'u', 1); A.put(b, 'visits', { id: 'v|2026-10-18', who: ['c2'] }, 'u', 1);
    return b; };
  const b1 = mk(); A.put(b1, 'people', Object.assign({}, b1.people.find(p => p.id === 'c1'), { can: [{ from: '2026-10-31', to: '2026-11-01', note: '이 주 좋아요' }] }), 'u', 2);
  sc.eq('㉔ 고르기 판에 \'가능 일정 · 까닭\'(초록)', [A.canOn(b1, 'c1', '2026-11-01').note, (A.pickNote(b1, 'c1', '2026-11-01', 'offer', ['sun1']) || {}).level, (A.pickNote(b1, 'c1', '2026-11-01', 'offer', ['sun1']) || {}).text], ['이 주 좋아요', 'ok', '가능 일정 · 이 주 좋아요']);
  sc.eq('㉔ 부재가 가능 일정보다 먼저(같은 날이면 빨강)', (() => { const b = mk(); A.put(b, 'people', Object.assign({}, b.people.find(p => p.id === 'c1'), { can: [{ from: '2026-11-01' }], away: [{ from: '2026-11-01' }] }), 'u', 2); return A.pickNote(b, 'c1', '2026-11-01', 'offer', ['sun1']).level; })(), 'bad');
}

// ㉕ 내 일정 (R8b) — 지어낸 이름. 오늘 = 2026-11-15(주일)
{
  const mk = () => { const b = A.normBook(null);
    A.put(b, 'people', { id: 'a', name: '가가', roles: ['preach', 'offer', 'lead', 'busan'], email: 'ga@example.com', away: [{ from: '2026-12-24', to: '2026-12-26', note: '휴가' }] }, 'u', 1);
    A.put(b, 'people', { id: 'b', name: '나나', roles: ['preach', 'offer', 'lead', 'busan'] }, 'u', 1);
    A.put(b, 'slots', { id: '2026-11-08|sun1|offer', who: ['a'] }, 'u', 1);   // 지난 것
    A.put(b, 'slots', { id: '2026-11-15|ll|offer', who: ['a'] }, 'u', 1);     // 오늘
    A.put(b, 'slots', { id: '2026-11-18|wed|preach', who: ['a'] }, 'u', 1);   // 다음 차례
    for (const sv of ['sun1', 'sun3']) A.put(b, 'slots', { id: '2026-11-22|' + sv + '|offer', who: ['a'] }, 'u', 1);
    A.put(b, 'visits', { id: 'v|2026-11-29', who: ['a', 'b'], days: '금토일', fri: true, stay: [{ kind: 'hotel', name: '호텔 나', status: 'done', cancelBy: '2026-11-25' }], travel: [{ dir: 'down', mode: 'KTX', time: '금 09:10' }] }, 'u', 1);
    A.put(b, 'slots', { id: '2026-12-11|fri|offer', who: ['a'] }, 'u', 1);
    A.put(b, 'slots', { id: '2026-12-13|ll|lead', who: ['a'] }, 'u', 1);
    A.put(b, 'visits', { id: 'v|2027-01-03', who: ['a'], days: '금토일', fri: true }, 'u', 1);   // 3주 밖 부산
    A.put(b, 'slots', { id: '2027-01-17|sun2|preach', who: ['a'] }, 'u', 1);   // 8주 밖
    return b; };
  const b = mk(), ah = A.myAhead(b, 'a', '2026-11-15', 8);
  sc.eq('㉕ 8주 창 = 이번 주 주일부터 8주(1/9 토)', [ah.from, ah.to], ['2026-11-15', '2027-01-09']);
  sc.eq('㉕ 오늘 것 · 다음 차례(오늘 뒤 가장 가까운 분당 자리)', [ah.todays.map(r => r.id), ah.next.id], [['2026-11-15|ll|offer'], '2026-11-18|wed|preach']);
  sc.eq('㉕ 가까운 부산 = 3주 안에 떠나는 방문(머무는 첫날 11/27)', [ah.trip.id, ah.trip.date, ah.trip.end], ['v|2026-11-29', '2026-11-27', '2026-11-29']);
  sc.eq('㉕ 그다음: 오늘 · 다음 차례 · 가까운 부산은 빼고 날짜순 — 3주 밖 부산은 줄로 남는다 · 지난 것 · 8주 밖은 없음', ah.rest.map(r => r.id), ['2026-11-22|sun1|offer', '2026-12-11|fri|offer', '2026-12-13|ll|lead', 'v|2027-01-03']);
  sc.eq('㉕ 8주 횟수(같은 날 주일 예배는 한 번)', ah.tally, { preach: 1, offer: 3, lead: 1, busan: 2 });
  sc.eq('㉕ 지금 머무는 방문도 가까운 부산', A.myAhead(b, 'a', '2026-11-28', 8).trip.id, 'v|2026-11-29');
  sc.eq('㉕ 맡은 것이 없는 분: 모두 비고 횟수 0', (x => [x.todays, x.next, x.trip, x.rest, x.tally.offer])(A.myAhead(b, 'b', '2026-12-06', 8)), [[], null, null, [], 0]);
  sc.eq('㉕ 날 수 세기', [A.dayGap('2026-11-15', '2026-11-18'), A.dayGap('2026-12-30', '2027-01-02'), A.dayGap('2026-11-15', '2026-11-15')], [3, 3, 0]);
  const wk = A.myWeeks(b, 'a', '2026-11-15', 8);
  sc.eq('㉕ 한 줄이 한 주: 여덟 줄 · 주일마다', wk.map(w => w.sun), ['2026-11-15', '2026-11-22', '2026-11-29', '2026-12-06', '2026-12-13', '2026-12-20', '2026-12-27', '2027-01-03']);
  sc.eq('㉕ 11/15 주: 주일 헌금 · 수요 설교', [wk[0].sunItems.map(r => r.role), wk[0].mid.map(r => r.id), wk[0].fri, wk[0].bs], [['offer'], ['2026-11-18|wed|preach'], [], []]);
  sc.eq('㉕ 주를 넘는 부산(금토 + 다음 주일): 떠나는 주에 적고 다음 주에는 이어짐(cont)', [wk[1].bs.map(x => [x.id, x.cont]), wk[2].bs.map(x => [x.id, x.cont])], [[['v|2026-11-29', false]], [['v|2026-11-29', true]]]);
  sc.eq('㉕ 금요 · 예배인도 · 내가 적은 부재는 그 주 줄에', [wk[3].fri.map(r => r.id), wk[4].sunItems.map(r => r.role), wk[5].away.map(a => a.note), wk[4].away], [['2026-12-11|fri|offer'], ['lead'], ['휴가'], []]);
  const tc = A.tripChecks(b, b.visits.find(v => v.id === 'v|2026-11-29'), 'a'), by = Object.fromEntries(tc.items.map(x => [x.key, x]));
  sc.eq('㉕ 부산 준비: 숙소 됨(취소 기한) · 내려감 됨 · 올라옴 아직 · 넷째 금요일은 금요 이름 없음 · 겹침 없음', [by.stay.state, by.stay.cancelBy, by.down.state, by.down.text, by.up.state, 'fri' in by, by.clash.state, 'staff' in by], ['done', '2026-11-25', 'done', 'KTX 금 09:10', 'todo', false, 'done', false]);
  sc.eq('㉕ 부산 준비 셈: 알림은 빼고 넷 가운데 셋', [tc.done, tc.total], [3, 4]);
  const b2 = mk(); A.put(b2, 'slots', { id: '2026-11-29|sun2|offer', who: ['a'] }, 'u', 2); A.put(b2, 'marks', { id: 'm|2026-11-29', tags: ['극동방송'] }, 'u', 2);
  const tc2 = A.tripChecks(b2, b2.visits.find(v => v.id === 'v|2026-11-29'), 'a'), by2 = Object.fromEntries(tc2.items.map(x => [x.key, x]));
  sc.eq('㉕ 부산에 있는 날 분당 자리 = 겹침(빨강) · 극동방송 주에 동행이 비면 아직', [by2.clash.state, by2.clash.slots, by2.staff.state, tc2.done, tc2.total], ['bad', ['2026-11-29|sun2|offer'], 'todo', 2, 5]);
  sc.eq('㉕ 숙소가 없거나 대화 중이면 아직 · 첫째 금요일 = AWAKE(알림만) · 부재인 날이면 겹침', (() => { const v = b.visits.find(x => x.id === 'v|2027-01-03'); const x = A.tripChecks(b, v, 'a').items; const c = mk(); A.put(c, 'visits', { id: 'v|2026-12-27', who: ['a'], days: '토일', stay: [{ name: '댁', kind: 'home', status: 'ask' }] }, 'u', 3);
    const y = Object.fromEntries(A.tripChecks(c, c.visits.find(q => q.id === 'v|2026-12-27'), 'a').items.map(q => [q.key, q])); return [x[0].state, x.find(q => q.key === 'fri').state + ' ' + x.find(q => q.key === 'fri').text, y.stay.state, y.stay.open, y.clash.state, y.clash.away]; })(), ['todo', 'info AWAKE', 'todo', true, 'bad', '2026-12-26']);
  // 내 화면 취향
  sc.eq('㉕ 처음 값(1212-T): HB · 교역자 모두 오늘 탭 · 이름은 굵게 + 노랑 — 이미 정한 첫 화면(마지막에 본 화면 · 내 일정 …)은 그대로', [A.normUi(null), A.normUi(null, true), A.normUi({ home: 'last' }).home, A.normUi({ home: 'month:mine' }, true).home], [{ home: 'today', name: { b: true, c: '', h: 'yellow' }, at: 0 }, { home: 'today', name: { b: true, c: '', h: 'yellow' }, at: 0 }, 'last', 'month:mine']);
  sc.eq('㉕ 모르는 화면 · 색은 버린다 · 굵게 끔 · 음영 없음은 그대로 남는다', A.normUi({ home: 'nowhere', name: { b: 0, c: 'neon', h: '' }, at: 9, extra: 1 }), { home: 'today', name: { b: false, c: '', h: '' }, at: 9 });
  sc.eq('㉕ 교역자에게 없는 화면(사람 탭)은 처음 값(오늘)으로', [A.normUi({ home: 'people' }, true).home, A.normUi({ home: 'people' }).home], ['today', 'people']);
  sc.eq('㉕ 첫 화면 → 탭 · 보기 (마지막에 본 화면은 손대지 않음)', [A.homeTo('last'), A.homeTo('week'), A.homeTo('month:mine'), A.homeTo('busan'), A.homeTo('x'), A.homeTo('today')], [null, { tab: 'week' }, { tab: 'month', mview: 'mine' }, { tab: 'busan' }, null, { tab: 'today' }]);
  sc.eq('㉕ 고를 수 있는 첫 화면은 탭 · 보기 이름 그대로', [A.HOMES.filter(h => h.startsWith('month:')).map(h => h.slice(6)).every(k => new RegExp('\\n  ' + k + ': \\{ name:').test(HTML)), A.HOMES.length], [true, 13]);   // 1121-G G3b: 부산 예배팀 · 예배위원 더함
  const pt = A.staffPatch('ga@example.com', 'ui', '', { home: 'busan', name: { b: true, c: 'blue', h: '' } }, 7000);
  sc.eq('㉕ 교역자가 쓰는 조각 — ui 한 칸(고친 때 포함)', pt, { email: 'ga@example.com', at: 7000, ui: { home: 'busan', name: { b: true, c: 'blue', h: '' }, at: 7000 } });
  sc.eq('㉕ ⚠️ 책에는 섞이지 않는다 — 받아들이기는 ui 를 읽지 않고(바뀐 줄 없음), 교역자 칸 다듬기에도 없다', [A.absorb(b, [pt]).changed, 'ui' in A.normStaff(pt), JSON.stringify(A.absorb(b, [pt]).book) === JSON.stringify(A.normBook(b))], [[], false, true]);
  sc.eq('㉕ 조각을 합쳐도 숙소 · 부재는 그대로', (d => [d.awayAt, d.ui.home])(A.staffMerge({ email: 'ga@example.com', away: [], awayAt: 5 }, pt)), [5, 'busan']);
  sc.eq('㉕ 내 이름 자리: 여러 번 · 앞뒤가 한글이면(다른 이름의 일부) 건너뜀 · 가운뎃점 · 빈칸 · 괄호 옆은 찾음', [A.nameSpans('가가 · 나나 / 가가', '가가'), A.nameSpans('가가다 · 다가가 · (가가)', '가가'), A.nameSpans('가가', ''), A.nameSpans('', '가가')], [[[0, 2], [10, 12]], [[13, 15]], [], []]);
  sc.eq('㉕ HB 의 ui 는 책 밖 맨 위 칸에 · 교역자는 자기 칸에(거절돼도 이 기기엔 남음)', [/\.doc\(FB\.user\.uid\)\.set\(\{ ui: UI_OF\(\) \}, \{ mergeFields: \['ui'\] \}\)/.test(HTML), /staffPatch\(FB\.user\.email, 'ui', '', UI_OF\(\), Date\.now\(\)\)/.test(HTML)], [true, true]);
  sc.eq('㉕ 사람 알약: 열 때마다 내가 먼저(이 기기에 기억한 사람보다 앞)', /function mePerson\(ps\) \{ return ps\.find\(p => p\.id === S\.mine\) \|\| ps\.find\(p => p\.id === selfPid\(\)\) \|\| ps\.find\(p => p\.id === PREF\.me\) \|\| ps\[0\]; \}/.test(HTML), true);
}

// ㉖ 예약 읽기 (R9) — 지어낸 숙소 이름
{
  const P = A.parseBookings;
  sc.eq('㉖ 울타리 · 앞말이 붙어도 배열만 읽는다', P('여기 있습니다\n```json\n[{"hotel":"바다 호텔","checkIn":"2026-11-27","checkOut":"2026-11-29","total":"₩180,000","currency":"krw","ref":12345}]\n```').map(b => [b.hotel, b.checkIn, b.checkOut, b.total, b.currency, b.ref]), [['바다 호텔', '2026-11-27', '2026-11-29', 180000, 'KRW', '12345']]);
  sc.eq('㉖ 객체 하나 · 점 날짜 · 빈 답 · 깨진 답', [P('{"hotel":"언덕 스테이","checkIn":"2026.12.04"}')[0].checkIn, P('[]'), P('예약 없음'), P('[{"hotel":"","checkIn":""}]')], ['2026-12-04', [], [], []]);
  sc.eq('㉖ 체크아웃이 체크인보다 앞이면 버림 · 환불 불가면 기한 지움 · 시각 두 자리', (b => [b.checkOut, b.cancelBy, b.nofree])(A.normBooking({ hotel: 'x', checkIn: '2026-11-27', checkOut: '2026-11-26', cancelBy: '2026-11-20', nofree: true })).concat(A.normBooking({ hotel: 'x', checkIn: '2026-11-27', cancelBy: '2026-11-20', cancelAt: '9:00' }).cancelAt), ['', '', true, '09:00']);
  sc.eq('㉖ 박수 = 체크인 ~ 체크아웃', [A.bookingNights({ checkIn: '2026-11-27', checkOut: '2026-11-29' }), A.bookingNights({ checkIn: '2026-11-27', checkOut: '' })], [2, 0]);

  const b = A.normBook({ people: [{ id: 'a', name: '가가', roles: ['busan'] }], visits: [
    { id: 'v|2026-11-29', who: ['a'], days: '금토일', stay: [{ kind: 'hotel', name: '바다 호텔', ref: 'R-1', status: 'done' }] },
    { id: 'v|2026-12-13', who: ['a'], days: '토일', stay: [] }] });
  const V = (ci) => (A.bookingVisit(b, { checkIn: ci }) || {}).id || null;
  sc.eq('㉖ 맞는 방문: 머무는 날 안 · 첫날 하루 전 · 밖이면 없음', [V('2026-11-27'), V('2026-11-28'), V('2026-12-11'), V('2026-12-12'), V('2026-12-01'), V('')], ['v|2026-11-29', 'v|2026-11-29', 'v|2026-12-13', 'v|2026-12-13', null, null]);
  sc.eq('㉖ 예약번호 저장(다듬기에서 살아남음) · 이미 넣은 예약', [b.visits[0].stay[0].ref, A.bookingSeen(b, { ref: 'R-1' }), A.bookingSeen(b, { ref: 'R-2' }), A.bookingSeen(b, { ref: '' })], ['R-1', true, false, false]);

  const list = [{ kind: 'hotel', name: '바다 호텔' }, { kind: 'hotel', name: '언덕스테이 해변점' }, { kind: 'home', name: '어느 댁' }];
  const d0 = { kind: 'home', name: '', status: '', cost: 0, nights: 1, for: '남', imgs: ['iabcdef1'] };
  const bk = A.normBooking({ hotel: 'Hotel 바다', checkIn: '2026-11-27', checkOut: '2026-11-29', total: 180000, currency: 'KRW', ref: 'R-9', cancelBy: '2026-11-24', cancelAt: '23:59' });
  const d1 = A.bookingToDraft(d0, bk, list);
  sc.eq('㉖ 초안: 목록의 같은 숙소 이름으로 · 호텔 · 박 · 금액 · 예약 완료 · 기한 · 예약번호 · 누가 · 사진은 그대로', [d1.kind, d1.name, d1._new, d1.nights, d1.cost, d1.status, d1.cancelBy, d1.cancelAt, d1.ref, d1.for, d1.imgs], ['hotel', '바다 호텔', false, 2, 180000, 'done', '2026-11-24', '23:59', 'R-9', '남', ['iabcdef1']]);
  sc.eq('㉖ 원래 초안은 그대로(복사본에 채움)', [d0.kind, d0.name], ['home', '']);
  const d2 = A.bookingToDraft(Object.assign({}, d0, { cost: 50000, cancelBy: '2026-11-01' }), A.normBooking({ hotel: '처음 보는 숙소', checkIn: '2026-11-27', total: 120, currency: 'USD', nofree: true, cancelled: true }), list);
  sc.eq('㉖ 목록에 없으면 새 호텔 · 원화가 아니면 금액 그대로 · 환불 불가 · 취소됨', [d2.name, d2._new, d2.cost, d2.nofree, d2.cancelBy, d2.status], ['처음 보는 숙소', true, 50000, true, undefined, 'cancel']);
  sc.eq('㉖ 띄어쓰기 · 덧말이 달라도 목록 이름과 맞춘다', A.bookingToDraft(d0, A.normBooking({ hotel: '언덕 스테이 해변점 (부산)', checkIn: '2026-11-27' }), list).name, '언덕스테이 해변점');
  sc.eq('㉖ 한 줄 알림', [A.bookingLine(bk), A.bookingLine(A.normBooking({ hotel: 'x', checkIn: '2026-11-27', total: 120, currency: 'USD', cancelled: true }))], ['Hotel 바다 · 11/27~11/29 · 180,000원', 'x · 11/27 · USD 120 · 취소됨']);
  sc.eq('㉖ AI 에 보낼 말: JSON 배열 · 짐작 금지 · 사진/메일 갈림', [/JSON 배열/.test(A.bookingPrompt('img')), /짐작해서 채우지 말 것/.test(A.bookingPrompt('mail')), /메일/.test(A.bookingPrompt('mail')), /그림/.test(A.bookingPrompt('img'))], [true, true, true, true]);
  sc.eq('㉖ ⚠️ 읽은 것은 초안에만 — 책을 고치는 저장(visitApply · saveBook)을 부르지 않는다', (() => { const f = HTML.slice(HTML.indexOf('function fillStay('), HTML.indexOf('async function readStayImg(')); return [f.length > 50, /visitApply|saveBook|cloudSave/.test(f)]; })(), [true, false]);
  sc.eq('㉖ 열쇠: 셀 inside 사본 → 계정 cellbook 읽기만(쓰지 않음) · 교역자는 안 됨', [/lsGet\('cell_ai_key', ''\)/.test(HTML), /collection\('cellbook'\)\.doc\(FB\.user\.uid\)\.get\(\)/.test(HTML), /collection\('cellbook'\)[^;]*\.(set|update|delete)\(/.test(HTML), /function aiCan\(\) \{ return \(DEMO && !VA\.on\) \|\| \(!!FB\.user && !isStaff\(\)\); \}/.test(HTML)], [true, true, false, true]);
}

// ㉗ 메일에서 찾기 (R9b) — 지어낸 숙소 · 메일
{
  sc.eq('㉗ 찾는 말: 아고다 · 트립닷컴 · 1년', [/agoda\.com/.test(A.MAIL_Q), /trip\.com/.test(A.MAIL_Q), /newer_than:365d/.test(A.MAIL_Q)], [true, true, true]);
  sc.eq('㉗ HTML → 글: 스타일 · 태그 빼고 줄 나눔 · 글자 표시 풀기', A.htmlText('<style>.x{}</style><div>바다&nbsp;호텔</div><table><tr><td>체크인</td><td>2026-11-27</td></tr></table>A &amp; B').replace(/\n+/g, '\n'), '바다 호텔\n체크인 2026-11-27\nA & B');
  const c = A.mailClean('예약자 hb@example.com 연락처 010-1234-5678 / +82 51 123 4567\n체크인 2026-11-27 예약번호 1234567890 https://x.example/a?b=1');
  sc.eq('㉗ 다듬기: 메일 주소 · 전화 · 링크 지움, 날짜 · 예약번호는 남김', [/@/.test(c), /1234-5678/.test(c), /123 4567/.test(c), /https/.test(c), /2026-11-27/.test(c), /1234567890/.test(c)], [false, false, false, false, true, true]);
  sc.eq('㉗ 길이 상한', A.mailClean('가'.repeat(9000)).length, 5000);
  sc.eq('㉗ 메일 번호를 함께 받게 묻는다', /"mail": 그 메일 번호/.test(A.mailPrompt()), true);
  const mails = [
    { at: 100, b: [{ hotel: '바다 호텔', checkIn: '2026-11-27', checkOut: '2026-11-29', ref: 'R1', total: 180000 }] },
    { at: 300, b: [{ hotel: '바다 호텔', checkIn: '2026-11-27', checkOut: '2026-11-29', ref: 'R1', cancelled: true }] },
    { at: 200, b: [{ hotel: '언덕 스테이', checkIn: '2026-12-11', ref: '' }, { hotel: '언덕스테이', checkIn: '2026-12-11', total: 90000 }, { hotel: '', checkIn: '' }] },
    { at: 50, b: [{ hotel: '옛 호텔', checkIn: '2026-10-01', ref: 'OLD' }] }];
  const bk = A.mailBookings(mails);
  sc.eq('㉗ 같은 예약번호는 나중 메일이 이김(예약 → 취소) · 번호 없으면 숙소 + 체크인으로 하나 · 빈 예약 버림 · 체크인 순', bk.map(b => [b.hotel, b.ref, b.cancelled]), [['옛 호텔', 'OLD', false], ['바다 호텔', 'R1', true], ['언덕스테이', '', false]]);
  sc.eq('㉗ 메일 순서가 바뀌어도 같은 답', JSON.stringify(A.mailBookings(mails.slice().reverse())) === JSON.stringify(bk), true);
  const b = A.normBook({ people: [{ id: 'a', name: '가가', roles: ['busan'] }], visits: [
    { id: 'v|2026-11-29', who: ['a'], days: '금토일', stay: [{ kind: 'home', name: '어느 댁' }, { kind: 'hotel', name: '바다 호텔', status: 'ask' }] },
    { id: 'v|2026-12-13', who: ['a'], days: '금토일', stay: [{ kind: 'hotel', name: '언덕스테이', status: 'done', ref: 'Q9' }] }] });
  const rows = A.mailRows(b, bk, '2026-11-15');
  sc.eq('㉗ 화면 줄: 이레 넘게 지난 예약은 뺌 · 맞는 방문 · 들어 있음', rows.map(r => [r.bk.hotel, (r.visit || {}).id || null, r.seen]), [['바다 호텔', 'v|2026-11-29', false], ['언덕스테이', 'v|2026-12-13', false]]);
  sc.eq('㉗ 넣을 자리: 같은 예약번호 → 예약 완료 아닌 호텔 줄 → 새 줄', [A.mailSlot(b.visits[0], { ref: 'R1' }), A.mailSlot(b.visits[1], { ref: 'Q9' }), A.mailSlot(b.visits[1], { ref: 'Z' })], [1, 0, -1]);
  sc.eq('㉗ ⚠️ 넣기는 초안까지 — mailPut 은 저장을 부르지 않는다', (() => { const f = HTML.slice(HTML.indexOf('function mailPut('), HTML.indexOf('async function mailConnect(')); return [f.length > 50, /fillStay\(/.test(f), /visitApply|saveBook|cloudSave/.test(f)]; })(), [true, true, false]);
  sc.eq('㉗ 메일은 이 기기에 저장하지 않는다 — 기억하는 것은 메일 id 별 뽑은 예약(at · b)뿐', /cache\[g\.id\] = \{ at: \+g\.internalDate \|\| 0, b: got\.filter/.test(HTML), true);
  sc.eq('㉗ 옛 서버면(mail 을 안 돌려줌) 연결 화면으로 보내지 않는다', /if \(!j\.mail\) return toast\(/.test(HTML), true);

  const src = fs.readFileSync(path.join(__dirname, '..', 'gcal-functions', 'src', 'index.js'), 'utf8');
  const MS = new Function(src.match(/^const MAIL_SCOPES = .*$/m)[0].replace('const MAIL_SCOPES =', 'return'))();
  const okRet = new Function(src.match(/^const okRet = .*$/m)[0].replace('const okRet =', 'return'))();
  sc.eq('㉗ 서버: 메일 권한은 읽기만(gmail.readonly) — 보내기 · 지우기 · 전체 권한 없음', [MS.includes('https://www.googleapis.com/auth/gmail.readonly'), MS.some(x => /gmail\.(send|modify|compose)|mail\.google\.com/.test(x)), MS.some(x => /calendar|drive/.test(x))], [true, false, false]);
  sc.eq('㉗ 서버: 메일 열쇠는 따로(gmailTokens) · 캘린더 권한과 합치지 않음(include_granted_scopes 빼기)', [/mail \? "gmailTokens" : "gcalTokens"/.test(src), /\.\.\.\(mail \? \{\} : \{ include_granted_scopes: "true" \}\)/.test(src), /set\(\{ uid, ret, mail, exp/.test(src), /tokDoc\(s\.uid, s\.mail === true\)/.test(src)], [true, true, true, true]);
  sc.eq('㉗ 서버: 돌아갈 자리 — 로테이션 · 심방 노트 · BLOCK7 만', ['https://sweeter.my/rotation/', 'https://sweeter.my/care/', 'https://block7.my/', 'https://sweeter.my/', 'https://sweeter.my/cell/', 'https://sweeter.my.evil.com/rotation/'].map(okRet), [true, true, true, false, false, false]);
}

// ㉘ 부산에서 무엇을 인도하나 (R11, HB 11/16) — 머무는 날과 인도는 따로다. 기본값은 비움. (R12 A 부터 모양은 lead 하나 — 옛 칸은 읽을 때 옮김)
{
  const NV = (o) => A.normBook({ visits: [Object.assign({ id: 'v|2026-11-22', days: '금토일', at: 1 }, o)] }).visits[0];
  const v0 = NV({});
  sc.eq('㉘ 기본은 비움 — 인도 칸이 없다(옛 방문도 그대로 같은 모양) · 옛 칸 이름도 남지 않음', ['lead' in v0, 'fri' in v0, 'sunLead' in v0, 'sunLay' in v0, 'll' in v0], [false, false, false, false, false]);
  const v1 = NV({ fri: true, sunLead: 'staff', ll: true });
  sc.eq('㉘ 옛 칸(R11 · b8) 교역자 금요 · 주일 · LL → lead 세 칸 교역자로 옮겨 읽음 · 옛 칸 이름은 버림', [v1.lead, 'fri' in v1, 'sunLead' in v1, 'll' in v1], [{ fri: { m: 'staff' }, sun: { m: 'staff' }, ll: { m: 'staff' } }, false, false, false]);
  const v2 = NV({ sunLead: 'lay', sunLay: 'pl' }), v3 = NV({ sunLead: 'staff', sunLay: 'pl' }), v4 = NV({ sunLead: '아무거나', ll: 'yes' });
  sc.eq('㉘ 옛 칸: 주일예배 성도 인도자(그분 id) · 교역자면 성도 id 를 버림 · 모르는 값은 비움', [v2.lead, v3.lead, v4.lead], [{ sun: { m: 'lay', p: 'pl' } }, { sun: { m: 'staff' } }, { ll: { m: 'staff' } }]);
  const nb = A.normBook({ people: [{ id: 'pl', name: '오세움', kind: 'lay', roles: [] }], visits: [] });
  sc.eq('㉘ 맡은 것 알약 — 금요 이름 · 주일 · LL (그 금요가 금1~3 일 때만 금요 이름)',
    [A.visitLeads(nb, NV({ fri: true, sunLead: 'staff', ll: true })).map(x => x.k + ':' + x.text),
     A.visitLeads(nb, NV({ sunLead: 'lay', sunLay: 'pl' })).map(x => x.k + ':' + x.text),
     A.visitLeads(nb, NV({ sunLead: 'lay' })).map(x => x.k + ':' + x.text),
     A.visitLeads(nb, NV({})).length],
    [['fri:ENCOUNTER 인도', 'sun:주일예배 인도', 'll:LL 인도'], ['lay:주일예배 · 오세움'], ['lay:주일예배 · 성도 인도자'], 0]);
  sc.eq('㉘ 금요일에 머물지 않으면 교역자 금요 인도는 없다 · 주일에 머물지 않으면 교역자 주일 · LL 도 없다',
    [A.visitLeads(nb, NV({ days: '토일', fri: true })).length, A.visitLeads(nb, A.normBook({ visits: [{ id: 'v|2026-11-18', days: '수', sunLead: 'staff', ll: true, at: 1 }] }).visits[0]).length], [0, 0]);
  sc.eq('㉘ 새 방문을 만들 때 인도는 비움', /put\(S\.book, 'visits', Object\.assign\(\{ id, who: \[\], days: [^}]*'' \}, tt \? \{ title: tt \} : \{\}\), byNow\(\)/.test(HTML), true);
}

// ㉙ 부산 인도 세 갈래 (R12 A, HB 11/16) — 금요 · 주일예배 · 라이프라인 모두 '교역자 / 성도(이름) / 중계(인도자 없음)' 중 하나, 기본 비움
{
  const NV = (o, id, days) => A.normBook({ visits: [Object.assign({ id: id || 'v|2026-11-22', days: days || '금토일', at: 1 }, o)] }).visits[0];
  const ppl = [{ id: 'pl', name: '오세움', kind: 'lay', roles: ['lead'] }, { id: 'pm', name: '하로운', kind: 'lay', roles: ['lead'] }, { id: 'a', name: '가', roles: ['busan', 'offer'] }];
  const nb = A.normBook({ people: ppl, visits: [] });
  const all = NV({ lead: { fri: { m: 'lay', p: 'pm' }, sun: { m: 'relay' }, ll: { m: 'lay', p: 'pl' } } });
  sc.eq('㉙ 세 갈래 모두 받는다 — 금요 성도 · 주일 중계 · LL 성도', all.lead, { fri: { m: 'lay', p: 'pm' }, sun: { m: 'relay' }, ll: { m: 'lay', p: 'pl' } });
  const bad = NV({ lead: { fri: { m: 'boss' }, sun: { m: 'relay', p: 'pl' }, ll: 'staff', tue: { m: 'staff' } } });
  sc.eq('㉙ 다듬기: 모르는 갈래 · 모르는 예배 · 모양이 틀린 칸은 버림 · 중계 · 교역자에는 성도 id 가 붙지 않음', bad.lead, { sun: { m: 'relay' } });
  sc.eq('㉙ lead 가 있으면 옛 칸은 보지 않는다(옮긴 뒤 다시 섞이지 않게)', NV({ lead: { sun: { m: 'relay' } }, fri: true, ll: true }).lead, { sun: { m: 'relay' } });
  sc.eq('㉙ 빈 lead 는 칸 자체가 없다', 'lead' in NV({ lead: { fri: null } }), false);
  sc.eq('㉙ 알약 — 성도는 그분 이름, 중계는 \'중계\'(무채색 · 테두리)',
    A.visitLeads(nb, all).map(x => [x.k, x.svc, x.m, x.p, x.date, x.text].join('|')),
    ['lay|fri|lay|pm|2026-11-20|ENCOUNTER · 하로운', 'relay|sun|relay||2026-11-22|주일예배 중계', 'lay|ll|lay|pl|2026-11-22|LL · 오세움']);
  // 교역자가 토요일에 올라와도 주일은 중계 · 성도 인도로 적을 수 있다 — 교역자 인도만 머무는 날을 본다
  const sat = NV({ lead: { fri: { m: 'staff' }, sun: { m: 'relay' }, ll: { m: 'lay', p: 'pl' } } }, 'v|2026-11-22', '금토');
  sc.eq('㉙ 주일에 머물지 않아도 주일 중계 · LL 성도는 보인다(교역자 몫이 아님)', A.visitLeads(nb, sat).map(x => x.k), ['fri', 'relay', 'lay']);
  const sat2 = NV({ lead: { sun: { m: 'staff' } } }, 'v|2026-11-22', '금토');
  sc.eq('㉙ 주일에 머물지 않는데 교역자 주일 인도 = 안 보임(옛 자료)', A.visitLeads(nb, sat2).length, 0);
  sc.eq('㉙ 금4 · 금5 주에는 부산 금요예배가 없다 — 금요 인도는 어느 갈래든 안 보임',
    A.visitLeads(nb, NV({ lead: { fri: { m: 'relay' } } }, 'v|2026-11-29', '금토일')).length, 0);
  sc.eq('㉙ 방문의 요일 범위 밖(수요 방문의 다음 주일)은 받지 않는다',
    [A.leadOpen(NV({}, 'v|2026-11-18', '수'), 'sun'), A.leadOpen(NV({}, 'v|2026-11-22'), 'sun'), A.leadOpen(NV({}, 'v|2026-11-22'), 'fri'), A.leadOpen(NV({}, 'v|2026-11-29'), 'fri')], [false, true, true, false]);
  sc.eq('㉙ 인도 날짜 — 금요 = 방문 주일 이틀 전, 주일 · LL = 방문 주일', [A.leadDate(all, 'fri'), A.leadDate(all, 'sun'), A.leadDate(all, 'll')], ['2026-11-20', '2026-11-22', '2026-11-22']);
  sc.eq('㉙ leadIs · leadOf', [A.leadIs(all, 'sun', 'relay'), A.leadIs(all, 'sun', 'staff'), A.leadOf(all, 'fri').p, A.leadOf(NV({}), 'fri')], [true, false, 'pm', null]);
  // 성도 인도자가 그 날 부산 예배를 인도하는데 분당 자리도 맡으면 빨강
  const cb = A.normBook({ people: ppl, visits: [all], slots: [{ id: '2026-11-22|ll|lead', who: ['pl'], at: 1 }, { id: '2026-11-22|sun2|lead', who: ['pm'], at: 1 }] });
  const cs = A.conflicts(cb, '2026-11-15', '2026-11-28', '2026-11-16').filter(c => c.lead);
  sc.eq('㉙ 겹침: 부산 LL 성도 인도자가 분당 LL 인도도 맡음 = 빨강 한 건(다른 날 · 다른 분은 아님)', cs.map(c => [c.level, c.pid, c.slot, c.lead]), [['bad', 'pl', '2026-11-22|ll|lead', 'll']]);
  sc.eq('㉙ 겹침 글', A.conflictText(cb, cs[0]), '오세움 — 11/22(주일) 부산 라이프라인 인도인데 분당 LL 예배인도');
  sc.eq('㉙ 중계 · 교역자 인도는 이 겹침을 만들지 않는다(교역자는 머무는 날 겹침으로 이미 본다)',
    A.conflicts(A.normBook({ people: ppl, visits: [NV({ lead: { sun: { m: 'relay' }, ll: { m: 'staff' } } })], slots: [{ id: '2026-11-22|ll|lead', who: ['pl'], at: 1 }] }), '2026-11-15', '2026-11-28', '2026-11-16').filter(c => c.lead).length, 0);
  // 맞추기: 나중에 고친 인도가 이긴다 · 낡은 앱(b8)이 lead 를 모른 채 다른 방문을 고쳐 써도 lead 는 남는다
  const nw = A.normBook({ people: ppl, visits: [Object.assign(J(all), { at: 5 }), { id: 'v|2026-11-29', days: '토일', at: 5 }] });
  const ol = J(nw); delete ol.visits[0].lead; ol.visits[0].fri = true; ol.visits[0].at = 5; ol.visits[1].note = '낡은 앱이 고침'; ol.visits[1].at = 9;
  const pk = A.pickDoc(null, { b10: J(nw), b8: ol });
  sc.eq('㉙ 낡은 앱(b8)과 합쳐도 새 칸(b10)의 세 갈래는 그대로 · 낡은 앱이 고친 다른 방문도 받음 · 옛 칸을 치우려 한 번 씀',
    [pk.book.visits[0].lead, pk.book.visits[1].note, pk.push], [all.lead, '낡은 앱이 고침', true]);
  const late = J(nw); late.visits[0].lead = { sun: { m: 'staff' } }; late.visits[0].at = 7;
  sc.eq('㉙ 다른 기기가 나중에 인도를 고치면 그쪽이 이긴다(어느 순서로 합쳐도)', [A.mergeBook(nw, late).visits[0].lead, A.mergeBook(late, nw).visits[0].lead], [{ sun: { m: 'staff' } }, { sun: { m: 'staff' } }]);
  sc.eq('㉙ R11 자료(b8 만, 옛 칸) → 그대로 옮겨 읽고 b10 으로 쓴다',
    (r => [r.book.visits[0].lead, r.push])(A.pickDoc(null, { b8: { visits: [{ id: 'v|2026-11-22', days: '금토일', fri: true, sunLead: 'lay', sunLay: 'pl', ll: true, at: 3 }] } })),
    [{ fri: { m: 'staff' }, sun: { m: 'lay', p: 'pl' }, ll: { m: 'staff' } }, true]);
  // 가져오기 파일(시트의 금n 칸 = fri: true)도 같은 길로 옮겨진다
  const ir = A.importBook(A.normBook({}), { kind: 'rota-import', v: 3, visits: [{ date: '2026-11-22', names: ['가'], days: '금토일', fri: true }] }, 'hb');
  sc.eq('㉙ 시트 기록 가져오기의 금요 표시 → 교역자 금요 인도', ir && ir.book.visits[0].lead, { fri: { m: 'staff' } });
  sc.eq('㉙ 부산 준비: 교역자 금요 인도만 금요예배 이름을 알림(성도 · 중계는 아님)',
    [A.tripChecks(nb, NV({ lead: { fri: { m: 'staff' } } }), 'a').items.some(x => x.key === 'fri'), A.tripChecks(nb, all, 'a').items.some(x => x.key === 'fri')], [true, false]);
  // 화면: 방문 창에 세 예배 × 세 갈래 단추 · 성도 이름 고르기 · 저장할 때 옛 칸을 쓰지 않음
  sc.eq('㉙ 방문 창: 세 갈래 단추(data-dlead) · 성도 이름(data-dlay · data-lp) · 옛 단추(dfri · dsun · dll) 없음',
    [/data-dlead="\$\{svc\}" data-v="\$\{m\}"/.test(HTML), /data-dlay="\$\{svc\}" data-lp=/.test(HTML), /data-act="dfri"|data-dsun=|data-act="dll"/.test(HTML)], [true, true, false]);
  sc.eq('㉙ 저장: lead 하나만 쓰고 옛 칸(fri · sunLead · sunLay · ll)은 지움 · 교역자 인도는 그 요일에 머물 때만', /for \(const k of \['fri', 'sunLead', 'sunLay', 'll'\]\) delete x\[k\]/.test(HTML) && /m === 'staff' && !d\.days\.includes\(LEAD_DAY\[k\]\)/.test(HTML), true);
  sc.eq('㉙ 중계 알약 무채색(테두리) · 교역자 인도 단추는 예배 색', /\.lchip\.relay\{/.test(HTML) && /\{ fri: 'frib', sun: 'sunb', ll: 'llb' \}\[svc\]/.test(HTML), true);
}


// ㉚ 부산 주일 광고 (R12 C) — Monday 는 서버만 읽는다 · 카톡 글 모양 · 교역자는 보기 · 복사만 (지어낸 제목만)
{
  const o = { sun: '2026-11-22', busan: { found: true, group: '26-1122', spoken: [{ n: 3, title: '겨울 수련회' }, { n: 1, title: '새벽 기도회' }], video: ['감사 영상'], check: ['꽃꽂이 모집'] },
    video: [{ title: '가을 음악회 안내', url: 'https://youtu.be/AAA', notes: [{ at: '2026-11-20', text: '부산은 짧은 버전' }] }] };
  // HB 가 준 C 양식 그대로(이름만 지어낸 이름)
  const c15 = { sun: '2026-11-15', busan: { found: true, group: '26-1115', spoken: [{ n: 2, title: '금요 인카운터 예배' }, { n: 1, title: '추수 감사 주일' }], video: ['감사 영상'], check: ['꽃꽂이 모집'] },
    video: [{ title: '2026 추수감사주일', url: 'https://youtu.be/AAA', rep: false, notes: [{ at: '2026-11-14', text: '부산은 짧은 버전' }] }] };
  sc.eq('㉚ 카톡 글 = HB 양식 C (같은 영상 · 리포터 없음) · 유튜브 주소 · 부산 이야기 · 영상 사용 · 확인 필요는 안 넣음', A.adsText(c15, { who: '홍길동', bs: 'same' }),
    '11/15(주일) 부산 주일예배 광고\n\n1부: 홍길동\n2부: 홍길동\n\n0: (영상) 2026 추수감사주일\n분당 있음 / 부산 있음 (1부 중계, 2부 파일)\n\n1. 추수 감사 주일\n2. 금요 인카운터 예배\n> 모두 영상내 비포함\n>> 구두광고 및 슬라이드 필요 @');
  sc.eq('㉚ 부산 상영 세 갈래 · 고르기 전이면 \'부산 상영 미정\' (C4a ②-2)', ['same', 'diff', 'none', undefined, 'x'].map(bs => A.adsText(c15, { who: '홍길동', bs }).split('\n')[6]),
    ['분당 있음 / 부산 있음 (1부 중계, 2부 파일)', '분당 있음 / 부산 버전 따로 있음 (1부 파일, 2부 파일)', '분당 있음 / 부산 없음', '부산 상영 미정', '부산 상영 미정']);
  const r8 = J(c15); r8.video[0].rep = true;
  sc.eq('㉚ 리포터가 배정되면 모두 영상내 포함 · 슬라이드 필요없음', A.adsText(r8, { who: '홍길동' }).split('\n').slice(-2), ['> 모두 영상내 포함', '>> 구두광고 슬라이드 필요없음']);
  sc.eq('㉚ 영상이 없는 주 = 분당 없음 / 부산 없음 · 교역자 미정 · 부산 주보 그룹이 없으면 알림 + 리포터 줄은 뺀다 (C4a ⑤)',
    A.adsText({ sun: '2026-11-29', busan: { found: false, group: '26-1129' }, video: [] }),
    '11/29(주일) 부산 주일예배 광고\n\n1부: 미정\n2부: 미정\n\n0: (영상) 없음\n분당 없음 / 부산 없음\n\n(부산 주보에 아직 이 주일 그룹이 없습니다. 부산 주보 담당 교역자와 확인해주세요)');
  sc.eq('㉚ 그룹이 없으면 리포터가 있어도 리포터 줄을 넣지 않는다', A.adsText({ sun: '2026-11-29', busan: { found: false }, video: [{ title: 'x', rep: true }] }, { bs: 'same' }).includes('영상내'), false);
  sc.eq('㉚ 영상이 없는 주는 구두광고 해야 함', A.adsText({ sun: '2026-11-29', busan: { found: true, spoken: [{ n: 1, title: '새벽 기도회' }] }, video: [] }).split('\n').slice(-3), ['1. 새벽 기도회', '> 모두 영상내 비포함', '>> 구두광고 및 슬라이드 필요 @']);
  const old = J(c15); delete old.video[0].rep;
  sc.eq('㉚ 옛 서버(리포터를 모름)면 짐작하지 않고 알린다', A.adsText(old, { who: '홍길동' }).split('\n').slice(-1), ['> 리포터 배정을 읽지 못했습니다 (서버를 다시 올려 주세요)']);
  sc.eq('㉚ 부산 관련 Monday 글 펼침은 다시 그려도 유지', /details\.adnotes/.test(HTML) && /\(P\.open \|\| \{\}\)\[v\.title\] \? ' open'/.test(HTML), true);
  // C4a — 묶음(업데이트 + 답글) · 링크 · 멘션 · 날짜 묶기 · 더 보기 · 말풍선
  const th = A.normAds({ sun: '2026-11-22', video: [{ title: 'v', link: 'https://example-church.monday.com/boards/1/pulses/2', notes: [
    { id: '11', at: '2026-11-20', tm: '21:40', text: '부산 버전', link: 'https://example-church.monday.com/boards/1/pulses/2/posts/11', replies: [{ at: '2026-11-21', tm: '09:12', who: '김가람', text: '@홍길동 확인' }, { text: '' }] },
    { at: '2026-11-18', text: '부산 옛 서버 글', who: 7 }, { id: 'x"><b', text: '부산', link: 'https://evil.example.com/' }] }] }).video[0];
  sc.eq('㉚ 묶음 모양 · 빈 답글 뺌 · 옛 서버 한 줄은 답글 없는 묶음 · Monday 주소만 링크 · 이상한 id · 글이 아닌 작성자는 버림', J(th), { title: 'v', url: '', link: 'https://example-church.monday.com/boards/1/pulses/2', notes: [
    { id: '11', at: '2026-11-20', tm: '21:40', who: '', text: '부산 버전', link: 'https://example-church.monday.com/boards/1/pulses/2/posts/11', replies: [{ at: '2026-11-21', tm: '09:12', who: '김가람', text: '@홍길동 확인' }] },
    { id: '', at: '2026-11-18', tm: '', who: '', text: '부산 옛 서버 글', link: '', replies: [] }, { id: '', at: '', tm: '', who: '', text: '부산', link: '', replies: [] }], rep: null });
  sc.eq('㉚ 작성자 이름은 시각 옆 (글 · 답글 모두, 없으면 안 그림)', /<span>\$\{esc\(n\.tm\)\}\$\{adsWhoTag\(n\.who\)\}<\/span>/.test(HTML) && /\+ r\.tm\)\}\$\{adsWhoTag\(r\.who\)\}<\/span>/.test(HTML) && /const adsWhoTag = \(w\) => \(w \?/.test(HTML), true);
  sc.eq('㉚ 날짜 묶기: 위가 가장 오래된 날 · 같은 날도 이른 것부터 (아래로 갈수록 최신, HB 11/16)', J(A.adsByDay([{ at: '2026-11-20', tm: '21:40' }, { at: '2026-11-18', tm: '09:00' }, { at: '2026-11-20', tm: '14:20' }]).map(d => [d.at, d.notes.map(n => n.tm)])),
    [['2026-11-18', ['09:00']], ['2026-11-20', ['14:20', '21:40']]]);
  sc.eq('㉚ 다시 그릴 때 \'더 보기\' 높이를 맞춘 뒤 보던 자리를 되돌린다 (아이패드에서 판이 툭 튀던 것, HB 11/16 A → B)', /if \(S\.pane\.kind === 'ads'\) adsFit\(el\);\n  el\.scrollTop = top;/.test(HTML), true);
  sc.eq('㉚ 새로 읽은 것이 같으면 다시 그리지 않고 \'읽은 때\' 만 바꾼다', /JSON\.stringify\(Q\.data\) === JSON\.stringify\(o\)\) \{ Object\.assign\(Q, \{ at, stale: false \}\); const w = \$\('#ads-when'\)/.test(HTML), true);
  sc.eq('㉚ 펼친 글 맨 아래 꺾쇠로 접는다 · 펼침 기억도 함께 · 교역자도', /data-act="adsfold" aria-label="접기"/.test(HTML) && /dt\.open = false; S\.pane\.open = Object\.assign\(\{\}, S\.pane\.open, \{ \[dt\.dataset\.ni\]: false \}\)/.test(HTML) && /'admore', 'adsfold'\]\.includes\(d\.act\)/.test(HTML), true);
  sc.eq('㉚ 카드 머리 색띠: 영상 = 파랑 · 구두 = 초록 · 전달용 텍스트 = 노랑 (라이트 · 다크 모두 값, HB 11/18 · 칼라 꺼짐 세 덩어리 더해 여섯, 1201-N)', /class="adcard vid"><h4>영상 광고/.test(HTML) && /class="adcard spk"><h4>구두 광고/.test(HTML) && (HTML.match(/--adv-band:/g) || []).length === 6 && (HTML.match(/--ads-band:/g) || []).length === 6 && (HTML.match(/--adt-band:/g) || []).length === 6 && /\.adcard\.txt h4\{background:var\(--adt-band\)/.test(HTML), true);
  sc.eq('㉚ 링크 규칙: 짧은 주소는 그대로(https 빼고) · 긴 주소(30자 넘음)는 사이트 이름만', ['https://youtu.be/AbCdEfGhIjk', 'https://www.youtube.com/watch?v=AbCdEfGhIjk&list=PL0', 'https://drive.google.com/drive/folders/1AbCdEfGh'].map(A.adsLinkLabel),
    ['youtu.be/AbCdEfGhIjk', 'youtube.com', 'drive.google.com']);
  sc.eq('㉚ 글 조각: 주소 · 끝 문장부호는 글로 · 멘션(앞이 빈칸 · 줄 처음) · 메일 주소는 멘션 아님',
    J(A.adsRich('@김예린 파일은 https://youtu.be/abc. 보세요\nhb@example.com (@이하준)')),
    [{ k: '@', v: '@김예린' }, { k: 't', v: ' 파일은 ' }, { k: 'a', v: 'https://youtu.be/abc', label: 'youtu.be/abc' }, { k: 't', v: '. 보세요\nhb@example.com (@이하준)' }]);
  sc.eq('㉚ 글 조각: javascript: 같은 주소는 링크가 아니다 · 빈 글은 빈 목록', [J(A.adsRich('javascript:alert(1)')), J(A.adsRich(''))], [[{ k: 't', v: 'javascript:alert(1)' }], []]);
  sc.eq('㉚ 더 보기는 판에 기억(S.pane.more — 다시 그려도 그대로) · 교역자도 누를 수 있다', /S\.pane\.more = Object\.assign\(\{\}, S\.pane\.more/.test(HTML) && /const open = !!\(S\.pane\.more \|\| \{\}\)\[k\]/.test(HTML) && /'adsback', 'admore', 'adsfold'\]\.includes\(d\.act\)/.test(HTML), true);
  sc.eq('㉚ 말풍선: 고른 단추 자리(--i) · 고르기 전엔 \'아직 고르지 않았습니다\' · 그룹이 없으면 리포터 말풍선 없음', /bi >= 0 \? `<div class="adbub" id="ads-bub" style="--i:\$\{bi\}"/.test(HTML) && /<p class="adyet\$\{warn \? ' warn' : ''\}">아직 고르지 않았습니다<\/p>/.test(HTML) && /!b\.found \? `<p class="adnone">\$\{esc\(ADS_NOGROUP\)\}<\/p>`/.test(HTML), true);
  sc.eq('㉚ 문구: 부산 관련 Monday 글 · Monday에서 보기 · 상영 고르기 설명', ['부산 관련 Monday 글 <span', "'Monday에서 보기'", '위 Monday 내용을 참고하여 부산 상영 여부를 선택해주세요'].every(t => HTML.includes(t)), true);
  sc.eq('㉚ 처음엔 아무것도 안 골라짐 (계정 책에 그 주일 줄이 없으면 빈 값 — C4b)', /function adsOpt\(sun\) \{ return \{ who: adsWho\(sun\), bs: showOf\(S\.book, sun\) \}; \}/.test(HTML) && A.showOf(A.normBook(null), '2026-11-22'), '');
  sc.eq('㉚ 1부 · 2부 = 그 주일 부산 방문의 교역자 · 카톡 글의 상영도 계정 책에서', /vSun\(v\) === sun/.test(HTML) && /adsText\(a, adsOpt\(P\.sun\)\)/.test(HTML), true);
  sc.eq('㉚ 서버 답이 이상해도 깨지지 않는다 · http 아닌 주소는 버림', [A.adsText(null), A.normAds({ sun: '2026-11-22', video: [{ title: 'x', url: 'javascript:alert(1)', rep: 'y' }, {}] }).video], ['', [{ title: 'x', url: '', link: '', notes: [], rep: null }]]);
  sc.eq('㉚ 앱은 Monday 를 직접 부르지 않는다(열쇠가 폰에 오지 않게) — 서버 monday 함수만', [/api\.monday\.com/.test(HTML), /cloudfunctions\.net\/monday'/.test(HTML)], [false, true]);
  sc.eq('㉚ 열쇠는 붙여 넣은 칸에서 바로 비우고 이 기기에 저장하지 않는다', /if \(el\) el\.value = '';/.test(HTML) && !/lsSet\([^)]*token/.test(HTML), true);
  sc.eq('㉚ 교역자: 방문 판 · 내 일정에서 광고를 열 수 있고, 광고 판에서는 보기 · 복사 · 부산 상영 고르기만(열쇠 넣기 · 끊기 아님)',
    [/\(d\.act === 'ads' \|\| d\.act === 'gsweek'\) && !S\.pane\.edit/.test(HTML), /'home', 'ads'(, 'afold'[^\]]*)?\]\)/.test(HTML), /kind === 'ads'\) return \['closepane', 'adsload', 'adscopy', 'adsback', 'admore', 'adsfold'\]\.includes\(d\.act\) \|\| \(\(!!d\.adsbs \|\| d\.act === 'adtxedit' \|\| d\.act === 'adtxreset'\) && bsCan\(S\.pane\.sun\)\);/.test(HTML)], [true, true, true]);
  sc.eq('㉚ 교역자는 주인(HB)의 로테이션으로 묻는다', /mfn\('\/ads', \{ owner: FB\.team \|\| FB\.user\.uid, sun \}\)/.test(HTML), true);
  sc.eq('㉚ 복사는 누른 자리에서 바로(아이폰) — adsCopy 안에 await 가 없다', !/await/.test((HTML.match(/function adsCopy\(\) \{[\s\S]*?\n\}/) || [''])[0]), true);
  sc.eq('㉚ 광고는 책(b10)에 넣지 않는다 — 이 기기 사본만 (미리보기는 따로 — 지어낸 광고가 경고 판단에 섞이지 않게)', /ADS_KEY = DEMO \? 'rota_demo_ads_v1' : 'rota_ads_v1'/.test(HTML) && !/S\.book\.ads/.test(HTML), true);
}


// ㉛ 부산 상영 계정 저장 (R12 C4b) — 주일 줄 shows · b10 · 교역자는 자기 방문 줄에 → absorb · 경고 (지어낸 이름 · 이메일만)
{
  const ppl = [{ id: 'pa', name: '가나다', roles: ['busan'], email: 'ga@example.com', at: 1 }, { id: 'pb', name: '라마바', roles: ['busan'], email: 'gb@example.com', at: 1 }];
  const vis = [{ id: 'v|2026-11-22', who: ['pa', 'pb'], days: '토일', at: 1 }, { id: 'v|2026-11-29', who: ['pb'], days: '토일', at: 1 }, { id: 'v|2026-12-24', who: ['pa'], days: '목', at: 1 }];
  const bk = A.normBook({ people: ppl, visits: vis }), b0 = () => A.normBook({ shows: [{ id: 's|2026-11-22', bs: 'diff', at: 2 }] });
  sc.eq('㉛ 주일 줄 다듬기: 주일이 아닌 날 · 모르는 상영 값은 버림 · 지우기 표지는 남김',
    J(A.normBook({ shows: [{ id: 's|2026-11-22', bs: 'diff', at: 2 }, { id: 's|2026-11-21', bs: 'same', at: 2 }, { id: 's|2026-11-29', bs: 'x', at: 2 }, { id: 's|2026-12-06', del: true, at: 3 }] }).shows),
    [{ id: 's|2026-11-22', at: 2, by: '', sun: '2026-11-22', bs: 'diff' }, { id: 's|2026-12-06', at: 3, by: '', del: true, sun: '2026-12-06' }]);
  const dr = A.normBook(J(b0())); A.drop(dr, 'shows', 's|2026-11-22', 'hb', 9);
  sc.eq('㉛ 지우기 표지는 다듬은 줄과 같은 모양(기기마다 글자까지 같게)', JSON.stringify(dr.shows[0]) === JSON.stringify(A.normBook(J(dr)).shows[0]), true);
  const b1 = A.normBook(J(bk)); A.put(b1, 'shows', { id: A.showId('2026-11-22'), sun: '2026-11-22', bs: 'same' }, 'hb', 100);
  sc.eq('㉛ HB 가 고르면 그 주일 줄 하나 · 다른 주일은 빈 값', [A.showOf(b1, '2026-11-22'), A.showOf(b1, '2026-11-29'), b1.shows.length], ['same', '', 1]);
  const b2 = J(b1); b2.shows[0] = Object.assign({}, b2.shows[0], { bs: 'none', at: 200 });
  sc.eq('㉛ 다른 기기에서 나중에 고친 것이 이긴다(어느 순서로 합쳐도)', [A.showOf(A.mergeBook(b1, b2), '2026-11-22'), A.showOf(A.mergeBook(b2, b1), '2026-11-22')], ['none', 'none']);
  // 낡은 앱(b9)은 shows 를 몰라 떨군 채 b9 에 쓴다 → 새 앱이 b10 과 합치면 상영은 남고 낡은 앱이 고친 것도 받는다
  const ol = J(b1); delete ol.shows; ol.visits[1].note = '낡은 앱이 고침'; ol.visits[1].at = 300;
  const pk = A.pickDoc(null, { b10: J(b1), b9: ol });
  sc.eq('㉛ 낡은 앱(b9)과 합쳐도 상영은 그대로 · 낡은 앱이 고친 방문도 받음 · 옛 칸을 치우려 한 번 씀', [A.showOf(pk.book, '2026-11-22'), pk.book.visits[1].note, pk.push], ['same', '낡은 앱이 고침', true]);
  sc.eq('㉛ 빈 기기 + 계정(b10) = 계정 그대로 · (1116-2 B 부터 쓰는 칸이 바뀌어) 한 번 옮겨 씀 · 지금 칸(b16, 1117-Z 4)이면 다시 안 씀', [(r => [A.showOf(r.book, '2026-11-22'), r.push])(A.pickDoc(null, { b10: J(b1) })), A.pickDoc(null, { b18: J(b1) }).push], [['same', true], false]);
  // 교역자: 자기 칸의 그 방문 줄에 bs · bsAt → absorb 가 그 방문의 주일 줄로
  sc.eq('㉛ 교역자 조각 = 그 방문 줄 안(보안 규칙이 이미 허락하는 visits 칸) · 모르는 값은 안 씀',
    [J(A.staffPatch('ga@example.com', 'bs', 'v|2026-11-22', 'diff', 50)), A.staffPatch('ga@example.com', 'bs', 'v|2026-11-22', 'x', 50)],
    [{ email: 'ga@example.com', at: 50, visits: { 'v|2026-11-22': { bs: 'diff', bsAt: 50 } } }, null]);
  const merged = A.staffMerge({ email: 'ga@example.com', visits: { 'v|2026-11-22': { stay: [{ name: '호텔' }], stayAt: 40 } } }, A.staffPatch('ga@example.com', 'bs', 'v|2026-11-22', 'diff', 50));
  sc.eq('㉛ 같은 방문 줄의 숙소는 그대로 남는다(합치기)', [merged.visits['v|2026-11-22'].stay[0].name, merged.visits['v|2026-11-22'].bs], ['호텔', 'diff']);
  const sA = { email: 'ga@example.com', at: 2000, visits: { 'v|2026-11-22': { bs: 'diff', bsAt: 2000 }, 'v|2026-11-29': { bs: 'none', bsAt: 2000 }, 'v|2026-12-24': { bs: 'same', bsAt: 2000 } } };
  const r1 = A.absorb(bk, [sA]);
  // 1116-2 D(HB 11/17): 주일에 머물지 않는 부산 일정(성탄 목요일만)은 그 주일 상영과 잇지 않는다 — 예전엔 12/27 주일로 받았다
  sc.eq('㉛ 내 방문의 주일 줄만 받는다(11/22) · 주일에 안 머무는 성탄 목요 일정은 12/27 주일과 안 이음 · 남의 방문(11/29)은 안 받음 · 누가 = 교역자',
    [A.showOf(r1.book, '2026-11-22'), A.showOf(r1.book, '2026-12-27'), A.showOf(r1.book, '2026-11-29'), r1.book.shows.find(x => x.sun === '2026-11-22').by, r1.changed.filter(x => x[0] === 's')], ['diff', '', '', 'staff:pa', ['s|2026-11-22']]);
  sc.eq('㉛ 한 번 받은 뒤 또 받아도 바뀌는 것 없음(핑퐁 없음)', A.absorb(r1.book, [sA]).changed, []);
  const hbLate = A.normBook(J(bk)); A.put(hbLate, 'shows', { id: 's|2026-11-22', sun: '2026-11-22', bs: 'none' }, 'hb', 3000);
  sc.eq('㉛ HB 가 그 뒤에 고쳤으면 HB 것 · 교역자가 또 나중에 고치면 교역자 것', [A.showOf(A.absorb(hbLate, [sA]).book, '2026-11-22'),
    A.showOf(A.absorb(hbLate, [{ email: 'ga@example.com', visits: { 'v|2026-11-22': { bs: 'same', bsAt: 4000 } } }]).book, '2026-11-22')], ['none', 'same']);
  const sB = { email: 'gb@example.com', visits: { 'v|2026-11-22': { bs: 'none', bsAt: 2500 } } }, sA2 = { email: 'ga@example.com', visits: { 'v|2026-11-22': { bs: 'same', bsAt: 2500 } } };
  sc.eq('㉛ 같은 주일에 두 분이 고르면 나중 것 · 같은 때면 id 순 — 교역자 순서와 상관없이 같은 답',
    [A.showOf(A.absorb(bk, [sA, sB]).book, '2026-11-22'), A.showOf(A.absorb(bk, [sB, sA]).book, '2026-11-22'), A.showOf(A.absorb(bk, [sA2, sB]).book, '2026-11-22'), A.showOf(A.absorb(bk, [sB, sA2]).book, '2026-11-22')], ['none', 'none', 'same', 'same']);
  sc.eq('㉛ 교역자 칸 다듬기: 모르는 상영 값 · 고친 때 없는 값은 버림, 숙소는 그대로', J(A.normStaff({ email: 'ga@example.com', visits: { 'v|2026-11-22': { bs: 'x', bsAt: 5, stay: [{ name: '호텔' }], stayAt: 5 }, 'v|2026-11-29': { bs: 'same' } } }).visits),
    { 'v|2026-11-22': { stay: [{ kind: 'hotel', name: '호텔', status: '', cost: 0, nights: 0, for: '' }], stayAt: 5 } });
  // 경고: 금 · 토 · 주일에, 그 주일에 영상 광고가 있는데(이 기기에서 읽은 광고) 안 골랐으면
  const ad = (n) => ({ at: 1, o: A.normAds({ sun: '2026-11-22', busan: { found: true }, video: Array.from({ length: n }, () => ({ title: '영상' })) }) });
  const days = ['2026-11-19', '2026-11-20', '2026-11-21', '2026-11-22', '2026-11-23'];
  sc.eq('㉛ 경고 날: 목 없음 · 금 · 토 · 주일 = 그 주일 · 월 없음', days.map(d => A.bsWarnSun(bk, d, { '2026-11-22': ad(1) })), ['', '2026-11-22', '2026-11-22', '2026-11-22', '']);
  sc.eq('㉛ 읽은 적 없는 주 · 영상 광고가 없는 주 · 이미 고른 주 · 다른 주일의 광고만 읽음 = 경고 없음',
    [A.bsWarnSun(bk, '2026-11-21', {}), A.bsWarnSun(bk, '2026-11-21', null), A.bsWarnSun(bk, '2026-11-21', { '2026-11-22': ad(0) }), A.bsWarnSun(b1, '2026-11-21', { '2026-11-22': ad(1) }), A.bsWarnSun(bk, '2026-11-21', { '2026-11-29': ad(1) }), A.bsWarnSun(bk, 'x', { '2026-11-22': ad(1) })], ['', '', '', '', '', '']);
  // 화면 · 저장 길
  sc.eq('㉛ HB 는 책에(put · saveBook), 교역자는 자기 칸의 그 방문 줄에(staffWrite \'bs\') · 고를 수 있는 사람 = HB · 그 주일 부산에 내려가는 교역자',
    /else \{ put\(S\.book, 'shows', \{ id: showId\(sun\), sun, bs: v \}, byNow\(\), Date\.now\(\)\); saveBook\(\); \}/.test(HTML) && /if \(isStaff\(\)\) staffWrite\('bs', bsVisit\(sun\)\.id, v\);/.test(HTML) && /function bsCan\(sun\) \{ return !isStaff\(\) \|\| !!bsVisit\(sun\); \}/.test(HTML), true);
  sc.eq('㉛ 보안 규칙은 그대로(교역자 칸 visits 안이라 새 칸이 필요 없음)', /hasOnly\(\['email', 'at', 'v', 'visits', 'away', 'awayAt', 'can', 'canAt', 'ui', 'nob'\]\)/.test(fs.readFileSync(path.join(__dirname, 'rules', 'rota.rules'), 'utf8')), true);
  sc.eq('㉛ 예전 이 기기 선택(rota_adsbs_v1)은 한 번 계정으로 옮기고 지운다 · 다시 읽지 않는다', /localStorage\.removeItem\(ADSBS_KEY\)/.test(HTML) && (HTML.match(/lsGet\(ADSBS_KEY/g) || []).length === 1, true);
  sc.eq('㉛ 경고는 고를 수 있는 사람에게만 · 읽은 광고(ADS_KEY) 기준', /function bsWarn\(\) \{ const s = bsWarnSun\(S\.book, todayYmd\(\), lsGet\(ADS_KEY, \{\}\) \|\| \{\}\); return s && bsCan\(s\) \? s : ''; \}/.test(HTML), true);
  sc.eq('㉛ 경고 자리: 모든 탭 맨 위 줄 · 이번 주(카드 · 주일 카드 부산 줄 · 표 보기) · 부산 탭 · 방문 판 주일 광고 · 내 일정(목록 · 부산 준비) · 달력표 부산 요약 · 광고 판',
    [/function syncBanner\(\) \{ return syncLine\(\) \+ bsBar\(\); \}/.test(HTML), (HTML.match(/\$\{bsP\(v\)\}/g) || []).length, /busanRow\(v, cls, pm, lv\[v\.id\] === 'bad', bsPill\(v, bw\), PREF\.bdet === true && lastPast/.test(HTML) && /\$\{bsp \|\| ''\}<\/span>/.test(HTML),
      /주일 광고\$\{bsPill\(v, bsWarn\(\)\) \? ' ' \+ BS_PILL : ''\}<span class="muted">/.test(HTML), /<span>\$\{bsPill\(v, bw\)\}\$\{stPill\(v\)\}<\/span>/.test(HTML), /\$\{!vSun\(v\) \? '' : bsPill\(v, bw\) \? `<button class="mck todo" data-act="ads"/.test(HTML),
      /'<span class="muted">—<\/span>'\)\}\$\{bsPill\(v, bw\) \? ' ' \+ BS_PILL : ''\}<\/td>/.test(HTML), /const can = bsCan\(P\.sun\), warn = bi < 0 && bsWarn\(\) === P\.sun;/.test(HTML)],
    [true, 3, true, true, true, true, true, true]);
  sc.eq('㉛ 광고를 새로 읽어 경고가 바뀌면 뒤 화면도 다시 그린다', /if \(bsWarn\(\) !== w0 && !editing\(\)\) render\(\);/.test(HTML), true);
}

// ㉜ 인도 싣기 (R12 B, HB 11/16) — 지어낸 이름 · 내보내기는 1225-C 에서 없앰
{
  const b = A.normBook(null);
  A.put(b, 'people', { id: 'a', name: '가가', roles: ['busan', 'preach'] }, 'u', 1); A.put(b, 'people', { id: 'b', name: '나나', roles: ['busan'] }, 'u', 1);
  A.put(b, 'people', { id: 'l', name: '라라', kind: 'lay', roles: ['lead'] }, 'u', 1);
  // 11/1(금1 주 · AWAKE 11/6 는 다음 주일 11/8 몫) · 11/8 방문: 금 교역자 · 주일 성도 라라 · LL 중계 · 11/22 방문: 토일만(금요 교역자는 안 머물러 안 보임)
  A.put(b, 'visits', { id: 'v|2026-11-08', who: ['a'], days: '금토일', lead: { fri: { m: 'staff' }, sun: { m: 'lay', p: 'l' }, ll: { m: 'relay' } }, stay: [{ name: '호텔 가', status: 'done', cost: 90000, cancelBy: '2026-11-05' }], staff: '스텝' }, 'u', 1);
  A.put(b, 'visits', { id: 'v|2026-11-22', who: ['b'], days: '토일', lead: { fri: { m: 'staff' }, sun: { m: 'staff' } } }, 'u', 1);
  A.put(b, 'slots', { id: '2026-11-08|sun1|preach', who: ['a'] }, 'u', 1);
  sc.eq('㉜ 성도 인도자의 내 일정: 부산 방문에 들지 않아도 그 예배 날에 부산 "주일예배 인도" 한 줄(내 이름은 빼고 · 인도 갈래로 셈)',
    [A.myItems(b, 'l', '2026-11-01', '2026-11-30').map(r => [r.kind, r.date, r.text]), A.myAhead(b, 'l', '2026-11-01', 8).tally.lead, A.myWeeks(b, 'l', '2026-11-08', 1)[0].bl.length], [[['blead', '2026-11-08', '주일예배 인도']], 1, 1]);
  sc.eq('㉜ 자료 모양은 그대로 — 쓰는 칸 b10 (1116-2 B 에서 b11 · C 에서 b12 로 — ㉞ ㉟)', /OLD_FIELDS = \[[^\]]*'b10', 'b11', 'b12', 'b13', 'b14', 'b15', 'b16', 'b17'\], WRITE_FIELD = 'b18'/.test(HTML), true);
  // 화면 자리
  sc.eq('㉜ 주차별: 금요 영역 첫 줄에 금요예배 이름(머리줄 아님) · 마지막 금요일은 WORSHIP NIGHT · 넷째 금요일이 마지막이 아니면 비움',
    [/svc === 'fri' && role === 'preach' \? `<tr\$\{sep\}><td class="rl h-fri">금요예배<\/td>/.test(HTML), /weekFriName\(p\.sun\) \? weekFriName\(p\.sun\) \+ \(friPray\(p\.fri\) \? ' 기도회' : ''\) : \(isLastFri\(p\.fri\) \? 'WORSHIP NIGHT' : ''\)/.test(HTML), /\$\{weekLabel\(p\.sun\)\}\$\{p\.mark/.test(HTML), ['2026-11-27', '2026-11-20', '2026-11-06', '2026-11-13'].map(d => A.isLastFri(d))], [true, true, true, [true, false, false, false]]);
  sc.eq('㉜ 화면: 부산 요약 \'예배 인도\' 칸 · 내 일정 부산 줄 · 8주 표 부산 칸 · 부산 준비 카드에 인도 알약',
    [/<th class="h-bs">예배 인도<\/th>/.test(HTML), /<td style="text-align:left">\$\{cb_\(v, 'lead', leadChips\(v\)\)\}<\/td>/.test(HTML), (HTML.match(/leadChips\(v, ' · '\)/g) || []).length, /leadChips\(x\.v\)/.test(HTML), /leadChips\(v, ' · '\)\}\$\{others\.length/.test(HTML)], [true, true, 2, true, true]);
}

// ㉝ 예배팀 일정(R13) — 서버가 둔 ext/worship 으로 '부산에 있는데 분당 예배팀' (지어낸 이름)
console.log('\n㉝ 예배팀 일정 겹침');
{
  const b = A.normBook({ people: [{ id: 'pa', name: '가교역', alias: ['가 전도사'], roles: ['busan'] }, { id: 'pb', name: '나교역', roles: ['busan'] }, { id: 'px', name: '지운분', del: true }],
    visits: [{ id: 'v|2026-11-22', date: '2026-11-22', who: ['pa'], days: '금토일' }] });
  sc.eq('㉝ 서버에 줄 명단 = 지우지 않은 분의 이름 + 다른 이름', A.wkeysOf(b), { pa: ['가교역', '가 전도사'], pb: ['나교역'] });
  const ext = { services: [
    { date: '2026-11-22', service: '주일 2부', status: 'confirmed', leaders: [], members: [{ pid: 'pa', part: '건반(1st)' }] },
    { date: '2026-11-20', service: '금요예배', status: 'tentative', leaders: [{ w: 'w1', name: '가교역', pid: 'pa' }], members: [{ pid: 'pa', part: '리더' }] },
    { date: '2026-11-18', service: '수요예배', status: 'confirmed', leaders: [], members: [{ pid: 'pa', part: '싱어' }] },
    { date: '2026-11-22', service: '주일 3부', status: 'changed', leaders: [], members: [{ pid: 'pb', part: '드럼' }] }] };
  const c = A.worshipClash(b, ext, '2026-11-16', '2026-11-30');
  sc.eq('㉝ 머무는 날의 예배팀만 · 확정/변경 = 빨강 · 미정 = 노랑 · 리더는 한 번', c.map(x => [x.date, x.level, x.service, x.part, x.visit]),
    [['2026-11-20', 'warn', '금요예배', '리더', 'v|2026-11-22'], ['2026-11-22', 'bad', '주일 2부', '건반(1st)', 'v|2026-11-22']]);
  sc.eq('㉝ 글', A.conflictText(b, c[0]), '가교역 — 11/20(금) 부산에 있는데 분당 금요예배 예배팀(리더) · 예배팀 로테이션 미정');
  sc.eq('㉝ 기간 밖 · 받은 것 없음 → 없음', [A.worshipClash(b, ext, '2026-11-21', '2026-11-21').length, A.worshipClash(b, null, '2026-11-01', '2026-12-31').length], [0, 0]);
  sc.eq('㉝ 방문 칸이 빨갛게', A.levelMap(c)['v|2026-11-22'], 'bad');
  sc.eq('㉝ 앱은 예배팀 서버를 직접 부르지 않는다(열쇠는 서버에만)', [/tlcworship/.test(HTML), /SCHEDULE_API_KEY/.test(HTML)], [false, false]);
  sc.eq('㉝ 주인만 wkeys · wpull 을 쓰고, 책(WRITE_FIELD) 안에 넣지 않는다', /wkeys: wkeysOf\(S\.book\), wpull: true/.test(HTML) && !/book\.wkeys/.test(HTML), true);
  sc.eq('㉝ 교역자는 지금 받기 단추를 못 누른다', /'wpull'/.test(HTML.slice(HTML.indexOf('const STAFF_ACTS'), HTML.indexOf('const STAFF_ACTS') + 400)), false);
}

// ㉞ 부산 요약 칸 누르기 · 동행 / 모임 나눔 (1116-2 B, HB 11/16) — 지어낸 이름 · 이메일
console.log('\n㉞ 동행 · 모임 · 요약 칸');
{
  const NV = (o) => A.normVisit(Object.assign({ id: 'v|2026-11-22', at: 1 }, o));
  // 옛 글 세 칸(staff · group · edu)은 읽을 때 옮긴다 — 쓰지 않는다
  const o1 = NV({ staff: '가스텝 · 나가족, 다스텝', group: '청년셀 모임', edu: '새가족 2차' });
  sc.eq('㉞ 옛 동행 글 → 이름마다 한 줄(· , 로 나눔) · 옛 칸 이름은 버림', [o1.mates, 'staff' in o1, 'group' in o1, 'edu' in o1], [[{ n: '가스텝' }, { n: '나가족' }, { n: '다스텝' }], false, false, false]);
  sc.eq('㉞ 옛 주일모임 + 교육 글 → 부서모임(청년이 들면 청년셀) · 두 글은 메모에 그대로(잃지 않게)', o1.meet, { k: 'dept', g: '청년셀', memo: '청년셀 모임 / 새가족 2차' });
  sc.eq('㉞ 옛 글: 장년 → 장년셀 · 모르는 모임 → 기타 · 교육만 → 침례(차수) / 새가족(차수)',
    [NV({ group: '여장년' }).meet, NV({ group: '희남셀' }).meet, NV({ edu: '침례교육 3차 토 10시' }).meet, NV({ edu: '새가족 2주차' }).meet, NV({ edu: '새가족 4차' }).meet],
    [{ k: 'dept', g: '장년셀', memo: '여장년' }, { k: 'dept', g: '기타', memo: '희남셀' }, { k: 'bapt', n: 3, memo: '침례교육 3차 토 10시' }, { k: 'new', memo: '새가족 2주차' }, { k: 'new', n: 4, memo: '새가족 4차' }]);
  sc.eq('㉞ 비면 칸이 없다(옛 방문과 같은 모양)', (v => ['mates' in v, 'meet' in v])(NV({ staff: '', group: ' ' })), [false, false]);
  // 새 모양
  sc.eq('㉞ 모임 다듬기: 셋 중 하나 · 부서모임 = 청년셀 · 장년셀 · 기타 + 메모 · 새가족 = 이름 글 + 1~6차 · 침례 = 1~6차 · 모르는 값은 버림',
    [A.normMeet({ k: 'dept', g: '장년셀', memo: ' 남 장년 ', n: 3, who: 'x' }), A.normMeet({ k: 'new', who: '라새가 · 마새가', n: 2, g: '청년셀' }), A.normMeet({ k: 'bapt', n: 7 }), A.normMeet({ k: 'bapt', n: 6 }), A.normMeet({ k: 'party' }), A.normMeet(null), A.normMeet({ k: 'dept', g: '어른셀' })],
    [{ k: 'dept', g: '장년셀', memo: '남 장년' }, { k: 'new', who: '라새가 · 마새가', n: 2 }, { k: 'bapt' }, { k: 'bapt', n: 6 }, null, null, { k: 'dept' }]);
  sc.eq('㉞ 새 칸이 있으면 옛 글은 보지 않는다(meet: null = 일부러 비움)', [NV({ meet: { k: 'bapt', n: 1 }, group: '청년셀' }).meet, 'meet' in NV({ meet: null, group: '청년셀' }), NV({ mates: [], staff: '옛 스텝' }).mates],
    [{ k: 'bapt', n: 1 }, false, undefined]);
  sc.eq('㉞ 동행 다듬기: 이름 없는 줄 버림 · 여덟까지 · 성도 id 는 있을 때만', NV({ mates: [{ n: ' 가 ', p: 'pl' }, { n: '' , p: 'pm' }, { n: '나' }, 'x'].concat(Array.from({ length: 9 }, (_, i) => ({ n: 'm' + i }))) }).mates.slice(0, 3).concat(NV({ mates: Array.from({ length: 12 }, (_, i) => ({ n: 'm' + i })) }).mates.length),
    [{ n: '가', p: 'pl' }, { n: '나' }, { n: 'm0' }, 8]);
  // 글 · 잇기
  const bk = A.normBook({ people: [{ id: 'pl', name: '오세움', kind: 'lay', roles: ['lead'], alias: ['오 집사'] }, { id: 'pa', name: '가교역', roles: ['busan'] }, { id: 'px', name: '지운성도', kind: 'lay', del: true }] });
  sc.eq('㉞ 이름을 치면 성도 인도자와 맞는지(띄어쓰기 무시 · 다른 이름도) — 교역자 · 지운 분은 안 잇는다',
    [A.mateLink(bk, '오세움'), A.mateLink(bk, ' 오 세움 '), A.mateLink(bk, '오집사'), A.mateLink(bk, '가교역'), A.mateLink(bk, '지운성도'), A.mateLink(bk, '오세')], ['pl', 'pl', 'pl', '', '', '']);
  sc.eq('㉞ 저장할 때 잇기: 맞는 이름은 id · 이미 이은 줄 · 안 맞는 이름은 그대로 · 같은 분 두 번은 한 번',
    A.linkMates(bk, [{ n: '오세움' }, { n: '가족' }, { n: '오 집사' }, { n: '바뀐 이름', p: 'pl' }, { n: ' ' }]), [{ n: '오세움', p: 'pl' }, { n: '가족' }]);
  sc.eq('㉞ 동행 글: 이은 분은 지금 이름으로(이름이 바뀌어도 따라감) · 지운 분이면 적어 둔 이름',
    A.mateText(A.normBook({ people: [{ id: 'pl', name: '오새이름', kind: 'lay' }] }), NV({ mates: [{ n: '오세움', p: 'pl' }, { n: '가족' }, { n: '지운', p: 'pzz' }] })), '오새이름 · 가족 · 지운');
  sc.eq('㉞ 모임 글', [A.meetText({ k: 'dept', g: '청년셀', memo: '저녁' }), A.meetText({ k: 'dept', g: '기타', memo: '여전도회' }), A.meetText({ k: 'dept' }), A.meetText({ k: 'new', who: '라새가', n: 2 }), A.meetText({ k: 'bapt', n: 3 }), A.meetText(null)],
    ['청년셀 · 저녁', '기타 · 여전도회', '부서모임', '새가족교육 2차 · 라새가', '침례교육 3차', '']);
  // 겹침 · 복사가 새 칸을 본다
  const cb = A.normBook({ visits: [{ id: 'v|2026-11-22', who: [], days: '토일', at: 1 }], marks: [{ id: 'm|2026-11-22', tags: ['극동방송'], at: 1 }] });
  sc.eq('㉞ 극동방송 주: 동행이 비면 노랑 · 동행을 넣으면 풀림', [A.conflicts(cb, '2026-11-16', '2026-11-22', '').some(c => c.kind === 'staff'),
    (() => { const b = J(cb); A.put(b, 'visits', Object.assign({}, b.visits[0], { mates: [{ n: '가스텝' }] }), 'u', 2); return A.conflicts(b, '2026-11-16', '2026-11-22', '').some(c => c.kind === 'staff'); })()], [true, false]);
  const src = NV({ id: 'v|2026-11-08', mates: [{ n: '오세움', p: 'pl' }], meet: { k: 'dept', g: '청년셀' } }), src2 = NV({ id: 'v|2026-11-08', meet: { k: 'new', who: '라새가', n: 2 } });
  sc.eq('㉞ 지난 방문 복사: 동행 · 부서모임은 가져오고(비어 있을 때만) · 새가족 · 침례교육(차수)은 안 가져옴',
    [J(A.copyVisit(src, NV({}))).mates, J(A.copyVisit(src, NV({}))).meet, J(A.copyVisit(src, NV({ mates: [{ n: '그대로' }], meet: { k: 'bapt', n: 1 } }))).meet.k, 'meet' in A.copyVisit(src2, NV({}))],
    [[{ n: '오세움', p: 'pl' }], { k: 'dept', g: '청년셀' }, 'bapt', false]);
  // 쓰는 칸 — 동행 · 모임은 새 칸이라 낡은 앱(b10)이 떨군다 → b11
  sc.eq('㉞ 쓰는 칸 b11 · b10 은 옛 칸 (1116-2 C 에서 b12 — ㉟)', [A.OLD_FIELDS.includes('b10'), A.OLD_FIELDS.includes('b11')], [true, true]);
  const nb = A.normBook({ people: J(bk.people), visits: [{ id: 'v|2026-11-22', who: ['pa'], days: '토일', mates: [{ n: '오세움', p: 'pl' }], meet: { k: 'bapt', n: 2 }, at: 50 }, { id: 'v|2026-11-29', who: ['pa'], days: '토일', at: 50 }] });
  const ol = J(nb); for (const v of ol.visits) { delete v.mates; delete v.meet; } ol.visits[1].note = '낡은 앱 메모'; ol.visits[1].at = 60;   // 낡은 앱은 모르는 칸을 떨군 채 b10 에
  const pk = A.pickDoc(null, { b11: J(nb), b10: ol });
  sc.eq('㉞ 낡은 앱(b10)과 합쳐도 동행 · 모임 그대로 · 낡은 앱이 고친 메모도 받음 · 옛 칸을 치우려 한 번 씀',
    [pk.book.visits[0].mates, pk.book.visits[0].meet, pk.book.visits[1].note, pk.push], [[{ n: '오세움', p: 'pl' }], { k: 'bapt', n: 2 }, '낡은 앱 메모', true]);
  sc.eq('㉞ 옛 칸(b10)에만 있는 옛 글 방문도 b11 로 옮겨 읽음', (r => [r.book.visits[0].mates, r.book.visits[0].meet, r.push])(A.pickDoc(null, { b10: { visits: [{ id: 'v|2026-11-22', staff: '가스텝', group: '청년셀', at: 3 }] } })),
    [[{ n: '가스텝' }], { k: 'dept', g: '청년셀', memo: '청년셀' }, true]);
  // 교역자도 모임을 고친다 (HB 11/16) — 자기 칸의 그 방문 줄 meet · meetAt → absorb, 칸마다 고친 때
  const tb = A.normBook({ people: [{ id: 'pa', name: '가교역', roles: ['busan'], email: 'ga@example.com', at: 1 }, { id: 'pb', name: '나교역', roles: ['busan'], email: 'nb@example.com', at: 1 }],
    visits: [{ id: 'v|2026-11-22', who: ['pa'], days: '토일', note: '처음', at: 1000 }, { id: 'v|2026-11-29', who: ['pb'], days: '토일', at: 1000 }] });
  const pt = A.staffPatch('ga@example.com', 'meet', 'v|2026-11-22', { k: 'new', who: '라새가', n: 2 }, 2000);
  sc.eq('㉞ 교역자 조각 = 그 방문 줄 안 · 모든 칸을 적는다(Firestore 합치기가 옛 칸을 남기지 않게) · 비우면 null',
    [J(pt), J(A.staffPatch('ga@example.com', 'meet', 'v|2026-11-22', null, 2100))],
    [{ email: 'ga@example.com', at: 2000, visits: { 'v|2026-11-22': { meet: { k: 'new', g: '', who: '라새가', n: 2, memo: '' }, meetAt: 2000 } } },
      { email: 'ga@example.com', at: 2100, visits: { 'v|2026-11-22': { meet: null, meetAt: 2100 } } }]);
  const d1 = A.staffMerge({ email: 'ga@example.com', visits: { 'v|2026-11-22': { meet: { k: 'dept', g: '청년셀', who: '', n: 0, memo: '저녁' }, meetAt: 1500, stay: [{ name: '호텔' }], stayAt: 1400 } } }, pt);
  sc.eq('㉞ 조각을 합쳐도 같은 방문의 숙소는 그대로 · 모임은 통째로 바뀜(메모가 남지 않음)', [d1.visits['v|2026-11-22'].stay[0].name, A.normStaff(d1).visits['v|2026-11-22'].meet], ['호텔', { k: 'new', who: '라새가', n: 2 }]);
  const sA = { email: 'ga@example.com', visits: { 'v|2026-11-22': { meet: { k: 'new', who: '라새가', n: 2 }, meetAt: 2000 }, 'v|2026-11-29': { meet: { k: 'bapt', n: 1 }, meetAt: 2000 } } };
  const r1 = A.absorb(tb, [sA]), rv = (b, id) => b.visits.find(v => v.id === id);
  sc.eq('㉞ 자기가 든 방문의 모임을 받는다(고친 때 · 누가) · 남의 방문은 안 받음 · 메모는 그대로',
    [rv(r1.book, 'v|2026-11-22').meet, rv(r1.book, 'v|2026-11-22').meetAt, rv(r1.book, 'v|2026-11-22').meetBy, rv(r1.book, 'v|2026-11-22').note, 'meet' in rv(r1.book, 'v|2026-11-29'), r1.changed],
    [{ k: 'new', who: '라새가', n: 2 }, 2000, 'pa', '처음', false, ['v|2026-11-22']]);
  sc.eq('㉞ 두 번 받아도 바뀌는 것 없음(핑퐁 없음)', A.absorb(r1.book, [sA]).changed, []);
  const hbLate = J(r1.book); A.put(hbLate, 'visits', Object.assign({}, rv(hbLate, 'v|2026-11-22'), { meet: { k: 'dept', g: '장년셀' } }), 'hb', 3000);
  sc.eq('㉞ HB 가 그 뒤에 모임을 고치면 HB 것(고친 때 = 지금 · 누가 지움) · 교역자가 또 나중에 고치면 교역자 것',
    [rv(A.absorb(hbLate, [sA]).book, 'v|2026-11-22').meet, rv(hbLate, 'v|2026-11-22').meetAt, rv(hbLate, 'v|2026-11-22').meetBy,
      rv(A.absorb(hbLate, [{ email: 'ga@example.com', visits: { 'v|2026-11-22': { meet: null, meetAt: 4000 } } }]).book, 'v|2026-11-22').meet],
    [{ k: 'dept', g: '장년셀' }, 3000, undefined, undefined]);
  const hbMemo = J(r1.book); A.put(hbMemo, 'visits', Object.assign({}, rv(hbMemo, 'v|2026-11-22'), { note: 'HB 메모' }), 'hb', 3000);
  sc.eq('㉞ HB 가 메모만 고치면 모임의 고친 때는 그대로(교역자 것이 밀리지 않음)', [rv(hbMemo, 'v|2026-11-22').meetAt, rv(hbMemo, 'v|2026-11-22').meetBy], [2000, 'pa']);
  const v0 = J(rv(tb, 'v|2026-11-22'));
  sc.eq('㉞ 교역자 앱이 고친 방문 → 모임만 자기 칸에(동행 · 메모는 버림)', A.staffEdits(v0, Object.assign(J(v0), { meet: { k: 'bapt', n: 3 }, mates: [{ n: '몰래' }], note: '몰래' })).map(x => [x.kind, J(x.val)]), [['meet', { k: 'bapt', n: 3 }]]);
  sc.eq('㉞ 교역자 칸 다듬기: 모르는 모임 = 비움(null) · 고친 때 없는 모임은 버림',
    [J(A.normStaff({ email: 'ga@example.com', visits: { 'v|2026-11-22': { meet: { k: 'x' }, meetAt: 5 } } }).visits), J(A.normStaff({ email: 'ga@example.com', visits: { 'v|2026-11-22': { meet: { k: 'bapt' } } } }).visits)],
    [{ 'v|2026-11-22': { meet: null, meetAt: 5 } }, {}]);
  // 부산 요약 칸 → 고칠 판 · 먼저 보일 자리
  const sv = NV({ stay: [{ name: '취소함', status: 'cancel', cost: 50000, cancelBy: '2026-11-10' }, { kind: 'home', name: '성도 댁' }, { kind: 'hotel', name: '나호텔', cost: 80000, cancelBy: '2026-11-20' }, { kind: 'hotel', name: '다호텔', cancelBy: '2026-11-18' }] });
  sc.eq('㉞ 칸 → 판: 교역자 · 요일은 같은 판(누른 자리 먼저) · 예배 인도는 예배 판(1116-2 D) · 숙소는 그 숙소 · 동행 · 모임',
    ['who', 'days', 'lead', 'mate', 'meet'].map(c => J(A.colTarget(sv, c))).concat([J(A.colTarget(sv, 'stay', 2)), J(A.colTarget(sv, 'stay', 9))]),
    [{ sec: 'who', i: -1, focus: 'who' }, { sec: 'who', i: -1, focus: 'days' }, { sec: 'ev', i: -1, focus: 'lead' }, { sec: 'mate', i: -1, focus: 'mate' }, { sec: 'meet', i: -1, focus: 'meet' },
      { sec: 'stay', i: 2, focus: 'stay' }, { sec: 'stay', i: -1, focus: 'stay' }]);
  sc.eq('㉞ 금액 → 금액 있는 호텔(취소한 곳 빼고) · 취소 기한 → 표에 보이는 가장 이른 기한의 숙소(취소한 곳 빼고)', [J(A.colTarget(sv, 'cost')), J(A.colTarget(sv, 'cancel'))],
    [{ sec: 'stay', i: 2, focus: 'cost' }, { sec: 'stay', i: 3, focus: 'cancel' }]);
  sc.eq('㉞ 숙소가 없으면 새 숙소 판 · 기한이 없으면 첫 숙소(환불 불가 먼저)', [J(A.colTarget(NV({}), 'cost')), J(A.colTarget(NV({ stay: [{ name: '가' }, { name: '나', nofree: true }] }), 'cancel')), J(A.colTarget(NV({ stay: [{ kind: 'home', name: '댁' }] }), 'cost')), A.colTarget(sv, 'xx')],
    [{ sec: 'stay', i: -1, focus: 'cost' }, { sec: 'stay', i: 1, focus: 'cancel' }, { sec: 'stay', i: 0, focus: 'cost' }, null]);
  sc.eq('㉞ 교역자가 자기 방문에서 바로 고칠 수 있는 칸 = 숙소 · 모임 · 교통(알림 판 줄 — 1117-Z 2c) (금액 · 취소 기한은 HB 전용 — 1117-Z 1)', A.STAFF_COLS, ['stay', 'meet', 'travel']);
  // 화면
  sc.eq('㉞ 표: 열 아홉(동행 · 모임 따로) · 칸마다 누르면 그 판(data-vcol) · 숙소는 숙소마다',
    [/<th class="h-bs">동행<\/th><th class="h-bs">모임<\/th><\/tr>/.test(HTML), ['who', 'days', 'lead', 'stay', 'cost', 'cancel', 'mate', 'meet'].every(c => HTML.includes(`cb_(v, '${c}'`)) && HTML.includes('data-vcol="${col}"'), /data-vcol="stay" data-i="\$\{v\.stay\.indexOf\(x\)\}"/.test(HTML)], [true, true, true]);
  sc.eq('㉞ 누른 칸으로 열기 · 교역자는 자기 방문의 숙소 · 금액 · 취소 기한 · 모임만', [/if \(d\.visit\) return openVisitCol\(d\.visit, d\.vcol, d\.i\);/.test(HTML), /STAFF_COLS\.includes\(col\) && myVisit\(v\)/.test(HTML)], [true, true]);
  sc.eq('㉞ 교역자 방문 판: 모임 판도 열고 · 그 판에서 저장', /if \(!ed\) return d\.vsec === 'stay' \|\| d\.vsec === 'travel' \|\| d\.vsec === 'meet';/.test(HTML) && /\(ed\.sec === 'stay' \|\| ed\.sec === 'travel' \|\| ed\.sec === 'meet'\)/.test(HTML), true);
  sc.eq('㉞ 금액 · 취소 기한: 빨간 테두리 + 커서(focus)', [/class="inp cost\$\{ed\.focus === 'cost' \? ' redf' : ''\}"/.test(HTML), /data-df="cancelBy"[^>]*\$\{ed\.focus === 'cancel' \? ' redf' : ''\}|\$\{ed\.focus === 'cancel' \? ' redf' : ''\}"[^>]*data-df="cancelBy"/.test(HTML), /\.redf\{/.test(HTML)], [true, true, true]);
  sc.eq('㉞ 보안 규칙은 그대로(교역자 칸 visits 안)', /hasOnly\(\['email', 'at', 'v', 'visits', 'away', 'awayAt', 'can', 'canAt', 'ui', 'nob'\]\)/.test(fs.readFileSync(path.join(__dirname, 'rules', 'rota.rules'), 'utf8')), true);
}


// ㉟ 숙소 판 (1116-2 C, HB 11/16) — 지어낸 이름 · 이메일
{
  const ST = (o) => A.normStay(o);
  sc.eq('㉟ 상태 목록: 호텔 = 미정 · 예약 전 · 예약 완료 · 취소 / 성도님 댁 = 미정 · 대화 전 · 대화 중 · 대화 완료 · 취소',
    [A.STAY_ST.hotel.map(x => x[1]), A.STAY_ST.home.map(x => x[1])],
    [['미정', '예약 전', '예약 완료', '취소'], ['미정', '대화 전', '대화 중', '대화 완료', '취소']]);
  sc.eq('㉟ 옛 값 옮겨 읽기: 호텔의 ask(옛 글자 \'대화 중\') → 예약 전(pre) · 댁의 ask 는 그대로 · 옛 \'\' · done · cancel 그대로 · 모르는 값 = 미정',
    [ST({ kind: 'hotel', status: 'ask' }).status, ST({ status: 'ask' }).status, ST({ kind: 'home', status: 'ask' }).status, ST({ kind: 'hotel', status: '' }).status, ST({ kind: 'home', status: 'done' }).status, ST({ kind: 'hotel', status: 'cancel' }).status, ST({ kind: 'home', status: 'pre' }).status, ST({ kind: 'hotel', status: 'pre' }).status, ST({ kind: 'home', status: 'zz' }).status, ST({ kind: 'hotel', status: 3 }).status],
    ['pre', 'pre', 'ask', '', 'done', 'cancel', 'pre', 'pre', '', '']);
  sc.eq('㉟ 이름: 호텔 예약 전 · 예약 완료 / 댁 대화 전 · 대화 중 · 대화 완료 · 미정 · 취소',
    [{ kind: 'hotel', status: 'pre' }, { kind: 'hotel', status: 'done' }, { kind: 'home', status: 'pre' }, { kind: 'home', status: 'ask' }, { kind: 'home', status: 'done' }, { kind: 'home', status: '' }, { kind: 'hotel', status: 'cancel' }, { kind: 'hotel', status: 'ask' }].map(A.stayStName),
    ['예약 전', '예약 완료', '대화 전', '대화 중', '대화 완료', '미정', '취소', '예약 전']);
  const NV = (stay, o) => A.normVisit(Object.assign({ id: 'v|2026-11-22', at: 1, stay }, o || {}));
  sc.eq('㉟ 숙소 미정 판단: 미정 · 예약 전 · 대화 전 · 대화 중 = 아직, 모두 완료면 완료 (취소한 곳은 셈 안 함)',
    [NV([{ status: 'pre' }]), NV([{ kind: 'home', status: 'ask' }]), NV([{ kind: 'home', status: 'pre' }, { status: 'done' }]), NV([{ kind: 'home', status: 'done' }, { status: 'cancel' }])].map(A.stayState),
    ['open', 'open', 'open', 'done']);
  sc.eq('㉟ 숙소 쓰는 사람: 함께 · 남 숙소 · 여 숙소 (값은 예전 그대로 \'\' · 남 · 여)', A.STAY_FOR, [['', '함께'], ['남', '남 숙소'], ['여', '여 숙소']]);
  sc.eq('㉟ 묻는 때: 동행 스텝이 있을 때 · 이미 적혀 있을 때(지울 수 있게) · 다른 숙소가 있을 때(남 · 여 따로) — 혼자 한 숙소면 안 물음',
    [A.stayForAsk(NV([{ name: '가' }]), 0, { for: '' }), A.stayForAsk(NV([{ name: '가' }], { mates: [{ n: '스텝' }] }), 0, { for: '' }), A.stayForAsk(NV([]), -1, { for: '여' }),
      A.stayForAsk(NV([{ name: '가' }]), -1, { for: '' }), A.stayForAsk(NV([{ name: '가', status: 'cancel' }]), -1, { for: '' })],
    [false, true, true, true, false]);
  // 성도님 댁은 취소 기한 · 예약 화면이 없다 — 옛 기록에 기한이 남아 있어도 알림 · 표 · 판 이동은 호텔만
  const b = A.normBook({ people: [{ id: 'a', name: '가가', roles: ['busan'] }], visits: [{ id: 'v|2026-11-22', who: ['a'], days: '토일', stay: [{ kind: 'home', name: '어느 댁', status: 'done', cancelBy: '2026-11-18' }, { kind: 'hotel', name: '바다', status: 'done', cancelBy: '2026-11-19' }] }] });
  sc.eq('㉟ 댁의 옛 취소 기한은 알림에 안 뜸(호텔 것만) · 부산 준비의 기한도 호텔 것 · 표의 취소 기한 칸 → 호텔', [A.chores(b, '2026-11-17').filter(c => c.kind === 'cancel').map(c => c.name), A.tripChecks(b, b.visits[0], 'a').items[0].cancelBy, J(A.colTarget(b.visits[0], 'cancel'))],
    [['바다'], '2026-11-19', { sec: 'stay', i: 1, focus: 'cancel' }]);
  sc.eq('㉟ 댁만 있으면 취소 기한 칸 → 그 댁(새 숙소 판이 아니라) · stayHotel', [J(A.colTarget(NV([{ kind: 'home', name: '댁' }]), 'cancel')), A.stayHotel({ kind: 'home' }), A.stayHotel({ kind: 'hotel' })], [{ sec: 'stay', i: 0, focus: 'cancel' }, false, true]);
  // 알약 끌어 순서 — 보이는 쪽(호텔 · 댁)만 다시 놓고 다른 쪽 자리는 그대로
  const ob = A.normBook({ opts: [
    { id: A.optId('stay', '호텔 가', 'hotel'), type: 'stay', name: '호텔 가', kind: 'hotel', ord: 0, at: 1 },
    { id: A.optId('stay', '가정 하나', 'home'), type: 'stay', name: '가정 하나', kind: 'home', ord: 1, at: 1 },
    { id: A.optId('stay', '호텔 나', 'hotel'), type: 'stay', name: '호텔 나', kind: 'hotel', ord: 2, at: 1 },
    { id: A.optId('stay', '호텔 다', 'hotel'), type: 'stay', name: '호텔 다', kind: 'hotel', ord: 3, at: 1 }] });
  const hid = (n) => A.optId('stay', n, 'hotel');
  const r1 = J(ob), ch = A.optReorder(r1, 'stay', [hid('호텔 다'), hid('호텔 가'), hid('호텔 나')], 'u', 50);
  sc.eq('㉟ 끌어 순서: 호텔 셋을 다 · 가 · 나 로 → 댁 자리는 그대로 · 0,1,2… 다시 매김 · 바뀌었다', [ch, A.optList(r1, 'stay').map(o => o.name), A.optList(r1, 'stay').map(o => o.ord)],
    [true, ['호텔 다', '가정 하나', '호텔 가', '호텔 나'], [0, 1, 2, 3]]);
  const r2 = J(ob), same = A.optReorder(r2, 'stay', [hid('호텔 가'), hid('호텔 나'), hid('호텔 다'), 'o|stay|모름', hid('호텔 가')], 'u', 60);
  sc.eq('㉟ 차례가 그대로면 아무것도 안 씀 · 모르는 id · 겹친 id 는 버림', [same, JSON.stringify(r2) === JSON.stringify(ob)], [false, true]);
  const r3 = A.normBook({ visits: [{ id: 'v|2026-11-01', stay: [{ kind: 'hotel', name: '가호텔', status: 'done' }, { kind: 'hotel', name: '나호텔', status: 'done' }, { kind: 'hotel', name: '나호텔', status: 'done' }] }] });
  sc.eq('㉟ 목록을 저장한 적 없으면(기본값) 먼저 적어 두고 다시 놓음', [A.optReorder(r3, 'stay', [hid('가호텔'), hid('나호텔')], 'u', 70), A.optList(r3, 'stay').map(o => o.name), r3.opts.length], [true, ['가호텔', '나호텔'], 2]);
  const dev2 = J(ob); A.optEdit(dev2, hid('호텔 나'), { name: '호텔 나', cost: 70000 }, 'u2', 40);
  sc.eq('㉟ 다른 기기가 앞서 금액만 고쳤어도 순서는 나중 것(줄마다 나중 것이 이김)', A.optList(A.mergeBook(r1, dev2), 'stay').map(o => o.name), ['호텔 다', '가정 하나', '호텔 가', '호텔 나']);
  // 새 값(pre)을 낡은 앱(b11)이 '미정' 으로 떨군다 → 쓰는 칸 b12
  sc.eq('㉟ 쓰는 칸 b12 · b11 은 옛 칸 (1116-2 D 에서 b13 — ㊲)', [A.OLD_FIELDS.includes('b11'), A.OLD_FIELDS.includes('b12')], [true, true]);
  const nb = A.normBook({ visits: [{ id: 'v|2026-11-22', days: '토일', stay: [{ kind: 'hotel', name: '바다', status: 'pre' }], at: 50 }, { id: 'v|2026-11-29', days: '토일', at: 50 }] });
  const ol = J(nb); ol.visits[0].stay[0].status = ''; ol.visits[1].note = '낡은 앱 메모'; ol.visits[1].at = 60;
  const pk = A.pickDoc(null, { b12: J(nb), b11: ol });
  sc.eq('㉟ 낡은 앱(b11)과 합쳐도 예약 전은 그대로 · 낡은 앱이 고친 메모도 받음 · 옛 칸을 치우려 한 번 씀', [pk.book.visits[0].stay[0].status, pk.book.visits[1].note, pk.push], ['pre', '낡은 앱 메모', true]);
  sc.eq('㉟ b11 에만 있는 옛 호텔 \'대화 중\' → 예약 전으로 읽고 b12 로 씀', (r => [r.book.visits[0].stay[0].status, r.push])(A.pickDoc(null, { b11: { visits: [{ id: 'v|2026-11-22', stay: [{ kind: 'hotel', name: '바다', status: 'ask' }], at: 3 }] } })), ['pre', true]);
  // 교역자 칸 — 숙소는 예전처럼 그 방문 줄 안(보안 규칙 그대로), 새 상태도 지나간다
  const sp = A.normStaff({ email: 'ga@example.com', visits: { 'v|2026-11-22': { stay: [{ kind: 'home', name: '댁', status: 'pre' }, { kind: 'hotel', name: '호', status: 'ask' }], stayAt: 9 } } });
  sc.eq('㉟ 교역자 칸 숙소: 대화 전 그대로 · 옛 호텔 대화 중은 예약 전', sp.visits['v|2026-11-22'].stay.map(x => x.status), ['pre', 'pre']);
  // 화면
  const f = HTML.slice(HTML.indexOf("} else if (ed.sec === 'stay') {"), HTML.indexOf("} else if (ed.sec === 'travel') {"));
  sc.eq('㉟ 숙소 판 순서: 숙소 쓰는 사람(묻는 때만) → 호텔 · 성도님 댁 → 알약 → 상태(종류마다)',
    [f.indexOf('stayForAsk(v, ed.i, d)') > 0 && f.indexOf('stayForAsk(v, ed.i, d)') < f.indexOf("seg3('kind'"), f.indexOf("seg3('kind'") < f.indexOf('class="tg spill'), f.indexOf('class="tg spill') < f.indexOf("seg3('status', STAY_ST[d.kind]"), /seg3\('for', STAY_FOR, d\.for\)/.test(f)], [true, true, true, true]);
  sc.eq('㉟ 성도님 댁: 금액 · 취소 기한 · 예약 화면을 감춤(호텔일 때만 그림)', (() => { const k = f.indexOf('${hotel && own ? `'), e = f.indexOf("` : ''}\n", k); const h = f.slice(k, e); return [k > 0, /취소 기한/.test(h), /예약 화면 캡쳐 이미지 첨부/.test(h), /data-dcost/.test(h)]; })(), [true, true, true, true]);
  sc.eq('㉟ 저장: 댁은 금액 · 취소 기한 · 환불 불가를 비움 · 상태는 종류에 맞춤 · 종류를 바꾸면 상태도 맞춤',
    [/if \(s\.kind !== 'hotel'\) \{ s\.cost = 0; delete s\.cancelBy; delete s\.cancelAt; delete s\.nofree; \}/.test(HTML), /s\.status = stayStOf\(s\.kind, s\.status\);/.test(HTML), /dd\.status = stayStOf\(dd\.kind, dd\.status\);/.test(HTML)], [true, true, true]);
  const g = HTML.slice(HTML.indexOf('function spInit('), HTML.indexOf('function spInit(') + 4000);
  sc.eq('㉟ 알약: 꾹(0.45초) = 들림 → 떼면 고치기 · 끌면 순서(놓을 때 optReorder 한 번) · 마우스는 바로 끌기 · 오른쪽 단추 = 고치기 · 교역자는 고르기만',
    [/setTimeout\(lift, 450\)/.test(g), /optReorder\(S\.book, bk \? 'bkm' : 'stay'/.test(HTML.slice(HTML.indexOf('function spDrop('), HTML.indexOf('function spDrop(') + 600)), /'contextmenu'/.test(g), /isStaff\(\)/.test(g), /passive: false/.test(g), /spInit\(\);/.test(HTML)],
    [true, true, true, true, true, true]);
}

// ㊱ (1117-3) 계정에서 온 이름 명단(wkeys)을 칸 차례 없이 견준다 — 파이어베이스는 칸을 이름순으로 돌려준다.
//   차례로 견주면 언제나 '다르다' → 저장 → 받음 → 또 저장이 끝없이 돌아 화면이 쉬지 않고 다시 그려졌다(터치가 먹히지 않고 깜박임)
{
  const mine = { pb: ['나'], p0: ['가', '가가'] }, cloud = { p0: ['가', '가가'], pb: ['나'] };
  sc.eq('㊱ 칸 차례만 다르면 같다 · 이름 · 다른 이름 · 사람 수가 다르면 다르다 · 계정에 없으면 다르다',
    [A.sameWkeys(mine, cloud), A.sameWkeys(mine, { p0: ['가'], pb: ['나'] }), A.sameWkeys(mine, { p0: ['가', '가가'] }), A.sameWkeys(mine, undefined), A.sameWkeys({}, undefined)],
    [true, false, false, false, true]);
  sc.eq('㊱ 계정에서 받을 때 wkeys 는 sameWkeys 로 견준다(JSON 차례 비교 금지)', /!sameWkeys\(wkeysOf\(S\.book\), d\.data\(\)\.wkeys\)/.test(HTML) && !/JSON\.stringify\(wkeysOf/.test(HTML), true);
}

// ㊲ 특별예배 (1116-2 D, HB 11/17) — 성탄 12/24(목) 저녁 · 12/25(금) 오전처럼 주일이 아닌 날 중심의 부산 일정
{
  const SB = A.normBook({
    people: [{ id: 'pa', name: '가가', roles: ['busan', 'offer'], email: 'ga@example.com' }, { id: 'pd', name: '다다', roles: ['busan'] }, { id: 'pl', name: '나나', kind: 'lay', roles: ['lead'] }],
    slots: [{ id: '2026-12-25|fri|offer', who: ['pl'], at: 1 }],
    marks: [{ id: 'm|2026-12-20', tags: ['성탄'], at: 1 }],
    visits: [
      { id: 'v|2026-12-20', who: ['pd'], days: '금토일', at: 1 },
      { id: 'v|2026-12-24', who: ['pa'], days: '목', title: '  성탄  ', at: 1, evs: [
        { d: '2026-12-25', t: '10:30', n: '성탄 예배', m: 'lay', p: 'pl' }, { d: '2026-12-24', t: '저녁', n: '성탄 전야 예배', m: 'staff' },
        { d: '2026-12-25', t: '오후', n: '성탄 발표회', m: '??' }, { d: '2026-12-27', n: '범위 밖(+3)' }, { d: '2026-12-24', n: '' }, { d: 'x', n: '날짜 틀림' }] },
      { id: 'v|2026-12-27', who: ['pa', 'pd'], days: '토일', at: 1 }] });
  const sv = SB.visits.find(v => v.id === 'v|2026-12-24');
  sc.eq('㊲ 이름은 다듬어 둠 · 예배는 날짜 · 때 순 · 범위(앞 닷새 ~ 다음 날) 밖 · 이름 없음 · 날짜 틀림은 버림 · 모르는 인도는 미정',
    [sv.title, sv.evs.map(e => [e.d.slice(5), e.t, e.n, e.m || '', e.p || ''])],
    ['성탄', [['12-24', '저녁', '성탄 전야 예배', 'staff', ''], ['12-25', '10:30', '성탄 예배', 'lay', 'pl'], ['12-25', '오후', '성탄 발표회', '', '']]]);
  sc.eq('㊲ 옛 일정(두 칸 없음)은 모양이 그대로 — 칸 자체가 없다', ['title', 'evs'].map(k => k in SB.visits[0]), [false, false]);
  sc.eq('㊲ 예배 날짜로 고를 수 있는 날 = 12/19 ~ 12/25 (머무는 요일 고르기와 같은 범위)', [A.evDates('2026-12-24')[0], A.evDates('2026-12-24')[6], A.evDates('2026-12-24').length], ['2026-12-19', '2026-12-25', 7]);
  const ls = A.visitLeads(SB, sv);
  sc.eq('㊲ 인도 알약: 정해진 셋은 안 열림(주일 범위 밖 · 넷째 금요일) · 더한 예배는 요일 + 때 + 이름 + 인도 · 미정은 none',
    ls.map(x => [x.k, x.text, x.date.slice(5)]), [['ev', '목 저녁 성탄 전야 예배 인도', '12-24'], ['lay', '금 10:30 성탄 예배 · 나나', '12-25'], ['none', '금 오후 성탄 발표회', '12-25']]);
  // 겹침
  const cf = A.conflicts(SB, '2026-12-01', '2026-12-31', '2026-12-01');
  const ov = cf.find(c => c.kind === 'overlap' && c.pid === 'pl');
  sc.eq('㊲ 성도 인도자가 부산 성탄 예배를 인도하는 날 분당 금요 헌금 = 빨강 · 글에 예배 이름', [!!ov, ov && A.conflictText(SB, ov)], [true, '나나 — 12/25(금) 부산 성탄 예배 인도인데 분당 금요 헌금']);
  sc.eq('㊲ 두 주 연속: 주일에 안 머무는 성탄 일정(12/24)은 셈하지 않음 — 가가(12/24 → 12/27)는 없고 다다(12/20 → 12/27)는 그대로',
    cf.filter(c => c.kind === 'twice').map(c => c.pid), ['pd']);
  sc.eq('㊲ 주일에 머무는가: 12/24(목만) 아님 · 12/20(금토일) · 12/27(토일) 그 주일', [A.vSun(sv), A.vSun(SB.visits[0]), A.vSun(SB.visits[2])], ['', '2026-12-20', '2026-12-27']);
  // 교역자 인도 날은 머무는 날에
  sc.eq('㊲ 교역자가 인도하는 예배 날(12/25)이 머무는 날 밖이면 더함 · 성도 · 미정은 그대로 · 이미 있으면 그대로',
    [A.evFixDays('2026-12-24', '목', [{ d: '2026-12-25', n: '가', m: 'staff' }, { d: '2026-12-23', n: '나', m: 'lay' }]), A.evFixDays('2026-12-24', '목금', [{ d: '2026-12-25', n: '가', m: 'staff' }])].map(J),
    [{ days: '목금', added: ['2026-12-25'] }, { days: '목금', added: [] }]);
  // 이름 짐작 · 예배 이름 알약
  sc.eq('㊲ 이름 짐작: 그 주 교회 일정 표시가 성탄이고 주일이 아닌 날이면 \'성탄\' · 주일 · 표시 없는 주는 비움',
    [A.titleGuess(SB, '2026-12-24'), A.titleGuess(SB, '2026-12-20'), A.titleGuess(SB, '2026-12-31')], ['성탄', '', '']);
  sc.eq('㊲ 이름 알약 기본 = 성탄 · 송구영신 · 특별예배 (HB 11/17) + 직접 쓰기', J(A.TITLE_CHIPS), ['성탄', '송구영신', '특별예배']);
  sc.eq('㊲ 예배 이름 알약 = 같은 이름의 지난 일정에서 쓴 것 + \'이름 예배\' · 특별예배는 덧붙이지 않음',
    [A.evNameChips(SB, '성탄'), A.evNameChips(SB, '특별예배'), A.evNameChips(SB, '송구영신')], [['성탄 발표회', '성탄 예배', '성탄 전야 예배'], [], ['송구영신 예배']]);
  // 내 일정 · 부산 준비
  const ni = A.myItems(SB, 'pl', '2026-12-20', '2026-12-31').filter(r => r.kind === 'blead');
  sc.eq('㊲ 나나(성도 인도자) 내 일정: 일정에 들지 않아도 12/25 성탄 예배 인도 한 줄', ni.map(r => [r.date, r.text]), [['2026-12-25', '금 10:30 성탄 예배 인도']]);
  const tc = A.tripChecks(SB, sv, 'pa');
  sc.eq('㊲ 가가 부산 준비: 예배 줄(알림만 — 셈에 안 넣음)', [tc.items.filter(x => x.key === 'ev').map(x => [x.state, x.text]), tc.total], [[['info', '목 저녁 성탄 전야 예배 인도 · 금 10:30 성탄 예배 · 나나 · 금 오후 성탄 발표회']], 4]);
  // 달력
  sc.eq('㊲ 월 달력 \'부산\': 머무는 날 줄에 이름 · 그 날 더한 예배 이름', [A.dayLines(SB, '2026-12-24', 'busan').map(l => l.text), A.dayLines(SB, '2026-12-25', 'busan').map(l => l.text)],
    [['가가 · 성탄', '저녁 성탄 전야 예배 인도'], ['10:30 성탄 예배 · 나나', '오후 성탄 발표회']]);
  // 저장 칸 · 낡은 앱 · 교역자
  sc.eq('㊲ 쓰는 칸 b13 · b12 는 옛 칸 (title · evs 를 낡은 앱이 떨군다 — 1116-2 E 에서 b14, ㊳)', [A.OLD_FIELDS.includes('b12'), A.OLD_FIELDS.includes('b13')], [true, true]);
  const old = J(SB); old.visits.forEach(v => { delete v.title; delete v.evs; });
  const pk = A.pickDoc(null, { b13: J(SB), b12: old });
  sc.eq('㊲ 낡은 앱(b12) 사본과 합쳐도(같은 때) 이름 · 예배는 남음 · 옛 칸을 치우려 한 번 씀', [pk.book.visits[1].title, pk.book.visits[1].evs.length, pk.push], ['성탄', 3, true]);
  sc.eq('㊲ b12 에만 있으면 그대로 읽고 b13 으로 옮겨 씀', (r => [r.book.visits.length, r.push])(A.pickDoc(null, { b12: old })), [3, true]);
  const st = A.normStaff({ email: 'ga@example.com', visits: { 'v|2026-12-24': { evs: [{ d: '2026-12-24', n: '바꿈', m: 'relay' }], evsAt: 99, title: '바꿈', titleAt: 99 } } });
  const ab = A.absorb(SB, [st]);
  sc.eq('㊲ 교역자 칸의 이름 · 예배는 받지 않는다(HB 만 — 11/17)', [J(st.visits), ab.book.visits[1].title, ab.book.visits[1].evs.length], [{}, '성탄', 3]);
  sc.eq('㊲ 교역자 상영(bs): 주일에 안 머무는 일정이면 주일 줄로 안 감', A.absorb(SB, [{ email: 'ga@example.com', visits: { 'v|2026-12-24': { bs: 'same', bsAt: 99 } } }]).book.shows.length, 0);
  sc.eq('㊲ 지난 일정 복사는 이름 · 예배를 가져오지 않음', ['title', 'evs'].map(k => k in A.copyVisit(sv, SB.visits[2])), [false, false]);
  // 화면 (글자 · 자리)
  const pv = HTML.slice(HTML.indexOf('function paneVisit('), HTML.indexOf('function openVEdit('));
  sc.eq('㊲ 부산 일정 판: \'교역자 · 요일\' 과 \'예배\' 칸 따로 · 주일 광고는 주일에 머무는 일정만 · 버튼 글자 \'부산 일정\'',
    [/sec\('who', '교역자 · 요일',/.test(pv), /sec\('ev', '예배'/.test(pv), /\$\{!vSun\(v\) \? '' : `<div class="vpf"><button class="vpad" data-act="ads"/.test(pv), /이 부산 일정 지우기/.test(pv), /지난 부산 일정에서 복사/.test(pv)], [true, true, true, true, true]);
  const pe = HTML.slice(HTML.indexOf("} else if (ed.sec === 'ev') {"), HTML.indexOf("} else if (ed.sec === 'stay') {"));
  sc.eq('㊲ 예배 판: 이름 알약 + 직접 쓰기 · 정해진 인도(leadField) · 예배마다 날짜 · 때 · 이름 · 인도 · + 예배 더하기',
    [/TITLE_CHIPS\.map/.test(pe), /직접 쓰기/.test(pe), /leadField\(d, v\)/.test(pe), ['data-devd', 'data-devt', 'data-devtm', 'data-df="evs.${k}.n"', 'data-devm', 'data-devp', 'data-devrm'].every(k => pe.includes(k)), /\+ 예배 더하기/.test(pe)], [true, true, true, true, true]);
  sc.eq('㊲ 교역자 · 요일 판에는 인도가 없다 · 표의 \'예배 인도\' 칸 → 예배 판', [/leadField\(d, v\)/.test(HTML.slice(HTML.indexOf("if (ed.sec === 'who') {"), HTML.indexOf("} else if (ed.sec === 'ev') {"))), J(A.colTarget(sv, 'lead'))], [false, { sec: 'ev', i: -1, focus: 'lead' }]);
  sc.eq('㊲ 교역자는 예배 판을 못 연다(staffOk 는 숙소 · 교통 · 모임만)', /return d\.vsec === 'stay' \|\| d\.vsec === 'travel' \|\| d\.vsec === 'meet';/.test(HTML), true);
  // 화면 글자에서 '방문' 이 사라졌는가 — 주석 · 특이사항 갈래 '방문자' 는 그대로 (HB 11/17: 방문 → 부산 일정)
  const ui = HTML.replace(/\/\*[\s\S]*?\*\//g, '').replace(/<!--[\s\S]*?-->/g, '').split('\n').filter(l => !/^\s*(\/\/|\/\*|\*|<!--)/.test(l)).map(l => l.replace(/\s\/\/\s.*$/, '').replace(/\/\*.*?\*\//g, '')).filter(l => /방문/.test(l.replace(/방문자/g, '')));
  sc.eq('㊲ 화면 글자에 \'방문\' 없음(\'부산 일정\' 으로) · \'방문자\' 갈래는 남음', [ui.length, /'방문자'/.test(HTML)], [0, true]);
}

// ㊳ 분당 특별예배 (1116-2 E, HB 11/17) — 정해진 예배(주일 · 수 · 금) 밖의 분당 예배: 12/24(목) 저녁 성탄 전야 · 12/25(금) 오전 성탄 · 12/31(목) 송구영신
{
  const XB = A.normBook({
    people: [{ id: 'pa', name: '가가', roles: ['preach', 'offer', 'busan'] }, { id: 'pb', name: '라라', roles: ['offer', 'lead'] }, { id: 'pc', name: '마마', roles: ['offer'] }],
    specs: [{ id: 'x|2026-12-24|1', n: ' 성탄 전야 예배 ', t: '저녁', roles: ['preach', 'offer', 'lead', '??'], at: 1 }, { id: 'x|2026-12-25|1', n: '성탄 예배', t: '10:30', rest: true, at: 1 },
      { id: 'x|2026-12-24|2', n: '', at: 1 }, { id: 'x|2026-12-24|0', n: '틀린 번호', at: 1 }, { id: 'x|2026-12-31|1', n: '송구영신 예배', rest: true, at: 1 }],
    slots: [{ id: '2026-12-24|x1|preach', who: ['pa'], at: 1 }, { id: '2026-12-25|x1|offer', who: ['pb'], at: 1 }, { id: '2026-12-24|x1|notice', who: ['pa'], at: 1 }, { id: '2026-12-24|x9|lead', who: ['pb'], at: 1 }],
    visits: [{ id: 'v|2026-12-25', who: ['pb'], days: '금', at: 1 }] });
  sc.eq('㊳ 다듬기: 이름 · 때 · 자리(모르는 자리 버림, 없으면 설교 · 헌금) · 쉼은 수 · 금요일만 · 이름 없음 · 번호 0 은 버림',
    XB.specs.map(x => [x.id, x.n, x.t || '', x.roles.join(','), !!x.rest]),
    [['x|2026-12-24|1', '성탄 전야 예배', '저녁', 'preach,offer,lead', false], ['x|2026-12-25|1', '성탄 예배', '10:30', 'preach,offer', true], ['x|2026-12-31|1', '송구영신 예배', '', 'preach,offer', false]]);
  sc.eq('㊳ 자리: 특별예배 자리(아무 날 · 설교 · 헌금 · 예배인도)는 남고 · 광고는 버림', XB.slots.map(x => x.id), ['2026-12-24|x1|preach', '2026-12-24|x9|lead', '2026-12-25|x1|offer']);
  sc.eq('㊳ 이름 찾기 · 자리 이름 · 그 날 쉼 · 기간 안 차례', [A.specOf(XB, '2026-12-24', 'x1').n, A.slotLabelB(XB, '2026-12-25', 'x1', 'offer'), !!A.restOn(XB, '2026-12-25'), !!A.restOn(XB, '2026-12-24'), A.specsIn(XB, '2026-12-20', '2026-12-31').map(x => x.date)],
    ['성탄 전야 예배', '성탄 예배 헌금인도', true, false, ['2026-12-24', '2026-12-25', '2026-12-31']]);
  // 겹침: 부산에 있는 날(12/25) 성탄 예배 헌금 = 빨강, 글에 예배 이름
  const cf = A.conflicts(XB, '2026-12-20', '2026-12-31', '2026-12-01'), ov = cf.find(c => c.kind === 'overlap');
  sc.eq('㊳ 부산에 있는 날 분당 특별예배 자리 = 빨강 · 글에 예배 이름', [ov && ov.slot, ov && A.conflictText(XB, ov)], ['2026-12-25|x1|offer', '라라 — 12/25(금) 부산에 있는데 분당 성탄 예배 헌금인도']);
  sc.eq('㊳ 맡지 않는 일이면 노랑(라라는 설교 안 맡음)', (() => { const b = A.normBook(J(XB)); A.setSlot(b, '2026-12-24|x1|preach', ['pb'], '', 'u', 5); return A.conflicts(b, '2026-12-24', '2026-12-24', '2026-12-01').some(c => c.kind === 'role' && c.pid === 'pb'); })(), true);
  // 내 일정 · 사람 × 주 · 월 달력
  const mi = A.myItems(XB, 'pa', '2026-12-20', '2026-12-31').filter(r => r.kind === 'slot');
  sc.eq('㊳ 내 일정: 특별예배 줄은 이름과 함께 · 예배가 없는 자리(x9)는 안 보임', mi.map(r => [r.date, r.grp, r.name, r.role]), [['2026-12-24', 'sp', '성탄 전야 예배', 'preach']]);
  sc.eq('㊳ 내 일정(라라): 성탄 예배 헌금 · 지워진 예배(x9) 자리는 안 보임', A.myItems(XB, 'pb', '2026-12-20', '2026-12-31').filter(r => r.kind === 'slot').map(r => [r.name, r.role]), [['성탄 예배', 'offer']]);
  sc.eq('㊳ 사람 × 주: 특별예배는 한 무리 sp · 예배가 없는 자리(x9)는 안 보임', [A.weekTags(XB, 'pa', '2026-12-20').map(t => [t.t, t.svc]), A.weekTags(XB, 'pb', '2026-12-20').map(t => [t.t, t.svc])], [[['설', 'sp']], [['헌', 'sp'], ['부', 'bs']]]);
  sc.eq('㊳ 월 달력 \'설교\': 그 날 특별예배 줄(이름표 \'특별\')', A.dayLines(XB, '2026-12-24', 'preach').map(l => [l.label, l.text, l.grp]), [['특별', '가가', 'sp']]);
  // 지우기 · 번호
  const db = A.normBook(J(XB)); A.dropSpec(db, 'x|2026-12-24|1', 'u', 9);
  sc.eq('㊳ 지우면 예배와 그 자리들(지운 표지) · 다음 번호', [A.specOf(db, '2026-12-24', 'x1'), db.slots.find(x => x.id === '2026-12-24|x1|preach').del, A.nextSpecK(db, '2026-12-24'), A.nextSpecK(XB, '2026-12-26')], [null, true, 2, 1]);
  // 저장 칸 · 낡은 앱 · 빈 기기
  sc.eq('㊳ b14 · b13 은 옛 칸 (낡은 앱은 specs · 특별예배 자리를 떨군다 — 1117-Z 4 에서 쓰는 칸 b16)', [A.WRITE_FIELD, A.OLD_FIELDS.slice(-5, -3)], ['b18', ['b13', 'b14']]);
  const old = J(XB); delete old.specs; old.slots = old.slots.filter(x => !A.isSpec(x.svc));
  const pk = A.pickDoc(null, { b18: J(XB), b13: old });
  sc.eq('㊳ 낡은 앱(b13) 사본과 합쳐도 특별예배 · 자리 그대로 · 바뀐 게 없으면 다시 쓰지 않는다(낡은 앱과 핑퐁 없음 — 1117-Z 2 고침)', [pk.book.specs.length, pk.book.slots.filter(x => A.isSpec(x.svc)).length, pk.push], [3, 3, false]);
  sc.eq('㊳ 빈 기기 + 계정(b16) = 계정 그대로 · 다시 안 씀', (r => [r.book.specs.length, r.push])(A.pickDoc(null, { b18: J(XB) })), [3, false]);
  sc.eq('㊳ 교역자 칸에는 특별예배가 없다(받지 않음)', J(A.normStaff({ email: 'ga@example.com', specs: [{ id: 'x|2026-12-24|1', n: '바꿈' }], visits: {} })).specs, undefined);
  // 화면
  const vw = HTML.slice(HTML.indexOf('function viewWeek('), HTML.indexOf('/* ---------- 달력표 보기 틀'));
  sc.eq('㊳ 이번 주: 특별예배 카드(A) · 표 줄(C) · 쉬는 날 옅게 · HB 만 \'+ 분당 특별예배 더하기\'',
    [/specsIn\(S\.book, ws, sat\)\.forEach\(sp => out\.push/.test(vw), /specsIn\(S\.book, ws, addDays\(ws, 6\)\)\.forEach\(sp => rows\.push/.test(vw), /restC\(plan\.fri\)/.test(vw) && /restN\(plan\.wed\)/.test(vw), /own \? `<button class="txtbtn" data-act="specnew"/.test(vw)], [true, true, true, true]);
  const ps = HTML.slice(HTML.indexOf('function paneSpec('), HTML.indexOf('function specClick('));
  sc.eq('㊳ 특별예배 판: 날짜(새로만) · 때 · 이름(알약) · 자리 · 수 · 금요일이면 쉼 · 지우기 · 저장',
    ['data-spf="date"', 'data-spt=', 'data-spf="tm"', 'data-spf="n"', 'data-spn=', 'data-spr=', 'data-act="sprest"', 'data-act="spdel"', 'data-act="spsave"'].every(k => ps.includes(k)), true);
  sc.eq('㊳ 고르기 판 · 보기 판 · 겹침 글은 특별예배 이름으로(slotLabelB) · SVC 를 바로 찾지 않음(svcI)', [/slotLabelB\(S\.book, date, svc, role\)/.test(HTML.slice(HTML.indexOf('function panePick('), HTML.indexOf('function pickApply('))), /canAll = svcI\(svc\)\.off === 0/.test(HTML), /slotLabelB\(S\.book, date, svc, role\)/.test(HTML.slice(HTML.indexOf('function paneSlotView('), HTML.indexOf('function paneMyAvail(')))], [true, true, true]);
  sc.eq('㊳ 교역자는 특별예배 판을 못 연다(그리는 단추도 HB 만 · staffOk 에 없음)', [!/'specnew'/.test(HTML.slice(HTML.indexOf('const STAFF_ACTS'), HTML.indexOf('const STAFF_ACTS') + 1500)), /if \(d\.tab \|\| d\.week[^\n]*d\.spec/.test(HTML)], [true, false]);
}

// ㊴ 분당 판 축 바꿈 (1117-G, HB 11/17 — 시안 A): 줄 = 자리, 칸 = 예배. 부산 띠처럼 날짜가 가로로 흐른다.
{
  const vw = HTML.slice(HTML.indexOf('function viewWeek('), HTML.indexOf('/* ---------- 달력표 보기 틀'));
  sc.eq('㊴ 머리 줄 = 예배(rows 의 th) · 몸 줄 = 설교 · 헌금 · 인도 · 빈 자리는 –',
    [/<thead><tr><th><\/th>\$\{rs\.map\(r => r\.h\.th\)/.test(vw), /\['설교', '헌금', '인도'\]\.map\(\(lab, i\)/.test(vw), /<span class="muted">–<\/span>/.test(vw), !/<th>설교<\/th><th>헌금<\/th><th>인도<\/th>/.test(vw)], [true, true, true, true]);
}

// ㊵ 숙소 금액 · 취소 기한은 HB 전용 (1117-Z 1, HB 11/17) — 지어낸 이름 · 이메일
{
  const T0 = 1000, V = 'v|2026-11-22';
  const hbStay = [{ kind: 'hotel', name: '바다 호텔', status: 'done', cost: 120000, cancelBy: '2026-11-19', cancelAt: '23:59', ref: 'R1', imgs: ['abcdef12'] },
    { kind: 'hotel', name: '언덕 호텔', status: 'pre', nofree: true, cost: 80000 }, { kind: 'home', name: '성도 가정', status: 'ask', for: '여' }];
  const bk = A.normBook({ people: [{ id: 'pa', name: '가나다', roles: ['busan'], email: 'ga@example.com', at: T0 }],
    visits: [{ id: V, who: ['pa'], days: '토일', stay: hbStay, stayAt: T0, at: T0 }],
    opts: [{ id: A.optId('stay', '바다 호텔', 'hotel'), type: 'stay', kind: 'hotel', name: '바다 호텔', cost: 60000, ord: 0, at: T0 }] });
  // 교역자 화면 책
  const hv = A.hidePriv(bk), hs = hv.visits[0].stay;
  sc.eq('㊵ 교역자 화면 책: 숙소 금액 · 취소 기한 · 시각 · 환불 불가가 없다(이름 · 상태 · 남녀 · 예약번호 · 예약 화면 사진은 남음 — 사진은 1207-R R5)',
    [hs.map(s => [s.name, s.status, s.cost, s.cancelBy, s.cancelAt, s.nofree, s.imgs]), hs[2].for, hs[0].ref],
    [[['바다 호텔', 'done', 0, undefined, undefined, undefined, ['abcdef12']], ['언덕 호텔', 'pre', 0, undefined, undefined, undefined, undefined], ['성도 가정', 'ask', 0, undefined, undefined, undefined, undefined]], '여', 'R1']);
  sc.eq('㊵ 교역자 화면 책: 숙소 목록의 평소 금액도 없다', hv.opts.find(o => o.type === 'stay').cost, 0);
  sc.eq('㊵ hidePriv 는 넣은 책을 고치지 않는다(HB 책 그대로)', [bk.visits[0].stay[0].cost, bk.visits[0].stay[0].cancelBy, bk.opts.find(o => o.type === 'stay').cost], [120000, '2026-11-19', 60000]);
  const txt = JSON.stringify(hv);
  sc.eq('㊵ 교역자 화면 책 글 어디에도 금액 · 기한 날짜가 없다', [/120000|80000|60000/.test(txt), /2026-11-19|23:59|nofree/.test(txt)], [false, false]);
  // 교역자 화면에 쓰이는 글 — 챙길 것 · 부산 준비
  sc.eq('㊵ 교역자 화면: 챙길 것에 취소 기한 줄이 없다 (HB 화면에는 있다)', [A.chores(hv, '2026-11-17').filter(c => c.kind === 'cancel').length, A.chores(bk, '2026-11-17').filter(c => c.kind === 'cancel').length], [0, 1]);
  const vh = hv.visits[0], vb = bk.visits[0];
  sc.eq('㊵ 교역자 화면: 부산 준비의 숙소 줄에 취소 기한이 없다 (HB 는 11/19)', [A.tripChecks(hv, vh, 'pa').items[0].cancelBy, A.tripChecks(bk, vb, 'pa').items[0].cancelBy], ['', '2026-11-19']);
  // 교역자가 쓰는 조각 · 받아들이기
  const pt = A.staffPatch('ga@example.com', 'stay', V, [{ kind: 'hotel', name: '바다 호텔', status: 'done', cost: 1, cancelBy: '2026-12-31', nofree: true, imgs: ['zzzzzz99'] }], 5000);
  sc.eq('㊵ 교역자가 쓰는 조각에 금액 · 기한 · 사진을 싣지 않는다', pt.visits[V].stay, [{ kind: 'hotel', name: '바다 호텔', status: 'done', cost: 0 }]);
  // 낡은 교역자 앱이 금액 · 기한을 바꿔 보냈다 — 이름 · 상태 · 차례는 받고, 금액 · 기한은 HB 책 것 그대로
  const old = { email: 'ga@example.com', visits: { [V]: { stayAt: 3000, stay: [
    { kind: 'hotel', name: '언덕 호텔', status: 'done', cost: 1, nofree: false, cancelBy: '2026-12-31' },
    { kind: 'hotel', name: '바다 호텔', status: 'cancel', cost: 999, cancelBy: '2026-12-30', imgs: ['zzzzzz99'] },
    { kind: 'hotel', name: '새 호텔', status: 'pre', cost: 50000, cancelBy: '2026-12-01' }] } } };
  const ab = A.absorb(bk, [old]).book.visits[0].stay;
  sc.eq('㊵ absorb: 교역자의 이름 · 상태 · 차례는 받는다',
    ab.map(s => [s.name, s.status]), [['언덕 호텔', 'done'], ['바다 호텔', 'cancel'], ['새 호텔', 'pre']]);
  sc.eq('㊵ absorb: 금액 · 기한 · 환불 불가 · 사진은 HB 책의 같은 숙소 것 그대로 · 새 숙소는 비움',
    ab.map(s => [s.cost, s.cancelBy, s.cancelAt, s.nofree, s.imgs]),
    [[80000, undefined, undefined, true, undefined], [120000, '2026-11-19', '23:59', undefined, ['abcdef12']], [0, undefined, undefined, undefined, undefined]]);
  sc.eq('㊵ absorb: 예약번호(ref)는 교역자 것 그대로(감추는 칸 아님)', A.absorb(bk, [{ email: 'ga@example.com', visits: { [V]: { stayAt: 3000, stay: [{ kind: 'hotel', name: '바다 호텔', status: 'done', ref: 'NEW' }] } } }]).book.visits[0].stay[0].ref, 'NEW');
  sc.eq('㊵ absorb: 이름이 빈 숙소는 같은 자리 · 같은 종류일 때만 되입힘',
    A.stayKeep([{ kind: 'hotel', name: '', cost: 7 }, { kind: 'hotel', name: '', cost: 8 }], [{ kind: 'hotel', name: '' }, { kind: 'home', name: '' }]).map(s => s.cost), [7, 0]);
  // 교역자 앱의 화면(staffView) = hidePriv(absorb(…)) — 자기가 고친 숙소도 금액 없이 보인다
  const sv = A.hidePriv(A.absorb(bk, [old]).book).visits[0].stay;
  sc.eq('㊵ 교역자 앱이 받아들인 뒤 그린 책에도 금액 · 기한이 없다(사진은 HB 책의 같은 숙소 것 — 1207-R R5)', [sv.every(s => s.cost === 0 && !s.cancelBy && !s.nofree), sv.map(s => s.imgs)], [true, [undefined, ['abcdef12'], undefined]]);
  // 화면 코드 — 교역자에게 감추고 막는 자리
  sc.eq('㊵ 교역자 앱의 책은 staffView 한 곳에서 hidePriv 를 거친다', /function staffView\(\) \{[^\n]*S\.book = hidePriv\(absorb\(/.test(HTML), true);
  const ped = HTML.slice(HTML.indexOf("} else if (ed.sec === 'stay') {"), HTML.indexOf("} else if (ed.sec === 'travel') {"));
  sc.eq('㊵ 숙소 판: 금액 · 취소 기한 · 환불 불가 · 예약 화면 칸은 HB 만(hotel && own)', [/\$\{hotel && own \? `<div class="frow"><span class="flabel">금액<\/span>/.test(ped),
    ped.indexOf('hotel && own') < ped.indexOf('data-df="cancelBy"') && ped.indexOf('hotel && own') < ped.indexOf('data-act="dimg"') && ped.indexOf('hotel && own') < ped.indexOf('data-act="dnofree"')], [true, true]);
  const so = HTML.slice(HTML.indexOf('function staffOk('), HTML.indexOf('function staffNoMsg('));
  sc.eq('㊵ staffOk: 숙소 판에서 금액 −/+ · 환불 불가 · 기한 지우기 · 사진 더하기 · 읽기 · 빼기를 막는다',
    /if \(ed\.sec === 'stay' && \(d\.dstep === 'cost' \|\| \['dnofree', 'dnocancel', 'dimg', 'dread', 'dbknew'\]\.includes\(d\.act\) \|\| d\.delimg \|\| d\.dbk\)\) return false;/.test(so), true);   // 예약처(1207-R R4)도
  sc.eq('㊵ 금액 칸 · 취소 기한 날짜 · 시각을 쳐도 교역자는 초안에 안 담긴다', [/if \(t\.dataset\.dcost && !isStaff\(\)\)/.test(HTML), /if \(isStaff\(\) && \(t\.dataset\.df === 'cancelBy' \|\| t\.dataset\.df === 'cancelAt'\)\) return;/.test(HTML)], [true, true]);
  const bb = HTML.slice(HTML.indexOf('function bodyBusan('), HTML.indexOf('function bodyBusan(') + 4000);
  sc.eq('㊵ 부산 요약 표: 금액 · 취소 기한 열(머리 · 칸)은 HB 만(pv)', [/const pv = !isStaff\(\)[,;]/.test(bb), /\$\{pv \? `<td>\$\{cb_\(v, 'cost'/.test(bb), /\$\{pv \? '<th class="h-bs">금액<\/th><th class="h-bs">취소 기한<\/th>' : ''\}/.test(bb)], [true, true, true]);
  sc.eq('㊵ 숙소 목록 관리 · AI 사진 읽기 · 메일은 교역자에게 원래 없다', [/own = !isStaff\(\)/.test(ped), /function aiCan\(\) \{ return \(DEMO && !VA\.on\) \|\| \(!!FB\.user && !isStaff\(\)\); \}/.test(HTML)], [true, true]);
}

// ㊶ 알림 판 (1117-Z 2, HB 11/17 — 좁을 때 B · 넓을 때 B + 옆 기둥) — 지어낸 이름. 오늘 = 2026-11-18(수)
{
  const TD = '2026-11-18';
  sc.eq('㊶ 두 달 경계: 같은 날짜(그 달에 없으면 마지막 날 · 윤년)', [A.alertEnd(TD), A.alertEnd('2026-12-31'), A.alertEnd('2027-12-31'), A.alertEnd('2026-01-31')], ['2027-01-18', '2027-02-28', '2028-02-29', '2026-03-31']);
  const H = (cancelBy, o) => Object.assign({ kind: 'hotel', name: '호텔', status: 'done', cancelBy }, o || {});
  sc.eq('㊶ 취소 기한 7일(오늘 포함): 오늘 · D-6 은 빨강, D-7 · 어제는 아님', [TD, '2026-11-24', '2026-11-25', '2026-11-17'].map(d => A.cancelSoon(H(d), TD)), [true, true, false, false]);
  sc.eq('㊶ 취소 기한 빨강은 예약 완료 호텔만 — 성도님 댁 · 취소한 숙소 · 예약 전 · 기한 없음은 아님',
    [A.cancelSoon(H(TD, { kind: 'home' }), TD), A.cancelSoon(H(TD, { status: 'cancel' }), TD), A.cancelSoon(H(TD, { status: 'pre' }), TD), A.cancelSoon(H(undefined), TD)], [false, false, false, false]);
  sc.eq('㊶ D-day 글', [0, 3, -1].map(A.ddText), ['오늘', 'D-3', 'D+1']);
  const bk = A.normBook({ people: [{ id: 'pa', name: '가가', roles: ['busan', 'preach', 'offer'] }, { id: 'pb', name: '나나', roles: ['offer'] }],
    slots: [{ id: '2026-11-22|sun1|preach', who: ['pa'] }, { id: '2026-11-22|sun2|preach', txt: '담임목사님' }, { id: '2026-11-22|sun3|preach', txt: '담임목사님' }, { id: '2026-11-22|ll|preach', txt: '담임목사님' },
      { id: '2026-11-22|sun1|offer', who: ['pb'] }, { id: '2026-11-22|sun2|offer', who: [] }, { id: '2026-11-25|wed|preach', who: ['pb'] }],
    specs: [{ id: 'x|2026-12-25|1', n: '성탄 예배', t: '오전', roles: ['preach'], rest: true }],
    visits: [
      { id: 'v|2026-11-15', who: [], days: '토일' },   // 지난 것
      { id: 'v|2026-11-22', who: ['pa'], days: '토일', lead: { fri: { m: 'relay' }, sun: { m: 'staff' }, ll: { m: 'relay' } },
        travel: [{ dir: 'down', mode: 'KTX' }, { dir: 'up', time: '일 19:10' }],
        stay: [H('2026-11-24', { name: '바다 호텔', cancelAt: '18:00' }), H('2026-11-25', { name: '언덕 호텔' }), { kind: 'home', name: '성도 가정', status: 'done' },
          H('2026-11-19', { name: '취소 호텔', status: 'cancel' }), H(TD, { name: '오늘 호텔' })] },
      { id: 'v|2026-11-29', who: [], days: '토일' },
      { id: 'v|2026-12-24', who: ['pa'], days: '목', title: '성탄', evs: [{ d: '2026-12-24', n: '성탄 전야 예배' }], travel: [{ dir: 'down', mode: 'KTX' }] },
      { id: 'v|2027-01-17', who: ['pa'], days: '토일', stay: [{ kind: 'hotel', name: '끝 호텔', status: 'done' }], travel: [{ dir: 'down', mode: 'KTX' }, { dir: 'up', mode: 'KTX' }], lead: { fri: { m: 'lay' }, sun: { m: 'staff' }, ll: { m: 'staff' } } },
      { id: 'v|2027-01-24', who: [], days: '토일' }] });   // 두 달 밖
  const ext = { services: [{ date: '2026-11-21', service: '토요 기도', status: 'tentative', leaders: [], members: [{ pid: 'pa', part: '건반' }] }] };
  // of = 원래 갈래(올리기 전, 날짜순) · ofr = 실제 판의 갈래(1207-R R4b 다가온 미정 → 급함)
  const R = A.alertsOf(bk, TD, { ext, bs: '2026-11-22' }), of = (c) => R.items.filter(x => (x.from || x.cat) === c).sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0)), ofr = (c) => R.items.filter(x => x.cat === c);
  sc.eq('㊶ 범위 = 오늘 ~ 두 달 · 갈래 넷 · 개수', [R.from, R.to, A.ALERT_CATS.map(c => c[0]), Object.keys(R.n), R.n.urgent + R.n.busan + R.n.bd + R.n.chk === R.items.length], [TD, '2027-01-18', ['urgent', 'busan', 'bd', 'chk'], ['urgent', 'busan', 'bd', 'chk'], true]);
  sc.eq('㊶ 급함(원래): 7일 안 취소 기한(예약 완료 호텔만, 숙소마다) + 겹침 — 날짜순 · 갈 곳',
    J(of('urgent').map(x => [x.kind, x.date, x.main, x.dd, x.to])),
    [['cancel', TD, '오늘 호텔 취소 기한', 0, { visit: 'v|2026-11-22', col: 'cancel', i: 4 }],
     ['overlap', '2026-11-22', '가가 — 11/22(주일) 부산에 있는데 분당 1부 설교', 4, { pick: '2026-11-22|sun1|preach' }],
     ['cancel', '2026-11-24', '바다 호텔 취소 기한 18:00', 6, { visit: 'v|2026-11-22', col: 'cancel', i: 0 }]]);
  sc.eq('㊶ 급함 줄의 덧글: 그 부산 일정 · 교역자 / 겹침', [of('urgent')[0].sub, of('urgent')[1].sub, of('urgent')[1].go, of('urgent')[0].go], ['11/22 부산 · 가가', '겹침', '고르기 판', '숙소 판']);
  sc.eq('㊶ 확인: 노랑(맡지 않는 일 · 예배팀 미정) — 숙소 미정(옛 2주 노랑)은 여기 없다',
    J(of('chk').map(x => [x.kind, x.date, x.sub])), [['worship', '2026-11-21', '예배팀 미정'], ['role', '2026-11-25', '맡지 않는 일']]);
  const bz = of('busan');
  sc.eq('㊶ 부산(원래): 상영(받은 주일) · 교역자 · 숙소(하루 일정은 안 물음) · 교통(빠진 쪽) · 예배 인도 · 일정 없는 주일 — 지난 것 · 두 달 밖은 없음',
    J(bz.map(x => [x.date, x.kind, x.main])),
    [['2026-11-22', 'show', '부산 상영 미정'], ['2026-11-29', 'who', '교역자 미정'], ['2026-11-29', 'stay', '숙소 미정'], ['2026-11-29', 'travel', '교통 미정'], ['2026-11-29', 'lead', '예배 인도 미정'],
     ['2026-12-06', 'novisit', '부산 일정이 아직 없습니다'], ['2026-12-13', 'novisit', '부산 일정이 아직 없습니다'], ['2026-12-20', 'novisit', '부산 일정이 아직 없습니다'],
     ['2026-12-24', 'travel', '교통 미정 · 올라옴'], ['2026-12-24', 'lead', '예배 인도 미정'],
     ['2026-12-27', 'novisit', '부산 일정이 아직 없습니다'], ['2027-01-03', 'novisit', '부산 일정이 아직 없습니다'], ['2027-01-10', 'novisit', '부산 일정이 아직 없습니다']]);
  sc.eq('㊶ 부산 줄의 갈 곳: 상영 = 광고 · 숙소 = 숙소 판 · 교통 = 교통 판 · 인도 = 예배 판 · 일정 없음 = 그 날짜로 더하기',
    J([bz[0].to, bz[2].to, bz[3].to, bz[4].to, bz[5].to, bz[1].to]),
    [{ ads: '2026-11-22', vid: 'v|2026-11-22' }, { visit: 'v|2026-11-29', col: 'stay', i: -1 }, { visit: 'v|2026-11-29', col: 'travel' }, { visit: 'v|2026-11-29', col: 'lead' }, { newvisit: '2026-12-06' }, { visit: 'v|2026-11-29', col: 'who' }]);
  sc.eq('㊶ 예배 인도 미정: 정해진 예배(주일 · LL — 금요예배가 없는 넷째 주) · 더한 예배 이름', [bz[4].sub, bz[9].sub], ['주일예배 · LL', '성탄 전야 예배 — 가가 · 성탄']);
  sc.eq('㊶ 금1~3 주(11/20 ENCOUNTER)의 금요 인도를 비우면 미정', A.alertsOf(A.normBook({ visits: [{ id: 'v|2026-11-22', who: [], days: '토일', lead: { sun: { m: 'staff' }, ll: { m: 'staff' } } }] }), TD).items.find(x => x.kind === 'lead' && (x.from || x.cat) === 'busan').sub, 'ENCOUNTER');
  sc.eq('㊶ 11/22 은 인도(ENCOUNTER · 주일 · LL) · 숙소 · 교통을 다 정함(교통 시각만 적어도 정함) — 상영만 남음', bz.filter(x => x.date === '2026-11-22').map(x => x.kind), ['show']);
  const bd = of('bd'), bd1 = bd.filter(x => x.date <= '2026-11-29');
  sc.eq('㊶ 분당: 오늘(수) 자리부터 · 주일 설교 · 헌금은 묶고 빈 예배만 · 2부 / LL 인도 · 마지막 금요일 WN 광고',
    J(bd1.map(x => [x.date, x.main, x.sub])),
    [['2026-11-18', '수요예배 설교', ''], ['2026-11-18', '수요예배 헌금인도', ''], ['2026-11-20', '금요예배 설교', ''], ['2026-11-20', '금요예배 헌금인도', ''],
     ['2026-11-22', '주일 헌금인도', '2부 · 3부 · LL'], ['2026-11-22', '2부 예배인도', ''], ['2026-11-22', 'LL 예배인도', ''],
     ['2026-11-25', '수요예배 헌금인도', ''], ['2026-11-27', '금요예배 설교', ''], ['2026-11-27', '금요예배 헌금인도', ''], ['2026-11-27', 'WN 광고', ''],
     ['2026-11-29', '주일 설교', '1~3부 · LL'], ['2026-11-29', '주일 헌금인도', '1~3부 · LL'], ['2026-11-29', '2부 예배인도', ''], ['2026-11-29', 'LL 예배인도', '']]);
  sc.eq('㊶ 분당 갈 곳: 고르기 판(빈 첫 예배 · 넷 다 비면 모두 같게)', J([bd1[4].to, bd1[11].to, bd1[0].to]), [{ pick: '2026-11-22|sun2|offer', all: false }, { pick: '2026-11-29|sun1|preach', all: true }, { pick: '2026-11-18|wed|preach' }]);
  sc.eq('㊶ 특별예배 자리도 · 그 날 쉬는 금요예배는 빼고', [bd.filter(x => x.date === '2026-12-25').map(x => [x.main, x.sub, x.to.pick])], [[['성탄 예배 설교', '오전', '2026-12-25|x1|preach']]]);
  sc.eq('㊶ 두 달 끝날(1/17 주일)까지 · 그 뒤는 없음', [R.items.some(x => x.date === '2027-01-17'), R.items.some(x => x.date > '2027-01-18')], [true, false]);
  sc.eq('㊶ 상영 미정은 받은 주일(bs)이 없으면 없다(짐작 안 함)', A.alertsOf(bk, TD, { ext }).items.some(x => x.kind === 'show'), false);
  sc.eq('㊶ 교역자 화면 책(hidePriv)에는 취소 기한 줄이 없다', A.alertsOf(A.hidePriv(bk), TD).items.some(x => x.kind === 'cancel'), false);
  sc.eq('㊶ colTarget: 알림의 취소 기한 줄은 그 숙소 · 교통 줄은 교통 판', J([A.colTarget(bk.visits.find(v => v.id === 'v|2026-11-22'), 'cancel', 4), A.colTarget(bk.visits[0], 'travel')]),
    [{ sec: 'stay', i: 4, focus: 'cancel' }, { sec: 'travel', i: -1, focus: '' }]);
  sc.eq('㊶ colTarget: 숫자 없는 취소 기한(부산 요약 표)은 예전처럼 가장 이른 기한', A.colTarget(bk.visits.find(v => v.id === 'v|2026-11-22'), 'cancel').i, 4);
  // 화면 코드 — 판은 HB 만 · 네 탭 같은 판 · 옛 알림 자리 걷음 · 접기는 이 기기에만 · 표 · 숙소 판 기한도 같은 기준
  sc.eq('㊶ (1117-Z 2c 에서 바뀜) 교역자 판은 따로 거른 판 — ㊷', /function alertData\(over\) \{[^\n]*\n\s*return alertsOf\(/.test(HTML), true);
  sc.eq('㊶ 네 탭이 같은 판(topBanner) — 탭마다 그리던 alertList · choreList · 취소 기한 줄 · 그다음 줄은 없다',
    [(HTML.match(/\$\{topBanner\((?:gsBandNextHtml\(\))?\)\}/g) || []).length, /function alertList\(|function choreList\(|class="wafter"|\$\{alertList\(/.test(HTML)], [4, false]);   // 부산 탭은 일정 · 자료가 위 영역 `bsTopHtml` 한 곳을 나눠 쓴다(1212-18 — 옛 다섯째 = viewMat)
  sc.eq('㊶ 접기는 이 기기(PREF — localStorage)에만, 책 · 계정에 넣지 않음', [/PREF\.afold = !PREF\.afold; savePref\(\);/.test(HTML), /afold/.test(HTML.slice(HTML.indexOf('function cloudSave('), HTML.indexOf('function cloudSave(') + 1500))], [true, false]);
  sc.eq('㊶ 알림 줄은 줄어들지 않는다(flex:none) — 폰에서 목록 높이를 막으면 줄이 눌려 글자가 겹쳤다(v. 26-1118-2)', /\.arow\{flex:none;/.test(HTML), true);
  sc.eq('㊶ 부산 요약 표 · 숙소 판의 취소 기한도 같은 기준(cancelSoon)', (HTML.match(/cancelSoon\(/g) || []).length >= 4, true);
}

// ㊷ 교역자 판 · 주보 담당 (1117-Z 2c, HB 11/18) — 지어낸 이름 · 이메일
{
  const TD = '2026-11-18';
  const P = [{ id: 'pa', name: '가가', roles: ['busan', 'preach'], bul: true, email: 'ga@example.com' }, { id: 'pb', name: '나나', roles: ['busan', 'preach'], bul: true, email: 'na@example.com' },
    { id: 'pc', name: '다다', roles: ['busan'], bul: true, email: 'da@example.com' }, { id: 'pd', name: '라라', roles: ['busan'] }];
  const bk = A.normBook({ people: P, buls: [{ id: 'u|2026-11', p: 'pb' }, { id: 'u|bad', p: 'pa' }, { id: 'u|2026-13', p: 'pa' }, { id: 'u|2026-10' }] });
  sc.eq('㊷ 주보 담당 줄: 달(YYYY-MM)만 · 사람이 없으면 버림', bk.buls.map(x => [x.id, x.p]), [['u|2026-11', 'pb']]);
  sc.eq('㊷ 순번 = 주보 담당 표시한 분만, ㄱㄴㄷ 순', A.bulOrder(bk).map(p => p.name), ['가가', '나나', '다다']);
  sc.eq('㊷ 정한 달부터 한 달씩 ㄱㄴㄷ 으로 돈다 · 정한 달 앞은 아무도 아님', ['2026-10', '2026-11', '2026-12', '2027-01', '2027-02'].map(ym => A.bulOf(bk, ym)), ['', 'pb', 'pc', 'pa', 'pb']);
  const bk2 = A.normBook(Object.assign(J(bk), { buls: J(bk.buls).concat({ id: 'u|2027-01', p: 'pd' }) }));
  sc.eq('㊷ 그 달만 직접(순번 밖 분도) — 그 뒤는 그 분 이름 다음부터 ㄱㄴㄷ', ['2026-12', '2027-01', '2027-02', '2027-03'].map(ym => A.bulOf(bk2, ym)), ['pc', 'pd', 'pa', 'pb']);
  sc.eq('㊷ 지우기 표지는 달을 남긴다', (b => { A.drop(b, 'buls', 'u|2026-11', 'hb', 9); return [b.buls[0].ym, b.buls[0].del, A.bulOf(b, '2026-12')]; })(J(bk)), ['2026-11', true, '']);
  sc.eq('㊷ 사람의 주보 담당 표시는 true 만', A.normBook({ people: [{ id: 'x', name: '가', bul: 'yes' }, { id: 'y', name: '나', bul: true }] }).people.map(p => !!p.bul), [false, true]);
  // 상영 고르기 — 그 달 주보 담당은 남의 부산 일정이라도 상영만 받는다
  const V = 'v|2026-12-06';
  const vb = A.normBook(Object.assign(J(bk), { visits: [{ id: V, who: ['pa'], days: '토일', at: 1 }] }));
  const r1 = A.absorb(vb, [{ email: 'da@example.com', visits: { [V]: { bs: 'same', bsAt: 50, stay: [{ kind: 'hotel', name: '몰래 호텔' }], stayAt: 50 } } }]).book;
  sc.eq('㊷ 12월 주보 담당(다다)의 상영은 받고, 숙소는 안 받는다(자기가 든 일정이 아님)', [A.showOf(r1, '2026-12-06'), r1.visits[0].stay.length], ['same', 0]);
  const r2 = A.absorb(vb, [{ email: 'na@example.com', visits: { [V]: { bs: 'diff', bsAt: 50 } } }]).book;
  sc.eq('㊷ 그 달 담당이 아닌 교역자(나나 — 11월 담당)의 상영은 안 받는다', A.showOf(r2, '2026-12-06'), '');
  sc.eq('㊷ 그 일정에 든 교역자(가가)는 예전처럼 받는다', A.showOf(A.absorb(vb, [{ email: 'ga@example.com', visits: { [V]: { bs: 'none', bsAt: 50 } } }]).book, '2026-12-06'), 'none');
  // 교역자 판 — 겹침 · 확인은 모두, 부산은 자기 일정의 교통편 · 상영만, 나머지는 HB 만
  const sb = A.normBook({ people: P.concat({ id: 'pe', name: '마마', roles: ['offer'] }),
    slots: [{ id: '2026-11-22|sun1|preach', who: ['pb'] }, { id: '2026-11-25|wed|preach', who: ['pe'] }],
    visits: [{ id: 'v|2026-11-22', who: ['pb'], days: '토일', stay: [{ kind: 'hotel', name: '바다', status: 'done', cancelBy: '2026-11-19' }] },
      { id: 'v|2026-11-29', who: ['pa'], days: '토일', travel: [{ dir: 'down', mode: 'KTX' }] }, { id: 'v|2026-12-06', who: [], days: '토일' }] });
  const H = A.alertsOf(sb, TD), G = A.alertsOf(sb, TD, { staff: 'pa', bs: '2026-11-22' });
  sc.eq('㊷ HB 판에는 취소 기한 · 숙소 · 분당 · 일정 없는 주일이 있다', [H.items.some(x => x.kind === 'cancel'), H.items.some(x => x.kind === 'stay'), H.n.bd > 0, H.items.some(x => x.kind === 'novisit')], [true, true, true, true]);
  sc.eq('㊷ 교역자 판: 내 일정 교통편 · 상영 + 내 부산 주(11/23 ~ 29)의 HB 급함 모두(1207-R R4b) — 남의 겹침(나나 11/22, 다른 주)은 없다', J(G.items.map(x => [x.cat, x.kind, x.date, !!x.hb])),
    [['urgent', 'show', '2026-11-22', false], ['urgent', 'role', '2026-11-25', true], ['urgent', 'offer', '2026-11-25', true], ['urgent', 'travel', '2026-11-29', false], ['urgent', 'stay', '2026-11-29', true], ['urgent', 'lead', '2026-11-29', true]]);
  sc.eq('㊷ 교역자 판 개수: 분당 0', [G.n.urgent, G.n.busan, G.n.bd, G.n.chk], [6, 0, 0, 0]);
  sc.eq('㊷ 부산 일정이 없는 교역자(마마)에게는 HB 급함을 나누지 않는다 · 2주 밖 내 주는 나눌 급함이 없다', [A.alertsOf(sb, TD, { staff: 'pe' }).items.some(x => x.hb), A.alertsOf(sb, '2026-11-01', { staff: 'pa' }).items.some(x => x.hb)], [false, false]);
  const Gb = A.alertsOf(sb, TD, { staff: 'pb' });
  sc.eq('㊷ 그 겹침의 본인(나나) 판에는 있다', Gb.items.filter(x => x.kind === 'overlap').map(x => x.date), ['2026-11-22']);
  sc.eq('㊷ 사람 탭에 이름이 없는 교역자(빈 id)는 판이 HB 처럼 되지 않는다', A.alertsOf(sb, TD, { staff: '?' }).items.some(x => x.kind === 'cancel' || x.cat === 'bd'), false);
  // 화면 코드
  sc.eq('㊷ 교역자 판은 alertData 한 곳에서 staff 를 넘긴다 · 분당 알약은 HB 만', [/staff: isStaff\(\) \? \(myPid\(\) \|\| '\?'\) : ''/.test(HTML), /ALERT_CATS\.filter\(c => !isStaff\(\) \|\| c\[0\] !== 'bd'\)/.test(HTML)], [true, true]);
  sc.eq('㊷ 상영 경고 글 · 주보 담당도 고름', [/부산 상영 여부를 아직 고르지 않았습니다/.test(HTML), /bulOf\(S\.book, sun\.slice\(0, 7\)\) === pid/.test(HTML)], [true, true]);
}

// ㊸ 알림 판 기간 (1117-Z 2b, HB 11/18) — 계정마다(ui.al)
{
  const TD = '2026-11-18';
  sc.eq('㊸ 처음 값: 부산 8주(이번 주 포함, 토요일까지) · 분당 달 규칙 21일', [A.alEnd(A.alCfg(null, 'busan', TD), TD), A.alEnd(A.alCfg(null, 'bd', TD), TD)], ['2027-01-09', '2026-11-30']);
  sc.eq('㊸ 달 규칙: 20일까지는 이번 달 말일 · 21일부터 다음 달 말일 · 해 넘김 · 2월', ['2026-11-20', '2026-11-21', '2026-11-30', '2026-12-25', '2027-01-21'].map(d => A.monthEndOf(d, 21)), ['2026-11-30', '2026-12-31', '2026-12-31', '2027-01-31', '2027-02-28']);
  sc.eq('㊸ 고른 날짜: 오늘 · 앞날은 그대로, 지난 날이면 처음 값', [A.alCfg({ busan: { m: 'date', d: TD } }, 'busan', TD), A.alCfg({ busan: { m: 'date', d: '2026-11-17' } }, 'busan', TD)], [{ m: 'date', d: TD }, { m: 'weeks', w: 8 }]);
  sc.eq('㊸ 다듬기: 주 1~26 · 넘어가는 날 2~28 · 모르는 값은 버림 · 프리셋은 날짜 · 기본 셋 · 같은 것 빼고 6개까지',
    J(A.normAl({ busan: { m: 'weeks', w: 30 }, bd: { m: 'month', cut: 15 }, pre: [{ m: 'weeks', w: 8 }, { m: 'weeks', w: 4 }, { m: 'weeks', w: 4 }, { m: 'date', d: TD }, { m: 'month', cut: 25 }, { m: 'x' }] })),
    { bd: { m: 'month', cut: 15 }, pre: [{ m: 'weeks', w: 4 }, { m: 'month', cut: 25 }] });
  sc.eq('㊸ 아무것도 없으면 null(ui 에 al 칸을 만들지 않음)', [A.normAl({}), A.normAl({ busan: { m: 'weeks', w: 0 } })], [null, null]);
  sc.eq('㊸ 이름: 8주 · 달 규칙 · 날짜', [A.alLabel({ m: 'weeks', w: 8 }), A.alLabel({ m: 'month', cut: 21 }), A.alLabel({ m: 'date', d: '2026-12-20' })], ['8주', '이번 달까지 · 21일부터 다음 달', '12/20까지']);
  sc.eq('㊸ 내 화면 취향(ui)에 al 이 들고 · 없으면 칸도 없다(예전 모양 그대로)', [J(A.normUi({ al: { bd: { m: 'weeks', w: 3 } } }, false).al), 'al' in A.normUi({}, false)], [{ bd: { m: 'weeks', w: 3 } }, false]);
  // 갈래마다 끝날
  const bk = A.normBook({ people: [{ id: 'pa', name: '가가', roles: ['busan', 'preach'] }],
    slots: [{ id: '2026-12-13|sun1|preach', who: ['pa'] }],
    visits: [{ id: 'v|2026-11-22', who: ['pa'], days: '토일' }, { id: 'v|2026-12-13', who: ['pa'], days: '토일' }, { id: 'v|2027-01-03', who: [], days: '토일' }] });
  const R = A.alertsOf(bk, TD, { endB: '2026-11-30', endD: '2026-12-20' });
  sc.eq('㊸ 부산 갈래는 부산 끝날까지 · 분당은 분당 끝날까지 · 겹침은 긴 쪽(12/13 겹침은 부산 끝 뒤라도 나옴)',
    [R.toB, R.toD, R.to, R.items.filter(x => x.cat === 'busan').every(x => x.date <= '2026-11-30'), R.items.filter(x => x.cat === 'bd').some(x => x.date > '2026-11-30' && x.date <= '2026-12-20'), R.items.some(x => x.cat === 'bd' && x.date > '2026-12-20'), R.items.some(x => x.kind === 'overlap' && x.date === '2026-12-13')],
    ['2026-11-30', '2026-12-20', '2026-12-20', true, true, false, true]);
  sc.eq('㊸ 끝날을 안 주면 예전처럼 두 달', A.alertsOf(bk, TD).to, '2027-01-18');
  // 화면 코드
  const HTMLx = HTML;
  sc.eq('㊸ 기간은 계정의 ui 에(saveUi) — 책 · 이 기기 PREF 에 넣지 않는다', [/saveUi\(\{ al: /.test(HTMLx), /PREF\.al\b/.test(HTMLx), /book\.al\b|S\.book\.al\b/.test(HTMLx)], [true, false, false]);
  sc.eq('㊸ ui 칸은 통째로 바꿔 쓴다(mergeFields) — merge 면 지운 기간 · 프리셋이 계정에 남는다(실제 화면 ⑱ 에서 잡힘)', [/\.set\(\{ ui: UI_OF\(\) \}, \{ mergeFields: \['ui'\] \}\)/.test(HTMLx), /mergeFields: \['v', 'email', 'at', 'ui'\]/.test(HTMLx)], [true, true]);
  sc.eq('㊸ 판 머리의 필터 아이콘 · 설정 판', [/data-act="alset"/.test(HTMLx), /function alSetHtml\(/.test(HTMLx)], [true, true]);
}

// ㊹ 낡은 앱과 핑퐁 없음 · 판 스크롤 지킴 · 넓은 화면 기둥 자리 (1117-Z 2 고침, HB 11/18)
{
  const T = 5, bk = A.normBook({ people: [{ id: 'pa', name: '가가', roles: ['busan'], at: T }], visits: [{ id: 'v|2026-11-29', who: ['pa'], days: '토일', at: T }] });
  sc.eq('㊹ 지금 칸(b16)과 같은 옛 칸(b15 — 낡은 앱이 씀)만 있으면 다시 쓰지 않는다(옛 칸을 지우려 쓰면 낡은 앱이 또 써서 끝없이 돈다)', A.pickDoc(bk, { b18: J(bk), b17: J(bk) }).push, false);
  const ch = J(bk); ch.visits[0].note = '낡은 앱 메모'; ch.visits[0].at = 9;
  sc.eq('㊹ 낡은 앱이 실제로 고친 것이 있으면 합쳐서 쓴다', (r => [r.push, r.book.visits[0].note])(A.pickDoc(bk, { b18: J(bk), b15: ch })), [true, '낡은 앱 메모']);
  sc.eq('㊹ 지금 칸이 없으면(옛 칸만) 옮겨 쓴다', A.pickDoc(null, { b14: J(bk) }).push, true);
  sc.eq('㊹ 다시 그려도 챙길 것 목록 스크롤 자리를 지킨다(같은 갈래일 때)', [/function keepScroll\(\)/.test(HTML), /const ks = keepScroll\(\);/.test(HTML)], [true, true]);
  sc.eq('㊹ 포커스가 빠질 때 다시 그리기는 글자 칸에서만(누른 단추가 다시 그려져 사라질 때마다 또 그리지 않게)', /document\.addEventListener\('focusout', \(e\) => \{ if \(!e\.target \|\| !\/INPUT\|TEXTAREA\|SELECT\/\.test\(e\.target\.tagName\)\) return;/.test(HTML), true);
  sc.eq('㊹ 넓은 화면 기둥: 붙는 높이 = 원래 자리(머리줄 바로 아래) — 짧은 목록 · 긴 목록에서 같은 자리', [/\.wrap\.sided #side\{[^}]*top:var\(--hdr,100px\);/.test(HTML), /top:calc\(var\(--hdr,100px\) \+ 10px\)/.test(HTML)], [true, false]);
}

// ㊺ 메뉴 세 탭 · 부산 탭 지난 일정 단추 (1117-Z 3, HB 11/18)
{
  const mp = HTML.slice(HTML.indexOf('function menuPage('), HTML.indexOf('function menuHead('));
  const part = (k) => { const a = mp.indexOf(`if (tab === '${k}')`); return a < 0 ? '' : mp.slice(a, mp.indexOf('\n  if (tab', a + 5) > 0 ? mp.indexOf('\n  if (tab', a + 5) : mp.indexOf('const acct', a)); };
  const view = part('view'), dev = part('dev'), acct = mp.slice(mp.indexOf('const acct'));
  sc.eq('㊺ 세 탭 이름 · 교역자 · 성도는 보기 · 계정만', [/const MTAB_NAME = \{ view: '보기', acct: '계정', dev: '개발' \}/.test(HTML), /function menuTabs\(\) \{ return isStaff\(\) \|\| isServe\(\) \? \['view', 'acct'\] : \['view', 'acct', 'dev'\]; \}/.test(HTML)], [true, true]);   // S3: 성도도 보기 · 계정
  sc.eq('㊺ 보기 = 밝기 테마 · 첫 화면 정하기', [/data-theme=/.test(view), /data-act="home"/.test(view), /data-act="wpull"|data-act="login"/.test(view)], [true, true, false]);
  sc.eq('㊺ 계정 = 로그인 · 로그아웃 · 내 부재', [/data-act="glogin"/.test(acct), /data-act="login"/.test(acct), /data-act="logout"/.test(acct), /data-act="myavail"/.test(acct), /data-act="wpull"|data-theme/.test(acct)], [true, true, true, true, false]);
  sc.eq('㊺ 개발 = 예배팀 받기 · 시트 가져오기 · 버전', [/dv\('wpull'/.test(dev), /dv\('importpick'/.test(dev), /data-act="upd"/.test(dev), /data-theme|data-act="login"/.test(dev)], [true, true, true, false]);
  sc.eq('㊺ 로그인 전엔 계정 탭부터 · 고른 탭은 이 기기(PREF) — 계정 ui 에 넣지 않음', [/S\.mtab = !DEMO && !FB\.user \? 'acct'/.test(HTML), /PREF\.mtab = id; savePref\(\)/.test(HTML), /saveUi\(\{ mtab/.test(HTML)], [true, true, false]);
  sc.eq('㊺ 탭 넘김: 손가락을 따라가고 quiet() 이면 끔 · 닫기는 × 하나', [/function menuSwipe\(sh\)/.test(HTML), /if \(quiet\(\) \|\| !pg \|\| !pg\.animate\)/.test(HTML), /data-act="close" aria-label="닫기"/.test(HTML.slice(HTML.indexOf('function menuHead('), HTML.indexOf('function renderMenu(')))], [true, true, true]);
  sc.eq('㊺ 교역자도 탭은 넘긴다(staffOk) · 지난 일정 단추도', [/if \(d\.tdgo \|\| d\.tab \|\| d\.mtab \|\|/.test(HTML), /STAFF_ACTS = new Set\(\[[^\]]*'menu', 'pastmore', 'pastless',/.test(HTML)], [true, true]);
  const vb = HTML.slice(HTML.indexOf('function viewBusan('), HTML.indexOf('function pastMonths('));
  sc.eq('㊺ 부산 탭: \'다가오는 … n번\' 글 없음 · 맨 위에 \'지난 부산 일정 보기\'(숫자 없음) · 맨 아래 펼침 없음', [/다가오는 부산 일정/.test(vb), />지난 부산 일정 보기</.test(vb), /past\.length\}번/.test(vb), /details class="more"/.test(vb)], [false, true, false, false]);
}

// ㊻ 지난 부산 일정은 한 달씩 · 해가 바뀌면 가로띠 (1117-Z 3b, HB 11/18)
{
  const src = HTML.slice(HTML.indexOf('function pastMonths('), HTML.indexOf('\n', HTML.indexOf('function pastMonths(')));
  const pastMonths = new Function(src + '; return pastMonths;')();
  const P = ['2026-11-08', '2026-10-25', '2026-10-04', '2026-08-30', '2025-12-28'].map(date => ({ date }));
  sc.eq('㊻ 달마다 묶음 · 지난 일정이 있는 달만 · 오래된 달이 앞(위로 더해짐)', pastMonths(P).map(([k, l]) => k + ':' + l.map(v => v.date.slice(8)).join(',')), ['2025-12:28', '2026-08:30', '2026-10:04,25', '2026-11:08']);
  const vb = HTML.slice(HTML.indexOf('function viewBusan('), HTML.indexOf('function pastMonths('));
  sc.eq('㊻ 단추: 처음엔 글자 · 펴면 세 칸(+ 한 달 더 · − 한 달 접기 · ↺ 모두 접기) · 해가 바뀌면 가로띠', [/data-act="pastmore">지난 부산 일정 보기/.test(vb), /class="pseg"[^`]*data-act="pastmore"[^`]*data-act="pastless"[^`]*data-act="pastreset"/.test(vb), /aria-label="모두 접기"/.test(vb), /class="yband">\$\{y\}년/.test(vb), /pm2\.slice\(pm2\.length - n\)/.test(vb)], [true, true, true, true, true]);
}

// ㊿ 1118 — 모두 접기 · 달력표 한 칸에 여러 분 · 새 아이콘
{
  sc.eq('㊿ 모두 접기는 S.pastN = 0 으로(처음 화면) · 교역자도 누를 수 있음', [/function pastReset\(\)[^\n]*S\.pastN = 0; render\(\)/.test(HTML), /if \(d\.act === 'pastreset'\) return pastReset\(\)/.test(HTML), /STAFF_ACTS = new Set\(\[[^\]]*'pastreset'/.test(HTML)], [true, true, true]);
  const ca = HTML.slice(HTML.indexOf('const cellAt = '), HTML.indexOf('const cell = (p, svc'));
  sc.eq('㊿ 칸에 여러 분이면 자르지 않고 줄마다 한 분(nstack) · 한 분이면 예전처럼', [/ns\.length > 1 \? `<span class="nstack">/.test(ca), /esc\(short\(t\)\)/.test(ca), /\.nstack>span\+span\{border-top/.test(HTML)], [true, true, true]);
  sc.eq('㊿ 아이콘 새로 받기(?v=2)', [/href="favicon\.png\?v=2"/.test(HTML), /href="apple-touch-icon\.png\?v=2"/.test(HTML)], [true, true]);
}

// ㊼ 부산 광고 판 다듬기 (1117-Z 4, HB 사진 11/18 E ~ K) — 지어낸 이름 · 이메일
{
  const SUN = '2026-11-22', V = 'v|2026-11-22';
  const P = [{ id: 'pa', name: '가가', roles: ['busan'], bul: true, email: 'ga@example.com' }, { id: 'pb', name: '나나', roles: ['busan'], bul: true, email: 'na@example.com' }, { id: 'pc', name: '다다', roles: ['busan'], email: 'da@example.com' }];
  const bk = A.normBook({ people: P, visits: [{ id: V, who: ['pa'], days: '토일', at: 1 }], buls: [{ id: 'u|2026-11', p: 'pb' }],
    adtx: [{ id: 't|' + SUN, tx: '고친 글\r\n둘째 줄', at: 5 }, { id: 't|2026-11-21', tx: '토요일', at: 5 }, { id: 't|2026-11-29', tx: '   ', at: 5 }, { id: 'x|2026-11-29', tx: 'a' }] });
  sc.eq('㊼ 줄 = 주일만 · 빈 글은 버림 · 줄바꿈은 \\n 하나로', bk.adtx.map(x => [x.id, x.tx]), [['t|' + SUN, '고친 글\n둘째 줄']]);
  sc.eq('㊼ 너무 긴 글은 잘라 둔다', A.normAdtx({ id: 't|' + SUN, tx: 'ㄱ'.repeat(A.ADTX_MAX + 50) }).tx.length, A.ADTX_MAX);
  sc.eq('㊼ 고친 글이 있으면 그것 · 없거나 만든 글과 같으면 만든 글', [A.adtxPick(bk, SUN, '만든 글'), A.adtxPick(bk, '2026-11-29', '만든 글'), A.adtxPick(bk, SUN, '고친 글\n둘째 줄')],
    [{ text: '고친 글\n둘째 줄', edited: true }, { text: '만든 글', edited: false }, { text: '고친 글\n둘째 줄', edited: false }]);
  const b2 = J(bk); A.drop(b2, 'adtx', 't|' + SUN, 'hb', 9);
  sc.eq('㊼ ↻ = 지우기 표지(주일을 남김) → 만든 글로 · 맞추기에서 되살아나지 않음', [b2.adtx[0].del, b2.adtx[0].sun, A.adtxOf(b2, SUN), A.adtxOf(A.mergeBook(bk, b2), SUN)], [true, SUN, '', '']);
  sc.eq('㊼ 두 기기가 고치면 나중 것', A.adtxOf(A.mergeBook(bk, A.normBook({ adtx: [{ id: 't|' + SUN, tx: '나중 글', at: 7 }] })), SUN), '나중 글');
  sc.eq('㊼ 상영 줄과 따로 — 상영을 바꿔도 고친 글은 그대로', (b => { A.put(b, 'shows', { id: 's|' + SUN, sun: SUN, bs: 'same' }, 'hb', 20); return [A.showOf(b, SUN), A.adtxOf(b, SUN)]; })(J(bk)), ['same', '고친 글\n둘째 줄']);
  // 교역자 — 자기 칸 그 방문 줄 tx · txAt → absorb
  const pt = A.staffPatch('ga@example.com', 'tx', V, '교역자 글', 50);
  sc.eq('㊼ 교역자 조각 = 그 방문 줄 안 tx · txAt (보안 규칙이 이미 허락하는 visits 칸)', pt, { email: 'ga@example.com', at: 50, visits: { [V]: { tx: '교역자 글', txAt: 50 } } });
  sc.eq('㊼ 빈 글 조각 = 원래 글로(\'\')', A.staffPatch('ga@example.com', 'tx', V, '  ', 51).visits[V], { tx: '', txAt: 51 });
  sc.eq('㊼ normStaff 는 tx 를 읽는다(글이 아니면 버림)', [A.normStaff(pt).visits[V], A.normStaff({ email: 'ga@example.com', visits: { [V]: { tx: 3, txAt: 9 } } }).visits], [{ tx: '교역자 글', txAt: 50 }, {}]);
  sc.eq('㊼ 그 일정 교역자(가가)의 글을 받는다', A.adtxOf(A.absorb(bk, [pt]).book, SUN), '교역자 글');
  sc.eq('㊼ 그 달 주보 담당(나나)의 글도 받는다', A.adtxOf(A.absorb(bk, [A.staffPatch('na@example.com', 'tx', V, '주보 담당 글', 50)]).book, SUN), '주보 담당 글');
  sc.eq('㊼ 상영을 못 고르는 교역자(다다)의 글은 안 받는다', A.adtxOf(A.absorb(bk, [A.staffPatch('da@example.com', 'tx', V, '몰래', 50)]).book, SUN), '고친 글\n둘째 줄');
  sc.eq('㊼ HB 가 그 뒤에 고쳤으면 HB 것(나중 것)', A.adtxOf(A.absorb(bk, [A.staffPatch('ga@example.com', 'tx', V, '옛 글', 3)]).book, SUN), '고친 글\n둘째 줄');
  const rr = A.absorb(bk, [A.staffPatch('ga@example.com', 'tx', V, '', 60)]);
  sc.eq('㊼ 교역자의 ↻ = 지우기 표지로 → 만든 글', [A.adtxOf(rr.book, SUN), rr.book.adtx[0].del, rr.changed], ['', true, ['t|' + SUN]]);
  sc.eq('㊼ 없는 글을 되돌리면 할 일 없음(바뀐 것 없음)', A.absorb(A.normBook({ people: P, visits: [{ id: V, who: ['pa'], at: 1 }] }), [A.staffPatch('ga@example.com', 'tx', V, '', 60)]).changed, []);
  sc.eq('㊼ 한 번 받은 뒤 다시 맞춰도 바뀐 것 없음(핑퐁 없음)', A.absorb(A.absorb(bk, [pt]).book, [pt]).changed, []);
  sc.eq('㊼ adtx 는 b16 부터(1117-Z 5 에서 b17) · b15 는 옛 칸(낡은 앱은 adtx 를 떨군다)', [A.WRITE_FIELD, A.OLD_FIELDS.slice(-3)[0], A.pickDoc(null, { b18: J(bk) }).push, A.adtxOf(A.pickDoc(null, { b18: J(bk), b15: Object.assign(J(bk), { adtx: [] }) }).book, SUN)], ['b18', 'b15', false, '고친 글\n둘째 줄']);
  // 화면
  const pa = HTML.slice(HTML.indexOf('function paneAds('), HTML.indexOf('function adsFit('));
  sc.eq('㊼ 제목 밑 \'Monday 에서 읽기만 합니다\' 없음 → 맨 아래 오른쪽 줄(읽기만 · 읽은 때 · 다시 읽기 · 연결 끊기 HB 만)', [/<span class="sub">Monday 에서 읽기만/.test(pa), /class="adfoot"><span>Monday 에서 읽기만 합니다<\/span><span id="ads-when">[^\n]*data-act="adsload">다시 읽기<\/button>\$\{isStaff\(\) \? '' : '<button class="txtbtn" data-act="adsoff">Monday 연결 끊기/.test(pa), /\.adfoot\{display:grid;justify-items:end/.test(HTML)], [false, true, true]);
  sc.eq('㊼ \'카톡용 복사\' 단추 없음 → 전달용 텍스트 카드(말풍선 · 아이콘 셋 ↻ ✎ 복사 · 머리줄 복사 없음)', [/>카톡용 복사</.test(pa), /<h4>전달용 텍스트<\/h4>/.test(pa), /ib\('adtxreset'[^\n]*ib\('adtxedit'[^\n]*ib\('adscopy'/.test(pa)], [false, true, true]);
  sc.eq('㊼ 고치기 · 되돌리기는 상영을 고르는 사람만(bsCan) · 복사는 모두 · ↻ 는 고친 글일 때만', [/icons = \(can \? ib\('adtxreset', 'reset', '원래 글로 되돌리기', !cur\.edited \|\| ed\)/.test(pa), /if \(!bsCan\(sun\)\) return false;/.test(HTML)], [true, true]);
  sc.eq('㊼ 복사는 지금 보이는 글(고친 글 · 고치는 중이면 그 글) · 누른 자리에서 바로', /tx = ta \? ta\.value : adsTxNow\(P\)\.text/.test(HTML), true);
  sc.eq('㊼ 고치는 중 다시 그려도 글 그대로(txDraft) · 칸을 벗어나면 조용히 저장 · 뒤로 가기 전에 칸을 벗어남', [/P\.txDraft != null \? P\.txDraft : cur\.text/.test(pa), /t\.id !== 'ads-tx'[^\n]*adtxSave\(S\.pane\.sun, t\.value\)/.test(HTML), /d\.act === 'adsback'\) \{ if \(document\.activeElement && document\.activeElement\.blur\) document\.activeElement\.blur\(\);/.test(HTML)], [true, true, true]);
  sc.eq('㊼ 교역자는 자기 칸으로(staffWrite tx) · HB 는 책에(put / drop adtx)', /staffWrite\('tx', v\.id, t\)[\s\S]{0,200}put\(S\.book, 'adtx'[\s\S]{0,120}drop\(S\.book, 'adtx'/.test(HTML), true);
  sc.eq('㊼ (E) 날짜 칸 빈 글자는 한 줄 · 줄지 않음(아이패드에서 세로로 쪼개짐)', /\.inp\[type=date\]:invalid::before,\.inp\[type=time\]:invalid::before\{content:attr\(placeholder\);color:var\(--tx3\);white-space:nowrap;flex:none\}/.test(HTML), true);
}

// ㊽ 숙소 목록 손잡이 · '더 보기' 줄 · 달력표 꺾쇠 · 부산 목록 줄 (1117-Z 5, HB 11/18 L ~ W) — 지어낸 이름
{
  const hid = (n, k) => A.optId('stay', n, k || 'hotel');
  const names = ['호텔 가', '호텔 나', '호텔 다', '호텔 라'];
  const bk = A.normBook({ opts: names.map((n, i) => ({ id: hid(n), name: n, kind: 'hotel', ord: i, at: 1 })).concat([{ id: hid('댁 가', 'home'), name: '댁 가', kind: 'home', ord: 4, at: 1 }]) });
  const order = (b) => A.optList(b, 'stay').filter(o => o.kind === 'hotel').map(o => o.name + (o.more ? '*' : ''));
  sc.eq('㊽ normOpt 는 숙소 줄의 more 를 지킨다(1 로) · 다른 종류 · 없으면 칸 없음', [A.normOpt({ id: hid('x'), name: 'x', more: true }).more, 'more' in A.normOpt({ id: hid('y'), name: 'y' }), 'more' in A.normOpt({ id: A.optId('mode', 'KTX'), name: 'KTX', more: 1 })], [1, false, false]);
  const b1 = J(bk), c1 = A.optReorder(b1, 'stay', [hid('호텔 가'), hid('호텔 나'), A.OPT_MORE, hid('호텔 다'), hid('호텔 라')], 'hb', 10);
  sc.eq('㊽ \'더 보기\' 줄을 둘째 뒤로 = 아래 둘에 more · 차례 그대로', [c1, order(b1)], [true, ['호텔 가', '호텔 나', '호텔 다*', '호텔 라*']]);
  const b2 = J(b1), c2 = A.optReorder(b2, 'stay', [hid('호텔 가'), hid('호텔 다'), hid('호텔 나'), A.OPT_MORE, hid('호텔 라')], 'hb', 20);
  sc.eq('㊽ 아래 줄을 \'더 보기\' 위로 끌면 more 가 풀리고 위 줄은 아래로', [c2, order(b2)], [true, ['호텔 가', '호텔 다', '호텔 나', '호텔 라*']]);
  sc.eq('㊽ 같은 차례 · 같은 더 보기면 아무것도 안 씀', A.optReorder(J(b2), 'stay', [hid('호텔 가'), hid('호텔 다'), hid('호텔 나'), A.OPT_MORE, hid('호텔 라')], 'hb', 30), false);
  const b3 = J(b2); A.optReorder(b3, 'stay', [hid('호텔 가'), hid('호텔 다'), hid('호텔 나'), hid('호텔 라'), A.OPT_MORE], 'hb', 30);
  sc.eq('㊽ \'더 보기\' 를 맨 아래로 = 모두 보임', order(b3), ['호텔 가', '호텔 다', '호텔 나', '호텔 라']);
  const b4 = J(b2); A.optReorder(b4, 'stay', [hid('호텔 라'), hid('호텔 가')], 'hb', 40);
  sc.eq('㊽ 숙소 판 알약 끌기(더 보기 표 없음)는 more 를 건드리지 않는다', order(b4), ['호텔 라*', '호텔 다', '호텔 나', '호텔 가']);
  sc.eq('㊽ 성도님 댁 줄은 그대로(한쪽만 넘김)', A.optList(b2, 'stay').find(o => o.kind === 'home').more, undefined);
  sc.eq('㊽ 두 기기: 나중에 고친 줄이 이김(more 도 함께)', order(A.mergeBook(b1, b2)), order(b2));
  sc.eq('㊽ 교통편 목록은 OPT_MORE 를 무시', (b => { A.optReorder(b, 'mode', ['-more-', A.optId('mode', '자차'), A.optId('mode', 'KTX')], 'hb', 5); return A.optList(b, 'mode').map(o => o.name + (o.more ? '*' : '')); })(A.normBook({})), ['자차', 'KTX', '버스']);
  sc.eq('㊽ 쓰는 칸 b17 · b16 은 옛 칸(낡은 앱은 more 를 떨군다) · 옛 칸 사본과 합쳐도 more 그대로', [A.WRITE_FIELD, A.OLD_FIELDS.slice(-2)[0], A.optList(A.pickDoc(null, { b18: J(b2), b16: (o => { o.opts.forEach(x => delete x.more); return o; })(J(b2)) }).book, 'stay').filter(o => o.more).length], ['b18', 'b16', 1]);
  // 화면
  const pm = HTML.slice(HTML.indexOf('function paneManage('), HTML.indexOf('/* ---- 숙소 알약'));
  sc.eq('㊽ (L) 목록 관리: 꺾쇠(data-mmove) 없음 → 손잡이(mghd) · (M) 숙소에만 \'더 보기\' 줄', [/data-mmove/.test(pm), /class="mghd"/.test(pm), /data-mid="\$\{OPT_MORE\}"/.test(pm), /type === 'stay' \?/.test(pm)], [false, true, true, true]);
  const ps = HTML.slice(HTML.indexOf("} else if (ed.sec === 'stay') {"), HTML.indexOf("} else if (ed.sec === 'travel') {"));
  sc.eq('㊽ (M) 숙소 판: more 줄은 \'더 보기\' 를 눌러야(고른 숙소가 그 안이면 펴 둠)', [/o\.more/.test(ps), /data-act="spmore"/.test(ps)], [true, true]);
  sc.eq('㊽ (N) 꺾쇠 둘레 알약 바탕 없음 · 선만 끊김 · (P) 표 아래 여백 줄 없음', [/\.edge\{[^}]*border-radius:9px/.test(HTML), /\.edge button::before\{/.test(HTML), /\.tblwrap\.ext\{padding-bottom:9px\}/.test(HTML)], [false, true, false]);
  const bb = HTML.slice(HTML.indexOf('function bodyBusan('), HTML.indexOf('function viewMonth('));
  sc.eq('㊽ 끄는 중엔 판을 다시 그리지 않음(계정 맞추기가 들린 줄을 지우지 않게) · 토스트는 누름을 아래로 보냄(바로 다시 끌게) · 달력표 단추 줄 .mbar 와 메뉴 밑줄 이름 안 겹침', [/if \(MG\.el\) \{ MG\.again = true; return; \}/.test(HTML), /#toast\{[^}]*pointer-events:none/.test(HTML), /\n\.mbar\{position:absolute/.test(HTML), /\.mtabs \.mbar\{position:absolute/.test(HTML)], [true, true, false, true]);
  sc.eq('㊽ (Q) 부산 요약 표에도 위 · 아래 꺾쇠(앞 · 뒤 주)', [/edgeHtml\('busan', 'top'/.test(bb), /edgeHtml\('busan', 'bot'/.test(bb)], [true, true]);
  const vb = HTML.slice(HTML.indexOf('function viewBusan('), HTML.indexOf('function pastMonths('));
  sc.eq('㊽ 부산 목록 줄(1117-Z 7 에서 시안 B 로 바뀜): 이름 = 초록 글씨(vttl) · 인도 안 하는 금요 회색 · 챙길 것 두 칸 표(vaux) · 숙소는 오른쪽 · 다른 화면의 인도 알약(leadChips)은 안 씀', [/class="vttl"/.test(vb), /friGray/.test(vb), /class="vaux"/.test(vb), /class="vst"/.test(vb), /leadChips\(v\)/.test(vb)], [true, true, true, true, false]);
}

// ㊾ 메모 중요 · 일반 · 부산 요약 특이사항 칸 · 분당 주일 꺾쇠 · 꺾쇠 삼등분 (1117-Z 5b, HB 11/18 R · N' · V') — 지어낸 이름
{
  const V = 'v|2026-11-22';
  const bk = A.normBook({ people: [{ id: 'pa', name: '가가', roles: ['busan'] }], visits: [{ id: V, who: ['pa'], note: '일반 메모', hot: '  중요 메모  ', issues: [{ cat: '중고등부', text: '설교 필요' }], at: 1 }, { id: 'v|2026-11-29', who: ['pa'], hot: '   ', at: 1 }] });
  sc.eq('㊾ normVisit: hot(중요)는 다듬어 둠 · 비면 칸 없음 · note(일반)는 그대로', [bk.visits[0].hot, bk.visits[0].note, 'hot' in bk.visits[1]], ['중요 메모', '일반 메모', false]);
  sc.eq('㊾ 두 기기 맞추기: 나중 줄이 이김(hot 함께)', A.mergeBook(bk, A.normBook({ visits: [{ id: V, who: ['pa'], hot: '나중', at: 5 }] })).visits.find(v => v.id === V).hot, '나중');
  sc.eq('㊾ 쓰는 칸 b18 · b17 옛 칸(낡은 앱은 hot 을 떨군다) · 옛 칸 사본과 합쳐도 hot 그대로', [A.WRITE_FIELD, A.OLD_FIELDS.slice(-1)[0], A.pickDoc(null, { b18: J(bk), b17: (o => { o.visits.forEach(v => delete v.hot); return o; })(J(bk)) }).book.visits.find(v => v.id === V).hot], ['b18', 'b17', '중요 메모']);
  // 화면
  const vb = HTML.slice(HTML.indexOf('function viewBusan('), HTML.indexOf('function pastMonths('));
  sc.eq('㊾ (V\') 부산 목록 빨강 = 특이사항 · 중요 메모(메모 칸 안) · 급함 칸은 늦은 도착만 · 일반 메모는 흐림(1129-6 ②)', [/if \(late\.length\) aux\.push\(\{ k: '급함', red: 1/.test(vb), !/k: '급함'[^\n]*v\.hot/.test(vb), /cats\.forEach\(k => aux\.push\(\{ k, red: 1/.test(vb), /if \(v\.hot \|\| v\.note\) aux\.push\(\{ k: '메모', mute: !v\.hot/.test(vb) && /<span class="vred">\$\{escNl\(v\.hot\)\}/.test(vb)], [true, true, true, true]);
  const pe = HTML.slice(HTML.indexOf("} else body = `<div class=\"field\"><label for=\"df-hot\">"), HTML.indexOf("} else body = `<div class=\"field\"><label for=\"df-hot\">") + 900);
  sc.eq('㊾ (V\') 메모 판 = \'중요\'(빨강) · \'일반\' 두 칸', [/data-df="hot"/.test(pe), /data-df="note"/.test(pe), /중요/.test(pe), /일반/.test(pe)], [true, true, true, true]);
  sc.eq('㊾ (V\') 이번 주 카드 · 목록도 중요만(일반 메모는 판 안에서)', [/v\.note \? row\('메모', v\.note\)/.test(HTML), /issuesT\(v\), v\.note\]/.test(HTML)], [false, false]);
  const bb = HTML.slice(HTML.indexOf('function bodyBusan('), HTML.indexOf('function viewMonth('));
  sc.eq('㊾ (R) 부산 요약 표 맨 왼쪽 \'특이사항\' 칸(빨강 = 특이사항 + 중요)', [/<tr><th class="h-bs">특이사항<\/th><th class="h-bs">날짜<\/th>/.test(bb), /class="vred"/.test(bb)], [true, true]);
  const vm = HTML.slice(HTML.indexOf('function viewMonth('), HTML.indexOf('function specTable('));
  sc.eq('㊾ (N\') 분당 주일 표에도 위 · 아래 꺾쇠(앞 · 뒤 주)', [/edgeHtml\('sun', 'top'\)/.test(vm), /edgeHtml\('sun', 'bot'\)/.test(vm)], [true, true]);
  sc.eq('㊾ 꺾쇠는 날짜 칸 가로 삼등분 자리(^ 1/3 · v 2/3) — 붙어 있어 잘못 눌리던 것', [/\.edge \.eu\{left:33\.3%\}/.test(HTML), /\.edge \.ed\{left:66\.7%\}/.test(HTML)], [true, true]);
}

// (51) 1117-Z 7 — 부산 목록 한 줄 시안 B '요일 칸' (HB 11/18 고름) · 폰도 숙소 세부는 오른쪽 위 · 보조 항목은 한 줄에 하나
{
  const vb = HTML.slice(HTML.indexOf('function viewBusan('), HTML.indexOf('function pastMonths('));
  const row = HTML.slice(HTML.indexOf('function busanRow('), HTML.indexOf('// 지난 부산 일정 — 달마다 묶음'));
  sc.eq('(51) viewBusan 은 busanRow 한 곳으로 그린다', [/const line = \(v, cls\) => busanRow\(/.test(vb), row.length > 500], [true, true]);
  sc.eq('(51) 요일 칸: 머무는 날 = on(초록 띠) · 띠 양 끝 first/last · 주말 밖 요일 = x · 맡은 일은 그 날짜 칸(x.date === d)', [/ds\.has\(d\)/.test(row), /'first'/.test(row) && /'last'/.test(row), /on && c !== '토' && c !== '일' \? 'x' : ''/.test(row), /ls\.filter\(x => x\.date === d\)/.test(row)], [true, true, true, true]);
  sc.eq('(51) 맡은 일: 색 = 어느 예배(h-fri · h-sun · h-ll · h-ev) · 모양 = 누가(staff · lay · relay · none)', [/h-\$\{hue\(x\)\}/.test(row), /x\.ev \? 'ev' : x\.svc/.test(row), /x\.m \|\| 'none'/.test(row)], [true, true, true]);
  sc.eq('(51) 챙길 것은 두 칸 표(왼쪽 갈래 · 오른쪽 내용, 1129-3 B) · 급함(빨강)이 먼저 · 일반 메모는 흐림', [/class="ak\$\{r\.red/.test(row), /mute: 1/.test(row), /join\(' · '\)\}<\/span>`\)\.join/.test(row), /\.vrow \.vaux\{[^}]*grid-template-columns:64px/.test(HTML)], [true, true, false, true]);
  sc.eq('(51) 숙소: 상태 아래 세부, 폰도 오른쪽 위(옛 폰 규칙 display:contents 없음)', [/\.vrow \.vst\{grid-column:3;grid-row:1;[^}]*align-items:flex-end/.test(HTML), /\.vrow \.vst\{display:contents\}/.test(HTML), /\.vrow \.vwk\{grid-column:2\/4;grid-row:2/.test(HTML)], [true, false, true]);
  sc.eq('(51) 색은 이 목록에서만(--bz-*) — 라이트 하나 · 다크 둘(시스템 · 고름) × 칼라 켜짐 · 꺼짐(1201-N) · 공용 --fri 는 그대로', [(HTML.match(/--bz-fri:/g) || []).length, /--fri:#7b4fc4/.test(HTML)], [7, true]);   // 7 = 새 디자인 층(1224-D)이 공용 색에 맞춘 한 줄
  sc.eq('(51) 보통은 목 ~ 주일 네 칸(줄마다 같은 자리) · 많아도 8칸', [/addDays\(sun, -3\)/.test(HTML.slice(HTML.indexOf('function busanCols('), HTML.indexOf('function busanRow('))), /cols\.length < 8/.test(HTML)], [true, true]);
}

// (1129-3) 부산 카드: 교통은 숙소 아래 · 챙길 것은 두 칸 표 (HB 11/29)
{
  const row = HTML.slice(HTML.indexOf('function busanRow('), HTML.indexOf('// 지난 부산 일정 — 달마다 묶음'));
  sc.eq('(1129-3) A 교통(trv)은 숙소 칸(vst) 안 vtrv · 아래 회색 줄에는 없음', [/vsd vtrv/.test(row), /v\.travel\.length \? v\.travel\.map/.test(row)], [true, false]);
  sc.eq('(1129-3) B 급함 칸 = 대처 미정만(1129-6 ②) · 갈래마다 한 칸(같은 갈래는 묶음)', [/if \(late\.length\) aux\.push/.test(row), /byCat\[k\]\.push/.test(row), /\.vrow \.vaux \.ak\.r\{color:var\(--bz-bad\)/.test(HTML), /\.vrow \.vaux \.av\{color:var\(--tx\)\}/.test(HTML)], [true, true, true, true]);
}

// (1129-6) ① 토요 모임 판 안에서 내려가는 교통을 바로 고침 · ② 중요 메모는 급함이 아니라 메모 칸에 빨강
{
  const ui = HTML.slice(HTML.indexOf('</script>', HTML.indexOf('<script id="rotation-core">')));
  const sb = ui.slice(ui.indexOf('function satBody('), ui.indexOf('function saveSat('));
  sc.eq('(1129-6) ① 토요 모임 판에 내려가는 교통 칸(교통 판과 같은 trvPartH · 줄 더하기 없음) · 초안에 rows · 저장은 바뀐 때만 visitApply', [/trvPartH\(v, d, 'down'/.test(sb), /, false\)/.test(sb), /return \{ recs, rows \}/.test(ui), /JSON\.stringify\(nt\) !== JSON\.stringify\(v\.travel\)/.test(ui), /trvPartH\(v, d, dir, label, true\)/.test(ui)], [true, true, true, true, true]);
}

// (52) 1117-Z 7b — HB 11/18 사진: A 요일 글자 · B 이름 줄바꿈 · C 같은 요일 같은 세로 자리
{
  const row = HTML.slice(HTML.indexOf('function busanRow('), HTML.indexOf('// 지난 부산 일정 — 달마다 묶음'));
  sc.eq('(52) A 내려가는 날만 색(주말 밖 빨강 · 토 · 주일 기본) · 안 내려가는 날은 옅게(off)', [/on \? 'on' : 'off'/.test(row), /\.vrow \.vdl\.off\{color:var\(--tx3\);opacity/.test(HTML), /\.vrow \.vdl\.x\{color:var\(--bz-day\)\}/.test(HTML)], [true, true, true]);
  sc.eq('(52) B 이름은 줄바꿈 안 함(내 이름 형광이 붙어도)', /\.vrow \.vwho>span:first-child\{white-space:nowrap\}/.test(HTML), true);
  sc.eq('(52) C 칸 폭은 요일로만 정함(맡은 일 유무로 안 바뀜) · 맡은 일은 다음 요일 앞까지 빈 칸을 씀 · 좁으면 끝까지(계단)', [/grid-template-columns:\$\{cols\.map\(d => wOf\(d\) \+ 'fr'\)/.test(row), /us\.length \? '1\.4fr'|full \? '1\.4fr'/.test(row), /return w >= 1\.1 \? nx \+ 1 : -1;/.test(row), /\.vrow\.brief>\.vb-lodging\{grid-column:7\}/.test(HTML) && /align-self:stretch/.test(HTML)], [true, false, true, true]);
}

// (53) 1119 B · E — 광고 읽는 중 토스트 · 숙소 목록 줄 가운데로 끌기 (HB 11/18)
{
  const bt = HTML.slice(HTML.indexOf('function busyToast('), HTML.indexOf('function todayYmd('));
  sc.eq('(53) B 읽는 중이면 가운데 토스트에 Monday 로고(빨강 · 노랑 막대 + 초록 점) · 판이 닫히거나 읽기가 끝나면 걷음', [/P\.kind === 'ads' && P\.state === 'busy'/.test(bt), /#FF3D57/.test(bt), /#FFCB00/.test(bt), /#00D647/.test(bt), /t\.hidden = true/.test(bt), /busyToast\(\);\s*const done/.test(HTML), /el\.scrollTop = top; busyToast\(\);/.test(HTML)], [true, true, true, true, true, true, true]);
  sc.eq('(53) B 로고는 차례로 통통(키프레임) · reduced-motion 이면 멈춤 · 다른 토스트는 busy 표지를 지움', [/@keyframes mhop/.test(HTML), /prefers-reduced-motion:reduce\)\{#toast \.mlogo>\*\{animation:none/.test(HTML), /delete t\.dataset\.busy; t\.textContent = msg/.test(HTML)], [true, true, true]);
  const mg = HTML.slice(HTML.indexOf('function mgInit('), HTML.indexOf('mgInit();'));
  sc.eq('(53) E 줄 가운데(.mgname)도 끌기 — 손가락 0.45초 꾹 · 8px 먼저 움직이면 화면 스크롤 · 그냥 누르면 고치기', [/#mglist \.mghd, #mglist \.mgname, #mglist \.mgmore/.test(mg), /setTimeout\(\(\) => \{[^]*?\}, 450\)/.test(mg), /< 8\) return/.test(mg), /clearTimeout\(MG\.t\); MG\.pend = null/.test(mg), /MG\.eat/.test(mg)], [true, true, true, true, true]);
}

// (54) 1119 H · I — 사진 보기 하나를 카드 아이콘 · 숙소 판 썸네일이 함께 씀 (HB 11/19 사진)
{
  const pv = HTML.slice(HTML.indexOf('function openPhotos('), HTML.indexOf('/* ---------- 메일에서 숙소 예약 찾기'));
  const row = HTML.slice(HTML.indexOf('function busanRow('), HTML.indexOf('// 지난 부산 일정 — 달마다 묶음'));
  sc.eq('(54) 옛 openLightbox 는 없고 사진 보기 하나(openPhotos) · id 는 그대로 lightbox(ESC · × 길 공용)', [/function openLightbox\(/.test(HTML), /el\.id = 'lightbox'/.test(pv), /if \(\$\('#lightbox'\)\) return closePhotos\(\);/.test(HTML), /if \(a === 'closelb'\) return closePhotos\(\);/.test(HTML)], [false, true, true, true]);
  sc.eq('(54) 여러 장: 손가락을 따라(4분의 1 · 빠른 튕김 40px · 끝은 고무줄 0.25) · \'2 / 3\' · PC 좌우 단추 · 방향키', [/Math\.abs\(dx\) > w \/ 4 \|\| fast/.test(pv), /Math\.abs\(dx\) > 40/.test(pv), /mx \* 0\.25/.test(pv), /\(PV\.i \+ 1\) \+ ' \/ ' \+ PV\.ids\.length/.test(pv), /data-act="pvprev"/.test(pv) && /data-act="pvnext"/.test(pv), /ArrowLeft/.test(pv) && /ArrowRight/.test(pv), /\.pview\.many \.pvnav\{display:grid\}/.test(HTML)], [true, true, true, true, true, true, true]);
  sc.eq('(54) 다운로드: 폰은 기다림 없이 파일로 바꿔 공유(await 없음) · 아니면 a[download] · 빼기는 숙소 판에서 열 때만', [/navigator\.share\(\{ files: \[f\] \}\)/.test(pv), /a\.download = name/.test(pv), /await/.test(pv.slice(pv.indexOf('function pvSave('))), /\$\{del \? `<button class="del" data-act="pvdel"/.test(pv)], [true, true, false, true]);
  sc.eq('(1207-R R5 2-2) 사진 보기 아래 두 아이콘 — 왼쪽 이 사진(선 + 꺾쇠, 띄움) · 오른쪽 모두(꺾쇠 둘) · 모두는 폰에서 한 번의 공유(await 없음) · 교역자도 누름', [/class="one" data-act="pvsave"[^>]*>\$\{ch\('M12 4\.5v4\.5M7 10\.5/.test(pv), /class="all" data-act="pvsaveall"[^>]*>\$\{ch\('M7 4\.5l5 5 5-5M7 10\.5/.test(pv), /navigator\.share\(\{ files: fs \}\)/.test(pv), /await/.test(pv.slice(pv.indexOf('function pvSaveAll('), pv.indexOf('function pvSave('))), /STAFF_ACTS = new Set\(\[[^\]]*'pvsaveall'/.test(HTML)], [true, true, true, false, true]);
  sc.eq('(1207-R 2-2b) 부산 카드에서 연 사진: 휴지통은 관리자만(!isStaff · 일정 id) · 묻고 책에서 바로 뺌 · 교역자 ✗ · 사진 칸은 다른 일정이 안 쓸 때만 치움 · pvdel 은 교역자 누름에 없음', [/openPhotos\(d\.only === 'stay' \? visitPics\(v\) : visitPicsAll\(S\.book, v\), 0, !isStaff\(\), v\.id\)/.test(HTML), /function pvDelBook\(vid, id, i\) \{\n  if \(isStaff\(\) \|\| !id\) return;/.test(HTML), /if \(!sure\('pvdel', '이 사진을 부산 일정에서 뺄까요/.test(HTML), /!live\(S\.book\.visits\)\.some\(x => visitPicsAll\(S\.book, x\)\.includes\(id\)\)\) imgDoc\(id\)\.delete/.test(HTML), /STAFF_ACTS = new Set\(\[[^\]]*'pvdel'/.test(HTML)], [true, true, true, true, false]);
  sc.eq('(54) 빼기는 초안에서만(저장해야 반영) · 썸네일 = 그 사진부터 + 빼기 · 카드 아이콘 = 그 일정 숙소 사진 전부(빼기는 관리자만 — 1207-R 2-2b)', [/if \(d\.act === 'pvdel'\) \{[^\n]*\n[^\n]*ed\.d\.imgs = \(ed\.d\.imgs \|\| \[\]\)\.filter\(x => x !== id\)/.test(HTML), /openPhotos\(dd\.imgs \|\| \[\], \+d\.pvi, true\)/.test(HTML), /openPhotos\(d\.only === 'stay' \? visitPics\(v\) : visitPicsAll\(S\.book, v\), 0, !isStaff\(\), v\.id\)/.test(HTML), /<button class="thb" data-pvi=/.test(HTML)], [true, true, true, true]);
  sc.eq('(54) 카드: \'예약 화면 N장\' 글은 없고 숙소 상태 왼쪽에 사진 아이콘(span[data-act] — 카드 열기와 따로) · 교역자도(1207-R R5)', [/예약 화면 ' \+ s\.imgs\.length/.test(HTML), /<span class="vpic" data-act="vpics" data-vid=/.test(row), /const pics = visitPics\(v\);/.test(row), row.indexOf('class="vpic"') < row.indexOf('class="vss')], [false, true, true, true]);
  const vm2 = require('vm'), ctx = {}; vm2.runInNewContext(HTML.match(/function visitPics\(v\) \{[^\n]*\}/)[0] + ';this.f = visitPics;', ctx);
  sc.eq('(54) visitPics: 숙소 여럿의 사진을 차례대로 · 겹치면 한 번', JSON.stringify(ctx.f({ stay: [{ imgs: ['a', 'b'] }, {}, { imgs: ['b', 'c'] }] })), JSON.stringify(['a', 'b', 'c']));
}

// (55) 1119-2 — 사진 보기에서 아래로 끌어내리면 닫힘 (HB 11/19)
{
  const sw = HTML.slice(HTML.indexOf('function pvSwipe('), HTML.indexOf('// 다운로드 — dataURL'));
  sc.eq('(55) 세로로 먼저 움직이면 끌어내리기(axis y) · 높이 6분의 1 또는 빠른 튕김 40px 넘으면 닫기 · 못 미치면 제자리 · 위로는 고무줄', [/axis = Math\.abs\(my\) > Math\.abs\(mx\) \? 'y' : 'x'/.test(sw), /dy > h \/ 6 \|\| fast/.test(sw), /closePhotos\(true\)/.test(sw), /el\.style\.backgroundColor = ''; pvPlace\(true, from\)/.test(sw), /my \* 0\.2/.test(sw)], [true, true, true, true, true]);
}

// (56) 1119-3 — 판 손짓 닫기(A) · 판이 열린 동안 뒤 화면 잠금(C) (HB 11/19 사진)
{
  const pn = HTML.slice(HTML.indexOf('function openPane('), HTML.indexOf('const xBtn = '));
  const pg = pn.slice(pn.indexOf('function paneGest('));
  sc.eq('(56) A 제목줄 끌어내리기 · 왼쪽 가장자리 24px 밀기 · 4분의 1 또는 빠른 튕김 40px · 반대쪽 고무줄 · 그늘 옅어짐', [/const PG_EDGE = 24;/.test(pn), /tg\.closest\('\.phead'\)/.test(pg), /g\.d > big \/ 4 \|\| fast/.test(pg), /g\.d > 40/.test(pg), /Math\.max\(v \* 0\.2, -16\)/.test(pg), /bg\.style\.opacity = String\(1 - /.test(pg)], [true, true, true, true, true, true]);
  sc.eq('(56) A 닫기는 × 와 같은 길 — 편집 중이면 요약으로(paneStays), 표에서 바로 연 항목은 놓은 자리에서 이어 나감(closeVEdit → closePane(o))', [/if \(!paneStays\(\)\) return closePane\(\{ from, to:/.test(pg), /return closeVEdit\(false, o\)/.test(pn), /if \(S\.pane\.direct\) return closePane\(o\);/.test(HTML), /function paneStays\(\) \{ const P = S\.pane; return !!\(P && \(\(P\.kind === 'visit' && P\.edit && \(P\.edit\.manage \|\| !P\.direct\)\) \|\| \(P\.kind === 'mat' && \(P\.who \|\| P\.whyEd \|\| P\.svc\)\)( \|\| \(P\.bback && [^\n]*\))?\)\); \}/.test(pn)], [true, true, true, true]);
  sc.eq('(56) A 목록 끌기(MG) · 알약 끌기(SP) · 사진 보기 · 글자 칸과 안 엉킴 · 손짓 끝 누름은 버림 · 제목줄 touch-action:none', [/MG\.el \|\| MG\.pend \|\| \(SP\.el && \(SP\.lift \|\| SP\.drag\)\) \|\| \$\('#lightbox'\)/.test(pg), /tg\.closest\('input,textarea,select'\)/.test(pg), /PG\.eat = Date\.now\(\)/.test(pg), /\.phead\{touch-action:none/.test(HTML)], [true, true, true, true]);
  sc.eq('(56) C 판을 붙이기 전에 뒤 화면 잠금 · 닫힌 뒤(다른 판 없으면) 풀고 보던 자리로 · body fixed · 붙은 것(제목줄 · 기둥)은 제자리', [pn.indexOf('pageLock(true)') < pn.indexOf("el.id = 'pane'"), /if \(!\$\('#pane'\)\) pageLock\(false\)/.test(pn), /window\.scrollTo\(0, PL\.y\)/.test(pn), /html\.plock body\{position:fixed/.test(HTML), /header\.top, #side/.test(pn)], [true, true, true, true, true]);
  sc.eq('(56) 닫히는 중에 다시 열면 닫기 움직임을 멈추고 그 판을 다시 올림', /if \(el && el\.dataset\.closing\) \{ delete el\.dataset\.closing;/.test(pn), true);
}

// (57) 1119-W — 다가오는 한 주 (HB 11/19 시안 E): 이번 주 탭은 처음에 '오늘부터 7일', 스위치로 달력 주
{
  const W1 = A.weekWindow('up', '2026-11-19', '2026-11-15');
  sc.eq('(57) 목요일 오늘 → 11/19 ~ 11/25, 두 달력 주(11/15 · 11/22)에 걸침', J(W1), { from: '2026-11-19', to: '2026-11-25', suns: ['2026-11-15', '2026-11-22'] });
  sc.eq('(57) 주일 오늘 → 그 주 하나(주일 ~ 토)', J(A.weekWindow('up', '2026-11-22', '2026-11-15')), { from: '2026-11-22', to: '2026-11-28', suns: ['2026-11-22'] });
  sc.eq('(57) 달력 주(cal) → 고른 주의 주일 ~ 토 그대로', J(A.weekWindow('cal', '2026-11-19', '2026-11-29')), { from: '2026-11-29', to: '2026-12-05', suns: ['2026-11-29'] });
  sc.eq('(57) 해를 넘는 주(토요일 오늘)', J(A.weekWindow('up', '2026-12-26', '2026-12-20')).suns, ['2026-12-20', '2026-12-27']);
  sc.eq('(57) 알약: 오늘 · 내일 · N일 뒤(두 주 안) · 지난 날 · 먼 날은 비움', ['2026-11-19', '2026-11-20', '2026-11-22', '2026-12-02', '2026-12-03', '2026-11-18'].map(d => A.soonText('2026-11-19', d)), ['오늘', '내일', '3일 뒤', '13일 뒤', '', '']);
  const vw = HTML.slice(HTML.indexOf('function viewWeek() {'), HTML.indexOf('/* ---------- 달력표 보기 틀'));
  sc.eq('(57) 처음 값은 다가오는 한 주 · 기억하지 않음(PREF 아님) · 달력표에서 그 주로 오면 달력 주', [/wm: 'up'/.test(HTML), !/PREF\.wm/.test(HTML), /S\.sun = d\.gowk; S\.wm = 'cal';/.test(HTML)], [true, true, true]);
  sc.eq('(57) 화면: 스위치 둘 · 7일 띠(카드 보기만) · 지난 날 접힘(다가오는 한 주만) · 오늘 줄 · 다음 주로 이어서 · 알약', [/data-act="wmode" data-v="up"/.test(vw), /data-v="cal"/.test(vw), /if \(lay === 'a'\) \{\s*const days/.test(vw), /if \(up\) \{\s*if \(past\.length\)/.test(vw), /오늘 \$\{mdd\(today\)\}/.test(vw), /다음 주로 이어서/.test(vw), /class="dday/.test(vw)], [true, true, true, true, true, true, true]);
  sc.eq('(57) 지난 날 = 이번 주에서 오늘 전에 다 끝난 것만(다음 주 것은 안 접힘)', /it\.ds\.every\(x => x < today\) && it\.ds\[0\] >= thisSun/.test(vw), true);
  sc.eq('(57) 표 보기도 같은 날들(두 주의 예배를 모아 오늘부터 7일만)', /for \(const ws of W\.suns\)/.test(vw) && /rows\.filter\(r => r\.d\.slice\(0, 10\) >= W\.from && r\.d\.slice\(0, 10\) <= W\.to\)/.test(vw), true);
  sc.eq('(57) 교역자도 누를 수 있음(보기 동작)', ['wmode', 'wpast', 'wday'].every(x => new RegExp("'" + x + "'").test(HTML.slice(HTML.indexOf('const STAFF_ACTS'), HTML.indexOf('const STAFF_ACTS') + 800))), true);
}

// (58) 1119-2 자잘이 (HB 11/19 사진 A ~ J)
{
  const vw = HTML.slice(HTML.indexOf('function viewWeek() {'), HTML.indexOf('/* ---------- 달력표 보기 틀'));
  const row = HTML.slice(HTML.indexOf('function busanRow('), HTML.indexOf('// 지난 부산 일정 — 달마다 묶음'));
  sc.eq('(58) A 맨 아래 꺾쇠가 잘리지 않게 판 아래 여백', /#panel\{[^}]*padding-bottom:14px/.test(HTML), true);
  sc.eq('(58) B 챙길 것 알약 자리도 펴기 · 접기', /<button class="acb" data-act="afold"/.test(HTML), true);
  sc.eq('(58) C 안내 글은 ★ 내 일정 · 7일 띠의 내 날은 빨간 별', [/★<\/b> 내 일정/.test(vw), /x === 'me' \? '★'/.test(vw), /노란 점/.test(vw)], [true, true, false]);
  sc.eq('(58) D → 1223 HB 바꿈: 이번 주 스위치 · 주 넘김도 밀려 들어오기(wkSlide — 나가는 박자 없이 바로 그리고 들어옴, 동작 줄이기면 바로)', [/return wkSlide\(v === 'up' \? 1 : -1, \(\) => \{ S\.wm = v; S\.sun = sunOf\(todayYmd\(\)\); \}\);/.test(HTML), /if \(PREF\.tab === 'week'\) return wkSlide\(to > S\.sun \? 1 : -1, \(\) => \{ S\.sun = to; \}\);/.test(HTML), /function wkSlide\(dir, change\) \{[^\n]*change\(\); render\(\);\n  const p = \$\('#panel'\); if \(quiet\(\)/.test(HTML)], [true, true, true]);
  sc.eq('(58) E 네 예배 같은 헌금인도도 1, 2, 3부, LL 작게', /role === 'offer' && x\.text \? ' <span class="muted tiny">1, 2, 3부, LL<\/span>'/.test(vw), true);
  sc.eq('(58) F 부산 요약 머리 첫 칸은 붙지 않음', /table\.tsheet\.bt th:first-child\{position:static\}/.test(HTML), true);
  sc.eq('(58) G · H 표 상자는 화면 폭 안(grid minmax 0) — 가로 스크롤', /\.sheets\{display:grid;gap:14px;grid-template-columns:minmax\(0,1fr\)\}/.test(HTML), true);
  sc.eq('(58) I 메일에서 숙소 예약 찾기는 메뉴 개발 탭으로(부산 탭 줄에 없음)', [/dv\('mailscan'/.test(HTML.slice(HTML.indexOf('function menuPage('), HTML.indexOf('function menuHead('))), /data-act="mailscan"/.test(HTML.slice(HTML.indexOf('function viewBusan('), HTML.indexOf('function busanRow(')))], [true, false]);
  sc.eq('(58) J 간략히가 처음 값(PREF.bdet 가 true 일 때만 자세히) · 1218 열 맞춤(날짜·요일·이름·머무는 요일·인도·빨강·숙소) · 교역자도 누름', [/force === 'brief' \|\| \(PREF\.bdet !== true && S\.bexp !== v\.id\)/.test(row), /vb-stay">\$\{daysHtml\(sortDays/.test(row), /vb-service/.test(row) && /vb-note/.test(row) && /vb-lodging/.test(row), /'bdet'/.test(HTML.slice(HTML.indexOf('const STAFF_ACTS'), HTML.indexOf('const STAFF_ACTS') + 300))], [true, true, true, true]);
}

// (59) 1121-G G1 — 부산 예배팀 · 예배위원 구글 시트 읽기 (HB 11/21). 이름은 모두 지어낸 것.
//      시트 모양은 실제 두 시트(11/21 열어 봄)를 본떴다: 합친 칸 · 오른쪽 옆 표(준비물 · 청소 당번 · 횟수 · 이름 줄) · 특별예배 글
{
  // 칸 주소로 지어낸 탭을 만든다 — 'B3' 처럼
  const grid = () => { const v = [], mg = [], at = a => { const m = /^([A-Z]+)(\d+)$/.exec(a); let c = 0; for (const ch of m[1]) c = c * 26 + ch.charCodeAt(0) - 64; return [+m[2] - 1, c - 1]; };
    return { v, mg, set(a, x) { const [r, c] = at(a); while (v.length <= r) v.push([]); while (v[r].length < c) v[r].push(''); v[r][c] = x; },
      merge(a, b) { const [r0, c0] = at(a), [r1, c1] = at(b); mg.push({ startRowIndex: r0, endRowIndex: r1 + 1, startColumnIndex: c0, endColumnIndex: c1 + 1 }); },
      top() { /* 합친 칸 정보 없이 왼쪽 위만 남긴 모양 = 구글 값 그대로 */ return v; } }; };
  const col = n => { let s = ''; n++; while (n) { s = String.fromCharCode(65 + (n - 1) % 26) + s; n = Math.floor((n - 1) / 26); } return s; };

  // ── 탭 이름 · 맨 뒤 판
  sc.eq('(59) 탭 이름 YY년 M월 MMDD-N · YY-MMDD-N · 판 없음 · 사본 · 13월은 안 읽음',
    ['26년 11월 1117-1', '26년 2월 26-0214-1', '26년 12월', '26년 11월 1117-1의 사본', '26년 13월 1201-1', '부산 예배팀'].map(t => { const x = A.gsTabInfo(t); return x && [x.ym, x.ver]; }),
    [['2026-11', '1117-1'], ['2026-02', '26-0214-1'], ['2026-12', ''], null, null, null]);
  sc.eq('(59) 판 순서: 1월 탭을 12월에 만든 판(1228-1 · 25-1227-1)은 1월에 만든 판보다 앞', [A.gsTabInfo('27년 1월 1228-1').rank < A.gsTabInfo('27년 1월 0103-1').rank, A.gsTabInfo('26년 1월 25-1227-1').rank < A.gsTabInfo('26년 1월 26-0102-1').rank, A.gsTabInfo('26년 11월 1117-2').rank > A.gsTabInfo('26년 11월 1117-1').rank], [true, true, true]);
  const T = ['26년 11월 1117-1', '26년 11월 1029-1', '26년 10월 1024-1', '26년 12월 1120-2', '26년 12월 1120-1', '26년 12월 1118-1', '26년 11월 1117-1의 사본'];   // 실제 시트처럼 새 탭이 앞
  sc.eq('(59) 이번 달 · 다음 달 하나씩, 같은 달이면 맨 뒤 판', J(A.gsPickTabs(T, '2026-11-21')), [{ ym: '2026-11', title: '26년 11월 1117-1', ver: '1117-1' }, { ym: '2026-12', title: '26년 12월 1120-2', ver: '1120-2' }]);
  sc.eq('(59) 다음 달 탭이 아직 없으면 빈 이름 · 해 넘김(12월 → 1월)', J(A.gsPickTabs(['26년 12월 1201-1', '25년 12월 1129-1'], '2026-12-05')), [{ ym: '2026-12', title: '26년 12월 1201-1', ver: '1201-1' }, { ym: '2027-01', title: '', ver: '' }]);
  sc.eq('(59) 판 이름이 같은 탭 둘이면 시트에서 앞(왼쪽) 것', A.gsPickTabs(['26년 11월 1117-1', '26년 11월  1117-1'], '2026-11-01')[0].title, '26년 11월 1117-1');

  // ── 날짜 · 예배 · 이름
  sc.eq('(59) 날짜: 탭의 달로 해를 정함 · 12월 탭의 1/3 = 다음 해 · 1월 탭의 12/28 = 앞 해 · 없는 날 · 시각 · 판 표시는 날짜 아님',
    [['11/1', '2026-11'], ['1/3', '2026-12'], ['12/28', '2027-01'], ['2/30', '2026-02'], ['11:30', '2026-11'], ['2026.11', '2026-11'], ['v.1117-1', '2026-11'], ['목 11:30', '2026-12'], ['2026-11-15', '2026-11'], ['11월 8일', '2026-11']].map(([t, ym]) => A.gsDate(t, ym)),
    ['2026-11-01', '2027-01-03', '2026-12-28', '', '', '', '', '', '2026-11-15', '2026-11-08']);
  sc.eq('(59) 특별예배 칸(실제 2025-12): 날짜 + 뒤 글', ['12/24(수) 8PM 워십나잇', '12/19 7:30PM\n크리스마스 콘서트\n(꿈동산 생중계)', '11/6'].map(t => J(A.gsDateRest(t, '2025-12'))),
    [{ date: '2025-12-24', rest: '8PM 워십나잇' }, { date: '2025-12-19', rest: '7:30PM 크리스마스 콘서트 (꿈동산 생중계)' }, { date: '2025-11-06', rest: '' }]);
  sc.eq('(59) 예배 칸 머리: 1부 · 2부 예배 (안내: 4층만) · 라이프라인 예배 · LL · 모르는 것', ['1부', '2부 예배\n(안내: 4층만)', '라이프라인 예배', 'LL', '3부', '어쿠스틱', '성탄 예배'].map(A.gsSvc), ['1', '2', 'LL', 'LL', '3', '', '']);
  sc.eq('(59) 이름 나누기: 쉼표 · 빈칸 · 줄바꿈 · 판교중계는 이름 아님 · A/B 표시는 그대로', [A.gsNames('하늬, 다솜'), A.gsNames('김하늬A 김하늬B'), A.gsNames('가온\n나린'), A.gsNames('판교중계'), A.gsNames('')], [['하늬', '다솜'], ['김하늬A', '김하늬B'], ['가온', '나린'], [], []]);
  sc.eq('(59) 합친 칸 펴기 — 왼쪽 위 글을 범위 전체에, 빈 줄도 만든다', J(A.gsFill([['', '가'], [], ['x']], [{ startRowIndex: 0, endRowIndex: 2, startColumnIndex: 1, endColumnIndex: 3 }])), [['', '가', '가'], ['', '가', '가'], ['x']]);

  // ── 부산 예배팀 — 실제 11월 탭과 같은 자리 · 같은 합친 칸
  const tm = (() => { const G = grid(); G.set('B1', '최종'); G.merge('B1', 'D1'); G.set('E1', '12월부터 조명 더함');
    G.set('B3', '주  일  예  배'); G.set('C3', 'v.1117-1'); G.set('D3', '미정'); G.set('B4', '2026.11'); G.merge('B4', 'B5');
    const R = ['예배 인도', '싱어1', '싱어2', '싱어3', '메인 건반', '세컨 건반', '어쿠스틱', '드럼', '베이스', '일렉', '비올라', '조명', '음향 & 중계', '자막', '봉독', '교역자', '토요모임'];
    R.forEach((x, i) => G.set('B' + (6 + i), x));
    ['11/1', '11/8', '11/15', '11/22', '11/29'].forEach((d, w) => { const c = 2 + w * 3, C = k => col(c + k);
      G.set(C(0) + '4', d); G.merge(C(0) + '4', C(2) + '4'); ['1부', '2부', '라이프라인'].forEach((x, k) => G.set(C(k) + '5', x));
      G.set(C(0) + '6', '판교중계'); G.merge(C(0) + '6', C(0) + '16');   // 1부는 늘 중계(예배 인도 ~ 비올라 합친 칸)
      if (w !== 0) { G.set(C(2) + '6', '판교중계'); G.merge(C(2) + '6', C(2) + '16'); }   // 라이프라인은 첫 주만 부산 팀
      G.set(C(1) + '6', '한바다'); G.set(C(1) + '7', '윤슬기'); G.set(C(1) + '8', '서하람'); G.set(C(1) + '10', w === 4 ? '조은솔' : '차나무'); G.set(C(1) + '13', w % 2 ? '진우람' : '문이든');
      G.set(C(0) + '17', '문이든'); G.merge(C(0) + '17', C(0) + '18'); G.set(C(1) + '17', '진우람'); G.set(C(1) + '18', '진우람');
      G.set(C(2) + '17', '조은솔, 길하랑'); G.merge(C(2) + '17', C(2) + '18');
      G.set(C(0) + '19', '정다온'); G.set(C(1) + '19', '정다온'); G.set(C(1) + '20', '고은결'); G.set(C(1) + '21', '목사' + (w + 1)); G.set(C(1) + '22', '기도회, 곡연습'); });
    G.set('C6', '판교중계'); G.set('E6', '한바다'); G.set('E7', '윤슬기'); G.set('E12', '한바다'); G.set('E13', '문이든');   // 첫 주 라이프라인은 부산 팀(어쿠스틱 겸 인도)
    G.set('AD4', '예배 인도'); G.set('AE4', '마이크'); G.set('AD5', '어쿠스틱'); G.set('AD6', '싱어1');   // 오른쪽 준비물 표 — 안 읽음
    G.set('B25', '금 요 예 배'); ['어웨이크', '리바이브드', '인카운터', '워십나잇'].forEach((x, i) => G.set(col(2 + i) + '25', x));
    ['11/6', '11/13', '11/20', '11/27'].forEach((x, i) => G.set(col(2 + i) + '26', x));
    R.slice(0, 14).forEach((x, i) => G.set('B' + (27 + i), x));
    for (const C of ['C', 'F']) { G.set(C + '27', '판교중계'); G.merge(C + '27', C + '37'); }
    G.set('D27', '목사3'); G.set('D28', '정다온'); G.set('D31', '목사3'); G.set('E27', '목사4'); G.set('E28', '정다온'); G.set('E33', '목사4'); G.set('E34', '문이든');
    G.set('C38', '문이든'); G.set('D38', '길하랑'); G.set('E38', '하나래'); G.set('F38', '조은솔');
    G.set('K25', '예배팀 청소(토요일)'); G.merge('K25', 'L25'); ['11/7', '11/14', '11/21', '11/28', '12/5'].forEach((x, i) => G.set(col(11 + i) + '26', x));   // 청소 당번 표 — 안 읽음
    G.set('K27', '강단'); G.merge('K27', 'K28'); G.set('L27', '차나무'); G.set('Y26', '9'); G.set('Z26', '윤슬기'); G.set('AA26', '싱어 2부 매주4');   // 횟수 집계 — 안 읽음
    return G; })();
  const t1 = A.gsReadTeam(tm.v, tm.mg, '2026-11');
  sc.eq('(59) 예배팀: 경고 없음 · 주일 5주 × 3 · 금요 4', [J(t1.warn), t1.sun.length, t1.fri.length, A.gsCount(t1)], [[], 15, 4, '주일 5 · 금요 4']);
  sc.eq('(59) 예배팀: 역할 줄 이름(시트 그대로) · 금요 판은 자막까지', [t1.roles.sun.map(r => r.label).join(','), t1.roles.fri.length, t1.roles.fri[13].k], ['예배 인도,싱어1,싱어2,싱어3,메인 건반,세컨 건반,어쿠스틱,드럼,베이스,일렉,비올라,조명,음향 & 중계,자막,봉독,교역자,토요모임', 14, '자막']);
  const e = (d, sv) => t1.sun.find(x => x.date === d && x.svc === sv);
  sc.eq('(59) 예배팀 11/22 2부: 칸마다 이름 · 교역자 · 토요모임', J(e('2026-11-22', '2').cells), { '예배인도': ['한바다'], '싱어1': ['윤슬기'], '싱어2': ['서하람'], '메인건반': ['차나무'], '드럼': ['진우람'], '조명': ['진우람'], '음향&중계': ['진우람'], '자막': ['정다온'], '봉독': ['고은결'], '교역자': ['목사4'], '토요모임': ['기도회', '곡연습'] });
  sc.eq('(59) 예배팀 판교중계: 1부는 중계(예배 인도 ~ 비올라는 이름 없음) · 조명 · 음향 · 자막은 부산 사람 그대로', [e('2026-11-22', '1').relay, J(e('2026-11-22', '1').cells)], [true, { '조명': ['문이든'], '음향&중계': ['문이든'], '자막': ['정다온'] }]);
  sc.eq('(59) 예배팀 라이프라인: 첫 주는 부산 팀 · 다음 주부터 중계 · 한 칸 두 분(쉼표)', [e('2026-11-01', 'LL').relay, e('2026-11-01', 'LL').cells['예배인도'], e('2026-11-08', 'LL').relay, e('2026-11-08', 'LL').cells['조명']], [false, ['한바다'], true, ['조은솔', '길하랑']]);
  sc.eq('(59) 예배팀 금요: 예배 이름 · 날짜 · 중계 · 인도', t1.fri.map(f => [f.date, f.name, f.relay, (f.cells['예배인도'] || []).join()]), [['2026-11-06', '어웨이크', true, ''], ['2026-11-13', '리바이브드', false, '목사3'], ['2026-11-20', '인카운터', false, '목사4'], ['2026-11-27', '워십나잇', true, '']]);
  sc.eq('(59) 예배팀: 오른쪽 옆 표(준비물 · 청소 당번 · 횟수)는 안 읽음 — 날짜 12/5 · 이름 차나무(청소) 가 금요에 없음', [t1.fri.some(f => f.date === '2026-12-05'), t1.sun.some(x => x.svc === '' || !x.date), JSON.stringify(t1).includes('마이크')], [false, false, false]);
  const t1b = A.gsReadTeam(tm.top(), [], '2026-11');
  sc.eq('(59) 합친 칸 정보가 없어도(왼쪽 위만) 날짜를 잇고 중계를 알아봄', [J(t1b.warn), t1b.sun.length, e('2026-11-22', '1').relay === t1b.sun.find(x => x.date === '2026-11-22' && x.svc === '1').relay, t1b.fri[0].relay], [[], 15, true, true]);

  // ── 부산 예배위원 — 실제 11월 탭과 같은 자리
  const sv = (() => { const G = grid(); G.set('B1', '최종'); G.merge('B1', 'E1'); G.set('B2', ' 2026년 11월 예배 위원_부산 캠퍼스'); G.merge('B2', 'H2'); G.set('F3', 'v. 1117-1');
    ['주일', '구분', '1부 예배', '2부 예배\n(안내: 4층만)', '라이프라인 예배'].forEach((x, k) => G.set(col(1 + k) + '4', x)); G.set('I4', '헌금 위원'); G.set('J4', '안내 위원');
    ['11/1', '11/8', '11/15', '11/22', '11/29'].forEach((d, w) => { const r = 5 + w * 4; G.set('B' + r, d); G.merge('B' + r, 'B' + (r + 3));
      ['안내위원', '헌금위원', '봉독위원', '광고위원'].forEach((x, k) => G.set('C' + (r + k), x));
      G.set('E' + r, '나은솔'); G.set('F' + r, '김하늬A'); G.set('D' + (r + 1), '임가온'); G.set('E' + (r + 1), '나은솔 김하늬B'); G.set('F' + (r + 1), '박새롬');
      G.set('E' + (r + 2), '고은결'); G.set('D' + (r + 3), '목사' + (w + 1)); G.set('E' + (r + 3), '목사' + (w + 1)); });
    G.set('H5', '금요예배'); ['11/6', '11/13', '11/20', '11/27'].forEach((d, i) => G.set('H' + (6 + i), d));
    G.set('I6', '김하늬A'); G.set('I7', '박새롬'); G.set('I9', '김하늬A, 임가온'); G.set('J8', '이나래'); G.set('J9', '이나래');
    ['한바다', '진우람', '문이든'].forEach((x, i) => G.set('L' + (5 + i), x));   // 맨 오른쪽 이름 줄 — 안 읽음
    return G; })();
  const s1 = A.gsReadServe(sv.v, sv.mg, '2026-11'), se = (d, s) => s1.sun.find(x => x.date === d && x.svc === s);
  sc.eq('(59) 예배위원: 경고 없음 · 주일 5 × 3 · 금요 4 · 역할 넷 · 금요 둘', [J(s1.warn), s1.sun.length, s1.fri.length, s1.roles.sun.map(r => r.k).join(), s1.roles.fri.map(r => r.k).join()], [[], 15, 4, '안내,헌금,봉독,광고', '헌금,안내']);
  sc.eq('(59) 예배위원 11/15 2부: 한 칸 두 분은 빈칸으로 · 광고 = 교역자', J(se('2026-11-15', '2').cells), { '안내': ['나은솔'], '헌금': ['나은솔', '김하늬B'], '봉독': ['고은결'], '광고': ['목사3'] });
  sc.eq('(59) 예배위원 1부 · 라이프라인', [J(se('2026-11-15', '1').cells), J(se('2026-11-15', 'LL').cells)], [{ '헌금': ['임가온'], '광고': ['목사3'] }, { '안내': ['김하늬A'], '헌금': ['박새롬'] }]);
  sc.eq('(59) 예배위원 금요(머리는 한 줄 위) · 쉼표 두 분 · 맨 오른쪽 이름 줄 안 읽음', [s1.fri.map(f => f.date + ':' + (f.cells['헌금'] || []).join('+') + ':' + (f.cells['안내'] || []).join('+')).join(' '), JSON.stringify(s1).includes('한바다')], ['2026-11-06:김하늬A: 2026-11-13:박새롬: 2026-11-20::이나래 2026-11-27:김하늬A+임가온:이나래', false]);
  const s1b = A.gsReadServe(sv.top(), [], '2026-11');
  sc.eq('(59) 예배위원: 합친 칸 정보 없이도 날짜를 아래로 이어 같은 답', JSON.stringify(s1b.sun), JSON.stringify(s1.sun));

  // ── 12월(특별예배) — 실제 2025-12 탭처럼: 주일 판에 성탄(목) 12/25 · 금요 판에 '12/24(수) 8PM 워십나잇'
  const dc = (() => { const G = grid(); ['주일', '구분', '1부 예배', '2부 예배', '라이프라인 예배'].forEach((x, k) => G.set(col(1 + k) + '4', x));
    [['12/21', 5], ['12/25', 9], ['1/4', 13]].forEach(([d, r]) => { G.set('B' + r, d); ['안내위원', '헌금위원', '봉독위원', '광고위원'].forEach((x, k) => G.set('C' + (r + k), x)); G.set('E' + (r + 3), '목사' + r); });
    G.set('B10', '목 11:30'); G.set('I4', '헌금 위원'); G.set('H5', '금요예배'); G.set('H6', '12/19 7:30PM\n크리스마스 콘서트'); G.set('H7', '12/24(수) 8PM 워십나잇'); G.set('I7', '김하늬A');
    G.set('H9', '12/23(화) 극동방송 홀에서 진행되는 워십나잇은'); return G; })();
  const d1 = A.gsReadServe(dc.v, dc.mg, '2025-12');
  sc.eq('(59) 12월: 성탄 12/25 도 주일 판 그대로 · 다음 달 1/4 는 다음 해 · 날짜 아래 시각 줄은 무시', [[...new Set(d1.sun.map(x => x.date))], d1.sun.find(x => x.date === '2025-12-25' && x.svc === '2').cells['광고'], J(d1.warn)], [['2025-12-21', '2025-12-25', '2026-01-04'], ['목사9'], []]);
  sc.eq('(59) 12월 금요: 날짜 + 특별예배 이름 · 빈 줄 아래 안내 글은 안 읽음', d1.fri.map(f => [f.date, f.name]), [['2025-12-19', '7:30PM 크리스마스 콘서트'], ['2025-12-24', '8PM 워십나잇']]);

  // ── 못 찾으면 짐작하지 않고 알림
  sc.eq('(59) 엉뚱한 시트: 예배팀 · 예배위원 모두 경고(멈추지 않음) · 읽은 것 없음', [A.gsReadTeam([['아무', '표']], [], '2026-11').warn.length, A.gsReadServe([['아무', '표']], [], '2026-11').warn.length, A.gsReadTeam(null, null, '2026-11').sun.length], [2, 2, 0]);
  const odd = grid(); odd.set('B3', '주일예배'); odd.set('C4', '11/1'); odd.set('D4', '11/1'); odd.set('E4', '11/1'); odd.set('C5', '2부'); odd.set('D5', '성탄 예배'); odd.set('E5', '라이프라인'); odd.set('B6', '예배 인도'); odd.set('C6', '한바다'); odd.set('D6', '윤슬기');
  const o1 = A.gsReadTeam(odd.v, [], '2026-11');
  sc.eq("(59) 모르는 예배 칸('성탄 예배')은 짐작해 넣지 않고 알림 · 그 너머 칸은 그대로 읽음", [o1.sun.map(x => x.svc).join(), o1.warn.some(w => /성탄 예배' 칸은 읽지 않았습니다/.test(w))], ['2,LL', true]);

  // ── 두 달 합치기 · 한 줄 글
  const j = A.gsJoin([{ ym: '2026-11', sun: [{ date: '2026-11-29', svc: '2', cells: { a: ['가'] } }, { date: '2026-12-06', svc: '2', cells: { a: ['11월 탭'] } }], fri: [], roles: { sun: [{ k: 'a', label: '인도' }], fri: [] } },
    { ym: '2026-12', sun: [{ date: '2026-12-06', svc: '2', cells: { a: ['12월 탭'] } }, { date: '2026-12-06', svc: '1', relay: true, cells: {} }], fri: [{ date: '2026-12-04', name: '어웨이크', cells: {} }], roles: { sun: [{ k: 'a', label: '인도' }, { k: 'b', label: '싱어' }], fri: [] } }]);
  sc.eq('(59) 두 달 합치기: 같은 날은 그 날의 달 탭이 이김 · 날짜순 · 같은 날 1부 → 2부 · 역할 합침', [j.sun.map(x => x.date + x.svc + ':' + ((x.cells.a || [])[0] || '')).join(' '), j.fri.length, j.roles.sun.map(r => r.k).join()], ['2026-11-292:가 2026-12-061: 2026-12-062:12월 탭', 1, 'a,b']);
  sc.eq('(59) 한 줄 글: 역할 차례대로 · 중계면 앞에', [A.gsLine({ cells: { a: ['가', '나'] } }, [{ k: 'b', label: '싱어' }, { k: 'a', label: '인도' }]), A.gsLine({ relay: true, cells: { b: ['다'] } }, [{ k: 'b', label: '조명' }])], ['인도 가 나', '분당 중계 · 조명 다']);

  // ── 미리보기 탭(지어낸 이름)도 같은 규칙으로 읽힘
  const dm = ['bteam', 'bserve'].map(k => { const x = A.gsDemo(k, '2026-12'); return [A.gsTabInfo(x.title).ym, J(A.gsRead(k, x.values, x.merges, '2026-12').warn), A.gsCount(A.gsRead(k, x.values, x.merges, '2026-12'))]; });
  sc.eq('(59) 미리보기 탭 두 시트: 그 달 탭 이름 · 경고 없음 · 주일 · 금요 · 특별예배(12월) 수', dm, [['2026-12', [], '주일 4 · 금요 4 · 특별 3'], ['2026-12', [], '주일 4 · 금요 4 · 특별 3']]);

  // ── (60) 계정에 두기 (G2) — 지어낸 이름
  const RES = (sun, fri, tabs) => ({ tabs: tabs || [{ ym: '2026-11', title: '26년 11월 1117-1', ver: '1117-1' }, { ym: '2026-12', title: '', ver: '' }],
    parts: [{ tab: '26년 11월 1117-1', warn: ['가 줄을 못 찾았습니다'] }], joined: { sun, fri: fri || [], roles: { sun: [{ k: '예배인도', label: '예배 인도' }], fri: [] } } });
  const sunN = (n, ym) => Array.from({ length: n }, (_, i) => ({ date: (ym || '2026-11') + '-' + String(i + 1).padStart(2, '0'), svc: '2', relay: false, cells: { 예배인도: ['김가람'] } }));
  const p1 = A.gsPack(RES(sunN(4)), 1000);
  sc.eq('(60) 문서 모양: 판 · 읽은 때 · 칸 수 · 지문 · 탭 · 경고(탭 이름 붙임)', [p1.v, p1.at, p1.n, typeof p1.h, p1.tabs.length, p1.warn], [1, 1000, 4, 'string', 2, ['26년 11월 1117-1 — 가 줄을 못 찾았습니다']]);
  sc.eq('(60) 지문은 읽은 때와 상관없음 · 칸 이름 차례와도 상관없음(파이어베이스가 이름순으로 돌려줘도 같음)', [A.gsPack(RES(sunN(4)), 9999).h === p1.h, A.gsCanon({ b: 1, a: [{ y: 2, x: 1 }] }) === A.gsCanon({ a: [{ x: 1, y: 2 }], b: 1 })], [true, true]);
  sc.eq('(60) 이름이 하나라도 바뀌면 지문이 바뀜', A.gsPack(RES(sunN(4).map((e, i) => i === 2 ? Object.assign({}, e, { cells: { 예배인도: ['이나래'] } }) : e)), 1000).h === p1.h, false);
  const up = A.gsUnpack(J(p1));
  sc.eq('(60) 계정 → 화면: 그대로 돌아옴(joined · 탭 · 경고 · 지문)', [up.joined.sun.length, up.joined.sun[0].cells['예배인도'], up.tabs[0].ver, up.warn.length, up.h === p1.h, up.n], [4, ['김가람'], '1117-1', 1, true, 4]);
  sc.eq('(60) 모양이 틀린 문서는 버림(판 다름 · 지문 없음 · 빈 것)', [A.gsUnpack({ v: 2, h: 'x' }), A.gsUnpack({ v: 1 }), A.gsUnpack(null), A.gsUnpack('x')], [null, null, null, null]);
  const dirty = A.gsUnpack({ v: 1, h: 'x', at: 5, sun: [{ date: '2026-11-01', svc: '2', cells: { a: ['가'.repeat(50), 3, '', '나'], b: 'x', ['c'.repeat(60)]: ['다'] } }, { date: '11/8', svc: '2', cells: {} }, { date: '2026-11-08', svc: '9', cells: {} }, null],
    fri: [{ date: '2026-11-06', name: '이'.repeat(80), relay: 'yes', cells: {} }], roles: { sun: [{ k: 'a' }, { label: 'k없음' }], fri: 'x' }, warn: ['w', 3] });
  sc.eq('(60) 계정에서 온 것 다듬기: 긴 이름 자름 · 글 아닌 이름 · 틀린 날짜 · 모르는 예배 · 긴 칸 이름 · 줄 relay 는 참 거짓만', [dirty.joined.sun.length, dirty.joined.sun[0].cells.a.map(x => x.length), Object.keys(dirty.joined.sun[0].cells).map(k => k.length), dirty.joined.fri[0].name.length, dirty.joined.fri[0].relay, dirty.joined.roles.sun.map(r => r.label), dirty.joined.roles.fri, dirty.warn],
    [1, [20, 1], [1, 40], 40, false, ['a'], [], ['w']]);
  sc.eq('(60) 칸 수 상한(400) — 이상한 시트가 와도', A.gsPack(RES(Array.from({ length: 900 }, (_, i) => ({ date: '2026-11-01', svc: '2', cells: { a: ['가' + i] } }))), 1).sun.length, 400);
  // 올릴까
  const prev = A.gsUnpack(J(p1));
  sc.eq('(60) 처음(계정에 없음) → 올림 · 같으면 안 올림(same)', [A.gsSaveCheck(null, p1).ok, A.gsSaveCheck(prev, A.gsPack(RES(sunN(4)), 5000))], [true, { ok: false, same: true, why: '' }]);
  sc.eq('(60) 이번에 읽은 날이 하나도 없으면 계정 표를 그대로 둠 (빈 시트 · 탭 이름 바뀜)', [A.gsSaveCheck(prev, A.gsPack(RES([]), 1)).ok, /하나도 없어/.test(A.gsSaveCheck(prev, A.gsPack(RES([]), 1)).why)], [false, true]);
  sc.eq('(60) 같은 달 칸이 절반 넘게 줄면 멈춤(잘못 읽은 한 번이 교역자 화면을 비우지 않게) · 절반까지는 올림', [A.gsSaveCheck(prev, A.gsPack(RES(sunN(1)), 1)).ok, /11월 칸이 4 → 1/.test(A.gsSaveCheck(prev, A.gsPack(RES(sunN(1)), 1)).why), A.gsSaveCheck(prev, A.gsPack(RES(sunN(2)), 1)).ok], [false, true, true]);
  sc.eq('(60) 달이 넘어가 지난 달이 빠지는 것은 줄어듦이 아님(그 달을 이번에 안 읽었으므로)', A.gsSaveCheck(prev, A.gsPack(RES(sunN(1, '2026-12')), 1)).ok, true);
  sc.eq('(60) HB 가 그래도 올리기 → 올림 (같으면 그래도 안 씀)', [A.gsSaveCheck(prev, A.gsPack(RES([]), 1), true).ok, A.gsSaveCheck(prev, A.gsPack(RES(sunN(4)), 1), true).same], [true, true]);
  // 고른 파일 · 한 시간
  sc.eq('(60) 고른 파일: 구글 파일 id 꼴만 · 이름 자름 · 모르는 칸 버림', A.gsSrcNorm({ at: 3, bteam: { id: '1NvZ-abc_9', name: '가'.repeat(100) }, bserve: { id: 'a b/../x' }, zz: { id: 'q' } }), { at: 3, bteam: { id: '1NvZ-abc_9', name: '가'.repeat(80) } });
  sc.eq('(60) 이 기기 · 계정 중 나중에 고른 쪽 (같으면 이 기기 · 계정이 없어도)', [A.gsSrcPick({ at: 5, bteam: { id: 'L' } }, { at: 9, bteam: { id: 'C' } }).bteam.id, A.gsSrcPick({ at: 9, bteam: { id: 'L' } }, { at: 5, bteam: { id: 'C' } }).bteam.id, A.gsSrcPick({ bteam: { id: 'L' } }, null).bteam.id, A.gsSrcPick({}, { at: 1, bserve: { id: 'C' } }).bserve.id], ['C', 'L', 'L', 'C']);
  sc.eq('(60) 다시 읽을 때: 계정 표가 없거나 한 시간 넘음', [A.gsStale(null, 1e9), A.gsStale({ at: 1e9 - A.GS_STALE_MS + 1 }, 1e9), A.gsStale({ at: 1e9 - A.GS_STALE_MS - 1 }, 1e9), A.gsStale({ at: 0 }, 1e9)], [true, false, true, true]);

  // ── 화면 · 지킬 것 (코드에서)
  const gs = HTML.slice(HTML.indexOf("/* ---------- 구글 자료 (1121-G G1"), HTML.indexOf('/* ---------- 부산 주일 광고 (R12 C)'));
  sc.eq('(59) 읽기만: 구글에 쓰는 요청이 없음(method · update · append · batchUpdate · clear) · /off 안 부름', [/method\s*:/.test(gs), /values:(update|append|batchUpdate|clear)|:batchUpdate|\/values\/[^'"]*\?[^'"]*valueInputOption/.test(gs), /'\/off'/.test(gs)], [false, false, false]);
  // (60) G2: 계정에 쓰는 곳은 gs 칸 둘(고른 파일 · 읽은 표)뿐 — 책 · 교역자 칸 · update 없음
  const sets = gs.match(/\.(set|update|delete)\(/g) || [];
  sc.eq('(60) 계정에 쓰는 곳: gsRef(…).set 셋(src · 표 · 읽은 때) + 교역자용 원본 주소 link 트랜잭션 하나(1225-B)뿐 · collection(\'gs\') 밖으로 안 씀 · update/delete 없음', [sets.length, (gs.match(/gsRef\([^)]*\)\.set\(/g) || []).length, /\.update\(|\.delete\(/.test(gs.replace(/delete GS\.res\[[^\]]+\]/g, '')), /collection\('(staff|img|ext)'\)/.test(gs), /FB\.db\.collection\('rota'\)\.doc\([^)]*\)\.set\(/.test(gs)], [4, 3, false, false, false]);
  sc.eq('(60) HB 만 계정에 씀(owner) · 교역자는 표 둘 + 연락처(1123-T) · 원본 주소(link, 1225-B)만 듣고 src 는 안 들음', [/function gsCloudSrc\(o\) \{ if \(DEMO \|\| !FB\.user \|\| FB\.role !== 'owner'\) return;/.test(gs), /if \(!FB\.user \|\| FB\.role !== 'owner'\) \{ r\.saved = \{ state: 'off' \}; return; \}/.test(gs), /GS_SRC\.map\(x => x\.k\)\.concat\(\['phones'\], MT_SRC\.map\(x => x\.k\), \['attwhy', 'attnames', 'link'\], own \? \['src'\] : \[\]\)/.test(gs), /listenGs\(u\.uid, true\)/.test(HTML), /listenGs\(team, false\)/.test(HTML)], [true, true, true, true, true]);
  sc.eq('(60) 미리보기 시트 채우기는 시트 칸(bteam · bserve)으로 판단 — 고른 파일에 at 칸이 생겨도', /if \(DEMO && !GS_SRC\.some\(x => gsFiles\(\)\[x\.k\]\)\) lsSet\(GS_KEY/.test(gs) && !/Object\.keys\(gsFiles\(\)\)/.test(gs), true);
  sc.eq('(60) 견주기는 지문(h)끼리 — 계정 문서를 JSON.stringify 로 견주지 않음(1117-F)', /JSON\.stringify\(S\.gs|JSON\.stringify\(d\.data\(\)/.test(gs), false);
  sc.eq('(60) 로그아웃 · 계정 바뀜이면 표 · 읽은 것 · 자동 시각을 비움(남의 표를 들고 있지 않게)', /function stopListen\(\) \{[^\n]*'unsubG'[^\n]*S\.gs = \{\}; GS\.res = \{\}; GS\.autoAt = 0; ktReset\(\); \}/.test(HTML), true);   // ktReset = 카톡 글 프리셋도(1123-B B3)
  sc.eq('(59) 열쇠: 캘린더 · 심방 노트와 한 벌(/token 메일 아님) · 연결은 care:true(고른 파일만) · 돌아올 자리 ?g=src · 드라이브 전체 권한 없음', [/gfn\('\/token'\)/.test(gs), /gfn\('\/start', \{ ret: GS_RET, care: true \}\)/.test(gs), /GS_RET = 'https:\/\/sweeter\.my\/rotation\/\?g=src'/.test(gs), /auth\/drive['"\s]|drive\.readonly|spreadsheets['"]\s*\]/.test(HTML)], [true, true, true, false]);
  sc.eq('(59) 고르기 창: 심방 노트와 같은 공개 키 · 프로젝트 번호 · 시트만', [/GS_PICKER_KEY = 'AIzaSyAOLbBCajy6vF33xN1PQWk1qnU7VoynuC8'/.test(gs), /GS_PICKER_APP = '517626689480'/.test(gs), /ViewId\.SPREADSHEETS/.test(gs)], [true, true, true]);
  sc.eq('(59) HB 만: gsCan = 주인(owner) · 메뉴 개발 탭 단추 · 교역자 누름 목록에 없음', [/function gsCan\(\) \{ return \(DEMO && !VA\.on\) \|\| \(!!FB\.user && FB\.role === 'owner'\); \}/.test(gs), /gsCan\(\) \? dv\('gsopen', 'sheet', '구글 자료'/.test(HTML.slice(HTML.indexOf('function menuPage('), HTML.indexOf('function menuHead('))), /'gsopen'|'gsread'|'gsconnect'/.test(HTML.slice(HTML.indexOf('const STAFF_ACTS'), HTML.indexOf('const STAFF_ACTS') + 800))], [true, true, false]);
  sc.eq('(59) 고른 파일은 이 기기(미리보기는 다른 칸) + 계정 src · 읽은 표는 이 기기에 안 둠(GS.res)', [/GS_KEY = DEMO \? 'rota_demo_gsrc_v1' : 'rota_gsrc_v1'/.test(gs), /lsSet\(GS_KEY/.test(gs), !/lsSet\([^)]*GS\.res/.test(gs), /gsCloudSrc\(o\)/.test(gs)], [true, true, true, true]);
  sc.eq('(59) 판: 판 목록에 gsrc · 돌아오면(?g=src) 구글 자료 판을 다시 엶 · 읽은 것 보기', [/gsrc: paneGsrc/.test(HTML), /const src = q\.get\('g'\) === 'src'/.test(HTML) && /gsOpen\(\); \} \}, 500\); return; \}/.test(HTML), /읽은 것 보기/.test(gs)], [true, true, true]);
}

// (61) 1121-G G3 · G3b — 계정 표를 화면에 (HB 11/21). 이름은 모두 지어낸 것.
{
  const R = (k, label) => ({ k, label });
  const team = { sun: [
      { date: '2026-11-15', svc: '1', relay: false, cells: { 예배인도: ['김가람'] } },
      { date: '2026-11-22', svc: '2', relay: false, cells: { 예배인도: ['김가람'], 싱어1: ['이나래'], 봉독: ['박다온'], 교역자: ['최목사'], 토요모임: ['기도회', '곡연습'] } },
      { date: '2026-11-22', svc: '1', relay: true, cells: { 조명: ['정마루'] } },
      { date: '2026-11-29', svc: '2', relay: false, cells: { 예배인도: ['김가람'], 드럼: ['정마루'] } }],
    fri: [{ date: '2026-11-20', name: '인카운터', relay: false, cells: { 예배인도: ['최목사'], 어쿠스틱: ['최목사'] } }],
    roles: { sun: [R('예배인도', '예배 인도'), R('싱어1', '싱어1'), R('메인건반', '메인 건반'), R('조명', '조명'), R('드럼', '드럼'), R('봉독', '봉독'), R('교역자', '교역자'), R('토요모임', '토요모임')], fri: [R('예배인도', '예배 인도'), R('어쿠스틱', '어쿠스틱')] } };
  const serve = { sun: [
      { date: '2026-11-22', svc: '2', relay: false, cells: { 안내: ['한별'], 헌금: ['오아라', '윤자람'], 봉독: ['박다온'], 광고: ['최목사'] } },
      { date: '2026-11-22', svc: '1', relay: false, cells: { 광고: ['최목사'] } }],
    fri: [{ date: '2026-11-20', name: '', relay: false, cells: { 헌금: ['오아라'] } }],
    roles: { sun: [R('안내', '안내'), R('헌금', '헌금'), R('봉독', '봉독'), R('광고', '광고')], fri: [R('헌금', '헌금'), R('안내', '안내')] } };
  const before = JSON.stringify([team, serve]);

  // ── G3 한 부산 주
  const wk = A.gsWeek(team, serve, '2026-11-22');
  sc.eq('(61) 한 부산 주 = 월 ~ 주일: 시간 차례 금요(인카운터) · 1부 · 2부(HB 11/23) · 두 시트가 예배마다 나란히 · 중계 표시',
    J(wk.map(x => [x.id, x.label, x.relay, !!x.team, !!x.serve])),
    [['fri|2026-11-20|', '인카운터', false, true, true], ['sun|2026-11-22|1', '1부', true, true, true], ['sun|2026-11-22|2', '2부', false, true, true]]);
  sc.eq('(61) 다른 주는 안 섞임 · 금요 이름이 없으면 예배팀 이름을 씀(예배위원은 비어 옴)', [A.gsWeek(team, serve, '2026-11-15').map(x => x.id), wk[0].name], [['sun|2026-11-15|1'], '인카운터']);
  const xmas = A.gsWeek({ sun: [], fri: [{ date: '2026-12-24', name: '8PM 워십나잇', cells: {} }], roles: {} }, { sun: [{ date: '2026-12-25', svc: '2', cells: { 안내: ['한별'] } }, { date: '2026-12-27', svc: '2', cells: {} }], fri: [], roles: {} }, '2026-12-27');
  sc.eq('(61) 특별예배: 성탄 전야(목) · 성탄(금) 2부가 그 주일(12/27) 부산 주에 날짜를 달고 붙음', J(xmas.map(x => x.label)), ['8PM 워십나잇', '12/25 2부', '2부']);
  sc.eq('(61) 처음 고를 예배 = 그 주일 2부 (중계면 건너뜀) · 없으면 맨 앞', [A.gsMain(wk, '2026-11-22').id, A.gsMain(A.gsWeek(team, null, '2026-11-15'), '2026-11-15').id, A.gsMain([], 'x')], ['sun|2026-11-22|2', 'sun|2026-11-15|1', null]);
  sc.eq('(61) 카드 한 줄: 예배 인도 · 봉독(예배위원 먼저) · 읽은 게 없으면 빈 글', [A.gsSum(team, serve, '2026-11-22'), A.gsSum(team, null, '2026-11-29'), A.gsSum(null, null, '2026-11-22'), A.gsSum(team, serve, '2026-12-06')], ['예배 인도 김가람 · 합독 박다온', '예배 인도 김가람', '', '']);
  sc.eq('(61) 계정 문서 꼴(gsUnpack — joined 안)도 그대로 읽힘', A.gsSum(A.gsUnpack(A.gsPack({ joined: team }, 1)), A.gsUnpack(A.gsPack({ joined: serve }, 1)), '2026-11-22'), '예배 인도 김가람 · 합독 박다온');

  // ── 내 일정: 이름 열쇠 · 맡은 역할
  const book = { people: [{ id: 'p1', name: '최목사', alias: ['최 목사'] }, { id: 'p2', name: '김가람' }, { id: 'p3', name: '김 가람' }, { id: 'p4', name: '정마루', del: true }, { id: 'p5', name: '정마루' }] };
  sc.eq('(61) 이름 열쇠: 이름 + 다른 이름(띄어쓰기 없이) · 같은 이름이 둘이면 잇지 않음 · 지운 사람은 안 셈', [A.gsKeys(book, 'p1'), A.gsKeys(book, 'p2'), A.gsKeys(book, 'p5'), A.gsKeys(book, 'zz')], [['최목사'], [], ['정마루'], []]);
  sc.eq('(61) 내 일정: 날마다 한 줄 · 같은 역할 예배는 모음(2부 · 1부 광고) · 교역자 줄 · 토요모임은 뺌 · 기간 밖 안 넣음',
    J(A.gsMine(team, serve, ['최 목사'], '2026-11-16', '2026-11-30')),
    [{ date: '2026-11-20', sun: '2026-11-22', items: [{ whats: ['인카운터'], roles: ['예배 인도', '어쿠스틱'] }] }, { date: '2026-11-22', sun: '2026-11-22', items: [{ whats: ['2부', '1부'], roles: ['광고'] }] }]);
  sc.eq('(61) 내 일정: 표시가 붙은 이름(김가람A)은 안 이음 · 열쇠가 없으면 빈 목록', [A.gsMine({ sun: [{ date: '2026-11-22', svc: '2', cells: { 싱어1: ['김가람A'] } }], fri: [], roles: {} }, null, ['김가람'], '2026-11-01', '2026-11-30').length, A.gsMine(team, serve, [], '2026-11-01', '2026-11-30').length], [0, 0]);

  // ── G3b 월간
  sc.eq('(61) 그 달 알약: 2부 · 1부 · 금요(있는 것만, 2부가 먼저) · 읽은 게 없는 달은 없음', [A.gsModes(team, '2026-11'), A.gsModes(serve, '2026-11'), A.gsModes(team, '2026-12'), A.gsModes(null, '2026-11')], [['2', '1', 'fri'], ['2', '1', 'fri'], [], []]);
  const t2 = A.gsMonthTeam(team, '2026-11', '2');
  sc.eq('(61) 예배팀 2부: 열 = 주 · 그 달 내내 빈 역할 숨김(메인 건반 · 조명)', [t2.cols.map(c => c.label), t2.rows.map(r => r.label), J(t2.rows[0].cells)], [['11/22', '11/29'], ['예배 인도', '싱어1', '드럼', '합독', '교역자', '토요모임'], [['김가람'], ['김가람']]]);
  const t1 = A.gsMonthTeam(team, '2026-11', '1');
  sc.eq('(61) 예배팀 1부: 중계 주는 맨 위 빈 줄을 접음(fold) · 아닌 주는 0', J(t1.cols.map(c => [c.label, c.relay, c.fold, c.sun])), [['11/15', false, 0, '2026-11-15'], ['11/22', true, 1, '2026-11-22']]);
  const allRelay = A.gsMonthTeam({ sun: [{ date: '2026-11-22', svc: 'LL', relay: true, cells: {} }, { date: '2026-11-29', svc: 'LL', relay: false, cells: { 자막: ['한별'] } }], fri: [], roles: { sun: [R('예배인도', '예배 인도'), R('자막', '자막')] } }, '2026-11', 'LL');
  sc.eq('(61) 온통 빈 중계 주는 보이는 줄 전부를 한 칸으로', J(allRelay.cols.map(c => c.fold)), [1, 0]);
  const tf = A.gsMonthTeam(team, '2026-11', 'fri');
  sc.eq('(61) 예배팀 금요: 열 = 금요예배(이름) · 금요 역할 줄 · 그 금요일이 붙는 주일', [J(tf.cols.map(c => [c.label, c.name, c.sun])), tf.rows.map(r => r.label)], [[['11/20', '인카운터', '2026-11-22']], ['예배 인도', '어쿠스틱']]);
  const s2 = A.gsMonthServe(serve, '2026-11', '2'), s1 = A.gsMonthServe(serve, '2026-11', '1');
  sc.eq('(61) 예배위원: 줄 = 주일 · 열 = 안내 · 헌금 · 봉독 · 광고(그 달 빈 열은 숨김)', [s2.cols.map(c => c.label), J(s2.rows.map(r => [r.label, r.cells])), s1.cols.map(c => c.label)],
    [['안내', '헌금', '합독', '광고'], [['11/22', [['한별'], ['오아라', '윤자람'], ['박다온'], ['최목사']]]], ['광고']]);
  sc.eq('(61) 예배위원 금요: 열 = 헌금(빈 안내 열은 숨김)', J(A.gsMonthServe(serve, '2026-11', 'fri')), { cols: [{ k: '헌금', label: '헌금' }], rows: [{ date: '2026-11-20', sun: '2026-11-22', label: '11/20', name: '', relay: false, cells: [['오아라']] }] });
  const pp = A.gsPeople(team, serve, '2026-11');
  sc.eq('(61) 사람별 횟수: 역할마다 합침 · 두 시트 함께 · 같은 날 같은 예배 같은 역할은 한 번(봉독 박다온) · 토요모임 안 셈 · 많은 순',
    [J(pp[0]), J(pp.find(p => p.name === '김가람')), pp.find(p => p.name === '박다온').n, pp.some(p => p.name === '기도회')],
    [{ name: '최목사', n: 5, parts: [{ t: '광고', n: 2 }, { t: '교역자', n: 1 }, { t: '어쿠스틱', n: 1 }, { t: '예배 인도', n: 1 }] },
     { name: '김가람', n: 3, parts: [{ t: '예배 인도', n: 3 }] }, 1, false]);
  sc.eq('(61) 다른 달은 안 셈', A.gsPeople(team, serve, '2026-12').length, 0);
  sc.eq('(61) 읽기만: 넣은 표를 고치지 않음', JSON.stringify([team, serve]), before);
  // 미리보기 표(gsDemo)로도 한 바퀴 — 시트 읽기 → 계정 꼴 → 화면 모양
  { const ym = '2026-11', T = A.gsUnpack(A.gsPack({ joined: A.gsJoin([Object.assign(A.gsRead('bteam', A.gsDemo('bteam', ym).values, A.gsDemo('bteam', ym).merges, ym), {})]) }, 1)),
      V = A.gsUnpack(A.gsPack({ joined: A.gsJoin([A.gsRead('bserve', A.gsDemo('bserve', ym).values, A.gsDemo('bserve', ym).merges, ym)]) }, 1));
    sc.eq('(61) 미리보기 표: 첫 주일 요약 · 월간 예배팀 2부 열 수 = 주일 수 · 1부가 온통 중계면 빈 줄(인도 · 싱어)은 숨고 머리에 중계 · 예배위원 광고 열',
      [/^예배 인도 김\S+ · 합독 김\S+$/.test(A.gsSum(T, V, '2026-11-01')), A.gsMonthTeam(T, ym, '2').cols.length, A.gsMonthTeam(T, ym, '1').cols.every(c => c.relay) && A.gsMonthTeam(T, ym, '1').rows.every(r => !/예배 인도|싱어/.test(r.label)), A.gsMonthServe(V, ym, '2').cols.map(c => c.label).includes('광고')],
      [true, 5, true, true]); }

  // ── 화면 · 지킬 것 (코드에서)
  const ui = HTML.slice(HTML.indexOf('/* ---------- 구글 자료 보이기 (1121-G G3'), HTML.indexOf('/* ---------- 부산 주일 광고 (R12 C)'));
  sc.eq('(61) 화면 구역이 있음 · 계정 · 시트 · 책에 안 씀(set · update · delete · fetch · saveBook 없음)', [ui.length > 1000, /\.(set|update|delete)\(|fetch\(|saveBook|cloudSave|gsStore|gsApi/.test(ui)], [true, false]);
  sc.eq('(61) 월간 보기 둘을 VIEWS 에 · 첫 화면에도', [/bteam: \{ name: '부산 예배팀'/.test(HTML), /bserve: \{ name: '부산 예배위원'/.test(HTML), A.HOMES.includes('month:bteam') && A.HOMES.includes('month:bserve')], [true, true, true]);
  sc.eq('(61) 사람별은 HB 만(교역자에게 알약이 없음) · 교역자도 예배 순서 · 알약은 누름', [/const gsCntOk = \(\) => !isStaff\(\);/.test(ui), /ms\.length && gsCntOk\(\) \? \['cnt'\]/.test(ui), /'gsweek', 'gsback'(, '\w+')*\]\);/.test(HTML), /d\.gsv \|\| d\.gsm/.test(HTML), /\(d\.act === 'ads' \|\| d\.act === 'gsweek'\) && !S\.pane\.edit/.test(HTML)], [true, true, true, true, true]);
  sc.eq('(61) 카드 · 부산 일정 판 · 내 일정 · 주 머리에서 예배 순서 판으로', [/row\('예배 섬김', gsSumSpan\(v\), true\)/.test(HTML), /\$\{gsSumLine\(v\)\}/.test(HTML), /\$\{gsVisitSec\(v\)\}/.test(HTML), /gsMine\(gsData\('bteam'\), gsData\('bserve'\), gsKeys\(S\.book, me\.id\), from, to\)/.test(HTML), /data-act="gsweek" data-sun="\$\{sun\}"><b>\$\{label\}/.test(ui), /gsweek: paneGsWeek/.test(HTML)], [true, true, true, true, true, true]);
  sc.eq('(61) 미리보기는 gsDemo 표 · 실제는 계정 표(S.gs)만', [/if \(!DEMO\) return \(S\.gs && S\.gs\[k\]\) \|\| null;/.test(ui), /gsDemo\(x\.k, m\)/.test(ui)], [true, true]);
}


// (62) 1121-G G4 — 시트와 맞춰 보기 (HB 결정 ③ 가). 이름은 모두 지어낸 것. 오늘 = 2026-11-16(월)
{
  const TD = '2026-11-16', R = (k, label) => ({ k, label });
  const mkb = () => A.normBook({ people: [
      { id: 'pA', name: '나가람', roles: ['busan'] }, { id: 'pB', name: '오다온', alias: ['오목사'], roles: ['busan'] }, { id: 'pC', name: '한별', kind: 'lay', roles: ['lead'] },
      { id: 'pD', name: '정마루' }, { id: 'pE', name: '정 마루' }, { id: 'pF', name: '서하늘', roles: ['busan'] }],
    visits: [
      { id: 'v|2026-11-15', who: ['pA'], days: '토일', at: 1 },
      { id: 'v|2026-11-22', who: ['pA'], days: '금토일', lead: { fri: { m: 'staff' }, sun: { m: 'staff' }, ll: { m: 'relay' } }, at: 1 },
      { id: 'v|2026-11-29', who: ['pA'], days: '토일', lead: { sun: { m: 'staff' } }, at: 1 }] });
  const team = { sun: [
      { date: '2026-11-15', svc: '2', relay: false, cells: { 교역자: ['서하늘'] } },   // 지난 주 — 견주지 않음
      { date: '2026-11-22', svc: '2', relay: false, cells: { 예배인도: ['한별'], 교역자: ['나가람'] } },
      { date: '2026-11-22', svc: '1', relay: true, cells: {} },
      { date: '2026-11-22', svc: 'LL', relay: false, cells: { 싱어1: ['이나래'] } },
      { date: '2026-11-29', svc: '2', relay: true, cells: { 교역자: ['오목사'] } },
      { date: '2026-12-06', svc: '2', relay: false, cells: { 교역자: ['서하늘', '목사'] } },
      { date: '2026-12-13', svc: '2', relay: false, cells: { 교역자: ['정마루'] } },
      { date: '2026-12-20', svc: '2', relay: false, cells: { 교역자: ['서하늘'] } }],
    fri: [
      { date: '2026-11-20', name: '인카운터', relay: false, cells: { 예배인도: ['나가람'] } },
      { date: '2026-11-27', name: '워십나잇', relay: true, cells: {} },   // 넷째 금요일 — 앱에 금요 인도 칸이 없음
      { date: '2026-12-04', name: '어웨이크', relay: true, cells: {} }],
    roles: { sun: [R('예배인도', '예배 인도'), R('싱어1', '싱어1'), R('교역자', '교역자')], fri: [R('예배인도', '예배 인도')] } };
  const serve = { sun: [
      { date: '2026-11-22', svc: '2', relay: false, cells: { 광고: ['나가람'] } },
      { date: '2026-11-29', svc: '2', relay: false, cells: { 광고: ['오다온'] } },
      { date: '2026-11-29', svc: '1', relay: false, cells: { 광고: ['오다온'] } },
      { date: '2026-12-06', svc: '2', relay: false, cells: { 광고: ['서하늘'] } },
      { date: '2026-12-20', svc: '2', relay: false, cells: { 광고: ['나가람'] } }], fri: [], roles: { sun: [R('광고', '광고')], fri: [] } };

  // ── 이름 맞추기 (gsKeys 와 같은 규칙)
  const b0 = mkb(), map = A.gsWhoMap(b0);
  sc.eq('(62) 이름 맞추기: 이름 · 다른 이름(띄어쓰기 없이) · 같은 이름 둘(정마루)은 안 이음 · 호칭이 붙어도(나가람목사) · 짧은 것(박목사)은 못 찾음',
    [A.gsPid(map, '나 가람'), A.gsPid(map, '오목사'), A.gsPid(map, '정마루'), A.gsPid(map, '나가람목사'), A.gsPid(map, '박목사'), A.gsPid(map, '')], ['pA', 'pB', '', 'pA', '', '']);

  // ── 어긋난 곳
  const before = JSON.stringify(b0), D = A.gsDiff(b0, team, serve, TD, '2026-12-31');
  sc.eq('(62) 어긋난 곳: 날짜순 · 지난 주 · 같은 곳 · 넷째 금요일 · 부산 일정 없는 금요일은 없음',
    D.map(x => x.id), ['lead|ll|2026-11-22', 'lead|sun|2026-11-29', 'who|2026-11-29', 'who|2026-12-06', 'who|2026-12-13', 'who|2026-12-20']);
  const by = id => D.find(x => x.id === id);
  sc.eq('(62) 교역자: 두 시트(오목사 = 오다온의 다른 이름)가 같고 앱과 다름 → 반영 = 그 부산 일정의 교역자를 바꿈',
    J([by('who|2026-11-29').app, by('who|2026-11-29').sheet, by('who|2026-11-29').want, by('who|2026-11-29').fix, by('who|2026-11-29').label]),
    ['나가람', [{ label: '예배팀 교역자', text: '오목사' }, { label: '예배위원 광고', text: '오다온' }], '오다온', { visit: 'v|2026-11-29', who: ['pB'] }, '부산 교역자']);
  sc.eq('(62) 교역자: 부산 일정이 없는 주 → 반영 = 새 부산 일정 · 홀로 적힌 호칭(목사)은 이름이 아님',
    J([by('who|2026-12-06').app, by('who|2026-12-06').sheet[0].text, by('who|2026-12-06').want, by('who|2026-12-06').fix]), ['부산 일정 없음', '서하늘', '새 부산 일정 · 서하늘', { visit: 'v|2026-12-06', make: true, who: ['pF'] }]);
  sc.eq('(62) 못 이은 이름 · 두 시트가 다름 → 반영 없이 까닭만', [by('who|2026-12-13').fix, /'정마루'.*다른 이름/s.test(by('who|2026-12-13').why), by('who|2026-12-20').fix, /두 시트/.test(by('who|2026-12-20').why)], [null, true, null, true]);
  sc.eq('(62) 주일 2부 판교중계 ↔ 앱 교역자 인도 → 반영 = 중계', J([by('lead|sun|2026-11-29').app, by('lead|sun|2026-11-29').sheet, by('lead|sun|2026-11-29').fix, by('lead|sun|2026-11-29').want]),
    ['교역자 인도(나가람)', [{ label: '예배팀 2부', text: '판교중계' }], { visit: 'v|2026-11-29', svc: 'sun', lead: { m: 'relay' } }, '중계']);
  sc.eq('(62) LL: 앱은 중계 · 시트는 사람이 적힘 → 반영 = 비움(이름은 주일에 견주지 않음) · 까닭 한 줄', J([by('lead|ll|2026-11-22').app, by('lead|ll|2026-11-22').fix, by('lead|ll|2026-11-22').want, /중계가 아니어서/.test(by('lead|ll|2026-11-22').why)]),
    ['중계', { visit: 'v|2026-11-22', svc: 'll', lead: null }, '비움', true]);
  sc.eq('(62) 읽기만: 견주기는 책도 표도 고치지 않음', [JSON.stringify(b0), A.gsDiff(b0, null, null, TD, '2026-12-31').length], [before, 0]);

  // ── 금요 인도 갈래
  const fri = (cells, relay, lead, days) => { const b = mkb(); const v = b.visits.find(x => x.id === 'v|2026-11-22'); A.put(b, 'visits', Object.assign({}, v, { lead: Object.assign({}, v.lead, { fri: lead }), days: days || v.days }), 'u', 2);
    return [b, A.gsDiff(b, { sun: [], fri: [{ date: '2026-11-20', name: '인카운터', relay, cells }], roles: {} }, null, TD, '2026-12-31')]; };
  sc.eq('(62) 금요: 성도 인도자(한별)면 같음 · 앱 비움이면 반영 = 그분 · 이름 = ENCOUNTER 예배 인도',
    [fri({ 예배인도: ['한별'] }, false, { m: 'lay', p: 'pC' })[1].length, J(fri({ 예배인도: ['한별'] }, false, null)[1].map(x => [x.label, x.app, x.fix.lead, x.want]))], [0, [['ENCOUNTER 예배 인도', '비움', { m: 'lay', p: 'pC' }, '한별 인도']]]);
  sc.eq('(62) 금요: 판교중계 ↔ 교역자 인도 → 반영 = 중계 · 못 이은 이름은 까닭만(앱이 중계면 비움으로)',
    J([fri({}, true, { m: 'staff' })[1].map(x => x.fix.lead), fri({ 예배인도: ['도담'] }, false, { m: 'staff' })[1].map(x => [x.fix, /'도담'/.test(x.why)]), fri({ 예배인도: ['도담'] }, false, { m: 'relay' })[1].map(x => x.fix.lead)]),
    [[{ m: 'relay' }], [[null, true]], [null]]);
  sc.eq('(62) 금요: 그 부산 일정 교역자가 아닌 분 · 인도자 여럿은 까닭만', fri({ 예배인도: ['서하늘'] }, false, null)[1].map(x => [x.fix, /교역자도 성도 인도자도 아닙니다/.test(x.why)]), [[null, true]]);
  const [bf, df] = fri({ 예배인도: ['나가람'] }, false, null, '토일');
  sc.eq('(62) 금요: 교역자 인도인데 금요일에 안 머묾 → 반영이 금요일을 머무는 날에 더함', J([df[0].fix, df[0].want]), [{ visit: 'v|2026-11-22', svc: 'fri', lead: { m: 'staff' }, addDay: '금' }, '교역자 인도(나가람) · 머무는 날에 금 더함']);
  sc.eq('(62) 반영: 그 칸 + 요일만 바뀜 · 다시 견주면 사라짐', (() => { A.gsFix(bf, df[0].fix, 'u', 9); const v = bf.visits.find(x => x.id === 'v|2026-11-22');
    return J([v.days, v.lead, v.who, A.gsDiff(bf, { sun: [], fri: [{ date: '2026-11-20', name: '', relay: false, cells: { 예배인도: ['나가람'] } }], roles: {} }, null, TD, '2026-12-31').length]); })(),
    ['금토일', { fri: { m: 'staff' }, sun: { m: 'staff' }, ll: { m: 'relay' } }, ['pA'], 0]);

  // ── 앱에 반영 (누를 때만)
  const b1 = mkb();
  sc.eq('(62) 반영: 교역자 · 중계 · 비움 · 새 부산 일정 — 한 칸씩 · 다른 칸(숙소 · 다른 인도)은 그대로',
    (() => { const ok = ['who|2026-11-29', 'lead|sun|2026-11-29', 'lead|ll|2026-11-22', 'who|2026-12-06'].map(id => A.gsFix(b1, by(id).fix, 'u', 10));
      const v = id => J(b1.visits.find(x => x.id === id));
      return [ok, v('v|2026-11-29').who, v('v|2026-11-29').lead, v('v|2026-11-22').lead, v('v|2026-11-22').who, J([v('v|2026-12-06').who, v('v|2026-12-06').days, v('v|2026-12-06').at])]; })(),
    [[true, true, true, true], ['pB'], { sun: { m: 'relay' } }, { fri: { m: 'staff' }, sun: { m: 'staff' } }, ['pA'], [['pF'], '', 10]]);
  const D1 = A.gsDiff(b1, team, serve, TD, '2026-12-31');
  sc.eq('(62) 반영 뒤 다시 견주면 그 줄은 사라짐 · 새 부산 일정의 금요(어웨이크 판교중계)가 새로 견줘짐', D1.map(x => x.id), ['lead|fri|2026-12-04', 'who|2026-12-13', 'who|2026-12-20']);
  sc.eq('(62) 같은 반영을 또 누르면 안 바뀜 · 반영할 것 없는 줄(null) · 모르는 일정은 false', [A.gsFix(b1, by('who|2026-11-29').fix, 'u', 11), A.gsFix(b1, by('lead|ll|2026-11-22').fix, 'u', 11), A.gsFix(b1, null, 'u', 11), A.gsFix(b1, { visit: 'v|2027-01-03', svc: 'sun', lead: { m: 'relay' } }, 'u', 11), A.gsFix(b1, { visit: 'v|2027-01-03', who: ['pA'] }, 'u', 11)], [false, false, false, false, false]);

  // ── 넘기기 열쇠 · 알림 판
  const k1 = by('who|2026-12-13').key, k2 = A.gsDiff(b0, Object.assign({}, team, { sun: team.sun.map(e => e.date === '2026-12-13' ? Object.assign({}, e, { cells: { 교역자: ['정 마루', '나가람'] } }) : e) }), serve, TD, '2026-12-31').find(x => x.id === 'who|2026-12-13').key;
  sc.eq('(62) 넘기기 열쇠: 자리 + 지문(이름이 안 듦) · 시트 값이 바뀌면 다른 열쇠', [/^who\|2026-12-13\|[0-9a-f]{8}-[0-9a-z]+$/.test(k1), k1 !== k2, /정마루|서하늘/.test(D.map(x => x.key).join())], [true, true, false]);
  const al = (o) => A.alertsOf(b0, TD, o).items.filter(x => x.kind === 'gs');
  sc.eq('(62) 알림 판: 확인 갈래에 한 줄씩 · 넘긴 줄은 빠짐 · 표가 없으면 없음',
    [al({ gs: { team, serve } }).length, J(al({ gs: { team, serve } })[0]), al({ gs: { team, serve, skip: [k1] } }).map(x => x.to.gs).includes('who|2026-12-13'), al({ gs: { team: null, serve: null } }).length, al({}).length],
    [6, { cat: 'chk', kind: 'gs', date: '2026-11-22', t: '', main: '라이프라인 중계 — 앱과 구글 시트가 다릅니다', sub: "앱: 중계 · 예배팀 라이프라인 시트: 중계 아님 · '앱에 반영' 을 누르면 앱 값이 바뀝니다: 비움 (시트가 중계가 아니어서 인도를 비워 둡니다)", go: '시트와 맞춰 보기', to: { gs: 'lead|ll|2026-11-22' }, dd: 6 }, false, 0, 0]);
  sc.eq('(62) 알림 판: 교역자 화면에는 없음 · 부산 기간(endB) 밖은 없음', [al({ gs: { team, serve }, staff: 'pA' }).length, al({ gs: { team, serve }, endB: '2026-11-30' }).length], [0, 3]);
  sc.eq('(62) 넘긴 줄(ui.gsk): HB 만 · 꼴이 맞는 것만 · 겹치면 한 번 · 없으면 칸도 없음 · 나중 것 60개',
    [J(A.normUi({ gsk: ['who|2026-12-13|0a1b2c3d-1x', 'bad key!', 'who|2026-12-13|0a1b2c3d-1x'] }).gsk), 'gsk' in A.normUi({ gsk: ['a|b'] }, true), 'gsk' in A.normUi({}), A.gsSkipNorm(Array.from({ length: 70 }, (_, i) => 'k' + i)).length, A.gsSkipNorm(Array.from({ length: 70 }, (_, i) => 'k' + i))[0]],
    [['who|2026-12-13|0a1b2c3d-1x'], false, false, 60, 'k10']);

  // ── 화면 · 지킬 것 (코드에서)
  const ui = HTML.slice(HTML.indexOf('/* ---------- 시트와 맞춰 보기 (1121-G G4'), HTML.indexOf('/* ---------- 구글 자료 보이기 (1121-G G3'));
  sc.eq('(62) 화면 구역: 반영은 누른 줄 하나만(gsFix → saveBook) · 시트(fetch · gsApi)에 안 씀 · 계정은 ui(saveUi)로만',
    [ui.length > 1000, (HTML.match(/gsFix\(/g) || []).length /* 정의 · 화면 설명 한 줄 · 부르는 곳 하나 */, /gsFix\(S\.book, x\.fix, byNow\(\), Date\.now\(\)\)/.test(ui), /fetch\(|gsApi|gsStore|\.set\(|\.update\(/.test(ui.replace('tx.set(ref, { v: 1, at: Date.now(), f: n.f })', '')) /* 교역자용 원본 주소 한 곳만(1225-B) */, /saveUi\(\{ gsk/.test(ui)], [true, 3, true, false, true]);
  sc.eq('(62) HB 만: 판은 gsCan · 교역자 누름(staffOk)에 반영 · 넘기기 없음 · 알림 판에 표를 넘김',
    [/function gsChkOk\(\) \{ return gsCan\(\) && !isStaff\(\); \}/.test(ui), /'gsfix'|'gsskip'|d\.gsfix|d\.gsskip/.test(HTML.slice(HTML.indexOf('const STAFF_ACTS'), HTML.indexOf('function staffNoMsg'))), /gs: isStaff\(\) \? null : \{ team: gsData\('bteam'\), serve: gsData\('bserve'\), skip: UIS\.ui\.gsk \|\| \[\] \}/.test(HTML), /if \(t\.gs\) return gsChkOpen\(t\.gs\);/.test(HTML)],
    [true, false, true, true]);
}


// (63) 1123-B B1 — 예배 순서 판 '사람별' (HB 11/23). 이름은 모두 지어낸 것.
{
  const R = (k, label) => ({ k, label });
  const team = { sun: [
      { date: '2026-11-29', svc: '2', relay: false, cells: { 예배인도: ['한별'], 드럼: ['정 마루'], 봉독: ['고은결'], 토요모임: ['기도회'] } },
      { date: '2026-11-29', svc: '1', relay: true, cells: {} },
      { date: '2026-11-22', svc: '2', relay: false, cells: { 예배인도: ['다른주'] } }],
    fri: [{ date: '2026-11-27', name: '인카운터', relay: false, cells: { 예배인도: ['이목사'], 드럼: ['정마루'] } }],
    roles: { sun: [R('예배인도', '예배 인도'), R('드럼', '드럼'), R('봉독', '봉독'), R('토요모임', '토요모임')], fri: [R('예배인도', '예배 인도'), R('드럼', '드럼')] } };
  const serve = { sun: [
      { date: '2026-11-29', svc: '2', relay: false, cells: { 헌금: ['박새봄', '김라온'], 봉독: ['고은결'], 광고: ['이목사'] } },
      { date: '2026-11-29', svc: '1', relay: false, cells: { 헌금: ['김라온'] } },
      { date: '2026-11-29', svc: 'LL', relay: false, cells: { 안내: ['박새봄'] } }],
    fri: [], roles: { sun: [R('안내', '안내'), R('헌금', '헌금'), R('봉독', '봉독'), R('광고', '광고')], fri: [] } };
  const before = JSON.stringify([team, serve]), P = A.gsWeekPeople(team, serve, '2026-11-29'), by = n => P.find(x => x.name === n);
  sc.eq('(63) 이름순(ㄱㄴㄷ) · 글자는 먼저 본 대로(금요 정마루) · 그 주만 · 토요모임 글(기도회)은 사람이 아님', P.map(x => x.name), ['고은결', '김라온', '박새봄', '이목사', '정마루', '한별']);
  sc.eq('(63) 같은 역할 예배는 모음(2부 · 1부 헌금) · 띄어쓰기만 다른 이름은 한 분(금요 · 2부 드럼)', [A.gsPartsText(by('김라온').parts), A.gsPartsText(by('정마루').parts), by('정마루').n], ['1부 · 2부 헌금', '인카운터 · 2부 드럼', 2]);
  sc.eq('(63) 예배팀 봉독 = 예배위원 봉독은 한 번 · 예배마다 다른 역할은 따로(2부 헌금 · 라이프라인 안내)', [A.gsPartsText(by('고은결').parts), A.gsPartsText(by('박새봄').parts), A.gsPartsText(by('이목사').parts)], ['2부 합독', '2부 헌금 / 라이프라인 안내', '인카운터 예배 인도 / 2부 광고']);
  sc.eq('(63) 한 줄 글: 예배 묶음은 / · 한 예배의 여러 역할은 쉼표(어느 예배 역할인지 안 헷갈리게)', A.gsPartsText([{ whats: ['어웨이크', '1부'], roles: ['헌금'] }, { whats: ['2부'], roles: ['싱어2', '봉독'] }]), '어웨이크 · 1부 헌금 / 2부 싱어2, 봉독');
  sc.eq('(63) 표가 없으면 빈 목록 · 읽기만(표를 고치지 않음)', [A.gsWeekPeople(null, null, '2026-11-29').length, JSON.stringify([team, serve])], [0, before]);
  sc.eq('(63) 판: 예배별 · 사람별 알약(교역자도 누름)', [/data-gsview="\$\{k\}"/.test(HTML) && /\['ppl', '사람별'/.test(HTML), /d\.gsv \|\| d\.gsm \|\| d\.gsview/.test(HTML), /gsWeekPeople\(T, V, P\.sun\)/.test(HTML)], [true, true, true]);
}


// (64) 1123-B B2 — 주간 맨 위 '이번 주 부산' 띠 · 내 일정 '부산 준비' 아래 명단 (HB 11/23). 이름은 모두 지어낸 것.
{
  const R = (k, label) => ({ k, label });
  const team = { sun: [
      { date: '2026-11-29', svc: '2', relay: false, cells: { 예배인도: ['한별'], 싱어1: ['나래'], 싱어2: ['다 온'], 메인건반: ['차소율'], '음향&중계': ['문이든'], 봉독: ['고은결'], 교역자: ['이목사'], 토요모임: ['기도회'], 드럼: ['진우람'] } },
      { date: '2026-11-29', svc: '1', relay: true, cells: {} }],
    fri: [{ date: '2026-11-27', name: '인카운터', relay: false, cells: { 예배인도: ['이목사'], '음향&중계': ['문이든'] } }],
    roles: { sun: [], fri: [] } };
  const serve = { sun: [
      { date: '2026-11-29', svc: '2', relay: false, cells: { 안내: ['전하람'], 헌금: ['박새봄', '김라온'], 봉독: ['고은결'], 광고: ['이목사'] } },
      { date: '2026-11-29', svc: '1', relay: false, cells: { 헌금: ['김마루'] } }],
    fri: [], roles: { sun: [], fri: [] } };
  const before = JSON.stringify([team, serve]), B = A.gsWeekBrief(team, serve, '2026-11-29');
  sc.eq('(64) 예배마다 한 줄 · 시간 차례(금요 → 1부 → 2부)', B.map(x => x.label), ['인카운터', '1부', '2부']);
  sc.eq('(64) 여덟 갈래 차례 · 싱어1 · 싱어2 는 싱어 하나 · 음향 & 중계 = 음향 · 봉독 한 번 · 교역자 · 토요모임 · 드럼은 뺌', B[2].text, '예배 인도 한별 · 싱어 나래, 다 온 · 건반 차소율 · 음향 문이든 · 합독 고은결 · 안내 전하람 · 헌금 박새봄, 김라온 · 광고 이목사');
  sc.eq('(64) 중계 예배는 이름 적힌 역할 먼저 · 분당 중계는 뒤에(⑨-1b 2-1)', B[1].text, '헌금 김마루 · 분당 중계');
  sc.eq('(64) 표가 없거나 다른 주면 빈 목록 · 읽기만', [A.gsWeekBrief(null, null, '2026-11-29').length, A.gsWeekBrief(team, serve, '2026-12-06').length, JSON.stringify([team, serve])], [0, 0, before]);
  const book = { visits: [{ id: 'v1', date: '2026-11-27', who: ['p1'] }, { id: 'v2', date: '2026-12-04', who: ['p2'], del: true }] };
  sc.eq('(64) 띠: 표 있을 때만 · 섬기는 분 수 = 사람별 수 · 내 부산 주면 mine(금요만 머물러도 그 주)',
    [A.gsBand(book, team, serve, '2026-11-29', 'p1'), A.gsBand(book, team, serve, '2026-11-29', 'p2').mine, A.gsBand(book, team, serve, '2026-11-29', '').mine, A.gsBand(book, team, serve, '2026-12-06', 'p1')],
    [{ sun: '2026-11-29', n: A.gsWeekPeople(team, serve, '2026-11-29').length, mine: true }, false, false, null]);
  sc.eq('(64) 지운 부산 일정은 내 주가 아님', A.gsInWeek(book, 'p2', '2026-12-06'), false);
  sc.eq('(64) 카드 주: 준비 카드의 주 · 이번 주가 그 주면 이번 주 카드 없음 · 내가 이번 주에 들었어도 없음 · 아니면 이번 주(월요일도 그 주일)',
    [A.gsMyWeeks(book, 'p1', '2026-11-24', book.visits[0]), A.gsMyWeeks(book, 'p1', '2026-11-24', null), A.gsMyWeeks(book, 'p2', '2026-11-23', null), A.gsMyWeeks(book, 'p2', '2026-11-30', { date: '2026-12-11' })],
    [{ trip: '2026-11-29', week: '' }, { trip: '', week: '' }, { trip: '', week: '2026-11-29' }, { trip: '2026-12-13', week: '2026-12-06' }]);
  const ui = HTML.slice(HTML.indexOf('</script>', HTML.indexOf('<script id="rotation-core">')));
  sc.eq('(64) 화면: 주간 맨 위 띠(알림 판 위) · 누르면 사람별 · 내 일정 명단 + 모두 보기 · 판단은 core',
    [/topBanner\(gsBandNextHtml\(\)\)/.test(ui) && /function gsBandNext\(\)/.test(HTML), !/data-act="gsweek"[^>]*data-view="ppl"/.test(ui), /gsWeekBrief\(/.test(ui) && /모두 보기/.test(ui), /gsMyWeeks\(S\.book/.test(ui), /function gsBrief\(|function gsBand\(|function gsMyWeeks\(/.test(ui)],
    [true, true, true, true, false]);
}


// (65) 1123-B B2b — 예배별 = 한 장 표(시안 A2) · 내 일정 명단 역할 흐리게 · 이름 진하게(B1) (HB 11/23). 이름은 모두 지어낸 것.
{
  const R = (k, label) => ({ k, label });
  const team = { sun: [
      { date: '2026-11-29', svc: '2', relay: false, cells: { 예배인도: ['한별'], 싱어1: ['나래'], 드럼: ['진우람'], 토요모임: ['기도회, 곡연습'] } },
      { date: '2026-11-29', svc: '1', relay: true, cells: { '음향&중계': ['문이든'] } },
      { date: '2026-11-29', svc: 'LL', relay: true, cells: {} }],
    fri: [{ date: '2026-11-27', name: '워십나잇', relay: false, cells: { 예배인도: ['이목사'], 자막: ['정다온'] } }],
    roles: { sun: [R('예배인도', '예배 인도'), R('싱어1', '싱어1'), R('드럼', '드럼'), R('음향&중계', '음향 & 중계'), R('빈칸', '빈칸'), R('토요모임', '토요모임')], fri: [R('예배인도', '예배 인도'), R('자막', '자막')] } };
  const serve = { sun: [{ date: '2026-11-29', svc: '2', relay: false, cells: { 헌금: ['박새봄', '김라온'] } }, { date: '2026-11-29', svc: 'LL', relay: false, cells: { 안내: ['이나래'] } }],
    fri: [], roles: { sun: [R('안내', '안내'), R('헌금', '헌금')], fri: [] } };
  const before = JSON.stringify([team, serve]), tb = A.gsWeekTable(team, serve, '2026-11-29');
  sc.eq('(65) 열 = 그 주 예배 시간 차례(수 · 금 → 1부 → 2부 → 3부 → 라이프라인, HB 11/23) · 본 예배 = 2부 · 금요는 날짜',
    tb.cols.map(c => [c.label, c.sub, c.main, c.relay]), [['워십나잇', '11/27 금', false, false], ['1부', '주일', false, true], ['2부', '주일', true, false], ['라이프라인', '주일', false, true]]);
  const tg = tb.groups[0], sg = tb.groups[1];
  sc.eq('(65) 묶음 둘 · 줄은 시트 역할 차례(주일 칸 → 금요에만 있는 칸) · 그 주 내내 빈 줄은 숨김 · 토요모임은 할 일(note)',
    [tb.groups.map(g => g.name), tg.rows.map(r => r.label), tg.rows.filter(r => r.note).map(r => r.label), sg.rows.map(r => r.label)],
    [['예배팀', '예배위원'], ['예배 인도', '싱어1', '드럼', '음향 & 중계', '토요모임', '자막'], ['토요모임'], ['안내', '헌금']]);
  sc.eq('(65) 칸 = 그 예배 그 역할 이름들(금요 예배 인도 · 2부 헌금 둘)', [tg.rows[0].cells, sg.rows[1].cells[2]], [[['이목사'], [], ['한별'], []], ['박새봄', '김라온']]);
  sc.eq('(65) 중계 예배는 예배팀 맨 위부터 이어진 빈 줄을 한 칸으로 접음(1부 = 음향 위 셋 · 라이프라인 = 할 일 줄 전까지) · 중계 아니면 0 · 예배위원은 안 접음',
    [tg.fold, sg.fold], [[0, 3, 0, 4], [0, 0, 0, 0]]);
  sc.eq('(65) 표가 없으면 빈 표 · 읽기만', [JSON.stringify(A.gsWeekTable(null, null, '2026-11-29')), JSON.stringify([team, serve])], ['{"cols":[],"groups":[]}', before]);
  // (1212-Y) 섬기는 분 판 — 예배팀 안 세 덩어리(역할 이름으로) · 띠로 들어오면 예배별 고정
  sc.eq('(1212-Y) 덩어리: 예배인도 ~ 드럼 = 1 · 조명 ~ 자막 = 2 · 합독 ~ 토요모임 = 3 · 이름이 조금 달라도(음향 & 중계 · 봉독)', ['예배 인도', '싱어1', '메인 건반', '드럼', '조명', '음향 & 중계', '자막', '합독', '봉독', '교역자', '토요모임'].map(A.gsRoleChunk), [1, 1, 1, 1, 2, 2, 2, 3, 3, 3, 3]);
  sc.eq('(1212-Y) 모르는 이름은 앞 줄 덩어리를 따라가고 덩어리는 줄어들지 않음 · 역할이 빠져도 이어짐', [A.gsChunkRows([{ label: '예배 인도' }, { label: '새역할' }, { label: '자막' }, { label: '새역할2' }, { label: '교역자' }, { label: '조명' }]), A.gsChunkRows([{ label: '합독' }, { label: '토요모임' }]), A.gsChunkRows([])], [[1, 1, 2, 2, 3, 3], [3, 3], []]);
  sc.eq('(1212-Y) 표 줄마다 덩어리 번호(ck) · 예배위원은 한 덩어리 · 묶음에 src', [tg.rows.map(r => r.ck), sg.rows.map(r => r.ck), tb.groups.map(g => g.src)], [[1, 1, 1, 2, 3, 2].map((x, i) => [1, 1, 1, 2, 3, 3][i]), [1, 1], ['team', 'serve']]);
  const bp = A.gsBriefParts(A.gsWeek(team, serve, '2026-11-29')[2]);
  sc.eq('(65) 내 일정 명단 조각: 역할 · 이름 따로(화면이 다른 모양으로) · 글은 예전 그대로', [bp, A.gsBrief(A.gsWeek(team, serve, '2026-11-29')[2])],
    [{ relay: false, parts: [{ role: '예배 인도', names: ['한별'] }, { role: '싱어', names: ['나래'] }, { role: '헌금', names: ['박새봄', '김라온'] }], rr: [] }, '예배 인도 한별 · 싱어 나래 · 헌금 박새봄, 김라온']);
  const ui = HTML.slice(HTML.indexOf('</script>', HTML.indexOf('<script id="rotation-core">')));
  sc.eq('(1212-Y) 화면: 띠(data-band)로 들어올 때만 알약 셋을 가리고 예배별 고정(PREF.gsvw 안 건드림) · 묶음 머리 띠 · 덩어리 tbody(c1 · c2 · c3) · 합친 칸은 덩어리 안에서만 · 현재 예배 열 칸 강조', [
    /data-act="gsweek" data-sun="\$\{sun\}" data-band="1"/.test(ui), /gsWeekOpen\(d\.sun[^\n]*d\.camp, d\.band\)/.test(ui), /band = !!P\.band, ppl = !band &&/.test(ui), /const vw = band \? ''/.test(ui),
    /tbody class="gb \$\{g\.src\}"/.test(ui), /tbody class="ck c\$\{g\.src === 'team' \? c\.ck : 1\}"/.test(ui), /Math\.min\(f, z\) - a/.test(ui), /ci === onc/.test(ui),
    /\.gswt tbody\.gb\.team \.gh th\{background:var\(--bs\)/.test(HTML), /\.gswt tbody\.c2 th/.test(HTML) && /\.gswt tbody\.c3 tr:first-child/.test(HTML)], [true, true, true, true, true, true, true, true, true, true]);
  sc.eq('(65) 화면: 예배별 = 표(알약 전환 없음) · 처음은 예배별 · 마지막 알약 기억(띠 · 이번 주 카드도 강제 안 함) · 명단 역할/이름 다른 모양 · 예배 이름 칸 같은 폭',
    [/gsWeekTable\(T, V, P\.sun\)/.test(ui), /data-gsv="/.test(ui), /\(P\.view \|\| PREF\.gsvw\) === 'ppl'/.test(ui), /PREF\.gsvw = d\.gsview; savePref\(\)/.test(ui), /class="r">\$\{esc\(y\.role\)\}<\/span> <span class="n">/.test(ui), /\.gsbl\{display:grid;grid-template-columns:5\.2em 1fr/.test(HTML)],
    [true, false, true, true, true, true]);
}


// (66) 1123-T — 이름을 눌러 전화 · 문자 (HB 11/23). 이름 · 번호는 모두 지어낸 것.
{
  const vcf = ['BEGIN:VCARD', 'VERSION:3.0', 'FN:' + '한별'.normalize('NFD'), 'TEL;TYPE=CELL:+82 10-1111-2222', 'END:VCARD',
    'BEGIN:VCARD', 'VERSION:2.1', 'N;CHARSET=UTF-8;ENCODING=QUOTED-PRINTABLE:=EB=82=98;=EB=9E=98;;;', 'TEL;CELL:010 3333 4444', 'END:VCARD',
    'BEGIN:VCARD', 'FN:고은결 집사', 'TEL:01055556666', 'END:VCARD',
    'BEGIN:VCARD', 'FN:박새봄', 'TEL:010-7777-8888', 'TEL:010-7777-9999', 'END:VCARD',
    'BEGIN:VCARD', 'FN:번호없음', 'END:VCARD',
    'BEGIN:VCARD', 'FN:이목', ' 사', 'TEL:02-123-4567', 'END:VCARD'].join('\r\n');
  const C = A.phParseVcf(vcf);
  sc.eq('(66) vcf: 자모로 풀린 한글 · QP 이름(N 칸) · +82 → 0 · 번호 없는 사람 버림 · 접힌 줄', C.map(c => [c.name, c.tels]),
    [['한별', ['010-1111-2222']], ['나래', ['010-3333-4444']], ['고은결 집사', ['010-5555-6666']], ['박새봄', ['010-7777-8888', '010-7777-9999']], ['이목사', ['02-123-4567']]]);
  sc.eq('(66) 열쇠(셀 inside normName 결): 띄어쓰기 · 괄호 · 기호 걷기 · 끝 직분 두 번까지(띄었든 붙었든) · 시트 쪽만 끝 A · B · 숫자 뗌', [A.phKey('고은결 집사'), A.phKey('정혜정집사님'), A.phKey('김 마루'), A.phKey('김하나 권사 님'), A.phKey('조윤정(부산 청년)'), A.phKey('김미선A', true), A.phKey('김미선A'), A.phKey('한별2', true)], ['고은결', '정혜정', '김마루', '김하나', '조윤정', '김미선', '김미선a', '한별']);
  const team = { sun: [{ date: '2026-11-29', svc: '2', relay: false, cells: { 예배인도: ['한별'], 싱어1: ['나 래'], 토요모임: ['기도회'] } }], fri: [], roles: { sun: [], fri: [] } };
  const serve = { sun: [{ date: '2026-11-29', svc: '2', relay: false, cells: { 봉독: ['고은결'], 헌금: ['박새봄', '없는분'], 광고: ['이목사'] } }], fri: [], roles: { sun: [], fri: [] } };
  const book = { people: [{ id: 'p1', name: '이목사' }, { id: 'p2', name: '담임목사님', kind: 'other' }, { id: 'p3', name: '지운분', del: true }, { id: 'p4', name: '김셀원', kind: 'lay' }] };
  const names = A.phNames(team, serve, book);
  sc.eq('(66) 맞출 이름: 두 표(토요모임 빼고) + 사람 탭(담임 · 초청 · 지운 분 빼고) · 한 번씩', names, ['한별', '나 래', '고은결', '박새봄', '없는분', '이목사', '김셀원']);
  const M = A.phMatch(names, C.concat(A.phFromCell({ m1: { n: '김셀원', p: '010-2222-3333', c: '셀' }, m2: { n: '빈번호' } })));
  sc.eq('(66) 맞추기: 꼭 같은 이름에 번호 하나만 · 번호 여럿은 multi · 없으면 miss · 셀 inside 번호도', [Object.keys(M.hit), M.hit['나래'], M.multi, M.miss],
    [['한별', '나래', '고은결', '이목사', '김셀원'], { n: '나 래', p: '010-3333-4444', src: '나래', how: 'same' }, ['박새봄'], ['없는분']]);
  // HB 11/23 사진: 이름이 같거나 메모가 덧붙었을 뿐인데 24분을 못 찾음 → 연락처 이름 속에 든 것도(번호가 하나로 모일 때만)
  const C2 = [{ name: '조윤정 부산청년', tels: ['010-1000-0001'] }, { name: '하나엄마 김하나', tels: ['010-1000-0002'] }, { name: '김미선', tels: ['010-1000-0003'] },
    { name: '이혜란 권사님(부산)', tels: ['010-1000-0004'] }, { name: '한결', tels: ['010-1000-0005'] }, { name: '한결이네', tels: ['010-1000-0006'] }, { name: '박민경 집사', tels: ['010-1000-0007'] }, { name: '박민경B', tels: ['010-1000-0008'] },
    { name: '하늘 서', n2: '서하늘', tels: ['010-1000-0009'] }];
  const M2 = A.phMatch(['조윤정', '김하나', '김미선A', '김미선B', '이혜란', '한결', '박민경', '서하늘', '우주'], C2);
  sc.eq('(66) 메모 · 소속 · 괄호가 붙은 연락처도(near, 연락처 이름 함께) · 꼭 같은 것 먼저 · 두 글자는 낱말로만(한결이네 ✗) · 성 · 이름 바뀐 꼴 · 시트 김미선A · B 는 누구 번호인지 몰라 둘 다 여럿',
    [Object.keys(M2.hit).map(k => [k, M2.hit[k].how, M2.hit[k].src]), M2.multi, M2.miss],
    [[['조윤정', 'near', '조윤정 부산청년'], ['김하나', 'near', '하나엄마 김하나'], ['이혜란', 'same', '이혜란 권사님(부산)'], ['한결', 'same', '한결'], ['박민경', 'same', '박민경 집사'], ['서하늘', 'same', '하늘 서']], ['김미선A', '김미선B'], ['우주']]);
  const m1 = A.phMerge(null, M.hit, 5), m2 = A.phMerge(m1.doc, { 한별: { n: '한별', p: '010-1111-2222', src: '한별' } }, 6), m3 = A.phMerge(m1.doc, { 한별: { n: '한별', p: '010-0000-1111', src: '새' } }, 7);
  sc.eq('(66) 더하기: 처음은 올림 · 같으면 안 올림 · 바뀐 번호는 새것 · 다른 분은 지우지 않음', [m1.changed, m2.changed, m3.changed, A.phOf(m3.doc, '한별'), A.phOf(m3.doc, '고은결'), Object.keys(m3.doc.by).length], [true, false, true, '010-0000-1111', '010-5555-6666', 5]);
  sc.eq('(66) 계정 문서 다듬기: 모양 다르면 빈 것 · 번호 아닌 것 · 빈칸 든 열쇠는 버림', [A.phDoc({ v: 9, by: { a: { p: '010-1111-2222' } } }).by, Object.keys(A.phDoc({ v: 1, by: { 가: { n: '가', p: '010-1111-2222' }, 나: { p: 'abc' }, '다 라': { p: '010-1111-2222' } } }).by)], [{}, ['가']]);
  sc.eq('(66) 이름 → 번호(띄어쓰기 달라도) · 없으면 빈 글', [A.phOf(m1.doc, '나래'), A.phOf(m1.doc, '모르는분'), A.phOf(null, '한별')], ['010-3333-4444', '', '']);
  const ui = HTML.slice(HTML.indexOf('</script>', HTML.indexOf('<script id="rotation-core">')));
  sc.eq('(66) 화면: 계정 gs/phones(HB 만 씀 · 팀은 듣기) · 파일 내용은 안 둠 · 예배 순서 판 이름 누르면 전화 · 문자 · 셀 inside 는 읽기만',
    [/gsRef\('phones'\)\.set\(/.test(ui), /keys = GS_SRC\.map\(x => x\.k\)\.concat\(\['phones'\]/.test(ui), /data-ph="/.test(ui) && /href="tel:/.test(ui) && /href="sms:/.test(ui), /collection\('cellbook'\)[^;]*\.(set|update|delete)\(/.test(ui), /phParseVcf\(/.test(ui)],
    [true, true, true, false, true]);
}


// (67) 1123-T T2 — 못 찾은 분은 후보에서 · 내 연락처에서 찾아 고르기 · 한 연락처 안의 여러 번호 중 고르기 (HB 11/23). 이름 · 번호는 지어낸 것.
{
  const C = [{ name: '김미선 권사님', tels: ['010-2000-0001', '051-200-0001'] }, { name: '김미선', tels: ['010-2000-0002'] }, { name: '김미성', tels: ['010-2000-0003'] },
    { name: '미선이', tels: ['010-2000-0004'] }, { name: '박하나', tels: ['010-2000-0005'] }, { name: '번호없음', tels: [] }];
  const P = A.phPrepAll(C), cand = A.phCands('김미선A', P, 6);
  sc.eq('(67) 후보: 꼭 같음(1) 먼저 · 한 글자 다름(0.6) · 번호 없는 연락처는 빼고 · 연락처 안의 번호를 모두(집 · 휴대폰 중 고름) · 시트 끝 A 는 떼고 봄',
    cand.map(c => [c.name, c.tels, c.score]), [['김미선', ['010-2000-0002'], 1], ['김미선 권사님', ['010-2000-0001', '051-200-0001'], 1], ['김미성', ['010-2000-0003'], 0.6]]);
  sc.eq('(67) 후보 수 상한 · 이름이 비면 빈 목록 · 다듬은 목록은 한 번만(같은 것을 다시 주면 그대로)', [A.phCands('김미선', P, 1).length, A.phCands('', P).length, A.phPrepAll(P) === P, P.length], [1, 0, true, 5]);
  sc.eq('(67) 내 연락처에서 찾기: 이름 속 어디든(직분 떼고) · 번호 숫자 세 자리 넘게 · 빈 글은 없음',
    [A.phSearch('미선', P).map(c => c.name), A.phSearch('0005', P).map(c => c.name), A.phSearch('', P).length, A.phSearch('김미선 권사', P).map(c => c.name)],
    [['김미선 권사님', '김미선', '미선이'], ['박하나'], 0, ['김미선 권사님', '김미선']]);
  const m = A.phMerge(null, Object.assign({}, { 김미선A: { n: '김미선A', p: '010-2000-0002', src: '김미선', how: 'same' } }, { 김미선A: { n: '김미선A', p: '051-200-0001', src: '김미선 권사님', how: 'pick' } }), 1);
  sc.eq('(67) 손으로 고른 것이 저절로 맞춘 것을 이김 · 시트 이름 그대로(김미선A) 저장', [A.phOf(m.doc, '김미선A'), A.phOf(m.doc, '김미선B')], ['051-200-0001', '']);
  const ui = HTML.slice(HTML.indexOf('</script>', HTML.indexOf('<script id="rotation-core">')));
  sc.eq('(67) 화면: 메뉴 개발 탭 구글 자료 아래 \'연락처 가져오기\' · 구글 자료 판에서는 뺌 · 고르기 칸 · 찾기는 결과만 다시 그림 · 저장은 맞춘 것 + 고른 것',
    [/dv\('gsopen', 'sheet', '구글 자료'/.test(ui) && /phCan\(\) \? dv\('phones', 'phone', '연락처 가져오기'/.test(ui), /class="gsline" data-act="phones"/.test(ui), /data-phopen="/.test(ui) && /data-phpick="/.test(ui), /r\.innerHTML = t\.value\.trim\(\) \? phCandHtml\(/.test(ui), /function phAll\(\) \{ return Object\.assign\(\{\}, PH\.res \? PH\.res\.hit : \{\}, PH\.pick\); \}/.test(ui)],
    [true, false, true, true, true]);
}


// (68) 1123-T T2b — HB 11/23: "성 한 글자 + 이름 두 글자 · 거꾸로 · 성이나 이름 칸에 세 글자를 한꺼번에" 모두 찾기. 이름 · 번호는 지어낸 것.
{
  const card = (fn, n, tel) => ['BEGIN:VCARD', 'VERSION:3.0'].concat(n != null ? ['N:' + n + ';;;'] : [], fn != null ? ['FN:' + fn] : [], ['TEL:' + tel, 'END:VCARD']).join('\n');
  const vcf = [card('미선 김', '김;미선', '010-3000-0001'),        // ① 성 1 + 이름 2, 아이폰이 표시 이름을 '이름 성' 으로
    card('김 가람', '가람;김', '010-3000-0002'),                 // ② 성 · 이름 칸이 거꾸로
    card('나래한', '나래한;', '010-3000-0003'),                  // ③ 성 칸에 세 글자 통째로(그것도 끝 글자가 성)
    card(null, ';박다온', '010-3000-0004'),                      // ③ 이름 칸에 세 글자 통째로(표시 이름 없음)
    card('부산교회 청년부', '최;라온', '010-3000-0005'),          // 표시 이름이 딴 글 — N 칸으로
    card('정 하 늘', null, '010-3000-0006')].join('\n');
  const C = A.phParseVcf(vcf);
  const M = A.phMatch(['김미선', '김가람', '한나래', '박다온', '최라온', '정하늘'], C);
  sc.eq('(68) 여섯 꼴 모두 꼭 같은 이름으로 찾음', [Object.keys(M.hit), Object.values(M.hit).map(x => x.how), M.miss, M.multi],
    [['김미선', '김가람', '한나래', '박다온', '최라온', '정하늘'], ['same', 'same', 'same', 'same', 'same', 'same'], [], []]);
  sc.eq('(68) 후보 · 찾기도 N 칸 이름으로(표시 이름이 딴 글이어도)', [A.phCands('최라온', A.phPrepAll(C)).map(x => x.name), A.phSearch('라온', A.phPrepAll(C)).map(x => x.name)], [['부산교회 청년부'], ['부산교회 청년부']]);
  const P = A.phPrepAll([{ name: '미선이', tels: ['010-3000-0009'] }]);
  sc.eq('(68) 끝 글자 돌리기는 꼭 같을 때만 — 비슷한 후보에는 안 씀(미선이 → 김미선 후보 ✗)', A.phCands('김미선', P).length, 0);
}


// (69) 1123-T T3 — 앱 어디서든 이름을 누르면 전화 · 문자 · 바깥을 누르면 닫힘 · 다른 자료도 같은 길 (HB 11/23). 이름은 지어낸 것.
{
  sc.eq('(69) 글 속 이름 자리: 긴 이름 먼저 · 겹치지 않게 · 앞뒤가 한글이면 다른 낱말(김하늘이 ✗)',
    [A.phSpans('설교 김하늘 · 헌금 김하늘이 · 인도 남궁하늘', ['김하늘', '남궁하늘', '궁하늘']), A.phSpans('없음', ['김하늘'])],
    [[[3, 6, '김하늘'], [22, 26, '남궁하늘']], []]);
  sc.eq('(69) 다른 자료(판교 예배위원 · 조명팀 …)의 이름도 같은 맞추기 길로(more)', A.phNames(null, null, { people: [] }, [['조명가람', '사진나래'], ['조명가람']]), ['조명가람', '사진나래']);
  const ui = HTML.slice(HTML.indexOf('</script>', HTML.indexOf('<script id="rotation-core">')));
  sc.eq('(69) 화면: 바깥 누르면 닫힘(pointerdown — 아이폰은 글 · 빈 곳에 click 을 안 보냄) · 입힌 이름은 줄 누름보다 먼저 잡음 · 본 화면 · 보는 판에 입힘 · 고르는 자리 건너뜀 · 내 이름 뺌',
    [/addEventListener\('pointerdown', e => \{ if \(\$\('#phmenu'\)/.test(ui), /addEventListener\('click', e => \{ if \(\$\('#phmenu'\) && !e\.target\.closest/.test(ui), /closest\('span\.phn\[data-ph\]'\); if \(!t\) return; e\.preventDefault\(\); e\.stopPropagation\(\); phMenu\(t\); \}, true\)/.test(ui),
      /paintSure\(p\); phPaint\(p\);/.test(ui), /paintSure\(el\); phPaintPane\(el\);/.test(ui), /\[data-me\],\[data-pid\],\[data-who\]/.test(ui) && /\[aria-pressed\]/.test(ui), /filter\(k => k !== myK\)/.test(ui)],
    [true, false, true, true, true, true, true]);
}


// (70) 1123-B B3 — 카톡 글 프리셋 (HB 결정 D1 · D3, 11/23). 이름은 모두 지어낸 것.
{
  const R = (k, label) => ({ k, label });
  const team = { sun: [
      { date: '2026-11-29', svc: '2', relay: false, cells: { 예배인도: ['한별'], 싱어1: ['나래'], 싱어2: ['다 온'], '음향&중계': ['문이든'], 봉독: ['고은결'], 드럼: ['진우람'], 토요모임: ['기도회'] } },
      { date: '2026-11-29', svc: '1', relay: true, cells: {} },
      { date: '2026-11-29', svc: 'LL', relay: false, cells: { 예배인도: ['도하율'] } }],
    fri: [{ date: '2026-11-27', name: '인카운터', relay: false, cells: { 예배인도: ['이목사'], '음향&중계': ['문이든'] } }],
    roles: { sun: [R('예배인도', '예배 인도')], fri: [] } };
  const serve = { sun: [
      { date: '2026-11-29', svc: '2', relay: false, cells: { 안내: ['전하람'], 헌금: ['박새봄', '김라온'], 봉독: ['고은결'] } },
      { date: '2026-11-29', svc: '1', relay: false, cells: { 헌금: ['김마루'] } },
      { date: '2026-11-29', svc: 'LL', relay: false, cells: { 안내: ['이나래'], 봉독: [] } }],
    fri: [], roles: { sun: [], fri: [] } };
  const before = JSON.stringify([team, serve]);
  const C = (today, o) => Object.assign({ team, serve, sun: '2026-11-29', today, txt: '마태복음 9:9-13', staff: ['이목사'] }, o || {});
  const F = (t, today, o) => A.ktFill(t, C(today || '2026-11-28', o));
  sc.eq('(70) 봉독 틀: 토요일 복사 = 내일 · 2부 봉독(예배팀 · 예배위원 같은 이름은 한 번) · 본문',
    F(A.KT_BASE[0].t).text, '내일 합독위원은 고은결 성도님이십니다.\n\n본문은 마태복음 9:9-13입니다.');
  sc.eq('(70) 빈 칸 든 줄은 통째로 뺌(1부 안내 없음) · 뺀 줄 수',
    [F(A.KT_BASE[1].t).text, F(A.KT_BASE[1].t).drop], ['내일 안내위원 섬겨 주실 분들입니다^^\n2부 전하람\n라이프라인 이나래', 1]);
  sc.eq('(70) 갈래 이름(싱어 = 싱어1 · 싱어2, 음향 = 음향 & 중계, 예배 인도) · 시트 칸 이름(드럼) · LL = 라이프라인 · 중계 예배는 빈 줄',
    [F('{2부 싱어}|{2부 음향}|{2부 예배 인도}|{2부 드럼}|{라이프라인 예배 인도}|{LL 예배인도}').text, F('1부 인도 {1부 예배 인도}\n끝').text],
    ['나래, 다 온|문이든|한별|진우람|도하율|도하율', '끝']);
  sc.eq('(70) 토요모임 · 교역자 칸은 갈래로 안 잡힘 · {금요} = 그 금요 이름 · {교역자} = 그 주 부산 일정',
    [F('{2부 토요모임}').text, F('{금요} {금요 예배 인도} · {교역자}').text], ['', '인카운터 이목사 · 이목사']);
  sc.eq('(70) {날}(D3) = 복사하는 날 기준: 주일에 = 오늘 · 월요일 = 이번 주일 · 그 줄의 예배 날(금요 줄은 금요일) · 일주일 밖 · 지난 날 = 날짜 · {날짜} = 언제나 날짜',
    [F('{날}', '2026-11-29').text, F('{날}', '2026-11-23').text, F('{날} {금요 예배 인도}', '2026-11-26').text, F('{날} {금요 예배 인도}', '2026-11-25').text,
      F('{날}', '2026-11-22').text, F('{날}', '2026-11-30').text, F('{날짜}', '2026-11-28').text],
    ['오늘', '이번 주일', '내일 이목사', '이번 금요일 이목사', '11월 29일 주일', '11월 29일 주일', '11월 29일 주일']);
  sc.eq('(70) 예배 없는 {날} 줄은 틀에서 처음 나온 예배의 날(금요예배 틀 → 목요일에 = 내일)', F(A.KT_BASE[4].t, '2026-11-26').text, '내일 인카운터 예배 인도는 이목사입니다.\n음향은 문이든입니다.');
  sc.eq('(70) 모르는 칸은 글 그대로(틀 고칠 수 있게) · 본문이 비면 그 줄 뺌',
    [F('{봉독자} 안녕\n본문 {본문}', '2026-11-28', { txt: '' }).text, F('{봉독자}').unknown], ['{봉독자} 안녕', ['봉독자']]);
  sc.eq('(70) 표가 없으면 시트 칸 줄은 다 빠짐 · 읽기만(표를 고치지 않음)',
    [A.ktFill(A.KT_BASE[0].t, { sun: '2026-11-29', today: '2026-11-28', txt: '요 3:16' }).text, JSON.stringify([team, serve])], ['본문은 요 3:16입니다.', before]);
  sc.eq('(70) 끼울 칸 단추: 기본 셋 + 그 주에 있는 예배 · 적힌 갈래만(시간 차례, 금요는 이름 칸도 · 중계 1부는 예배위원 헌금만)',
    A.ktTokens(team, serve, '2026-11-29').map(x => x.k),
    ['날', '본문', '교역자', '금요', '금요 예배 인도', '금요 음향', '1부 헌금', '2부 예배 인도', '2부 싱어', '2부 음향', '2부 합독', '2부 안내', '2부 헌금', 'LL 예배 인도', 'LL 안내']);
  // 프리셋 다듬기 · 합치기
  sc.eq('(70) 한 줄 다듬기: 이름 20자 · 틀 1000자 · 지우기 표지는 글을 비움 · 칸은 언제나 다 있음',
    [A.ktItem({ n: '  가'.repeat(15), t: 'x'.repeat(1200), share: 1, ord: '3', at: 5 }), A.ktItem({ n: '가', t: '나', share: true, del: true }, 9)],
    [{ n: '가  가  가  가  가  가  가', t: 'x'.repeat(1000), ord: 3, share: false, del: false, at: 5 }, { n: '', t: '', ord: 0, share: false, del: true, at: 9 }]);
  sc.eq('(70) 계정 문서: 틀린 id · 모양 버림', Object.keys(A.ktDoc({ items: { 'h1': { n: '가', t: '' }, 'a/b': { n: '나' }, 'h2': 'x' } })), ['h1']);
  const L0 = A.ktList(null, null, true);
  sc.eq('(70) HB 처음: 기본 다섯 · 함께 쓰기 켬 · HB 가 고침', L0.map(x => [x.id, x.n, x.share, x.own, x.base]),
    [['b1', '합독위원', true, true, true], ['b2', '안내위원', true, true, true], ['b3', '헌금위원', true, true, true], ['b4', '예배팀 인도', true, true, true], ['b5', '금요예배', true, true, true]]);
  const hb = { items: { b2: A.ktItem({ n: '안내위원', t: '{날} 안내 {2부 안내}', share: false, ord: -4 }, 10), b5: A.ktItem({ del: true }, 11), h1: A.ktItem({ n: '광고', t: '{2부 광고}', share: true, ord: 1 }, 12), h2: A.ktItem({ n: '나만', t: '메모', share: false, ord: 2 }, 13) } };
  const share = { items: {} };
  for (const id of Object.keys(hb.items)) share.items[id] = A.ktPut(id, hb.items[id], true, hb.items[id].at).share;
  sc.eq('(70) HB: 고친 기본 · 지운 기본은 숨김 · 새 프리셋은 뒤에(차례)', A.ktList(hb, null, true).map(x => [x.id, x.share, x.t.slice(0, 7)]),
    [['b1', true, '{날} 합독위'], ['b2', false, '{날} 안내 '], ['b3', true, '{날} 헌금위'], ['b4', true, '{날} 예배 '], ['h1', true, '{2부 광고}'], ['h2', false, '메모']]);
  sc.eq('(70) 쓸 것(HB): 함께 쓰기 끔 · 지움 → share 쪽은 지우기 표지(글 없음) · 켠 것은 같은 줄',
    [share.items.b2, share.items.b5.del, share.items.h1, share.items.h2.del], [{ n: '', t: '', ord: -4, share: false, del: true, at: 10 }, true, hb.items.h1, true]);
  const mine = { items: { s1: A.ktItem({ n: '내 인사', t: '{날} 인사', ord: 1 }, 20), b1: A.ktItem({ n: '가짜', t: '덮기' }, 21) } };
  sc.eq('(70) 교역자: HB 가 함께 쓰는 것만(끈 것 · 지운 것 · 나만 것 안 보임) · 자기 것은 뒤에 · HB 것은 못 고침 · 기본 id 를 자기 것으로 덮지 못함',
    A.ktList(share, mine, false).map(x => [x.id, x.own]), [['b1', false], ['b3', false], ['b4', false], ['h1', false], ['s1', true]]);
  sc.eq('(70) 쓸 것(교역자): 자기 칸만 · 함께 쓰기 없음 · 틀린 id 막음 · 다음 차례',
    [A.ktPut('s2', { n: '가', t: '나', share: true, ord: 3 }, false, 30), A.ktPut('a/b', { n: '가' }, true, 1), A.ktNextOrd(hb, mine)],
    [{ mine: { n: '가', t: '나', ord: 3, share: false, del: false, at: 30 } }, null, 3]);
  sc.eq('(70) {교역자}: 그 주 부산 일정(금요만 머물러도) · 지운 일정 · 지운 사람 뺌',
    A.ktStaff({ people: [{ id: 'p1', name: '이목사' }, { id: 'p2', name: '박목사' }, { id: 'p3', name: '지운분', del: true }], visits: [{ id: 'v1', date: '2026-11-27', who: ['p1', 'p3'] }, { id: 'v2', date: '2026-11-28', who: ['p2'], del: true }, { id: 'v3', date: '2026-12-04', who: ['p2'] }] }, '2026-11-29'), ['이목사']);
  const ui = HTML.slice(HTML.indexOf('</script>', HTML.indexOf('<script id="rotation-core">')));
  const RULES = fs.readFileSync(path.join(__dirname, 'rules', 'rota.rules'), 'utf8');
  sc.eq('(70) 저장 칸: kt/hb · kt/share(HB) · kt/{자기 uid}(교역자) · 책 · ui · staff 칸에 안 넣음 · 규칙(교역자는 share · 자기 것만 읽고 자기 것만 씀)',
    [/collection\('kt'\)\.doc\(/.test(ui), /ktRef\('hb'\)/.test(ui) && /ktRef\('share'\)/.test(ui) && /ktRef\(FB\.user\.uid\)/.test(ui), /\{ merge: true \}/.test(ui.slice(ui.indexOf('function ktWrite'), ui.indexOf('function ktWrite') + 900)),
      /hasOnly\(\[[^\]]*'kt'/.test(RULES), /match \/kt\/\{k\} \{\s*allow read: if isOwner\(\) \|\| \(isMember\(\) && \(k == 'share' \|\| k == request\.auth\.uid\)\);\s*allow write: if isOwner\(\) \|\| \(isMember\(\) && k == request\.auth\.uid && k != 'share' && k != 'hb'\);/.test(RULES)],
    [true, true, true, false, true]);
  sc.eq('(70) 화면: 세 번째 알약 카톡 글 · 복사는 누른 그 자리에서(기다리지 않고) · 판단은 core · 교역자도 누름(자기 것만 씀) · 함께 쓰기는 HB 만',
    [/\['kt', '카톡 글'\]/.test(ui), /function ktCopy\(\) \{[^]*?navigator\.clipboard\.writeText\(/.test(ui) && !/function ktCopy\(\) \{[^}]*await/.test(ui), /function ktFill\(|function ktList\(/.test(ui),
      /'ktcopy'/.test(HTML.slice(HTML.indexOf('const STAFF_ACTS'), HTML.indexOf('function staffOk'))), /function ktShare\([^)]*\) \{ if \(isStaff\(\)\) return/.test(ui)],
    [true, true, false, true, true]);
}


// (71) 1123-B B3c — HB 사진 넷(11/23 오후): 판 높이 · 말풍선 첫 줄 · 문구
{
  const ui = HTML.slice(HTML.indexOf('</script>', HTML.indexOf('<script id="rotation-core">')));
  sc.eq('(71) 예배 순서 판은 알약(예배별 · 사람별 · 카톡 글)을 바꿔도 같은 높이(fixh) · 다른 판은 그대로(내용만큼)',
    [/el\.classList\.toggle\('fixh', S\.pane\.kind === 'gsweek'\);/.test(ui), /\.pane\.fixh\{height:min\(88vh,/.test(HTML)], [true, true]);
  sc.eq('(71) 말풍선 아이콘은 오른쪽 위에 띄움(글이 첫 줄부터 — 위에 아이콘만 든 빈 줄 없음) · 카톡 글 · 광고 판 같은 모양',
    [/\.adtxi\{float:right;/.test(HTML), /\.adtxbub\{[^}]*display:flow-root/.test(HTML), /class="adtxbub ktbub/.test(ui) && /class="adtxbub\$\{cur\.edited/.test(ui)], [true, true, true]);
  sc.eq('(71) 문구: 정보가 아직 채워지지 않은 줄은 생략했습니다(HB 글) · 숫자 · \'빈 칸이 든 줄\' 없음',
    [/'정보가 아직 채워지지 않은 줄은 생략했습니다\.'/.test(ui), /빈 칸이 든 줄 \$\{/.test(ui)], [true, false]);
}


// (72) 1123-B B3d — 처음 열 때 '맞추는 중…' 이 오래 남음. 잰 숫자는 ROADMAP B3d · tests/rules/rota.perf.mjs
{
  // 예전 weekPlan 의 자리 고르기(칸마다 책 전체를 훑음) — 새 것(한 번 훑음)과 답이 같아야 한다: 같은 id 중 지우지 않은 첫 줄
  const oldSlots = (book, sun) => { const o = {}; for (const [svc, role] of A.GRID) { const s = book.slots.find(x => x.id === A.slotId(A.svcDate(sun, svc), svc, role) && !x.del); if (s) o[svc + '|' + role] = s; } return o; };
  const b = A.normBook(null); const suns = ['2026-11-01', '2026-11-08', '2026-11-15', '2026-11-22', '2026-11-29'];
  for (const sun of suns) for (const [svc, role] of A.GRID) A.put(b, 'slots', { id: A.slotId(A.svcDate(sun, svc), svc, role), who: [], txt: sun + svc + role }, 'hb', 5);
  A.drop(b, 'slots', A.slotId('2026-11-15', 'sun1', 'preach'), 'hb', 6);
  // 다듬기를 거치지 않은 책(같은 id 두 줄 · 지운 줄이 앞) — 그래도 예전과 같은 줄을 고른다
  const raw = { slots: [{ id: A.slotId('2026-11-22', 'sun2', 'offer'), del: true }, { id: A.slotId('2026-11-22', 'sun2', 'offer'), who: ['a'] }, { id: A.slotId('2026-11-22', 'sun2', 'offer'), who: ['b'] }].concat(b.slots), visits: [], marks: [{ id: A.markId('2026-11-22'), del: true }, { id: A.markId('2026-11-22'), tags: ['성찬주'] }] };
  sc.eq('(72) 한 주 모으기: 책을 한 번만 훑어도 고르는 자리는 예전과 같다(지운 줄 빼고 · 같은 id 는 첫 줄)',
    suns.concat(['2026-12-06']).map(sun => JSON.stringify(A.weekPlan(b, sun).slots) === JSON.stringify(oldSlots(b, sun))).concat([JSON.stringify(A.weekPlan(raw, '2026-11-22').slots) === JSON.stringify(oldSlots(raw, '2026-11-22')), A.weekPlan(raw, '2026-11-22').slots['sun2|offer'].who[0], A.weekPlan(raw, '2026-11-22').mark.tags[0]]),
    [true, true, true, true, true, true, true, 'a', '성찬주']);
  const core = HTML.slice(HTML.indexOf('<script id="rotation-core">'), HTML.indexOf('</script>', HTML.indexOf('<script id="rotation-core">')));
  const wp = core.slice(core.indexOf('function weekPlan('), core.indexOf('\n}', core.indexOf('function weekPlan(')));
  sc.eq('(72) 한 주 모으기는 자리마다 책을 다시 훑지 않는다(find 안에서 날짜 · 열쇠 다시 세기 ✗)', [/book\.slots\.find\(/.test(wp), /for \(const x of book\.slots\)/.test(wp)], [false, true]);
  const ui = HTML.slice(HTML.indexOf('</script>', HTML.indexOf('<script id="rotation-core">')));
  const fn = (name) => ui.slice(ui.indexOf('function ' + name + '('), ui.indexOf('\n}', ui.indexOf('function ' + name + '(')));
  const own = fn('startOwner'), stf = fn('startStaff'), auth = ui.slice(ui.indexOf('FB.auth.onAuthStateChanged'), ui.indexOf('\n    });', ui.indexOf('FB.auth.onAuthStateChanged')));
  sc.eq('(72) 열 때 순서: 팀 찾기 요청을 그리기보다 먼저 · 책 듣기를 탭 그리기보다 먼저(주인 · 교역자) · 그리기는 끝에 한 번(drawRole)',
    [((x) => x.indexOf('findTeam(u)') >= 0 && x.indexOf('findTeam(u)') < x.indexOf('rerender();'))(auth.slice(auth.indexOf('return rerender(); }') + 20)),
      own.indexOf('onSnapshot') > 0 && !/refreshTabs\(\)/.test(own.slice(0, own.indexOf('onSnapshot'))) && /drawRole\(\);\s*$/.test(own), stf.indexOf('onSnapshot') > 0 && !/refreshTabs\(\)/.test(stf.slice(0, stf.indexOf('onSnapshot'))) && /drawRole\(\);\s*$/.test(stf),
      /function drawRole\(\) \{ refreshTabs\(\); if \(S\.pane && !editing\(\)\) renderPane\(\); \}/.test(ui)],
    [true, true, true, true]);
  const tail = ui.slice(ui.lastIndexOf('/* ---------- 시작 ---------- */'));
  sc.eq('(72) 로그인 도구 받기는 첫 그리기보다 먼저 띄우고 · 다 받은 뒤 또 그리지 않음 · app 다음 auth · firestore 는 함께 받기',
    [tail.indexOf('fbInit()') > 0 && tail.indexOf('fbInit()') < tail.indexOf('renderShell()'), /fbInit\(\)\.then\(rerender\)/.test(ui), /await loadJs\(FB_JS\[0\]\); await Promise\.all\(FB_JS\.slice\(1\)\.map\(loadJs\)\)/.test(ui)],
    [true, false, true]);
  sc.eq('(72) 곁 자료(예배팀 일정 · 연락처)가 와서 다시 그리는 것은 모아 한 번(laterRender) · 책은 바로(맞추는 중… 을 곧장 지움)',
    [/S\.worship = d\.exists \? d\.data\(\) : null; laterRender\(\);/.test(ui), /if \(k === 'phones' \|\| k === 'bteam' \|\| k === 'bserve'\) laterRender\(\);/.test(ui), /function laterRender\(\) \{ if \(laterRender\.t\) return;/.test(ui), /bsMigrate\(\);\s*if \(!editing\(\)\) rerender\(\);/.test(own)],
    [true, true, true, true]);
  sc.eq('(72) 맞춘 시간 · 책 크기는 개발자(HB)만 메뉴 → 계정에 · 처음 한 번만 잼 · 저장하지 않음 (B3d-2: 이름 syncInfo — syncLine 은 맨 위 안내 줄이 써서 덮였다)',
    [/function syncInfo\(\) \{ if \(!isDev\(\) \|\| !FB\.syncMs\) return '';/.test(ui), /'계정과 맞춰져 있습니다' \+ syncInfo\(\)/.test(ui), /function syncTimed\(book\) \{ if \(FB\.synced \|\| FB\.syncMs\) return;/.test(ui), /syncMs[^\n]*lsSet|lsSet[^\n]*syncMs/.test(ui)],
    [true, true, true, false]);
}


// (73) 1123-B B3d-2 — 아이패드에서 '오히려 오래' · 측정 줄이 안 보임. 잰 숫자는 ROADMAP B3d-2 · rota.perf.mjs(사파리 줄)
{
  // 같은 이름 함수가 둘이면 뒤의 것이 앞의 것을 소리 없이 덮는다(core 와 화면 덩어리는 같은 전역) — syncLine(측정 줄) · svSet(분당 예배위원 칸 넣기)이 그랬다
  const names = (HTML.match(/^(?:async )?function [A-Za-z0-9_$]+/gm) || []).map(x => x.replace(/^(?:async )?function /, ''));
  sc.eq('(73) 이 앱 안에 같은 이름 함수가 둘인 곳 없음', names.filter((x, i) => names.indexOf(x) !== i), []);
  const ui = HTML.slice(HTML.indexOf('</script>', HTML.indexOf('<script id="rotation-core">')));
  const init = ui.slice(ui.indexOf('async function fbInit('), ui.indexOf('async function fbLogin('));
  sc.eq('(73) 사파리: 구글 로그인에서 돌아오는 중이 아니면 로그인 도구가 구글 스크립트 · 숨은 창을 기다리지 않음(quickAuth) · 돌아오는 중이면 예전 그대로 · 로그인 전 기기는 상태가 온 뒤 미리 준비',
    [/FB\.auth = FB\.app\.auth\(\); quickAuth\(\);/.test(init), /function quickAuth\(\) \{\s*if \(gRedirPending\(\)\) return;[^]*?'_shouldInitProactively', \{ configurable: true, get: \(\) => false \}/.test(init),
      /if \(redir\) FB\.auth\.getRedirectResult\(\)/.test(init), /if \(!u\) \{ leaveTeam\(\); if \(!redir\) FB\.auth\.getRedirectResult\(\)/.test(init),
      /firebase:pendingRedirect/.test(init), (ui.match(/lsSet\(GREDIR_KEY, Date\.now\(\)\); return await FB\.auth\.signInWithRedirect\(pr\)/g) || []).length],
    [true, true, true, true, true, 2]);
  sc.eq('(73) 단계별 시각(도구 · 로그인 · 팀 · 책 받음 · 그림)은 개발자만 · 이 기기에만(지난 다섯 번) · 계정에 안 올림',
    [/if \(isDev\(\)\) lsSet\(PERF_KEY,/.test(ui), /PERF[^\n]*\.set\(|collection\([^\n]*PERF/.test(ui), ['tool', 'auth', 'team', 'book'].every(k => ui.includes(`perfMark('${k}')`)), (ui.match(/perfDone\(\);?/g) || []).length >= 2],
    [true, false, true, true]);
}


// (74) 1123-B B3e — 섬기는 분 불러오기 띠
{
  const ui = HTML.slice(HTML.indexOf('</script>', HTML.indexOf('<script id="rotation-core">')));
  const w = ui.slice(ui.indexOf('function gsBandWaiting('), ui.indexOf('\n}', ui.indexOf('function gsBandHtml(')));
  sc.eq('(74) 기다림: 로그인 뒤 두 표(bteam · bserve) 첫 답 전 · 로그인 확인 전엔 이 기기에 로그인했던 적이 있을 때만 · 미리보기 없음 · 문구(HB 글)',
    [/if \(DEMO\) return false; if \(FB\.user\) return !!FB\.role && !\('bteam' in S\.gs && 'bserve' in S\.gs\); return !FB\.ready && !!UIS\.uid;/.test(w), /부산 섬기는 분을 불러 오고 있습니다/.test(w), /role="status"/.test(w)],
    [true, true, true]);
  sc.eq('(74) 움직임 셋 무작위(열 때 한 번 고름) · B(모여 한 몸)는 빠르게(4.2 → 2.8초) · 동작 줄이기면 멈춘 모양',
    [/const BAND_ANIM = \['lamps', 'body', 'call'\]\[Math\.floor\(Math\.random\(\) \* 3\)\]/.test(ui), /\.bmark\.body i\{[^}]*animation:bGather 2\.8s/.test(HTML), /prefers-reduced-motion: reduce\)\{\.bmark i\{animation:none/.test(HTML)],
    [true, true, true]);
  sc.eq('(74) 표가 오면 그 한 번만 스르륵 들어옴(arrive) · 그 주 표가 없으면 접힘(gsband-gone) · 표가 오거나 못 읽어도 다시 그림',
    [/\$\{was \? ' arrive' : ''\}/.test(ui), /if \(!b\) return was \? '<div class="gsband-gone"><\/div>' : '';/.test(ui), /S\.gs\[k\] = null; seen\.add\(k\); if \(k === 'bteam' \|\| k === 'bserve'\) laterRender\(\);/.test(ui)],
    [true, true, true]);
}


// (75) 1123-B B3b — 설교 본문을 Monday 에서 (HB 결정 D2). 본문 글은 실제 보드(11/24)에서 본 꼴 — 이름은 지어낸 것.
{
  sc.eq('(75) 66권 · 한글 이름 · 줄임 모두 다름 · 번호 책은 같은 영어 이름을 번호로 가름',
    [A.BV_BOOKS.length, new Set(A.BV_BOOKS.map(b => b[0])).size, new Set(A.BV_BOOKS.map(b => b[1])).size, A.BV_BOOKS.filter(b => b[3]).length], [66, 66, 66, 17]);
  const K = t => A.verseKo(t);
  sc.eq('(75) 영어 이름 · 줄임 · 번호(붙여 · 띄어 · 로마 숫자 · First) → 한글',
    ['Matthew 9:14-17', 'Matt. 8:28-34', '2 Samuel 3:1-39 (whole chapter)', '1 Sam.28:1-25', '1Samuel 3 (whole chapter)', '1  Samuel 17:1-58', 'II Kings 5:1-14', 'First Corinthians 13', '1 Cor. 13:4-13', 'Eph. 6:1-9', 'Hebrew 4:1-16', 'Number 12:1-16 (Whole Chapter)', 'Psalm 52 (whole Psalm)', 'Song of Solomon 2:1-7', 'Rev. 3:1-22', 'judges 6:33-40; 7:1-25'].map(K),
    ['마태복음 9:14-17', '마태복음 8:28-34', '사무엘하 3:1-39', '사무엘상 28:1-25', '사무엘상 3장', '사무엘상 17:1-58', '열왕기하 5:1-14', '고린도전서 13장', '고린도전서 13:4-13', '에베소서 6:1-9', '히브리서 4:1-16', '민수기 12:1-16', '시편 52편', '아가 2:1-7', '요한계시록 3:1-22', '사사기 6:33-40, 7:1-25']);
  sc.eq('(75) 한글 이름 · 줄임 · 장 절 꼴 · 물결 · 긴 줄 → 같은 꼴',
    ['[약1:12-27]', '갈 5:16-26', '요6:35-40', '요한복음 14:25~27', '마가복음 5장 25-41절', '요한복음 3장11절~21절', '시편 27편', '고린도후서 10장', '마태 16:13-19', '고린도 전서 15:45', '사무엘 상 3:1', '에베소서 1장 3–14절', '3부 : 마14:25~33', '대하30-31, 암9'].map(K),
    ['야고보서 1:12-27', '갈라디아서 5:16-26', '요한복음 6:35-40', '요한복음 14:25-27', '마가복음 5:25-41', '요한복음 3:11-21', '시편 27편', '고린도후서 10장', '마태복음 16:13-19', '고린도전서 15:45', '사무엘상 3:1', '에베소서 1:3-14', '마태복음 14:25-33', '역대하 30-31장, 아모스 9장']);
  sc.eq('(75) 여럿: 다른 책은 이름마다 · 같은 책은 이름 한 번 · 다음 책 앞 번호(1 John)는 장이 아님 · 장 넘는 범위 · 같은 장의 절 · 괄호 덧말 건너뜀',
    ['이사야 6:1–8, 누가복음 5:37–39', '2 Tim. 1:6-12; 1 John 3:10-15; John 5:24', '고전 3:1-17, 고전 6:12-20', 'Galatians 2:15-3:9', '롬 7:19 ~ 8:17', 'Hebrew 11:1,2,8-10', 'Judges 10 (whole chapter); 11:1-28', '요일2:15-17 / 요이1:6-11', '1 Sam. \n21:10-15; 22:1-5; Psalm 34:1-22'].map(K),
    ['이사야 6:1-8, 누가복음 5:37-39', '디모데후서 1:6-12, 요한일서 3:10-15, 요한복음 5:24', '고린도전서 3:1-17, 6:12-20', '갈라디아서 2:15-3:9', '로마서 7:19-8:17', '히브리서 11:1, 2, 8-10', '사사기 10장, 11:1-28', '요한일서 2:15-17, 요한이서 1:6-11', '사무엘상 21:10-15, 22:1-5, 시편 34:1-22']);
  sc.eq('(75) 제목 · 설명 글 속 본문만 · 달 이름(Mar.) · 사람 말(I · 마음 · 수요)은 책이 아님',
    ['Text: Matthew 5:1-12  (same passage as last week)', 'Sunday AM (October 6, 2024): Text: Psalm 29:1-2; Psalm 27:1-14', 'Lifeline (Mar. 3, 2025): Job 3', 'Isa 6:1-8', '제목: 마음과 목숨과 뜻\n마가복음 12:28~34', '수요 1:1'].map(K),
    ['마태복음 5:1-12', '시편 29:1-2, 27:1-14', '욥기 3장', '이사야 6:1-8', '마가복음 12:28-34', '']);
  sc.eq('(75) 모르면 빈 글(짐작하지 않음): 책 없음 · 번호 없는 번호 책 · 장 앞 다른 말 · 읽는 길이 둘 · 빈 글',
    ['다니엘 무비', '(없음; 기도회)', '음악극', 'Samuel 3', 'Leviticus chapters 20-22', '신명기 10-12~11-1', 'John -15:1~17', '', null].map(K), ['', '', '', '', '', '', '', '', '']);
  // 그 주 Monday 목록 (서버 /verses 꼴)
  const VS = [{ d: '2026-11-27', k: 'fri', bu: [], n: 'Encounter', v: 'John 14:6-31' }, { d: '2026-11-29', k: 'sun', bu: [], n: 'Sunday Morning', v: 'Matt. 9:9-13' },
    { d: '2026-11-29', k: 'll', bu: [], n: 'Lifeline', v: '2 Samuel 3:1-39 (whole chapter)' }, { d: '2026-11-25', k: 'wed', bu: [], n: '수요', v: '갈 5:16-26' }];
  const S13 = [{ d: '2026-11-29', k: 'sun', bu: ['2'], n: 'Sunday 2부 Morning', v: '신명기 10:12-22' }, { d: '2026-11-29', k: 'sun', bu: ['1', '3'], n: 'Sunday 1부,3부 Morning', v: '에베소서 1장 3–14절' }];
  const mv = (L, x) => { const r = A.ktMonVerse(L, x, '2026-11-29'); return r && r.ko; };
  sc.eq('(75) 예배마다 본문: 주일 1 · 2 · 3부 = Sunday Morning · LL = Lifeline · 금요 = 그 금요(날짜) · 틀에 예배 없음 = 그 주일 2부 · 부마다 다르면 그 부 · 없으면 null',
    [mv(VS, { side: 'sun', svc: '1', date: '2026-11-29' }), mv(VS, { side: 'sun', svc: 'LL', date: '2026-11-29' }), mv(VS, { side: 'fri', svc: '', date: '2026-11-27' }), mv(VS, null),
      mv(S13, { side: 'sun', svc: '1', date: '2026-11-29' }), mv(S13, { side: 'sun', svc: '2', date: '2026-11-29' }), mv(S13, null), A.ktMonVerse([], null, '2026-11-29'), A.ktMonVerse(VS, { side: 'sun', svc: '2', date: '2026-11-22' }, '2026-11-29')],
    ['마태복음 9:9-13', '사무엘하 3:1-39', '요한복음 14:6-31', '마태복음 9:9-13', '에베소서 1:3-14', '신명기 10:12-22', '신명기 10:12-22', null, null]);
  const team = { sun: [{ date: '2026-11-29', svc: '2', relay: false, cells: { 봉독: ['고은결'] } }, { date: '2026-11-29', svc: 'LL', relay: false, cells: { 봉독: ['도하율'] } }],
    fri: [{ date: '2026-11-27', name: '인카운터', relay: false, cells: { 예배인도: ['이목사'] } }], roles: { sun: [], fri: [] } };
  const C = o => Object.assign({ team, serve: null, sun: '2026-11-29', today: '2026-11-28', txt: '', staff: [], verses: VS }, o || {});
  const F = (t, o) => A.ktFill(t, C(o));
  sc.eq('(75) {본문}: 손으로 적은 것이 없으면 Monday(봉독 틀 = 2부) · 적으면 그것이 이김 · Monday 도 없으면 그 줄 뺌',
    [F(A.KT_BASE[0].t).text, F(A.KT_BASE[0].t, { txt: '요한복음 3:16' }).text, F(A.KT_BASE[0].t, { verses: [] }).drop],
    ['내일 합독위원은 고은결 성도님이십니다.\n\n본문은 마태복음 9:9-13입니다.', '내일 합독위원은 고은결 성도님이십니다.\n\n본문은 요한복음 3:16입니다.', 1]);
  sc.eq('(75) {본문} 은 그 줄의 예배(LL 줄 = Lifeline · 금요 줄 = 그 금요) · {2부 본문} · {LL 본문} · {금요 본문} = 그 예배(시트 표가 없어도) · 손으로 적은 칸은 {본문} 만',
    [F('LL {LL 봉독} — {본문}\n{금요} {본문}').text, F('{2부 본문} / {LL 본문} / {금요 본문}', { txt: '손글' }).text, F('{LL 본문}', { team: null }).text],
    ['LL 도하율 — 사무엘하 3:1-39\n인카운터 요한복음 14:6-31', '마태복음 9:9-13 / 사무엘하 3:1-39 / 요한복음 14:6-31', '사무엘하 3:1-39']);
  sc.eq('(75) 한글로 못 바꾼 본문은 그 줄을 뺌(영어를 카톡에 보내지 않음) · 쓴 본문 기록(판 안내용: 예배 · 한글 · 원문)',
    [F('본문 {본문}\n끝', { verses: [{ d: '2026-11-29', k: 'sun', bu: [], n: 'x', v: '다니엘 무비' }] }).text, J(F('{2부 봉독} {본문}\n{LL 본문}').verse)],
    ['끝', [{ label: '2부', hand: '', ko: '마태복음 9:9-13', raw: 'Matt. 9:9-13', n: 'Sunday Morning', u: '' }, { label: 'LL', hand: '', ko: '사무엘하 3:1-39', raw: '2 Samuel 3:1-39 (whole chapter)', n: 'Lifeline', u: '' }]]);
  sc.eq('(75) 끼울 칸 단추: Monday 에 본문이 있는 예배마다 \'예배 본문\'(목록을 줄 때만 — 예전 단추는 그대로)',
    [A.ktTokens(team, null, '2026-11-29', VS).map(x => x.k).filter(k => /본문/.test(k)), A.ktTokens(team, null, '2026-11-29').map(x => x.k).filter(k => /본문/.test(k))],
    [['본문', '금요 본문', '2부 본문', 'LL 본문'], ['본문']]);
  sc.eq('(75) 서버 답 다듬기: 모르는 갈래 · 틀린 날짜 · 빈 본문 버림 · 부 표시는 1 ~ 3 만 · 글 자름',
    J(A.ktVerses([{ d: '2026-11-29', k: 'sun', bu: ['2', '9', 3], n: 'x'.repeat(90), v: 'y'.repeat(400) }, { d: '2026-11-29', k: 'zz', v: 'a' }, { d: '11/29', k: 'sun', v: 'a' }, { d: '2026-11-29', k: 'll', v: '  ' }, null, 'x']).map(x => [x.k, x.bu, x.n.length, x.v.length])),
    [['sun', ['2'], 60, 300]]);
  const V0 = F('{2부 봉독} {본문}\n{LL 본문}').verse;
  sc.eq('(75) 안내 줄: 읽는 중 · Monday 본문(예배별) · 손으로 적음(비우면 Monday) · 못 바꿈(원문 보여 손으로) · 아직 없음 · 연결 없음(HB · 교역자) · 서버 다시 올리기 전',
    [A.ktVerseNote([{ label: '2부', hand: '', ko: '', raw: '', n: '' }], 'busy', true, false), A.ktVerseNote(V0, '', true, false), A.ktVerseNote(V0, '', true, true),
      A.ktVerseNote(F('{본문}', { verses: [{ d: '2026-11-29', k: 'sun', bu: [], n: 'x', v: '다니엘 무비' }] }).verse, '', true, false), A.ktVerseNote(F('{본문}', { verses: [] }).verse, '', true, false),
      A.ktVerseNote(V0, 'nokey', true, false), A.ktVerseNote(V0, 'nokey', false, false), A.ktVerseNote(V0, 'old', false, false)],
    ['Monday 에서 본문을 읽는 중…', 'Monday 본문 — 2부 마태복음 9:9-13 · LL 사무엘하 3:1-39', '손으로 적은 본문을 씁니다\n비우면 Monday 본문 — 2부 마태복음 9:9-13 · LL 사무엘하 3:1-39',
      'Monday 본문을 한글로 바꾸지 못했습니다 — 2부 \'다니엘 무비\' · 본문 칸에 적어 주세요', 'Monday 에 이 주 본문이 아직 없습니다 (2부)',
      'Monday 연결이 없어 본문을 못 가져왔습니다 · 광고 판에서 연결할 수 있습니다', 'Monday 본문을 못 가져왔습니다 · 본문 칸에 적어 주세요', 'Monday 본문 가져오기는 서버를 다시 올린 뒤에 됩니다 · 그 전에는 본문 칸에 적어 주세요']);
  const ui = HTML.slice(HTML.indexOf('</script>', HTML.indexOf('<script id="rotation-core">')));
  const vl = ui.slice(ui.indexOf('async function vrsLoad('), ui.indexOf('function vrsPaint('));
  sc.eq('(75) 읽기 길: 서버 monday /verses(광고와 같은 길 · 교역자는 HB 로테이션) · 앱이 api.monday.com 을 부르지 않음 · 이 기기 사본만(책 · 계정에 안 씀) · 같은 주 10분에 한 번 · AI 안 부름',
    [/mfn\('\/verses', \{ owner: FB\.team \|\| FB\.user\.uid, sun \}\)/.test(vl), /api\.monday\.com/.test(HTML), /lsSet\(VRS_KEY,/.test(vl), /FB\.db\.|saveBook|cloudSave|\.set\(|\.update\(/.test(vl), /600e3/.test(vl), /gemini|generativelanguage|openai/i.test(vl + ui.slice(ui.indexOf('function ktLive('), ui.indexOf('function ktCopy(')))],
    [true, false, true, false, true, false]);
  sc.eq('(75) 화면: {본문} 이 든 틀만 읽음 · 본문 칸 빈 자리에 Monday 본문 · 안내 줄 · 본문을 적는 중에는 판을 다시 그리지 않음(글만)',
    [/if \(vrsNeed\(tpl\)\) vrsLoad\(P\.sun\);/.test(ui), /placeholder="\$\{esc\(ktVerseHolder\(v0\)\)\}"/.test(ui), /id="kt-vh"/.test(ui), /if \(editing\(\) \|\| P\.ked\) return ktLive\(\);/.test(ui)], [true, true, true, true]);
}


// (76) 1122-V S2d — HB 11/26: 연락처 가져오기 판에서 후보 · 찾기로 골라 '계정에 저장' 했는데 다시 열면(새로 고침 · 다른 기기도) 28명이 다시 '없음'.
//   까닭 둘: ① 판의 '아직 번호가 없는 분' 이 연락처 파일 맞추기(multi · miss)만 보고 계정에 둔 번호를 안 봄(저장 뒤 고른 것을 비우니 곧바로 다시 '없음')
//            ② 다음 저장 때 저절로 맞춘 번호가 계정의 고른 번호를 덮음(같은 이름은 새것이 이김). 이름 · 번호는 모두 지어낸 것.
{
  const C = [{ name: '가온누리', tels: ['010-0000-7001', '010-0000-7002'] }, { name: '다온 엄마', tels: ['010-0000-7003'] }, { name: '라희', tels: ['010-0000-7004'] }, { name: '아무개', tels: ['010-0000-7009'] }];
  const names = ['가온누리', '다온', '라희', '마루', '바다'], R = A.phMatch(names, C);
  sc.eq('(76) 바탕: 가온누리 = 번호 여럿 · 다온 = 이름 속에 든 것(near) · 라희 = 꼭 같음 · 마루 · 바다 = 못 찾음', [R.multi, Object.keys(R.hit).map(k => k + ':' + R.hit[k].how), R.miss], [['가온누리'], ['다온:near', '라희:same'], ['마루', '바다']]);
  const pick = { 가온누리: { n: '가온누리', p: '010-0000-7002', src: '가온누리', how: 'pick' }, 마루: { n: '마루', p: '010-0000-7009', src: '아무개', how: 'pick' }, 다온: { n: '다온', p: '010-0000-7010', src: '찾음', how: 'pick' } };
  const s1 = A.phMerge(null, Object.assign({}, R.hit, pick), 1);
  const cloud = A.phDoc(JSON.parse(JSON.stringify(s1.doc)));   // 계정에 갔다 온 것(다시 열기 · 새로 고침 · 다른 기기)
  sc.eq('(76) 저장: 고른 셋 · 맞춘 하나 · 고름 표시는 계정에 갔다 와도 남음', [A.phOf(cloud, '가온누리'), A.phOf(cloud, '마루'), A.phOf(cloud, '다온'), A.phOf(cloud, '라희'), cloud.by['다온'].how, cloud.by['라희'].how],
    ['010-0000-7002', '010-0000-7009', '010-0000-7010', '010-0000-7004', 'pick', undefined]);
  const P = A.phPlan(A.phMatch(names, C), cloud, {});   // 판을 닫고 다시 열기 — 고른 것(PH.pick)은 비었고 같은 파일로 다시 맞춤
  sc.eq('(76) 다시 열기: 계정에 번호가 있는 분은 \'아직 번호가 없는 분\' 에 없음(바다만) · 계정 번호로 보임 · 고친 것 없음',
    [P.open, P.kept.map(x => [x.n, x.p]).sort(), P.near.map(x => x.n), P.newN], [[['바다', '못 찾음']], [['가온누리', '010-0000-7002'], ['다온', '010-0000-7010'], ['마루', '010-0000-7009']], [], 0]);
  const s2 = A.phMerge(cloud, Object.assign({}, A.phMatch(names, C).hit), 2);
  sc.eq('(76) 다음 저장: 저절로 맞춘 번호가 고른 번호를 덮지 않음(다온 그대로) · 올릴 것 없음', [s2.changed, A.phOf(s2.doc, '다온'), s2.keys], [false, '010-0000-7010', []]);
  const Pc = A.phPlan(A.phMatch(names, A.phFromCell({ c1: { n: '라희', p: '010-0000-7004' } })), cloud, {});   // 다른 기기 — 연락처 파일 없이 셀 inside 번호만
  sc.eq('(76) 다른 기기(파일 없이 셀 번호만): 계정에 둔 분은 \'없음\' 이 아님 · 번호 없는 바다만', [Pc.open.map(x => x[0]), Pc.kept.map(x => x.n).sort()], [['바다'], ['가온누리', '다온', '마루']]);
  const s3 = A.phMerge(cloud, { 다온: { n: '다온', p: '010-0000-7011', src: '다시', how: 'pick' }, 라희: { n: '라희', p: '010-0000-7005', src: '라희', how: 'same' } }, 3);
  sc.eq('(76) 다시 고르면 새로 고른 것 · 저절로 맞춘 분은 연락처 번호가 바뀌면 따라감 · 다른 분은 지우지 않음', [A.phOf(s3.doc, '다온'), A.phOf(s3.doc, '라희'), s3.keys.sort(), Object.keys(s3.doc.by).length], ['010-0000-7011', '010-0000-7005', ['다온', '라희'], 4]);
  const Pp = A.phPlan(R, cloud, { 바다: { n: '바다', p: '010-0000-7012', src: 'x', how: 'pick' } });
  sc.eq('(76) 고르는 중: 고른 분은 \'없음\' 에서 빠지고 새로 올릴 것 1', [Pp.open, Pp.newN], [[], 1]);
  sc.eq('(76) 계정 문서 다듬기: 고름 표시는 pick 만 남김(모르는 값 버림)', [A.phDoc({ v: 1, by: { 가: { n: '가', p: '010-0000-1111', how: 'zz' } } }).by['가'].how, A.phDoc({ v: 1, by: { 가: { n: '가', p: '010-0000-1111', how: 'pick' } } }).by['가'].how], [undefined, 'pick']);
  const ui = HTML.slice(HTML.indexOf('</script>', HTML.indexOf('<script id="rotation-core">')));
  const sv = ui.slice(ui.indexOf('async function phSave('), ui.indexOf('function phCandHtml('));
  sc.eq('(76) 화면: 판은 phPlan 으로 그림(계정 번호를 봄) · 저장은 계정 최신 판을 다시 읽어 더함(못 읽으면 안 씀 — 덮어쓰지 않게)',
    [/phPlan\(PH\.res, doc, PH\.pick\)/.test(ui), /gsRef\('phones'\)\.get\(\)/.test(sv), sv.indexOf("gsRef('phones').get()") < sv.indexOf("gsRef('phones').set("), /data-phopen="/.test(ui.slice(ui.indexOf('function panePhones('), ui.indexOf('function panePhones(') + 6000)) && /P\.kept/.test(ui)],
    [true, true, true, true]);
}

// (77) 1122-V S2e ① — 분당 예배위원 이름도 연락처 맞추기에(HB 11/26). 계정 명단(sv/people)의 이름을 phNames 의 more 로 더하기만. 이름은 지어낸 것.
{
  const sv = ['한빛솔', '이가람', '모아솔'];   // svPhNames(계정 명단) 이 주는 꼴 — 명단 다듬기 시험은 test_serve ⑯
  const book = { people: [{ id: 's1', name: '이가람', kind: 'staff' }] };
  sc.eq('(77) phNames 에 more 로 — 사람 탭과 같은 이름은 한 번만', A.phNames(null, null, book, [sv]).sort(), ['모아솔', '이가람', '한빛솔']);
  const R = A.phMatch(A.phNames(null, null, { people: [] }, [sv]), A.phPrepAll([{ name: '한빛솔', tels: ['010-0000-7101'] }, { name: '이가람 집사', tels: ['010-0000-7102'] }]));
  sc.eq('(77) 같은 맞추기 길: 예배위원 이름이 연락처와 맞음 · 없는 분은 miss', [Object.values(R.hit).map(x => x.n + ' ' + x.p).sort(), R.miss], [['이가람 010-0000-7102', '한빛솔 010-0000-7101'], ['모아솔']]);
  const ui = HTML.slice(HTML.indexOf('</script>', HTML.indexOf('<script id="rotation-core">')));
  const run = ui.slice(ui.indexOf('function phRun('), ui.indexOf('function phAll('));
  sc.eq('(77) 화면: phRun 이 예배위원 명단을 more 로 · 연락처 판을 열 때 명단을 읽음 · 예배위원 하루 판에도 이름 누르기',
    [/S\.book, \[svPhNames\(SV\.people\)\]\)/.test(run), /svPhLoad\(\)/.test(ui.slice(ui.indexOf('async function phOpen('), ui.indexOf('function phRun('))), /P\.kind === 'svday'/.test(ui.slice(ui.indexOf('function phPaintPane('), ui.indexOf('function phPaintPane(') + 300))],
    [true, true, true]);
  sc.eq('(1212-M) 개발 메뉴 이름 = 여는 판 제목(HB 12/12): 구글 자료 · 연락처 가져오기 · 분당 예배위원 배치표 · 분당 예배팀 일정 받기 · 메일에서 숙소 예약 찾기 · 불가한 날 현황 — 하는 일(data-act)은 그대로, 단추마다 그림',
    [["'mailscan', 'mailf', '메일에서 숙소 예약 찾기'", "'phones', 'phone', '연락처 가져오기'", "'gsopen', 'sheet', '구글 자료'", "'svopen', 'gent', '분당 예배위원 배치표'", "'wpull', 'harp', '분당 예배팀 일정 받기'", "'nobwin', 'calx', '불가한 날 현황'"].map(x => ui.slice(ui.indexOf('function menuPage('), ui.indexOf('function menuPage(') + 4500).includes('dv(' + x)),
      ['<b>구글 자료<', '<b>연락처 가져오기<', '<b>분당 예배위원 배치표<', '<b>불가한 날 현황<', '<b>메일에서 숙소 예약 찾기<'].map(x => ui.includes(x) || HTML.includes(x)),
      !/메뉴 → 개발 → (부산 예배위원|전화번호|불가 체크)/.test(ui)],
    [[true, true, true, true, true, true], [true, true, true, true, true], true]);
}

// (78) 1122-V S2f — HB 11/26 사진: 연락처에 다 있는데 '못 찾음 · 후보가 없습니다'. 까닭 = 그 창에 연락처 파일이 안 들어가 있었음(셀 inside 번호만으로 맞춤).
//   파일만 넣으면 맞는다(아래) — 화면이 '파일이 없다' 를 알려 주게. 이름 · 번호는 지어낸 것(사진의 꼴만 — 성 칸 비고 이름 칸에 띄어 씀 · 호칭 · 숫자 · 영문이 붙음)
{
  const vcf = 'BEGIN:VCARD\nVERSION:3.0\nN:;노 재희 형님;;;\nFN:노 재희 형님\nX-PHONETIC-FIRST-NAME:ㄴㅈㅎㅎㄴ\nTEL;type=CELL;type=VOICE;type=pref:010-0000-7801\nEND:VCARD\n'
    + 'BEGIN:VCARD\nVERSION:3.0\nN:;안 겨울 79 NF;;;\nFN:안 겨울 79 NF\nTEL;type=CELL:010-0000-7802\nTEL:+82 10-0000-7802\nEND:VCARD\n';
  const P = A.phPrepAll(A.phParseVcf(vcf)), R = A.phMatch(['노재희', '안겨울'], P);
  sc.eq('(78) 사진 꼴 연락처(띄어 쓴 이름 · 형님 · 79 NF)도 파일만 있으면 맞음 · 번호 둘(+82)은 하나로', [Object.values(R.hit).map(x => x.n + ' ' + x.p).sort(), R.miss], [['노재희 010-0000-7801', '안겨울 010-0000-7802'], []]);
  sc.eq('(78) 고르기 후보 · 찾기도 나옴', [A.phCands('노재희', P, 6).length, A.phCands('안겨울', P, 6).length, A.phSearch('겨울', P).length], [1, 1, 1]);
  const ui = HTML.slice(HTML.indexOf('</script>', HTML.indexOf('<script id="rotation-core">')));
  const pick = ui.slice(ui.indexOf('function phPickHtml('), ui.indexOf('function panePhones(')), pane = ui.slice(ui.indexOf('function panePhones('), ui.indexOf('function panePhones(') + 6000);
  sc.eq('(78) 화면: 파일이 없으면 맨 위 알림(셀 번호만으로 맞춤 · 아이폰 연락처는 파일로) · 파일 넣기 단추가 꽉 찬 단추 · 줄 까닭은 \'셀 번호에 없음\' · 고르기 칸에 파일 넣기 단추',
    [/!PH\.contacts && R \?/.test(pane) && /셀 inside 셀원 번호만으로 맞췄습니다/.test(pane), /class="btn\$\{PH\.contacts \? ' ghost' : ''\}" data-act="phfile"/.test(pane), /셀 번호에 없음/.test(pane), /if \(!PH\.contacts\) return `[^`]*data-act="phfile"/.test(pick)],
    [true, true, true, true]);
}

// (79) 1128-3 — 금요예배 네 갈래(AWAKE · REVIVED · ENCOUNTER · WORSHIP NIGHT)를 교역자마다 따로 맡김
{
  // 2026-12: 금요 4 · 11 · 18 · 25 → 첫 AWAKE · 둘 REVIVED · 셋 ENCOUNTER · 마지막(25) WN. 2026-10: 금요 2 · 9 · 16 · 23 · 30 → 넷째(23)는 이름 없음 · 30 WN
  sc.eq('(79) 금요 갈래: 12/4 fri1 · 12/11 fri2 · 12/18 fri3 · 12/25 friw · 10/23(다섯 중 넷째) 없음 · 10/30 friw · 주일은 없음',
    ['2026-12-04', '2026-12-11', '2026-12-18', '2026-12-25', '2026-10-23', '2026-10-30', '2026-12-06'].map(A.friKey), ['fri1', 'fri2', 'fri3', 'friw', '', 'friw', '']);
  const mk = no => A.normPerson({ id: 'p1', name: '가나다', roles: ['preach', 'offer'], no });
  const p0 = mk([]), pA = mk(['fri1|preach']), pW = mk(['friw|preach', 'friw|offer']), pOld = mk(['fri|preach']);
  sc.eq('(79) AWAKE 만 뺀 분: AWAKE 주 금요 설교 ✗ · 다른 금요 ✓ · 헌금 ✓', [A.canDo(pA, 'fri1', 'preach'), A.canDo(pA, 'fri2', 'preach'), A.canDo(pA, 'fri', 'preach', '2026-12-04'), A.canDo(pA, 'fri', 'preach', '2026-12-11'), A.canDo(pA, 'fri1', 'offer')], [false, true, false, true, true]);
  sc.eq('(79) WN 만 뺀 분: 마지막 금요(12/25) ✗ · 설교 · 헌금(WN 광고 포함) 둘 다', [A.canDo(pW, 'fri', 'preach', '2026-12-25'), A.canDo(pW, 'fri', 'offer', '2026-12-25'), A.canDo(pW, 'fri', 'notice', '2026-12-25'), A.canDo(pW, 'fri', 'preach', '2026-12-18')], [false, false, false, true]);
  sc.eq('(79) 옛 칸 fri|preach = 금요 전부 뺌(날짜 없이도 · 네 칸 모두)', [A.canDo(pOld, 'fri', 'preach'), A.canDo(pOld, 'fri', 'preach', '2026-12-04'), A.canDo(pOld, 'fri1', 'preach'), A.canDo(pOld, 'friw', 'preach'), A.canDo(pOld, 'fri', 'offer', '2026-12-04')], [false, false, false, false, true]);
  sc.eq('(79) 옛 칸은 눌러 고칠 때 네 칸으로 풀어 적음(그 일만)', [JSON.stringify(A.friNoOpen(['fri|preach', 'sun1|offer'], 'preach')), JSON.stringify(A.friNoOpen(['fri|preach'], 'offer'))], [JSON.stringify(['sun1|offer', 'fri1|preach', 'fri2|preach', 'fri3|preach', 'friw|preach']), JSON.stringify(['fri|preach'])]);
  sc.eq('(79) 저장 읽기: 네 칸 열쇠는 살고 모르는 칸은 버림 · 순서는 정해진 차례', [mk(['friw|offer', 'fri2|preach', 'xx|preach', 'sun1|preach']).no, p0.no], [['sun1|preach', 'fri2|preach', 'friw|offer'], undefined]);
  sc.eq('(79) 화면 칸: 설교 · 헌금의 금요는 네 갈래로 · 인도는 그대로', [A.roleSvcsUI('preach').join(), A.roleSvcsUI('lead').join(), A.svcShortUI('friw'), A.svcShortUI('wed')], ['sun1,sun2,sun3,ll,fri1,fri2,fri3,friw,wed', 'sun2,ll', 'WORSHIP NIGHT', '수요']);
}

// (80)~(86) 1128 D — 토요 모임 표 + 늦은 도착 '급함' (HB 11/28). 이름은 지어낸 것
{
  const SUN = '2026-12-06', SAT = '2026-12-05', TODAY = '2026-11-29', VID = 'v|' + SUN;
  const mkBook = (travel, days) => { const b = A.normBook(null);
    A.put(b, 'people', { id: 'p1', name: '가나다', roles: ['busan'], email: 'ga@example.com' }, 'u', 10);
    A.put(b, 'visits', { id: VID, who: ['p1'], days: days || '토일', travel: travel || [] }, 'u', 10); return b; };
  const V = (b) => b.visits.find(v => v.id === VID);
  const down = (time, mode) => ({ dir: 'down', mode: mode || '', time, who: '' });   // 이름이 빈 옛 기록 = 4시간(1212 교통편별 시간은 아래 (80-b))
  const ids = A.SAT_DEFAULTS.map(x => A.satmId(x.name)), [OB, TE, WT] = ids;

  // (80) 도착 시각 셈
  sc.eq('(80) 도착 = 내려감 출발 + 4시간(상수 하나) · 토 14:38 → 토 18:38', [A.ARRIVE_H, (r => [r.date, r.t, r.dep])(A.arriveOf(V(mkBook([down('토 14:38')]))))], [4, [SAT, '18:38', '토 14:38']]);
  sc.eq('(80) 요일이 없으면 머무는 첫날 · \'주일\' 도 읽음 · 밤 10시 반 출발은 다음 날 2:30', [
    (r => r.date + ' ' + r.t)(A.arriveOf(V(mkBook([down('9:10')])))),
    (r => r.date + ' ' + r.t)(A.arriveOf(V(mkBook([down('주일 07:00')])))),
    (r => r.date + ' ' + r.t)(A.arriveOf(V(mkBook([down('금 22:30')], '금토일'))))], [SAT + ' 13:10', SUN + ' 11:00', SAT + ' 02:30']);
  sc.eq('(80) 내려감이 여럿이면 먼저 닿는 쪽 · 올라옴은 안 봄 · 시각이 없으면 짐작하지 않음(null)', [
    A.arriveOf(V(mkBook([down('토 15:05'), down('토 10:00'), { dir: 'up', mode: 'KTX', time: '토 06:00', who: '' }]))).t,
    A.arriveOf(V(mkBook([down('토')]))), A.arriveOf(V(mkBook([{ dir: 'up', mode: 'KTX', time: '일 18:00', who: '' }]))), A.arriveOf(V(mkBook([])))], ['14:00', null, null, null]);

  // (1212-X · 80-b) 1212 교통편별 이동 시간 — KTX 3시간 30분 · 버스 6시간 · 자차 5시간 · 빈 이름 · 모르는 이름 = 4시간
  { const at = (mode) => (r => r.date + ' ' + r.t)(A.arriveOf(V(mkBook([down('토 10:00', mode)]))));
    sc.eq('(1212-X · 80-b) 토 10:00 출발 → KTX 13:30 · 버스 16:00 · 자차 15:00 · 빈 이름 · 모르는 이름 14:00', [at('KTX'), at('버스'), at('자차'), at(''), at('비행기')].map(x => x.slice(11)), ['13:30', '16:00', '15:00', '14:00', '14:00']);
    sc.eq('(1212-X · 80-b) 이름 변형(SRT · 기차 · 시외버스 · 자가용)도 같은 갈래', [at('SRT'), at('시외버스'), at('자가용')].map(x => x.slice(11)), ['13:30', '16:00', '15:00']);
    sc.eq('(1212-X · 80-b) 화면 글 · 여럿이면 먼저 닿는 쪽', [A.arriveBasis(A.arriveOf(V(mkBook([down('토 10:00', 'KTX')])))), A.arriveBasis(A.arriveOf(V(mkBook([down('토 10:00')])))), A.arriveBasis(A.arriveOf(V(mkBook([down('토 10:00', '버스'), down('토 10:30', 'KTX')]))))], ['출발 + 3시간 30분(KTX)', '출발 + 4시간', '출발 + 3시간 30분(KTX)']);
    const lateAt = (time, mode) => { const b = mkBook([down(time, mode)]); return A.satCheck(b, V(b)).rows.filter(r => r.late).length; };
    sc.eq('(1212-X · 80-b) 경계: 오벧에돔 15:30 − 30분 = 15:00 · KTX 11:30 출발은 괜찮고 11:31 은 늦음 · 버스 9:00 괜찮고 9:01 늦음 · 자차 10:00 괜찮고 10:01 늦음',
      [lateAt('토 11:30', 'KTX'), lateAt('토 11:31', 'KTX'), lateAt('토 09:00', '버스'), lateAt('토 09:01', '버스'), lateAt('토 10:00', '자차'), lateAt('토 10:01', '자차')], [0, 1, 0, 1, 0, 1]);
    // 교통편 목록 — 버스가 기본에 있고, 이미 저장된 목록에도 보이며, 지우면 다시 안 나타남
    const modes = (b) => A.optList(b, 'mode').map(o => o.name);
    const old = A.normBook(null); A.put(old, 'opts', { id: A.optId('mode', 'KTX'), type: 'mode', name: 'KTX', ord: 0 }, 'u', 5); A.put(old, 'opts', { id: A.optId('mode', '자차'), type: 'mode', name: '자차', ord: 1 }, 'u', 5);
    sc.eq('(1212-X · 80-b) 교통편 기본 = KTX · 자차 · 버스 / 옛 저장 목록에도 버스가 보임', [modes(A.normBook(null)), modes(old)], [['KTX', '자차', '버스'], ['KTX', '자차', '버스']]);
    A.optAdd(old, 'mode', '택시', null, 'u', 6);
    sc.eq('(1212-X · 80-b) 고치려고 건드리면 버스가 줄로 적히고 새 이름은 그 뒤', [(old.opts || []).some(o => o.id === A.MODE_BUS_ID && !o.del), modes(old)], [true, ['KTX', '자차', '버스', '택시']]);
    A.drop(old, 'opts', A.MODE_BUS_ID, 'u', 7);
    sc.eq('(1212-X · 80-b) 목록 관리에서 버스를 지우면 다시 안 나타남', [modes(old), A.optList(Object.assign(A.normBook(null), { opts: [{ id: A.optId('mode', 'KTX'), type: 'mode', name: 'KTX', ord: 0 }, { id: A.MODE_BUS_ID, type: 'mode', name: '버스', ord: 1, del: 1 }] }), 'mode').map(o => o.name)], [['KTX', '자차', '택시'], ['KTX']]); }

  // (81) 여유 시간 — 오벧에돔 15:30 · 여유 30 → 15:00 까지 도착이면 괜찮음
  const lateOf = (b) => A.satCheck(b, V(b)).rows.filter(r => r.late).map(r => r.m.name);
  sc.eq('(81) 처음 셋: 오벧에돔 15:30 · 중고등부 교사 17:00 · 예배팀 19:30 · 여유 30분 · 대처 방식', A.satList(A.normBook(null)).map(m => [m.name, m.t, m.pad, m.fix.join()]),
    [['오벧에돔', '15:30', 30, 'names'], ['중고등부 교사 모임', '17:00', 30, 'move,skip,other'], ['예배팀 모임', '19:30', 30, 'time,sub,late,talk']]);
  sc.eq('(81) 11:00 출발(15:00 도착) = 안 늦음 · 11:05 = 오벧에돔만 · 15:05(19:05) = 셋 다 · 19:00 도착은 예배팀(19:30 − 30분)에 맞음', [lateOf(mkBook([down('토 11:00')])), lateOf(mkBook([down('토 11:05')])), lateOf(mkBook([down('토 15:05')])), lateOf(mkBook([down('토 15:00')]))],
    [[], ['오벧에돔'], ['오벧에돔', '중고등부 교사 모임', '예배팀 모임'], ['오벧에돔', '중고등부 교사 모임']]);
  { const b = mkBook([down('토 11:05')]); A.satEdit(b, OB, { pad: 0 }, 'u', 20);
    sc.eq('(81) 여유를 0분으로 고치면 15:05 도착도 괜찮음 · 금요일 도착이면 모두 괜찮음', [lateOf(b), lateOf(mkBook([down('금 20:00')], '금토일'))], [[], []]); }
  sc.eq('(81) 토요일이 없는 부산 일정(주일만)은 묻지 않음 · 도착을 모르면 late = null', [A.satCheck(mkBook([down('일 05:00')], '일'), V(mkBook([down('일 05:00')], '일'))).rows.length, A.satCheck(mkBook([]), V(mkBook([]))).rows.map(r => r.late)], [0, [null, null, null]]);

  // (82) 알림 판 '급함'
  const sat = (b, o) => A.alertsOf(b, TODAY, o).items.filter(x => x.kind === 'satm');
  { const b = mkBook([down('토 15:05')]), al = sat(b);
    sc.eq('(82) 늦은 모임마다 급함 한 줄(토요일 날짜 · 모임 시각 차례)', al.map(x => [x.cat, x.date, x.t]), [['urgent', SAT, '15:30'], ['urgent', SAT, '17:00'], ['urgent', SAT, '19:30']]);
    sc.eq('(82) 문구: 대처 방식에 맞게', al.map(x => x.main), ['부산에 늦게 도착하여 오벧에돔 기도인도가 어려워 보입니다', '부산에 늦게 도착하여 중고등부 교사 모임 참석이 어려워 보입니다', '부산에 늦게 도착하여 예배팀 모임 기도인도가 어려워 보입니다']);
    sc.eq('(82) 부탁 줄: 오벧에돔은 2명 · 나머지는 고를 것 · 도착 · 모임 시각', [al[0].sub.split(' — ')[0], al[1].sub.startsWith('날짜 · 시간 조정 · 이번 주 스킵 · 다른 대안 가운데 하나를 정해 적어 주세요 — '), / — 도착 약 19:05 · 모임 15:30 · 가나다$/.test(al[0].sub)],
      ['부산 성도분들 중에 기도 인도를 맡길 2명을 대화하시고 적어 주세요', true, true]);
    sc.eq('(82) 누르면 그 부산 일정 토요 모임 판의 그 모임 자리', [JSON.stringify(al[0].to), al[0].go, JSON.stringify(A.colTarget(V(b), 'sat', OB))], [JSON.stringify({ visit: VID, col: 'sat', i: OB }), '토요 모임 판', JSON.stringify({ sec: 'sat', i: -1, focus: 'sat-' + OB.slice(3) })]);
    sc.eq('(82) 교역자 판: 자기 부산 일정이면 같은 줄 · \'HB 께 알려 주세요\' · 남의 일정은 없음', [sat(b, { staff: 'p1' }).length, /HB 께 알려 주세요/.test(sat(b, { staff: 'p1' })[0].sub), sat(b, { staff: 'p9' }).length], [3, true, 0]);
    sc.eq('(82) 교통편 시각이 없으면 급함을 짐작해 내지 않음(교통 미정 줄은 그대로)', [sat(mkBook([])).length, A.alertsOf(mkBook([]), TODAY).items.filter(x => x.kind === 'travel').length], [0, 1]);
    sc.eq('(82) 지난 토요일(오늘이 주일)은 안 냄', A.alertsOf(b, SUN).items.filter(x => x.kind === 'satm').length, 0);
  }

  // (83) 해결 처리 — 대처가 다 차면 그 모임만 빠짐
  { const b = mkBook([down('토 15:05')]), left = () => sat(b).map(x => x.main.split(' ')[3]);
    A.put(b, 'sats', { id: A.satsId(VID.slice(2), OB), n: '오벧에돔', c: 'names', names: ['라마'] }, 'u', 30);
    sc.eq('(83) 오벧에돔 이름 하나만 = 아직 급함', left(), ['오벧에돔', '중고등부', '예배팀']);
    A.put(b, 'sats', { id: A.satsId(SUN, OB), n: '오벧에돔', c: 'names', names: ['라마', '바사'] }, 'u', 31);
    A.put(b, 'sats', { id: A.satsId(SUN, TE), n: '중고등부 교사 모임', c: 'move' }, 'u', 31);
    sc.eq('(83) 둘 다 적으면 오벧에돔만 빠짐 · 날짜 조정은 메모가 있어야', left(), ['중고등부', '예배팀']);
    A.put(b, 'sats', { id: A.satsId(SUN, TE), n: '중고등부 교사 모임', c: 'move', memo: '주일 아침 9시로' }, 'u', 32);
    A.put(b, 'sats', { id: A.satsId(SUN, WT), n: '예배팀 모임', c: 'late' }, 'u', 32);
    sc.eq('(83) 메모 · 기도 순서만 뒤로(고르기만) → 급함 없음', left(), []);
    sc.eq('(83) 적은 글: 판 · 목록에 보일 줄', A.satNotes(b, V(b)).map(x => [x.name, x.done, x.text]),
      [['오벧에돔', true, '대체 기도인도자 두 분 라마 · 바사'], ['중고등부 교사 모임', true, '날짜 · 시간 조정 — 주일 아침 9시로'], ['예배팀 모임', true, '기도 순서만 뒤로']]);
    sc.eq('(83) 내 일정 부산 준비에도 토요 모임 줄(해결 = done)', A.tripChecks(b, V(b), 'p1').items.filter(x => x.key === 'sat').map(x => x.state), ['done', 'done', 'done']);
    A.drop(b, 'sats', A.satsId(SUN, WT), 'u', 33);
    sc.eq('(83) 기록을 지우면(표지) 다시 급함 · 부산 준비 todo', [left(), A.tripChecks(b, V(b), 'p1').items.filter(x => x.key === 'sat').map(x => x.state)], [['예배팀'], ['done', 'done', 'todo']]);
    sc.eq('(83) 빈 기록(고름 · 이름 · 메모 모두 없음)은 줄이 되지 않음 · 모르는 대처는 비움 · 빈 이름 칸은 끝에서 걷음', [A.normSat({ id: A.satsId(SUN, OB), c: '', names: ['', ''], memo: ' ' }), A.normSat({ id: A.satsId(SUN, OB), c: 'xx', memo: '메모' }).c, A.normSat({ id: A.satsId(SUN, OB), c: 'names', names: ['라마', '', ''] }).names], [null, '', ['라마']]);
  }

  // (84) 목록 편집 — 이름 · 시작 · 여유 · 대처 · 차례 · 지우기
  { const b = mkBook([down('토 15:05')]);
    const d1 = J(b), d2 = J(b); A.satEnsure(d1, 'u', 40); A.satEnsure(d2, 'v', 41);
    sc.eq('(84) 처음 고칠 때 처음 셋을 정해진 id 로 적음(두 기기가 따로 해도 같은 줄)', [d1.satm.map(x => x.id), A.mergeBook(d1, d2).satm.length], [ids.slice().sort(), 3]);
    A.satEdit(b, WT, { name: '예배팀 기도 모임', t: '19:00', pad: 15, fix: ['talk', 'sub', 'xx'] }, 'u', 42);
    sc.eq('(84) 고치기: 이름 · 시각 · 여유 · 대처(정해진 차례 · 모르는 것 버림)', (m => [m.name, m.t, m.pad, m.fix])(A.satList(b).find(m => m.id === WT)), ['예배팀 기도 모임', '19:00', 15, ['sub', 'talk']]);
    sc.eq('(84) 같은 값이면 안 씀', A.satEdit(b, WT, { pad: 15 }, 'u', 43), false);
    const nid = A.optAdd(b, 'satm', '셀 리더 모임', null, 'u', 44); A.satEdit(b, nid, { t: '13:00' }, 'u', 45);
    sc.eq('(84) 더하기(목록 관리 길 optAdd) · 맨 뒤 · 처음 대처 \'다른 대안\'', A.satList(b).map(m => m.name + ' ' + m.t + ' ' + m.fix.join()).slice(-1), ['셀 리더 모임 13:00 other']);
    sc.eq('(84) 끌어 차례(optReorder 같은 길)', [A.optReorder(b, 'satm', [nid, OB, TE, WT], 'u', 46), A.satList(b).map(m => m.id)], [true, [nid, OB, TE, WT]]);
    A.put(b, 'sats', { id: A.satsId(SUN, TE), n: '중고등부 교사 모임', c: 'other', memo: '다음 주로' }, 'u', 47);
    A.drop(b, 'satm', TE, 'u', 48);
    sc.eq('(84) 모임을 지우면 그 모임 경고만 사라짐', sat(b).map(x => x.main.split(' ')[3]), ['셀', '오벧에돔', '예배팀']);
    sc.eq('(84) 지난 토요일이면 \'늦음 · 대처 미정\' 은 빼고 적은 기록만(today 를 줄 때) · 안 주면 그대로', [A.satNotes(b, V(b), '2026-12-07').map(x => x.name), A.satNotes(b, V(b)).filter(x => !x.done).map(x => x.name)], [['중고등부 교사 모임'], ['셀 리더 모임', '오벧에돔', '예배팀 기도 모임']]);
    sc.eq('(84) 지난 대처 기록의 글은 남음(적을 때 이름으로)', A.satNotes(b, V(b)).filter(x => x.gone).map(x => [x.name, x.text]), [['중고등부 교사 모임', '다른 대안 — 다음 주로']]);
    const all = J(b); all.satm.forEach(x => { if (!x.del) A.drop(all, 'satm', x.id, 'u', 50); });
    sc.eq('(84) 모두 지우면 빈 목록(처음 셋으로 되살아나지 않음)', A.satList(A.normBook(all)).length, 0);
  }

  // (85) 옛 책 · 낡은 기기 · 교역자
  { const old = J(mkBook([down('토 15:05')])); delete old.satm; delete old.sats;
    sc.eq('(85) 옛 책(satm · sats 없음) = 처음 셋 · 기록 없음 · 방문 줄 모양 그대로', [A.satList(A.normBook(old)).length, A.normBook(old).sats.length, JSON.stringify(A.normBook(old).visits)], [3, 0, JSON.stringify(mkBook([down('토 15:05')]).visits)]);
    const nb = mkBook([down('토 15:05')]); A.put(nb, 'sats', { id: A.satsId(SUN, OB), n: '오벧에돔', c: 'names', names: ['라마', '바사'] }, 'u', 60); A.satEdit(nb, TE, { pad: 60 }, 'u', 61);
    // 낡은 앱: 모르는 목록을 떨군 책을 계정 칸(b18)에 set merge 로 씀 → 문서의 b18 안 다른 열쇠(satm · sats)는 그대로 남는다(깊은 합치기). 그 사이 방문 메모를 고침
    const oldApp = J(nb); delete oldApp.satm; delete oldApp.sats; oldApp.visits[0].note = '낡은 앱 메모'; oldApp.visits[0].at = 70;
    const doc = { b18: Object.assign(J(nb), oldApp) };
    const pk = A.pickDoc(null, doc);
    sc.eq('(85) 낡은 앱이 덮어써도 대처 기록 · 모임 목록 그대로 + 낡은 앱이 고친 메모도 받음', [pk.book.sats.length, A.satList(pk.book).find(m => m.id === TE).pad, pk.book.visits[0].note, sat(pk.book).length], [1, 60, '낡은 앱 메모', 2]);
    sc.eq('(85) 쓰는 칸은 그대로 b18(알림 서버가 읽는 칸 — 새로 열지 않음)', [A.WRITE_FIELD, A.pickDoc(null, { b18: J(nb) }).push], ['b18', false]);
    const x = J(nb), y = J(nb); A.put(x, 'sats', { id: A.satsId(SUN, OB), n: '오벧에돔', c: 'names', names: ['라마', '사아'] }, 'u', 80); A.drop(y, 'sats', A.satsId(SUN, OB), 'u', 90);
    sc.eq('(85) 맞추기: 줄마다 나중 것 · 지우기 표지가 나중이면 이김(순서 상관없이 같음)', [A.mergeBook(x, y).sats.find(s => s.id === A.satsId(SUN, OB)).del, JSON.stringify(A.mergeBook(x, y)) === JSON.stringify(A.mergeBook(y, x))], [true, true]);
    const r = A.absorb(nb, [{ email: 'ga@example.com', at: 99, visits: { [VID]: { sat: { c: 'skip' }, sats: [1], satAt: 99 } }, sats: [{ id: A.satsId(SUN, TE), c: 'skip' }] }]);
    sc.eq('(85) 교역자 칸에 대처를 적어 보내도 받지 않음(HB 만)', [r.changed.length, JSON.stringify(r.book.sats) === JSON.stringify(nb.sats), JSON.stringify(A.normStaff({ email: 'ga@example.com', visits: { [VID]: { sat: 1, satAt: 9 } }, sats: [] }).visits)], [0, true, '{}']);
  }

  // (86) 화면 — 부산 일정 판 · 고치는 판 · 목록 관리 · 목록 줄 · 교역자 막기
  { const ui = HTML.slice(HTML.indexOf('</script>', HTML.indexOf('<script id="rotation-core">')));
    const pv = ui.slice(ui.indexOf('function paneVisit()'), ui.indexOf('function openVEdit('));
    const ss = ui.slice(ui.indexOf('function saveSat('), ui.indexOf('function paneVisit()'));
    const so = ui.slice(ui.indexOf('function staffOk('), ui.indexOf('function staffNoMsg('));
    sc.eq('(86) 부산 일정 판에 \'토요 모임\' 칸(교통 다음) · 고치는 판에 모임 관리(HB 만) · 목록 관리 이름', [/\$\{pair\}\n\s*\$\{sat\}/.test(pv) && /sat = satSec\(v, sec\)/.test(pv), /isStaff\(\) \? '' : '<button class="txtbtn" data-vmanage="satm">모임 관리<\/button>'/.test(ui), /satm: '토요 모임 목록'/.test(ui), /sat: '토요 모임'/.test(ui)], [true, true, true, true]);
    sc.eq('(86) 저장은 sats 목록에(+ 내려가는 교통 1129-6 ① 만 visitApply) · 교역자는 막힘 · staffOk 가 sat 칸을 안 열어 줌', [/put\(S\.book, 'sats'/.test(ss) && /x\.travel = nt/.test(ss), /if \(isStaff\(\)\) return toast\(staffNoMsg\(\)\)/.test(ss), /d\.vsec === 'sat'/.test(so), /ed\.sec === 'sat'/.test(so)], [true, true, false, false]);
    sc.eq('(86) 부산 목록 줄: 대처 미정 빨강 · 적은 대처 흐린 줄 · 내 일정 준비 카드 \'토요 모임\'', [/<small>늦게 도착 — 대처 미정/.test(ui), /x\.name \+ ': ' \+ x\.text/.test(ui), /sat: '토요 모임' \}/.test(ui)], [true, true, true]);
    sc.eq('(86) 목록 관리 판(satm): 시작 시 · 분 고르기 · 여유 5분씩 · 대처 여럿 · 지울 때 \'지난 대처 기록의 글은 남습니다\'', [/svTmSel\('mg-t', m\.t\)/.test(ui), /data-mpad="-5"/.test(ui) && /data-mpad="5"/.test(ui), /data-mfix="\$\{k\}"/.test(ui), /지난 대처 기록의 글은 남습니다/.test(ui)], [true, true, true, true]);
  }
}

// (87)~(90) 1128 F1 — 내 자리 변경 알림 (HB 11/28: 내 자리 + 내 부산 일정 · HB 가 바꾼 것만 · 1시간 묶기 · 줄마다 세 건 넘으면 두 줄 + 외 n건). 이름은 지어낸 것
{
  const TODAY = '2026-11-29', S1 = '2026-12-06|sun2|preach', S2 = '2026-12-13|sun1|offer', OLD = '2026-11-22|sun2|preach', SP = '2026-12-24|x1|preach';
  const mk = () => { const b = A.normBook(null);
    for (const [id, name, email] of [['p1', '가나다', 'ga@example.com'], ['p2', '라마바', 'ra@example.com'], ['p3', '사아자', 'sa@example.com']]) A.put(b, 'people', { id, name, roles: ['preach', 'offer', 'busan'], email }, 'u', 10);
    A.setSlot(b, S1, ['p1'], '', 'u', 10); A.setSlot(b, S2, ['p2'], '', 'u', 10); A.setSlot(b, OLD, ['p1'], '', 'u', 10); A.setSlot(b, '2026-12-06|sun1|preach', ['p3'], '', 'u', 10);
    A.put(b, 'visits', { id: 'v|2026-12-06', who: ['p1'], days: '금토일' }, 'u', 10); return b; };
  const b0 = mk(), b1 = J(b0);
  A.setSlot(b1, S1, ['p2'], '', 'u', 20);              // 12/6 2부 설교: p1 빠짐 · p2 들어감
  A.setSlot(b1, S2, ['p2', 'p1'], '', 'u', 20);        // 12/13 1부 헌금: p1 들어감 (p2 그대로)
  A.setSlot(b1, OLD, [], '', 'u', 20);                 // 지난 날 — 안 셈
  A.setSlot(b1, '2026-12-06|sun1|preach', ['p3'], '담임목사님', 'u', 20);   // 글만 바뀜 — 사람은 그대로
  A.put(b1, 'visits', Object.assign({}, b1.visits[0], { days: '토일' }), 'u', 20);   // 머무는 날
  A.put(b1, 'visits', { id: 'v|2026-12-20', who: ['p2'] }, 'u', 20);                // 새 부산 일정
  A.put(b1, 'specs', { id: 'x|2026-12-24|1', n: '성탄 전야 예배', roles: ['preach'] }, 'u', 20); A.setSlot(b1, SP, ['p3'], '', 'u', 20);
  const ch = A.chgOf(b0, b1, TODAY);

  // (87) 바뀐 것 고르기
  sc.eq('(87) 사람마다 바뀐 모양만: 자리 들어감 · 빠짐 · 머무는 날 · 새 부산 일정 · 특별예배 자리 (열쇠 차례)', J(ch), [
    { k: 'p1|' + S1, o: '1', n: '' }, { k: 'p1|' + S2, o: '', n: '1' }, { k: 'p1|v|2026-12-06', o: 'v금토일', n: 'v토일' },
    { k: 'p2|' + S1, o: '', n: '1' }, { k: 'p2|v|2026-12-20', o: '', n: 'v토일' }, { k: 'p3|' + SP, o: '', n: A.chgSig(b1.slots.find(x => x.id === SP), 'p3', b1) }]);
  sc.eq('(87) 남의 자리 · 글만 바뀐 칸 · 그대로인 사람(12/13 의 p2) · 지난 날은 안 셈', [ch.some(c => c.k === 'p2|' + S2), ch.some(c => /sun1\|preach$/.test(c.k) && c.k.startsWith('p3|2026-12-06')), ch.some(c => c.k.includes(OLD))], [false, false, false]);
  sc.eq('(87) 같은 책 · 두 책 다 비면 없음 · 부산 일정 지움 = 빠짐', [A.chgOf(b0, J(b0), TODAY).length, A.chgOf(A.normBook(null), A.normBook(null), TODAY).length,
    (() => { const x = J(b0); A.drop(x, 'visits', 'v|2026-12-06', 'u', 30); return J(A.chgOf(b0, x, TODAY)); })()], [0, 0, [{ k: 'p1|v|2026-12-06', o: 'v금토일', n: '' }]]);
  sc.eq('(87) 교역자 칸 받아들이기(숙소 · 교통 · 부재)는 변경이 아님 — 기준 책에도 같이 받아들임(chgBaseAbsorb, R6) · 안 받아들이면 교통 변경으로 보임', (() => { const r = A.absorb(b0, [{ email: 'ga@example.com', at: 50, visits: { 'v|2026-12-06': { travel: [{ dir: 'down', mode: 'KTX', time: '금 10:00', who: '' }], travelAt: 50 } }, away: [{ from: '2026-12-10', to: '2026-12-11' }], awayAt: 50 }]);
    return [r.changed.length > 0, A.chgOf(A.chgBaseAbsorb(A.chgBase(b0), r.book, [{ email: 'ga@example.com', at: 50, visits: { 'v|2026-12-06': { travel: [{ dir: 'down', mode: 'KTX', time: '금 10:00', who: '' }], travelAt: 50 } }, away: [{ from: '2026-12-10', to: '2026-12-11' }], awayAt: 50 }]), r.book, TODAY).length, A.chgOf(b0, r.book, TODAY).map(c => c.k)]; })(), [true, 0, ['p1|v|2026-12-06|t']]);
  sc.eq('(87) 열쇠 꼴: 사람 id | 자리 · 부산 일정만 (틀린 사람 id · 예배 · 날짜는 버림)', [A.chgKey('p1|' + S1).list, A.chgKey('p1|v|2026-12-06').date, A.chgKey('p.1|' + S1), A.chgKey('|v|2026-12-06'), A.chgKey('p1|2026-12-06|sun9|preach'), A.chgKey('p1|v|2026-13-06'), A.chgKey('p1|' + SP).list],
    ['slots', '2026-12-06', null, null, null, null, 'slots']);

  // (88) 되돌림 · 기다리는 줄
  const merge = (a, p) => { const o = J(a || {}); for (const k of Object.keys(p)) o[k] = Object.assign({}, o[k], p[k]); return o; };   // Firestore set merge 와 같은 깊이
  const p1 = A.chgPut({}, ch, 100), pend1 = merge({}, p1);
  sc.eq('(88) 처음 적을 때 = 처음 모양(o) + 때(t)', [Object.keys(p1).length, J(p1['p1|' + S1]), J(p1['p2|v|2026-12-20'])], [6, { o: '1', t: 100 }, { o: '', t: 100 }]);
  const b2 = J(b1); A.setSlot(b2, S1, ['p2', 'p1'], '', 'u', 40);   // p1 을 다시 넣음 (되돌림)
  const ch2 = A.chgOf(b1, b2, TODAY), p2 = A.chgPut(pend1, ch2, 200), pend2 = merge(pend1, p2);
  sc.eq('(88) 이미 기다리는 줄은 때만 새로 · 처음 모양은 그대로', [J(ch2), J(p2), J(pend2['p1|' + S1])], [[{ k: 'p1|' + S1, o: '', n: '1' }], { ['p1|' + S1]: { t: 200 } }, { o: '1', t: 200 }]);
  const L1 = A.chgLines(b2, pend2, 'p1', TODAY).map(x => x.text);
  sc.eq('(88) 넣었다 뺀 것은 안 보냄 · 나머지는 날짜 차례 글', L1, ['부산 일정 머무는 날이 12/5(토) ~ 12/6(주일)로 바뀌었습니다', '12/13(주일) 1부 헌금인도에 배정되었습니다']);
  sc.eq('(88) 들어감 · 빠짐 · 새 부산 일정 · 특별예배 이름', [A.chgLines(b1, pend1, 'p1', TODAY).map(x => x.text)[0], A.chgLines(b1, pend1, 'p2', TODAY).map(x => x.text), A.chgLines(b1, pend1, 'p3', TODAY).map(x => x.text)],
    ['12/6(주일) 2부 설교에서 빠지셨습니다', ['12/6(주일) 2부 설교에 배정되었습니다', '12/19(토) ~ 12/20(주일) 부산 일정에 배정되었습니다'], ['12/24(목) 성탄 전야 예배 설교에 배정되었습니다']]);
  sc.eq('(88) 머무는 날을 되돌림 = 안 보냄 · 부산 일정 지움 = 빠짐 글', (() => { const x = J(b1); A.put(x, 'visits', Object.assign({}, x.visits.find(v => v.id === 'v|2026-12-06'), { days: '금토일' }), 'u', 50);
    const y = J(b1); A.drop(y, 'visits', 'v|2026-12-06', 'u', 50);
    return [A.chgLines(x, pend1, 'p1', TODAY).some(l => /머무는 날/.test(l.text)), A.chgLines(y, pend1, 'p1', TODAY).find(l => /부산/.test(l.text)).text]; })(), [false, '12/6(주일) 부산 일정에서 빠지셨습니다']);
  sc.eq('(88) 처음 모양을 모르는 줄(서버가 막 비운 틈) = 지금 모양대로 알림', A.chgLines(b1, { ['p2|' + S1]: { t: 300 } }, 'p2', TODAY).map(x => x.text), ['12/6(주일) 2부 설교에 배정되었습니다']);
  sc.eq('(88) 보낼 때 지난 날은 뺌 · 남의 줄은 안 섞임', [A.chgLines(b1, pend1, 'p1', '2026-12-07').map(x => x.date), A.chgLines(b1, pend1, 'p9', TODAY).length], [['2026-12-13'], 0]);
  sc.eq('(88) 다듬기: 틀린 열쇠 · 모양 버림 · 상한 ' + A.CHG_MAX, (() => { const n = A.chgNorm({ 'p1|x': { t: 1 }, ['p1|' + S1]: { o: '1', t: 5, z: 1 }, ['p2|' + S1]: 'x', ['p3|' + S1]: { o: 7, t: -1 } });
    const big = {}; for (let i = 0; i < A.CHG_MAX; i++) big['q' + i + '|' + S1] = { o: '', t: 1 };
    const pb = A.chgPut(big, [{ k: 'zz|' + S1, o: '', n: '1' }, { k: 'q1|' + S1, o: '1', n: '' }], 9);
    return [J(n), Object.keys(A.chgNorm(Object.assign({}, big, { ['zz|' + S1]: { t: 1 } }))).length, J(pb)]; })(),
    [{ ['p1|' + S1]: { t: 5, o: '1' }, ['p3|' + S1]: { t: 0 } }, A.CHG_MAX, { ['q1|' + S1]: { t: 9 } }]);

  // (89) 알림 글
  const ln = (n) => Array.from({ length: n }, (_, i) => ({ date: '2026-12-' + String(6 + i).padStart(2, '0'), k: 'p1|' + i, text: '줄' + (i + 1) }));
  sc.eq('(89) 제목 · 한 줄 · 세 줄은 다 · 다섯 줄 = 두 줄 + 외 3건 · 없으면 null', [A.chgMsg(ln(1)).title, A.chgMsg(ln(1)).body, A.chgMsg(ln(3)).body, A.chgMsg(ln(5)).body, A.chgMsg([])],
    ['내 섬김 일정이 바뀌었습니다', '줄1', '줄1\n줄2\n줄3', '줄1\n줄2\n외 3건', null]);
  sc.eq('(89) 누르면 내 일정(첫 날짜 주) · 앱이 읽는 꼴', [A.chgMsg(ln(2)).link, J(A.rpLinkRead('?rp=mine&d=2026-12-06'))], ['https://sweeter.my/rotation/?rp=mine&d=2026-12-06', { open: 'mine', date: '2026-12-06' }]);
  sc.eq('(89) 묶는 시간 = 1시간 · 제목 20자 안', [A.CHG_QUIET, A.chgMsg(ln(1)).title.length <= 20], [3600000, true]);

  // (90) 앱 — 쓰기 자리 (책과 같은 쓰기 · 기준은 계정 책 · 교역자만 스위치)
  { const ui = HTML.slice(HTML.indexOf('</script>', HTML.indexOf('<script id="rotation-core">')));
    const cs = ui.slice(ui.indexOf('function cloudSave()'), ui.indexOf('// 글자를 치는 중이면'));
    const so = ui.slice(ui.indexOf('function startOwner('), ui.indexOf('function drawRole('));
    sc.eq('(90) cloudSave: 책과 같은 set merge 에 chg · chgAt · 주인만 · 기준이 없으면 안 적음(빈 기기) · 쓰는 칸 b18 그대로', [
      /const prev = chgRecord\(data\);[^\n]*\n\s*return FB\.db\.collection\('rota'\)\.doc\(FB\.user\.uid\)\.set\(data, \{ merge: true \}\)/.test(cs), /FB\.role !== 'owner'\) return;/.test(cs),
      /const prev = FB\.cloud; if \(!prev\) \{ FB\.cloud = isEmptyBook\(S\.book\) \? null : chgBase\(S\.book\); return prev; \}/.test(cs), /data\.chg = patch; data\.chgAt = now;/.test(cs), A.WRITE_FIELD], [true, true, true, true, 'b18']);
    sc.eq('(90) 계정에서 받을 때 기준을 새로(합치기 전 계정 책 — 다른 기기 것은 변경으로 안 셈) · 빈 계정이면 기준 없음', [/chgCloud\(d\.exists \? d\.data\(\) : null, r\);[^\n]*\n\s*S\.book = r\.book;/.test(so),
      /const cb = !data \? null : r\.push \? pickDoc\(null, data\)\.book : r\.book;/.test(cs), /FB\.cloud = cb && \(cb\.slots\.length \|\| cb\.visits\.length\) \? chgBase\(cb\) : null;/.test(cs)], [true, true, true]);
    sc.eq('(90) 교역자 칸 · ui 에는 안 씀 · 스위치는 교역자(+미리보기)만 · 서버 길 /chg', [/chg/.test(ui.slice(ui.indexOf('function staffWrite('), ui.indexOf('async function fbGoogle('))), /if \(!DEMO && FB\.role !== 'staff'\) return '';/.test(ui), /rpFn\('\/chg', \{ chg: on \}\)/.test(ui), /d\.act === 'rpchg'/.test(ui)], [false, true, true, true]);
  }
}


// (1207-R R6) 내 섬김 일정 변경 알림 넓히기 (HB 12/7 표 확인 · 1 · 2 · 3 추천대로 · '배정되었습니다') — 지어낸 이름만
{
  const TODAY = '2026-11-29', V = 'v|2026-12-06', SP = '2026-12-24|x1|preach';
  const mk = () => { const b = A.normBook(null);
    for (const [id, name, email] of [['p1', '가나다', 'ga@example.com'], ['p2', '라마바', 'ra@example.com'], ['p3', '사아자', 'sa@example.com']]) A.put(b, 'people', { id, name, roles: ['preach', 'busan'], email }, 'u', 10);
    A.put(b, 'visits', { id: V, who: ['p1', 'p2'], days: '토일', stay: [{ kind: 'hotel', name: '호텔 가', status: 'done', nights: 1, cost: 90000, cancelBy: '2026-12-01' }],
      travel: [{ dir: 'down', mode: 'KTX', time: '토 10:00' }], meet: { k: 'dept', g: '청년셀', memo: '메모' }, note: '일반', hot: '' }, 'u', 10);
    A.put(b, 'specs', { id: 'x|2026-12-24|1', n: '성탄 전야 예배', t: '저녁', roles: ['preach'] }, 'u', 10); A.setSlot(b, SP, ['p1'], '', 'u', 10); return b; };
  const b0 = mk(), vOf = (b) => b.visits.find(v => v.id === V);
  const edit = (f) => { const b = J(b0); const v = J(vOf(b)); f(v, b); A.put(b, 'visits', v, 'u', 20); return b; };
  const lines = (b, pid) => { const ch = A.chgOf(A.chgBase(b0), b, TODAY), pend = A.chgPut({}, ch, 100); return A.chgLines(b, pend, pid || 'p1', TODAY).map(x => x.text); };

  sc.eq('(1207-R R6) 열쇠 꼴: 사람 | v|날짜 | 갈래 글자(숙소 s · 교통 t · 인도 l · 모임 m · 동행 c · 중요 메모 n · 토요 w) · 모르는 글자 · 틀린 날은 버림',
    [J(A.chgKey('p1|' + V + '|s')), A.chgKey('p1|' + V + '|z'), A.chgKey('p1|v|2026-13-06|s'), Object.keys(A.CHG_ASP).join('')],
    [{ pid: 'p1', id: V, list: 'visits', date: '2026-12-06', asp: 's' }, null, null, 'stlmcnw']);
  sc.eq('(1207-R R6) 숙소: 다른 숙소 · 사진 더함 · 상태 · 정함 · 비움 — 이 일정 든 두 분 모두', [
    lines(edit(v => { v.stay[0].name = '호텔 나'; })), lines(edit(v => { v.stay[0].imgs = ['abcdef12']; }), 'p2'),
    lines(edit(v => { v.stay[0].status = 'ask'; })), lines(edit(v => { v.stay = []; })),
    (() => { const x = J(b0); const v = J(vOf(x)); v.stay = []; A.put(x, 'visits', v, 'u', 15); const y = J(x), w = J(vOf(y)); w.stay = [{ kind: 'hotel', name: '호텔 다', status: 'done' }]; A.put(y, 'visits', w, 'u', 20);
      return A.chgLines(y, A.chgPut({}, A.chgOf(x, y, TODAY), 100), 'p1', TODAY).map(l => l.text); })()],
    [['12/6(주일) 부산 숙소가 바뀌었습니다(호텔 나)'], ['12/6(주일) 부산 숙소 예약 사진이 올라왔습니다(호텔 가)'], ['12/6(주일) 부산 숙소 정보가 바뀌었습니다(호텔 가)'], ['12/6(주일) 부산 숙소가 비었습니다'], ['12/6(주일) 부산 숙소가 정해졌습니다(호텔 다)']]);
  sc.eq('(1207-R R6) ⛔ 금액 · 취소 기한 · 환불 불가만 바뀜 = 알림 없음 · 성도님 댁은 집 주인 이름 대신 \'성도님 댁\'', [
    lines(edit(v => { v.stay[0].cost = 120000; v.stay[0].cancelBy = '2026-12-03'; v.stay[0].nofree = true; })),
    lines(edit(v => { v.stay.push({ kind: 'home', name: '지어낸 가정', status: 'done', for: '여' }); }))],
    [[], ['12/6(주일) 부산 숙소가 바뀌었습니다(호텔 가 · 여 성도님 댁)']]);
  sc.eq('(1207-R R6) 숙소 예약처(sbk — 방문 줄 밖)도 숙소 정보', (() => { const b = J(b0); A.setStayBk(b, vOf(b), 0, 'bk|agoda', 'u', 20); return lines(b); })(), ['12/6(주일) 부산 숙소 정보가 바뀌었습니다(호텔 가)']);
  sc.eq('(1207-R R6) 교통편 · 모임 · 예배 인도 · 동행 · 중요 메모 · 특이사항 · 토요 모임 대처', [
    lines(edit(v => { v.travel[0].time = '토 13:00'; v.travel.push({ dir: 'up', mode: 'SRT', time: '일 21:00' }); })),
    lines(edit(v => { v.travel = []; })), lines(edit(v => { v.meet = { k: 'new', n: 2, who: '지어낸 새가족' }; })), lines(edit(v => { delete v.meet; })),
    lines(edit(v => { v.lead = { fri: { m: 'relay' } }; })), lines(edit(v => { v.title = '성탄'; })), lines(edit(v => { v.mates = [{ n: '동행 가' }]; })),
    lines(edit(v => { v.hot = '중요'; })), lines(edit(v => { v.issues = [{ cat: '기타', text: '글' }]; })),
    (() => { const b = J(b0); A.put(b, 'sats', { id: A.satsId('2026-12-06', A.satmId('오벧에돔')), n: '오벧에돔', c: 'names', names: ['대신 가'] }, 'u', 20); return lines(b); })()],
    [['12/6(주일) 부산 교통편이 바뀌었습니다(↓ 토 13:00 KTX · ↑ 일 21:00 SRT)'], ['12/6(주일) 부산 교통편이 비었습니다'], ['12/6(주일) 부산 모임이 바뀌었습니다(새가족교육 2차)'], ['12/6(주일) 부산 모임이 빠졌습니다'],
     ['12/6(주일) 부산 예배 인도가 바뀌었습니다'], ['12/6(주일) 부산 예배 인도가 바뀌었습니다'], ['12/6(주일) 부산 동행이 바뀌었습니다'],
     ['12/6(주일) 부산 일정 중요 메모 · 특이사항이 바뀌었습니다'], ['12/6(주일) 부산 일정 중요 메모 · 특이사항이 바뀌었습니다'], ['12/6(주일) 토요 모임 대처가 바뀌었습니다']]);
  sc.eq('(1207-R R6) ⛔ 일반 메모 · 부산 상영 · 남의 일정은 안 셈 · 모양은 12자 안(이름 · 글 없음)', [
    lines(edit(v => { v.note = '바뀐 일반 메모'; })), lines(edit(v => { v.stay[0].name = '호텔 나'; }), 'p3'),
    A.chgOf(A.chgBase(b0), edit(v => { v.stay[0].name = '호텔 나'; v.travel = []; v.hot = '중요'; v.meet = { k: 'new', who: '지어낸 새가족' }; }), TODAY).every(c => c.o.length <= 12 && c.n.length <= 12 && !/호텔|새가족|중요/.test(c.o + c.n))],
    [[], [], true]);
  sc.eq('(1207-R R6) 새로 배정된 분은 \'배정\' 한 줄만(숙소 · 교통 줄 안 붙임) · 날짜와 함께 · 빠진 분은 \'빠짐\' 한 줄만', [
    lines(edit(v => { v.who.push('p3'); v.stay[0].name = '호텔 나'; }), 'p3'),
    (() => { const x = edit(v => { v.stay[0].name = '호텔 나'; }), pend = A.chgPut({}, A.chgOf(A.chgBase(b0), x, TODAY), 100);   // 숙소를 바꾼 뒤 한 시간 안에 p2 를 뺌
      const y = J(x), w = J(vOf(y)); w.who = ['p1']; A.put(y, 'visits', w, 'u', 30); const p2 = Object.assign({}, pend, A.chgPut(pend, A.chgOf(x, y, TODAY), 200));
      return [A.chgLines(y, p2, 'p2', TODAY).map(l => l.text), A.chgLines(y, p2, 'p1', TODAY).map(l => l.text)]; })()],
    [['12/5(토) ~ 12/6(주일) 부산 일정에 배정되었습니다'], [['12/6(주일) 부산 일정에서 빠지셨습니다'], ['12/6(주일) 부산 숙소가 바뀌었습니다(호텔 나)']]]);
  sc.eq('(1207-R R6) 되돌린 것은 안 보냄(숙소 이름 · 교통 시각을 고쳤다 되돌림) · 한 사람 몫 차례 = 날짜 → 분당 자리 → 부산 일정 → 갈래', [
    (() => { const x = edit(v => { v.stay[0].name = '호텔 나'; v.travel[0].time = '토 13:00'; }), pend = A.chgPut({}, A.chgOf(A.chgBase(b0), x, TODAY), 100);
      return A.chgLines(J(b0), pend, 'p1', TODAY).length; })(),
    (() => { const b = edit(v => { v.days = '금토일'; v.travel = []; v.stay[0].name = '호텔 나'; }); A.setSlot(b, '2026-12-06|sun2|preach', ['p1'], '', 'u', 20); return lines(b); })()],
    [0, ['12/6(주일) 2부 설교에 배정되었습니다', '부산 일정 머무는 날이 12/4(금) ~ 12/6(주일)로 바뀌었습니다', '12/6(주일) 부산 숙소가 바뀌었습니다(호텔 나)', '12/6(주일) 부산 교통편이 비었습니다']]);
  sc.eq('(1207-R R6) 분당 특별예배 이름 · 시각이 바뀌면 그 자리 분께 · 옛 기록(\'1\', 지문 없음)은 같은 자리로 봄', [
    (() => { const b = J(b0); A.put(b, 'specs', Object.assign({}, b.specs[0], { t: '19:30' }), 'u', 20); return lines(b); })(),
    A.chgLines(J(b0), { ['p1|' + SP]: { o: '1', t: 5 } }, 'p1', TODAY).length],
    [['12/24(목) 성탄 전야 예배 설교 예배 이름 · 시각이 바뀌었습니다'], 0]);
  sc.eq('(1207-R R6) 교역자 칸에서 받아들인 숙소 · 교통 · 모임은 안 셈(기준 책도 받아들임) · HB 가 같은 일정 숙소를 고친 것은 셈', (() => {
    const st = [{ email: 'ga@example.com', at: 50, visits: { [V]: { travel: [{ dir: 'down', mode: 'SRT', time: '토 09:00', who: '' }], travelAt: 50, meet: { k: 'bapt', n: 1 }, meetAt: 50 } } }];
    const r = A.absorb(b0, st), base = A.chgBaseAbsorb(A.chgBase(b0), r.book, st), hb = J(r.book), v = J(vOf(hb)); v.stay[0].name = '호텔 나'; A.put(hb, 'visits', v, 'u', 60);
    return [A.chgOf(base, r.book, TODAY).length, A.chgOf(base, hb, TODAY).map(c => c.k), A.chgBaseAbsorb(null, r.book, st), A.CHG_LISTS.join()]; })(),
    [0, ['p1|' + V + '|s', 'p2|' + V + '|s'], null, 'slots,visits,specs,sbk,sats']);
  sc.eq('(1207-R R6) 제목 · 글에 금액 · 기한 없음', (() => { const m = A.chgMsg(A.chgLines(edit(v => { v.stay[0].name = '호텔 나'; v.stay[0].cost = 1; }), A.chgPut({}, A.chgOf(A.chgBase(b0), edit(v => { v.stay[0].name = '호텔 나'; v.stay[0].cost = 1; }), TODAY), 1), 'p1', TODAY));
    return [m.title, /원|기한|90000|120000/.test(m.body)]; })(), ['내 섬김 일정이 바뀌었습니다', false]);
  { const ui = HTML.slice(HTML.indexOf('</script>', HTML.indexOf('<script id="rotation-core">')));
    sc.eq('(1207-R R6) 앱: 교역자 칸을 받아들일 때 기준 책(FB.cloud)에도 · 기준 책은 chgBase(목록 다섯)', [/S\.book = r\.book; FB\.cloud = chgBaseAbsorb\(FB\.cloud, S\.book, S\.staff\); return true;/.test(ui), /FB\.cloud = chgBase\(S\.book\)/.test(ui)], [true, true]); }
}


// (91) 분당 주일 2부 · LL 인도를 예배팀 일정에서 (1129 C) — 지어낸 이름만
{
  const SUN = '2026-12-06';
  const b = A.normBook({ people: [{ id: 'pa', name: '가교역' }, { id: 'pb', name: '나교역' }, { id: 'pz', name: '지운분', del: true }] });
  const ext = { services: [
    { date: SUN, service: '주일 2부', status: 'confirmed', leaders: [{ w: 'w1', name: '가교역', pid: 'pa' }], members: [] },
    { date: SUN, service: '라이프라인', status: 'tentative', leaders: [{ w: 'w2', name: '모르는이', }], members: [] },
    { date: SUN, service: '주일 3부', status: 'confirmed', leaders: [{ w: 'w3', name: '나교역', pid: 'pb' }], members: [] },
    { date: '2026-12-13', service: 'LL 예배', status: 'tentative', leaders: [{ w: 'w3', name: '나교역', pid: 'pb' }, { w: 'w4', name: '다른이' }], members: [] },
    { date: '2026-12-20', service: '주일2부', status: 'confirmed', leaders: [{ w: 'w5', name: '지운분', pid: 'pz' }], members: [] }] };
  sc.eq('(91) 예배 이름 갈래: 2부 · LL · 라이프라인 · 모르는 이름은 빈 글', ['주일 2부', '주일2부', 'LL', '라이프 라인', 'Lifeline', '주일 3부', '수요예배', ''].map(A.wsLeadSvc), ['sun2', 'sun2', 'll', 'll', 'll', '', '', '']);
  sc.eq('(91) 맞춘 분만 · 3부는 안 섞임 · 금요 같은 다른 자리는 안 봄', [J(A.wsLead(b, ext, SUN, 'sun2')), A.wsLead(b, ext, SUN, 'fri').n],
    [{ pids: ['pa'], miss: [], tentative: false, n: 1 }, 0]);
  sc.eq('(91) 이름이 안 맞으면 짐작 안 함 = miss · 미정 표시', J(A.wsLeadCell(b, ext, SUN, 'll')), { mode: 'miss', pids: [], miss: ['모르는이'], tentative: true });
  sc.eq('(91) 일부만 맞으면 맞춘 분 + 못 맞춘 이름 · 지운 사람은 넣지 않음', [J(A.wsLeadCell(b, ext, '2026-12-13', 'll')), J(A.wsLeadCell(b, ext, '2026-12-20', 'sun2'))],
    [{ mode: 'ws', pids: ['pb'], miss: ['다른이'], tentative: true }, { mode: 'miss', pids: [], miss: ['지운분'], tentative: false }]);
  const b2 = J(b); A.setSlot(b2, A.slotId(SUN, 'sun2', 'lead'), ['pb'], '', 'u', 1.7e12);
  const b3 = J(b); A.setSlot(b3, A.slotId(SUN, 'sun2', 'lead'), [], '', 'u', 1.7e12);
  sc.eq('(91) HB 가 적은 값이 이김 · 비운 자리는 예배팀 것 · 받은 것 없음 = none', [A.wsLeadCell(b2, ext, SUN, 'sun2').mode, A.wsLeadCell(b3, ext, SUN, 'sun2').mode, A.wsLeadCell(b, null, SUN, 'sun2').mode, A.wsLeadCell(b, ext, '2026-12-27', 'll').mode],
    ['own', 'ws', 'none', 'none']);
  sc.eq('(91) 책은 그대로(가져온 것을 저장하지 않음) · 쓰는 칸 b18', [JSON.stringify(b) === JSON.stringify(A.normBook(J(b))), (() => { const x = J(b); A.wsLeadCell(x, ext, SUN, 'sun2'); return x.slots.length; })(), A.WRITE_FIELD], [true, 0, 'b18']);
  const ui = HTML.slice(HTML.indexOf('</script>', HTML.indexOf('<script id="rotation-core">')));
  const vm2 = ui.slice(ui.indexOf('function viewMonth()'), ui.indexOf('/* ---------- 화면: 부산 ---------- */'));
  sc.eq('(91) 화면: 앱에서 적은 값이 없는 인도 칸은 예배팀 · 흐린 글(wsl) · 미정 노랑(wst) · 누르면 고르기 · 안 맞은 칸 알림 · 겹침 판정은 그대로', [
    /if \(role === 'lead'\) \{ const w = wsLeadCell\(S\.book, wsExt\(\), date, svc\);/.test(vm2), /'wsl', w\.tentative \? 'wst' : ''/.test(vm2), /data-pick="\$\{id\}"/.test(vm2),
    /wsMiss\.length\) body \+= wsMissNote\(wsMiss\)/.test(vm2), /function worshipClash\(book, ext, from, to\) \{\n  const out = \[\]; if \(!ext \|\| !Array\.isArray\(ext\.services\)\) return out;/.test(HTML),
    /wsLead|wsExt/.test(ui.slice(ui.indexOf('function cloudSave()'), ui.indexOf('// 글자를 치는 중이면')))], [true, true, true, true, true, false]);
}

// (1129-2 ③-2) 부산 일정 상세 판 — 시안 2 '갈래 타일' (HB 11/29). 지어낸 이름만 · 자료 · 저장은 그대로(그리는 자리만 바뀜)
{
  const ui = HTML.slice(HTML.indexOf('</script>', HTML.indexOf('<script id="rotation-core">')));
  const pv = ui.slice(ui.indexOf('function paneVisit()'), ui.indexOf('/* ---- 항목 판 열기: 초안 만들기 ---- */'));
  const vps = ui.slice(ui.indexOf('const VPI = {'), ui.indexOf('function paneVisit()'));
  const css = HTML.slice(HTML.indexOf('.pane.vpane{'), HTML.indexOf('.hl{animation:hlFade'));
  // 칸을 누르는 길 — data-vsec · data-i 그대로 (openVEdit) · 예배 순서 · 광고는 data-act 그대로
  sc.eq('(1129-2 ③-2) 누르는 길 그대로: 칸마다 data-vsec · 숙소 data-i · 숙소 하나 더 data-i=-1 · 빈 칸 알약도 data-vsec',
    [/data-vsec="\$\{key\}"\$\{i != null \? ` data-i="\$\{i\}"` : ''\}/.test(pv), /data-vsec="stay" data-i="\$\{i\}"/.test(vps), /<button class="vpa" data-vsec="stay" data-i="-1">\+ 숙소 하나 더<\/button>/.test(vps),
      /class="vpchip" \$\{x\[4\]\}/.test(pv), /data-vsec="stay" data-i="-1"/.test(pv), /data-act="gsweek" data-sun="\$\{sun\}" data-vid="\$\{esc\(v\.id\)\}"/.test(ui), /data-act="ads" data-sun="\$\{sun\}" data-vid="\$\{esc\(v\.id\)\}"/.test(pv)],
    [true, true, true, true, true, true, true]);
  // 공통 손질 일곱
  sc.eq('(1129-2 ③-2) 공통 손질: 한 줄 요약(교역자 · 요일 · 박 — \'고칠 항목을 누르세요\' 없음) · 교역자 문구는 그대로',
    [/const sum = \[who \|\| '교역자 미정'/.test(pv), !/고칠 항목을 누르세요/.test(pv), /'내 숙소 · 교통 · 모임을 누르면 고칩니다'/.test(pv), /'보기만 할 수 있습니다'/.test(pv)], [true, true, true, true]);
  sc.eq('(1129-2 ③-2) 공통 손질: 예배 줄은 머무는 날이면 요일(주일) · 다른 날만 날짜 · 숙소 하나 더는 숙소 타일 안 · 특이사항은 갈래마다 한 번 + 글 줄마다 · 지우기 단추 빨간 글자',
    [/dts\.includes\(x\.date\) \? DOWS\[dowOf\(x\.date\)\] : md\(x\.date\)/.test(ui), !/<button class="txtbtn" data-vsec="stay" data-i="-1"/.test(pv), /grp\.find\(y => y\.cat === x\.cat\)/.test(pv) && /split\(\/\\r\?\\n\/\)/.test(pv), /class="btn danger" data-act="delvisit">이 부산 일정 지우기/.test(pv), /\.btn\.danger\{background:none;color:var\(--bad\)/.test(HTML)], [true, true, true, true, true]);
  // 아이콘 — 내용을 따라
  const mi = new Function(vps.slice(vps.indexOf('function vpModeIc'), vps.indexOf('function vpBtn')) + '; return vpModeIc;')();
  sc.eq('(1129-2 ③-2) 교통 그림: KTX · SRT · 열차 = 기차(열차의 \'차\' 가 차로 안 읽힘) · 자차 · 렌트 · 버스 = 차 · 비행기 · 항공 = 비행기 · 비면 기차', ['KTX', 'SRT', '무궁화 열차', '자차', '렌트카', '버스', '비행기', '항공 편', '', undefined].map(mi), ['train', 'train', 'train', 'car', 'car', 'car', 'plane', 'plane', 'train', 'train']);
  sc.eq('(1129-2 ③-2) 숙소 그림: 댁 = 집(home) · 호텔 = 침대(bed) · 그림은 테두리 · 박스 없는 선(fill:none)', [/s\.kind === 'home' \? 'home' : 'bed'/.test(vps), ['who', 'ev', 'order', 'home', 'bed', 'train', 'car', 'plane', 'clock', 'mate', 'meet', 'flag', 'note', 'ad'].every(k => new RegExp('\\n  ' + k + ': \'<').test(vps)), /\.vpi\{[^}]*fill:none;stroke:var\(--c,currentColor\)/.test(css)], [true, true, true]);
  // 교통 줄 — 옛 글 · 주일 · 이름
  const tr = new Function('esc', 'timeS', 'dayS', vps.slice(vps.indexOf('function vpTravelRow'), vps.indexOf('function paneVisit')) + '; return vpTravelRow;')(x => String(x), t => String(t || '').replace(/^일/, '주일'), x => (x === '일' ? '주일' : x));
  sc.eq('(1129-2 ③-2) 교통 한 줄: ↓ 토 · 18:00 KTX / ↑ 주일 · 주일(일)로 적힌 것 / 시각 없음 · 옛 글 그대로 · 이름',
    [tr({ dir: 'down', mode: 'KTX', time: '토 18:00' }), tr({ dir: 'up', mode: 'KTX', time: '일 23:00' }), tr({ dir: 'up', mode: 'KTX', time: '주일 19:10' }), tr({ dir: 'down', mode: '자차', time: '', who: '가교역' }), tr({ dir: 'down', mode: '', time: '' }), tr({ dir: 'up', mode: 'KTX', time: '저녁 늦게' })].map(x => x.replace(/<[^>]+>/g, '|').replace(/\|+/g, '|')),
    ['|↓ 토|18:00 KTX|', '|↑ 주일|23:00 KTX|', '|↑ 주일|19:10 KTX|', '|↓|자차 (가교역)|', '|↓|미정|', '|↑|저녁 늦게 KTX|']);
  // 빈 칸 · 교역자
  sc.eq('(1129-2 ③-2) 빈 칸: 맨 아래 \'비어 있음\' 알약 한 줄 · 교역자는 못 고치는 알약을 감춤(내 일정의 숙소 · 교통 · 모임만 · staffOk 와 같은 기준)',
    [/<span class="vpk">비어 있음<\/span>\$\{chips\}/.test(pv), /const canOpen = \(k\) => !isStaff\(\) \|\| \(myVisit\(v\) && \(k === 'stay' \|\| k === 'travel' \|\| k === 'meet'\)\)/.test(pv), /\.filter\(x => !x\[1\] && canOpen\(x\[0\]\)\)/.test(pv), /return d\.vsec === 'stay' \|\| d\.vsec === 'travel' \|\| d\.vsec === 'meet';/.test(ui)], [true, true, true, true]);
  sc.eq('(1129-2 ③-2) 숙소 하나 더는 HB · 내 일정의 교역자만(예전 그대로)', /!isStaff\(\) \|\| myVisit\(v\) \? '<button class="vpa"/.test(vps), true);
  // 폭 · 2열 · 어두운 화면 경계
  sc.eq('(1129-2 ③-2) 판 폭 600 → 760(부산 일정 판만 · 고치는 판도 같은 폭) · 760 이상 두 열 · 폰은 숙소 · 교통 나란히 · 폰 한 열',
    [/\.pane\.vpane\{max-width:760px\}/.test(css), /classList\.toggle\('vpane', S\.pane\.kind === 'visit'\)/.test(ui), /@media \(min-width:760px\)\{\s*\.vpg\{grid-template-columns:1fr 1fr/.test(css), /\.vpp\{display:grid;grid-template-columns:1fr 1fr/.test(css), /\.vpp\{grid-template-columns:1fr\}/.test(css)], [true, true, true, true, true]);
  sc.eq('(1129-2 ③-2) 어두운 화면에서도 칸 경계: 타일에 1px 안쪽 선(box-shadow inset var(--line)) · 특이사항 타일은 빨강 바탕', [/\.vpt\{background:var\(--s1\);box-shadow:inset 0 0 0 1px var\(--line\)/.test(css), /\.vpt\.vbad\{background:var\(--bad-soft\)\}/.test(css)], [true, true]);
  sc.eq('(1129-2 ③-2) 자료 · 저장은 그대로: 요약 판은 읽기만(put · saveBook · visitApply 없음) · 쓰는 칸 b18', [!/put\(S\.book|saveBook\(|visitApply\(/.test(pv + vps), A.WRITE_FIELD], [true, 'b18']);
}


// (92) 같은 예배 예배인도 + 헌금인도 한 사람 ✗ (1129 D) — 지어낸 이름만
{
  const SUN = '2026-12-06', b = A.normBook({ people: [{ id: 'pa', name: '가교역', roles: ['lead', 'offer'] }, { id: 'pb', name: '나교역', roles: ['lead', 'offer'] }] });
  A.setSlot(b, A.slotId(SUN, 'sun2', 'lead'), ['pa'], '', 'u', 1); A.setSlot(b, A.slotId(SUN, 'sun2', 'offer'), ['pa'], '', 'u', 1);
  A.setSlot(b, A.slotId(SUN, 'll', 'offer'), ['pb'], '', 'u', 1); A.setSlot(b, A.slotId(SUN, 'sun1', 'offer'), ['pb'], '', 'u', 1);
  const ext = { services: [{ date: SUN, service: '라이프라인', status: 'tentative', leaders: [{ w: 'w', name: '나교역', pid: 'pb' }] }] };
  const c = A.leadOfferClash(b, ext, '2026-12-01', '2026-12-31');
  sc.eq('(92) 2부 직접 값 · LL 예배팀 인도자(미정이어도 빨강) 둘 다 잡음', J(c.map(x => [x.level, x.kind, x.pid, x.slot, x.slot2, x.ws])),
    [['bad', 'leadoffer', 'pa', SUN + '|sun2|offer', SUN + '|sun2|lead', false], ['bad', 'leadoffer', 'pb', SUN + '|ll|offer', SUN + '|ll|lead', true]]);
  sc.eq('(92) 다른 예배끼리는 괜찮음(LL 인도 + 1부 헌금) · 받은 것 없으면 LL 은 없음', [A.leadOfferClash(b, null, '2026-12-01', '2026-12-31').length], [1]);
  const b2 = J(b); A.setSlot(b2, A.slotId(SUN, 'll', 'lead'), ['pa'], '', 'u', 1.7e12);   // 앱에서 적은 때(ms) — 작은 at 은 시트 가져오기 값이라 예배팀에 밀린다(1202-U ②)
  sc.eq('(92) HB 가 적은 인도자가 예배팀 것을 이김', A.leadOfferClash(b2, ext, '2026-12-01', '2026-12-31').map(x => x.pid), ['pa']);
  const lv = A.levelMap(c);
  sc.eq('(92) 칸 둘 다 빨강(헌금 · 인도)', [lv[SUN + '|sun2|offer'], lv[SUN + '|sun2|lead'], lv[SUN + '|ll|lead']], ['bad', 'bad', 'bad']);
  sc.eq('(92) 글', A.conflictText(b, c[1]), '나교역 — 12/6 LL 예배인도(예배팀 일정)와 헌금인도를 함께 맡음');
  sc.eq('(92) 고르기 판 설명(빨강): 인도 고를 때 · 헌금 고를 때 · 다른 예배는 없음', [J(A.pickNote(b, 'pa', SUN, 'lead', ['sun2'])), J(A.pickNote(b, 'pb', SUN, 'offer', ['ll'], ext)), A.pickNote(b, 'pb', SUN, 'offer', ['sun1'], ext)],
    [{ level: 'bad', text: '2부 헌금인도' }, { level: 'bad', text: 'LL 예배인도(예배팀)' }, null]);
  sc.eq('(92) 급함: 직접 적은 것 · 예배팀 것 둘 다', A.alertsOf(b, '2026-12-01', { ext }).items.filter(x => x.kind === 'leadoffer').map(x => x.cat), ['urgent', 'urgent']);   // 예배팀 것도 최종 — 급함에 (HB 11/29)
  sc.eq('(92) worshipClash 는 그대로(인도 · 헌금을 보지 않음)', A.worshipClash(b, ext, '2026-12-01', '2026-12-31').length, 0);
}


// (93) 예배팀 일정에 인도자가 있으면 분당 '빈 자리' 에 안 넣음 (1129 D3, HB 11/29 — 예배팀 배치는 최종)
{
  const SUN = '2026-12-06', b = A.normBook({ people: [{ id: 'pa', name: '가교역' }] });
  const ext = { services: [{ date: SUN, service: '주일 2부', status: 'confirmed', leaders: [{ w: 'w', name: '가교역', pid: 'pa' }] }, { date: SUN, service: 'LL', status: 'confirmed', leaders: [{ w: 'x', name: '모르는이' }] }] };
  const bd = (e) => A.alertsOf(b, '2026-12-01', { ext: e }).items.filter(x => (x.from || x.cat) === 'bd' && x.kind === 'lead' && x.date === SUN).map(x => x.main);   // 올라간 급함(R4b)도 원래 분당
  sc.eq('(93) 2부는 예배팀 인도자 있음 → 빠짐 · LL 은 이름이 안 맞아 비어 있음 → 남음 · 받은 것 없으면 둘 다', [bd(ext), bd(null)], [['LL 예배인도'], ['2부 예배인도', 'LL 예배인도']]);
}

// (1202-U ②) 인도 값 우선순위: 앱에서 적은 값 > 예배팀 일정 > 구글 시트에서 가져온 옛 값 (HB 12/2) — 지어낸 이름만
{
  const SUN = '2026-11-29', APP = 1.7e12;
  const b0 = A.normBook({ people: [{ id: 'pa', name: '가교역', roles: ['lead', 'offer', 'busan'] }, { id: 'pb', name: '나교역', roles: ['lead', 'offer', 'busan'] }, { id: 'pc', name: '다교역', roles: ['lead', 'offer', 'busan'] }] });
  // 옛 구글 시트 기록 가져오기(R3) — 2부 · LL 인도 '가교역', at = 가져오기 판 번호
  const imp = { kind: 'rota-import', v: 2, slots: [{ id: A.slotId(SUN, 'sun2', 'lead'), names: ['가교역'] }, { id: A.slotId(SUN, 'll', 'lead'), names: ['가교역'] }, { id: A.slotId('2026-12-06', 'sun2', 'lead'), names: ['가교역'] }] };
  const b = A.importBook(b0, imp, 'u').book;
  const ext = { services: [{ date: SUN, service: '주일 2부', status: 'confirmed', leaders: [{ w: 'w1', name: '나교역', pid: 'pb' }] },
    { date: SUN, service: '라이프라인', status: 'confirmed', leaders: [{ w: 'w2', name: '모르는이' }] }] };
  const slot = A.slotId(SUN, 'sun2', 'lead');
  sc.eq('(1202-U ②) 가져온 줄은 옛 시트 값(slotImp) · 앱에서 적은 줄은 아님', [A.slotImp(b.slots.find(x => x.id === slot)), (() => { const x = J(b); A.setSlot(x, slot, ['pc'], '', 'u', APP); return A.slotImp(x.slots.find(y => y.id === slot)); })()], [true, false]);
  sc.eq('(1202-U ②) 예배팀 값이 옛 시트 값을 이김(11/29 2부: 시트 가교역 · 예배팀 나교역 → 나교역)', J(A.leadEff(b, ext, SUN, 'sun2')), { src: 'ws', pids: ['pb'], txt: '', miss: [], tentative: false });
  sc.eq('(1202-U ②) 예배팀 이름이 안 맞아도 옛 시트 값을 쓰지 않음(miss = 비움, 짐작 ✗)', [A.leadEff(b, ext, SUN, 'll').src, J(A.leadEff(b, ext, SUN, 'll').pids)], ['miss', []]);
  sc.eq('(1202-U ②) 예배팀에 없는 날 · 받은 것 없음 = 옛 시트 값 그대로', [A.leadEff(b, ext, '2026-12-06', 'sun2').src, J(A.leadEff(b, ext, '2026-12-06', 'sun2').pids), A.leadEff(b, null, SUN, 'sun2').src], ['imp', ['pa'], 'imp']);
  const b2 = J(b); A.setSlot(b2, slot, ['pc'], '', 'u', APP);
  sc.eq('(1202-U ②) 앱에서 적으면 그 값이 예배팀을 이김', [A.leadEff(b2, ext, SUN, 'sun2').src, J(A.leadEff(b2, ext, SUN, 'sun2').pids)], ['own', ['pc']]);
  const b3 = J(b); A.setSlot(b3, slot, [], '도움 인도', 'u', APP);
  sc.eq('(1202-U ②) 앱에서 글로만 적어도 앱 값', [A.leadEff(b3, ext, SUN, 'sun2').src, A.leadEff(b3, ext, SUN, 'sun2').txt], ['own', '도움 인도']);
  sc.eq('(1202-U ②) 월간 칸(wsLeadCell): 예배팀 흐린 글 · 안 맞음 · 옛 값만 있으면 책 값 · 앱 값',
    [A.wsLeadCell(b, ext, SUN, 'sun2').mode, A.wsLeadCell(b, ext, SUN, 'll').mode, A.wsLeadCell(b, ext, '2026-12-06', 'sun2').mode, A.wsLeadCell(b2, ext, SUN, 'sun2').mode], ['ws', 'miss', 'own', 'own']);
  // 겹침 — 헌금인도와 같은 사람: 옛 시트 인도자(가교역)가 아니라 예배팀 인도자(나교역)로 본다
  const bo = J(b); A.setSlot(bo, A.slotId(SUN, 'sun2', 'offer'), ['pa'], '', 'u', APP);
  const bo2 = J(b); A.setSlot(bo2, A.slotId(SUN, 'sun2', 'offer'), ['pb'], '', 'u', APP);
  sc.eq('(1202-U ②) 인도 + 헌금 겹침: 밀린 옛 시트 인도자는 안 잡고 예배팀 인도자는 잡음',
    [A.leadOfferClash(bo, ext, '2026-11-01', '2026-12-31').filter(x => x.date === SUN).length, J(A.leadOfferClash(bo2, ext, '2026-11-01', '2026-12-31').filter(x => x.date === SUN).map(x => [x.pid, x.ws]))], [0, [['pb', true]]]);
  sc.eq('(1202-U ②) 고르기 판: 헌금 고를 때 옛 시트 인도자는 걸리지 않음 · 예배팀 인도자는 빨강',
    [A.pickNote(b, 'pa', SUN, 'offer', ['sun2'], ext), J(A.pickNote(b, 'pb', SUN, 'offer', ['sun2'], ext))], [null, { level: 'bad', text: '2부 예배인도(예배팀)' }]);
  // 부산과 겹침 — 옛 시트 인도자가 그 날 부산에 있어도 예배팀에 밀렸으면 겹침 아님. 받은 것 없으면 예전처럼 겹침.
  const bv = J(b); A.put(bv, 'visits', { id: A.visitId(SUN), who: ['pa'] }, 'u', APP);
  const ov = (e) => A.conflicts(bv, '2026-11-01', '2026-12-31', '2026-11-01', e).filter(x => x.kind === 'overlap' && x.date === SUN).map(x => x.slot);
  sc.eq('(1202-U ②) 부산 겹침: 밀린 옛 시트 자리는 안 봄 · 예배팀 없으면 그대로', [J(ov(ext)), J(ov(null)), J(ov(undefined))], [[], [A.slotId(SUN, 'll', 'lead'), slot], [A.slotId(SUN, 'll', 'lead'), slot]]);
  // 챙길 것 '빈 자리': 예배팀 인도자 있음 → 빠짐 · 이름 안 맞음(옛 값이 있어도) → 남음 · 옛 값만 → 빠짐
  const bd = (bk, e) => A.alertsOf(bk, '2026-11-23', { ext: e }).items.filter(x => (x.from || x.cat) === 'bd' && x.kind === 'lead' && (x.date === SUN || x.date === '2026-12-06')).map(x => x.date + ' ' + x.main).sort();
  sc.eq('(1202-U ②) 챙길 것 빈 인도 자리도 같은 우선순위', [J(bd(b, ext)), J(bd(b, null))], [[SUN + ' LL 예배인도', '2026-12-06 LL 예배인도'], ['2026-12-06 LL 예배인도']]);
  sc.eq('(1202-U ②) 책은 그대로(옛 값을 지우거나 예배팀 값을 저장하지 않음)', (() => { const x = J(b); A.leadEff(x, ext, SUN, 'sun2'); A.leadShadow(x, ext, '2026-11-01', '2026-12-31'); A.conflicts(x, '2026-11-01', '2026-12-31', '2026-11-01', ext); return JSON.stringify(x) === JSON.stringify(b); })(), true);
  const ui = HTML.slice(HTML.indexOf('</script>', HTML.indexOf('<script id="rotation-core">')));
  sc.eq('(1202-U ②) 화면: 월간 인도 칸은 늘 wsLeadCell · 주간 두 모양(카드 줄 · 표)도 wsLeadHtml · 겹침 두 곳에 ext',
    [/if \(role === 'lead'\) \{ const w = wsLeadCell\(S\.book, wsExt\(\), date, svc\);/.test(ui), (ui.match(/wsLeadHtml\(svcDate\(/g) || []).length,
      /conflicts\(book, today, end, today, o\.ext\)/.test(HTML), /conflicts\(book, from, to, today, ext\)\.concat\(leadOfferClash/.test(ui)], [true, 2, true, true]);
}

// (1202-U ②-2) 내 일정 · 맡은 횟수도 같은 차례 (HB 12/2) — 지어낸 이름만
{
  const SUN = '2026-12-06', APP = 1.7e12;
  const b0 = A.normBook({ people: [{ id: 'pa', name: '가교역', roles: ['lead', 'offer', 'preach', 'busan'] }, { id: 'pb', name: '나교역', roles: ['lead', 'offer', 'preach', 'busan'] }] });
  const b = A.importBook(b0, { kind: 'rota-import', v: 2, slots: [{ id: A.slotId(SUN, 'sun2', 'lead'), names: ['가교역'] }, { id: A.slotId('2026-12-13', 'sun2', 'lead'), names: ['가교역'] }] }, 'u').book;
  A.setSlot(b, A.slotId(SUN, 'sun1', 'preach'), ['pa'], '', 'u', APP);
  const ext = { services: [{ date: SUN, service: '주일 2부', status: 'confirmed', leaders: [{ w: 'w', name: '나교역', pid: 'pb' }] }, { date: '2026-12-20', service: 'LL', status: 'confirmed', leaders: [{ w: 'w', name: '나교역', pid: 'pb' }] }] };
  const it = (pid, e) => J(A.myItems(b, pid, '2026-12-01', '2026-12-31', e).filter(r => r.kind === 'slot').map(r => r.date + ' ' + r.role + ' ' + r.svcs.join(',')));
  sc.eq('(1202-U ②-2) 내 일정: 밀린 옛 시트 인도는 빠지고(가교역) · 예배팀 인도가 들어옴(나교역) · 예배팀에 없는 날 옛 값은 남음',
    [it('pa', ext), it('pb', ext)], [[SUN + ' preach sun1', '2026-12-13 lead sun2'], [SUN + ' lead sun2', '2026-12-20 lead ll']]);
  sc.eq('(1202-U ②-2) 받은 것 없으면 예전 그대로', [it('pa', null), it('pb', null)], [[SUN + ' preach sun1', SUN + ' lead sun2', '2026-12-13 lead sun2'], []]);
  sc.eq('(1202-U ②-2) 맡은 횟수(예배인도): 가교역 2 → 1 · 나교역 0 → 2 · 설교는 그대로',
    [A.countRole(b, 'pa', 'lead', '2026-12', ext), A.countRole(b, 'pb', 'lead', '2026-12', ext), A.countRole(b, 'pa', 'lead', '2026-12'), A.countRole(b, 'pb', 'lead', '2026-12'), A.countRole(b, 'pa', 'preach', '2026-12', ext)], [1, 2, 2, 0, 1]);
  const b2 = J(b); A.setSlot(b2, A.slotId(SUN, 'sun2', 'lead'), ['pa'], '', 'u', APP);
  sc.eq('(1202-U ②-2) 앱에서 적으면 그 값이 내 일정 · 횟수에도 이김', [A.countRole(b2, 'pa', 'lead', '2026-12', ext), A.countRole(b2, 'pb', 'lead', '2026-12', ext)], [2, 1]);
  sc.eq('(1202-U ②-2) 옛 시트와 같은 사람을 다시 골라도 앱 값으로 굳음(바뀐 것 · 앱 값 · 앱 줄은 같으면 그대로)', [A.leadEff(b2, ext, SUN, 'sun2').src, A.slotImp(b2.slots.find(x => x.id === A.slotId(SUN, 'sun2', 'lead'))), A.setSlot(b2, A.slotId(SUN, 'sun2', 'lead'), ['pa'], '', 'u', APP + 1)], ['own', false, false]);
  sc.eq('(1202-U ②-2) 8주 표 · 다가오는 것 · 사람 한눈에도 같은 길', [A.myWeeks(b, 'pb', '2026-11-29', 3, ext)[1].sunItems.map(r => r.role), A.myAhead(b, 'pb', '2026-12-01', 4, ext).tally.lead, A.personStats(b, 'pb', '2026-12-01', ext).next.length], [['lead'], 2, 2]);
  sc.eq('(1202-U ②-2) 책은 그대로', (() => { const x = J(b); A.myItems(x, 'pb', '2026-12-01', '2026-12-31', ext); A.countRole(x, 'pb', 'lead', '2026-12', ext); return JSON.stringify(x) === JSON.stringify(b); })(), true);
  const ui = HTML.slice(HTML.indexOf('</script>', HTML.indexOf('<script id="rotation-core">')));
  sc.eq('(1202-U ②-2) 화면이 예배팀 일정을 넘김: 내 일정(목록 · 8주 · 주) · 사람 판 · 고르기 판 횟수',
    [/myAhead\(S\.book, me\.id, today, MINE_WEEKS, wsExt\(\)\)/.test(ui), /myWeeks\(S\.book, me\.id, sun0, MINE_WEEKS, wsExt\(\)\)/.test(ui), /myItems\(S\.book, me\.id, sw\.sun, addDays\(sw\.sun, 6\), wsExt\(\)\)/.test(ui),
      /personStats\(S\.book, p\.id, todayYmd\(\), wsExt\(\)\)/.test(ui), /countRole\(S\.book, p\.id, role, ym, wsExt\(\)\)/.test(ui)], [true, true, true, true, true]);
  sc.eq('(1202-U ②-2) 고르기 판: 밀린 옛 시트 인도는 빈 것으로 보고(pickCur) · 예배팀 값 안내 · 넣기도 같은 값에서',
    [/const cur = pickCur\(\);/.test(ui), /const now = Date\.now\(\), cur = pickCur\(\);/.test(ui), /예배팀 일정: \$\{w\.src === 'ws'/.test(ui), /if \(s\.role === 'lead' && slotImp\(s\)\)/.test(ui)], [true, true, true, true]);
}

// (1130) ① 메모 줄바꿈이 부산 화면에도 · ⑤ 카톡 미리보기 문구 · HB1 취소 · 환불 글은 늘 빨강
{
  sc.eq('(1130) 메모는 escNl(줄바꿈 → <br>)로 — 부산 목록 메모 · 중요 메모 · 상세 판 메모',
    [/const escNl = /.test(HTML), (HTML.match(/escNl\(v\.(note|hot)\)/g) || []).length], [true, 4]);
  sc.eq('(1130) 카톡 미리보기 문구', [/og:description" content="예배 섬김 일정을 확인하고 준비 합니다\."/.test(HTML), /og:description" content="[^"]*이름을 알려/.test(HTML)], [true, false]);
  sc.eq('(1130) 특이사항도 빈 줄을 지키며 줄바꿈 — 상세 판은 줄 나눔에서 빈 줄을 안 버림 · 목록 · 요약 표는 escNl', [/String\(x\.text \|\| ''\)\.split\(\/\\r\?\\n\/\)\)/.test(HTML), /byCat\[k\]\.push\(escNl\(x\.text\)\)/.test(HTML), /red\.map\(escNl\)/.test(HTML)], [true, true, true]);
  const wk = HTML.slice(HTML.indexOf('const wchip ='), HTML.indexOf('body = `<div class="card"><div class="wh sun">'));
  sc.eq('(1130) ④ 주간 부산 카드 = 한 장씩(시안 B): 알약(숙소 · 교통 · 예배 · 모임 · 동행) + 빨간 상자(특이사항 · 중요 메모 줄마다 깃발)', [/class="wv wc"/.test(wk), /wchip\('home'|wchip\(x\.kind === 'home' \? 'home' : 'bed'/.test(wk), /vpModeIc\(t\.mode\)/.test(wk), /class="wbox"/.test(wk), /vpi\('flag', '--bad'\)/.test(wk), /split\(\/\\r\?\\n\/\)/.test(wk)], [true, true, true, true, true, true]);
  const al = new Function(HTML.slice(HTML.indexOf('function alIcon('), HTML.indexOf('function alertPanel(')).replace(/vpi\(/, 'vpi_(') + '; return alIcon;')();
  global.vpi_ = (n, c) => n + '|' + c;
  const ic = (x) => al(x);
  sc.eq('(1130) ⑥ 챙길 것 아이콘: 갈래마다 하나 · 급함은 빨강 · 분당 설교 · 헌금 · 인도는 새 그림',
    [ic({ kind: 'stay', cat: 'busan', main: '숙소 미정' }), ic({ kind: 'travel', cat: 'busan', main: '교통 미정' }), ic({ kind: 'cancel', cat: 'urgent', main: '취소' }), ic({ kind: 'overlap', cat: 'urgent', main: '겹침' }),
     ic({ kind: 'lead', cat: 'bd', main: '2부 설교' }), ic({ kind: 'lead', cat: 'bd', main: '3부 헌금' }), ic({ kind: 'lead', cat: 'bd', main: '2부 예배인도' }), ic({ kind: 'lead', cat: 'busan', main: '예배 인도 미정' })],
    ['bed|--bs', 'train|--wed', 'clock|--bad', 'who|--bad', 'pulpit|--sun', 'gent|--sun', 'lead|--sun', 'ev|--fri']);   // 1202 A나 6: 헌금 · 안내 · 봉독 = 예배위원 그림(gent)
  sc.eq('(1202-7) 숙소 · 성별 겹침(sex)은 침대 그림', [ic({ kind: 'sex', cat: 'urgent', main: '남자 교역자' })], ['bed|--bad']);
  sc.eq('(1130) ⑥ 새 그림 셋(pulpit · offer · lead)이 VPI 에 · 행에 그림 칸(aic)', [/ {2}pulpit: '/.test(HTML), / {2}offer: '/.test(HTML), / {2}lead: '/.test(HTML), /class="aic"/.test(HTML)], [true, true, true, true]);
  const sh = HTML.slice(HTML.indexOf('function staySubH('), HTML.indexOf('// 교역자가 직접 적은 칸이면'));
  sc.eq('(1130) 취소 · 환불 글은 기한과 무관하게 빨강(badc)', [/class="badc"/.test(sh), /cancelSoon/.test(sh)], [true, false]);
}

// (1130-2) ② 사용자 2 · 7, HB 3
{
  // 사용자 2: 담임목사님(kind other)이 '부산' 을 켜면 부산 일정 교역자 목록에
  const b = A.normBook({ people: [{ id: 'pa', name: '가교역', roles: ['busan'] }, { id: 'pb', name: '나교역', roles: ['preach'] },
    { id: 'po', name: '담임목사님', kind: 'other', roles: ['preach', 'busan'] }, { id: 'pq', name: '초청강사', kind: 'other', roles: ['preach'] }, { id: 'pl', name: '다성도', kind: 'lay', roles: ['lead', 'busan'] }] });
  const w = A.busanWhoList(b);
  sc.eq('(1130-2) 부산 교역자 목록: 부산 켠 담임 · 초청이 맡는 분에 · 안 켠 초청 · 성도 인도자는 없음', [w.mine.map(p => p.id), w.other.map(p => p.id)], [['pa', 'po'], ['pb']]);
  // 사용자 7: 시각만 바꾸고 요일은 그대로 · 시각 칸이 판을 다시 그리지 않음
  sc.eq('(1130-2) 교통 시각 바꾸기 — 요일 그대로 · 빈 시각은 요일만', [A.trvTimeSet('토 09:00', '10:30'), A.trvTimeSet('', '07:05'), A.trvTimeSet('금 08:00', ''), A.trvTimeSet('금', 'xx')], ['토 10:30', '07:05', '금', '금']);
  const ch = HTML.slice(HTML.indexOf("if (t.dataset.devtm !== undefined)"), HTML.indexOf("if (isStaff() && (t.dataset.df === 'cancelBy'"));
  const sp = HTML.slice(HTML.indexOf("if (t.dataset.spf === 'tm')"), HTML.indexOf("if (t.dataset.spf === 'tm')") + 200);
  const ca = HTML.slice(HTML.indexOf("if (t.dataset.df === 'cancelAt')"), HTML.indexOf("if (t.dataset.df === 'cancelAt')") + 160);
  sc.eq('(1130-2) 시각 칸(교통 · 예배 · 특별예배 · 취소 시각)은 고를 때 다시 그리지 않음 — 아이폰 휠이 닫히던 것', [/renderPane/.test(ch), /renderPane/.test(sp), /renderPane/.test(ca), /trvTimeSet/.test(ch)], [false, false, false, true]);
  sc.eq('(1130-2) 날짜 · 시각 칸은 기본 모양을 걷어 왼쪽 여백(그림 자리)이 먹게', [/\.inp\[type=date\],\.inp\[type=time\]\{-webkit-appearance:none;appearance:none;/.test(HTML), /\.inp\[type=time\]\{min-width:132px\}/.test(HTML)], [true, true]);

  // HB 3: 성별 — 남자 = 호텔 · 여자 = 성도님 댁
  const SUN = '2026-12-13', v0 = { id: A.visitId(SUN), who: ['pa'], days: '토일', stay: [{ kind: 'home', name: '댁', status: 'done' }] };
  const bk = A.normBook({ people: [{ id: 'pa', name: '가교역', roles: ['busan'] }, { id: 'pf', name: '라교역', roles: ['busan'] }], visits: [v0] });
  sc.eq('(1130-2) 성별 모름 → 아무 표시 없음', A.sexStayMiss(bk, A.live(bk.visits)[0]), []);
  sc.eq('(1130-2) 남자 고르기 · 같은 것 또 누르면 비움 · 바뀐 것 없으면 false', [A.setSex(bk, 'pa', 'm', 'u', 5), A.sexOf(bk, 'pa'), A.setSex(bk, 'pa', 'm', 'u', 6), A.sexOf(bk, 'pa'), A.setSex(bk, 'pa', 'x', 'u', 7), A.setSex(bk, 'pa', 'm', 'u', 8)], [true, 'm', true, '', false, true]);
  const v = A.live(bk.visits)[0];
  sc.eq('(1130-2) 남자 교역자가 성도님 댁 → 숙소 0번이 어긋남', J(A.sexStayMiss(bk, v)), [{ pid: 'pa', s: 'm', bad: [0] }]);
  const cs = A.conflicts(bk, '2026-12-01', '2026-12-31', '2026-12-01').filter(c => c.kind === 'sex');
  sc.eq('(1130-2) 겹침 검사: 빨강(급함 몫) · 줄은 안 칠함 — 겹침 표시 없음(levelMap, ②-2 HB)', [cs.map(c => c.level), A.levelMap(cs)[v.id]], [['bad'], undefined]);
  sc.eq('(1130-2) 글', A.conflictText(bk, cs[0]), '가교역 — 12/13 부산 숙소가 호텔이 아닙니다(남자 교역자)');
  const al = A.alertsOf(bk, '2026-12-01').items.filter(x => x.kind === 'sex');
  sc.eq('(1130-2) 알림 판 급함 · 누르면 숙소 판 그 줄', J(al.map(x => [x.cat, x.to])), [['urgent', { visit: v.id, col: 'stay', i: 0 }]]);
  sc.eq('(1130-2) 지난 주 기록에는 안 깖', A.conflicts(bk, '2026-12-01', '2026-12-31', '2026-12-20').filter(c => c.kind === 'sex').length, 0);
  // 호텔이면 괜찮음 · 여자는 댁이어야
  const b2 = J(bk); b2.visits[0].stay = [{ kind: 'hotel', name: '호텔', status: 'done' }];
  sc.eq('(1130-2) 남자 + 호텔 = 괜찮음', A.sexStayMiss(b2, b2.visits[0]), []);
  A.setSex(b2, 'pa', 'f', 'u', 9);
  sc.eq('(1130-2) 여자 + 호텔 = 어긋남 · 글', [J(A.sexStayMiss(b2, b2.visits[0])), A.conflictText(b2, A.conflicts(b2, '2026-12-01', '2026-12-31', '2026-12-01').find(c => c.kind === 'sex'))],
    [[{ pid: 'pa', s: 'f', bad: [0] }], '가교역 — 12/13 부산 숙소가 성도님 댁이 아닙니다(여자 교역자)']);
  // 동행 몫(for) · 취소한 숙소는 안 봄 · 숙소 없으면 짐작 안 함
  b2.visits[0].stay = [{ kind: 'hotel', name: '호텔', status: 'cancel' }, { kind: 'hotel', name: '호텔', for: '동행', status: 'done' }, { kind: 'home', name: '댁', status: 'done' }];
  sc.eq('(1130-2) 동행 몫 · 취소 숙소는 빼고 봄', A.sexStayMiss(b2, b2.visits[0]), []);
  b2.visits[0].stay = [];
  sc.eq('(1130-2) 숙소 없음 → 짐작 안 함', A.sexStayMiss(b2, b2.visits[0]), []);
  // 저장: 새 목록 gend — 사람 줄 · 쓰는 칸 그대로, 맞추기에서 남음
  sc.eq('(1130-2) 사람 줄에 성별 칸 없음 · 쓰는 칸 b18 그대로', [Object.keys(bk.people.find(p => p.id === 'pa')).includes('s'), A.WRITE_FIELD], [false, 'b18']);
  const old = J(bk); delete old.gend; old.at = 999;   // 낡은 앱이 쓴 책(gend 모름)
  sc.eq('(1130-2) 낡은 앱 책과 합쳐도 성별이 남음 · 다듬기는 모르는 값 버림', [A.sexOf(A.mergeBook(bk, old), 'pa'), A.normGend({ id: 'g|pa', s: 'x' }), A.normGend({ id: 'x|pa', s: 'm' })], ['m', null, null]);
  sc.eq('(1130-2) 사람 편집 화면 남 · 여 단추(성도 인도자 빼고) · 교역자 앱은 못 고침', [/data-sex="\$\{k\}"/.test(HTML), /if \(d\.sex && d\.pid\) \{ if \(isStaff\(\)\) return;/.test(HTML)], [true, true]);
}

// (1130-2b) ②-2 HB: 시각 칸은 끝에서 멈추는 시 · 분 고르기 · 성별 숙소는 그 숙소 글만 빨강
{
  sc.eq('(1130-2b) 부산 일정 판에 기본 시각 칸(type=time — 아이폰 휠이 끝없이 돎) 없음 · 네 자리 모두 tmPick', [(HTML.match(/type="time"/g) || []).length, (HTML.match(/\$\{tmPick\(/g) || []).length], [0, 4]);
  const ctx2 = { console }; vm.createContext(ctx2);
  const src = HTML.slice(HTML.indexOf('function tmPick('), HTML.indexOf('function svTmGet('));
  vm.runInContext(src + ';this.tmPick = tmPick;', ctx2);
  const h = ctx2.tmPick('data-dttime="0"', '14:38', 1), h5 = ctx2.tmPick('data-x="1"', '07:03', 5), he = ctx2.tmPick('data-x="1"', '', 5, true);
  sc.eq('(1130-2b) 시 00~23(+ 비움) · 교통 분 00~59 · 고른 값 · 5분 간격에도 옛 값(03) 남김 · 막음',
    [(h.match(/data-tmh[^]*?<\/select>/)[0].match(/<option/g) || []).length, (h.match(/data-tmm[^]*?<\/select>/)[0].match(/<option/g) || []).length, /value="14" selected/.test(h), /value="38" selected/.test(h),
     (h5.match(/data-tmm[^]*?<\/select>/)[0].match(/<option/g) || []).length, /value="3" selected/.test(h5), /value="" selected/.test(he), (he.match(/disabled/g) || []).length],
    [25, 60, true, true, 13, true, true, 2]);
  sc.eq('(1130-2b) 바뀜 처리 둘(부산 일정 판 · 특별예배)이 시 · 분 고르기를 시각 칸처럼 읽음(tmProxy)', (HTML.match(/const t = tmProxy\(e\.target\)/g) || []).length, 2);
  const b = A.normBook({ people: [{ id: 'pa', name: '가교역', roles: ['busan'] }], visits: [{ id: A.visitId('2026-12-13'), who: ['pa'], days: '토일', stay: [{ kind: 'hotel', name: '호텔', status: 'done' }, { kind: 'home', name: '댁', status: 'done' }] }], gend: [{ id: 'g|pa', s: 'm', at: 1 }] });
  sc.eq('(1130-2b) 남자 + 호텔 · 댁 두 줄 → 댁(1번)만 빨강', [...A.sexBadSet(b, b.visits[0])], [1]);
  const lm = HTML.slice(HTML.indexOf('function levelMap('), HTML.indexOf('function levelMap(') + 300);
  sc.eq('(1130-2b) 성별 숙소는 줄 칠하기 · 겹침 표시에서 뺌 · 카드 · 표의 그 숙소 글은 빨강', [/c\.kind !== 'sex'/.test(lm), /sxb\.has\(i\) \? `<span class="badc">/.test(HTML), /sexBadSet\(S\.book, v\)\.has\(v\.stay\.indexOf\(x\)\) \? ' bad'/.test(HTML)], [true, true, true]);
}

// (1130-3) ③-A 사용자 8: 우상단 Aa = 내 이름(내 이름 모양을 그대로 입음) · HB 2: HB 는 '교역자' · '예배위원' 탭이 따로
{
  const ctx3 = { console, live: a => (a || []).filter(x => !x.del), $: () => null, S: { book: { people: [{ id: 'p1', name: ' 가교역 ' }, { id: 'p2', name: '' }, { id: 'p3', name: '나교역', del: 1 }] } }, who: 'p1' };
  vm.createContext(ctx3);
  vm.runInContext('function selfPid() { return who; }' + HTML.slice(HTML.indexOf('function aaText('), HTML.indexOf('// 내 이름에 고른 모양을 입힌다')) + ';this.aaText = aaText;', ctx3);
  const at = id => { ctx3.who = id; return ctx3.aaText(); };
  sc.eq('(1130-3) Aa 글자 = 내 이름(앞뒤 공백 뺌) · 이름 빔 · 지운 사람 · 못 찾음 → 빈 글(= Aa 그대로)', [at('p1'), at('p2'), at('p3'), at('')], ['가교역', '', '', '']);
  const btn = { textContent: 'Aa', cl: new Set(), classList: { toggle(c, on) { on ? btn.cl.add(c) : btn.cl.delete(c); } } };
  const c4 = { live: ctx3.live, S: ctx3.S, who: 'p1', selfPid: () => c4.who, $: () => btn }; vm.createContext(c4);
  vm.runInContext(HTML.slice(HTML.indexOf('function aaText('), HTML.indexOf('// 내 이름에 고른 모양을 입힌다')) + ';this.paintAa = paintAa;', c4);
  c4.paintAa(); const named = [btn.textContent, btn.cl.has('named'), btn.cl.has('mename')];
  c4.who = ''; c4.paintAa();
  sc.eq('(1130-3) paintAa: 이름이 있으면 이름 + mename(내 이름 모양) · 모르면 Aa 로 되돌림', [named, [btn.textContent, btn.cl.has('named'), btn.cl.has('mename')]], [['가교역', true, true], ['Aa', false, false]]);
  sc.eq('(1130-3) 새 저장 칸 없음 — .mename 이 쓰는 --me-c · --me-h 를 그대로 읽고 render 가 paintAa 를 부름', [/\.aabtn\.named\.mename\{[^}]*var\(--me-h/.test(HTML), /renderVer\(\); paintAa\(\); paintMe\(p\)/.test(HTML)], [true, true]);
  // 탭
  const tabsOf = (role) => { const c = { ALL_TABS: null, PREF: { tab: 'week', pv: '' }, $: () => null, role, isServe: () => role === 'serve', isStaff: () => role === 'staff', TABS: null };
    vm.createContext(c); const a0 = HTML.indexOf('const ALL_TABS'), a1 = HTML.indexOf('function refreshTabs'), a2 = HTML.indexOf('// 승인된 예배위원(성도, S3)', a1);
    vm.runInContext(HTML.slice(a0, a2).replace(/^const ALL_TABS/, 'ALL_TABS').replace(/^let TABS/m, 'TABS') + ';this.refresh = refreshTabs;', c); c.refresh(); return [c.TABS.map(t => t.id + ':' + t.label).join(','), c.PREF]; };
  sc.eq('(1130-3) HB 탭 = 지금 · 주간 · 월간 · 예배위원 · 부산 · 교역자(따로)', tabsOf('owner')[0], 'today:지금,week:주간,month:월간,serve:예배위원,busan:부산,people:교역자');
  sc.eq('(1130-3) 교역자 화면 탭은 지금이 앞에 붙고 교역자 탭 없음 · 성도 = 지금 + 예배위원 두 탭(1212-T)', [tabsOf('staff')[0], tabsOf('serve')[0]], ['today:지금,week:주간,month:월간,serve:예배위원,busan:부산', 'today:지금,serve:예배위원']);
  // 옛 알약 자리(교역자들 탭 + pv=serve)에 있던 기기는 예배위원 탭으로
  const mig = (tab, pv) => { const c = { ALL_TABS: null, PREF: { tab, pv }, $: () => null, isServe: () => false, isStaff: () => false }; vm.createContext(c);
    const a0 = HTML.indexOf('const ALL_TABS'), a1 = HTML.indexOf('function refreshTabs'), a2 = HTML.indexOf('// 승인된 예배위원(성도, S3)', a1);
    vm.runInContext(HTML.slice(a0, a2).replace(/^const ALL_TABS/, 'ALL_TABS').replace(/^let TABS/m, 'TABS') + ';this.refresh = refreshTabs;', c); c.refresh(); return [c.PREF.tab, c.PREF.pv]; };
  sc.eq('(1130-3) 옛 저장(교역자들 탭 · 알약 예배위원) → 예배위원 탭 · 그냥 교역자들 탭은 그대로', [mig('people', 'serve'), mig('people', ''), mig('busan', 'serve')], [['serve', ''], ['people', ''], ['busan', '']]);
  sc.eq('(1130-3) 교역자 탭엔 알약(pvSeg) · 예배위원 화면 분기 없음 · 로그인 신청 띠(joinBand)는 두 탭 모두', [/pvSeg|data-pv=/.test(HTML), /PREF\.pv === 'serve'\) return viewServe/.test(HTML), /const head = joinBand\(\) \+ \(sv \? '' : topBanner\(\)\)/.test(HTML), /return `\$\{joinBand\(\)\}\$\{topBanner\(\)\}\$\{bulRow\(\)\}/.test(HTML)], [false, false, true, true]);
}

// (1130-9) 사역 자료 타일 판(1130 ⑨-1, HB 12/1 확정): 문서 → 시각 목록 · 시트 → 카드 · 타일 얼굴 · 알약 값 · 묶음 · 칸 폭 · 알림 띠 · 계정 사본
{
  const c9 = { console, Math, JSON, Number, Object, Array, String, Date, Map, Set, isNaN, TextEncoder, TextDecoder }; vm.createContext(c9);
  vm.runInContext(m[1] + ';this.M = { MT_SRC, MT_GROUPS, MT_APPS, mtAppGo, mtEnvOf, MT_FOLD0, mtTile, mtSpans, mtOpenSet, mtFoldFlip, mtShort, mtClean, mtTime, mtLead, mtParas, mtGoOf, mtDocModel, mtNow, mtJumps, mtDate, mtStamp, mtSheetModel, mtFilters, mtPickCards, mtPack, mtUnpack, mtSaveCheck, mtFace, mtNotiBand, mtDemo, gsSrcNorm, gsDemo, gsReadTeam, gsReadServe, gsJoin };', c9);
  const M = c9.M, J = x => JSON.parse(JSON.stringify(x));
  sc.eq('(1130-9) 다섯 묶음 차례 고정 · 번호 · 색(1 초록 · 2 자주 · 3 파랑 · 4 벽돌 · 5 회청) · 3 · 4 는 한 띠',
    M.MT_GROUPS.map(g => [g.n, g.name, g.c, !!g.pair]), [['1', '사역 매뉴얼', '--bs', false], ['2', '각종 로테이션', '--lead', false], ['3', '교역자 보고', '--wed', true], ['4', '성도 보고', '--sp', true], ['5', '앱 바로가기', '--tue', false]]);
  sc.eq('(1130-9) 타일 차례 · 묶음 안 번호(이어받을 내용 = 번호 없음) · 그림(예배팀 하프 · 예배위원 신사 · 이어받을 내용 바통)',
    J(M.MT_GROUPS.map(g => g.tiles.map(t => t.no + t.name + ':' + t.ic + ':' + t.st))),
    [['1사역 타임라인:clock:doc', '2사역 필요 정보:note:doc'], ['1예배팀:harp:rot', '2예배위원:gent:rot'], ['0이어받을 내용:baton:ch', '1주간 보고:rep:ch', '2성도 동정:who:cc', '3출석 현황:chart:sheet'], ['1셀 보고:cell:cc', '2중고등부 보고:youth:sheet', '3새가족 교육 보고:newp:sheet'], []]);
  sc.eq('(1130-9) 앱 바로가기 — 코레일+ · 카카오T 모두 · 아고다 · 트립닷컴 HB 만', J(M.MT_APPS.map(a => a.name + (a.hb ? '(HB)' : ''))), ['코레일+', '카카오T', '아고다(HB)', '트립닷컴(HB)']);
  const sp = (n, pad) => J(M.mtSpans(M.MT_GROUPS.find(g => g.n === n).tiles, pad));
  sc.eq('(1130-9) 칸 폭 폰(2열): 1 · 2 = 두 타일 한 줄 · 3 = 이어받을 내용 넓게 + 주간 보고 넓게 + 둘 · 4 = 셀 보고 넓게 + 둘',
    [sp('1', false), sp('2', false), sp('3', false), sp('4', false)], [['', ''], ['', ''], ['w', 'w', '', ''], ['w', '', '']]);
  sc.eq('(1130-9) 칸 폭 아이패드(3열): 이어받을 내용만 한 줄 전부 · 나머지 셋 한 줄 · 1 · 2 묶음은 나란히(각 두 칸 — 넓히지 않음)',
    [sp('3', true), sp('4', true)], [['f', '', '', ''], ['', '', '']]);
  sc.eq('(1130-9) 칸 폭 — 빈칸이 안 남게(폰 홀수 · 아이패드 1 · 2 남음)', [J(M.mtSpans([{}, {}, {}], false)), J(M.mtSpans([{}, {}, {}, {}], true)), J(M.mtSpans([{}, {}], true))], [['w', '', ''], ['f', '', '', ''], ['w', '']]);
  sc.eq('(1130-9) 폰 접기: 처음엔 3 만 펼침 · 누르면 뒤집기 · 5 는 접는 목록에 없음 · 모르는 번호 버림',
    [[...M.mtOpenSet(undefined)], J(M.mtFoldFlip(undefined, '1')), J(M.mtFoldFlip(['1', '3'], '3')), [...M.mtOpenSet(['5', 'x', '2'])]], [['3'], ['1', '3'], ['1'], ['2']]);
  // 글 다듬기 — 실제 문서처럼 마크다운 기호가 글자로 적힌 것
  sc.eq('(1130-9) mtClean: ## · ** 걷기 · [글](주소) → 글 + 링크 · <주소> → 링크만 · 줄바꿈(\\u000b) · \\ 이스케이프',
    J([M.mtClean('## **PM 3:30 오벧에돔 기도회 @대예배실**'), M.mtClean('### [**공과 보고 링크**](https://docs.google.com/spreadsheets/d/AAAAAAAAAAAAAAAAAAAAAAAA/edit) **(미리 확인)**'),
      M.mtClean('예배팀 로테이션 구글 링크>> <https://x.test/a>'), M.mtClean('첫 줄\u000b둘째 줄'), M.mtClean('30\\~50분 \\#1')]),
    [{ x: 'PM 3:30 오벧에돔 기도회 @대예배실', ln: [] }, { x: '공과 보고 링크 (미리 확인)', ln: [{ l: '공과 보고 링크', u: 'https://docs.google.com/spreadsheets/d/AAAAAAAAAAAAAAAAAAAAAAAA/edit' }] },
      { x: '예배팀 로테이션 구글 링크', ln: [{ l: '', u: 'https://x.test/a' }] }, { x: '첫 줄\n둘째 줄', ln: [] }, { x: '30~50분 #1', ln: [] }]);
  sc.eq('(1130-9) mtTime: AM · PM → 24시 · 시:분 · \'까지\' · 범위면 글 그대로 · 시각 없음 · 앞말 굵게',
    J([M.mtTime('AM 10:00 SRT 탑승, 12:30 부산역 도착'), M.mtTime('PM 3:30 오벧에돔 기도회'), M.mtTime('PM 12:00 점심'), M.mtTime('7:30까지 교회 도착'), M.mtTime('16:30~17:00 리허설 시작'), M.mtTime('기타'), M.mtTime('25:00 이상'), M.mtLead('기도인도: 교역자 혼자'), M.mtLead('https://x')]),
    [{ t: '10:00', rest: 'SRT 탑승, 12:30 부산역 도착' }, { t: '15:30', rest: '오벧에돔 기도회' }, { t: '12:00', rest: '점심' }, { t: '07:30', rest: '7:30까지 교회 도착' }, { t: '16:30', rest: '16:30~17:00 리허설 시작' },
      { t: '', rest: '기타' }, { t: '', rest: '25:00 이상' }, { k: '기도인도', x: '교역자 혼자' }, { k: '', x: 'https://x' }]);
  // 문서 모양 — 미리보기 문서(지어낸 것, 실제 문서와 같은 꼴)
  const ids = { bteam: '', bserve: 'demo-serve-0000000000000', myouth: 'demo-youth-0000000000000' };
  const tl = M.mtDocModel(M.mtDemo('mtl'), ids);
  sc.eq('(1130-9) 타임라인 문서 → 묶음 둘(토요일 · 주일) · 첫 겹 = 할 일(시각 · 제목) · 시각 없는 할 일도',
    J(tl.secs.map(s => [s.name, s.items.map(it => (it.t || '-') + ' ' + it.title)])),
    [['토요일', ['10:00 SRT 탑승, 12:30 부산역 도착', '15:30 오벧에돔 기도회 @대예배실', '17:00 중고등부 교사 모임 @ 교역자실', '19:30 예배팀 모임', '- 기타']],
      ['주일', ['07:30 7:30까지 교회 도착하여 확인하고 상황대처', '08:40 구두로 부산 광고 및 헌금인도', '10:40 주일 2부 예배 시작', '18:00 라이프라인 중계 시작', '- 판교 복귀 출발 (택시 to 부산역)']]]);
  const it2 = tl.secs[0].items[1];
  sc.eq('(1130-9) 아래 겹 = 설명 점 목록 · 앞말(기도인도:) 굵게 따로', J(it2.notes.map(n => [n.k, n.x, n.lv])), [['기도인도', '교역자 혼자. 늦으면 성도 두 분께 미리 부탁', 1], ['기도제목', '주일예배를 위한 중보기도', 1], ['', 'PM 4:30까지', 1]]);
  const goes = []; for (const s of tl.secs) for (const it of s.items) for (const n of it.notes) for (const l of n.ln) goes.push((l.go || 'out') + ':' + (l.l || n.x).slice(0, 8));
  sc.eq('(1130-9) 문서 속 링크 → 앱 안 판: 아는 id(예배위원 · 중고등부) · 글자(예배팀) · 같은 문서에서 알아본 id(로테이션표 링크) · 폼은 바깥',
    goes, ['myouth:중고등부 공과 ', 'bteam:예배팀 로테이션', 'bteam:로테이션표 링크', 'bserve:로테이션표 링크', 'out:출석부 구글폼 ']);
  const inf = M.mtDocModel(M.mtDemo('minfo'), {});
  sc.eq('(1130-9) 필요 정보 문서(제목 없음) → 한 묶음 · 문서 제목 줄은 버림 · 세 갈래 · 깊은 겹 그대로',
    J([inf.secs.length, inf.secs[0].name, inf.secs[0].items.map(i => i.title), inf.secs[0].items[1].notes.map(n => n.lv + n.x)]), [1, '', ['교역자 경비 재정', '기차표', '각종 구글 파일'], ['1예매 시기', '2KTX 기차표는 2달 전에 열립니다', '2주말 · 명절은 금방 매진']]);
  sc.eq('(1130-9) 진짜 링크(textRun link) + 구글 문서 탭 여럿 = 탭마다 묶음 · 표 칸 안 문단도',
    J(M.mtDocModel({ title: 'x', tabs: [{ tabProperties: { title: '토요일' }, documentTab: { body: { content: [{ paragraph: { elements: [{ textRun: { content: 'PM 2:00 전도팀\n' } }], bullet: { nestingLevel: 0 } } },
      { table: { tableRows: [{ tableCells: [{ content: [{ paragraph: { elements: [{ textRun: { content: '출석부', textStyle: { link: { url: 'https://docs.google.com/forms/d/e/x/viewform' } } } }], bullet: { nestingLevel: 1 } } }] }] }] } }] } } },
      { tabProperties: { title: '주일' }, documentTab: { body: { content: [] } }, childTabs: [{ tabProperties: { title: '메모' }, documentTab: { body: { content: [{ paragraph: { elements: [{ textRun: { content: '그냥 글\n' } }] } }] } } }] }] }, {}).secs),
    [{ name: '토요일', intro: [], items: [{ t: '14:00', title: '전도팀', notes: [{ k: '', x: '출석부', lv: 1, ln: [{ l: '출석부', u: 'https://docs.google.com/forms/d/e/x/viewform', go: '' }] }], ln: [] }] },
      { name: '메모', intro: [{ k: '', x: '그냥 글', lv: 1, ln: [] }], items: [] }]);
  // 지금 줄
  const nw = (ymd, hm) => { const n = M.mtNow(tl, ymd, hm); return n && [n.head, n.title, n.now]; };
  sc.eq('(1130-9) 타임라인 지금 줄: 토 15:40 = 15:30 일 · 토 9시 = 다음 첫 일 · 주일 7시 = 다음 첫 일 · 주일 11시 = 10:40 · 평일 = 다음 토요일 첫 일',
    [nw('2026-12-05', '15:40'), nw('2026-12-05', '09:00'), nw('2026-12-06', '07:00'), nw('2026-12-06', '11:05'), nw('2026-12-02', '12:00')],
    [['지금 · 15:30', '오벧에돔 기도회 @대예배실', true], ['다음 · 10:00', 'SRT 탑승, 12:30 부산역 도착', false], ['다음 · 07:30', '7:30까지 교회 도착하여 확인하고 상황대처', false], ['지금 · 10:40', '주일 2부 예배 시작', true], ['다음 토요일 · 10:00', 'SRT 탑승, 12:30 부산역 도착', false]]);
  const ni = M.mtNow(inf, '2026-12-02', '12:00'), ni2 = M.mtNow(inf, '2026-12-03', '12:00');
  sc.eq('(1130-9) 시각 없는 문서(필요 정보) = 날마다 다른 한 갈래 · 이름 · 첫 설명', [ni.chip, !!ni.head, ni.head !== ni2.head], ['3묶음', true, true]);
  sc.eq('(1130-9) 바로가기 줄 = 시각(없으면 짧은 이름)', J(M.mtJumps(tl.secs[0]).map(j => j.l)), ['10:00', '15:30', '17:00', '19:30', '기타']);
  // 시트 → 카드
  sc.eq('(1130-9) 날짜 글: 해 있는 · 해 없는(타임스탬프 기준, 연말 넘김) · 타임스탬프(오전 · 오후) · 틀린 글',
    [M.mtDate('2026. 11. 22'), M.mtDate('11. 22', '2026-11-27'), M.mtDate('12. 28', '2027-01-03'), M.mtStamp('2026. 11. 27 오후 1:05:16'), M.mtStamp('2026. 11. 27 오전 12:10:00'), M.mtDate('어제'), M.mtDate('13. 40', '2026-11-27')],
    ['2026-11-22', '2026-11-22', '2026-12-28', '2026-11-27 13:05', '2026-11-27 00:10', '', '']);
  const yo = M.mtSheetModel(M.mtDemo('myouth'), 'youth', '중고등부');
  sc.eq('(1130-9) 중고등부 시트 → 카드(최근부터): 날짜 · 진도 · 출석(알약) · 암송 · 읽는 차례 칸(빈 칸 뺌) · 쓴 분',
    J(yo.cards[0]), { d: '2026-11-22', ts: '2026-11-27 11:55', who: '새봄 선생님', title: '3과 왕께 드리는 경배', kids: ['다은', '시우'], quote: '마태복음 2:11',
      f: [{ k: '교사', v: '새봄' }, { k: '전한 말씀', v: '동방박사들이 왕께 드린 경배처럼 우리도 삶을 드린다.\n예수님을 왕으로 모신다.' }, { k: '잘 받음', v: '예배와 식전 기도를 이어 가기로' }, { k: '어려움', v: '삶에서 기도하는 것이 어렵다고 나눔' }, { k: '간식', v: '샌드위치' }] });
  const nf = M.mtSheetModel(M.mtDemo('mnewf'), 'newf', '새가족');
  sc.eq('(1130-9) 새가족 시트 → 카드: 이름 = 제목 · 교역자 · 진도 · 나눈 이야기 · 소식 · 기도제목', J([nf.cards.length, nf.cards[0].title, nf.cards[0].f.map(x => x.k), nf.unit]), [2, '나래', ['교역자', '진도', '나눈 이야기', '소식 · 기도제목'], '교육']);
  sc.eq('(1130-9) 머리 글자로 칸 찾기 — 칸이 늘거나 자리가 바뀌어도 · 모르는 칸은 머리 글 그대로 맨 뒤 · 빈 줄 버림 · 날짜순',
    J(M.mtSheetModel([['새 질문', '공과 날짜', '타임스탬프', '오늘 나간 진도'], ['답', '11. 1', '2026. 11. 2 오전 9:00:00', '1과'], ['', '', '', ''], ['', '11. 15', '2026. 11. 16 오전 9:00:00', '2과']], 'youth').cards.map(c => [c.d, c.title, c.f])),
    [['2026-11-15', '2과', []], ['2026-11-01', '1과', [{ k: '새 질문', v: '답' }]]]);
  const noNest = o => { let bad = false; const w = (x, inArr) => { if (Array.isArray(x)) { if (inArr) bad = true; x.forEach(y => w(y, true)); } else if (x && typeof x === 'object') Object.values(x).forEach(y => w(y, false)); }; w(o, false); return !bad; };
  sc.eq('(1130-9) 사본에 배열 속 배열이 없다(파이어베이스가 거절함) — 시트 카드 · 문서 모두', [noNest(yo), noNest(nf), noNest(M.mtPack('myouth', yo, 5))], [true, true, true]);
  const ap = k => M.MT_APPS.find(a => a.k === k), UA = { an: 'Mozilla/5.0 (Linux; Android 14; SM-S911N) Chrome/120', ip: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) Safari/604', kk: 'Mozilla/5.0 (Linux; Android 14) KAKAOTALK 10.4.0', pc: 'Mozilla/5.0 (Windows NT 10.0) Chrome/120' };
  const go = (k, u, pl, t) => M.mtAppGo(ap(k), M.mtEnvOf(UA[u], pl || 'Linux', t || 0));
  sc.eq('(1130-9b) 앱 바로가기 어디로: 안드로이드 intent(패키지 + 플레이 스토어) · 아이폰 스킴 + 앱스토어 · PC 스토어 · 앱 안 브라우저 안내 · 아고다는 웹',
    [go('korail', 'an').act, /package=com\.korail\.talk;S\.browser_fallback_url=https%3A%2F%2Fplay\.google\.com/.test(go('korail', 'an').url), go('kakaot', 'ip', 'iPhone').url, go('kakaot', 'ip', 'iPhone').fb, go('korail', 'ip', 'iPhone').fb, go('korail', 'pc', 'Win32').act, go('korail', 'pc', 'Win32').url.includes('play.google.com'), go('korail', 'kk').act, go('agoda', 'an').act, go('agoda', 'an').url],
    ['intent', true, 'kakaot://', 'https://apps.apple.com/kr/app/id981110422', 'https://apps.apple.com/kr/app/id1000558562', 'store', true, 'warn', 'web', 'https://www.agoda.com/ko-kr/']);
  sc.eq('(1130-9b) 아이패드(맥처럼 보임 + 터치) = 아이폰 길', go('korail', 'pc', 'MacIntel', 5).act, 'scheme');
  const fl = M.mtFilters([{ d: '2026-11-22', who: '가' }, { d: '2025-10-01', who: '나' }, { d: '2026-01-01', who: '나' }]);
  sc.eq('(1130-9) 거르기 알약: 해(최근부터) · 쓴 분(많이 쓴 분부터) · 고르기', [J(fl), M.mtPickCards([{ d: '2026-11-22', who: '가' }, { d: '2025-10-01', who: '나' }], { y: '2025' }).length], [{ years: ['2026', '2025'], who: ['나', '가'] }, 1]);
  // 계정 사본
  const pk = M.mtPack('myouth', yo, 5), pk2 = M.mtPack('myouth', JSON.parse(JSON.stringify(yo)), 9);
  sc.eq('(1130-9) 사본: 지문(같은 내용 = 같은 지문, 읽은 때 무관) · 다시 읽기 · 모르는 열쇠 버림', [pk.h === pk2.h, M.mtUnpack(J(pk)).m.cards.length, M.mtUnpack({ k: 'bteam', m: { cards: [] } }), M.mtPack('xx', yo, 1)], [true, 2, null, null]);
  const big = M.mtPack('myouth', { cards: Array.from({ length: 10 }, (_, i) => ({ d: '2026-01-0' + (i % 9 + 1), f: [] })) }, 1), small = M.mtPack('myouth', { cards: [{ d: '2026-01-01', f: [] }] }, 2), none = M.mtPack('myouth', { cards: [] }, 3);
  sc.eq('(1130-9) 올릴까: 같음 안 씀 · 비면 멈춤 · 절반 넘게 줄면 멈춤 · 그래도(force) · 처음은 씀',
    [M.mtSaveCheck(pk, pk2).same, M.mtSaveCheck(big, none).ok, M.mtSaveCheck(big, small).ok, M.mtSaveCheck(big, small, true).ok, M.mtSaveCheck(null, small).ok], [true, false, false, true, true]);
  sc.eq('(1130-9) 고른 파일(gs/src)에 사역 자료 열쇠도 · 모르는 열쇠 · 이상한 id 버림',
    J(M.gsSrcNorm({ at: 3, mtl: { id: 'abcdefghijklmnopqrstu', name: '문서' }, myouth: { id: 'x y' }, zz: { id: 'abc' } })), { at: 3, mtl: { id: 'abcdefghijklmnopqrstu', name: '문서' } });
  // 타일 얼굴
  const tile = id => M.mtTile(id), ymd = '2026-12-05';
  const team = M.gsJoin([Object.assign(M.gsReadTeam(M.gsDemo('bteam', '2026-12').values, M.gsDemo('bteam', '2026-12').merges, '2026-12'), {})]);
  const F = (id, o) => M.mtFace(tile(id), Object.assign({ today: ymd, hm: '15:40', owner: true, files: [] }, o));
  sc.eq('(1130-9) 타일 얼굴 — 셀 케어 타일은 로그인 전 = 로그인(⑨-4) · HB 가 안 고름 = 고르기(출석 현황도 1201-A 부터) · 교역자에겐 기다림',
    J([F('news').state, F('att').state, F('att').title, F('mtl').state, F('mtl').pill, F('mtl', { owner: false }).state, F('mtl', { files: ['mtl'] }).title]), ['login', 'pick', '구글 시트를 골라 주세요', 'pick', '고르기', 'none', '읽기를 준비하는 중입니다']);
  sc.eq('(1204) 사본이 없을 때 단계별 한 줄 — 받는 중 · 구글 읽는 중 · 구글 연결 필요 · 교역자엔 아직 올라온 자료 없음',
    J([F('mtl', { files: ['mtl'], heard: [] }).title, F('mtl', { files: ['mtl'], heard: ['mtl'], reading: true }).title, F('mtl', { files: ['mtl'], heard: ['mtl'], conn: 'scope' }).title, F('mtl', { owner: false, heard: ['mtl'] }).title, F('mtl', { owner: false, heard: [] }).title, F('bteam', { heard: [] }).title, F('bteam', { owner: false, heard: ['bteam'] }).title]),
    ['계정에서 받는 중입니다', '구글에서 읽는 중입니다', '구글 연결이 필요합니다', '아직 올라온 자료가 없습니다', '계정에서 받는 중입니다', '계정에서 받는 중입니다', '아직 올라온 표가 없습니다']);
  const fd = F('mtl', { data: { mtl: M.mtUnpack(J(M.mtPack('mtl', tl, 1))) } });
  sc.eq('(1130-9) 타임라인 타일 = 지금 줄 · 알약 값 \'15:30 오벧에돔…\'', J([fd.chip, fd.head, fd.title, fd.pill, fd.now]), ['토요일', '지금 · 15:30', '오벧에돔 기도회 @대예배실', '15:30 오벧에돔…', true]);
  const fy = F('myouth', { data: { myouth: M.mtUnpack(J(pk)) } });
  sc.eq('(1130-9) 시트 타일 = 최근 보고 한 장 · 알약 값 날짜', J([fy.chip, fy.head, fy.title, fy.sub, fy.foot, fy.pill]), ['최근', '11/22 공과', '3과 왕께 드리는 경배', '2명 · 다은, 시우', '마태복음 2:11', '11/22']);   // 1202-U ③: 학생 이름 · 공과 본문
  const ft = F('bteam', { team }), fs0 = F('bserve', {});
  sc.eq('(1130-9) 예배팀 타일 = 이번 주일(토요일이면 다음 날) 본 예배 · 알약 값 \'12/6 이름\' · 시트 없음', J([ft.state, ft.chip, /이번 주일/.test(ft.head), !!ft.title, /^12\/6 /.test(ft.pill), fs0.state]), ['ok', '12/6', true, true, true, 'none']);
  // 알림 띠
  const nb = o => M.mtNotiBand(Object.assign({ can: true, on: false, ios: false, standalone: false, support: true }, o));
  sc.eq('(1130-9) 알림 띠: 꺼짐 = 켜기 · 아이폰 · 홈 화면 앱 아님 = 안내 · 홈 화면 앱 = 켜기 · 켜짐 · 로그인 전 · 알림 못 받는 브라우저 = 없음',
    [nb({}), nb({ ios: true }), nb({ ios: true, standalone: true }), nb({ on: true }), nb({ can: false }), nb({ support: false })], ['off', 'inst', 'off', '', '', '']);
  sc.eq('(1130-9) 문서 · 시트에 쓰지 않음(읽기 요청만) · 교회 보고서 함수는 chRpc 한 곳에서만(⑨-3a) · 책 쓰는 칸 그대로',
    [/docs\.googleapis\.com\/v1\/documents\/[^'"`]*['"`]\s*\+[^;]*method:\s*'(POST|PUT|PATCH)/.test(HTML), /batchUpdate/.test(HTML.replace(/\/\/[^\n]*|\/\*[\s\S]*?\*\//g, '')), (HTML.match(/\.rpc\(/g) || []).length, /WRITE_FIELD = 'b18';/.test(HTML)], [false, false, 1, true]);
}

// (1201-2) ⑨-1b 2-1 분당 중계(HB 12/1) — '분당 중계' 는 사람이 아니라 '그 역할은 분당 중계라 필요 없음'. 이름은 모두 지어낸 것
{
  sc.eq('(1201-2) 표지 글만: 분당 · 중계 · 분당 중계 · 판교중계 · 합친 칸 줄바꿈 — 김분당 · 중계팀 · 이름은 아님',
    [['분당', '중계', '분당 중계', '분당\n중계', '판교중계', ' 분당  중계 '].map(A.gsRelayCell), ['김분당', '중계팀', '김가람', '분당 김가람', ''].map(A.gsRelayCell)], [[true, true, true, true, true, true], [false, false, false, false, false]]);
  sc.eq('(1201-2) 이름 나누기에서 표지 글을 뺌 · 이름은 그대로', [A.gsNames('분당 중계'), A.gsNames('분당\n중계'), A.gsNames('김가람 중계'), A.gsNames('김분당')], [[], [], ['김가람'], ['김분당']]);
  // 시트: 2부 = 예배 인도 · 싱어1 · 건반이 합친 칸 '분당 중계', 음향은 사람 / 1부 = 그대로
  const vals = [['주 일 예 배', '11/29', '11/29'], ['', '2부', '1부'], ['예배 인도', '분당 중계', '한별'], ['싱어1', '', '나래'], ['메인 건반', '', ''], ['음향 & 중계', '문이든', '문이든'], ['교역자', '최목사', '']];
  const merges = [{ startRowIndex: 2, endRowIndex: 5, startColumnIndex: 1, endColumnIndex: 2 }];
  const rt = A.gsReadTeam(vals, merges, '2026-11'), e2 = rt.sun.find(e => e.svc === '2');
  sc.eq('(1201-2) 읽기: 합친 칸 = 중계 역할 셋(rl) · 이름 칸에 안 들어감 · 음향 이름은 그대로', J([e2.relay, e2.rl, e2.cells]), [true, ['예배인도', '싱어1', '메인건반'], { '음향&중계': ['문이든'], 교역자: ['최목사'] }]);
  const team = A.gsUnpack(A.gsPack({ joined: A.gsJoin([rt]) }, 1));
  sc.eq('(1201-2) 계정 사본에 rl 이 남음 · 중계 없는 예배는 rl 칸 자체가 없음(지문이 예전 그대로)', [J(team.joined.sun.find(e => e.svc === '2').rl), 'rl' in team.joined.sun.find(e => e.svc === '1')], [['예배인도', '싱어1', '메인건반'], false]);
  const old = A.gsUnpack(A.gsPack({ joined: { sun: [{ date: '2026-11-29', svc: '2', relay: false, cells: { 예배인도: ['분당', '중계'], 싱어1: ['분당', '중계'], 드럼: ['김가람'] } }], fri: [], roles: { sun: [], fri: [] } } }, 1));
  sc.eq('(1201-2) 예전 판이 이름으로 읽어 둔 사본도 바로잡음: 중계 · 역할 둘 · 이름에서 빠짐', J(old.joined.sun[0]), { date: '2026-11-29', relay: true, cells: { 드럼: ['김가람'] }, rl: ['예배인도', '싱어1'], svc: '2' });
  const roles = { sun: [{ k: '예배인도', label: '예배 인도' }, { k: '싱어1', label: '싱어1' }, { k: '메인건반', label: '메인 건반' }, { k: '음향&중계', label: '음향 & 중계' }, { k: '교역자', label: '교역자' }], fri: [] };
  const T = { sun: team.joined.sun, fri: [], roles };
  const w2 = A.gsWeek(T, null, '2026-11-29').find(x => x.svc === '2'), bp = A.gsBriefParts(w2);
  sc.eq('(1201-2) 카드: 이름 적힌 역할 먼저 · 중계 역할은 여덟 갈래 이름으로(예배 인도 · 싱어 · 건반) · 글 한 줄', [J(bp.parts), bp.rr, A.gsBrief(w2)], [[{ role: '음향', names: ['문이든'] }], ['예배 인도', '싱어', '건반'], '음향 문이든 · 분당 중계 — 예배 인도 · 싱어 · 건반']);
  const ppl = A.gsPeople(T, old.joined, '2026-11').map(p => p.name), wpp = A.gsWeekPeople(T, old.joined, '2026-11-29').map(p => p.name);
  sc.eq("(1201-2) 사람별(달 · 주): '분당' · '중계' 를 사람으로 세지 않음", [ppl.some(n => /^(분당|중계)$/.test(n)), wpp.some(n => /^(분당|중계)$/.test(n)), ppl.includes('문이든')], [false, false, true]);
  const tb = A.gsWeekTable(T, null, '2026-11-29'), i2 = tb.cols.findIndex(c => c.id === 'sun|2026-11-29|2');
  sc.eq('(1201-2) 주간 표: 2부 열은 맨 위 중계 역할을 한 칸으로(fold — 온 주 빈 건반 줄은 숨음) · 1부는 0', [tb.groups[0].fold[i2], tb.groups[0].fold[1 - i2]], [2, 0]);
  const mt = A.gsMonthTeam(T, '2026-11', '2');
  sc.eq('(1201-2) 월간 예배팀 2부: 그 달 내내 중계인 역할은 숨음(접을 줄 없음) · 이름 줄에 표지 글 없음 · 열 머리는 중계', [mt.cols[0].fold, mt.rows.map(r => r.k), mt.rows.some(r => r.cells.some(c => c.some(n => A.gsRelayWord(n)))), mt.cols[0].relay], [0, ['음향&중계', '교역자'], false, true]);
  sc.eq('(1201-2) 화면: 표 합친 칸 \'분당 중계\' 옅게 · 내 일정 명단은 앞에 중계 네모만(안 쓰는 역할 생략) · 예배위원 탭 부산 배치표도 합친 칸',
    [/rowspan="\$\{Math\.min\(f, z\) - a\}">\$\{a === 0 \? '분당 중계' : ''\}<\/td>/.test(HTML), /class="gsrelay" rowspan="\$\{c\.fold\}">분당 중계<\/td>/.test(HTML), /x\.relay \? '<span class="pill relay">중계<\/span> ' : ''\) \+ x\.parts\.map/.test(HTML), !/class="gsrl"/.test(HTML),
     /svrelay" rowspan="\$\{ru\}">분당 중계<\/td>/.test(HTML), /function svRelayRuns\(g, rl, svc\)/.test(HTML), /rl: x\.rl, at:/.test(HTML), /rl: gsrc\.rl, what/.test(HTML)], [true, true, true, true, true, true, true, true]);
}

// (1201-3) 부산 불가한 날 (1130 ⑨-2, HB 12/1) — 이름은 모두 지어낸 것
{
  // 날짜: 셋째 월요일 · 넷째 금요일 (n째 요일 = 그 달 n번째 그 요일)
  // (R7 에서 부산 '앞 달 셋째 월 ~ 넷째 금' 은 매주 월요일로 바뀜 — 아래 (1207-R R7). n째 요일 셈은 그대로)
  sc.eq('(1201-3) n째 요일 · 대상 달(분당) = 오늘 달의 다음 달(해 넘김)', [A.nthDow('2027-01', 5, 1), A.nthDow('2026-06', 1, 1), A.nthDow('2026-12', 1, 3), A.nobTarget('2026-12-01'), A.nobTarget('2026-12-31'), A.nobTarget('2027-01-15')],
    ['2027-01-01', '2026-06-01', '2026-12-21', '2027-01', '2027-01', '2027-02']);
  // 다듬기
  sc.eq('(1201-3) 다듬기: 다른 달 · 틀린 날 · 겹침 버림 · 날도 완료도 없으면 줄 없음 · 틀린 id 버림 · 지우기 표지는 남음',
    J([A.normBno({ id: 'n|2027-01|pa', d: ['2027-01-09', '2026-12-31', '2027-01-09', 'x', '2027-01-03'], ok: 0, at: 5 }), A.normBno({ id: 'n|2027-01|pa', d: [], ok: 0, at: 5 }),
      A.normBno({ id: 'n|2027-13|pa', d: ['2027-01-03'], at: 5 }), A.normBno({ id: 'n|2027-01|p a', ok: 3, at: 5 }), A.normBno({ id: 'n|2027-01|pa', del: true, at: 9 }), A.normBno({ id: 'n|2027-01|pa', ok: 7, at: 5 })]),
    [{ id: 'n|2027-01|pa', at: 5, by: '', ym: '2027-01', p: 'pa', d: ['2027-01-03', '2027-01-09'], ok: 0 }, null, null, null, { id: 'n|2027-01|pa', at: 9, by: '', del: true, ym: '2027-01', p: 'pa' },
     { id: 'n|2027-01|pa', at: 5, by: '', ym: '2027-01', p: 'pa', d: [], ok: 7 }]);
  sc.eq('(1201-3) 책의 새 목록 bnos(사람 줄에 칸 ✗) · 쓰는 칸은 그대로 b18', [Object.keys(A.LISTS).includes('bnos'), A.WRITE_FIELD, 'nob' in (A.normPerson({ id: 'pa', name: '가', nob: { x: 1 } }) || {})], [true, 'b18', false]);
  // 사람 · 상태
  const P = [{ id: 'pa', name: '가교역', roles: ['busan'], email: 'ga@example.com' }, { id: 'pb', name: '나교역', roles: ['busan', 'preach'], email: 'na@example.com' },
    { id: 'pc', name: '다교역', roles: ['busan'] }, { id: 'pd', name: '라교역', roles: ['preach'], email: 'ra@example.com' },
    { id: 'po', name: '담임목사님', kind: 'other', roles: ['busan'] }, { id: 'pl', name: '마성도', kind: 'lay', roles: ['busan'] }];
  const bk = A.normBook({ people: P });
  sc.eq('(1201-3) 대상 = 부산 맡는 교역자만(담임 · 초청 · 성도 인도자 · 부산 안 맡는 분 빼고) · 이름순', A.nobTargets(bk).map(p => p.id), ['pa', 'pb', 'pc']);
  sc.eq('(1201-3 → R7) 상태: 아무것도 없으면 월요일 = 아직 · 화요일부터 이번 주 마감 지남(= 가능)', [A.nobState(bk, 'pa', '2026-12-21'), A.nobState(bk, 'pa', '2026-12-22')], ['wait', 'late']);
  // HB 본인은 책에 바로
  sc.eq('(1201-3) 책에 바로 적기: 날만(아직) → 같은 값 false → 예전 체크 완료(ok)는 그 달 끝까지 본 것 → 모두 비우면 지우기 표지',
    [A.nobPut(bk, 'pa', '2027-01', ['2027-01-09', '2027-01-10'], 0, 'u', 10), A.nobState(bk, 'pa', '2026-11-02'), A.nobPut(bk, 'pa', '2027-01', ['2027-01-10', '2027-01-09'], 0, 'u', 11),
     A.nobPut(bk, 'pb', '2027-01', [], 20, 'u', 12), A.nobThru(bk, 'pb'), A.nobState(bk, 'pb', '2026-11-02'), A.nobRec(bk, 'pb', '2027-01').d.length],
    [true, 'wait', false, true, '2027-01-31', 'done', 0]);
  const st = A.nobStatus(bk, '2026-11-02');
  sc.eq('(1201-3 → R7) 현황: n / m · 끝 날 · 아직인 분 · 계정 없는 분 · 오늘 ~ 끝 날 불가 날 수', [st.done, st.total, st.to, st.rows.map(r => r.p.id + ':' + r.st + ':' + r.n + ':' + r.mail)], [1, 3, '2027-01-17', ['pa:wait:2:true', 'pb:done:0:true', 'pc:wait:0:false']]);
  sc.eq('(1201-3 → R7) 띠: 아직인 대상만 · 월요일이 지나도 남음(late) · 완료 · 대상 밖은 없음',
    [J(A.nobBand(bk, 'pa', '2026-11-02')), J(A.nobBand(bk, 'pa', '2026-11-04')), A.nobBand(bk, 'pb', '2026-11-02'), A.nobBand(bk, 'pd', '2026-11-02')],
    [{ to: '2027-01-17', mon: '2026-11-02', late: false }, { to: '2027-01-17', mon: '2026-11-02', late: true }, null, null]);
  sc.eq('(1201-3) 날 누르기 · 주말 한 번에(둘 다 있으면 둘 다 뺌) · 달 첫날 주일은 혼자', [A.nobToggle(['2027-01-09'], ['2027-01-09']), A.nobToggle(['2027-01-09'], ['2027-01-09', '2027-01-10']),
    A.nobToggle(['2027-01-09', '2027-01-10'], ['2027-01-09', '2027-01-10']), J(A.nobWeekends('2026-11', bk).slice(0, 2)), J(A.nobWeekends('2027-01', bk).slice(-1))],
    [[], ['2027-01-09', '2027-01-10'], [], [['2026-11-01'], ['2026-11-07', '2026-11-08']], [['2027-01-30', '2027-01-31']]]);
  // 교역자 칸 → absorb
  const pt = A.staffPatch('na@example.com', 'nob', '2027-01', { d: ['2027-01-16', '2027-01-17', '2026-12-05'], ok: 0 }, 30);
  sc.eq('(1201-3) 교역자 조각: nob 의 그 달 한 칸만(다른 달 날 버림) · 틀린 달은 null', [J(pt), A.staffPatch('na@example.com', 'nob', '2027-1', { d: [] }, 30)],
    [{ email: 'na@example.com', at: 30, nob: { '2027-01': { d: ['2027-01-16', '2027-01-17'], ok: 0, at: 30 } } }, null]);
  const sb = A.staffMerge({ email: 'na@example.com', nob: { '2026-12': { d: ['2026-12-05'], ok: 3, at: 3 } } }, pt);
  sc.eq('(1201-3) 칸 합치기: 다른 달은 그대로 · 읽기 다듬기', J(A.normStaff(sb).nob), { '2026-12': { d: ['2026-12-05'], ok: 3, at: 3 }, '2027-01': { d: ['2027-01-16', '2027-01-17'], ok: 0, at: 30 } });
  const r1 = A.absorb(bk, [sb]);
  sc.eq('(1201-3) absorb: 그 이메일의 사람 줄로 · 교역자 것이 더 새것(30 > 책 12) · 다른 달은 새 줄', [r1.changed.sort(), J(A.nobRec(r1.book, 'pb', '2027-01')).d, A.nobRec(r1.book, 'pb', '2027-01').ok, A.nobRec(r1.book, 'pb', '2026-12').d, A.nobRec(r1.book, 'pb', '2026-12').by],
    [['n|2026-12|pb', 'n|2027-01|pb'], ['2027-01-16', '2027-01-17'], 0, ['2026-12-05'], 'staff:pb']);
  const old = { email: 'na@example.com', nob: { '2027-01': { d: ['2027-01-02'], ok: 0, at: 8 } } };
  sc.eq('(1201-3) absorb: 책이 더 새것(HB 가 12에 완료)이면 책 것 그대로', [A.absorb(bk, [old]).changed, A.nobRec(A.absorb(bk, [old]).book, 'pb', '2027-01').ok], [[], 20]);
  const later = A.staffMerge(sb, A.staffPatch('na@example.com', 'nob', '2027-01', { d: ['2027-01-23'], ok: 40 }, 40));
  const r2 = A.absorb(bk, [later]);
  sc.eq('(1201-3) absorb: 교역자가 나중에 고치면 교역자 것(날 · 완료) · 두 번 해도 같음', [J(A.nobRec(r2.book, 'pb', '2027-01')).d, A.nobRec(r2.book, 'pb', '2027-01').ok, A.absorb(r2.book, [later]).changed],
    [['2027-01-23'], 40, []]);
  const empty = A.staffMerge(later, A.staffPatch('na@example.com', 'nob', '2027-01', { d: [], ok: 0 }, 50));
  sc.eq('(1201-3) absorb: 모두 비우면 지우기 표지 · 남의 사람 줄은 못 건드림(이메일의 사람 것만)', [A.nobRec(A.absorb(r2.book, [empty]).book, 'pb', '2027-01'),
    A.absorb(bk, [{ email: 'zz@example.com', nob: { '2027-01': { d: ['2027-01-02'], ok: 9, at: 99 } } }]).changed], [null, []]);
  // 빨강 · 알림 판
  const SUN = '2027-01-10', bk2 = A.normBook(Object.assign(J(r2.book), { visits: [{ id: A.visitId('2027-01-24'), who: ['pb'], days: '토일' }, { id: A.visitId(SUN), who: ['pa'], days: '토일' }] }));
  const cf = A.conflicts(bk2, '2027-01-01', '2027-01-31', '2026-12-20').filter(c => c.kind === 'bno');
  sc.eq('(1201-3) 불가한 날이 머무는 날에 들면 빨강(완료 전 적은 날도) · 방문 줄 칠함 · 글', [J(cf.map(c => [c.level, c.pid, c.date, c.days])), A.levelMap(cf)[A.visitId(SUN)], A.levelMap(cf)[A.visitId('2027-01-24')], A.conflictText(bk2, cf[0])],
    [[['bad', 'pa', '2027-01-09', ['2027-01-09', '2027-01-10']], ['bad', 'pb', '2027-01-23', ['2027-01-23']]], 'bad', 'bad', '가교역 — 1/9 · 1/10 부산 불가로 적었는데 부산 일정']);
  sc.eq('(1201-3) 부재와 따로 — 분당 자리는 안 막음(부재 겹침 없음)', A.conflicts(A.normBook(Object.assign(J(bk2), { slots: [{ id: A.slotId('2027-01-10', 'sun2', 'offer'), who: ['pa'] }], visits: [] })), '2027-01-01', '2027-01-31', '2026-12-20').filter(c => c.kind === 'bno' || c.kind === 'away').length, 0);
  const al = A.alertsOf(bk2, '2026-12-28', { endB: '2027-02-28', endD: '2027-02-28' }).items.filter(x => x.kind === 'bno');
  sc.eq('(1201-3) 알림 판 급함 · 누르면 그 부산 일정 교역자 칸', J(al.map(x => [x.cat, x.sub, x.go, x.to.col])), [['urgent', '부산 불가', '부산 일정 판', 'who'], ['urgent', '부산 불가', '부산 일정 판', 'who']]);
  // 알림 때 · 대상 · 글 — R7 에서 바뀜: 아래 (1207-R R7)
  // 화면 · 규칙 자리
  const rules = fs.readFileSync(path.join(__dirname, '..', 'docs', 'rotation', 'firestore-rules.md'), 'utf8');
  sc.eq('(1201-3) 화면: 판 둘 · 띠(부산 탭 · 내 일정) · 교역자가 누를 수 있음 · ?nob= 열기 · 가능 일정은 접음 · 고르기 판 \'불가\' · 규칙 staff 칸에 nob',
    [/nob: paneNob, nobst: paneNobSt/.test(HTML), /function bsColHtml\(\) \{ return PREF\.bview === 'mat' \? '' : nobBandHtml\(\)/.test(HTML)   /* 띠는 일정 판의 #bscol 안(1212-18) */, /me\.id === selfPid\(\) \? nobMineBand\(\)/.test(HTML),
     /STAFF_ACTS = new Set\(\['nobopen',/.test(HTML), /S\.pane\.kind === 'myavail' \|\| S\.pane\.kind === 'nob' \|\|/.test(HTML), /^nobBack\(\);/m.test(HTML), /<details class="nobold"/.test(HTML),
     /return '부산 불가 ' \+ nb\.map\(md\)/.test(HTML), /hasOnly\(\['email', 'at', 'v', 'visits', 'away', 'awayAt', 'can', 'canAt', 'ui', 'nob'\]\)/.test(rules)],
    [true, true, true, true, true, true, true, true, true]);
}

// (1207-R R7) 불가한 날 — 부산 매주(KTX 두 달 전 · 2주 앞) · 분당 한 달에 한 번(기간 설정) (HB 12/7) — 이름은 모두 지어낸 것
{
  // 부산: 그 주 월요일 + 14일의 두 달 뒤, 그 날이거나 다음 주일
  sc.eq('(1207-R R7) 부산 끝 날: 12/7 → 2/21 · 같은 주 수요일도 같음 · 12/14 → 2/28 · 달에 없는 날(2/29)은 달 끝 → 다음 주일',
    [A.nobHorizon('2026-12-07'), A.nobHorizon('2026-12-09'), A.nobHorizon('2026-12-13'), A.nobHorizon('2026-12-14'), A.nobHorizon('2025-12-15'), A.NOB_LEAD_D, A.NOB_TRAIN_M],
    ['2027-02-21', '2027-02-21', '2027-02-21', '2027-02-28', '2026-03-01', 14, 2]);
  sc.eq('(1207-R R7) 끝 날은 매주 한 주씩 늘어남(빠지는 주말 없음)', (() => { let d = '2026-12-07', prev = A.nobHorizon(d), ok = true; for (let i = 0; i < 60; i++) { d = new Date(Date.parse(d) + 7 * 864e5).toISOString().slice(0, 10); const h = A.nobHorizon(d); if (h <= prev || (Date.parse(h) - Date.parse(prev)) / 864e5 > 14 || new Date(h).getUTCDay() !== 0) ok = false; prev = h; } return ok; })(), true);
  const P = [{ id: 'pa', name: '가교역', roles: ['busan', 'preach'], email: 'ga@example.com' }, { id: 'pb', name: '나교역', roles: ['busan'], email: 'na@example.com' },
    { id: 'pd', name: '라교역', roles: ['offer'], email: 'ra@example.com' }, { id: 'pe', name: '마교역', roles: ['lead'] },
    { id: 'po', name: '담임목사님', kind: 'other', roles: ['preach'] }, { id: 'pl', name: '바성도', kind: 'lay', roles: ['lead'] }];
  const bk = A.normBook({ people: P });
  sc.eq('(1207-R R7) 대상: 부산 = 부산 맡는 교역자 · 분당 = 설교 · 헌금 · 예배인도 · 광고 하나라도(담임 · 초청 · 성도 인도자 빼고)', [A.nobTargets(bk).map(p => p.id), A.pnoTargets(bk).map(p => p.id)], [['pa', 'pb'], ['pa', 'pd', 'pe']]);
  // 부산 체크 완료 = 그 날까지 봤음
  sc.eq('(1207-R R7) 부산 체크 완료: 책 새 목록 bnok(k|사람 · t) · 같은 값 false · 끝 날 넘으면 done · 다음 주에는 다시 아직',
    [A.nobState(bk, 'pa', '2026-12-07'), A.nobThruPut(bk, 'pa', '2027-02-21', 'u', 5), A.nobThruPut(bk, 'pa', '2027-02-21', 'u', 6), A.nobThru(bk, 'pa'), A.nobState(bk, 'pa', '2026-12-07'), A.nobState(bk, 'pa', '2026-12-13'), A.nobState(bk, 'pa', '2026-12-14'), A.nobState(bk, 'pa', '2026-12-15')],
    ['wait', true, false, '2027-02-21', 'done', 'done', 'wait', 'late']);
  sc.eq('(1207-R R7) bnok · pnw 다듬기: 틀린 id · 날 · 기간(1 ~ 28, 마감이 앞이면 같은 날) · 지우기 표지',
    J([A.normBnok({ id: 'k|pa', t: '2027-02-21', at: 1 }), A.normBnok({ id: 'k|pa', t: 'x' }), A.normBnok({ id: 'k|p a', t: '2027-02-21' }), A.normPnw({ id: 'w', o: 5, c: 3, at: 1 }), A.normPnw({ id: 'w', o: 40, c: 0 }), A.normPnw({ id: 'x', o: 5 })]),
    [{ id: 'k|pa', at: 1, by: '', p: 'pa', t: '2027-02-21' }, null, null, { id: 'w', at: 1, by: '', o: 5, c: 5 }, { id: 'w', at: 0, by: '', o: 10, c: 20 }, null]);
  // 분당 — 한 달에 한 번, 기간은 HB 설정
  sc.eq('(1207-R R7) 분당 기간: 처음 앞 달 10 ~ 20일 · 바꾸면 그 값 · 같은 값 false · 상태(마감 뒤 = 가능)',
    [A.pnoOpen(bk, '2027-01'), A.pnoDue(bk, '2027-01'), A.pnoWinPut(bk, 10, 20, 'u', 7), A.pnoWinPut(bk, 3, 15, 'u', 8), A.pnoOpen(bk, '2027-01'), A.pnoDue(bk, '2027-01'), A.pnoState(bk, 'pd', '2027-01', '2026-12-15'), A.pnoState(bk, 'pd', '2027-01', '2026-12-16')],
    ['2026-12-10', '2026-12-20', false, true, '2026-12-03', '2026-12-15', 'wait', 'late']);
  sc.eq('(1207-R R7) 분당 날 · 완료는 책 새 목록 pnos(q|달|사람) — 부산 bnos 와 따로 · pnoOn · 현황 · 띠(여는 날 ~ 마감 · 아직만)',
    [A.nobPut(bk, 'pd', '2027-01', ['2027-01-17', '2027-01-13'], 0, 'u', 9, 'pnos'), !!A.pnoOn(bk, 'pd', '2027-01-17'), !!A.nobOn(bk, 'pd', '2027-01-17'), J(A.pnoBand(bk, 'pd', '2026-12-03')), A.pnoBand(bk, 'pd', '2026-12-02'), A.pnoBand(bk, 'pd', '2026-12-16'), A.pnoBand(bk, 'pb', '2026-12-05'),
     A.nobPut(bk, 'pa', '2027-01', [], 30, 'u', 10, 'pnos'), A.pnoStatus(bk, '2027-01', '2026-12-05').rows.map(r => r.p.id + ':' + r.st + ':' + r.n).join(' ')],
    [true, true, false, { ym: '2027-01', due: '2026-12-15' }, null, null, null, true, 'pa:done:0 pd:wait:2 pe:wait:0']);
  sc.eq('(1207-R R7) 새 목록 셋(pnos · bnok · pnw) · 사람 줄 · bnos 줄에 칸 ✗ · 쓰는 칸 그대로 b18', [['pnos', 'bnok', 'pnw'].every(k => Object.keys(A.LISTS).includes(k)), A.WRITE_FIELD, J(A.normBno({ id: 'n|2027-01|pa', d: ['2027-01-09'], p: ['2027-01-03'], at: 1 })).p], [true, 'b18', 'pa']);
  // 교역자 칸 → absorb
  const p1 = A.staffPatch('ra@example.com', 'pno', '2027-01', { d: ['2027-01-24', '2026-12-05'], ok: 0 }, 40);
  sc.eq('(1207-R R7) 교역자 조각: 분당 = 같은 달 칸 안 p · pk · pat(부산 at 은 안 건드림) · 부산 완료 = nob.thru', [J(p1), J(A.staffPatch('na@example.com', 'nobt', null, '2027-02-21', 41)), A.staffPatch('na@example.com', 'nobt', null, 'x', 41)],
    [{ email: 'ra@example.com', at: 40, nob: { '2027-01': { p: ['2027-01-24'], pk: 0, pat: 40 } } }, { email: 'na@example.com', at: 41, nob: { thru: { t: '2027-02-21', at: 41 } } }, null]);
  const sb = A.staffMerge({ email: 'ra@example.com', nob: { '2027-01': { d: ['2027-01-09'], ok: 0, at: 3 } } }, p1);
  sc.eq('(1207-R R7) 칸 합치기: 부산 날 · 때는 그대로 남고 분당이 더해짐 · 읽기 다듬기', J(A.normStaff(sb).nob), { '2027-01': { d: ['2027-01-09'], ok: 0, at: 3, p: ['2027-01-24'], pk: 0, pat: 40 } });
  const bk2 = A.normBook({ people: P });
  const r1 = A.absorb(bk2, [sb, A.staffMerge({ email: 'na@example.com' }, A.staffPatch('na@example.com', 'nobt', null, '2027-02-21', 41))]);
  sc.eq('(1207-R R7) absorb: 분당 → pnos · 부산 → bnos · 부산 완료 → bnok(그 이메일의 사람 줄로) · 두 번 해도 같음',
    [r1.changed.sort(), A.pnoRec(r1.book, 'pd', '2027-01').d, A.nobRec(r1.book, 'pd', '2027-01').d, A.nobThru(r1.book, 'pb'), A.pnoRec(r1.book, 'pd', '2027-01').by, A.absorb(r1.book, [sb]).changed],
    [['k|pb', 'n|2027-01|pd', 'q|2027-01|pd'], ['2027-01-24'], ['2027-01-09'], '2027-02-21', 'staff:pd', []]);
  const r2 = A.absorb(r1.book, [A.staffMerge(sb, A.staffPatch('ra@example.com', 'pno', '2027-01', { d: [], ok: 0 }, 50))]);
  sc.eq('(1207-R R7) absorb: 분당만 모두 비우면 그 줄만 지우기 표지(부산 줄은 그대로)', [A.pnoRec(r2.book, 'pd', '2027-01'), A.nobRec(r2.book, 'pd', '2027-01').d], [null, ['2027-01-09']]);
  // 빨강 · 고르기 판
  const bk3 = A.normBook({ people: P, slots: [{ id: A.slotId('2027-01-17', 'sun2', 'offer'), who: ['pd'] }], pnos: [{ id: 'q|2027-01|pd', d: ['2027-01-17'], at: 1 }] });
  const cf = A.conflicts(bk3, '2027-01-01', '2027-01-31', '2026-12-20').filter(c => c.kind === 'pno');
  sc.eq('(1207-R R7) 분당 불가한 날에 분당 자리 → 빨강 · 그 자리 줄 칠함 · 글 · 급함', [J(cf.map(c => [c.level, c.pid, c.date])), A.levelMap(cf)[A.slotId('2027-01-17', 'sun2', 'offer')], A.conflictText(bk3, cf[0]),
    A.alertsOf(bk3, '2027-01-10', { endB: '2027-02-28', endD: '2027-02-28' }).items.filter(x => x.kind === 'pno').map(x => x.cat + ':' + x.sub).join()],
    [[['bad', 'pd', '2027-01-17']], 'bad', '라교역 — 1/17(주일) 분당 불가로 적었는데 분당 2부 헌금인도', 'urgent:분당 불가']);
  sc.eq('(1207-R R7) 분당 불가는 부산 일정을 안 막고 · 부산 불가는 분당 자리를 안 막음', A.conflicts(A.normBook(Object.assign(J(bk3), { slots: [], visits: [{ id: A.visitId('2027-01-17'), who: ['pd'], days: '토일' }] })), '2027-01-01', '2027-01-31', '2026-12-20').filter(c => c.kind === 'pno' || c.kind === 'bno').length, 0);
  sc.eq('(1207-R R7) 고르기 판: 분당 불가 표시(막지 않음)', J(A.pickNote(bk3, 'pd', '2027-01-17', 'offer', ['sun2'])), { level: 'bad', text: '분당 불가 1/17' });
  // 주말 한 번에 — 부산 일정이 금토일이면 금토일 · 그 요일 모두
  const bk4 = A.normBook({ people: P, visits: [{ id: A.visitId('2027-01-17'), who: ['pb'], days: '금토일' }, { id: A.visitId('2027-01-24'), who: ['pb'], days: '토일' }] });
  sc.eq('(1207-R R7) 주말 단추: 보통 토 · 주일 · 부산 일정이 금토일이면 금토일 · 그 요일 모두(주일 · 수 · 금)',
    J([A.nobWeekends('2027-01', bk4).slice(1, 4), A.nobDowAll('2027-01', 0), A.nobDowAll('2027-01', 3).length]),
    [[['2027-01-08', '2027-01-09', '2027-01-10'].slice(1), ['2027-01-15', '2027-01-16', '2027-01-17'], ['2027-01-23', '2027-01-24']], ['2027-01-03', '2027-01-10', '2027-01-17', '2027-01-24', '2027-01-31'], 4]);
  // 알림 때 · 대상 · 글 (서버와 한 벌)
  const ms = (t) => Date.parse(t + '+09:00');
  sc.eq('(1207-R R7) 알림 때: 날마다 10시 · 10분 창 · 열쇠 = 그 날(무엇을 보낼지는 책을 읽은 뒤)',
    J([A.nobRemind(ms('2026-12-07T10:00:00')), A.nobRemind(ms('2026-12-09T10:09:00')), A.nobRemind(ms('2026-12-07T10:10:00')), A.nobRemind(ms('2026-12-07T09:59:00'))]),
    [{ day: '2026-12-07', key: '2026-12-07' }, { day: '2026-12-09', key: '2026-12-09' }, null, null]);
  const top = A.normBook({ people: P, bnok: [{ id: 'k|pb', t: '2027-02-21', at: 5 }] });
  const N = (email, staff, today) => J(A.nobNeed(top, email, staff || null, today));
  sc.eq('(1207-R R7) 보낼까 — 부산: 월요일에만 · 끝 날까지 안 본 대상만 · 칸의 thru 가 늦으면 그것 · 분당 대상 밖 · 모르는 이메일',
    [N('ga@example.com', null, '2026-12-07'), N('na@example.com', null, '2026-12-07'), N('na@example.com', null, '2026-12-14'), N('ga@example.com', { email: 'ga@example.com', nob: { thru: { t: '2027-02-21', at: 9 } } }, '2026-12-07'), N('ga@example.com', null, '2026-12-08'), N('zz@example.com', null, '2026-12-07')],
    [{ bs: '2027-02-21', pg: '', k: '', due: '' }, { bs: '', pg: '', k: '', due: '' }, { bs: '2027-02-28', pg: '', k: '', due: '' }, { bs: '', pg: '', k: '', due: '' }, { bs: '', pg: '', k: '', due: '' }, { bs: '', pg: '', k: '', due: '' }]);
  sc.eq('(1207-R R7) 보낼까 — 분당: 여는 날 · 마감 전날만 · 대상 · 아직인 분만(칸의 완료가 더 새것이면 그것) · 월요일이 여는 날이면 둘 다',
    [N('ra@example.com', null, '2026-12-10'), N('ra@example.com', null, '2026-12-19'), N('ra@example.com', null, '2026-12-11'), N('na@example.com', null, '2026-12-10'),
     N('ra@example.com', { email: 'ra@example.com', nob: { '2027-01': { d: [], ok: 0, at: 0, p: [], pk: 9, pat: 9 } } }, '2026-12-10'), N('ga@example.com', null, '2027-05-10')],
    [{ bs: '', pg: '2027-01', k: 'open', due: '2026-12-20' }, { bs: '', pg: '2027-01', k: 'eve', due: '2026-12-20' }, { bs: '', pg: '', k: '', due: '' }, { bs: '', pg: '', k: '', due: '' }, { bs: '', pg: '', k: '', due: '' },
     { bs: '2027-07-25', pg: '2027-06', k: 'open', due: '2027-05-20' }]);
  const m1 = A.nobMsg({ bs: '2027-02-21' }), m2 = A.nobMsg({ pg: '2027-01', k: 'open', due: '2026-12-20' }), m3 = A.nobMsg({ pg: '2027-01', k: 'eve', due: '2026-12-20' }), m4 = A.nobMsg({ bs: '2027-07-25', pg: '2027-06', k: 'open', due: '2027-05-20' });
  sc.eq('(1207-R R7) 글: 부산 = HB 글 그대로 · 분당 여는 날 · 마감 전날 · 둘 다면 한 통 · 누르면 그 판(?nob=bs · pg) · 보낼 것 없으면 null',
    [m1.title, m1.body, m1.link, m2.title, m2.body, m3.body, m4.title, m4.body.split('\n').length, m4.link, A.nobMsg({}), A.nobLinkRead('?nob=pg&x=1'), A.nobLinkRead('?nob=2027-01')],
    ['부산 불가한 날 체크', '2월 21일까지의 부산 일정 중 불가한 날짜를 오늘까지 체크해주세요.', 'https://sweeter.my/rotation/?nob=bs', '1월 분당 불가한 날 체크', '1월 분당 자리를 못 맡는 날을 12/20(주일)까지 체크해주세요.',
     '내일(12/20(주일))이 1월 분당 불가한 날 마감입니다.', '불가한 날 체크', 2, 'https://sweeter.my/rotation/?nob=bs', null, 'pg', '']);
}

// (1201-N) 칼라 끄기 · 네이비 한 톤 (HB 12/1 시안 B '안개 네이비')
{
  const blk = (sel) => { const a = HTML.indexOf(sel); if (a < 0) return ''; const b = HTML.indexOf('{', a + sel.length - 1); return HTML.slice(b + 1, HTML.indexOf('}', b)); };
  const vars = (body) => { const o = {}; for (const m of body.matchAll(/--([a-z0-9-]+)\s*:\s*([^;}]+)/g)) o[m[1]] = m[2].trim(); return o; };
  const L0 = vars(blk(':root{')), D0 = vars(blk(':root[data-theme="dark"]{')), DM0 = vars(blk('{:root:not([data-theme="light"]){'));
  const L1 = vars(blk(':root[data-color="off"]{')), DM1 = vars(blk('{:root[data-color="off"]:not([data-theme="light"]){')), D1 = vars(blk(':root[data-color="off"][data-theme="dark"]{'));
  // 색 칸 = 원래 라이트 칸에서 글꼴(--sans) · 다른 칸을 가리키는 것(--pg = var(--sun))을 뺀 것
  const colorKeys = Object.keys(L0).filter(k => k !== 'sans' && !/^var\(/.test(L0[k]));
  const darkKeys = Object.keys(D0).filter(k => !/^var\(/.test(D0[k]));
  sc.eq('(1201-N) 칼라 켜짐 = 예전 값 그대로(원래 세 덩어리에 손대지 않음 — 대표 값)', [L0.bs, L0.sun, L0.fri, L0.bad, D0.bs, D0.fri, DM0.sun, JSON.stringify(D0) === JSON.stringify(DM0)],
    ['#2e8a57', '#d27420', '#7b4fc4', '#b83a3a', '#6cc596', '#b393ec', '#f0a35c', true]);
  sc.eq('(1201-N) 칼라 꺼짐: 라이트 · 시스템 다크 · 다크 셋 다 색 칸을 하나도 빠짐없이 덮음(빠지면 보라 · 주황이 튄다)',
    [colorKeys.filter(k => !(k in L1)), colorKeys.filter(k => !(k in DM1)), darkKeys.filter(k => !(k in D1)), colorKeys.length > 40], [[], [], [], true]);
  sc.eq('(1201-N) 두 다크 덩어리는 같은 값 · 라이트와는 다름', [JSON.stringify(DM1) === JSON.stringify(D1), L1.bg !== D1.bg], [true, true]);
  sc.eq('(1201-N) 시안 B 값(바탕 · 종이 · 글 · 네이비 · 경고 벽돌 · 내 이름)', [L1.bg, L1.paper, L1.tx, L1.tx2, L1.bs, L1.sun, L1['bad-soft'], L1['n-chip'], L1['n-meb'], L1['n-met'], D1.bg, D1.paper, D1.tx, D1.bs, D1.fri, D1.bad, D1['bad-soft'], D1['n-meb'], D1.on],
    ['#F6F5F1', '#FFFFFF', '#252B36', '#5D6470', '#44536E', '#44536E', '#F5ECE8', '#A65F50', '#E0E6EF', '#2B3954', '#16181C', '#1D2026', '#E7E6E2', '#B6C2D4', '#8D9BB1', '#E3AFA2', '#2F2527', '#313B4E', '#16181C']);
  // 꺼짐 값에 보라 · 주황 · 초록 · 노랑 같은 '색' 이 남지 않음: 경고(bad · bz-bad · bz-day · n-chip)만 붉은 기, 나머지는 채도 낮은 네이비 · 회색
  const hex = (v) => { const m = /^#([0-9a-f]{6})$/i.exec(v); if (m) return [0, 2, 4].map(i => parseInt(m[1].substr(i, 2), 16)); const r = /^rgba?\((\d+),(\d+),(\d+)/.exec(v.replace(/\s/g, '')); return r ? [+r[1], +r[2], +r[3]] : null; };
  const hue = ([r, g, b]) => { const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; if (!d) return { h: 0, s: 0 }; let h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; if (h < 0) h += 360; return { h, s: d / (255 - Math.abs(mx + mn - 255) || 1) }; };
  const WARN = new Set(['bad', 'bad-soft', 'bz-bad', 'n-chip']);
  const stray = (o) => Object.entries(o).filter(([k, v]) => { const c = hex(v); if (!c || WARN.has(k)) return false; const { h, s } = hue(c); return (Math.max(...c) - Math.min(...c)) / 255 > 0.08 && !(h >= 195 && h <= 235); }).map(([k]) => k);
  sc.eq('(1201-N) 꺼짐: 경고 말고는 네이비 · 회색 결만(색이 튀는 칸 없음)', [stray(L1), stray(D1)], [[], []]);
  const lum = (c) => { const [r, g, b] = c.map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const cr = (a, b) => { const x = lum(hex(a)), y = lum(hex(b)); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const pairs = (o) => [['tx', 'bg'], ['tx2', 'bg'], ['tx3', 'bg'], ['tx3', 'paper'], ['tx3', 's1'], ['bs', 'paper'], ['fri', 'paper'], ['wed', 'paper'], ['warn', 'paper'], ['ll', 'paper'], ['bad', 'bad-soft'], ['bad', 'paper'], ['n-met', 'n-meb'], ['n-chip-tx', 'n-chip'], ['on', 'bs'], ['on', 'sun']]
    .filter(([a, b]) => cr(o[a], o[b]) < 4.5).map(([a, b]) => a + '/' + b);
  sc.eq('(1201-N) 글자 대비 4.5:1 넘게(라이트 · 다크)', [pairs(L1), pairs(D1)], [[], []]);
  // 처음 값 꺼짐 · 켜면 data-color 걷힘 — applyTheme 을 떼어 돌린다
  const fn = HTML.match(/function applyTheme\(\) \{[\s\S]*?\nfunction colorOn\(\) \{[^\n]*\}/)[0];
  const run = (pref) => { const el = { dataset: {} }; const ctx = { PREF: pref, document: { documentElement: el } }; vm.runInNewContext(fn + '; applyTheme();', ctx); return Object.assign({}, el.dataset); };
  sc.eq('(1201-N) 처음 값 꺼짐 · 켜짐이면 표지 없음 · 꺼짐 + 다크 둘 다', J([run({}), run({ color: 'on' }), run({ color: 'off', theme: 'dark' }), run({ color: 'on', theme: 'light' })]),
    J([{ color: 'off' }, {}, { theme: 'dark', color: 'off' }, { theme: 'light' }]));
  const mp = HTML.slice(HTML.indexOf('function menuPage('), HTML.indexOf("if (tab === 'dev')", HTML.indexOf('function menuPage(')));
  sc.eq('(1201-N) 보기 탭: 밝기 바로 아래 칼라 [꺼짐 | 켜짐] · 누르면 이 기기 PREF 에만(책 · ui · 계정 ✗)',
    [/<span class="flabel">밝기<\/span>[\s\S]*?<\/div><\/div>\n\s*<div class="field"><span class="flabel">칼라<\/span><div class="seg3">\$\{\[\['off', '꺼짐'\], \['on', '켜짐'\]\]/.test(mp),
     /if \(d\.colr && t\.closest\('#menu'\)\) \{ PREF\.color = d\.colr === 'on' \? 'on' : 'off'; savePref\(\); applyTheme\(\); applyNameStyle\(\); return renderMenu\(\); \}/.test(HTML),
     /saveUi\(\{ color|ui\.color|book\.color/.test(HTML)], [true, true, false]);
  sc.eq('(1201-N) 꺼짐: 내 이름은 네이비 한 벌 · 예배 종류 점 모양(금 ◆ · 수 ○ · 부산 ■) · 칸 밖 박힌 색 덮음',
    [/if \(!colorOn\(\)\) \{ if \(n\.c \|\| n\.h\) st\.setProperty\('--me-c', 'var\(--n-met\)'\);[^\n]*st\.setProperty\('--me-h', n\.h \? 'var\(--n-meb\)' : 'transparent'\); return; \}/.test(HTML),
     /:root\[data-color="off"\] \.dot\.fri,[^{]*\{border-radius:1px;transform:rotate\(45deg\)/.test(HTML), /:root\[data-color="off"\] \.dot\.wed\{background:transparent;box-shadow:inset/.test(HTML),
     /:root\[data-color="off"\] \.dot\.bs,[^{]*\{border-radius:2px\}/.test(HTML), /:root\[data-color="off"\] \.whint \.mestar/.test(HTML), /:root\[data-color="off"\] \.wc \.wbox\{background:var\(--bad-soft\)\}/.test(HTML)],
    [true, true, true, true, true, true]);
}

// (1201-A) 부산 출석 현황(A1 · A2 · A3, HB 12/1): 출석부 시트 읽기(첫 탭 · 명단 · 가정) · 계정 사본 · 기준(꾸준 · 저녁 · 갑자기 · 오래 · 새가족 · 옮김) ·
//   기록 없는 예배는 결석이 아님 · 타일 얼굴(챙길 분 · 새가족 이름) · 이어받을 내용 자동 한 줄 · 화면 자리 · 읽기만. 이름은 모두 지어낸 것
{
  const c1 = { console, Math, JSON, Number, Object, Array, String, Date, Map, Set, isNaN, TextEncoder, TextDecoder }; vm.createContext(c1);
  vm.runInContext(m[1] + ';this.T = { ATT_SVC, ATT_C, ATT_W, ATT_STAGE, attMark, attSvcOf, attReadResp, attReadRoster, attReadFam, attModel, attView, attCfg, attFace, attHand, attFreq, attNames, attDemo, attDemoModel, mtPack, mtUnpack, mtSaveCheck, mtFace, mtTile, MT_SRC, gsSrcNorm, addDays, ATT_WHY0, ATT_WHY_MAX, whyNorm, whyOf, whySet, whyKindAdd, whyKindRen, whyKindDel, whyKindMove, whyShow, attRankBands, attRankRows };', c1);
  const T = c1.T, J = x => JSON.parse(JSON.stringify(x)), END = '2026-11-29';
  // (1207-R R3) 처음 기본값이 바뀌었다(띄엄띄엄 3 ~ 52번 · 1.0 ~ 5.0배 · 오래 알약 미정 · 군대 · 장거리) — 아래 예전 시험은 셈 규칙을 보는 것이라 옛 기준(4번 ~ · ~ 2배 · 미정만)을 밝혀 준다.
  //   새 처음 값 자체는 '(1207-R R3)' 블록이 지킨다
  { const av = T.attView; T.attView = (m, cfg, why, show) => av(m, Object.assign({ sparse: 4, rhi: 2 }, cfg || {}), why, show === undefined ? [''] : show); }
  const SVN = ['금요 예배', '주일 1부 대예배', '주일 2부 대예배', '라이프라인 예배'];
  const wkOf = i => T.addDays(END, -7 * i);   // i = 몇 주 전(0 = 마지막 주일)
  const md = d => +d.slice(5, 7) + '. ' + +d.slice(8, 10), ts = (d, h) => d.slice(0, 4) + '. ' + +d.slice(5, 7) + '. ' + +d.slice(8, 10) + ' ' + (h < 12 ? '오전 ' : '오후 ') + ((h % 12) || 12) + ':00:00';
  // 시트 만들기 — ppl: { 이름: 주(몇 주 전) → 비트(금 1 · 1부 2 · 2부 4 · LL 8) }, held: 주 → 그 주 적은 예배 비트(기본 금 · 2부 · LL)
  const sheet = (ppl, o) => { o = o || {}; const names = Object.keys(ppl), cut = o.cut == null ? names.length : o.cut, W = o.W || 30;
    const rows = [['타임스탬프', '예배 날짜', '작성자', '예배 이름', '출석\n인원'].concat(names.slice(0, cut), ['특이 사항 (결석, 온라인 참석 등)'], names.slice(cut))];
    for (let i = 0; i < W; i++) { const sun = wkOf(i), hb = o.held ? o.held(i) : 13;
      for (let s = 0; s < 4; s++) { if (!(hb & (1 << s))) continue; const d = s === 0 ? T.addDays(sun, -2) : sun, mk = names.map(n => ((ppl[n](i) || 0) & (1 << s) ? 'O' : ''));
        rows.push([ts(d, 12 + s), md(d), '가온 목사', SVN[s], ''].concat(mk.slice(0, cut), [o.note || ''], mk.slice(cut))); } }
    return rows; };
  const V = (ppl, o, ros, fam) => { const r = T.attReadResp(sheet(ppl, o)); return T.attView(T.attModel(r, ros && T.attReadRoster(ros), fam && T.attReadFam(fam), '출석부')); };
  const pick = (v, n) => v.P.find(x => x.n === n);
  // ── A1 읽기 ──
  sc.eq('(1201-A) 예배 이름 → 넷(금 · 1부 · 2부 · LL) · 수요 · 3부는 모름 · 칸 표시 O(동그라미 · 영) = 옴 · 빈칸 = 안 옴 · 그 밖 = 모르는 표시',
    [['금요 예배', '주일 1부 대예배', '주일 2부 대예배', '라이프라인 예배', '수요 예배', '주일 3부'].map(x => (T.attSvcOf(x) || {}).k || ''), ['O', 'o', '○', '0', ' ', '', 'X', '늦게'].map(T.attMark)],
    [['F', '1', '2', 'L', '', ''], [1, 1, 1, 1, 0, 0, -1, -1]]);
  const raw = [['타임스탬프', '예배 날짜', '작성자', '예배 이름', '출석\n인원', '가나다', '라마바 ', '특이 사항 (결석, 온라인 참석 등)', '사아자'],
    ['2026. 11. 29 오후 12:30:00', '11. 29', '가온 목사', '주일 2부 대예배', '2', 'O', '', '가나다 늦게 옴', 'O'],
    ['2026. 11. 29 오전 10:50:00', '11. 29', '가온 목사', '주일 2부 대예배', '1', 'O', 'O', '', ''],
    ['2026. 11. 27 오후 9:00:00', '11. 27', '나래 전도사', '금요 예배', '1', '', 'O', '', 'X'],
    ['2026. 11. 25 오후 9:00:00', '11. 25', '나래 전도사', '수요 예배', '1', 'O', '', '', ''],
    ['2027. 1. 4 오전 1:00:00', '1. 3', '가온 목사', '라이프라인 예배', '1', 'O', '', '', ''],
    ['2027. 1. 3 오전 9:00:00', '12. 28', '가온 목사', '주일 1부 대예배', '1', '', '', '', 'O']];
  const rr = T.attReadResp(raw);
  sc.eq('(1201-A) 첫 탭 읽기: 이름 칸 = 나머지 머리 글(특이 사항 뒤에 더한 칸까지 · 끝 빈칸 걷음) · 같은 예배 두 줄 = 늦게 적은 줄 · 금요 = 다음 주일 주 · 모르는 예배 줄 · 모르는 표시 셈',
    J([rr.ok, rr.ppl.map(p => p.n), rr.other, rr.odd, rr.last, rr.lastD, rr.lastSvc]), [true, ['가나다', '라마바', '사아자'], 1, 1, '2027-01-03', '2027-01-03', 'L']);
  const at = (p, d) => parseInt(p.a[(Date.parse(d) - Date.parse(rr.wk0)) / 6048e5], 16);
  sc.eq('(1201-A) 지문 — 한 주 한 글자(금 1 · 1부 2 · 2부 4 · LL 8) · 해 없는 날짜는 타임스탬프 해(12. 28 → 지난해) · 처음 · 마지막 온 주 · 52주',
    J([rr.held.length, at(rr.ppl[0], '2026-11-29'), at(rr.ppl[1], '2026-11-29'), at(rr.ppl[2], '2026-11-29'), at(rr.ppl[0], '2027-01-03'), at(rr.ppl[2], '2027-01-03'), rr.ppl[0].f, rr.ppl[0].l, parseInt(rr.held.slice(-6, -5), 16)]),
    [52, 4, 1, 4, 8, 2, '2026-11-29', '2027-01-03', 5]);
  sc.eq('(1201-A) 칸을 못 찾거나 기록이 없으면 읽지 않고 까닭', J([T.attReadResp([['이름', '가나다']]).ok, T.attReadResp([raw[0]]).warn]), [false, ['읽을 예배 기록이 없습니다']]);
  const ros = [['', '', '', '', '', '', '', '', ''], ['', '이름', '가정 구분', '통화 필요\n성도', '아이 엄마\n성도', '아이 아빠\n성도', '안오는\n성도', '특이\n사항', ''],
    ['', '가나다', '1', 'A', 'O', '', '', '병원 일', '주일 11시'], ['', '라마바', '1', 'b', '', '', '', '', ''], ['', '차카타', '1', '', '', '', 'O', '', ''], ['', '파 하', '1', 'C', '', '', '', '', '']];
  sc.eq("(1201-A) '명단' 탭: '이름' 머리줄을 찾아서 · 통화 필요 A/B 만 · 안오는 성도 · 특이 사항 · 아이 엄마/아빠는 안 읽음 · 띄어 쓴 이름도 한 열쇠",
    J(T.attReadRoster(ros)), { '가나다': { n: '가나다', c: 'A', g: 0 }, '라마바': { n: '라마바', c: 'B', g: 0 }, '차카타': { n: '차카타', c: '', g: 1 }, '파하': { n: '파 하', c: '', g: 0 } });
  const fam = [['', '가정 수', '2'], ['등록여부', '레벨', '가족 1', '가족 2', '가족 3', '가족 4', '가족 5', '카드 & 씨디'], ['등록자', 'A', '가나다', '라마바', '아이하나', '', '', 'O'], ['등록자', 'A', '사아자', '시트에없음', '', '', '', ''], ['등록자', 'B', '', '', '', '', '', '']];
  const mm = T.attModel(rr, T.attReadRoster(ros), T.attReadFam(fam), '부산 출석부');
  sc.eq("(1201-A) '가정' 탭: '가족 n' 머리줄 · 사본에 있는 분이 둘 넘는 가정만(아이 · 시트에 없는 이름 버림) · 명단에만 있는 분도 사람으로(기록 없음) · 통화 · 안 오는 표시만 붙임",
    J([T.attReadFam(fam), mm.fam, mm.ppl.map(p => p.n + (p.c ? ':' + p.c : '') + (p.g ? ':g' : '') + (p.f ? '' : ':-'))]),
    [[['가나다', '라마바', '아이하나'], ['사아자', '시트에없음']], [{ m: ['가나다', '라마바'] }], ['가나다:A', '라마바:B', '사아자', '차카타:g:-', '파 하:-']]);
  let nest = false; try { JSON.stringify(mm, (k, v) => { if (Array.isArray(v) && v.some(Array.isArray)) throw 0; return v; }); } catch (_) { nest = true; }
  sc.eq('(1201-A) 계정 사본에 특이 사항 글 · 작성자 · 아이 이름 없음 · 배열 속 배열 없음(파이어베이스) · 크기 작음',
    [/늦게 옴|병원|가온 목사|나래 전도사|아이하나|주일 11시/.test(JSON.stringify(mm)), nest, JSON.stringify(T.attDemoModel(END)).length < 20000], [false, false, true]);
  // ── 계정 사본 ──
  const pk = J(T.mtPack('att', mm, 5)), up = T.mtUnpack(pk);
  sc.eq('(1201-A) 사본 gs/att = 사역 자료 결(mtPack · 지문 h) · 고른 파일 gs/src 에 att 칸 · 같은 지문이면 안 씀 · 절반 넘게 줄면 멈춤',
    [!!up && up.type === 'att' && up.m.ppl.length === 5, J(T.gsSrcNorm({ at: 1, att: { id: 'abcdefghijklmnopqrstu', name: '출석부' } })).att.name, T.mtSaveCheck(up, J(T.mtPack('att', mm, 9))).same,
      T.mtSaveCheck(T.mtUnpack(J(T.mtPack('att', T.attDemoModel(END), 1))), J(T.mtPack('att', mm, 9))).ok, T.MT_SRC.find(x => x.k === 'att').type, T.mtUnpack({ k: 'att', m: { ppl: [] } })],
    [true, '출석부', true, false, 'att', null]);
  // ── 기준 (HB 12/1 — 시안 값 그대로) ──
  const sun = n => i => (i < n ? 4 : 0), every = b => () => b;
  const v1 = V({ '가람': i => (i < 8 && i % 4 === 3 ? 0 : 4), '나린': i => (i < 8 && i % 3 === 1 ? 0 : 4), '다솔': every(4 | 9), '라온': every(4 | 1) });
  sc.eq('(1201-A) 꾸준 = 최근 8주 주일 6번+ (가람 6 ✓ · 나린 5 ✗) · 저녁까지 = 같은 8주 금요 또는 LL 4번+ · 주일만 / 저녁까지 나눔',
    [pick(v1, '가람').s8, pick(v1, '가람').steady, pick(v1, '나린').s8, pick(v1, '나린').steady, v1.sunC.map(x => x.n), v1.eveC.map(x => x.n)], [6, true, 5, false, ['가람'], ['다솔', '라온']]);
  const v2 = V({ '가람': i => (i === 3 ? 0 : 4) }, { held: i => (i === 1 || i === 2 ? 9 : 13) });
  sc.eq('(1201-A) 기록 없는 예배는 결석으로 안 셈 — 8주 중 2부를 두 주 안 적었으면 6번 중 5번이면 꾸준(같은 비율)', [pick(v2, '가람').h8, pick(v2, '가람').s8, pick(v2, '가람').steady], [6, 5, true]);
  const v3 = V({ '가람': i => (i >= 3 ? 4 | 8 : 0), '나린': i => (i >= 2 ? 4 : 0), '다솔': i => (i >= 1 ? 4 : 0), '라온': i => (i >= 8 ? 4 : 0), '마루': i => (i >= 3 && i % 3 === 0 ? 4 : 0), '바다': i => (i >= 7 ? 4 : 0) });
  sc.eq('(1201-A) 갑자기 = 앞 12주 꾸준하던 분이 2 ~ 6주(1주 = 아직 · 7주 = 오래로) · 오래 길게 먼저 · 앞 12주가 드물면 갑자기 아님',
    [v3.drop.map(x => x.n + x.gap), v3.long.map(x => x.n + x.gap), pick(v3, '다솔').gap, pick(v3, '마루').preOk], [['가람3', '나린2'], ['라온8', '바다7'], 1, false]);
  sc.eq('(1201-A) 몇 번 연속 = 마지막 출석 뒤 그분이 다니던 예배(2부 · LL)가 열린 횟수(금요는 안 다녔으니 안 셈) · 처음 안 오신 주',
    [pick(v3, '가람').missed, pick(v3, '가람').next, pick(v3, '나린').missed], [6, wkOf(2), 2]);
  const v4 = V({ '가람': i => (i >= 3 ? 4 | 8 : 0) }, { held: i => (i === 1 ? 0 : 13) });
  sc.eq('(1201-A) 폼을 안 적은 주는 \'n주째\' 에도 안 셈(3주 전부터 안 오셨어도 한 주가 기록 없음 → 2주째)', [pick(v4, '가람').gap, v4.drop.length], [2, 1]);
  const vt = V({ '저녁': i => (i >= 3 ? 4 : 0) | (i >= 6 ? 9 : 0), '서서': i => (i >= 7 ? 2 | 4 : i >= 3 && i % 2 ? 4 : 0), '격주': i => (i >= 3 ? (i < 9 ? (i % 2 ? 4 : 0) : 4) : 0), '뚝': i => (i >= 3 ? 4 : 0) }, { held: () => 15 });
  sc.eq('(1201-A) 양상 — 저녁 먼저 끊김 · 서서히 줄다 끊김 · 격주로 오다 끊김 · 갑자기 끊김', ['저녁', '서서', '격주', '뚝'].map(n => J(pick(vt, n).tags)),
    [['저녁 먼저 끊김', '서서히 줄다 끊김'], ['서서히 줄다 끊김'], ['격주로 오다 끊김'], ['갑자기 끊김']]);
  const famV = V({ '가나': i => (i >= 3 ? 4 : 0), '다라': i => (i >= 3 ? 4 : 0), '마바': i => (i >= 2 ? 4 : 0) }, null, null,
    [['등록여부', '레벨', '가족 1', '가족 2'], ['등록자', 'A', '가나', '다라'], ['등록자', 'A', '마바', '없는분']]);
  sc.eq('(1201-A) 가족 함께 — 같은 가정이 같은 주에 함께 끊김(가정 탭) · 가정 이름 = 가족 1 + 가정', [pick(famV, '가나').tags.includes('가족 함께'), pick(famV, '마바').tags.includes('가족 함께'), pick(famV, '다라').fam, pick(famV, '마바').fam],
    [true, false, '가나 가정', '']);
  const vn = V({ '새봄': i => (i <= 3 ? 4 : 0) | (i <= 1 ? 8 : 0), '새길': i => (i === 5 ? 4 : 0), '옛분': i => (i >= 20 ? 4 : 0), '늘봄': every(4) }, { cut: 3 });
  sc.eq('(1201-A) 새가족 = 시트에서 처음 O 찍힌 주가 최근 12주 · 단계 · 처음 오신 뒤 2주 넘게 안 보이면 -1(챙길 분) · 꾸준 · 갑자기 묶음에는 안 들어감',
    [vn.newf.map(x => x.n + ':' + x.stage), vn.care.map(x => x.n), vn.steady.map(x => x.n), T.ATT_STAGE[0]], [['새길:-1', '새봄:4'], ['새길'], ['늘봄'], '처음 오심']);
  const vo = V({ '드문': i => ([4, 11, 19].includes(i) ? 4 : 0), '옛분': i => (i === 29 ? 4 : 0), '늘봄': every(4) }, { W: 60 }, [['', '이름', '안오는\n성도'], ['', '명단만', 'O']]);
  sc.eq('(1201-A) 오래 = 6주 넘게 · 드물게(26주 5번 이하)는 3주 넘게 · 빈도 글 · 1년 가까이 기록 없는 분(명단에만 · 52주 밖)은 접힌 목록',
    [vo.long.map(x => x.n + x.gap + ':' + T.attFreq(x.n26)), vo.old.map(x => x.n + (x.g ? ':g' : ''))], [['옛분29:26주 동안 없음', '드문4:2달에 한 번쯤'], ['명단만:g']]);
  sc.eq('(1201-A) 빈도 글', [0, 26, 13, 6, 2].map(T.attFreq), ['26주 동안 없음', '거의 매주', '격주쯤', '한 달에 한 번쯤', '3달에 한 번쯤']);
  const vm2 = V({ '오름': i => 4 | (i < 8 ? 9 : 0), '내림': i => 4 | (i >= 8 && i < 16 ? 9 : 0), '그대로': every(4 | 9) });
  sc.eq('(1201-A) 최근 옮긴 분 — 앞 8주와 견줘 저녁까지로(→) · 주일만으로(←)', [vm2.up.map(x => x.n), vm2.down.map(x => x.n)], [['오름'], ['내림']]);
  sc.eq('(1201-A) 0 전체 — 이번 주 한 번이라도 오신 분 · 앞 11주 평균 · 예배마다(기록 없는 예배는 비움)',
    J([vm2.now, vm2.avg, vm2.lanes.map(L => [L.l, L.now, L.avg])]), [3, 3, [['금', 2, 2], ['1부', null, null], ['2부', 3, 3], ['LL', 2, 2]]]);
  // ── 미리보기 출석부(지어낸 자료) ──
  const dv = T.attView(T.attDemoModel(END));
  sc.eq('(1201-A) 미리보기 출석부 — 다섯 묶음이 모두 차고 같은 예배 두 줄 · 모르는 예배 줄도 담김',
    [dv.drop.length >= 3, dv.newf.length, dv.long.length >= 2, dv.sunC.length > 5 && dv.eveC.length > 5, dv.up.length + dv.down.length >= 1, T.attDemoModel(END).other, dv.last], [true, 4, true, true, true, 1, END]);
  // ── 타일 얼굴(A2) · 이어받을 내용 한 줄(A3) ──
  const fa = T.attFace(dv);
  sc.eq('(1201-A) 3-3 타일 얼굴 — 챙길 분 수(경고 알약) · 새가족은 숫자가 아니라 이름(HB ③) · 이번 주 몇 명 · 기록 날짜 · 접힌 알약 값',
    [fa.chip, fa.warn, /^새가족 윤가람 · 탁이안 · 예린솔 외 1$/.test(fa.sub), /^이번 주 \d+명/.test(fa.head), fa.foot, fa.pill], ['챙길 분 ' + dv.care.length, true, true, true, '11/29 기록까지', '챙길 분 ' + dv.care.length]);
  sc.eq('(1201-A) 챙길 분이 없으면 경고 없이 \'챙길 분 없음\' · 새가족만 있으면 알약에 이름', J([T.attFace(V({ '늘봄': every(4) })).title, T.attFace(V({ '늘봄': every(4) })).warn, T.attFace(vn).pill]), ['챙길 분 없음', false, '챙길 분 1']);
  const tl = id => T.mtTile(id), up2 = T.mtUnpack(J(T.mtPack('att', T.attDemoModel(END), 1)));
  const tf = T.mtFace(tl('att'), { data: { att: up2 }, owner: true, files: ['att'] }), hf = T.mtFace(tl('hand'), { attv: dv }), h0 = T.mtFace(tl('hand'), { attv: V({ '늘봄': every(4) }) });
  sc.eq("(1201-A) A3 '이어받을 내용' — 출석 현황의 '이번 주 챙길 분' 자동 한 줄(배지 = 수) · 교회 로그인 전에도 · 챙길 분이 없으면 교회 로그인 자리(⑨-3a)",
    [tf.chip, hf.state, hf.head, hf.badge, /출석 현황에서 저절로/.test(hf.sub), hf.foot, h0.state, J(T.attHand(V({ '늘봄': every(4) })))], ['챙길 분 ' + dv.care.length, 'ok', '이번 주 챙길 분 ' + dv.care.length, dv.care.length, true, '교회 로그인이 필요합니다', 'login', null]);
  // ── 화면 자리 ──
  const pa = HTML.slice(HTML.indexOf('function paneAtt('), HTML.indexOf('function attPre('));
  const order = ['at-s0', 'at-s1', 'at-s2', 'at-s3', 'at-s4'].map(k => pa.indexOf("attSecHead('" + k + "'"));
  sc.eq('(1201-A) 전체 페이지 차례 0 전체 → 1 갑자기 → 2 새가족 → 3 오래 → 4 꾸준(HB ①) · 바로가기 알약 · 사람 누르면 지문 판 · × · 손짓은 목록으로',
    [order.every((x, i) => x > 0 && (!i || x > order[i - 1])), /data-act="attjump"/.test(pa), /if \(P\.who\)/.test(pa), /if \(S\.pane && S\.pane\.kind === 'mat' && \(S\.pane\.who \|\| S\.pane\.whyEd \|\| S\.pane\.svc\)\) \{ const Q = S\.pane, inSv = Q\.who && Q\.svc; if \(!inSv\) Q\.svc = ''; Q\.who = null;/.test(HTML), /\(P\.kind === 'mat' && \(P\.who \|\| P\.whyEd \|\| P\.svc\)\)/.test(HTML)],
    [true, true, true, true, true]);
  sc.eq("(1201-A) 그림 색 — 출석 = --bs 채움 · 마지막 출석 뒤 빠짐만 --bad 테두리 · 칼라 꺼짐 · 켜짐 둘 다 같은 칸 이름(박힌 색 없음)",
    [/fill="var\(--bs\)"/.test(pa + HTML.slice(HTML.indexOf('function attFp('), HTML.indexOf('function attSpark('))), /stroke="var\(--bad\)"/.test(HTML.slice(HTML.indexOf('function attFp('), HTML.indexOf('function attSpark('))),
      /#[0-9a-f]{6}/i.test(HTML.slice(HTML.indexOf('function attViewOf('), HTML.indexOf('function attPerson(')))], [true, true, false]);
  const rd = HTML.slice(HTML.indexOf('async function mtReadOne('), HTML.indexOf('async function mtStore('));
  sc.eq("(1201-A) 읽기만 — 첫 탭(응답) · '명단' · '가정' 세 탭 values:batchGet(쓰기 요청 없음) · 메뉴 개발 구글 자료 판에도 출석부 고르기 · 이름 누르기(전화)는 목록 줄에서 비킴",
    [/if \(src\.type === 'att'\)/.test(rd), /values:batchGet/.test(rd), /method:\s*'(POST|PUT|PATCH)'|:batchUpdate|:append/.test(rd), /MT_SRC\.map\(mtSrcRow\)/.test(HTML), /PH_SKIP = '[^']*\[data-attp\]/.test(HTML)], [true, true, false, true, true]);

  // ── (1202-2 ③) 띄엄띄엄 꾸준히 오시는 분(HB 12/2) — 52주 중 온 횟수가 기준 안 · 간격 차이가 기준 안 · 지금 빈 기간이 평소 간격 안 ──
  //   → '갑자기 빠진 분' · '오래 안 오시는 분' · 챙길 분에서 빼고 '4 꾸준' 안에 따로. 기준은 이 기기 설정(attCfg)으로 바꿈
  //   (③-c, HB 12/3) 간격 차이 = 지난 1년 '2주 이상 빠진 간격'(온 주 사이 기록 있는 주 3+) 중 가장 긴 것 ÷ 가장 짧은 것(배) — 그런 간격이 둘 이상일 때만 셈
  const VC = (ppl, o, cfg) => T.attView(T.attModel(T.attReadResp(sheet(ppl, Object.assign({ W: 52 }, o))), null, null, '출석부'), cfg);
  const at3 = [2, 4, 14, 16, 40], sp = {
    '격주': i => (i >= 2 && i % 2 === 0 ? 4 : 0),              // 격주로 꾸준 · 2주 이상 빠진 적 없음 → 간격 차이를 못 셈 → 띄엄띄엄 아님(③-c) · 지금 2주째 = '갑자기'
    '네주': i => (i >= 5 && (i - 5) % 4 === 0 ? 4 : 0),        // 4주마다(3주씩 빠짐 · 차이 1.0배) · 지금 5주째(4 × 1.5 = 6 안)
    '다섯주': i => (i >= 4 && (i - 4) % 5 === 0 ? 4 : 0),      // 5주마다 · 26주 중 5번 — 예전엔 '오래(드물게)'
    '격주끊': i => (i >= 4 && i % 2 === 0 ? 4 : 0),            // 격주였는데 지금 4주째 → 그대로 '갑자기'
    '들쭉': i => (at3.includes(i) ? 4 : 0),                    // 2주 이상 빠진 간격 24 · 10 → 2.4배(기본 2배 넘음)
    '세번': i => ([5, 9, 13].includes(i) ? 4 : 0),             // 고르지만 세 번뿐(기준 4) → 아님(처음 온 주가 12주 밖이라 새가족도 아님)
    '늘봄': every(4) };
  const vs = VC(sp), nm3 = a => a.map(x => x.n), rOf = (v, n) => v.P.find(x => x.n === n).spRatio;
  sc.eq('(1202-2 ③-c) 띄엄띄엄 = 52주 중 4번+ · 2주 이상 빠진 간격의 최대 ÷ 최소가 1 ~ 2배 · 지금 빈 기간이 평소 간격의 1.5배 안 — 네주 · 다섯주만(격주 · 들쭉 · 세 번 · 늘봄 ✗) · 보통 몇 주마다 · 52주 중 몇 번',
    [nm3(vs.sparse), vs.sparse.map(x => x.spEvery + ':' + x.n52), T.ATT_C.sparse], [['네주', '다섯주'], ['4:12', '5:10'], 3]);   // ATT_C.sparse = 처음 값 3(1207-R R3) — 이 시험은 옛 기준 4 를 밝혀 줌
  sc.eq("(1202-2 ③-c) 사람마다 간격 차이(배, 소수 한 자리) — 네주 1 · 들쭉 2.4(24 ÷ 10) · 격주 · 늘봄은 2주 이상 빠진 간격이 없어 셈 없음(null)",
    [rOf(vs, '네주'), rOf(vs, '다섯주'), rOf(vs, '들쭉'), rOf(vs, '격주'), rOf(vs, '늘봄')], [1, 1, 2.4, null, null]);
  sc.eq("(1202-2 ③) 띄엄띄엄인 분은 '갑자기' 에서 빠지고 '오래' 로도 안 넘어감(다섯주는 예전 '오래') · 격주 · 격주끊은 그대로 '갑자기' · 꾸준(8주)과 안 겹침",
    [nm3(vs.drop), nm3(vs.long).filter(n => ['네주', '다섯주'].includes(n)), vs.sparse.some(x => vs.steady.includes(x)), nm3(vs.steady)], [['격주끊', '격주'], [], false, ['늘봄']]);
  const fs = T.attFace(vs), hs = T.attHand(vs);
  sc.eq('(1202-2 ③) 챙길 분 수가 어긋나지 않음 — care = 갑자기(격주끊 · 격주)만 · 타일 알약 · 이어받을 내용 한 줄 수 · 이름에 띄엄띄엄인 분 없음',
    [nm3(vs.care), fs.chip, hs.n, hs.line, /네주|다섯주/.test(fs.title + hs.line)], [['격주끊', '격주'], '챙길 분 2', 2, '이번 주 챙길 분 2 · 격주끊 · 격주', false]);
  const before = VC(sp, null, { sparse: 52 });   // 횟수 기준을 끝까지(52) 올리면 예전처럼(띄엄띄엄 없음)
  sc.eq("(1202-2 ③-c) 횟수 범위(이 기기 설정) — 아래를 끝까지 올리면 띄엄띄엄 없음(다섯주 = '오래') · 위를 11 로 내리면 네주(12번) 빠짐 · 아래 11 이면 다섯주(10번) 빠짐 · 아래 3 이면 세번도",
    [nm3(before.sparse), nm3(before.drop), nm3(before.long).includes('다섯주'), nm3(VC(sp, null, { sparseHi: 11 }).sparse), nm3(VC(sp, null, { sparse: 11 }).sparse), nm3(VC(sp, null, { sparse: 3 }).sparse)],
    [[], ['격주끊', '격주'], true, ['다섯주'], ['네주'], ['네주', '세번', '다섯주']]);
  sc.eq('(1202-2 ③-c) 간격 차이 범위(이 기기 설정) — 위를 2.5 로 올리면 들쭉(2.4)도 · 2.4 면 들어가고 2.3 이면 빠짐 · 아래를 1.5 로 올리면 늘 같은 간격(1.0)인 분은 빠짐',
    [nm3(VC(sp, null, { rhi: 2.5 }).sparse), nm3(VC(sp, null, { rhi: 2.4 }).sparse).includes('들쭉'), nm3(VC(sp, null, { rhi: 2.3 }).sparse).includes('들쭉'), nm3(VC(sp, null, { rlo: 1.5, rhi: 2.5 }).sparse)],
    [['네주', '다섯주', '들쭉'], true, false, ['들쭉']]);
  const iv = [2, 5, 11, 14, 20, 23, 29, 32, 38, 41, 47, 50], spv = { '삼육': i => (iv.includes(i) ? 4 : 0), '이육': i => ([2, 4, 10, 12, 18, 20, 26, 28, 34, 36, 42, 44, 50].includes(i) ? 4 : 0) };
  sc.eq('(1202-2 ③-c) 2주 이상 빠진 간격만 견줌 — 3 · 6 번갈아(2 · 5주씩 빠짐) = 2.0배 → 기본(2배까지) 띄엄띄엄 · 1.9 면 아님 · 2 · 6 번갈아 = 1주만 빠진 간격(2)은 안 셈 → 6 ÷ 6 = 1.0배',
    [nm3(VC(spv).sparse), rOf(VC(spv), '삼육'), rOf(VC(spv), '이육'), nm3(VC(spv, null, { rhi: 1.9 }).sparse)], [['삼육', '이육'], 2, 1, ['이육']]);
  const vu = VC({ '네주': i => (i >= 7 && (i - 7) % 4 === 0 ? 4 : 0) }, { held: i => (i === 1 || i === 2 ? 0 : 13) });
  sc.eq('(1202-2 ③) 기록 없는 주는 결석으로 안 셈 — 4주마다 오시는 분이 7주째여도 그중 두 주가 기록 없음 → 5주째 = 평소 간격 안(띄엄띄엄) · 같은 사람이 기록이 다 있으면 7주째 = 오래',
    [nm3(vu.sparse), vu.P[0].gap, nm3(VC({ '네주': i => (i >= 7 && (i - 7) % 4 === 0 ? 4 : 0) }).long)], [['네주'], 5, ['네주']]);
  const cf = o => { const c = T.attCfg(o); return [c.sparse, c.sparseHi, c.rlo, c.rhi].join(' '); };
  sc.eq('(1202-2 ③-c) 기준 다듬기(attCfg) — 횟수 = 정수 · 3 ~ 52(기본 3 ~ 52 — 1207-R R3) · 간격 차이 = 0.1 배 단위 · 1 ~ 5(기본 1 ~ 5) · 글자는 기본값 · 아래 > 위면 맞바꿈 · 옛 cv 칸은 무시',
    [null, { sparse: 0 }, { sparse: 99 }, { sparse: 'x', rhi: 'x' }, { sparse: 6.6, sparseHi: 30.2 }, { sparse: 20, sparseHi: 10 }, { rlo: 0.5, rhi: 9 }, { rhi: 2.34 }, { rlo: 3, rhi: 2 }, { cv: 30 }].map(cf),
    ['3 52 1 5', '3 52 1 5', '52 52 1 5', '3 52 1 5', '7 30 1 5', '10 20 1 5', '3 52 1 5', '3 52 1 2.3', '3 52 2 3', '3 52 1 5']);
  const pa3 = HTML.slice(HTML.indexOf('function paneAtt('), HTML.indexOf('function attPre(')), rs3 = HTML.slice(HTML.indexOf('function attRs('), HTML.indexOf('/* 범위 슬라이더 끝 */')), pg3 = HTML.slice(HTML.indexOf('function paneGest('), HTML.indexOf('function paneGest(') + 900);
  sc.eq("(1202-2 ③-c) 화면 — '4 꾸준' 안 '띄엄띄엄 꾸준히 오시는 분' 카드 · 바로가기 알약 · 손잡이 둘 범위 슬라이더 두 개(횟수 · 간격 차이, role=slider) · 놓을 때 이 기기(PREF.attc · savePref)에 · 손가락을 칸 없이 따라감(움직일 땐 반올림 안 한 자리) · 판 손짓과 안 엉킴 · 셈은 attViewOf · 타일 얼굴도 같은 기준",
    [/띄엄띄엄 꾸준히 오시는 분/.test(pa3) && /attSecHead\('at-s4'[\s\S]*\$\{spCard\}/.test(pa3), /attRs\('n'/.test(pa3) && /attRs\('r'/.test(pa3) && /role="slider"/.test(HTML), /'at-s5sp', '띄엄띄엄'/.test(pa3),
      /PREF\.attc = attCfg\([^\n]*savePref\(\)/.test(rs3) && /mtPaint\('att'\)/.test(rs3) && /setPointerCapture/.test(rs3), /--a', \(f\[0\] \* 100\)/.test(rs3), /closest\('\.atrs'\)/.test(pg3) && /\.atrs\{[^}]*touch-action:none/.test(HTML),
      /attView\(p\.m, PREF\.attc(, [^)]*)?\)/.test(HTML), /attc: PREF\.attc/.test(HTML), /attFace\(attView\(p\.m, o\.attc\)\)/.test(HTML), /d\.act === 'att(sp|cv)'/.test(HTML)],
    [true, true, true, true, true, true, true, true, true, false]);

  // ── (1202-2 ④) 안 오심 사유(HB 12/2) — HB 만 보는 계정 칸 gs/attwhy · 처음 여섯 · 항목 관리(더하기 · 고치기 · 지우기) · 사유가 정해진 분은 '오래' 에서 접고 사유별 명단 · 되돌리기 ──
  //   이름은 모두 지어낸 것. 사유 열쇠 = 이름 열쇠(attKey — 띄어 써도 같은 분)
  const kn = w => w.kinds.map(k => k.n), w0 = T.whyNorm(null);
  sc.eq('(1202-2 ④) 처음 사유 여섯(분당 · 이사 · 나감 · 군대 · 유학 · 기타) — 칸이 없거나 kinds 가 없으면 이 여섯 · 정해 둔 분 없음 · 모양 { v, kinds, who, at }',
    [kn(w0), J(w0.who), Object.keys(w0).sort(), kn(T.whyNorm({ who: {} }))], [['분당', '이사', '나감', '군대', '유학', '기타'], {}, ['at', 'kinds', 'v', 'who'], ['분당', '이사', '나감', '군대', '유학', '기타']]);
  const s1 = T.whySet(null, '가 람', 'mil', 100), w1 = s1.doc;
  sc.eq('(1202-2 ④) 사유 정하기 — 열쇠는 이름 열쇠(띄어 써도 같은 분) · 사유 id 와 때만(이름 글 · 사유 글은 열쇠 말고 없음) · 없는 사유 · 빈 이름은 거절 · 되돌리기(빈 id) = 줄을 뺌',
    [s1.ok, J(w1.who), T.whyOf(w1, '가람').n, T.whyOf(w1, '가 람 ').id, T.whyOf(w1, '나래'), T.whySet(w1, '나래', 'zzz', 1).ok, T.whySet(w1, '  ', 'mil', 1).ok, J(T.whySet(w1, '가람', '', 200).doc.who), T.whySet(w1, '가람', 'abr', 300).doc.who['가람'].k],
    [true, { '가람': { k: 'mil', at: 100 } }, '군대', 'mil', null, false, false, {}, 'abr']);
  const a1 = T.whyKindAdd(w1, ' 요양  병원 ', 400), wa = a1.doc, ren = T.whyKindRen(wa, 'mil', '입대', 500), wr = ren.doc, del = T.whyKindDel(wr, 'mil', 600), wd = del.doc;
  sc.eq("(1202-2 ④) 항목 관리 — 더하기(빈칸 정리 · 새 id) · 같은 이름 · 빈 이름 거절 · 고치기 = 이름만 바뀌고 정해 둔 분은 그대로(id 고정) · 같은 이름이면 그대로 · 다른 사유 이름과 같으면 거절 · 지우기 = 그 사유의 분은 되돌림(수를 알림)",
    [a1.ok, kn(wa).slice(-1)[0], a1.id !== 'mil' && wa.kinds.every(k => k.id), T.whyKindAdd(wa, '군대', 1).ok, T.whyKindAdd(wa, ' ', 1).ok, ren.ok, T.whyOf(wr, '가람').n, T.whyKindRen(wr, 'mil', '입대', 1).same, T.whyKindRen(wr, 'mil', '이사', 1).ok, T.whyKindRen(wr, 'nope', 'x', 1).ok,
      del.ok, del.n, kn(wd).includes('입대'), J(wd.who), T.whyKindDel(wd, 'mil', 1).ok],
    [true, '요양 병원', true, false, false, true, '입대', true, false, false, true, 1, false, {}, false]);
  let wm = w0; for (let i = 0; i < 14; i++) { const r = T.whyKindAdd(wm, '사유' + i, 1000 + i); if (r.ok) wm = r.doc; }
  const twice = T.whyKindAdd(T.whyKindAdd(w0, '하나', 7).doc, '둘', 7);
  sc.eq('(1202-2 ④) 상한 — 사유 20개 · 이름 12자 · 같은 때 두 번 더해도 id 겹침 없음 · 모르는 꼴(지운 사유를 가리키는 줄 · 빈 이름 · 겹친 id)은 다듬으며 버림',
    [wm.kinds.length, T.whyKindAdd(wm, '하나 더', 9).ok, T.whyNorm({ kinds: [{ id: 'a', n: '가나다라마바사아자차카타파하' }] }).kinds[0].n.length, new Set(twice.doc.kinds.map(k => k.id)).size === twice.doc.kinds.length,
      J(T.whyNorm({ kinds: [{ id: 'a', n: '갑' }, { id: 'a', n: '을' }, { id: 'b', n: '' }], who: { '가람': { k: 'zz' }, '나래': { k: 'a', at: 3 } } }))],
    [20, false, 12, true, { v: 1, kinds: [{ id: 'a', n: '갑' }], who: { '나래': { k: 'a', at: 3 } }, at: 0 }]);
  // 화면이 쓰는 묶음 — '오래' 셋(긴 · 드문 · 먼) + '1년 가까이 기록 없는 분' 하나 + 다시 오신 분
  const lp = { '긴': i => (i >= 10 && i <= 25 ? 4 : 0), '드문': i => ([9, 20, 30].includes(i) ? 4 : 0), '먼': i => (i >= 12 && i <= 30 ? 4 : 0), '옛분': i => (i >= 60 ? 4 : 0), '돌아옴': i => (i === 0 || i >= 20 ? 4 : 0), '늘봄': every(4) };
  const VW = why => T.attView(T.attModel(T.attReadResp(sheet(lp, { W: 70 })), null, null, '출석부'), null, why);
  const v0 = VW(null), wy = ['긴', '옛분', '돌아옴'].reduce((w, n, i) => T.whySet(w, n, ['mv', 'mil', 'mv'][i], 10 + i).doc, null), vw = VW(wy);
  sc.eq("(1202-2 ④) 사유가 정해진 분은 '오래 안 오시는 분' · '1년 가까이 기록 없는 분' 에서 접힘 — 사유별 명단(사유 차례 · 안에서는 오래된 차례) · 수 · 사유 없는 칸(교역자)은 예전 그대로",
    [nm3(v0.long), nm3(v0.old), nm3(vw.long), nm3(vw.old), vw.whyL.map(g => g.n + ':' + nm3(g.list).join(',')), vw.whyN, J(v0.whyL), v0.whyN, VW({ kinds: [] }).long.length === v0.long.length],
    [['먼', '긴', '드문'], ['옛분'], ['먼', '드문'], [], ['이사:긴,돌아옴', '군대:옛분'], 3, [], 0, true]);
  const back = vw.whyL[0].list.find(x => x.n === '돌아옴');
  sc.eq("(1202-2 ④) 다시 오신 분(사유가 있는데 최근 2주 안에 오심)은 저절로 풀지 않고 표시만(back) — HB 가 되돌림 · 되돌리면 예전 자리로(긴 = '오래') · 사유를 지우면 그 분들도 되돌아옴",
    [back.back, vw.whyL[0].list[0].back, nm3(VW(T.whySet(wy, '긴', '', 20).doc).long).includes('긴'), nm3(VW(T.whyKindDel(wy, 'mv', 30).doc).long), nm3(VW(T.whyKindDel(wy, 'mv', 30).doc).old)],
    [true, false, true, ['먼', '긴', '드문'], []]);
  sc.eq("(1202-2 ④) 사유는 '오래' 만 접음 — 챙길 분 · 타일 알약 · 이어받을 내용 한 줄 · 꾸준은 그대로(사유 칸과 상관없음)",
    [J(nm3(vw.care)), J(nm3(v0.care)), nm3(vw.steady), T.attFace(vw).chip === T.attFace(v0).chip], [J(nm3(v0.care)), J(nm3(v0.care)), nm3(v0.steady), true]);
  // 화면 · 저장 자리 — HB 만 · 새 칸 gs/attwhy(책 · 사본 gs/att 에 넣지 않음) · 시트 쓰기 없음
  const pa4 = HTML.slice(HTML.indexOf('function paneAtt('), HTML.indexOf('function attPre(')), ws4 = HTML.slice(HTML.indexOf('function whyCan('), HTML.indexOf('/* 안 오심 사유 끝 */'));
  sc.eq("(1202-2 ④) 화면 — '3 오래' 줄마다 N주 아래 사유 메뉴(HB 만 · whyCan) · 사유 알약 줄(④-b — 옛 사유별 명단 대신) · 항목 관리 · 저장은 gs/attwhy 한 칸(whyRef)뿐 — 책 · gs/att · 시트에 쓰지 않음 · HB 만 듣기(listenGs own)",
    [/whyBtn\(x\)/.test(pa4) && /whyCan\(\)/.test(pa4), /whyChips\(v\)/.test(pa4) && !/whyList\(/.test(HTML), /P\.whyEd/.test(pa4), /gsRef\('attwhy'\)/.test(ws4), /gsRef\('att'\)|saveBook|cloudSave|values:batchUpdate|:append/.test(ws4),
      /\['attwhy', 'attnames', 'link'\], own \? \['src'\]/.test(HTML), /function whyCan\(\) \{ return \(DEMO && !VA\.on\) \|\| \(!!FB\.user && FB\.role === 'owner'\); \}/.test(HTML)],
    [true, true, true, true, false, true, true]);

  // ── (1202-2 ④-b) 사유 차례 끌기 · '3 오래' 사유 알약 줄(HB 12/3) — 차례 = kinds 배열 차례(whyKindMove) · 알약 = [미정 n] + 사람이 있는 사유만 차례대로 · 켠 묶음의 분이 카드 · 점 그림에 ──
  const SJ = JSON.stringify, mv1 = T.whyKindMove(wy, 'etc', 0, 40), mv2 = T.whyKindMove(wy, 'bd', 99, 41), mv3 = T.whyKindMove(wy, 'mil', 3, 42);
  sc.eq('(1202-2 ④-b) 사유 차례 바꾸기(whyKindMove) — 그 자리(0 부터)로 · 넘치면 끝 · 모자라면 처음 · 같은 자리면 same · 없는 사유 거절 · 정해 둔 분은 그대로 · 문서가 없으면 처음 여섯에서',
    [kn(mv1.doc), kn(mv2.doc), mv3.same === true, T.whyKindMove(wy, 'mv', -5, 1).doc.kinds[0].id, T.whyKindMove(wy, 'nope', 0, 1).ok, SJ(mv1.doc.who) === SJ(T.whyNorm(wy).who), mv1.doc.at, kn(T.whyKindMove(null, 'abr', 1, 1).doc)],
    [['기타', '분당', '이사', '나감', '군대', '유학'], ['이사', '나감', '군대', '유학', '기타', '분당'], true, 'mv', false, true, 40, ['분당', '유학', '이사', '나감', '군대', '기타']]);
  const VS = (why, show) => T.attView(T.attModel(T.attReadResp(sheet(lp, { W: 70 })), null, null, '출석부'), null, why, show);
  const tb = v => v.whyTabs.map(t => t.n + ':' + t.c + (t.on ? '+' : ''));
  sc.eq("(1202-2 ④-b) 알약 줄(whyTabs) — [미정 n] 맨 앞 · 사람이 있는 사유만 사유 차례대로(0명 사유는 숨김) · 처음 값 = 미정만 켜짐(longShow = 예전 '오래' 그대로) · 차례를 바꾸면 알약 차례도 · 사유 칸이 없으면(교역자) 알약 없음 · 예전 그대로",
    [tb(VS(wy)), nm3(VS(wy).longShow), SJ(nm3(VS(wy).longShow)) === SJ(nm3(VS(wy).long)), tb(VS(T.whyKindMove(wy, 'mil', 0, 1).doc)), VS(null).whyTabs, SJ(nm3(VS(null).longShow)) === SJ(nm3(v0.long)), VS(null, ['mv']).whyTabs],
    [['미정:2+', '이사:2', '군대:1'], ['먼', '드문'], true, ['미정:2+', '군대:1', '이사:2'], null, true, null]);
  const sh = VS(wy, ['', 'mv']), so = VS(wy, ['mil']), s0 = VS(wy, []);
  sc.eq("(1202-2 ④-b) 켠 알약의 분이 함께 — 미정 + 이사 = 오래된 차례로 섞임(다시 오신 분 · 1년 넘게 기록 없는 분은 뒤) · 군대만 = 그분만(미정 끔 → whyOn false) · 다 끄면 빈 목록 · 모르는 값은 버림 · 셈(챙길 분 · '오래' 수)은 알약과 상관없음",
    [nm3(sh.longShow), tb(sh), nm3(so.longShow), so.whyOn, sh.whyOn, s0.longShow.length, tb(VS(wy, ['zz', 7, 'mil'])), SJ(nm3(so.care)) === SJ(nm3(VS(wy).care)) && so.long.length === 2],
    [['먼', '긴', '드문', '돌아옴'], ['미정:2+', '이사:2+', '군대:1'], ['옛분'], false, true, 0, ['미정:2', '이사:2', '군대:1+'], true]);
  const ws5 = HTML.slice(HTML.indexOf('function whyCan('), HTML.indexOf('/* 안 오심 사유 끝 */')), mg5 = HTML.slice(HTML.indexOf('function mgInit('), HTML.indexOf('mgInit();'));
  sc.eq("(1202-2 ④-b) 화면 — 알약 켜고 끄기는 이 기기(PREF.attws · savePref)만 · 계정에 쓰지 않음 · 셈은 attViewOf(알약 값도 캐시 열쇠) · 항목 관리 판 손잡이(#atwlist · 목록 관리 MG 와 같은 끌기 — 판 손짓은 MG 가 잡으면 놓음) · 놓으면 whyKindMove → whySave",
    [/PREF\.attws = [^\n]*savePref\(\)/.test(ws5), /function whyShowTog[\s\S]{0,600}gsRef|function whyShowTog[\s\S]{0,600}whySave/.test(ws5), /attView\(p\.m, PREF\.attc, w, PREF\.attws\)/.test(HTML), /id="atwlist"/.test(ws5) && /class="mghd"/.test(ws5),
      /#atwlist \.mghd/.test(mg5) && /whyKindMove\(/.test(HTML.slice(HTML.indexOf('function whyCan('))), /MG\.el \|\| MG\.pend/.test(HTML.slice(HTML.indexOf('function paneGest('), HTML.indexOf('function paneGest(') + 400))],
    [true, false, true, true, true, true]);
  // ── (1202-2 ⑤) 맨 앞 카드 '최근 12주 출석 많은 순'(E안, HB 12/2) — 분포 막대(구간 여섯 · 온 주 수) + 격자(세로 = 주일 횟수 · 가로 = 주일만 / 저녁 2번+) · 새가족 · 1년 기록 없는 분은 뺌 · 기록 없는 주는 같은 비율로 ──
  const rkCut = n => (b => b.lo === b.hi ? '' + b.lo : b.lo + '-' + b.hi)(n);
  const rkB = h => T.attRankBands(h).map(b => b.l + ':' + rkCut(b)), rkR = h => T.attRankRows(h).map(b => b.l + ':' + rkCut(b));
  sc.eq('(1202-2 ⑤) 구간 경계 — 기록 있는 주 11 = 시안 그대로(11 · 9~10 · 6~8 · 3~5 · 1~2 · 0) · 12 = 같은 비율(12 · 10~11 · 7~9 · 4~6 · 1~3 · 0) · 격자 세로도 11 = 9+ · 6~8 · 1~5',
    [rkB(11), rkB(12), rkR(11), rkR(12)],
    [['매주:11', '거의 매주:9-10', '자주:6-8', '가끔:3-5', '드물게:1-2', '0번:0'], ['매주:12', '거의 매주:10-11', '자주:7-9', '가끔:4-6', '드물게:1-3', '0번:0'], ['꾸준:9-11', '자주:6-8', '가끔:1-5', '안 오심:0'], ['꾸준:10-12', '자주:7-9', '가끔:1-6', '안 오심:0']]);
  let rkOk = true, rkRo = true;
  for (let h = 1; h <= 12; h++) for (let n = 0; n <= h; n++) {
    if (T.attRankBands(h).filter(b => n >= b.lo && n <= b.hi).length !== 1) rkOk = false;
    if (T.attRankRows(h).filter(b => n >= b.lo && n <= Math.max(b.hi, b.lo === b.hi ? b.lo : -1)).length < 1 && n >= 0) rkRo = false;   // 모든 횟수는 어느 칸엔가 든다
    if (T.attRankRows(h).filter(b => b.lo <= b.hi && n >= b.lo && n <= b.hi).length !== 1) rkRo = false;                                    // … 그리고 한 칸에만
  }
  sc.eq('(1202-2 ⑤) 기록 있는 주가 1 ~ 12 어느 쪽이어도 — 모든 횟수가 구간 하나 · 격자 칸 하나에만 든다(합이 전체 인원과 맞는 바탕)', [rkOk, rkRo, T.attRankBands(0).length], [true, true, 0]);
  const A4 = i => 4, rkP = (n, add) => i => (i < n ? (add || 4) : i >= 14 ? 4 : 0);   // 최근 12주 중 n주 오심(add = 그 주 예배 비트 · 4 = 2부 · 5 = 금 + 2부) · 그 전은 늘 와서 새가족 아님
  const rkPpl = { '다온': i => 4, '하람': i => (i < 12 ? 5 : 4), '라온': rkP(10), '나래': rkP(8), '이든': rkP(5), '도하': rkP(2, 5), '시우': rkP(5, 1), '유나': rkP(0), '새봄': i => (i < 3 ? 4 : 0), '옛분': i => 0 };
  const rkV = held => T.attView(T.attModel(T.attReadResp(sheet(rkPpl, { W: 30, held })), null, null, '출석부'));
  const rkSum = v => ({ bands: v.rank.bands.map(b => b.l + ':' + b.list.map(x => x.n).join(',')), rows: v.rank.rows.map(r => r.l + '|' + r.c.map(l => l.map(x => x.n).join(',')).join('|')) });
  const r12 = rkV(null), r11 = rkV(i => (i === 5 ? 0 : 13));
  sc.eq('(1202-2 ⑤) 분포 막대 — 기록 12주: 온 주 수로 여섯 구간 · 같은 구간은 많이 오신 순 다음 가나다 · 새가족(새봄) · 1년 기록 없는 분(옛분)은 뺌 · 구간 인원 합 = 전체 = 8',
    [rkSum(r12).bands, r12.rank.N, r12.rank.bands.reduce((a, b) => a + b.list.length, 0), r12.rank.h],
    [['매주:다온,하람', '거의 매주:라온', '자주:나래', '가끔:시우,이든', '드물게:도하', '0번:유나'], 8, 8, 12]);
  sc.eq('(1202-2 ⑤) 격자 — 세로 = 주일(2부) 횟수 · 가로 = 저녁(금요 · LL) 2번 이상 · 금요만 오는 시우는 주일 0 = 안 오심 × 저녁까지 · 칸 합 = 전체',
    [rkSum(r12).rows, r12.rank.rows.reduce((a, r) => a + r.c[0].length + r.c[1].length, 0), r12.rank.eve],
    [['꾸준|다온,라온|하람', '자주|나래|', '가끔|이든|도하', '안 오심|유나|시우'], 8, 2]);
  sc.eq('(1202-2 ⑤) 기록 없는 주(5주 전 폼 없음)는 셈에서 빼고 같은 비율로 — 11주 기준 구간 · 기록 없는 주에 오신 흔적은 안 셈(라온 10 → 9) · 같은 사람이 같은 구간',
    [r11.rank.h, r11.rank.hS, r11.rank.bands.map(b => b.l + ':' + rkCut(b)), rkSum(r11).bands, pick(r11, '라온').rk12, rkSum(r11).rows],
    [11, 11, ['매주:11', '거의 매주:9-10', '자주:6-8', '가끔:3-5', '드물게:1-2', '0번:0'], ['매주:다온,하람', '거의 매주:라온', '자주:나래', '가끔:시우,이든', '드물게:도하', '0번:유나'], 9, ['꾸준|다온,라온|하람', '자주|나래|', '가끔|이든|도하', '안 오심|유나|시우']]);
  const rkJs = HTML.slice(HTML.indexOf('function paneAtt('), HTML.indexOf('function attPre(')), rkCd = HTML.slice(HTML.indexOf('function attRankCard('), HTML.indexOf('function paneAtt('));
  sc.eq('(1202-2 ⑤) 화면 — 맨 앞 카드가 4 꾸준 제목 바로 뒤 · 기존 카드(주일만 · 저녁까지) 앞 · 이름은 접지 않음(details · 더 보기 · 펼치기 없음) · 이름 알약은 attp 로 사람 판 · 맨 위 알약 \'많은 순\' · 칸 위 한 줄 행 이름 + 두 열(.atrkh 가 한 줄 전체)',
    [/attSecHead\(\'at-s5\', \'5\', \'꾸준히 오시는 분\', \'[^\']*\', attIb\(\'s5\'\)\) \+ attRankCard\(v\) \+ `<div class="atcard"><div class="atcamps">/.test(rkJs), (rkCd.match(/<details|더 보기|펼치기|hidden/g) || []).length, /data-act="attp"/.test(rkCd), /\[\'at-s5rk\', \'많은 순\'/.test(rkJs) && /id="at-s5rk"/.test(rkCd),
      /\.atrkh\{grid-column:1\/-1/.test(HTML) && /\.atrkg\{[^}]*repeat\(2,minmax\(0,1fr\)\)/.test(HTML), /최근 12주 출석 많은 순/.test(rkJs)],
    [true, 0, true, true, true, true]);
}

// (1202-C) 교회 연결 ⑨-3a(HB 12/2): 6자리 코드 로그인 · 열 때마다 읽기(사본 없음) · 이어받을 내용 · 주간 보고 · 쓰기는 busan_handover_set_done 하나.
//   응답 꼴 = 교회 담당자가 준 시험 자료(tests/fixtures/church-busan-sample.json — 사람 · 내용 모두 지어낸 것, 12/2) 그대로 읽어 본다
{
  const c2 = { console, Math, JSON, Number, Object, Array, String, Date, Map, Set, isNaN }; vm.createContext(c2);
  vm.runInContext(m[1] + ';this.T = { chmOf, chKeepFrom, chCopyId, chCopyPlan, chFromCopies, chSub, CH_URL, CH_KEY, CH_STORE, CH_SCHEMA, CH_FNS, CH_WEEKS, CH_DEPT, CH_TEXTS, chErr, chEmailOk, chCode, chRange, chKst, chText, chCounts, chReport, chWeeks, chHand, chFace, chDemo, chGroup, mtFace, mtTile, attHand };', c2);
  const T = c2.T, J = x => JSON.parse(JSON.stringify(x)), TODAY = '2026-12-02';
  const FX = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures', 'church-busan-sample.json'), 'utf8'));
  // ── 오류 안내 (교회 시험 자료의 '오류_예시' 꼴) ──
  const ek = (e, ph) => T.chErr(e, ph).k, E = FX['오류_예시'];
  sc.eq('(1202-C) 오류 한 줄 — 없는 이메일 · 너무 자주 · 코드 틀림 · 부산 담당 밖(P0001 forbidden) · 로그인 안 함(42501) · 없는 id(not found) · 만료 · 인터넷',
    [ek({ message: 'Signups not allowed for otp' }, 'send'), ek({ message: 'For security purposes, you can only request this after 40 seconds.' }, 'send'), ek({ message: 'Token has expired or is invalid' }, 'verify'),
      ek(E['부산_담당이_아닐_때'], 'call'), ek({ message: 'permission denied for function busan_reports', code: '42501' }, 'call'), ek(E['없는_보고나_숙지_id'], 'call'), ek({ message: 'JWT expired', code: 'PGRST301' }, 'call'), ek(new Error('Failed to fetch'), 'call'), ek({ message: 'boom' }, 'call')],
    ['email', 'rate', 'code', 'forbidden', 'expired', 'gone', 'expired', 'net', 'other']);
  sc.eq("(1202-C) 안내 글 — 없는 이메일은 '교회 보고서에 등록된 이메일이 아닙니다' · forbidden 은 부산 담당만 · 로그인 안 함은 다시 로그인",
    [/^교회 보고서에 등록된 이메일이 아닙니다/.test(T.chErr({ message: 'Signups not allowed for otp' }, 'send').msg), /부산 담당 교역자만/.test(T.chErr(E['부산_담당이_아닐_때'], 'call').msg), /\n다시 로그인/.test(T.chErr({ code: '42501', message: 'permission denied' }, 'call').msg)], [true, true, true]);
  sc.eq('(1202-C) 이메일 · 코드 다듬기 — 숫자만 6 ~ 8자리 · 빈칸 · 하이픈 걷음',
    [T.chEmailOk('a@b.kr'), T.chEmailOk('ab.kr'), T.chCode(' 123 456 '), T.chCode('12-34-56'), T.chCode('12345')], [true, false, '123456', '123456', '']);
  // ── 읽을 범위 · 시각 ──
  sc.eq('(1202-C) 주간 보고 범위 — 이번 주(주일 ~ 토)의 주일까지 여덟 주 · 주차 = 그 주 주일',
    J(T.chRange(TODAY)), { p_since: '2026-10-11', p_until: '2026-11-29' });
  sc.eq('(1202-C) 시각은 UTC 로 온다 → 한국 날짜(밤 3시 UTC 넘으면 다음 날) · 날짜만 온 글은 그대로',
    [T.chKst('2026-11-23T11:02:45.300+00:00'), T.chKst('2026-11-23T15:30:00.000+00:00'), T.chKst('2026-11-28'), T.chKst(null)], ['2026-11-23', '2026-11-24', '2026-11-28', '']);
  // ── 보고 (교회 시험 자료 그대로) ──
  const R = FX.busan_reports.result, draft = Object.assign({}, R[0], { id: 'rx', status: 'draft' }), old = { id: 'ry', status: 'reviewed', week: '2026-11-22', meeting_date: '2026-11-22', author_name: '라온', details: { report_mode: 'sections', sections: { school: '예전 꼴 교회학교 글', zeta: '모르는 칸 글' } } };
  const W = T.chWeeks(R.concat([draft, old, null, { status: 'reviewed' }]));
  sc.eq('(1202-C) 주차 묶기 — 새 주 먼저 · 제출 · 확인만(작성 중 버림) · 같은 주 두 편 · id 없는 줄 버림',
    J(W.map(w => [w.week, w.reps.map(r => r.id.slice(-3))])), [['2026-11-29', ['101']], ['2026-11-22', ['102', 'ry']], ['2026-11-15', ['103']]]);
  const r1 = W[0].reps[0], r2 = W[1].reps[0], ry = W[1].reps[1];
  sc.eq('(1202-C) 보고 한 편 — 동행 · 출발(날짜 → M/D(요일)) · 숙소 · 토요일 · 헌금 · 횟수(0 빼고 기차 · 택시 · 식사) · 글은 texts 키 이름(youth = 중고등부 · visitors = 새가족 현황) + sections(worship 예배팀 · school 초등부 이하 · obed_edom · welcome · training — 교회 답 12/2) HB 차례(2-1 ~ 2-4, 예배팀은 섬김 부서 첫째 · HB 12/2)',
    J([r1.info.map(x => [x.l, x.x]), r1.rows.map(x => x.l)]),
    [[['동행', '없음'], ['분당 출발', '11/28(토)'], ['부산 출발', '11/29(일)'], ['숙소', '숙소 지출 1박 (게스트하우스)'], ['토요일', '곡 연습, 기도회'], ['헌금', '금요, 주일 1부, 주일 2부'], ['횟수', '기차 2 · 택시 1 · 식사 3']],
      ['사역 방향', '장년부', '청년부', '중고등부', '초등부 이하', '예배팀', '새가족 현황', '새가족 교육', '웰컴팀', '오벧에돔', '시설', '그 외', '섬김 받은 것']]);
  sc.eq("(1202-C) 예전 보고(report_mode 'sections')도 읽음 · 모르는 칸은 키 그대로 · offerings_other 덧붙임 · 제출 뒤 고쳐짐 표시 · 확인 날 한국 시각",
    J([ry.rows.map(x => [x.l, x.x]), W[2].reps[0].info.find(x => x.l === '헌금').x, r1.edited, r2.edited, r2.rAt, r1.sAt]),
    [[['초등부 이하', '예전 꼴 교회학교 글'], ['zeta', '모르는 칸 글']], '주일 1부, 주일 2부 · 감사헌금 봉투 따로 챙김', true, false, '2026-11-24', '2026-11-30']);
  sc.eq('(1202-C) 코멘트 + 답글(body · author_name · created_at 한국 날짜) · 모르는 꼴은 빈 글(짐작해 꾸미지 않음)',
    J([r2.cm.length, r2.cm[0].re.length, r2.ncm, r2.cm[0].who, r2.cm[0].at, r2.st, r1.st, T.chText({ a: { b: { c: { d: 'x' } } } }), T.chText(() => 1), T.chText([1, '', null, 'x'])]), [1, 1, 2, '정가상', '2026-11-23', 'reviewed', 'submitted', '', '', '1, x']);
  // ── 이어받을 내용 (교회 시험 자료 p_open_only false) ──
  const H = T.chHand(FX.busan_handover_list.result_p_open_only_false.concat([{ excerpt: 'id 없음' }]), R);
  sc.eq('(1202-C) 이어받을 내용 — 열린 것(새 주 먼저 · 숙지 표시 차례) · 이어받은 것(되돌리기 몫) · 원래 id 그대로(set_done 의 p_item) · 숙지 뒤 보고가 고쳐짐 · HB 이름(교회 section_label 보다 앞섬) · 접두어 없는 교회학교 한 줄은 그 보고 글에서 찾아 중고등부',
    J([H.open.map(h => h.id.slice(-3)), H.done.map(h => h.id.slice(-3)), H.open[0].raw, H.open.map(h => h.chg), H.open.map(h => h.l), H.done[0].dn, H.done[0].dnDay, H.open[0].ckAt]),
    [['305', '301', '302', '303'], ['304'], '00000000-0000-4000-8000-000000000305', [true, true, true, false], ['예배팀', '중고등부', '시설', '사역 방향'], '정가상', '2026-11-29', '2026-11-30']);
  sc.eq('(1202-C) 열린 것만(p_open_only true) 읽어도 같은 열린 줄 · 보고 글을 모르면 교회학교 한 줄은 짐작하지 않음(교회학교)',
    J([T.chHand(FX.busan_handover_list.result_p_open_only_true).open.map(h => h.id), H.open.map(h => h.id), T.chHand([{ id: 7, section_key: 'school', excerpt: 'x' }]).open[0].l]), [H.open.map(h => h.id), H.open.map(h => h.id), '교회학교']);
  // ── 타일 얼굴 ──
  const tl = id => T.mtTile(id), ok = { st: 'ok', weeks: T.chWeeks(R), hand: T.chHand(FX.busan_handover_list.result_p_open_only_false, R) }, h = { n: 2, names: '윤가람 · 탁이안', sub: '새가족 2 — 출석 현황에서 저절로' };
  const F = (id, ch, hh) => T.chFace(tl(id), ch, hh || null, TODAY);
  const fo = F('hand', ok), fo2 = F('hand', ok, h), fw = F('wrep', ok), fl = F('wrep', { st: 'out' }), fe = F('wrep', { st: 'err', err: '부산 담당 교역자만 볼 수 있습니다\n교회 보고서에서 허락한 분만 열립니다' });
  sc.eq('(1202-C) 이어받을 내용 타일 — 열린 것 수(경고 알약) · 맨 위 줄 · 배지 = 열린 것 + 출석 챙길 분 · 로그인 전 = 로그인 자리',
    J([fo.chip, fo.warn, fo.title, fo.badge, fo2.badge, fo2.foot, F('hand', { st: 'out' }).state, F('hand', { st: 'out' }).pill, F('hand', { st: 'ok', hand: T.chHand([]), weeks: [] }).title]),
    ['4건', true, '예배팀 · 중고등부 · 시설 · 전체 방향', 4, 6, '출석 현황 챙길 분 2', 'login', '로그인', '지금 이어받을 것이 없습니다']);
  sc.eq('(⑨-3c A) 이름: 새가족 교육 · 웰컴팀 · 새가족 현황(훈련 · 환영 ✗) · 기타 사역 정보 = 접지 않고 숫자 한 줄(1202-U ⑤ 8-1) · 주 알약은 제목줄 안(고정) · 좌우 밀기 · ← →',
  [/training: '새가족 교육'/.test(HTML), /welcome: '웰컴팀'/.test(HTML), /newcomers: '새가족 현황'/.test(HTML), !/'훈련'|'환영'/.test(HTML), /class="wnums"/.test(HTML) && !/data-k="\$\{ik\}"/.test(HTML),
    /\.replace\(\/<\\\/div>\$\/, seg \+ '<\/div>'\)/.test(HTML), /function chWk\(/.test(HTML) && /ArrowLeft/.test(HTML)], [true, true, true, true, true, true, true]);
  sc.eq('(⑨-3c 시안 A) 묶음: 사역 방향 0 · 장년 · 중고등 · 교회학교 1 · 새가족 현황 · 교육 · 웰컴팀 · 오벧에돔 2 · 시설 · 그 외 · 모르는 키 3 · 화면은 옅은 바탕 + 묶음 제목',
    [T.chGroup('direction'), T.chGroup('adults'), T.chGroup('youth'), T.chGroup('school'), T.chGroup('visitors'), T.chGroup('training'), T.chGroup('welcome'), T.chGroup('obed_edom'), T.chGroup('facilities'), T.chGroup('others'), T.chGroup('zzz'), /class="wdir"/.test(HTML) && /class="wgh"/.test(HTML)],
    [0, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, true]);
  sc.eq('(⑨-3c 3-1 · 교회 답 12/2) 소제목: 줄 맨 앞 접두어 넷만 뗌(여러 줄 · sections 뒤 빈 줄 뒤 texts) · 교회학교 = 중고등부 / 초등부 이하 / 둘 다 · 모르면 교회학교 · 접두어 아닌 콜론은 그대로',
    J([T.chSub('장년부 관련 소식이나 대화', '이사 예정', 'adults'), T.chSub('진행 내용', '의자 정리', 'obed_edom'), T.chSub('방문자 관련 보고', 'x', 'welcome'),
      T.chSub('교회학교', '중고등부 소식: 교사 쉼', 'school'), T.chSub('교회학교', '유치부 넷.\n\n중고등부 소식: 교사 쉼\n수련회', 'school'), T.chSub('장년부', '셀 둘.\n\n장년부 관련 소식이나 대화: 이사 예정', 'adults'), T.chSub('교회학교', '초등부 일곱.', 'school', { details: { sections: { school: '초등부 일곱.' }, texts: {} } }), T.chSub('교회학교', '안 보임 줄', 'school', { details: { sections: {}, texts: { youth: '다른 글' } } }), T.chSub('시설', '조명: 깜빡', 'facilities'), T.chHand([{ id: 1, section_key: 'school', section_label: '교회학교', excerpt: '중고등부 소식: 수련회' }]).open[0].l]),
    J([{ l: '장년부', x: '이사 예정' }, { l: '오벧에돔', x: '의자 정리' }, { l: '웰컴팀', x: 'x' }, { l: '중고등부', x: '교사 쉼' }, { l: '중고등부 · 초등부 이하', x: '유치부 넷.\n\n교사 쉼\n수련회' }, { l: '장년부', x: '셀 둘.\n\n이사 예정' }, { l: '초등부 이하', x: '초등부 일곱.' }, { l: '교회학교', x: '안 보임 줄' }, { l: '시설', x: '조명: 깜빡' }, '중고등부']));
  sc.eq('(1202-C) 주간 보고 타일 — 이번 주 보고 · 쓴 분 · 상태 · 첫 글 · 알약 값 날짜 + 이름 · 로그인 전 · 오류 첫 줄 · 보고 없음',
    J([fw.chip, fw.head, fw.title, /^연말 행사/.test(fw.sub), fw.foot, fw.pill, fl.state, fl.chip, fe.state, fe.title, F('wrep', { st: 'ok', weeks: [] }).title]),
    ['11/29', '이번 주 보고', '박예시 · 제출', true, '11/30 제출', '11/29 박예시', 'login', '로그인', 'err', '부산 담당 교역자만 볼 수 있습니다', '최근 8주 부산 보고가 없습니다']);
  sc.eq('(1202-C) mtFace 가 교회 타일은 chFace 로(이어받을 내용 · 주간 보고 = st ch) · 성도 동정 · 셀 보고는 셀 케어(⑨-4, 로그인 전 = 로그인)',
    J([tl('hand').st, tl('wrep').st, T.mtFace(tl('wrep'), { ch: ok, today: TODAY }).chip, T.mtFace(tl('news'), {}).state, T.mtFace(tl('cellr'), {}).state]), ['ch', 'ch', '11/29', 'login', 'login']);
  // 미리보기 자료도 교회 시험 자료와 같은 꼴
  const D = T.chDemo(TODAY), keysOf = o => Object.keys(o).sort().join(',');
  sc.eq('(1202-C) 미리보기 자료(chDemo) = 교회 시험 자료와 같은 칸 이름(보고 · details · 숙지 줄 · 코멘트) · 읽으면 세 주 · 열린 둘 · 이어받은 하나',
    [keysOf(D.reports[0]) === keysOf(R[0]), keysOf(D.reports[0].details) === keysOf(R[0].details), keysOf(D.hand[0]) === keysOf(FX.busan_handover_list.result_p_open_only_false[0]), keysOf(D.reports[1].comments[0]) === keysOf(R[1].comments[0]),
      T.chWeeks(D.reports).length, T.chHand(D.hand).open.length, T.chHand(D.hand).done.length], [true, true, true, true, 3, 2, 1]);
  // ── 지키는 것(코드 자리) ──
  const strip = x => x.replace(/\/\/[^\n]*|\/\*[\s\S]*?\*\//g, '');
  const ui = HTML.slice(HTML.indexOf('/* ---- 교회 연결 화면 (1130 ⑨-3a'), HTML.indexOf("// 열 때 '지금' 줄로"));
  const mk = ui.match(/createClient\(CH_URL, CH_KEY, \{ auth: \{([^}]*)\}/);
  sc.eq('(1202-C) 로그인 사본은 제 저장 이름(셀 inside 기본 이름 sb-… · 셀 알림 서버 몫과 다름) · implicit · 주소에서 로그인 안 읽음 · 6자리 코드(새 계정 안 만듦) · 로그아웃은 이 기기만',
    [T.CH_STORE, /^sb-/.test(T.CH_STORE), T.CH_STORE === 'cellpush-srv', !!mk && /storageKey: CH_STORE/.test(mk[1]), !!mk && /flowType: 'implicit'/.test(mk[1]), !!mk && /detectSessionInUrl: false/.test(mk[1]),
      /signInWithOtp\(\{ email: em, options: \{ shouldCreateUser: false \} \}\)/.test(ui), /verifyOtp\(\{ email: CH\.email, token: c, type: 'email' \}\)/.test(ui), /signOut\(\{ scope: 'local' \}\)/.test(ui), /signOut\(\)/.test(strip(ui))],
    ['rota-church-auth', false, false, true, true, true, true, true, true, false]);
  const cell = fs.readFileSync(path.join(__dirname, '..', 'cell', 'index.html'), 'utf8'), cm = cell.match(/const CC_URL = '([^']+)';\s*const CC_KEY = '([^']+)';/);
  sc.eq('(1202-C) 셀 inside 와 같은 교회 Supabase · 같은 공개 열쇠 · 셀 inside 의 로그인 저장 이름을 읽지 않음',
    [!!cm && cm[1] === T.CH_URL, !!cm && cm[2] === T.CH_KEY, /sb-[a-z0-9]+-auth-token|getItem\(['"]sb-/.test(strip(HTML))], [true, true, false]);
  sc.eq("(1202-C) 부르는 것 — report 스키마 · 함수 표 일곱(셀 케어 둘 ⑨-4 · 숙지 표시 busan_handover_mark 없음) · 쓰기는 busan_handover_set_done 하나 · 표 · 테이블 직접 읽기 없음 · 시험 자료의 부르는 법과 같은 인자 이름",
    [T.CH_SCHEMA, J(T.CH_FNS), /busan_handover_mark/.test(strip(HTML)), (strip(HTML).match(/chRpc\('([a-z_]+)'/g) || []).map(x => x.slice(7, -1)).sort().join(','), /\.schema\(CH_SCHEMA\)\.rpc\(fn/.test(ui), /\bsb\.from\(|CH\.sb\.from\(|\.from\('/.test(strip(ui)),
      /p_item: h\.raw, p_done:/.test(ui) && /p_item: '<숙지 id>', p_done: true/.test(FX.busan_handover_set_done['_부르는_법']), /\{ p_open_only: false \}/.test(ui), /\{ p_since: .*, p_until: end \}/.test(HTML.slice(HTML.indexOf('function chRange('), HTML.indexOf('const CH_YMD')))],
    ['report', ['busan_reports', 'busan_handover_list', 'minister_roster', 'weekly_submission_status', 'busan_handover_set_done', 'busan_cell_reports', 'busan_pastoral_notes'], false, 'busan_cell_reports,busan_handover_list,busan_handover_set_done,busan_pastoral_notes,busan_reports', true, false, true, true, true]);
  sc.eq('(⑨-3b) 사본은 계정 chr 칸에만(chCol 한 곳 · set 은 chCol().doc 로만 · update 없음) · 이 기기엔 이메일만(보고 글 ✗)',
    [(strip(ui).match(/FB\.db\.collection\(/g) || []).length === 1 && /function chCol\(\) \{ return FB\.db\.collection\('rota'\)\.doc\(FB\.team\)\.collection\('chr'\); \}/.test(ui)
      && (strip(ui).match(/\.set\(/g) || []).length === (strip(ui).match(/b\.set\(chCol\(\)\.doc\(/g) || []).length && !/\.update\(/.test(strip(ui)) ? false : true, (strip(ui).match(/lsSet\(([A-Z_]+)/g) || []).join(','), /localStorage\.setItem/.test(strip(ui))], [false, 'lsSet(CH_EMAIL', false]);
  // ── ⑨-3b 사본 12주 (지어낸 이름 · 가짜 id) ──
  {
    const U = T, td = '2026-12-02', bk = { people: [{ id: 'p1', name: '가온', email: 'ga@example.com' }, { id: 'p2', name: '나래', email: 'NA@example.com' }, { id: 'p3', name: '다솜' }, { id: 'p4', name: '라온', email: 'ra@example.com', del: 1 }] };
    sc.eq('(⑨-3b) 읽는 분 이메일 = 고른 사람 중 이메일 있고 안 지운 분(작은 글자 — 로그인 이메일과 같은 꼴) · 차례 · 모르는 id 무시', U.chmOf(bk, ['p2', 'p1', 'p3', 'p4', 'zz']), ['ga@example.com', 'na@example.com']);
    sc.eq('(⑨-3b) 남기는 첫 주 = 이번 주 포함 12주(12/2 → 9/13 주일) · id 는 안전한 글자만', [U.chKeepFrom(td), U.chCopyId({ id: 'a/b.c' })], ['2026-09-13', 'r_a_b_c']);
    const rep = (id, wk, u) => ({ id, status: 'submitted', week: wk, meeting_date: wk, updated_at: u, author_name: '가온', details: { texts: { adults: '글' } } });
    const L = [rep('n1', '2026-11-29', 'u2'), rep('n2', '2026-11-22', 'u1'), rep('n3', '2026-11-15', 'u1'), Object.assign(rep('d1', '2026-11-29', 'u1'), { status: 'draft' })];
    const C = [{ id: 'r_n1', week: '2026-11-29', u: 'u1' }, { id: 'r_n2', week: '2026-11-22', u: 'u1' }, { id: 'r_g1', week: '2026-11-08', u: 'u1' }, { id: 'r_o1', week: '2026-10-25', u: 'u1' }, { id: 'r_old', week: '2026-08-30', u: 'u1' }, { id: 'hand', week: '', u: '' }];
    const pl = U.chCopyPlan(L, C, td, '2026-10-11');
    sc.eq('(⑨-3b) 맞추기: 고쳐진 원본(n1) · 새 보고(n3)만 씀 · 같은 것(n2) · 제출 안 된 것 ✗ · 12주 지난 것 지움 · 기간 안에서 사라진 원본(g1 · o1) 지움 · hand 는 따로',
      [pl.put.map(r => r.id), pl.del.sort(), pl.held], [['n1', 'n3'], ['r_g1', 'r_o1', 'r_old'], 0]);
    const many = C.concat([1, 2, 3].map(i => ({ id: 'r_x' + i, week: '2026-11-01', u: 'u' })));
    sc.eq('(⑨-3b) 바깥 자료로 지우기 상한: 사라진 것이 3개 넘거나 받은 목록이 비면 지우지 않음(12주 지난 것만) · 기간 밖(8주 전보다 옛) 사본은 남김',
      [U.chCopyPlan(L, many, td, '2026-10-11').del, U.chCopyPlan(L, many, td, '2026-10-11').held, U.chCopyPlan([], C, td, '2026-10-11').del, U.chCopyPlan(L, [{ id: 'r_k', week: '2026-09-20', u: 'u' }], td, '2026-10-11').del], [['r_old'], 5, ['r_old'], []]);
    const f = U.chFromCopies([{ id: 'r_a', j: JSON.stringify(rep('a', '2026-11-29', 'u')), week: '2026-11-29', at: 5 }, { id: 'r_b', j: '{깨짐', week: '2026-11-29', at: 9 }, { id: 'r_c', j: JSON.stringify(rep('c', '2026-08-30', 'u')), week: '2026-08-30', at: 3 }, { id: 'hand', j: '[{"id":1}]', at: 7 }], td);
    sc.eq('(⑨-3b) 사본 읽기: 깨진 글 · 12주 지난 것 빼고 · hand 는 목록 · 갱신 때 = 읽은 것 중 가장 늦은 때', [f.reps.map(r => r.id), f.hand.length, f.at], [['a'], 1, 7]);
    sc.eq('(⑨-3b) 자리: 고른 분(chp)은 문서 맨 위 · 이메일(chm)은 cloudSave 가 책에서 · 목록 받기 전엔 chm 안 건드림 · 교역자는 chm 에 든 분만 사본(chCopyCan) · 화면 사본 띠 · 사본에선 이어받았음 단추 없음 · 메뉴 개발(HB 만)',
      [/FB\.chp = d\.exists && Array\.isArray\(d\.data\(\)\.chp\)/.test(HTML), /if \(Array\.isArray\(FB\.chp\)\) data\.chm = chmOf\(S\.book, FB\.chp\);/.test(HTML), /FB\.chIn = !!\(d\.exists && FB\.user && \(d\.data\(\)\.chm \|\| \[\]\)\.includes\(FB\.user\.email\)\)/.test(HTML),
        /\(FB\.role === 'staff' && !!FB\.chIn\)/.test(HTML), /업데이트 멈춤<\/b> · \$\{esc\(gsAgoU\(cp\.at\)\)\}/.test(HTML), /\$\{ok \? `<button class="btn" data-act="chdone"/.test(HTML), /own \? dv\('chpopen', 'eye', '부산 보고 볼 분'/.test(HTML)], [true, true, true, true, true, true, true]);
    const RU = fs.readFileSync(path.join(__dirname, 'rules', 'rota.rules'), 'utf8');
    sc.eq('(⑨-3b) 규칙: chr 은 HB · chm 에 든 분만 읽고 쓰고 지움 · 정한 칸(j · week · u · at)만 · 글 크기 상한', [/function inCh\(\)/.test(RU), /match \/chr\/\{id\} \{\n\s+allow read, delete: if isOwner\(\) \|\| inCh\(\);/.test(RU), /hasOnly\(\['j', 'week', 'u', 'at'\]\)/.test(RU), /j\.size\(\) <= 200000/.test(RU)], [true, true, true, true]);
  }
  sc.eq('(1202-C) 자리 — 교회 타일을 누르면 전체 페이지(로그인 전이면 코드 로그인 판) · 메뉴 계정 \'교회 로그아웃\' · 교역자도 누름 · 앱 로그아웃 때 함께',
    [/if \(t\.st === 'ch'\) \{ openPane\(\{ kind: 'mat', id,/.test(HTML), /if \(t && t\.st === 'ch'\) return paneCh\(P, t\);/.test(HTML), /chLoginHtml\(\)/.test(ui), /\$\{chAcctBtn\(\)\}<button class="btn ghost" data-act="logout">/.test(HTML),
      /STAFF_ACTS = new Set\(\['nobopen', 'chout'/.test(HTML), /async function fbLogout\(\)[^\n]*chOut\(true\)/.test(HTML), /data-act="chdone"/.test(ui) && /data-act="chundo"/.test(ui)], [true, true, true, true, true, true, true]);
  sc.eq('(1202-C) 시험 자료는 지어낸 것 — 가짜 uuid(00000000-0000-4000-…)만', [JSON.stringify(FX).match(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/g).every(x => x.startsWith('00000000-0000-4000-'))], [true]);
}
// (⑨-4) 셀 케어 연결(HB 12/2): 부산 셀 보고 · 성도 동정 — 읽기만 · 같은 교회 로그인 · 주 = 월요일 시작 · 본인만 보는 사본 12주.
//   응답 꼴 = 셀 케어 담당자가 준 시험 자료(tests/fixtures/cellcare-busan-sample.json — 사람 · 셀 · 내용 모두 지어낸 것, 12/2) 그대로 읽어 본다
{
  const c3 = { console, Math, JSON, Number, Object, Array, String, Date, Map, Set, isNaN }; vm.createContext(c3);
  vm.runInContext(m[1] + ';this.T = { CH_FNS, chErr, monOf, ccRange, ccReport, ccWeeks, ccNote, ccNoteWeeks, ccFace, ccKeepFrom, ccCopyPlan, ccFromCopies, ccDemo, mtFace, mtTile, CC_J_MAX };', c3);
  const T = c3.T, J = x => JSON.parse(JSON.stringify(x)), FX = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures', 'cellcare-busan-sample.json'), 'utf8'));
  const R = FX.busan_cell_reports.result, N = FX.busan_pastoral_notes.result, E = FX['오류_예시'];
  sc.eq('(⑨-4) 부르는 함수 = 교회 표(CH_FNS)에 셀 케어 둘만 더함 · 오류: 부산 담당 밖(P0001 forbidden) · 로그인 안 함(42501 permission denied for function)',
    [T.CH_FNS.includes('busan_cell_reports'), T.CH_FNS.includes('busan_pastoral_notes'), T.CH_FNS.length, T.chErr(E['부산_담당이_아닐_때'], 'call').k, T.chErr({ code: '42501', message: 'permission denied for function busan_cell_reports' }, 'call').k],
    [true, true, 7, 'forbidden', 'expired']);
  sc.eq('(⑨-4) 셀 케어의 주 = 월요일 시작(교회 보고서는 주일) · 읽을 범위 = 이번 주(월 ~ 일)까지 열두 주(1202-U ⑤ 물음 7 — 8 → 12)',
    [T.monOf('2026-11-29'), T.monOf('2026-11-30'), T.monOf('2026-12-02'), J(T.ccRange('2026-12-02')), J(T.ccRange('2026-12-02', 8))], ['2026-11-23', '2026-11-30', '2026-11-30', { p_since: '2026-09-14', p_until: '2026-12-06' }, { p_since: '2026-10-12', p_until: '2026-12-06' }]);
  const draft = Object.assign({}, R[0], { id: 'dx', status: 'draft' }), rr = Object.assign({}, R[0], { id: 'rq', cell_name: '부산 가나셀', status: 'revision_requested', review_status: 'zz', week_start: '2026-11-16' });
  const W = T.ccWeeks(R.concat([draft, rr, null, { id: 'nw', status: 'submitted' }]));
  sc.eq('(⑨-4) 셀 보고 주 묶기 — 새 주 먼저 · 주 안은 셀 이름순 · 작성 중 · 주 없는 줄 버림 · 수정 요청은 받음(화면 이름 그대로, 모르는 확인 값은 글 그대로)',
    J([W.map(w => [w.week, w.reps.map(r => r.cell)]), W[1].reps[0].stl, W[1].reps[0].rvl]), [[['2026-11-23', ['부산 서면셀', '부산 해운대셀']], ['2026-11-16', ['부산 가나셀']]], '수정 요청', 'zz']);
  const h = W[0].reps[1], s = W[0].reps[0];
  sc.eq('(⑨-4) 셀 보고 한 편 — 상태 화면 이름 · 모임 날 · 시각 · 장소 · 출석 수(참석 · 결석 + 까닭) · 셀원 소식 = 교역자 관심 필요 먼저 · 구분 화면 이름 · 관계 · 제출 시각 한국 날짜',
    J([h.stl, h.rvl, h.held, h.date, h.time, h.place, h.nP, h.nA, h.att.find(a => a.st === 'absent').why, h.notes.map(c => [c.name, c.cats, c.rel, c.hot]), h.hot, h.grace.slice(0, 5), h.sAt, h.edited]),
    ['제출 완료', '확인 전', true, '2026-11-27', '20:00', '셀리더 댁', 2, 1, '출장', [['김예시', ['건강', '가정'], '김어머님(부모)', true], ['이샘플', ['직장 / 학업'], '', false]], 1, '로마서 8', '2026-11-28', false]);
  sc.eq('(⑨-4) 모이지 못한 셀 — 까닭 · 은혜 나눔 없음 표시 · 확인 완료 날 한국 날짜 · 출석 · 소식 비어 있음',
    J([s.held, s.cancel, s.graceNone, s.grace, s.rvl, s.rAt, s.att.length, s.notes.length]), [false, '셀리더 가족 행사로 모이지 못했습니다.', true, '', '확인 완료', '2026-11-30', 0, 0]);
  const NW = T.ccNoteWeeks(N.concat([{ id: 'x' }, null, { id: 'y', met_on: '2026-11-25', person_name: '가상', category: 'zz', visit_method: null, content: 'c', needs_pastor: false }]));
  const n1 = NW[0].notes.find(n => n.id.endsWith('601')), n2 = NW[1].notes[0];
  sc.eq('(⑨-4) 성도 동정 — 주 = 만난 날의 월요일 주 · 새 주 먼저 · 주 안은 만난 날 늦은 것 먼저 · 만난 날 없는 줄 버림 · 구분 · 방법 화면 이름(모르는 값은 글 그대로 · 빈 방법은 비움) · 확인한 분 · 때(UTC → 한국)',
    J([NW.map(w => [w.week, w.notes.map(n => n.id.slice(-3))]), [n1.cat, n1.how, n1.hot, n1.by], [n2.cat, n2.how, n2.hot, n2.ack, n2.ackAt], NW[0].notes.find(n => n.id === 'y').cat, NW[0].notes.find(n => n.id === 'y').how]),
    [[['2026-11-23', ['601', 'y']], ['2026-11-16', ['602']]], ['건강', '대면 심방', false, '박예시'], ['가정', '전화 심방', true, '담임 목사님', '2026-11-24'], 'zz', '']);
  // ── 타일 얼굴 ──
  const tl = id => T.mtTile(id), okc = { st: 'ok', rep: T.ccWeeks(R), notes: T.ccNoteWeeks(N) };
  const fc = T.ccFace(tl('cellr'), okc, '2026-11-25'), fc2 = T.ccFace(tl('cellr'), okc, '2026-12-02'), fn = T.ccFace(tl('news'), okc, '2026-12-02');
  sc.eq('(⑨-4) 셀 보고 타일 — 이번 주 셀 수 · 교역자 관심 필요(경고 알약 · 배지 · 이름) · 모임 · 못 모임 · 참석 · 지난 주면 날짜',
    J([fc.chip, fc.warn, fc.head, fc.title, fc.sub, fc.foot, fc.badge, fc.pill, fc2.head]),
    ['관심 1', true, '이번 주 셀 보고 2셀', '부산 서면셀 · 부산 해운대셀', '모임 1 · 못 모임 1 · 참석 2', '11/29 제출', 1, '11/22 2셀', '11/22 주간 셀 보고 2셀']);
  const need = T.ccFace(tl('news'), { st: 'ok', notes: T.ccNoteWeeks(N.concat([Object.assign({}, N[1], { id: 'q', met_on: '2026-11-30', acknowledged_name: null, acknowledged_at: null })])) }, '2026-12-02');
  sc.eq('(⑨-4) 성도 동정 타일 — 맨 위 = 가장 최근 동정(만난 날 · 방법 · 이름 · 구분) · 목사님 확인 필요인데 아직 확인 전이면 경고 알약 · 배지(확인된 것은 안 셈)',
    J([fn.chip, !!fn.warn, fn.head, fn.title, fn.foot, fn.badge === undefined, fn.pill, need.chip, need.warn, need.badge]), ['3일 전', false, '11/29 · 대면 심방', '최예시 · 건강', '동정 2건', true, '11/29 최예시', '확인 필요 1', true, 1]);
  sc.eq('(⑨-4) 로그인 전 = 로그인 자리(같은 계정 안내) · 읽는 중 · 오류 첫 줄 · 비었을 때 · mtFace 가 cc 타일을 ccFace 로',
    J([T.ccFace(tl('news'), { st: 'out' }).state, T.ccFace(tl('news'), { st: 'out' }).foot, T.ccFace(tl('cellr'), { st: 'busy' }).title, T.ccFace(tl('cellr'), { st: 'err', err: '부산 담당 교역자만 볼 수 있습니다\n셀 케어에서 허락한 분만 열립니다' }).title,
      T.ccFace(tl('cellr'), { st: 'ok', rep: [] }).title, T.ccFace(tl('news'), { st: 'ok', notes: [] }).title, T.mtFace(tl('cellr'), { cc: okc, today: '2026-11-25' }).chip, tl('cellr').st, tl('news').st]),
    ['login', '셀 케어와 같은 계정 · 6자리 코드', '셀 케어를 읽는 중입니다', '부산 담당 교역자만 볼 수 있습니다', '최근 12주 부산 셀 보고가 없습니다', '최근 12주 부산 성도 동정이 없습니다', '관심 1', 'cc', 'cc']);
  // ── 본인만 보는 사본 ──
  const td = '2026-12-02', rg = T.ccRange(td), wkj = (list, w) => JSON.stringify(list.filter(x => x.week_start === w));
  const rep = (id, w, u) => Object.assign({}, R[0], { id, week_start: w, updated_at: u || 'u1' });
  const L = [rep('a', '2026-11-30'), rep('b', '2026-11-23'), rep('c', '2026-11-16', 'u2')];
  const C = [{ id: 'c_2026-11-23', k: 'c', week: '2026-11-23', j: wkj(L, '2026-11-23') }, { id: 'c_2026-11-16', k: 'c', week: '2026-11-16', j: wkj([rep('c', '2026-11-16', 'u1')], '2026-11-16') },
    { id: 'c_2026-11-02', k: 'c', week: '2026-11-02', j: '[]' }, { id: 'c_2026-08-31', k: 'c', week: '2026-08-31', j: '[]' }, { id: 'n_2026-11-02', k: 'n', week: '2026-11-02', j: '[]' }];
  const pl = T.ccCopyPlan('c', L, C, td, rg);
  sc.eq('(⑨-4) 사본 맞추기 — 새 주(a) · 고쳐진 원본(c)만 씀 · 같은 주(b) ✗ · 12주 지난 것 지움 · 받은 기간 안에서 통째로 사라진 주 지움 · 다른 갈래(n) 건드리지 않음',
    J([pl.put.map(x => x.id), pl.del.sort(), pl.held, JSON.parse(pl.put[0].j).map(x => x.id)]), [['c_2026-11-16', 'c_2026-11-30'], ['c_2026-08-31', 'c_2026-11-02'], 0, ['c']]);
  const many = C.concat(['2026-10-19', '2026-10-26', '2026-11-09'].map(w => ({ id: 'c_' + w, k: 'c', week: w, j: '[]' })));
  sc.eq('(⑨-4) 바깥 자료로 지우기 상한 — 사라진 주가 3개 넘거나 받은 것이 비면 지우지 않음(12주 지난 것만) · 기간 밖(8주 전보다 옛) 사본은 남김 · 너무 큰 주는 쓰지 않음',
    J([T.ccCopyPlan('c', L, many, td, rg).del, T.ccCopyPlan('c', L, many, td, rg).held, T.ccCopyPlan('c', [], C, td, rg).del, T.ccCopyPlan('c', L, [{ id: 'c_2026-09-21', k: 'c', week: '2026-09-21', j: '[]' }], td, T.ccRange(td, 8)).del,
      T.ccCopyPlan('c', [Object.assign(rep('big', '2026-11-30'), { grace_notes: 'x'.repeat(T.CC_J_MAX) })], [], td, rg).put.length]),
    [['c_2026-08-31'], 4, ['c_2026-08-31'], [], 0]);
  const pn = T.ccCopyPlan('n', N, [], '2026-11-30', T.ccRange('2026-11-30'));
  sc.eq('(⑨-4) 동정 사본은 만난 날의 월요일 주마다 한 장', J(pn.put.map(x => [x.id, JSON.parse(x.j).length])), [['n_2026-11-16', 1], ['n_2026-11-23', 1]]);
  const f = T.ccFromCopies([{ id: 'c_2026-11-23', k: 'c', week: '2026-11-23', j: JSON.stringify(R), at: 5 }, { id: 'n_2026-11-23', k: 'n', week: '2026-11-23', j: JSON.stringify(N), at: 9 }, { id: 'c_x', k: 'c', week: '2026-11-16', j: '{깨짐', at: 99 },
    { id: 'c_old', k: 'c', week: '2026-08-31', j: JSON.stringify(R), at: 99 }, { id: 'z', k: 'z', week: '2026-11-23', j: '[]', at: 99 }], td);
  sc.eq('(⑨-4) 사본 읽기 — 깨진 글 · 12주 지난 것 · 모르는 갈래 빼고 · 갱신 때 = 읽은 것 중 가장 늦은 때', [f.rep.length, f.notes.length, f.at], [2, 2, 9]);
  // 미리보기 자료도 셀 케어 시험 자료와 같은 꼴
  const D = T.ccDemo(td), ks = o => Object.keys(o).sort().join(',');
  sc.eq('(⑨-4) 미리보기 자료(ccDemo) = 시험 자료와 같은 칸 이름(셀 보고 · 출석 · 셀원 소식 · 동정) · 읽으면 셋째 주까지 · 관심 필요 · 수정 요청 하나씩',
    [ks(D.reports[0]) === ks(R[0]), ks(D.reports[0].attendance[0]) === ks(R[0].attendance[0]), ks(D.reports[0].care_notes[0]) === ks(R[0].care_notes[0]), ks(D.notes[0]) === ks(N[0]),
      T.ccWeeks(D.reports).length, T.ccWeeks(D.reports)[0].reps.reduce((a, r) => a + r.hot, 0), D.reports.filter(r => r.status === 'revision_requested').length, T.ccNoteWeeks(D.notes).length], [true, true, true, true, 3, 1, 1, 2]);
  // ── 지키는 것(코드 자리) ──
  const strip = x => x.replace(/\/\/[^\n]*|\/\*[\s\S]*?\*\//g, '');
  const ui = HTML.slice(HTML.indexOf('/* ---- 셀 케어 연결 화면 (1130 ⑨-4'), HTML.indexOf('/* ---- 출석 현황 전체 페이지'));
  sc.eq('(⑨-4) 부르기는 chRpc 한 곳(셀 케어 두 함수 · 범위 ccRange) · 표 · 테이블 직접 읽기 없음 · 셀 케어에 쓰는 함수 없음 · 로그인은 교회 연결 것(chClient — 새 createClient 없음)',
    [/chRpc\('busan_cell_reports', rg\), chRpc\('busan_pastoral_notes', rg\)/.test(ui), /\.from\(|createClient|signInWithOtp|storageKey/.test(strip(ui)), (strip(HTML).match(/createClient\(/g) || []).length, /await (chWait\()?chClient\(\)/.test(ui)], [true, false, 1, true]);
  sc.eq('(⑨-4) 사본은 내 칸에만(rota/{팀}/cc/{내 uid}/d — ccCol 한 곳) · set 은 ccCol().doc 로만 · update 없음 · 이 기기 저장 없음 · 지우기 통째는 forbidden 일 때만',
    [(strip(ui).match(/FB\.db\.collection\(/g) || []).length, /function ccCol\(\) \{ return FB\.db\.collection\('rota'\)\.doc\(FB\.team\)\.collection\('cc'\)\.doc\(FB\.user\.uid\)\.collection\('d'\); \}/.test(ui),
      (strip(ui).match(/\.set\(/g) || []).length === (strip(ui).match(/b\.set\(ccCol\(\)\.doc\(/g) || []).length, /\.update\(|localStorage|lsSet\(/.test(strip(ui)), (strip(ui).match(/ccCopyWipe\(\);/g) || []).length, /if \(x\.k === 'forbidden'\) \{ Object\.assign\(CC, \{ rep: null, notes: null \}\); ccCopyWipe\(\); \}/.test(ui)],
    [1, true, true, false, 1, true]);
  sc.eq('(⑨-4) 자리 — 타일 → 전체 페이지(paneCc) · 사역 자료를 열 때 읽기 · 교회 로그아웃 때 함께 비움 · 로그인하면 함께 읽음 · 주 넘기기 · 밀기 · ← → 같은 길 · 성도(serve) · 손님은 안 읽음',
    [/if \(t\.st === 'cc'\) \{ ccLoad\(false\); return openPane\(/.test(HTML), /if \(t && t\.st === 'cc'\) return paneCc\(P, t\);/.test(HTML), /chLoad\(false\); ccLoad\(false\);/.test(HTML), /ccReset\(\);/.test(HTML.slice(HTML.indexOf('async function chOut('))),
      /ccLoad\(true\); await chLoad\(true\);/.test(HTML), /\['wrep', 'cellr', 'news'\]\.includes\(P\.id\)/.test(HTML), /if \(isServe\(\) \|\| FB\.role === 'guest'\) return;/.test(ui)], [true, true, true, true, true, true, true]);
  const RU = fs.readFileSync(path.join(__dirname, 'rules', 'rota.rules'), 'utf8');
  sc.eq('(⑨-4) 규칙 — cc 는 그 칸 주인(sid = 로그인 uid)만 · 팀일 때 읽고 쓰기 · 정한 칸(j · week · k · at)만 · 글 크기 상한 ≥ 앱 상한',
    [/match \/cc\/\{sid\}\/d\/\{id\} \{\n\s+allow read: if signedIn\(\) && request\.auth\.uid == sid && \(isOwner\(\) \|\| isMember\(\)\);/.test(RU), /hasOnly\(\['j', 'week', 'k', 'at'\]\)/.test(RU), +(RU.match(/j\.size\(\) <= (\d+) && request\.resource\.data\.week is string && request\.resource\.data\.k/) || [])[1] >= T.CC_J_MAX], [true, true, true]);
  sc.eq('(⑨-4) 시험 자료는 지어낸 것 — 가짜 uuid(00000000-0000-4000-…)만', [JSON.stringify(FX).match(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/g).every(x => x.startsWith('00000000-0000-4000-'))], [true]);
}

// (1202) A나 — 금요기도회 · 기도인도(첫째 금요일 AWAKE 만) · 관리자만 보이는 단추 · 내 일정 알약은 교역자만 · 아이콘
{
  sc.eq('(1202-2) 첫째 금요일(AWAKE)만 금요기도회 · 기도인도 — 둘째 · 셋째 · 마지막 금요일 · 금요 아닌 날은 그대로',
    [A.friWord('2026-12-04'), A.friWord('2026-12-11'), A.friWord('2026-11-27'), A.friPray('2026-12-03'), A.roleWord('preach', 'fri', '2026-12-04'), A.roleWord('preach', 'fri', '2026-12-11'), A.roleWord('offer', 'fri', '2026-12-04'), A.roleWord('preach', 'sun1', '2026-12-06')],
    ['금요기도회', '금요예배', '금요예배', false, '기도인도', '설교', '헌금인도', '설교']);
  sc.eq('(1202-1 · 5 · 3) 분당 특별예배 더하기는 HB(owner)만 · 점선(todo) · 내 일정 알약은 교역자만(성도 인도자 · 담임 · 초청 뺌)',
    [/function isOwner\(\) \{ return FB\.role === 'owner'; \}/.test(HTML), /own && isOwner\(\) \? `<p style="margin:6px 0 0"><button class="txtbtn" data-act="specnew"/.test(HTML), /칸을 누르면 사람을 고릅니다/.test(HTML), /ps\.filter\(p => !p\.kind \|\| p\.id === self\)\.map\(p => `<button class="tg sm" data-me=/.test(HTML)],
    [true, true, false, true]);
}
// (1202-U ③) 사역 자료 카드 줄 (HB 12/2 A가 9 · 10 · 11 · 13 · 14) — 지어낸 이름 · 가짜 id 만
{
  const c5 = { console, Math, JSON, Number, Object, Array, String, Date, Map, Set, isNaN }; vm.createContext(c5);
  vm.runInContext(m[1] + ';this.T = { mtFace, mtTile, mtSheetModel, mtPack, mtUnpack, mtDemo, mtVerseRef, agoLabel, CC_STAFF_CELLS, ccCellKey, ccLeader, ccCellTag, ccWeeks, ccNoteWeeks, ccFace, chWeeks, chFace };', c5);
  const T = c5.T, J = x => JSON.parse(JSON.stringify(x)), tl = id => T.mtTile(id);
  // 9-2 공과 본문 = 암송 구절 칸의 성경 자리만(시트에 '본문' 칸은 없음 — 12/2 열어 봄). 못 찾으면 첫 줄을 짧게
  sc.eq('(1202-U ③) 9-2 암송 구절 글 → 성경 자리: 장 · 절 꼴 · 콜론 꼴 · 대괄호 · 끝에 붙은 것 · 범위 · 없으면 첫 줄 · 빈칸',
    ['마태복음2장 11절', '에베소서 4:14\n이는 우리가 이제부터', '[요1:14] 말씀이 육신이 되어', '다 하나님의 영광을 위하여 하라 [고전10:31]', '아버지의 뜻이 아니니라 \n마18:14', '[눅13:18-19]\n18 그러므로',
      '로마서 8장16절', '누가복음 1장 31~33절', '시편 23편 말씀을 나눔\n둘째 줄', '', null].map(T.mtVerseRef),
    ['마태복음2장 11절', '에베소서 4:14', '요1:14', '고전10:31', '마18:14', '눅13:18-19', '로마서 8장16절', '누가복음 1장 31~33절', '시편 23편 말씀을 나눔', '', '']);
  const pk = k => T.mtUnpack(J(T.mtPack(k, T.mtSheetModel(T.mtDemo(k), k === 'myouth' ? 'youth' : 'newf', 'x'), 3)));
  const F = (id, o) => T.mtFace(tl(id), Object.assign({ today: '2026-12-02', owner: true, files: [] }, o));
  const fy = F('myouth', { data: { myouth: pk('myouth') } }), fn = F('mnewf', { data: { mnewf: pk('mnewf') } });
  sc.eq('(1202-U ③) 9 중고등부 카드: 셋째 줄 = 출석 학생 수 · 이름 모두(교사 이름 ✗) · 넷째 줄 = 공과 본문(편 수 ✗)', J([fy.head, fy.title, fy.sub, fy.foot]), ['11/22 공과', '3과 왕께 드리는 경배', '2명 · 다은, 시우', '마태복음 2:11']);
  sc.eq('(1202-U ③) 10 새가족 교육 카드: 셋째 줄 = 작성 성도 · 인도 교역자 · 넷째 줄 = 진도 값(편 수 ✗)', J([fn.head, fn.title, fn.sub, fn.foot]), ['11/22 교육', '나래', '하람 집사 · 가온 목사', '수료']);
  const one = T.mtUnpack(J(T.mtPack('myouth', T.mtSheetModel([['공과 날짜', '출석 학생', '오늘 나간 진도', '작성자 이름'], ['11. 29', '', '4과', '새봄']], 'youth', 'x'), 3)));
  sc.eq('(1202-U ③) 9 출석 학생 칸이 비면 셋째 줄 비움 · 암송 칸이 없으면 넷째 줄 비움', J([F('myouth', { data: { myouth: one } }).sub, F('myouth', { data: { myouth: one } }).foot]), ['', '']);
  // 11 주간 보고 카드 — 교회 시험 자료
  const CF = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures', 'church-busan-sample.json'), 'utf8')), CR = CF.busan_reports.result;
  const fw = T.chFace(tl('wrep'), { st: 'ok', weeks: T.chWeeks(CR) }, null, '2026-12-02');
  const noDir = T.chFace(tl('wrep'), { st: 'ok', weeks: T.chWeeks([Object.assign({}, CR[0], { details: Object.assign({}, CR[0].details, { texts: { youth: '여섯 명.' } }) })]) }, null, '2026-12-02');
  sc.eq('(1202-U ③) 11 주간 보고 카드: 셋째 줄 = 사역 방향 글만(줄바꿈은 빈칸 — 한 줄 · 넘치면 … 은 화면) · 넷째 줄 = 제출일 M/D 제출(한국 날짜) · 사역 방향이 없으면 비움',
    J([fw.title, fw.sub, fw.foot, noDir.sub, noDir.foot]), ['박예시 · 제출', '연말 행사 준비로 셀 리더 모임을 따로 가졌습니다. 12월 둘째 주까지 성탄 예배 순서를 확정하기로 했습니다.', '11/30 제출', '', '11/30 제출']);
  sc.eq('(1202-U ③) 11 셋째 줄 칸(.ts)은 한 줄 · 넘치면 … (화면)', [/\.mtile \.ts\{[^}]*white-space:nowrap;overflow:hidden;text-overflow:ellipsis/.test(HTML)], [true]);
  // 13 셀리더 규칙 — 한 곳(core). 교역자가 맡는 셀(HB: 남장년2)은 '교역자'
  sc.eq('(1202-U ③) 셀리더 규칙: 셀 이름 맞추기(빈칸 · 앞 부산 · 끝 셀 걷음) · 남장년2 = 교역자(리더 이름이 와도) · 그 밖은 받은 이름 · 이름 모르면 셀 이름 그대로',
    [T.CC_STAFF_CELLS.join(), ['남장년2', '부산 남장년 2 셀', '남장년2셀', '남장년1', '청년2'].map(T.ccCellKey), T.ccLeader('남장년2', '한가상'), T.ccLeader('부산 남장년2셀', ''), T.ccLeader('청년1', ' 한가상 '), T.ccLeader('청년1', ''),
      T.ccCellTag('남장년2', ''), T.ccCellTag('청년1', '한가상'), T.ccCellTag('부산 해운대셀', ''), T.ccCellTag('', '')],
    ['남장년2', ['남장년2', '남장년2', '남장년2', '남장년1', '청년2'], '교역자', '교역자', '한가상', '', '교역자 셀', '한가상 셀', '부산 해운대셀', '셀']);
  const XF = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures', 'cellcare-busan-sample.json'), 'utf8')), R = XF.busan_cell_reports.result, N = XF.busan_pastoral_notes.result;
  const st = Object.assign({}, R[1], { id: 'st', cell_name: '부산 남장년2셀', submitted_at: '2026-11-29T16:30:00.000+00:00', review_status: 'pending' }), dup = Object.assign({}, R[0], { id: 'dp', status: 'revision_requested', submitted_at: '2026-11-25T01:00:00.000+00:00' });
  const fc = T.ccFace(tl('cellr'), { st: 'ok', rep: T.ccWeeks(R.concat([st, dup])) }, '2026-11-25'), f0 = T.ccFace(tl('cellr'), { st: 'ok', rep: T.ccWeeks(R) }, '2026-11-25');
  sc.eq('(1202-U ③) 13 셀 보고 카드: 첫 줄 n곳 = 보고를 낸 셀 수(같은 셀 두 편은 하나) · 큰 글 = 낸 셀만 리더 셀(남장년2 = 교역자 셀 · 리더 이름을 모르면 셀 이름) · 넷째 줄 = 가장 늦은 제출일 M/D 제출(한국 날짜)',
    J([fc.head, fc.title, fc.foot, fc.pill, f0.head, f0.title, f0.foot, f0.chip, f0.badge]),
    ['이번 주 셀 보고 3셀', '교역자 셀 · 부산 서면셀 · 부산 해운대셀', '11/30 제출', '11/22 3셀', '이번 주 셀 보고 2셀', '부산 서면셀 · 부산 해운대셀', '11/29 제출', '관심 1', 1]);
  // 14 성도 동정 카드 우상단 = 며칠 전
  sc.eq('(1202-U ③) 14 며칠 전: 오늘 · 14일까지 N일 전 · 15일부터 M주 전 · 12주부터 P달 전 · 앞날 · 모름은 날짜 그대로 · 비면 비움',
    [['2026-12-02', '2026-12-01', '2026-11-18', '2026-11-17', '2026-09-10', '2026-09-09', '2026-06-02', '2025-11-02', '2026-12-05', ''].map(d => T.agoLabel(d, '2026-12-02')), T.agoLabel('2026-11-29', '')],
    [['오늘', '1일 전', '14일 전', '2주 전', '11주 전', '2달 전', '6달 전', '13달 전', '12/5', ''], '11/29']);
  const fnw = T.ccFace(tl('news'), { st: 'ok', notes: T.ccNoteWeeks(N) }, '2026-12-02'), need = T.ccFace(tl('news'), { st: 'ok', notes: T.ccNoteWeeks(N.concat([Object.assign({}, N[1], { id: 'q', met_on: '2026-11-30', acknowledged_name: null, acknowledged_at: null })])) }, '2026-12-02');
  sc.eq('(1202-U ③) 14 성도 동정 카드: 우상단 = 가장 최근 동정이 며칠 전(MM/DD ✗) · 목사님 확인 필요가 남았으면 그 알림이 먼저',
    J([fnw.chip, !!fnw.warn, fnw.head, need.chip, need.warn]), ['3일 전', false, '11/29 · 대면 심방', '확인 필요 1', true]);
  sc.eq('(1202-U ③) 셀 케어 · 교회에 쓰는 것 없음 · 책 쓰는 칸 그대로 · 셀리더 이름 칸을 짐작해 읽지 않음',
    [/WRITE_FIELD = 'b18';/.test(HTML), /leader_name|cell_leader|leader:\s*chText\(r\./.test(m[1])], [true, false]);
}
// (1202-U ⑤) 보고 화면 구현(HB 12/2 — 일곱 물음 추천대로 + A 확인 상태 빼기 + B 셀리더 임시 이름). 이름은 모두 지어낸 것
{
  const c5 = { console, Math, JSON, Number, Object, Array, String, Date, Map, Set, isNaN }; vm.createContext(c5);
  vm.runInContext(m[1] + ';this.T = { CC_ORDER, CC_WEEKS, CC_KEEP_W, CC_STAFF_CELLS, ccWeeks, ccCellRank, ccCellName, ccAttLines, ccWeekSum, ccMissCells, ccNewsTabs, ccNoteWeeks, ccNeed, ccLeader, ccCellTag, cclClean, CCL_LEN, ccFace, ccRange, chMark, chNames, chLines, chView, chWeeks, chIsNone, mtTile };', c5);
  const T = c5.T, J = x => JSON.parse(JSON.stringify(x));
  const XF = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures', 'cellcare-busan-sample.json'), 'utf8')), R = XF.busan_cell_reports.result, N = XF.busan_pastoral_notes.result;
  const rc = (id, cell, more) => Object.assign({}, R[0], { id, cell_name: cell }, more || {});
  const W = T.ccWeeks([rc('a', '부산 여장년2셀'), rc('b', '부산 해운대셀'), rc('c', '청년2'), rc('d', '부산 남장년1셀'), rc('e', '부산 가나셀'), rc('f', '부산 청년1셀')]);
  sc.eq('(1202-U ⑤ 8-2-3) 셀 차례 = 청년1 → 청년2 → 남장년1 → 남장년2 → 여장년1 → 여장년2 · 그 밖의 셀은 뒤에 이름순 · 화면 이름 = 앞 부산 · 끝 셀 걷고 \' 셀\'',
    [T.CC_ORDER.join(), W[0].reps.map(r => r.cell), ['부산 청년1셀', '남장년2', '부산 해운대셀', '', null].map(T.ccCellName)],
    ['청년1,청년2,남장년1,남장년2,여장년1,여장년2', ['부산 청년1셀', '청년2', '부산 남장년1셀', '부산 여장년2셀', '부산 가나셀', '부산 해운대셀'], ['청년1 셀', '남장년2 셀', '해운대 셀', '셀', '셀']]);
  const at = T.ccWeeks([rc('x', '청년1', { attendance: [{ name: '가가', status: 'present' }, { name: '나나', status: 'absent', absence_reason: '출장' }, { name: '다다', status: 'unknown' }, { name: '라라', status: 'present' }, { name: '마마', status: 'absent' }, { name: '바바', status: 'zz' }] })])[0].reps[0];
  sc.eq('(1202-U ⑤ 8-2-4) 출석 세 줄 = 참석 N 이름 · 결석 N 이름(사유) · 미확인 N 이름 — 빈 줄은 뺌 · 모르는 상태는 미확인 줄에 그 글과 함께(짐작 ✗)',
    J([T.ccAttLines(at), T.ccAttLines({ att: [{ name: '가가', st: 'present' }] }).map(x => x.k), T.ccAttLines({}).length]),
    [[{ k: 'P', l: '참석', n: 2, who: [{ name: '가가', why: '' }, { name: '라라', why: '' }] }, { k: 'A', l: '결석', n: 2, who: [{ name: '나나', why: '출장' }, { name: '마마', why: '' }] },
      { k: 'U', l: '미확인', n: 2, who: [{ name: '다다', why: '' }, { name: '바바', why: 'zz' }] }], ['P'], 0]);
  const wk = T.ccWeeks(R.concat([rc('dup', '부산 해운대셀')]))[0].reps;
  sc.eq('(1202-U ⑤ 8-2-6 · 물음 5) 한 줄 요약 = 셀 수(같은 셀 두 편은 하나) · 모임 · 못 모임 · 참석 · 관심 필요 · 보고가 안 보이는 셀 = 여섯 셀 중 없는 것(남장년2 를 내면 빠짐)',
    J([T.ccWeekSum(wk), T.ccMissCells(wk), T.ccMissCells(T.ccWeeks([rc('m', '부산 남장년2셀'), rc('n', '청년1')])[0].reps), T.ccWeekSum([])]),
    [{ cells: 2, met: 2, miss: 1, nP: 4, hot: 2 }, T.CC_ORDER, ['청년2', '남장년1', '여장년1', '여장년2'], { cells: 0, met: 0, miss: 0, nP: 0, hot: 0 }]);
  // 성도 동정 — 12주 · '전체' 알약 · 확인 필요만
  const NW = T.ccNoteWeeks(N), tabs = T.ccNewsTabs(NW);
  sc.eq('(1202-U ⑤ 8-3 · 물음 6 · 7) 셀 보고 · 동정 모두 12주(이번 주 월요일 포함 — 12/2 기준 9/14 ~) · 동정 알약 = 맨 앞 전체(모든 건 · 주 수) + 동정이 있는 주만 · 없으면 알약 없음',
    J([T.CC_WEEKS, T.CC_KEEP_W, T.ccRange('2026-12-02').p_since, tabs.map(x => [x.week, x.notes.length]), tabs[0].all, tabs[0].n, T.ccNewsTabs([]).length]),
    [12, 12, '2026-09-14', [['all', 2], ['2026-11-29', 1], ['2026-11-22', 1]], true, 2, 0]);
  const unack = Object.assign({}, N[1], { id: 'q', met_on: '2026-11-30', acknowledged_name: null, acknowledged_at: null }), NW2 = T.ccNoteWeeks(N.concat([unack]));
  const fnw = T.ccFace(T.mtTile('news'), { st: 'ok', notes: NW2 }, '2026-12-02');
  sc.eq('(1202-U ⑤ A) 확인 상태는 빼고 \'필요\' 만 — 목사님 확인 필요 + 아직 확인 안 된 것만 셈 · 타일 알약 \'확인 필요 n\' (이미 확인된 것 ✗)',
    J([NW2.reduce((a, w) => a.concat(w.notes), []).map(n => [n.id.slice(-3), T.ccNeed(n)]), fnw.chip, fnw.badge, T.ccNeed(null)]),
    [[['q', true], ['601', false], ['602', false]], '확인 필요 1', 1, false]);
  // 셀리더 — 교역자 셀 > 셀 케어가 준 이름 > HB 임시 이름(ccl) > 셀 이름만
  const L = { '청년1': '한가상', '남장년2': '두가상' };
  sc.eq('(1202-U ⑤ B) 셀리더 차례: 교역자 셀(남장년2 — 임시 이름이 있어도) > 셀 케어가 준 이름 > HB 임시 이름(셀 키로 맞춤) > 없음(셀 이름 그대로)',
    [T.ccLeader('부산 남장년2셀', '', L), T.ccLeader('남장년2', '세가상', L), T.ccLeader('청년1', '세가상', L), T.ccLeader('부산 청년1셀', '', L), T.ccLeader('청년1 셀', ' ', L), T.ccLeader('청년2', '', L), T.ccLeader('청년1', '', null), T.ccLeader('청년1', ''),
      T.ccCellTag('부산 청년1셀', '', L), T.ccCellTag('부산 청년2셀', '', L), T.ccCellTag('남장년2', '', L)],
    ['교역자', '교역자', '세가상', '한가상', '한가상', '', '', '', '한가상 셀', '부산 청년2셀', '교역자 셀']);
  sc.eq('(1202-U ⑤ B) 임시 이름 다듬기 — 키 = 셀 키(부산 · 셀 · 빈칸 걷음) · 앞뒤 빈칸 · 20자 · 빈 것 · 교역자 셀 · 글 아닌 값 버림 · 30셀까지 · 모르는 꼴은 빈 것',
    J([T.cclClean({ '부산 청년1셀': '  한  가상 ', '청년2': '', '남장년2': '두가상', '여장년1': 'ㄱ'.repeat(30), '여장년2': 5, '': '가' }), T.cclClean(null), T.cclClean(['가']),
      Object.keys(T.cclClean(Object.fromEntries(Array.from({ length: 40 }, (_, i) => ['셀' + i + 'x', '가'])))).length]),
    [{ '청년1': '한 가상', '여장년1': 'ㄱ'.repeat(20) }, {}, {}, 30]);
  const fc = T.ccFace(T.mtTile('cellr'), { st: 'ok', rep: T.ccWeeks([rc('a', '부산 여장년1셀'), rc('b', '부산 청년1셀'), rc('c', '부산 남장년2셀')]), ccl: { '여장년1': '세가상' } }, '2026-11-25');
  sc.eq('(1202-U ⑤ B · 8-2-6) 셀 보고 타일도 셀 차례 · 임시 이름 · \'곳\' → \'셀\'', [fc.title, fc.head, fc.pill], ['부산 청년1셀 · 교역자 셀 · 세가상 셀', '이번 주 셀 보고 3셀', '11/22 3셀']);
  // 주간 보고 글 — 나온 분 · 부탁 문장 · 점 목록 · 적은 것 없음 · 숫자 한 줄
  const txt = '- 가온누 성도님 가정이 이사합니다.\n- 장누리 형제가 왔고 기뻐하는 학생이 있었습니다. 새가족 성도님 둘 · 중고등부 학생 · 우리 형제 · 어르신홍길동 성도님 · 다슬 자매.\n- 다음 교역자께서 전화로 안부를 여쭤 주시면 좋겠습니다. 다 같이 식사합니다.';
  sc.eq('(1202-U ⑤ 물음 1) 나온 분 = \'이름 + 성도님 · 형제 · 자매 · 학생 · 권사님 · 집사님\' 꼴만 · 이름 2 ~ 4자 · 앞이 한글이면 ✗ · 꾸미는 말(끝 는 · 은 · 한 …) · 부서 · 갈래 말 ✗ · 같은 이름 한 번',
    J([T.chNames(txt), T.chNames('도윤 권사님과 도윤 권사님, 라온 집사님. 갈 학생 · 바라던 학생 · 새로 오신 성도님 · 서준한 학생 · 하은 자매'), T.chNames(''), T.chNames(null)]),
    [['가온누', '장누리', '다슬'], ['도윤', '라온'], [], []]);   // '하은' 처럼 끝이 '은' 인 이름은 HB 규칙대로 못 찾는다(꾸미는 말과 못 가림 — 짐작 ✗)
  const mk = T.chMark('장누리 형제가 왔습니다. 다음 교역자께서 안부를 여쭤 주시면 좋겠습니다! 셀에서 반찬을 나눕니다\n연락이 있으면 좋겠습니다');
  sc.eq('(1202-U ⑤ 물음 3) 부탁 문장(~주시면 좋겠습니다 · 연락이 있으면 좋겠습니다 …) 한 문장만 칠함 · 이름 조각 따로 · 조각을 이으면 원래 글 그대로',
    J([mk.map(g => [g.x, g.ask, g.nm]), mk.map(g => g.x).join(''), T.chMark('').length, T.chMark('부탁드립니다').map(g => g.ask)]),
    [[['장누리', false, '장누리'], [' 형제가 왔습니다. ', false, ''], ['다음 교역자께서 안부를 여쭤 주시면 좋겠습니다!', true, ''], [' 셀에서 반찬을 나눕니다\n', false, ''], ['연락이 있으면 좋겠습니다', true, '']],
      '장누리 형제가 왔습니다. 다음 교역자께서 안부를 여쭤 주시면 좋겠습니다! 셀에서 반찬을 나눕니다\n연락이 있으면 좋겠습니다', 0, [true]]);
  sc.eq('(1202-U ⑤ 8-1) 줄 나누기 — 모든 줄이 - · • 로 시작하면 점 목록(표시 뗌) · 섞이면 문단 · 빈 줄 버림 · 없음 · - 만 적힌 칸 = 적은 것 없음',
    J([T.chLines('- 가\n\n• 나 '), T.chLines('가\n- 나'), T.chLines(''), ['없음', '없습니다.', ' - ', '해당 없음', '없음 — 다음 주', 'x'].map(T.chIsNone)]),
    [{ list: true, lines: ['가', '나'] }, { list: false, lines: ['가', '나'] }, { list: false, lines: [] }, [true, true, true, true, false, true]]);
  const CF = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures', 'church-busan-sample.json'), 'utf8')), CW = T.chWeeks(CF.busan_reports.result);
  const v0 = T.chView(CW[0].reps[0]), v1 = T.chView(Object.assign({}, CW[0].reps[0], { rows: CW[0].reps[0].rows.concat([{ k: 'others', l: '그 외', x: '없음' }]), cm: [{ x: '나래솔 학생 소식 고맙습니다.', re: [] }] }));
  sc.eq('(1202-U ⑤ 8-1) 주간 보고 한 편 — 사역 방향 · 묶음(부서 · 섬김 부서 · 기타) · 빈 칸 이름 한 줄 · 횟수는 숫자 한 줄(0 뺌) · 그 밖의 기타 사역 정보(횟수 빼고) · 나온 분은 코멘트 글까지',
    J([v0.dir.map(x => x.l), v0.groups.map(g => [g.name, g.rows.length]), v0.none, v0.nums, v0.info.map(x => x.l), v1.none, v1.names]),
    [['사역 방향'], [['부서', 4], ['섬김 부서', 5], ['기타', 2]], ['그 외'], [['기차', 2], ['택시', 1], ['식사', 3]], ['동행', '분당 출발', '부산 출발', '숙소', '토요일', '헌금'], ['그 외', '그 외'], ['나래솔']]);
  // ── 지키는 것(코드 자리) ──
  const strip = x => x.replace(/\/\/[^\n]*|\/\*[\s\S]*?\*\//g, '');
  const cc = HTML.slice(HTML.indexOf('function paneCc(P, t) {'), HTML.indexOf('function ccClick(t, d) {')), ch = HTML.slice(HTML.indexOf('function paneCh(P, t) {'), HTML.indexOf('function chClick(t, d) {'));
  sc.eq('(1202-U ⑤ 8-2-1 · 물음 4 · A) 셀 보고 · 동정: 사본 상자 · 머리 \'사본\' 없음 · 맨 아래 \'셀 케어 · n분 전 · 새로 읽기\' 한 줄(로그인 풀린 기기 = 로그인 판) · 확인 상태(rvl · 확인한 분 · 날) 안 그림 · \'곳\' 없음',
    [/저장된 사본|· 사본/.test(strip(cc)), /r\.rvl|n\.ack\b|ackAt|확인 전|확인 완료/.test(strip(cc)), /셀 케어\$\{at \?/.test(cc) && /새로 읽기/.test(cc) && /!ok && CC\.st === 'out' \? 'chlogin' : 'ccread'/.test(cc), /곳/.test(strip(cc))],
    [false, false, true, false]);
  sc.eq('(1202-U ⑤ 8-1) 주간 보고: 칸 이름 한 줄 + 글(chBody) · 나온 분 알약(chnm) · 모두 펼치기(chall) · 4줄 접기(wclamp) · 맨 아래 한 줄 · 주를 넘기면 모두 펼치기 풀림 · 이어받을 것(hand)의 사본 안내는 그대로',
    [/class="wit" id="wr-\$\{ri\}-\$\{mtJid\(x\.k\)\}"><h4>/.test(ch) && /chBody\(x\.x\)/.test(ch), /data-act="chnm"/.test(ch), /data-act="chall"/.test(ch), /\.wclamp\{display:-webkit-box;-webkit-line-clamp:4/.test(HTML), /교회 보고서\$\{/.test(ch) && /새로 읽기/.test(ch),
      (HTML.match(/P\.wk = i; P\.all = false;/g) || []).length, /body = cpBar \+ \(H\.open\.length/.test(ch)], [true, true, true, true, true, 2, true]);
  sc.eq('(1202-U ⑤ B) 임시 셀리더 저장 = rota/{HB} 맨 위 ccl 한 칸(mergeFields — 책 · b18 ✗) · HB 만 · HB · 교역자 듣기 둘 다 읽음 · 셀 보고 · 타일이 ccLeadMap 을 넘김 · 코드에 적힌 이름은 미리보기(지어낸 것)뿐',
    [(strip(HTML).match(/\{ ccl \}, \{ mergeFields: \['ccl'\] \}/g) || []).length, /if \(!FB\.user \|\| FB\.role !== 'owner'\) return toast\('HB 계정에서만 정합니다'\);\n  try \{ await FB\.db\.collection\('rota'\)\.doc\(FB\.user\.uid\)\.set\(\{ ccl \}/.test(HTML),
      (HTML.match(/FB\.ccl = cclClean\(d\.exists \? d\.data\(\)\.ccl : null\);/g) || []).length, /ccLeader\(r\.cell, '', L\)/.test(cc) && /ccl: ccLeadMap\(\)/.test(HTML),
      /const data = \{ \[WRITE_FIELD\]: S\.book, team: teamOf\(S\.book\), wkeys: wkeysOf\(S\.book\), wpull: true, v: APP_VERSION, at: Date\.now\(\) \};/.test(HTML), /WRITE_FIELD = 'b18';/.test(HTML)],
    [1, true, 2, true, true, true]);
  sc.eq('(1202-U ⑤) 판단 정규식에 뒤돌아보기(?<= · ?<!) 없음(옛 아이폰 사파리) · 셀 케어 · 교회에 쓰는 것 그대로 · 셀리더 칸을 짐작해 읽지 않음',
    [/\(\?<[=!]/.test(m[1].slice(m[1].indexOf('const CH_NM_RE'), m[1].indexOf('function chLines('))), /leader_name|cell_leader|leader:\s*chText\(r\./.test(m[1]), /CH_FNS = \['busan_reports', 'busan_handover_list', 'minister_roster', 'weekly_submission_status', 'busan_handover_set_done', 'busan_cell_reports', 'busan_pastoral_notes'\]/.test(HTML)],
    [false, false, true]);
}
// (1204 ②) 교역자 계정 셋(HB 12/4) — ① 챙길 것은 자기 것만(숙소 · 성별 · 겹침 · 극동방송 동행) ② 헤더에 분당 기간도 ③ 안 오심 사유 알약 줄을 교역자도(켜고 끄기는 각자 기기 · 정하기는 HB 만). 지어낸 이름
{
  const TD = '2026-12-01';
  const bk = A.normBook({ people: [{ id: 'pa', name: '가교역', roles: ['busan'] }, { id: 'pb', name: '나교역', roles: ['busan'] }],
    visits: [{ id: A.visitId('2026-12-20'), who: ['pb'], days: '토일', stay: [{ kind: 'hotel', name: '호텔', status: 'done' }], travel: [{ dir: 'down', mode: 'KTX' }, { dir: 'up', mode: 'KTX' }] },
      { id: A.visitId('2026-12-27'), who: ['pa'], days: '토일', stay: [{ kind: 'home', name: '댁', status: 'done' }], travel: [{ dir: 'down', mode: 'KTX' }, { dir: 'up', mode: 'KTX' }] }] });
  A.setSex(bk, 'pa', 'm', 'u', 1); A.setSex(bk, 'pb', 'f', 'u', 1);
  A.put(bk, 'marks', { id: 'm|2026-12-20', tags: ['극동방송'] }, 'u', 1);
  const k = (o, kind) => A.alertsOf(bk, TD, o).items.filter(x => x.kind === kind).map(x => x.date);
  sc.eq('(1204 ②-1) 숙소 · 성별: HB 는 둘 다 · 가교역(남)은 자기 12/27 만 · 나교역(여)은 자기 12/20 만 · 이름 없는 교역자(?)는 없음',
    [k({}, 'sex'), k({ staff: 'pa' }, 'sex'), k({ staff: 'pb' }, 'sex'), k({ staff: '?' }, 'sex')], [['2026-12-20', '2026-12-27'], ['2026-12-27'], ['2026-12-20'], []]);
  sc.eq('(1204 ②-1) 사람 칸이 없는 줄(극동방송 동행) — 그 부산 일정에 든 교역자에게만', [k({}, 'staff'), k({ staff: 'pa' }, 'staff'), k({ staff: 'pb' }, 'staff')], [['2026-12-20'], [], ['2026-12-20']]);
  const strip = x => x.replace(/\/\/[^\n]*|\/\*[\s\S]*?\*\//g, '');
  const ap = strip(HTML.slice(HTML.indexOf('function alertPanel('), HTML.indexOf('function alertPanel(') + 4000));
  sc.eq('(1204 ②-2) 챙길 것 머리: 부산 · 분당 기간을 교역자에게도 (분당 갈래 알약은 그대로 HB 만)',
    [/<span class="bs">부산 ~\$\{mdOf\(A\.toB\)\}<\/span><span class="bd">분당 ~\$\{mdOf\(A\.toD\)\}<\/span>/.test(ap), /isStaff\(\) \? '' : `<span class="bd">/.test(ap), /ALERT_CATS\.filter\(c => !isStaff\(\) \|\| c\[0\] !== 'bd'\)/.test(ap)], [true, false, true]);
  const ws = strip(HTML.slice(HTML.indexOf('function whyCan('), HTML.indexOf('/* 안 오심 사유 끝 */'))), pa = strip(HTML.slice(HTML.indexOf('function paneAtt('), HTML.indexOf('function attPre(')));
  sc.eq('(1204 ②-3) 사유 읽기는 모두(whyDoc 에 whyCan 없음) · 알약 줄은 누구나 · 사유 메뉴 · 항목 관리는 HB 만(wc) · 교역자 줄엔 사유 이름만 · 누름은 attws 만 교역자에게',
    [/function whyDoc\(\) \{ return DEMO/.test(ws), /\$\{whyChips\(v\)\}/.test(pa), /wc \? whyBtn\(x\)/.test(pa) && /wc \? whyMenu\(v, x\)/.test(pa), /if \(P\.whyEd && whyCan\(\)\)/.test(pa), /atwb has ro/.test(pa),
      /\(whyCan\(\) \|\| d\.act === 'attws'\) && whyClick\(t, d\)/.test(HTML), /!t\.dataset\.whyk \|\| !t\.closest\('#pane'\) \|\| !whyCan\(\)/.test(HTML)],
    [true, true, true, true, true, true, true]);
  sc.eq('(1204 ②-3) 교역자도 gs/attwhy 를 듣는다(읽기만) · src 는 HB 만 · 알약 켜고 끄기는 이 기기(PREF.attws · savePref) · 쓰기는 whySave 한 곳(gsRef) — whyCan 으로만 닿음',
    [/\['attwhy', 'attnames', 'link'\], own \? \['src'\] : \[\]/.test(HTML), /PREF\.attws = on \?[^\n]*savePref\(\)/.test(ws), (HTML.match(/gsRef\('attwhy'\)/g) || []).length], [true, true, 1]);
  const rules = fs.readFileSync(path.join(__dirname, '..', 'docs', 'rotation', 'firestore-rules.md'), 'utf8');
  sc.eq("(1204 ②-3) 보안 규칙: gs 읽기에서 attwhy 를 막던 한 마디를 뺌(팀 교역자 읽기) · src 는 그대로 HB 만 · 쓰기는 HB 만",
    [/match \/gs\/\{k\} \{\n\s+allow read:[^\n]*attwhy/.test(rules), /allow read: if isOwner\(\) \|\| \(k != 'src' && isMember\(\)\)/.test(rules), /match \/gs\/\{k\} \{\n\s+allow read:[^\n]*\n\s+allow write: if isOwner\(\);/.test(rules)], [false, true, true]);
}
// (1204 ③) 출석 현황 1-4 ~ 1-7(HB 12/4) — 3 '오랜만에 오신 분'(손잡이 둘 슬라이더 둘: 오신 때 몇 주 전 · 그 전 연속 몇 주 빠짐 · 줄 글 'n주 전 m주 만에', 4주 넘으면 달) ·
//   '4 오래' 점 그림 x축 뒤집기(왼쪽 = 오래전 · 오른쪽 = 최근) · 사람 줄 사유 = '안 오심' 아래 알약(되돌리기 알약 없음 — 고른 알약을 다시 누르면 미정) · 설명 글은 ⓘ 팝업 · '5 꾸준' 화살표에 옮긴 분 이름. 이름은 모두 지어낸 것
{
  const c3 = { console, Math, JSON, Number, Object, Array, String, Date, Map, Set, isNaN, TextEncoder, TextDecoder }; vm.createContext(c3);
  vm.runInContext(m[1] + ';this.T = { ATT_C, attCfg, attView, attModel, attReadResp, attSpan, attAgo, attBackTxt, attInfo, addDays, attDemoModel };', c3);
  const T = c3.T, END = '2026-11-29', wkOf = i => T.addDays(END, -7 * i), SVN = ['금요 예배', '주일 1부 대예배', '주일 2부 대예배', '라이프라인 예배'];
  // (1207-R R3) 처음 기본값이 바뀌었다(띄엄띄엄 3 ~ 52번 · 1.0 ~ 5.0배 · 오래 알약 미정 · 군대 · 장거리) — 아래 예전 시험은 셈 규칙을 보는 것이라 옛 기준(4번 ~ · ~ 2배 · 미정만)을 밝혀 준다.
  //   새 처음 값 자체는 '(1207-R R3)' 블록이 지킨다
  { const av = T.attView; T.attView = (m, cfg, why, show) => av(m, Object.assign({ sparse: 4, rhi: 2 }, cfg || {}), why, show === undefined ? [''] : show); }
  const md = d => +d.slice(5, 7) + '. ' + +d.slice(8, 10), ts = (d, h) => d.slice(0, 4) + '. ' + +d.slice(5, 7) + '. ' + +d.slice(8, 10) + ' ' + (h < 12 ? '오전 ' : '오후 ') + ((h % 12) || 12) + ':00:00';
  const sheet = (ppl, o) => { o = o || {}; const names = Object.keys(ppl), W = o.W || 52;
    const rows = [['타임스탬프', '예배 날짜', '작성자', '예배 이름', '출석\n인원'].concat(names, ['특이 사항 (결석, 온라인 참석 등)'])];
    for (let i = 0; i < W; i++) { const sun = wkOf(i), hb = o.held ? o.held(i) : 13;
      for (let s = 0; s < 4; s++) { if (!(hb & (1 << s))) continue; const d = s === 0 ? T.addDays(sun, -2) : sun;
        rows.push([ts(d, 12 + s), md(d), '가온 목사', SVN[s], ''].concat(names.map(n => ((ppl[n](i) || 0) & (1 << s) ? 'O' : '')), [''])); } }
    return rows; };
  const V = (ppl, o, cfg) => T.attView(T.attModel(T.attReadResp(sheet(ppl, o)), null, null, '출석부'), cfg);
  const cf = o => { const c = T.attCfg(o); return [c.bkLo, c.bkHi, c.awLo, c.awHi].join(' '); };
  sc.eq("(1204 ③) 기준 다듬기(attCfg) — 오신 때 0 ~ 12주 전(기본 0 ~ 2) · 그 전 빠짐 2 ~ 52주(기본 4 ~ 52) · 정수 · 아래 > 위면 맞바꿈 · 글자는 기본값 · 띄엄띄엄 값은 그대로",
    [cf(null), cf({ bkLo: 5, bkHi: 1 }), cf({ bkHi: 99, awLo: 0, awHi: '가' }), cf({ awLo: 10.6, awHi: 8 }), T.attCfg({ sparse: 6 }).sparse, T.attCfg({ bkHi: 4 }).rhi],
    ['0 2 4 52', '1 5 4 52', '0 12 2 52', '0 2 8 11', 6, 5]);
  sc.eq("(1204 ③ → 1225-D ④) 기간 글 — 5주까지는 주 · 넘으면 가장 가까운 반 달(6주 = 1달 반 · 20주 = 4달 반 · 21주 = 5달) · 12달부터 해 · 오신 때는 이번 주 · 지난주 · n주 전",
    [[0, 1, 4, 5, 6, 7, 8, 9, 10, 13, 20, 21, 24, 26, 50, 51, 52, 60].map(T.attSpan), [0, 1, 2, 4, 6].map(T.attAgo)],
    [['0주', '1주', '4주', '5주', '1달 반', '1달 반', '2달', '2달', '2달 반', '3달', '4달 반', '5달', '5달 반', '6달', '11달 반', '11달 반', '1년', '1년 2달'], ['이번 주', '지난주', '2주 전', '4주 전', '1달 반 전']]);
  const PP = { '돌아옴': i => (i === 1 || (i >= 20 && i <= 40) ? 4 : 0), '이번주': i => (i === 0 || i >= 7 ? 4 : 0), '연달아': i => (i <= 2 || i >= 15 ? 4 : 0), '짧게': i => (i === 0 || i >= 3 ? 4 : 0),
    '늘봄': () => 4, '먼옛': i => (i === 0 ? 4 : 0), '새봄': i => (i === 0 || i === 5 ? 4 : 0), '띄엄': i => (i % 5 === 0 ? 4 : 0), '옛적': i => (i === 30 ? 4 : 0) };
  const base = sheet(PP); base.push([ts(wkOf(60), 12), md(wkOf(60)), '가온 목사', SVN[2], ''].concat(Object.keys(PP).map(n => (n === '먼옛' ? 'O' : '')), ['']));   // 먼옛 = 52주 창 앞에 한 번 오신 분(창 밖 기록)
  const vb = cfg => T.attView(T.attModel(T.attReadResp(base), null, null, '출석부'), cfg), v0 = vb(null), rn = v => v.ret.map(x => x.n);
  const bt = n => { const x = v0.ret.find(y => y.n === n); return x ? T.attBackTxt(x) : null; };
  sc.eq("(1204 ③) 오랜만에 오신 분 — 그 전 4주 이상 빠졌다가 이번 주 ~ 2주 전에 오신 분 · 최근에 오신 차례(같으면 오래 빠진 분 먼저) · 짧게(2주) · 늘 · 새가족 · 띄엄띄엄(평소 간격) · 처음 한 번만 오신 분(옛적)은 뺌",
    [rn(v0), v0.P.find(x => x.n === '띄엄').sp, v0.newf.map(x => x.n)], [['먼옛', '이번주', '돌아옴', '연달아'], true, ['새봄']]);
  sc.eq("(1204 ③) 줄 글 'n주 전 m주 만에'(m = 빠진 주 + 1 · 5주 넘으면 반 달 단위) · 창(52주) 앞에만 오셨던 분은 아는 만큼 '넘게' · 오신 뒤 또 오셨으면 '그 뒤 n번 더'",
    [bt('이번주'), bt('돌아옴'), bt('연달아'), bt('먼옛'), v0.ret.map(x => x.bk.away + (x.bk.far ? '+' : '') + '/' + x.bk.ago + '/' + x.bk.after)],
    ['이번 주 1달 반 만에', '지난주 4달 반 만에', '2주 전 3달 만에 · 그 뒤 2번 더', '이번 주 1년 넘게 만에', ['51+/0/0', '6/0/0', '18/1/0', '12/2/2']]);
  sc.eq("(1204 ③) 손잡이 — 오신 때 이번 주만 · 빠짐 10주 이상 · 빠짐 2 ~ 5주(짧게 · 띄엄띄엄은 빼고) · 빠짐 위 끝을 52 밑으로 내리면 '넘게' 분도 아는 만큼으로 견줌",
    [rn(vb({ bkHi: 0 })), rn(vb({ awLo: 10 })), rn(vb({ awLo: 2, awHi: 5 })), rn(vb({ awHi: 40 }))], [['먼옛', '이번주'], ['먼옛', '돌아옴', '연달아'], ['짧게'], ['이번주', '돌아옴', '연달아']]);
  const vh = V({ '이번주': i => (i === 0 || i >= 7 ? 4 : 0) }, { held: i => (i === 3 ? 0 : 13) });
  sc.eq("(1204 ③) 기록 없는 주(폼을 안 적은 주)는 빠진 주로 안 셈(6 → 5주) · 셈은 다른 묶음(챙길 분 · 갑자기 · 오래)을 건드리지 않음",
    [vh.ret.map(x => x.n + x.bk.away), JSON.stringify(v0.care.map(x => x.n)) === JSON.stringify(T.attView(T.attModel(T.attReadResp(base), null, null, '출석부'), { bkHi: 12, awLo: 2 }).care.map(x => x.n))], [['이번주5'], true]);
  const dv = T.attView(T.attDemoModel(END));
  sc.eq("(1204 ③) 미리보기 출석부에도 오랜만에 오신 분(지어낸 이름) — 이번 주 · 2주 전", dv.ret.map(x => x.n + ' ' + T.attBackTxt(x)), ['소다윤 이번 주 4달 만에', '채이든 2주 전 2달 반 만에 · 그 뒤 1번 더']);
  const inf = T.attInfo(v0);
  sc.eq("(1204 ③) ⓘ 설명 글 — 묶음마다 하나(0 ~ 5 · 많은 순 · 띄엄띄엄) · 기준 값이 글에 들어감(이 기기 기준)",
    [Object.keys(inf).sort(), /4주 이상 빠지셨다가/.test(inf.s3) && /이번 주 ~ 2주 전/.test(inf.s3), /1년\(52주\)에 4 ~ 52번/.test(inf.sp), /최근 8주 중 주일 6번 이상/.test(inf.s5)],
    [['rk', 's0', 's1', 's2', 's3', 's4', 's5', 'sp'], true, true, true]);
  // 화면 자리
  const strip = x => x.replace(/\/\/[^\n]*|\/\*[\s\S]*?\*\//g, ''), pa = strip(HTML.slice(HTML.indexOf('function paneAtt('), HTML.indexOf('function attPre(')));
  const ws = strip(HTML.slice(HTML.indexOf('function whyCan('), HTML.indexOf('/* 안 오심 사유 끝 */'))), rs = strip(HTML.slice(HTML.indexOf('function attRs('), HTML.indexOf('/* 범위 슬라이더 끝 */')));
  const order = [['at-s0', '0', '전체 한눈에'], ['at-s1', '1', '최근 갑자기 빠진 분'], ['at-s2', '2', '새가족'], ['at-s3', '3', '오랜만에 오신 분'], ['at-s4', '4', '오래 안 오시는 분'], ['at-s5', '5', '꾸준히 오시는 분']]
    .map(([id, no, nm]) => pa.indexOf(`attSecHead('${id}', '${no}', '${nm}'`));
  sc.eq("(1204 ③) 화면 차례 0 전체 → 1 갑자기 → 2 새가족 → 3 오랜만 → 4 오래 → 5 꾸준 · 3 에 손잡이 둘 슬라이더 둘(b · g) · 바로가기 '오랜만' · 놓으면 이 기기(PREF.attc)에만 · 끄는 동안 명 수",
    [order.every((x, i) => x > 0 && (!i || x > order[i - 1])), /attRs\('b'/.test(pa) && /attRs\('g'/.test(pa), /\['at-s3', '오랜만', v\.ret\.length/.test(pa), /PREF\.attc = attCfg\(nc\); savePref\(\)/.test(rs) && !/gsRef|cloudSave|saveBook/.test(rs), /#at-s3c \.atsph b/.test(rs), /attBackTxt\(x\)/.test(pa)],
    [true, true, true, true, true, true]);
  sc.eq("(1204 ③) 4 오래 점 그림 x축 뒤집기 — 왼쪽 = 오래전 · 오른쪽 = 최근(1 - 비율) · 옅은 칸(6주 넘게)은 왼쪽 · 글 '왼쪽일수록 오래'",
    [/const X = a => L \+ \(w - L - 10\) \* \(1 - Math\.min\(a, mxX\) \/ mxX\)/.test(pa), /왼쪽일수록 오래/.test(pa), /오른쪽일수록 오래/.test(pa), /x="\$\{X\(mxX\)\}" y="10" width="\$\{X\(ATT_C\.dMax\) - X\(mxX\)\}"/.test(pa)], [true, true, false, true]);
  sc.eq("(1204 ③) 사람 줄 사유 — '안 오심' 아래 알약(꺾쇠 그림 없음 · 교역자는 같은 알약 모양 글자만) · 메뉴에 '되돌리기' 알약 없음 · 고른 알약을 다시 누르면 미정 · 항목 관리는 그대로",
    [/`<b>\$\{attSpan\(x\.gap\)\}<\/b>안 오심` : ''\) \+ \(wc \? whyBtn\(x\)/.test(pa), !/<svg/.test(ws.slice(ws.indexOf('function whyBtn('), ws.indexOf('function whyMenu('))), /되돌리기/.test(ws.slice(ws.indexOf('function whyMenu('), ws.indexOf('function whyChips('))), /cur && cur\.id === d\.k \? '' : d\.k/.test(ws), /data-act="attwed"/.test(ws),
      /\.atwb\{[^}]*border-radius:99px/.test(HTML) && /\.atwb\{[^}]*display:flex/.test(HTML), /atwb has ro/.test(pa)],
    [true, true, false, true, true, true, true]);
  sc.eq("(1204 ③) ⓘ 팝업 — 묶음 제목 · 카드 머리에 ⓘ(data-act=\"atinfo\") · 긴 설명 글은 카드에서 빠짐 · 바깥 누름 · 다시 그리기 · 판 닫기에 닫힘 · '5 꾸준' 화살표 아래 옮긴 분 이름(누르면 그분 판)",
    [(pa.match(/attIb\('/g) || []).length >= 7, /손잡이를 끌어 바꾸면 이 기기에만 저장됩니다/.test(pa), /이름을 누르면 그분 출석 판/.test(pa), /closest\('#atinfo,\[data-act="atinfo"\]'\)\)\) atInfoClose\(\)/.test(HTML), /function renderPane\(\) \{[^\n]*atInfoClose\(\)/.test(HTML),
      /<b>→ \$\{v\.up\.length\}<\/b>저녁까지로<div class="atfn">\$\{nmf\(v\.up\)\}<\/div>/.test(pa) && /<b>← \$\{v\.down\.length\}<\/b>주일만으로<div class="atfn">\$\{nmf\(v\.down\)\}<\/div>/.test(pa)],
    [true, false, false, true, true, true]);
}
// (1202-2 ②) 출석 현황 차트: 이름 자리 고르기(attLabels) — 이름끼리 · 점과 겹치지 않음 · 칸 밖으로 안 나감 · 화면 코드(사람마다 제 줄 · 빨간 줄 · 눈금은 자료에 맞춤)
{
  const c2 = { console, Math, JSON, Number, Object, Array, String, Date, Map, Set, isNaN, TextEncoder, TextDecoder }; vm.createContext(c2);
  vm.runInContext(m[1] + ';this.T = { attLabels };', c2);
  const box = { x0: 2, x1: 318, y0: 12, y1: 165 }, hit = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
  const pts = [{ x: 100, y: 80, t: '가가가' }, { x: 108, y: 84, t: '나나나' }, { x: 104, y: 70, t: '다다다다' }, { x: 300, y: 40, t: '라라라' }, { x: 100, y: 80 - 9, t: '마마마' }, { x: 20, y: 150, t: '바바바' }];
  const L = c2.T.attLabels(pts, box), bad = [];
  L.forEach((a, i) => { if (a.x < box.x0 && a.a !== 'end' || a.x + a.w > box.x1) bad.push('밖 ' + i); L.forEach((b, j) => { if (j > i && hit(a, b)) bad.push('겹침 ' + i + j); });
    pts.forEach((p, j) => { if (j !== i && hit(a, { x: p.x - 6, y: p.y - 6, w: 12, h: 12 })) bad.push('점 ' + i + j); }); });
  sc.eq('(1202-2 ②) 이름 자리 — 가까운 점 여섯의 이름이 서로 · 다른 점과 겹치지 않고 칸 밖으로도 안 나감', bad, []);
  const strip2 = x => x.replace(/\/\/[^\n]*|\/\*[\s\S]*?\*\//g, ''), pa = strip2(HTML.slice(HTML.indexOf('function paneAtt('), HTML.indexOf('function attPre(')));
  sc.eq('(1202-2 ②) 갑자기 차트: \'점 = 처음 안 오신 주\' 글 없음 · 사람마다 제 줄(LH) · 빨간 점에서 최신 주까지 줄 · 오래 차트: 눈금이 자료에 맞고(mxY · mxX) 이름은 attLabels',
    [/점 = 처음/.test(pa), /LH = 30/.test(pa) && /cxOf\(n - 1\)/.test(pa) && /stroke="var\(--bad\)" stroke-width="3"/.test(pa), /mxY = Math\.max\(3, hiN \+ 1\)/.test(pa), /attLabels\(pts/.test(pa), /mxY = 10/.test(pa)],
    [false, true, true, true, false]);

}
// (1207-R R2) 사역 자료 카드 넘기기(HB 12/7) — 예배팀 · 예배위원 첫 장 · 타임라인 · 필요 정보 여러 장. 이름은 모두 지어낸 것
{
  const c7 = { console, Math, JSON, Number, Object, Array, String, Date, Map, Set, isNaN, TextEncoder, TextDecoder }; vm.createContext(c7);
  vm.runInContext(m[1] + ';this.M = { mtWorStart, mtRotDeck, mtDocDeck, mtDeck, mtFace, mtTile, mtDemo, mtDocModel, mtPack, mtUnpack, gsDemo, gsReadTeam, gsJoin, gsWeek };', c7);
  const M = c7.M;
  const W = [{ side: 'fri', date: '2026-12-11', svc: '' }, { side: 'sun', date: '2026-12-13', svc: '1' }, { side: 'sun', date: '2026-12-13', svc: '2' }, { side: 'sun', date: '2026-12-13', svc: 'LL' }];
  const st = (d, hm, wk) => M.mtWorStart(wk || W, '2026-12-13', d, hm);
  sc.eq('(1207-R R2) 예배팀 · 예배위원 첫 장: 월 · 목 · 금 22시 = 금요 · 토 0시 · 주일 9시 · 12:59 = 2부 · 주일 13시 · 21시 = 라이프라인 · 1부는 첫 장 ✗',
    [st('2026-12-07', '09:00'), st('2026-12-10', '20:00'), st('2026-12-11', '22:00'), st('2026-12-12', '00:00'), st('2026-12-13', '09:00'), st('2026-12-13', '12:59'), st('2026-12-13', '13:00'), st('2026-12-13', '21:00')],
    [0, 0, 0, 2, 2, 2, 3, 3]);
  const noF = W.slice(1), noL = W.slice(0, 3);
  sc.eq('(1207-R R2) 금요가 없는 주 평일 = 2부 · 라이프라인이 없으면 주일 오후도 2부 · 빈 주 = 0', [st('2026-12-09', '10:00', noF), st('2026-12-13', '15:00', noL), M.mtWorStart([], '2026-12-13', '2026-12-13', '15:00')], [1, 2, 0]);
  const tl = M.mtDocModel(M.mtDemo('mtl'), {}), inf = M.mtDocModel(M.mtDemo('minfo'), {});
  const d1 = M.mtDocDeck(tl, '2026-12-05', '15:40'), n = d1.slides.length, cnt = tl.secs.reduce((a, x) => a + x.items.length, 0);
  sc.eq('(1207-R R2) 타임라인: 모든 일 한 장씩 · 첫 장 = 지금 줄(15:30) · 앞 장 = 지난 · 뒤 장 = 다음 · 장마다 문서 자리(si · ii)',
    J([n === cnt, d1.slides[d1.start].head, d1.slides[d1.start].now, d1.slides[d1.start - 1].head, d1.slides[d1.start + 1].head, d1.slides[d1.start + 2].head.startsWith('다음'), [d1.slides[d1.start].si, d1.slides[d1.start].ii]]),
    [true, '지금 · 15:30', true, '지난 · 10:00', '다음 · 17:00', false, [0, 1]]);
  const d0 = M.mtDocDeck(tl, '2026-12-02', '12:00'), ds = M.mtDocDeck(tl, '2026-12-06', '11:05');
  sc.eq('(1207-R R2) 타임라인: 평일 = 다음 토요일 첫 일이 첫 장 · 주일 11시 = 10:40 일', [d0.start, d0.slides[0].head, ds.slides[ds.start].head], [0, '다음 토요일 · 10:00', '지금 · 10:40']);
  const di = M.mtDocDeck(inf, '2026-12-02', '12:00'), di2 = M.mtDocDeck(inf, '2026-12-03', '12:00');
  sc.eq('(1207-R R2) 필요 정보(시각 없는 문서): 갈래마다 한 장 · 첫 장 = 맨 앞(날마다 안 바뀜) · 갈래 이름이 머리', J([di.start, di.slides.map(x => x.head), di2.slides[di2.start].head, di.slides[1].title]), [0, ['교역자 경비 재정', '기차표', '각종 구글 파일'], '교역자 경비 재정', '예매 시기']);
  const T = M.mtTile('bteam'), team = M.gsJoin([M.gsReadTeam(M.gsDemo('bteam', '2026-12').values, M.gsDemo('bteam', '2026-12').merges, '2026-12')]);
  const o = { today: '2026-12-05', hm: '15:40', team, owner: true, files: [] }, dk = M.mtDeck(T, o), wk = M.gsWeek(team, null, '2026-12-06');
  sc.eq('(1207-R R2) 예배팀 타일: 그 주 예배 수만큼 장 · 첫 장 = mtFace(접힌 알약 값도 같음) · 토요일 = 2부(본 예배)',
    J([dk.slides.length === wk.length, dk.slides[dk.start].pill === M.mtFace(T, o).pill, dk.slides[dk.start].wid, dk.slides.every(x => x.state === 'ok')]), [true, true, 'sun|2026-12-06|2', true]);
  sc.eq('(1207-R R2) 장 하나뿐인 타일(사본 없음 · 교회 보고 등) = mtFace 한 장', J([M.mtDeck(M.mtTile('mtl'), { owner: true, files: [] }).slides.length, M.mtDeck(M.mtTile('mtl'), { owner: true, files: [] }).slides[0].state]), [1, 'pick']);
}
// (1207-R R3) 사역 자료 카드 넘기기 — 보고 · 출석 타일(HB 12/7 원문 + 시안 답). 이름은 모두 지어낸 것
{
  const c8 = { console, Math, JSON, Number, Object, Array, String, Date, Map, Set, isNaN, TextEncoder, TextDecoder }; vm.createContext(c8);
  vm.runInContext(m[1] + ';this.M = { mtDeck, mtFace, mtTile, mtRepDeck, mtNewsDeck, mtCellDeck, mtAttDeck, mtSheetSlide, mtDemo, mtSheetModel, mtPack, mtUnpack, chDemo, chWeeks, chView, ccDemo, ccWeeks, ccNoteWeeks, ccNeed, attDemoModel, attView, attCfg, whyShow, whyNorm, ATT_C, ATT_WHY0, mtJid, attSpan };', c8);
  const M = c8.M, TD = '2026-12-02';
  // 3-1 주간 보고 — 가장 최근 주 보고 안의 섹션 하나씩(사역 방향 먼저 → 부서 차례) · 다른 주 보고는 장에 안 들어감
  const chD = M.chDemo(TD), chW = M.chWeeks(chD.reports), rd = M.mtRepDeck({ st: 'ok', weeks: chW }, TD), V0 = M.chView(chW[0].reps[0]);
  sc.eq('(1207-R R3) 3-1 주간 보고: 가장 최근 주 한 편의 섹션마다 한 장 · 1장 사역 방향 → 장년부 → 청년부 → 중고등부 … (판 차례 그대로) · 첫 장 = 맨 앞 · 다른 주 ✗ · 장마다 판 자리(wr-편-칸) · 주 알약 0',
    J([rd.start, rd.slides.length === V0.dir.length + V0.groups.reduce((a, g) => a + g.rows.length, 0), rd.slides.slice(0, 4).map(x => x.head), rd.slides.every(x => x.chip === rd.slides[0].chip && x.wk === 0), rd.slides[0].jump, rd.slides[1].title]),
    [0, true, ['사역 방향', '장년부', '청년부', '중고등부'], true, 'wr-0-direction', '표다래 성도님 가정이 다음 달 이사 예정입니다.']);
  sc.eq('(1207-R R3) 3-1 로그인 전 · 보고 없음 · 읽는 중 = 장 없음(타일은 mtFace 한 장 그대로)',
    [M.mtRepDeck({ st: 'out' }, TD), M.mtRepDeck({ st: 'ok', weeks: [] }, TD), M.mtDeck(M.mtTile('wrep'), { ch: { st: 'out' }, today: TD }).slides.length, M.mtDeck(M.mtTile('hand'), { ch: { st: 'ok', weeks: chW, hand: { open: [] } }, today: TD }).slides.length], [null, null, 1, 1]);
  // 3-2 성도 동정 · 4-1 셀 보고
  const cd = M.ccDemo(TD), cc = { st: 'ok', rep: M.ccWeeks(cd.reports), notes: M.ccNoteWeeks(cd.notes), ccl: {} };
  const nd = M.mtNewsDeck(cc, TD), allN = cc.notes.reduce((a, w) => a.concat(w.notes), []);
  sc.eq('(1207-R R3) 3-2 성도 동정: 한 건씩 · 최근 것 먼저(날짜가 늦은 차례) · 첫 장 = 가장 최근 · 확인 필요는 그 장 칩 · 판은 전체 탭(0)의 그 동정 자리(nw-id)',
    J([nd.start, nd.slides.length === allN.length, nd.slides.map(x => x.jump).join() === allN.map(x => 'nw-' + M.mtJid(x.id)).join(),
      nd.slides[0].jump === 'nw-' + M.mtJid(allN[0].id), nd.slides.every(x => x.wk === 0), nd.slides.filter(x => x.chip === '확인 필요').length === allN.filter(M.ccNeed).length]), [0, true, true, true, true, true]);
  const dates = allN.map(x => x.date);
  sc.eq('(1207-R R3) 3-2 동정 차례 = 날짜 늦은 것 먼저', JSON.stringify(dates) === JSON.stringify(dates.slice().sort().reverse()), true);
  const cdk = M.mtCellDeck(cc, TD), allR = cc.rep.reduce((a, w) => a.concat(w.reps.map(r => [w, r])), []);
  sc.eq('(1207-R R3) 4-1 셀 보고: 셀 하나의 보고씩 · 최근 주 먼저(그 주 안은 늦게 낸 것 먼저) · 첫 장 = 가장 최근 주 · 판은 그 주 알약(wk) · 그 셀 자리(cc-id) · 관심 필요는 칩',
    J([cdk.start, cdk.slides.length === allR.length, cdk.slides.map(x => x.wk).every((w, i, a) => !i || a[i - 1] <= w), /\d+\/\d+ 주간$/.test(cdk.slides[0].chip) || cdk.slides[0].warn, /^cc-/.test(cdk.slides[0].jump),
      cdk.slides.filter(x => x.warn).length === allR.filter(([w, r]) => r.hot).length]), [0, true, true, true, true, true]);
  sc.eq('(1207-R R3) 셀 케어 로그인 전 · 비었음 = 장 없음', [M.mtCellDeck({ st: 'out' }, TD), M.mtNewsDeck({ st: 'ok', notes: [] }, TD), M.mtCellDeck({ st: 'ok', rep: [] }, TD)], [null, null, null]);
  // 4-2 · 4-3 시트 보고 — 한 편씩 · 첫 장 = mtFace(맨 앞 편)
  const yp = M.mtUnpack(J(M.mtPack('myouth', M.mtSheetModel(M.mtDemo('myouth'), 'youth', '중고등부 보고'), 1))), yt = M.mtTile('myouth'), yo = { data: { myouth: yp }, today: TD, owner: true, files: ['myouth'] };
  const yd = M.mtDeck(yt, yo);
  sc.eq('(1207-R R3) 4-2 · 4-3 시트 보고: 한 편씩(최근 차례) · 첫 장 = mtFace 그대로(접힌 알약 값도) · 장마다 판 자리(msc-편)',
    J([yd.start, yd.slides.length, yd.slides[0].title === M.mtFace(yt, yo).title && yd.slides[0].pill === M.mtFace(yt, yo).pill, yd.slides.map(x => x.jump), yd.slides[1].ci]), [0, 2, true, ['msc-0', 'msc-1'], 1]);
  // 3-3 출석 현황 — 판의 섹션 여섯 · 오래 = 판에서 켠 알약 · 띄엄띄엄 = 이 기기 기준
  const END = '2026-11-29', am = M.attDemoModel(END), v = M.attView(am), ad = M.mtAttDeck(v);
  sc.eq("(1207-R R3) 3-3 출석 현황: 섹션 여섯(갑자기 빠진 분 · 새가족 · 오랜만에 오신 분 · 오래 안 오시는 분 · 띄엄띄엄 · 최근 예배 달라진 분) · '지금 카드' 첫 장 ✗ · 첫 장 = 갑자기 · 장마다 판 섹션 자리",
    J([ad.start, ad.slides.map(x => x.head), ad.slides.map(x => x.jump)]),
    [0, ['갑자기 빠진 분', '새가족', '오랜만에 오신 분', '오래 안 오시는 분', '띄엄띄엄 꾸준히', '최근 예배 달라진 분'], ['at-s1', 'at-s2', 'at-s3', 'at-s4', 'at-s5sp', 'at-s5mv']]);
  const nm = (a, f) => a.map(x => x.n + ' ' + f(x)).join(', ');
  sc.eq("(1207-R R3) 3-3 장 글: 갑자기 '이름 n주째' · 새가족 '이름 마지막 오신 때' · 오래 '이름 n주' · 띄엄띄엄 '이름 n주마다' · 달라진 분 '→ 저녁까지 / → 주일만' · 칩 = 명 수",
    [ad.slides[0].title === nm(v.drop, x => M.attSpan(x.gap) + '째'), ad.slides[1].title.split(', ').length === v.newf.length && /이번 주|지난주|주 전|달 전/.test(ad.slides[1].title), ad.slides[3].title === v.longShow.map(x => x.n + ' ' + (x.last >= 0 ? M.attSpan(x.gap) : '1년 넘게')).join(', '),
      ad.slides[5].title === v.up.map(x => x.n + ' → 저녁까지').concat(v.down.map(x => x.n + ' → 주일만')).join(', '), ad.slides[0].chip === v.drop.length + '명', ad.slides[0].warn],
    [true, true, true, true, true, true]);
  sc.eq('(1207-R R3) 3-3 사람이 없는 섹션 = 빈 글 한 줄 · 칩 없음', J(M.mtAttDeck(Object.assign({}, v, { ret: [] })).slides[2]).title + '|' + M.mtAttDeck(Object.assign({}, v, { ret: [] })).slides[2].chip, '이 기준에 맞는 분이 없습니다|');
  // 처음 기본값(HB 12/7) — 띄엄띄엄 두 슬라이더 끝까지 · 오래 알약 미정 · 군대 · 장거리(이름이 꼭 같을 때만)
  const cf0 = M.attCfg(null), wy = M.whyNorm({ kinds: M.ATT_WHY0.concat([{ id: 'far', n: '장거리' }, { id: 'far2', n: '장거리 출장' }]), who: {} });
  sc.eq("(1207-R R3) 처음 기본값: 띄엄띄엄 1년 3 ~ 52번 · 간격 차이 1.0 ~ 5.0배(두 슬라이더 끝까지) · 오래 알약 = 미정 · 군대 · 장거리(꼭 같은 이름만 — '장거리 출장' ✗ · 없으면 미정만) · 사용자가 바꾼 값(빈 목록 포함)은 그대로",
    J([[cf0.sparse, cf0.sparseHi, cf0.rlo, cf0.rhi], [M.ATT_C.spLo, M.ATT_C.spHi, M.ATT_C.rMin, M.ATT_C.rMax], M.whyShow(undefined, wy.kinds), M.whyShow(undefined, M.whyNorm({}).kinds), M.whyShow(undefined, null), M.whyShow([], wy.kinds), M.whyShow(['mv'], wy.kinds)]),
    [[3, 52, 1, 5], [3, 52, 1, 5], ['', 'mil', 'far'], ['', 'mil'], [''], [], ['mv']]);
  const vw = M.attView(am, null, wy), vw2 = M.attView(am, null, wy, ['']);
  sc.eq("(1207-R R3) 카드와 판이 같은 설정 한 벌 — 처음(값 없음)이면 판 알약도 미정 · 군대 · 장거리가 켜짐 · 카드 '오래' 장 = 판의 longShow · 알약을 바꾸면 카드도",
    J([vw.whyTabs.filter(x => x.on).map(x => x.id).every(x => ['', 'mil', 'far'].includes(x)) && vw.whyTabs[0].on, M.mtAttDeck(vw).slides[3].title === vw.longShow.map(x => x.n + ' ' + (x.last >= 0 ? M.attSpan(x.gap) : '1년 넘게')).join(', '),
      M.mtAttDeck(vw2).slides[3].title === vw2.longShow.map(x => x.n + ' ' + (x.last >= 0 ? M.attSpan(x.gap) : '1년 넘게')).join(', ')]), [true, true, true]);
  const ws = HTML.slice(HTML.indexOf('function mtOpts('), HTML.indexOf('function mtOpts(') + 400), pa = HTML.slice(HTML.indexOf('function paneAtt('), HTML.indexOf('function attPre('));
  sc.eq("(1207-R R3) 화면: 출석 타일은 판과 같은 attViewOf · 판 알약 · 슬라이더 읽기는 whyShowNow(처음 값 포함) 한 곳 · 판 글자 '최근 예배 달라진 분'('진영' ✗) · 누르면 그 장의 판 자리(jump · wk) · 판에 자리 id · 장이 많으면 'i / n'",
    [/t\.id === 'att' \? attViewOf\(\)/.test(ws), !/whyShow\(PREF\.attws\)/.test(HTML) && /function whyShowNow\(\)/.test(HTML), /최근 예배 달라진 분/.test(pa) && !/진영/.test(HTML), /jump: f\.jump \|\| ''/.test(HTML) && /wk: f\.wk \|\| 0/.test(HTML),
      /id="nw-\$\{mtJid\(n\.id\)\}"/.test(HTML) && /id="cc-\$\{mtJid\(r\.id\)\}"/.test(HTML) && /id="msc-\$\{ci\}"/.test(HTML) && /id="at-s5mv"/.test(pa), /n > MT_DOTS \?/.test(HTML) && /mdots\.cnt span/.test(HTML)],
    [true, true, true, true, true, true]);
}
// (1207-R R4) 2-4 숙소 미정 3주 안 = 급함 · 2-5 예약처 알약(책의 새 목록 bkm · sbk — 방문 줄에 칸 ✗)
{
  const TD = '2026-12-07', vis = (date, extra) => Object.assign({ id: 'v|' + date, who: ['pa'], days: '토일', travel: [{ dir: 'down', mode: 'KTX' }, { dir: 'up', mode: 'KTX' }], lead: { fri: { m: 'staff' }, sun: { m: 'staff' }, ll: { m: 'staff' } } }, extra || {});
  const bk = A.normBook({ people: [{ id: 'pa', name: '가가', roles: ['busan'] }], visits: [vis('2026-12-13'), vis('2026-12-27'), vis('2026-12-28', { days: '월' }), vis('2027-01-03'), vis('2026-12-20', { stay: [{ kind: 'hotel', name: '바다', status: 'done' }] }),
    vis('2027-01-10', { stay: [{ kind: 'hotel', name: '언덕', status: '' }] }), vis('2026-12-26', { days: '토', stay: [] })] });
  const st = A.alertsOf(bk, TD).items.filter(x => x.kind === 'stay').sort((a, b) => (a.date < b.date ? -1 : 1));   // 급함 안 차례는 R4b
  sc.eq('(1207-R R4) 2-4 숙소 미정: 부산 일정 날짜가 오늘부터 21일 안(12/28 까지)이면 급함 · 그 뒤(1/3 · 1/10 예약 전)는 부산 · 정한 숙소 · 하루 일정은 안 물음 · 줄 모양 · 갈 곳 그대로',
    J(st.map(x => [x.date, x.cat, x.main, x.go, x.to.col])), [['2026-12-13', 'urgent', '숙소 미정', '숙소 판', 'stay'], ['2026-12-27', 'urgent', '숙소 미정', '숙소 판', 'stay'], ['2027-01-03', 'busan', '숙소 미정', '숙소 판', 'stay'], ['2027-01-10', 'busan', '숙소 미정', '숙소 판', 'stay']]);
  sc.eq('(1207-R R4) 2-4 경계: 오늘 = 급함 · 21일 뒤 = 급함 · 22일 뒤 · 어제 · 날짜 아님 = 아님 · 기준 21',
    [A.staySoon({ date: TD }, TD), A.staySoon({ date: '2026-12-28' }, TD), A.staySoon({ date: '2026-12-29' }, TD), A.staySoon({ date: '2026-12-06' }, TD), A.staySoon({ date: 'x' }, TD), A.STAY_URGENT_D], [true, true, false, false, false, 21]);
  sc.eq('(1207-R R4) 2-4 교역자 판에는 자기 숙소 줄이 없다(예전처럼 HB 만) — R4b 부터 내 부산 주의 HB 급함만 나눠 받음(hb)', A.alertsOf(bk, TD, { staff: 'pa' }).items.filter(x => x.kind === 'stay').every(x => x.hb && x.cat === 'urgent'), true);
  sc.eq('(1207-R R4 → R4b) 2-4 판단은 core 한 곳 — 숙소 줄은 부산 갈래로 넣고 ALERT_SOON(21일)이 급함으로 올린다', [/add\('busan', 'stay', v\.date,/.test(HTML), A.ALERT_SOON['busan:stay']], [true, 21]);

  // 2-5 예약처 목록 — 처음 둘 · 정해진 id(두 기기가 따로 처음 적어도 같은 줄) · 더하기 · 같은 이름(대소문자) · 차례 · 이름 고치기 · 지우기
  const b = A.normBook(null), b2 = A.normBook(null);
  sc.eq('(1207-R R4) 2-5 처음 목록 = agoda · Trip.com (저장 전에도 보임 · 책은 아직 비어 있음)', [A.bkmList(b).map(o => o.name), b.bkm.length, A.BKM_DEFAULTS], [['agoda', 'Trip.com'], 0, ['agoda', 'Trip.com']]);
  A.bkmEnsure(b, 'u', 10); A.bkmEnsure(b2, 'u', 20);
  sc.eq('(1207-R R4) 2-5 처음 적을 때 정해진 id — 두 기기가 같은 줄', [b.bkm.map(o => o.id), b.bkm.map(o => o.id).join() === b2.bkm.map(o => o.id).join(), b.bkm.every(o => /^bk\|[a-z0-9]+$/.test(o.id))], [b2.bkm.map(o => o.id), true, true]);
  const nb = A.optAdd(b, 'bkm', 'Booking.com', null, 'u', 30), same = A.optAdd(b, 'bkm', 'AGODA', null, 'u', 31);
  sc.eq('(1207-R R4) 2-5 + 추가(맨 끝) · 같은 이름은 대소문자 달라도 그 줄 · 숙소 목록(opts)에는 안 들어감', [A.optList(b, 'bkm').map(o => o.name), same === A.bkmId('agoda'), b.opts.length, A.optStore('bkm'), A.optStore('stay')], [['agoda', 'Trip.com', 'Booking.com'], true, 0, 'bkm', 'opts']);
  const ids0 = A.optList(b, 'bkm').map(o => o.id);
  sc.eq('(1207-R R4) 2-5 끌어 차례(optReorder 한 길) — 바뀌면 true · 그대로면 false', [A.optReorder(b, 'bkm', [ids0[2], ids0[0], ids0[1]], 'u', 40), A.optList(b, 'bkm').map(o => o.name), A.optReorder(b, 'bkm', [ids0[2], ids0[0], ids0[1]], 'u', 41)], [true, ['Booking.com', 'agoda', 'Trip.com'], false]);
  A.optEdit(b, nb, { name: '부킹닷컴' }, 'u', 50);
  sc.eq('(1207-R R4) 2-5 이름 고치기(id 그대로 · 차례 그대로)', A.optList(b, 'bkm').map(o => o.id + ':' + o.name)[0], nb + ':부킹닷컴');

  // 고른 값 — 숙소 줄 차례대로 · 이름으로 다시 맞춤 · 호텔만 · 방문 줄에는 칸이 없다
  const ag = A.bkmId('agoda'), tr = A.bkmId('Trip.com');
  const w = A.normBook({ visits: [{ id: 'v|2026-12-20', who: [], days: '토일', stay: [{ kind: 'hotel', name: '바다', status: 'done' }, { kind: 'home', name: '성도 가정' }, { kind: 'hotel', name: '언덕' }] }] });
  A.bkmEnsure(w, 'u', 1); const v0 = () => w.visits[0];
  sc.eq('(1207-R R4) 2-5 고르기: 숙소 줄마다 · 성도님 댁은 고를 수 없음(비움) · 같은 값이면 안 씀', [A.setStayBk(w, v0(), 0, ag, 'u', 2), A.setStayBk(w, v0(), 2, tr, 'u', 3), A.setStayBk(w, v0(), 1, ag, 'u', 4), A.stayBks(w, v0()), A.setStayBk(w, v0(), 0, ag, 'u', 5)],
    [true, true, false, [ag, '', tr], false]);
  sc.eq('(1207-R R4) 2-5 책에는 sbk 한 줄(부산 일정마다) · 숙소 이름과 예약처 id 만', J(w.sbk), [{ id: 'sb|2026-12-20', at: 3, by: 'u', a: [{ n: '바다', o: ag }, null, { n: '언덕', o: tr }] }]);
  sc.eq('(1207-R R4) 2-5 이름 보이기 · 없으면 빈 글', [A.stayBkName(w, v0(), 0), A.stayBkName(w, v0(), 1), A.stayBkName(w, v0(), 2)], ['agoda', '', 'Trip.com']);
  A.put(w, 'visits', Object.assign({}, v0(), { stay: [v0().stay[2], v0().stay[0], v0().stay[1]] }), 'u', 6);
  sc.eq('(1207-R R4) 2-5 숙소 차례가 바뀌어도(교역자가 빼고 더함) 이름으로 다시 맞춤', A.stayBks(w, v0()), [tr, ag, '']);
  A.put(w, 'visits', Object.assign({}, v0(), { stay: [v0().stay[0], v0().stay[2], { kind: 'hotel', name: '새 호텔' }] }), 'u', 7);
  sc.eq('(1207-R R4) 2-5 빠진 숙소 · 이름이 다른 숙소는 짐작하지 않음(비움)', A.stayBks(w, v0()), [tr, '', '']);
  A.setStayBk(w, v0(), -1, '', 'u', 8);
  sc.eq('(1207-R R4) 2-5 자리만 다시 맞추기(-1, 이 숙소 빼기 뒤) — 고른 값은 그대로 · 사라진 숙소 줄은 지움', [J(A.live(w.sbk)[0].a), A.stayBks(w, v0())], [[{ n: '언덕', o: tr }], [tr, '', '']]);
  A.ensureOpts(w, 'stay', 'u', 9); const hid = A.optList(w, 'stay').find(o => o.name === '언덕');
  A.optEdit(w, hid.id, { name: '언덕 호텔' }, 'u', 10);
  sc.eq('(1207-R R4) 2-5 숙소 목록에서 이름을 고치면 예약처도 따라감', [v0().stay[0].name, A.stayBks(w, v0())[0]], ['언덕 호텔', tr]);
  A.optEdit(w, tr, { name: '트립' }, 'u', 11);
  sc.eq('(1207-R R4) 2-5 예약처 이름을 고치면 고른 숙소에도 새 이름(id 로 이어짐 · 방문 기록은 안 고침)', A.stayBkName(w, v0(), 0), '트립');
  A.drop(w, 'bkm', tr, 'u', 12);
  sc.eq('(1207-R R4) 2-5 예약처를 지우면 고른 숙소에서도 안 보임', A.stayBkName(w, v0(), 0), '');
  sc.eq('(1207-R R4) 2-5 모두 빼면 그 줄은 지우기 표지', [A.setStayBk(w, v0(), 0, '', 'u', 13), J(w.sbk)], [true, [{ id: 'sb|2026-12-20', at: 13, by: 'u', del: true }]]);
  sc.eq('(1207-R R4) 2-5 다듬기: 모양이 다른 id · 예약처 id 아닌 값 · 이름 없는 칸 버림 · 끝 빈칸 걷음 · 빈 줄 버림',
    J([A.normSbk({ id: 'sb|2026-12-20', a: [{ n: '가', o: 'bk|x1' }, { n: '', o: 'bk|x2' }, { n: '다', o: 'o|stay|x' }, null] }), A.normSbk({ id: 'sb|2026-13-40', a: [{ n: '가', o: 'bk|x1' }] }), A.normSbk({ id: 'sb|2026-12-20', a: [] }), A.normBkm({ id: 'bk|ab', name: ' 가 ' }), A.normBkm({ id: 'o|stay|ab', name: '가' })]),
    [{ id: 'sb|2026-12-20', at: 0, by: '', a: [{ n: '가', o: 'bk|x1' }] }, null, null, { id: 'bk|ab', at: 0, by: '', name: '가', ord: 999 }, null]);
  sc.eq('(1207-R R4) 2-5 방문 줄에 새 칸 없음(낡은 앱 · 교역자 앱이 떨군다) · 책의 새 목록 bkm · sbk · 쓰는 칸 그대로 b18',
    [Object.keys(A.normStay({ kind: 'hotel', name: '가', bk: 'bk|x' })).includes('bk'), ['bkm', 'sbk'].every(k => Object.keys(A.LISTS).includes(k)), A.WRITE_FIELD], [false, true, 'b18']);
  const old = J(w); delete old.bkm; delete old.sbk; const mg = A.mergeBook(old, w);
  sc.eq('(1207-R R4) 2-5 낡은 앱 책(bkm · sbk 모름)과 맞춰도 그대로 남음', [mg.bkm.length === w.bkm.length, mg.sbk.length], [true, 1]);
  // 화면 — 숙소 판에 예약처 줄(HB · 호텔만) · 숙소 알약과 같은 손짓(spInit) · 저장은 sbk 로 · 교역자 누름 거름
  const pv = HTML.slice(HTML.indexOf('function bkRowHtml('), HTML.indexOf('function paneVEdit('));
  sc.eq('(1207-R R4) 2-5 화면: 예약처 알약 줄(#bkpills · + 추가 · 예약처 관리) · HB · 호텔만 · 같은 손짓(spInit 이 #bkpills 도) · 저장 = setStayBk(교역자 ✗) · 방문 줄에서 bk 칸 걷음 · 교역자 누름 거름 · 요약에 이름',
    [/id="bkpills"/.test(pv) && /data-act="dbknew"/.test(pv) && /data-vmanage="bkm"/.test(pv), /\$\{hotel && own \? bkRowHtml\(d\) : ''\}/.test(HTML), /closest\('#spills \.spill, #bkpills \.spill'\)/.test(HTML),
      /if \(!isStaff\(\)\) \{ const v2 = curVisit\(\); if \(v2 && setStayBk\(/.test(HTML), /delete s\.bk; delete s\._bkNew; delete s\.bkName;/.test(HTML), /'dbknew'\]\.includes\(d\.act\) \|\| d\.delimg \|\| d\.dbk\)\) return false/.test(HTML), /stayBkName\(S\.book, v, i\)\]\.filter\(Boolean\)/.test(HTML)],
    [true, true, true, true, true, true, true]);
}
// (1207-R R4b) 다가온 미정 → 급함 (HB 12/7) — 지어낸 이름. 오늘 = 2026-12-07(월)
{
  const TD = '2026-12-07';
  sc.eq('(1207-R R4b) 기준 표: 부산 미정 2주 · 숙소 3주 · 상영 1주 · 분당 빈 자리 1주(모두) · 맡지 않는 일 1주 · 극동방송 동행 2주',
    ['busan:who', 'busan:travel', 'busan:lead', 'busan:novisit', 'busan:stay', 'busan:show', 'bd:preach', 'bd:offer', 'bd:lead', 'bd:notice', 'chk:role', 'chk:staff'].map(k => A.alertSoonDays(...k.split(':'))),
    [14, 14, 14, 14, 21, 7, 7, 7, 7, 7, 7, 14]);
  sc.eq('(1207-R R4b) 그대로 두는 것(HB 12/7): 두 주 연속 · 예배팀 미정 · 시트와 다름 · 지운 사람 · 고정 조건 · 원래 급함 · 확인 기타',
    ['chk:twice', 'chk:worship', 'chk:gs', 'chk:gone', 'chk:pin', 'urgent:cancel', 'urgent:overlap'].map(k => A.alertSoonDays(...k.split(':'))), [0, 0, 0, 0, 0, 0, 0]);
  sc.eq('(1207-R R4b) 경계(HB Q1 — 오늘부터 그 날까지 둘 다 넣음): 14일 기준 = 오늘 · 12/21 급함 · 12/22 · 어제 아님',
    ['2026-12-07', '2026-12-21', '2026-12-22', '2026-12-06'].map(d => A.alertCatOf('busan', 'who', d, TD)), ['urgent', 'urgent', 'busan', 'busan']);
  sc.eq('(1207-R R4b) 7일 기준: 12/14 급함 · 12/15 분당 · 상영 12/14 급함 · 맡지 않는 일 12/15 확인',
    [A.alertCatOf('bd', 'offer', '2026-12-14', TD), A.alertCatOf('bd', 'offer', '2026-12-15', TD), A.alertCatOf('busan', 'show', '2026-12-14', TD), A.alertCatOf('chk', 'role', '2026-12-15', TD)], ['urgent', 'bd', 'urgent', 'chk']);
  const bk = A.normBook({ people: [{ id: 'pa', name: '가가', roles: ['busan', 'preach', 'offer'] }, { id: 'pb', name: '나나', roles: ['offer'] }],
    slots: [{ id: '2026-12-13|sun1|preach', who: ['pa'] }],
    visits: [{ id: 'v|2026-12-13', who: ['pa'], days: '토일', stay: [{ kind: 'hotel', name: '바다', status: 'done', cancelBy: '2026-12-10' }] }, { id: 'v|2026-12-20', who: [], days: '토일' }] });
  const R = A.alertsOf(bk, TD), U = R.items.filter(x => x.cat === 'urgent');
  sc.eq('(1217-1) 급함 차례: 날짜순 하나(HB 12/17) · 올린 줄은 원래 갈래(from)를 지님',
    [U.every((x, i) => i === 0 || U[i - 1].date <= x.date), U.find(x => x.kind === 'preach').from], [true, 'bd']);
  sc.eq('(1207-R R4b) 12/20 부산 일정의 교역자 · 숙소 · 교통 · 인도 미정이 급함(2주 · 3주 안) · 12/27 일정 없음은 부산(2주 밖)',
    [['who', 'stay', 'travel', 'lead'].every(k => U.some(x => x.kind === k && x.date === '2026-12-20')), R.items.find(x => x.kind === 'novisit' && x.date === '2026-12-27').cat], [true, 'busan']);
  sc.eq('(1207-R R4b) 개수는 실제 판 갈래로 센다', [R.n.urgent, R.n.urgent === U.length], [U.length, true]);
  // '시트와 다름' 글(HB 12/7 '좀 더 이해하기 쉽게')
  sc.eq('(1207-R R4b) 시트와 다름 글: 무엇이 · 앱 값 · 시트마다 값 · 반영하면 무엇이 되는지',
    J(A.gsAlertText({ label: '부산 교역자', app: '가가', sheet: [{ label: '예배팀', text: '나나' }, { label: '예배위원', text: '' }], want: '나나', why: '' })),
    { main: '부산 교역자 — 앱과 구글 시트가 다릅니다', sub: "앱: 가가 · 예배팀 시트: 나나 · 예배위원 시트: 비움 · '앱에 반영' 을 누르면 앱 값이 바뀝니다: 나나" });
  sc.eq('(1207-R R4b) 반영할 수 없으면 까닭을 한 줄로',
    A.gsAlertText({ label: '부산 교역자', app: '부산 일정 없음', sheet: [{ label: '예배팀', text: '가가' }], want: '', why: '두 시트의 교역자가 서로 다릅니다\n시트를 먼저 맞춰 주세요' }).sub,
    '앱: 부산 일정 없음 · 예배팀 시트: 가가 · 아직 반영 못 함 — 두 시트의 교역자가 서로 다릅니다 — 시트를 먼저 맞춰 주세요');
  sc.eq('(1207-R R4b) 화면: 급함 줄 앞 작은 글(alTag — 원래 갈래 · 관리자와 같이) · 아이콘 · 기간 판 점은 원래 갈래(from) · 시트와 다름은 gsAlertText 한 곳',
    [/<small>\$\{esc\(alTag\(x\)\)\}/.test(HTML), /\(x\.from \|\| x\.cat\) === 'bd' \? \(\/설교/.test(HTML), /filter\(x => \(x\.from \|\| x\.cat\) === tab\)/.test(HTML), /const g = gsAlertText\(x\); add\('chk', 'gs'/.test(HTML)], [true, true, true, true]);
}

// (1207-R R4c) 지운 사람 · 고정 조건은 기간 없이 늘 급함 (HB 12/7 2차) — 지어낸 이름. 오늘 = 2026-12-07
{
  const TD = '2026-12-07';
  const bk = A.normBook({ people: [{ id: 'pa', name: '가가', roles: ['busan'], pin: ['성찬주'] }, { id: 'pz', name: '지운이', del: true }],
    marks: [{ id: A.markId('2027-01-03'), tags: ['성찬주'] }],
    slots: [{ id: A.slotId('2027-01-10', 'sun1', 'preach'), who: ['pz'] }],
    visits: [{ id: 'v|2027-01-03', who: ['pa'], days: '토일' }] });
  const R = A.alertsOf(bk, TD), of = (k) => R.items.filter(x => x.kind === k).map(x => [x.cat, x.date, !!x.up, x.from || '']);
  sc.eq('(1207-R R4c) 한 달 넘게 남아도 급함 · 올린 미정(up)이 아님 — 지운 사람(C2) · 고정 조건(C4)', [J(of('gone')), J(of('pin'))],
    [[['urgent', '2027-01-10', false, '']], [['urgent', '2027-01-03', false, '']]]);
  sc.eq('(1207-R R4c) 표: ALERT_NOW 둘 · 다른 확인(두 주 연속 · 예배팀 미정 · 시트와 다름)은 그대로',
    [J(A.ALERT_NOW), ['twice', 'worship', 'gs'].map(k => A.alertCatOf('chk', k, '2027-01-03', TD))], [['chk:gone', 'chk:pin'], ['chk', 'chk', 'chk']]);
  const U = R.items.filter(x => x.cat === 'urgent');
  sc.eq('(1217-1) 급함 차례: 날짜순 — 1/3 고정 조건이 1/10 지운 사람보다 위', U.findIndex(x => x.kind === 'pin') < U.findIndex(x => x.kind === 'gone'), true);
}

// (1207-R R5) 2-1 숙소 예약 화면 사진을 모든 교역자가 사진 아이콘으로 본다 (HB 12/7) — 지어낸 이름 · 가짜 사진 id
{
  const T0 = 1000, V = 'v|2026-12-20';
  const bk = A.normBook({ people: [{ id: 'pa', name: '가가', roles: ['busan'], email: 'ga@example.com', at: T0 }, { id: 'pb', name: '나나', roles: ['busan'], email: 'na@example.com', at: T0 }],
    visits: [{ id: V, who: ['pa'], days: '토일', at: T0, stayAt: T0, stay: [
      { kind: 'hotel', name: '바다 호텔', status: 'done', cost: 120000, cancelBy: '2026-12-15', imgs: ['img0001', 'img0002'] },
      { kind: 'hotel', name: '언덕 호텔', status: 'cancel', imgs: ['img0002', 'img0003'] }, { kind: 'home', name: '성도 가정', status: 'ask' }] }] });
  const hv = A.hidePriv(bk);
  sc.eq('(1207-R R5) 교역자 화면 책에도 사진 id 가 남는다 · 금액 · 취소 기한은 그대로 걷음', [hv.visits[0].stay.map(s => s.imgs), hv.visits[0].stay[0].cost, hv.visits[0].stay[0].cancelBy],
    [[['img0001', 'img0002'], ['img0002', 'img0003'], undefined], 0, undefined]);
  sc.eq('(1207-R R5) 사진 아이콘 목록 = 그 부산 일정 숙소 사진 전부(겹치면 한 번) — HB · 교역자 같음 · 다른 교역자(그 일정에 없는 분)도 같은 책을 본다',
    [A.visitPics(hv.visits[0]), A.visitPics(bk.visits[0]), A.visitPics({ stay: [] }), A.visitPics({})], [['img0001', 'img0002', 'img0003'], ['img0001', 'img0002', 'img0003'], [], []]);
  sc.eq('(1207-R R5) 사진은 보기만 — 교역자가 쓰는 조각에는 여전히 사진을 싣지 않는다', A.staffPatch('ga@example.com', 'stay', V, hv.visits[0].stay, 5000).visits[V].stay.map(s => s.imgs), [undefined, undefined, undefined]);
  const ab = A.absorb(bk, [{ email: 'ga@example.com', visits: { [V]: { stayAt: 3000, stay: [{ kind: 'hotel', name: '바다 호텔', status: 'done', imgs: ['zzz9999'] }, { kind: 'hotel', name: '언덕 호텔', status: 'cancel' }] } } }]).book.visits[0].stay;
  sc.eq('(1207-R R5) 받아들이기: 사진은 HB 책의 같은 숙소 것 그대로(교역자가 보낸 사진 id 는 안 받음)', ab.map(s => s.imgs), [['img0001', 'img0002'], ['img0002', 'img0003']]);
  sc.eq('(1207-R R5) 화면: 부산 카드 사진 아이콘을 교역자에게도(isStaff 로 가리지 않음 · 누름 vpics · 넘기기 · 받기는 교역자 누름 목록에, 빼기는 아님) · 사진 칸 규칙은 이미 팀 읽기(isMember)',
    [/const pics = visitPics\(v\);/.test(HTML) && ['vpics', 'pvprev', 'pvnext', 'pvsave'].every(a => new RegExp(`const STAFF_ACTS = new Set\\([^\\n]*'${a}'`).test(HTML)) && !/const STAFF_ACTS = new Set\([^\n]*'pvdel'/.test(HTML), /isStaff\(\) \? \[\] : visitPics/.test(HTML), /match \/img\/\{id\} \{\s*allow read: if isOwner\(\) \|\| isMember\(\);/.test(fs.readFileSync(path.join(__dirname, '..', 'docs', 'rotation', 'firestore-rules.md'), 'utf8'))], [true, false, true]);
}

// (1207-R R6b) 종 알림 목록 — 서버가 보낸 줄을 rota/{HB}/bell/{교역자 uid} 에 남기고, 앱은 일정마다 카드 · 안 읽은 수 · NEW 칸을 셈 (HB 12/7 시안 C 목록 + A 누름) — 지어낸 이름만
{
  const TODAY = '2026-12-07', V = 'v|2026-12-20', DAY = 864e5, T1 = Date.parse('2026-12-07T15:12:00+09:00');
  const bk = A.normBook({ people: [{ id: 'p1', name: '가나다', roles: ['preach', 'busan'], email: 'ga@example.com', at: 1 }, { id: 'p2', name: '라마바', roles: ['busan'], email: 'ra@example.com', at: 1 }],
    visits: [{ id: V, who: ['p1'], days: '토일', at: 1, stay: [{ kind: 'hotel', name: '호텔 나', status: 'done', cost: 90000, cancelBy: '2026-12-15' }] }, { id: 'v|2026-12-06', who: ['p1'], days: '금토일', at: 1 }] });
  const L = (k, text) => ({ date: k.split('|')[k.startsWith('v|') ? 1 : 0], k: 'p1|' + k, text });
  const first = [L('2026-12-13|sun2|preach', '12/13(주일) 2부 설교에 배정되었습니다'), L(V + '|s', '12/20(주일) 부산 숙소가 바뀌었습니다(호텔 나)'), L(V + '|t', '12/20(주일) 부산 교통편이 바뀌었습니다(↓ 토 13:00 KTX)'),
    L('v|2026-12-06', '부산 일정 머무는 날이 12/4(금) ~ 12/6(주일)로 바뀌었습니다'), { k: 'p2|' + V + '|s', text: '남의 줄' }, { k: 'p1|v|2026-13-01|s', text: '틀린 날' }];
  let d = A.bellAdd(null, first, 'p1', T1);
  sc.eq('(1207-R R6b) 서버 기록: 그분 몫 줄만 · 열쇠에서 사람 id 뗌 · 글 · 보낸 때만(금액 · 기한 칸 없음) · 틀린 열쇠 버림', [d.ls.map(l => l.k), Object.keys(d.ls[0]).join(), d.at, JSON.stringify(d).includes('90000')],
    [['2026-12-13|sun2|preach', V + '|s', V + '|t', 'v|2026-12-06'], 'k,x,t', T1, false]);
  sc.eq('(1207-R R6b) 카드 열쇠: 부산 일정 = v|날짜(갈래 줄도 같은 카드) · 분당 자리 = b|그 날 · 틀린 것 \'\'', ['2026-12-13|sun2|preach', V, V + '|s', 'v|2026-13-01|s', 'x'].map(A.bellCard), ['b|2026-12-13', V, V, '', '']);
  let C = A.bellCards(d, bk, TODAY);
  sc.eq('(1207-R R6b) 목록(C): 일정 하나 = 카드 하나 · 다가오는 것 날짜 차례 → 지난 것 · 머리 = 날짜 범위 + 부산 / 분당 · 같은 일정 변경은 한 카드에 줄로',
    C.map(c => [c.key, c.title, c.past, c.lines.length, c.un]), [['b|2026-12-13', '12/13(주일) 분당', false, 1, 1], [V, '12/19(토) ~ 12/20(주일) 부산', false, 2, 2], ['v|2026-12-06', '12/4(금) ~ 12/6(주일) 부산', true, 1, 1]]);
  sc.eq('(1207-R R6b) 종 숫자 = 안 읽은 줄 수 · 한 자리 · 10부터 \'9+\' · 0 이면 글 없음(옅은 종) · 탭 셈 = 카드 수', [A.bellUnread(d), [0, 1, 9, 10, 37].map(A.bellBadge), JSON.stringify(A.bellTabs(C))],
    [4, ['', '1', '9', '9+', '9+'], '{"all":3,"bs":2,"bd":1}']);
  sc.eq('(1207-R R6b) 카드 줄 글: 머리와 겹치는 날짜 · \'부산\' 을 뗌(\'부산 일정 …\' 은 그대로)', ['12/20(주일) 부산 숙소가 바뀌었습니다(호텔 나)', '12/19(토) ~ 12/20(주일) 부산 일정에 배정되었습니다', '12/13(주일) 2부 설교에 배정되었습니다', '부산 일정 머무는 날이 12/4(금) ~ 12/6(주일)로 바뀌었습니다'].map(A.bellShort),
    ['숙소가 바뀌었습니다(호텔 나)', '부산 일정에 배정되었습니다', '2부 설교에 배정되었습니다', '부산 일정 머무는 날이 12/4(금) ~ 12/6(주일)로 바뀌었습니다']);
  sc.eq('(1207-R R6b) 누름(A): NEW 칸 = 안 읽은 줄의 갈래(숙소 → stay · 교통 → travel · 머무는 날 → who) · 분당은 그 자리 id', [J(A.bellNewOf(C[1])), J(A.bellNewOf(C[0])), J(A.bellNewOf(C[2])),
    J(Object.keys(A.BELL_NEW).map(k => A.BELL_NEW[k].join('+')))],
    [{ vsec: ['stay', 'travel'], slots: [] }, { vsec: [], slots: ['2026-12-13|sun2|preach'] }, { vsec: ['who'], slots: [] }, ['stay', 'travel', 'ev', 'meet', 'mate', 'issue+note', 'sat']]);
  // 카드를 누름 → 그 카드만 읽음(rd = 그 카드 줄의 가장 늦은 때 — 기기 시계와 상관없음)
  d.rd = A.bellRead(d, V);
  C = A.bellCards(d, bk, TODAY);
  sc.eq('(1207-R R6b) 누르면 그 카드만 읽음 · 종 숫자 줄어듦 · 읽은 카드를 다시 누르면 마지막 알림 한 통의 칸이 NEW', [J(d.rd), C.map(c => c.un), A.bellUnread(d), J(A.bellNewOf(C[1]).vsec)],
    [{ [V]: T1 }, [1, 0, 1], 2, ['stay', 'travel']]);
  // 한 시간 뒤 같은 일정에 또 변경 → 그 카드에 쌓이고 다시 안 읽음(새 줄만)
  const T2 = T1 + 3600e3; d = A.bellAdd(d, [L(V + '|m', '12/20(주일) 부산 모임이 정해졌습니다(청년셀)')], 'p1', T2); C = A.bellCards(d, bk, TODAY);
  sc.eq('(1207-R R6b) 같은 일정의 다음 변경은 그 카드에 쌓임(새 것 먼저) · 새 줄만 안 읽음 · NEW = 새 줄 칸만 · 읽음 표시 남음', [C[1].lines.map(l => [A.bellShort(l.x), l.un]), C[1].un, J(A.bellNewOf(C[1]).vsec), d.rd[V]],
    [[['모임이 정해졌습니다(청년셀)', true], ['숙소가 바뀌었습니다(호텔 나)', false], ['교통편이 바뀌었습니다(↓ 토 13:00 KTX)', false]], 1, ['meet'], T1]);
  sc.eq('(1207-R R6b) 지운 부산 일정(책에 없음) 카드는 그 날만 머리에 · 틀린 문서 · 빈 문서는 빈 목록', [A.bellCards(d, A.normBook(null), TODAY)[1].title, A.bellCards({ ls: 'x', rd: [] }, bk, TODAY).length, A.bellUnread(null), A.bellCards(null, bk, TODAY).length],
    ['12/20(주일) 부산', 0, 0, 0]);
  // 90일 · 상한 · 사라진 카드의 읽음 표시
  const T3 = T1 + 91 * DAY, d3 = A.bellAdd(d, [L('2027-03-14|sun1|offer', '3/14(주일) 1부 헌금에 배정되었습니다')], 'p1', T3);
  sc.eq('(1207-R R6b) 90일 지난 줄은 지움 · 그 카드의 읽음 표시도 뺌', [d3.ls.map(l => l.k), J(d3.rd)], [['2027-03-14|sun1|offer'], {}]);
  let big = null; for (let i = 0; i < A.BELL_MAX + 30; i++) big = A.bellAdd(big, [L('2026-12-27|sun2|preach', '줄 ' + i)], 'p1', T1 + i);
  sc.eq('(1207-R R6b) 줄 상한 BELL_MAX — 오래된 것부터 버림 · 글은 BELL_X 자까지', [big.ls.length, big.ls[0].x, A.bellAdd(null, [L(V + '|n', 'ㄱ'.repeat(500))], 'p1', T1).ls[0].x.length, A.BELL_DAYS],
    [A.BELL_MAX, '줄 30', 200, 90]);
  sc.eq('(1207-R R6b) 다듬기: 모르는 카드 읽음 표시 · 글 없는 줄 · 때 없는 줄 버림', J(A.bellNorm({ ls: [{ k: V + '|s', x: '가', t: 5 }, { k: V + '|s', x: '', t: 6 }, { k: V + '|s', x: '나' }], rd: { [V]: 5, 'b|2026-01-01': 3, x: 1 } })),
    { ls: [{ k: V + '|s', x: '가', t: 5 }], rd: { [V]: 5 } });
  // 화면 · 규칙 자리
  const RULES = fs.readFileSync(path.join(__dirname, 'rules', 'rota.rules'), 'utf8'), bellR = (RULES.match(/match \/bell\/\{sid\} \{[\s\S]*?\n      \}/) || [''])[0];
  sc.eq('(1207-R R6b) 보안 규칙: bell 은 그 uid 본인만 읽음(팀일 때) · 본인은 rd 칸만 고침 · 만들기 · 지우기는 서버만(규칙 없음)', [/allow read: if signedIn\(\) && request\.auth\.uid == sid && \(isOwner\(\) \|\| isMember\(\)\)/.test(bellR),
    /affectedKeys\(\)\.hasOnly\(\['rd'\]\)/.test(bellR), /allow (create|delete|write)/.test(bellR)], [true, true, false]);
  const ui = HTML.slice(HTML.indexOf('</script>', HTML.indexOf('<script id="rotation-core">')));
  sc.eq('(1207-R R6b) 화면: 종은 이름 알약(Aa) 왼쪽 · 숫자는 왼쪽 기준 자리(left) · 판 kind bell · 교역자 누름 목록에 bell · 읽음은 rd 칸만 update', [
    HTML.indexOf('data-act="bell"') > 0 && HTML.indexOf('data-act="bell"') < HTML.indexOf('data-act="namefmt"'), /\.bellbtn \.bcnt\{[^}]*left:/.test(HTML) && !/\.bellbtn \.bcnt\{[^}]*right:/.test(HTML),
    /bell: paneBell/.test(ui), /const STAFF_ACTS = new Set\([^\n]*'bell'/.test(HTML), /collection\('bell'\)\.doc\(FB\.user\.uid\)\.update\(\{ rd \}\)/.test(ui), /touch-action:\s*pan-y/.test(ui)], [true, true, true, true, true, false]);
}

console.log('\n(1207-3) 부산 캠퍼스 출석 입력 — 이미 적힌 분 · 미리 눌러 두기 · 누름 · 저장 계획 · 부산 일정 안 예배 · 출석 미입력');
{
  const H = ['타임스탬프', '예배 날짜', '작성자', '예배 이름', '출석\n인원', '가온', '나래', '다솜', '특이 사항', '라온'];
  const row = (d, svc, ...o) => { const [y, m, dd] = d.split('-'); return [`${y}. ${+m}. ${+dd} 오후 1:00:00`, `${+m}. ${+dd}`, '김교역', svc, o.filter(Boolean).length, ...o]; };
  const resp = A.attReadResp([H, row('2026-11-29', '주일 1부 대예배', 'O', 'O', ''), row('2026-11-22', '주일 1부 대예배', 'O', '', ''), row('2026-11-15', '주일 1부 대예배', 'O', '', 'O'),
    row('2026-11-15', '주일 2부 대예배', '', 'O', 'O'), row('2026-11-13', '금요 예배', '', '', 'O')]);
  const copy = A.attModel(resp, {}, [], '출석부');
  sc.eq('(1207-3) 처음 고를 예배 · 이름 · 차례(금요 · 주일 1부 · 주일 2부 · 라이프라인 · 특별)', [A.baKindOf('2026-12-04'), A.baKindOf('2026-12-06'), A.baKindOf('2026-12-09'), A.BA_SVC.map(x => x.l)],
    ['F', '1', 'X', ['금요', '주일 1부', '주일 2부', '라이프라인', '특별']]);
  const recs = [{ d: '2026-12-06', k: '1', n: ['가온'], ts: 10 }, { d: '2026-12-06', k: '1', n: ['가온', ' 나래 '], ts: 20 }, { d: '2026-12-06', k: '2', n: ['다솜'], ts: 30 }];
  sc.eq('(1207-3) 이미 적힌 분 = 그 날 · 그 예배의 가장 늦은 줄', [J(A.baDone(recs, '2026-12-06', '1')), A.baDone(recs, '2026-12-06', 'L').has], [{ m: { 가온: '가온', 나래: '나래' }, has: true }, false]);
  const pre = A.baPre(copy, '2026-12-06', '1');
  sc.eq('(1207-3) 미리 눌러 두기 = 앞 12주 같은 예배(사본) · 온 주 / 열린 주 · 진하기', J(pre), { 가온: { name: '가온', n: 3, of: 3, f: 3 }, 나래: { name: '나래', n: 1, of: 3, f: 1 }, 다솜: { name: '다솜', n: 1, of: 3, f: 1 } });
  sc.eq('(1207-3) 특별 · 사본 없음 · 그 주 뒤는 안 셈', [J(A.baPre(copy, '2026-12-06', 'X')), J(A.baPre(null, '2026-12-06', '1')), Object.keys(A.baPre(copy, '2026-11-22', '1')).length], [{}, {}, 2]);
  const done = { 다솜: '다솜' };
  sc.eq('(1207-3 ⑤) 누름 — 미리 눌림 없음 · 처음 = 적힌 분만 켜짐 · 누르면 뒤집힘 · 처음 모양으로 돌아오면 지움', [A.baOn('가온', done, {}), A.baOn('다솜', done, {}), A.baTap('가온', done, {}), A.baTap('가온', done, { 가온: true }), A.baTap('다솜', done, {}), A.baTap('다솜', done, { 다솜: false })],
    [false, true, true, undefined, false, undefined]);
  sc.eq('(1207-3 ⑤) 문지르기 = 첫 알약과 같은 상태(적힌 분도)', [A.baSet('가온', done, true), A.baSet('가온', done, false), A.baSet('다솜', done, false), A.baSet('다솜', done, true)], [true, undefined, false, undefined]);
  sc.eq('(1207-3 ⑤) 고친 것 = 켜졌는데 안 적힌 분(더함) · 꺼졌는데 적힌 분(뺌) — 저장 뒤 sel 을 비우면 적힌 분은 켜진 채', [J(A.baDelta({ 다솜: '다솜', 나래: '나래' }, { 가온: true, 나래: false }, ['가온', '나래', '다솜', '라온'])), J(A.baDelta({ 다솜: '다솜' }, {}, ['다솜', '가온']))],
    [{ add: ['가온'], del: ['나래'] }, { add: [], del: [] }]);
  sc.eq('(1207-3 ⑤) 요일 — 금요 = 금 · 주일 셋 = 주일 · 특별 = 아무 날', [['F', '1', '2', 'L', 'X'].map(k => A.baDayOk('2026-12-04', k)), ['F', '1', '2', 'L', 'X'].map(k => A.baDayOk('2026-12-06', k)), ['F', '1', 'X'].map(k => A.baDayOk('2026-12-09', k))],
    [[true, false, false, false, true], [false, true, true, true, true], [false, false, true]]);
  sc.eq('(1207-3 ⑤) 처음 고르는 예배는 늘 요일에 맞음 · 기간 처음 값 4주(1 ~ 12)', [['2026-12-04', '2026-12-06', '2026-12-09'].every(d => A.baDayOk(d, A.baKindOf(d))), A.BA_WIN_DEF, A.BA_WIN], [true, 4, 12]);
  sc.eq('(1207-3 ⑤) 위 모음 ㄱㄴㄷ순 = 가나다(자주 온 순과 같은 사람)', [A.baTop(['나래', '가온', '다솜'], pre, {}, true), A.baTop(['나래', '가온', '다솜'], pre, {}, false)], [['가온', '나래', '다솜'], ['가온', '나래', '다솜']]);
  sc.eq('(1207-3) 명단 = 바탕 + 미리 + 이미 · 가나다 · 띄어쓰기 무시 하나', A.baNames(['라온', '가 온'], pre, done), ['가 온', '나래', '다솜', '라온']);
  sc.eq('(1207-3) 위 모음 = 미리 눌린 분(이미 적힌 분 빼고) 많은 순', A.baTop(['가온', '나래', '다솜'], pre, done), ['가온', '나래']);
  sc.eq('(1207-3) 저장 계획 = 그 예배 전체 명단(이미 적힌 분 − 뺄 예정 + 새로)', [J(A.baPlan({ 다솜: '다솜', 나래: '나래' }, ['가온', '나래'], { 나래: 'del' })), A.baPlan({ 다솜: '다솜' }, [], {}).same],
    [{ names: ['다솜', '가온', '나래'], add: 2, del: 1, same: false, over: false }, true]);
  const bk = A.normBook({ people: [{ id: 'p1', name: '가온', at: 1 }, { id: 'p2', name: '나래', at: 1 }], visits: [{ id: 'v|2026-12-06', who: ['p1'], days: '금토일', at: 1 },
    { id: 'v|2026-11-22', who: ['p2'], days: '토일', evs: [{ d: '2026-11-21', n: '청년 집회', m: 'staff' }], at: 1 }] });
  const v1 = bk.visits.find(v => v.date === '2026-12-06'), v2 = bk.visits.find(v => v.date === '2026-11-22');
  sc.eq('(1207-3) 부산 일정 안 예배 — 금요(그 주 이름) · 주일 셋 · 더한 예배(특별)', [A.baSvcs(bk, v1).map(x => x.d.slice(5) + ' ' + x.n), A.baSvcs(bk, v2).map(x => x.k + ' ' + x.n)],
    [['12-04 금요' + (A.friName('2026-12-06') ? ' ' + A.friName('2026-12-06') : ''), '12-06 주일 1부', '12-06 주일 2부', '12-06 라이프라인'], ['X 청년 집회', '1 주일 1부', '2 주일 2부', 'L 라이프라인']]);
  const st = { cov: [['2026-11-10', '2026-12-07']], recs: [{ d: '2026-12-04', k: 'F', n: ['가온'], ts: 1 }, { d: '2026-12-06', k: '1', n: ['가온'], ts: 2 }] };
  const have = A.baHave(copy, st), haveC = A.baHave(copy, null);
  sc.eq('(1207-3) 적혔나 — 서버 창 먼저 · 없으면 사본(특별 · 사본 뒤는 모름)', [have('2026-12-06', '1'), have('2026-12-06', '2'), haveC('2026-11-15', '2'), haveC('2026-11-22', '2'), haveC('2026-11-21', 'X'), haveC('2026-12-06', '1')], [1, 0, 1, 0, -1, -1]);
  const m1 = A.baMissing(bk, v1, '2026-12-07', have);
  sc.eq('(1207-3) 미입력 = 일정 하나에 한 줄 · 날짜 = 처음 빠진 예배', [m1.d, m1.list.map(x => x.n)], ['2026-12-06', ['주일 2부', '라이프라인']]);
  sc.eq('(1207-3) 예배 날 전에는 안 뜸 · 다 적히면 없음 · 모르면 짐작 안 함', [A.baMissing(bk, v1, '2026-12-03', have), A.baMissing(bk, v1, '2026-12-07', () => 1), A.baMissing(bk, v1, '2026-12-07', () => -1)], [null, null, null]);
  const al = A.alertsOf(bk, '2026-12-08', { att: have }).items.filter(x => x.kind === 'batt');
  sc.eq('(1207-3) 챙길 것 급함 — 출석 미입력 · 예배 이름 · 출석 판 · D+n(지난 일정도)', al.map(x => [x.cat, x.main, x.sub, x.go, x.date, A.ddText(x.dd), J(x.to)]),
    [['urgent', '출석 미입력', '청년 집회 · 주일 1부 · 주일 2부 · 라이프라인', '출석 판', '2026-11-21', 'D+17', { batt: { d: '2026-11-21', k: 'X' } }], ['urgent', '출석 미입력', '주일 2부 · 라이프라인', '출석 판', '2026-12-06', 'D+2', { batt: { d: '2026-12-06', k: '2' } }]]);
  sc.eq('(1207-3) 교역자 판은 자기 부산 일정만 · att 없으면 줄 없음', [A.alertsOf(bk, '2026-12-08', { att: have, staff: 'p2' }).items.filter(x => x.kind === 'batt').map(x => x.date), A.alertsOf(bk, '2026-12-08', {}).items.some(x => x.kind === 'batt')], [['2026-11-21'], false]);
  const ui = HTML.slice(HTML.indexOf('</script>', HTML.indexOf('<script id="rotation-core">')));
  sc.eq('(1207-3) 화면 자리: 종 왼쪽 아이콘 · 3-3 좌상단 · 판 kind batt · 교역자 누름 · 서버 rotaAtt · 명단 gs/attnames · 실제 시트 id 없음', [
    HTML.indexOf('data-act="batt"') > 0 && HTML.indexOf('data-act="batt"') < HTML.indexOf('data-act="bell"'), /data-act="batt"[^`]*?\$\{BA_ICON\}/.test(ui.slice(ui.indexOf('function paneAtt'), ui.indexOf('function paneAtt') + 600)),
    /batt: paneBatt/.test(ui), /const STAFF_ACTS = new Set\([^\n]*'batt'/.test(HTML), /cloudfunctions\.net\/rotaAtt'/.test(ui), /'attnames'/.test(ui), /['"`][\w-]{40,46}['"`]/.test(ui.slice(ui.indexOf('const BA_FN'), ui.indexOf('function openPane(p)')))], [true, true, true, true, true, true, false]);
  const bp = ui.slice(ui.indexOf('function paneBatt'), ui.indexOf('function baPaint'));
  sc.eq('(1207-3 ⑤) 판: 알약 = 켜짐(me) · 꺼짐(no) 둘뿐(done · pre · del 회색 ✗) · 정렬 [자주 온 순 | ㄱㄴㄷ순](처음 ㄱㄴㄷ) · 기간 슬라이더 1 ~ 12 · n주 동안 · 전체 선택 · 요일 안 맞는 알약 흐림 · 막고 토스트 · 저장 전 다시 읽어 고친 것만 얹음', [
    /class="bkp \$\{on \? 'me' : 'no'\}"/.test(ui), !/bkp \$\{cls\}|'done' \+ \(/.test(ui), /자주 온 순<\/button><button data-act="basort" data-v="abc"[^>]*>ㄱㄴㄷ순/.test(bp), /abc = PREF\.baSort !== 'freq'/.test(bp),
    /type="range" data-bawin min="1" max="\$\{BA_WIN\}"/.test(bp), /주 동안<\/span>/.test(bp), /data-baall/.test(bp) && />전체 선택</.test(bp), /baDayOk\(P\.d, x\.k\) \? '' : ' class="off"'/.test(bp),
    /a === 'bakind' && d\.v !== P\.k && !baDayOk\(P\.d, d\.v\)\) \{ toast\(/.test(ui), /if \(!DEMO\) await baLoad\(P\.d, P\.d\);\s*const fresh = baDone\(BA\.st\.recs, P\.d, P\.k\)\.m, pl = baPlan\(fresh, c\.add, delSt\)/.test(ui)],
    [true, true, true, true, true, true, true, true, true, true]);
  sc.eq('(1207-3 ⑧) 자주 온 분 위로 — 이 기기에만(PREF.baTop · 처음 꺼짐 · 켜면 위에서 내려오고 끄면 접혀 올라감 — baTopToggle) · 끄면 묶음 · 정렬 · 슬라이더 · 전체 선택이 함께 빠짐 · 슬라이더는 칸 없이(step any) 끌고 놓을 때 그 주에 붙음 · 끄는 동안 다시 그리지 않음', [
    /data-act="batopon" aria-pressed="\$\{PREF\.baTop === true\}">자주 온 분 위로/.test(bp), /topOn = !qOn && P\.k !== 'X' && PREF\.baTop === true/.test(bp), /a === 'batopon'\) \{ baTopToggle\(\)/.test(ui),
    /data-bawin min="1" max="\$\{BA_WIN\}" step="any"/.test(bp), /e\.target\.value = PREF\.baWin; savePref\(\); renderPane\(\)/.test(ui), /\.bksort input\[type=range\]\{[^}]*height:44px/.test(HTML)],
    [true, true, true, true, true, true]);
  sc.eq('(1207-3 ⑨) 묶음 켜기 · 끄기 애니메이션 — 묶음 판 #bktopsec 높이 · 투명도로 접고 폄(ease 곡선) · 움직임 줄이기면 바로 · 도는 동안 다시 누름 무시 · 끄기는 다 접힌 뒤에 저장 · 다시 그림', [
    /id="bktopsec"/.test(ui), /function baTopToggle\(\) \{\s*if \(BA\.topAnim\) return/.test(ui), /if \(!sec \|\| quiet\(\)\) return done\(\)/.test(ui), /sec\.style\.height = '0px'; sec\.style\.opacity = '0'/.test(ui), /BA_TOP_EASE = 'cubic-bezier\(\.22,\.8,\.24,1\)'/.test(ui)],
    [true, true, true, true, true]);
  {   // (1207-3 ⑩) HB 피드백 R 8 · 9 — 특이 사항 글 칸 · 옆으로 끌어 여럿 고르기
    const recs = [{ d: '2026-12-06', k: '2', n: ['가온'], ts: 1, t: '스텝 1명' }, { d: '2026-12-06', k: '2', n: ['가온', '나래'], ts: 2, t: '방문자 1명' }, { d: '2026-12-06', k: '1', n: ['다솜'], ts: 3 }];
    sc.eq('(1207-3 ⑩) 특이 사항 지금 값 = 그 날 · 그 예배 가장 늦은 줄 글 · 없으면 빈 글', [A.baNote(recs, '2026-12-06', '2'), A.baNote(recs, '2026-12-06', '1'), A.baNote(recs, '2026-12-04', 'F')], ['방문자 1명', '', '']);
    sc.eq('(1207-3 ⑩) 보낼 글 — 손대지 않음(undefined) = 다시 읽은 글을 이어 적음 · 고쳤으면 내 글(지움 = 빈 글) · 앞뒤 빈칸 · 상한', [A.baNoteSend('다른 분 글', undefined), A.baNoteSend('다른 분 글', '  내 글 '), A.baNoteSend('다른 분 글', ''), A.baNoteSend('', 'x'.repeat(900)).length],
      ['다른 분 글', '내 글', '', A.BA_NOTE_MAX]);
    const bp = ui.slice(ui.indexOf('function paneBatt'), ui.indexOf('function baPaint'));
    sc.eq('(1207-3 ⑩) 글 칸 = 판 맨 아래(저장 단추 위) · 이름 그대로 · 치는 동안 다시 그리지 않고 단추만 · 저장 = 다시 읽은 뒤 baNoteSend · 서버에 note · 칸 없음 알림 · 바꾸면 지움', [
      bp.indexOf('class="bknote"') > bp.indexOf('baGroups(P, rest)') && bp.indexOf('class="bknote"') < bp.indexOf('class="bkfoot"'), /특이 사항 <small>\(스텝, 방문자, 결석 사유, 온라인 참석 등\)<\/small>/.test(bp),
      /matches\('\[data-banote\]'\)[\s\S]{0,400}b\.outerHTML = baSaveBtn\(P, c\)/.test(ui) && !/matches\('\[data-banote\]'\)[^\n]*renderPane/.test(ui),
      /const fresh = baDone\(BA\.st\.recs, P\.d, P\.k\)\.m, pl = baPlan\(fresh, c\.add, delSt\);\s*const fn = baNoteSend\(baNote\(BA\.st\.recs, P\.d, P\.k\)\), note = baNoteSend\(fn, P\.note\)/.test(ui),
      /bafn\('\/add', \{[^}]*note \}\)/.test(ui), /noNote = !!j\.noNote/.test(ui), /P\.add = \[\]; P\.undo = ''; P\.note = undefined;/.test(ui)], [true, true, true, true, true, true, true]);
    sc.eq('(1207-3 ⑩) 끌어 고르기 — 길게 누름 없음(setTimeout ✗) · 옆으로 먼저 = 문지르기(baTap 다음 baSet) · 위아래 먼저 = 스크롤 · 알약 pan-y · 끝의 누름 버림', [
      !/BA\.t = setTimeout/.test(ui), /if \(Math\.abs\(dy\) >= Math\.abs\(dx\) \|\| S\.pane !== Q\.P\) return;/.test(ui), /B\.P\.sel\[k\] = baSet\(k, c\.done, B\.v\)/.test(ui), /\.bkp\{[^}]*touch-action:pan-y/.test(HTML), /BA\.eat = Date\.now\(\)/.test(ui)], [true, true, true, true, true]);
  }
  {   // (1207-3 ⑦) 알약 아래 = 마지막 온 날(예배 갈래 무관 · 그 날짜 앞) — 사본 지문 + 읽은 시트 줄
    const copy = { wk0: '2026-11-01', held: 'ffff00', ppl: [{ n: '가온', a: '0200' }, { n: '나래', a: '1000' }, { n: '다솜', a: '0001' }, { n: '라온', a: '0040' }] };
    const recs = [{ d: '2026-11-20', k: 'F', n: ['나래'], ts: 1 }, { d: '2026-11-29', k: '2', n: ['다솜'], ts: 1 }, { d: '2026-11-29', k: '2', n: ['가온'], ts: 2 }, { d: '2026-12-06', k: '1', n: ['가온'], ts: 1 }];
    sc.eq('(1207-3 ⑦) 마지막 온 날 — 금 = 주일 -2일 · 같은 날 · 예배는 늦게 적은 줄 · 그 날짜 당일 · 뒤는 안 셈', J(A.baLast(copy, recs, '2026-12-06')),
      J({ 가온: '2026-11-29', 나래: '2026-11-20', 다솜: '2026-11-20', 라온: '2026-11-15' }));
    sc.eq('(1207-3 ⑦) 빈 것 · 틀린 날짜', [A.baLast(null, [], '2026-12-06'), A.baLast(copy, recs, 'x')], [{}, {}]);
    sc.eq('(1207-3 ⑦) 알약 작은 글 = 마지막 온 날(n/of 셈 ✗)', [/<small>\$\{l\.slice\(0, 4\) === P\.d\.slice\(0, 4\) \? mdOf\(l\)/.test(ui), !/\$\{p\.n\}\/\$\{p\.of\}/.test(ui)], [true, true]);
  }
  sc.eq('(1207-3) 이름 찾기 · 더하기는 관리자만(isOwner 안에서만 그림)', /const adm = isOwner\(\) \|\| \(DEMO && !VA\.on\)/.test(ui) && /adm \? `<div class="bksrch/.test(ui), true);
}

// (1207-P) HB 12/8 '열고 36초 · 팀 34.2' — 다시 열 때 팀 찾기(rota 를 team 으로 묻는 것)의 답을 기다려야 책을 받기 시작했다.
//   지난번 답이 이 기기에 있고 마지막 역할과 같으면 바로 시작하고, 팀 찾기는 책을 받은 뒤 뒤에서 한 번(달라졌으면 그때 역할을 바꿈).
{
  const ui = HTML.slice(HTML.indexOf('</script>', HTML.indexOf('<script id="rotation-core">')));
  const fn = (name) => { const i = HTML.indexOf('function ' + name + '('); let d = 0, j = HTML.indexOf('{', i); for (; j < HTML.length; j++) { if (HTML[j] === '{') d++; else if (HTML[j] === '}' && !--d) break; } return HTML.slice(i, j + 1); };
  const mk = (ls, fb) => { const c = { LS: ls, FB: fb, ROLE_KEY: 'rota_role_v1', calls: [] };
    vm.createContext(c);
    vm.runInContext(`const VA = { on: false };
function lsGet(k, d) { return k in LS ? LS[k] : d; }
      function stopListen() { calls.push('stop'); } function startStaff(u, t) { calls.push('staff:' + t); FB.role = 'staff'; FB.team = t; }
      function startOwner(u) { calls.push('owner'); FB.role = 'owner'; } function startGuest(u) { calls.push('guest'); FB.role = 'guest'; }
      ${fn('svGateRole')}\n${fn('roleFast')}\n${fn('teamRecheck')}`, c); return c; };
  const u = { uid: 'u1' };
  const rf = (ls, pass) => JSON.parse(JSON.stringify(mk(ls, {}).roleFast(u, pass)));
  sc.eq('(1207-P) 빠른 길 — 관리자(비밀번호 · 지난 답 "" · 마지막 owner) · 교역자(지난 답 팀 id · 마지막 staff) · 처음 기기(답 없음) · 역할이 어긋남 · 손님은 기다림',
    [rf({ rota_role_v1: 'owner', rota_team_u1: '' }, true), rf({ rota_role_v1: 'staff', rota_team_u1: 'hb' }, false), rf({ rota_role_v1: 'owner' }, true),
      rf({ rota_role_v1: 'staff', rota_team_u1: '' }, true), rf({ rota_role_v1: 'guest', rota_team_u1: '' }, false), rf({ rota_role_v1: 'owner', rota_team_u1: '' }, false), rf({ rota_role_v1: 'out', rota_team_u1: '' }, true)],
    [{ role: 'owner', team: '' }, { role: 'staff', team: 'hb' }, null, null, null, null, null]);
  const rc = (fb, team, pass, user) => { const c = mk({}, Object.assign({ user: u }, fb)); if (user) c.FB.user = user; c.teamRecheck(u, team, pass); return c.calls.join(','); };
  sc.eq('(1207-P) 뒤에서 온 팀 찾기 답 — 같으면 아무것도 안 함 · 관리자가 남의 팀이면 교역자로 · 교역자가 빠지면 손님 · 다른 팀이면 그 팀 · 그 사이 계정이 바뀌면 버림',
    [rc({ role: 'owner' }, '', true), rc({ role: 'staff', team: 'hb' }, 'hb', false), rc({ role: 'owner' }, 'hb', true), rc({ role: 'staff', team: 'hb' }, '', false),
      rc({ role: 'staff', team: 'hb' }, 'x', false), rc({ role: 'owner' }, 'hb', true, { uid: 'u2' }), rc({ role: 'guest' }, 'hb', false)],
    ['', '', 'stop,staff:hb', 'stop,guest', 'stop,staff:x', '', '']);
  const init = ui.slice(ui.indexOf('async function fbInit('), ui.indexOf('async function fbLogin('));
  sc.eq('(1207-P) 열 때 — 빠른 길이면 팀 찾기를 기다리지 않고 바로 시작 · 책을 받은 뒤(관리자 · 교역자 둘 다) 또는 15초 뒤 팀 찾기 · 듣기를 걷으면 미뤄 둔 팀 찾기도 버림 · 막힘(permission-denied)은 처음 한 번 "" 로 남김 · 개발자 줄 "팀 확인"',
    [/const fast = roleFast\(u, pass\);\s*if \(fast\) \{ perfMark\('team'\); if \(fast\.role === 'staff'\) startStaff\(u, fast\.team\); else startOwner\(u\);/.test(init),
      (ui.match(/if \(FB\.teamLater\) setTimeout\(\(\) => FB\.teamLater && FB\.teamLater\(\), 0\)/g) || []).length, /setTimeout\(\(\) => \{ if \(FB\.teamLater && FB\.user === u\) FB\.teamLater\(\); \}, 15000\)/.test(init),
      /function stopListen\(\) \{[^\n]*FB\.teamLater = null;/.test(ui), /e\.code === 'permission-denied' && lsGet\(memo, null\) === null\) \{ lsSet\(memo, ''\); return ''; \}/.test(ui), /\['q', '팀 확인'\]/.test(ui)],
    [true, 2, true, true, true, true]);
}


console.log('\n(1204 ⑤) 출석부 입력 알림 — 시각표 · 가장 늦은 예배 한 줄 · 미작성 종합 · 글 · 받는 곳 · 다음 때');
{
  const ms = s => Date.parse(s + ':00+09:00'), hm = x => new Date(x + 9 * 3600e3).toISOString().slice(5, 16).replace('T', ' ');
  const bk = A.normBook({ people: [{ id: 'p1', name: '가온', email: 'a@x.kr', at: 1 }, { id: 'p2', name: '나래', at: 1 }],
    visits: [{ id: 'v|2026-12-13', who: ['p1'], days: '금토일', at: 1 }, { id: 'v|2026-12-20', who: [], days: '금토일', at: 1 },
      { id: 'v|2027-01-10', who: ['p2'], days: '금토일', evs: [{ d: '2027-01-09', n: '성탄 집회', t: '19:00', m: 'staff' }, { d: '2027-01-08', n: '성탄 예배', t: '오전' }], at: 1 }] });
  const v1 = bk.visits.find(v => v.date === '2026-12-13'), v2 = bk.visits.find(v => v.date === '2026-12-20'), v3 = bk.visits.find(v => v.date === '2027-01-10');
  sc.eq('(1204 ⑤) 시작 시각(HB 12/8) 금요 20:00 · 1부 8:20 · 2부 10:40 · 라이프라인 18:00 · 특별은 예배 칸 때(HH:MM 만)',
    [J(A.BA_START), hm(A.baStartMs({ d: '2027-01-09', k: 'X', t: '19:00' })), hm(A.baStartMs({ d: '2027-01-08', k: 'X' }))], [{ 1: '08:20', 2: '10:40', F: '20:00', L: '18:00' }, '01-09 19:00', '01-08 23:59']);
  sc.eq('(1204 ⑤) 특별예배 시각 글 — HH:MM 만 싣고 \'오전\' 같은 말은 짐작 ✗', A.baSvcs(bk, v3).filter(x => x.k === 'X').map(x => x.n + '|' + (x.t || '')), ['성탄 예배|', '성탄 집회|19:00']);
  const sl = A.baSlots(bk, v1).map(o => hm(o.at) + ' ' + o.k + o.n);
  sc.eq('(1204 ⑤) 시각표 — 금 1 · 2차(+1:30 · 2:30) · 토 10 · 14 · 22 · 1부(+1 · +1:30) · 1부 뒤 없음 · 2부 · 주일 15 · 17 · LL · 23:05 · 월 0:05 · 10 · 14 · 17 · 화 10',
    sl, ['12-11 21:30 F1', '12-11 22:30 F2', '12-12 10:00 Fa1', '12-12 14:00 Fa2', '12-12 22:00 Fa3', '12-13 09:20 11', '12-13 09:50 12', '12-13 11:40 21', '12-13 12:10 22',
      '12-13 15:00 2a1', '12-13 17:00 2a2', '12-13 19:30 L1', '12-13 20:30 L2', '12-13 23:05 La1', '12-14 00:05 La2', '12-14 10:00 La3', '12-14 14:00 La4', '12-14 17:00 La5', '12-15 10:00 La6']);
  sc.eq('(1204 ⑤) 담당이 없는 부산 일정 = 알림 때 없음', [A.baSlots(bk, v2).length, A.baAlarm(bk, ms('2026-12-18T21:30')).length], [0, 0]);
  const s3 = A.baSlots(bk, v3).map(o => hm(o.at) + ' ' + o.k + o.n);
  sc.eq('(1204 ⑤) 다음 예배가 시작하면 앞 예배의 남은 때는 버린다 — 토 19:00 특별 → 금요 토 22시 빠짐 · 특별 1 · 2차 · 다음 날 10시는 1부 뒤라 빠짐 · 시각 없는 특별은 제 때 없음',
    s3.slice(0, 8), ['01-08 21:30 F1', '01-08 22:30 F2', '01-09 10:00 Fa1', '01-09 14:00 Fa2', '01-09 20:30 X1', '01-09 21:30 X2', '01-10 09:20 11', '01-10 09:50 12']);
  sc.eq('(1204 ⑤) 지금 보낼 때 — 그 때부터 30분 안 · 가장 늦은 하나 · 30분 넘게 늦으면 버림',
    [A.baAlarm(bk, ms('2026-12-13T12:15')).map(x => x.v.date + ' ' + hm(x.slot.at)), A.baAlarm(bk, ms('2026-12-13T09:55')).map(x => hm(x.slot.at)), A.baAlarm(bk, ms('2026-12-13T12:45')).length, A.baAlarm(bk, ms('2026-12-13T11:39')).length],
    [['2026-12-13 12-13 12:10'], ['12-13 09:50'], 0, 0]);
  sc.eq('(1204 ⑤) 다음 때 = 지금 뒤 가장 이른 때 · 지난 일정 뒤엔 다음 부산 일정 · 없으면 null',
    [hm(A.baNextAlarm(bk, ms('2026-12-13T12:10'))), hm(A.baNextAlarm(bk, ms('2026-12-15T10:00'))), A.baNextAlarm(bk, ms('2027-01-20T00:00'))], ['12-13 15:00', '01-08 21:30', null]);
  const st = { cov: [['2026-12-01', '2026-12-15']], recs: [{ d: '2026-12-11', k: 'F', n: ['가온'], ts: 1 }] }, have = A.baHave(null, st);
  const miss = at => A.baAlarmMiss(bk, v1, ms(at), have).map(x => x.n);
  sc.eq('(1204 ⑤) 글에 실을 예배 = 그 때까지 시작한 예배 중 안 적힌 것 모두(2부 1 · 2차에 1부 누적 · 적힌 금요는 빠짐)',
    [miss('2026-12-13T09:20'), miss('2026-12-13T11:40'), miss('2026-12-13T15:00'), miss('2026-12-14T10:00')], [['주일 1부'], ['주일 1부', '주일 2부'], ['주일 1부', '주일 2부'], ['주일 1부', '주일 2부', '라이프라인']]);
  sc.eq('(1204 ⑤) 모르면(시트 창 밖 -1) 짐작 안 함 · 앱 챙길 것(baMissing)과 같은 판단', [A.baAlarmMiss(bk, v1, ms('2026-12-14T10:00'), () => -1).length,
    A.baMissing(bk, v1, '2026-12-14', have).list.map(x => x.n).join() === miss('2026-12-14T10:00').join()], [0, true]);
  const m = A.baAlarmMsg(v1, A.baAlarmMiss(bk, v1, ms('2026-12-13T15:00'), have));
  sc.eq('(1204 ⑤) 교역자 글 — 제목 건수 · 예배 이름만 · 누르면 가장 앞의 빈 예배 출석 판 · 같은 일정은 같은 tag', J(m),
    { title: '출석부 미작성 2건', body: '주일 1부 · 주일 2부 출석을 아직 적지 않았습니다.\n누르면 바로 적을 수 있습니다.', link: 'https://sweeter.my/rotation/?ba=2026-12-13.1', tag: 'rota-att-2026-12-13' });
  sc.eq('(1204 ⑤) 다 적히면 글 없음', A.baAlarmMsg(v1, []), null);
  sc.eq('(1204 ⑤) HB 글(2-3-1) — 보냄 · 알림 안 켬 · 둘이 섞임 · 누르면 그 일정 현황판',
    [J(A.baHbMsg(v1, [{ name: '가온', ok: true }], m)), A.baHbMsg(v1, [{ name: '가온', ok: false }], m).title + '|' + A.baHbMsg(v1, [{ name: '가온', ok: false }], m).body, A.baHbMsg(v1, [{ name: '가온', ok: true }, { name: '나래', ok: false }], m).body],
    [{ title: '가온 교역자에게 알림을 보냈습니다', body: "'출석부 미작성 2건 — 주일 1부 · 주일 2부'", link: 'https://sweeter.my/rotation/?atw=2026-12-13', tag: 'rota-atw-2026-12-13' },
      "가온 교역자는 알림을 켜지 않았습니다|보내지 못한 글: '출석부 미작성 2건 — 주일 1부 · 주일 2부'", "'출석부 미작성 2건 — 주일 1부 · 주일 2부'\n나래 교역자는 알림을 켜지 않아 보내지 못했습니다"]);
  sc.eq('(1204 ⑤) 누른 주소 읽기 — ba · atw · attv · 모르는 것', [J(A.baLinkRead('?ba=2026-12-13.1')), J(A.baLinkRead('?x=1&atw=2026-12-13')), J(A.baLinkRead('?attv=1')), A.baLinkRead('?ba=2026-13-40.Q'), A.baLinkRead('')],
    [{ ba: { d: '2026-12-13', k: '1' } }, { atw: '2026-12-13' }, { attv: true }, null, null]);
  sc.eq('(1204 ⑤) 알림 때는 모두 5분 단위(서버가 5분마다 묻는다) · 성도 이름 없음', [A.baSlots(bk, v1).every(o => Math.round(o.at / 60000) % A.BA_TICK === 0), /가온|나래/.test(JSON.stringify([m, A.baHbMsg(v1, [{ name: 'x', ok: true }], m)]))], [true, false]);
  const ui = HTML.slice(HTML.indexOf('</script>', HTML.indexOf('<script id="rotation-core">')));
  sc.eq('(1204 ⑤) 앱 — 계정 저장에 다음 알림 때(attAt) · 누른 주소 처리 · 현황판 판 atw · 3-3 여는 함수 한 곳(attOpen)',
    [/data\.attAt = /.test(ui) && /baNextAlarm\(S\.book, /.test(ui), /\nbaBack\(\);/.test(ui), /atw: paneAtw/.test(ui), (ui.match(/function attOpen\(/g) || []).length, /attOpen\(\)/.test(ui.slice(ui.indexOf('function baBack('), ui.indexOf('function baBack(') + 1500))],
    [true, true, true, 1, true]);
}

// (1208 교회 보고 멈춤, HB 12/8 '부산 보고서가 업데이트 되지 않음') — 켜 둔 아이패드 앱에서 교회 로그인 확인이 안 끝나 CH.busy 가 남고,
//   새로 읽지 못하면 사본(지난 주까지)을 말없이 보여 줬다. ① 사본 타일은 아래 줄 '사본 · 까닭' + 주황 ② 25초 넘게 안 끝나면 끊음(chWait) · 쉬운 말
//   ③ 이 창 안 자물쇠(chLock — navigator.locks 대신) ④ 주간 보고 판에도 사본 띠 ⑤ 앱으로 돌아오면 다시 읽기 ⑥ 제출(확인 대기) 보고도 그대로 들어옴
{
  const c9 = { console, Math, JSON, Number, Object, Array, String, Date, Map, Set, isNaN }; vm.createContext(c9);
  vm.runInContext(m[1] + ';this.T = { chCpMark, chFace, chWeeks, chErr, mtTile, CH_CP_WHY };', c9);
  const T = c9.T, FX = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures', 'church-busan-sample.json'), 'utf8'));
  const sub = Object.assign(JSON.parse(JSON.stringify(FX.busan_reports.result[0])), { id: 'x-1208', week: '2026-12-06', meeting_date: '2026-12-06', status: 'submitted', reviewed_at: null });
  const W = T.chWeeks(FX.busan_reports.result.concat([sub])), f = T.chFace(T.mtTile('wrep'), { st: 'ok', weeks: W }, null, '2026-12-08');
  const cp = T.chCpMark(f, { cp: true, why: 'login' }), ce = T.chCpMark(f, { cp: true, why: 'err' }), cb = T.chCpMark(f, { cp: true, why: 'busy' }), live = T.chCpMark(f, { st: 'ok' });
  sc.eq('(1208) 제출(확인 대기) 12/6 보고가 맨 앞 주 · 사본 타일 = 사본 · 까닭 + 주황(읽는 중은 주황 없음) · 새로 읽은 것은 그대로',
    [W[0].week, f.chip, cp.foot, cp.warn, ce.foot, cb.warn, live === f, T.chCpMark(null, { cp: true }) === null],
    ['2026-12-06', '12/6', '업데이트 멈춤 · 관리자에게 문의', true, '업데이트 멈춤 · 새로 읽지 못했습니다', false, true, true]);
  sc.eq('(1208) 응답 없음은 쉬운 말', [T.chErr(new Error('응답이 없습니다'), 'call').k], ['slow']);
  const ui = HTML;
  sc.eq('(1208) 화면 — chWait 로 getSession · 읽기 넷을 감쌈 · chLock 자물쇠 · 주간 보고 판 사본 띠 · 돌아오면 다시 읽기 · 타일은 chCpMark',
    [(ui.match(/chWait\(sb\.auth\.getSession\(\)\)/g) || []).length, (ui.match(/await chWait\(Promise\.all\(\[chRpc/g) || []).length, /lock: chLock/.test(ui),
     /body = \(cp \? cpBar : ''\) \+ `<div class="chwrep"/.test(ui), /PREF\.bview === 'mat'\) \{ chLoad\(false\); ccLoad\(false\); \}/.test(ui), (ui.match(/return chCpMark\(/g) || []).length],
    [2, 2, true, true, true, 2]);
}

// (1208-C2) 넘기는 장(주간 보고 · 성도 동정 · 셀 보고)도 사본이면 아래 줄 '사본 · 까닭' — 1208-C 는 한 장 타일에만 붙어 HB 가 '평소처럼 보인다' 고 했다
{
  const c10 = { console, Math, JSON, Number, Object, Array, String, Date, Map, Set, isNaN }; vm.createContext(c10);
  vm.runInContext(m[1] + ';this.T = { mtDeck, mtTile, chWeeks };', c10);
  const T = c10.T, FX = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures', 'church-busan-sample.json'), 'utf8')), W = T.chWeeks(FX.busan_reports.result);
  const cp = T.mtDeck(T.mtTile('wrep'), { ch: { st: 'ok', weeks: W, cp: true, why: 'login' }, today: '2026-12-08' }), live = T.mtDeck(T.mtTile('wrep'), { ch: { st: 'ok', weeks: W }, today: '2026-12-08' });
  sc.eq('(1208-C2) 사본 장 = 모두 사본 · 까닭 · 새로 읽은 장은 그대로',
    [cp.slides.length > 1, cp.slides.every(f => f.foot === '업데이트 멈춤 · 관리자에게 문의' && f.warn && f.footBad && f.footAdm), live.slides.some(f => /사본/.test(f.foot))], [true, true, false]);
}

// (1208-A) 카드를 눌러 연 판 — 눌린 카드를 화면 가운데에 · 첫 카드는 맨 위부터 · 판을 다시 그려도 자리를 다시 맞춤(사용자가 만지면 멈춤)
{
  const ui = HTML, fm = ui.match(/function mtAlignY\(pane, t, first\) \{[\s\S]*?\n\}/);
  const Y = new Function('Math', fm[0] + ';return mtAlignY;')(Math);
  const pane = { scrollTop: 300, clientHeight: 600, scrollHeight: 2000, getBoundingClientRect: () => ({ top: 100 }) };
  const card = (top, h) => ({ offsetHeight: h, getBoundingClientRect: () => ({ top }) });
  sc.eq('(1208-A) 정렬 위치 — 가운데 · 첫 카드 0 · 위끝 0 · 아래끝 자름',
    [Y(pane, card(900, 200), false), Y(pane, card(900, 200), true), Y({ scrollTop: 0, clientHeight: 600, scrollHeight: 2000, getBoundingClientRect: () => ({ top: 0 }) }, card(50, 100), false),
     Y({ scrollTop: 1000, clientHeight: 600, scrollHeight: 1500, getBoundingClientRect: () => ({ top: 0 }) }, card(900, 100), false)],
    [300 + 800 - 200, 0, 0, 900]);
  sc.eq('(1208-A) 화면 — 눌린 장이 첫 장인지(jfirst) 넘김 · mtFocus 가 자리를 기억해 다시 맞춤 · 만지면 멈춤 · scrollIntoView 안 씀',
    [(ui.match(/jfirst: first/g) || []).length, /mtJumpSet\(P, P\.jump, P\.jfirst\)/.test(ui), /\[120, 350, 800, 1600\]\.forEach/.test(ui), (ui.match(/P\.jt\.stop = true/g) || []).length, /el\.scrollIntoView\(\{ block: 'start' \}\)/.test(ui.slice(ui.indexOf('function mtFocus'), ui.indexOf('function mtFocus') + 900))],
    [3, true, true, 3, false]);
}

// (1208-D) 셀 보고 날짜(D) · 성도 동정 탭 = 작성 날짜(E) · '사본' → '업데이트 멈춤'(F) · 줄바꿈(G)
{
  const c11 = { console, Math, JSON, Number, Object, Array, String, Date, Map, Set, isNaN }; vm.createContext(c11);
  vm.runInContext(m[1] + ';this.T = { wkLab, wkSpan, ccMeetDate, ccNewsTabs, ccNoteWeeks, ccWeeks, chCpMark, mtCellDeck, mtNewsDeck, mtDeck, mtTile, ccFace };', c11);
  const T = c11.T, J = JSON.stringify;
  sc.eq('(1208-D D2 · D5) 셀 케어 주(월요일 키) → 주일 날짜 + 주간 · 범위 주일 ~ 토요일', [T.wkLab('2026-11-30'), T.wkSpan('2026-11-30'), T.wkLab('2026-12-07'), T.wkSpan('2026-12-07')], ['11/29 주간', '11/29 ~ 12/5', '12/6 주간', '12/6 ~ 12/12']);
  // 한 셀: 지난 두 주는 토요일 · 한 번 금요일 모임, 이번 주(11/30 주)는 모이지 못함
  const R = (id, cell, week, held, date) => ({ id, cell_name: cell, week_start: week, status: 'submitted', meeting_held: held, meeting_date: date, attendance: [], care_notes: [] });
  const W = T.ccWeeks([R(1, '부산 남장년1', '2026-11-30', false, null), R(2, '부산 남장년1', '2026-11-23', true, '2026-11-28'), R(3, '부산 남장년1', '2026-11-16', true, '2026-11-21'), R(4, '부산 남장년1', '2026-11-09', true, '2026-11-13'),
    R(5, '부산 청년1', '2026-11-30', false, null), R(6, '부산 청년1', '2026-11-30', true, '2026-12-03')]);
  const all = W.reduce((a, w) => a.concat(w.reps), []), by = id => all.find(r => r.id === id);
  sc.eq('(1208-D D1) 모이지 못함 = 그 셀 지난 기록에서 가장 자주 모인 요일(토) → 제출 주의 같은 요일(12/5) · 적힌 날짜는 그대로 · 기록 없으면 날짜 없이',
    [T.ccMeetDate(by('1'), W), T.ccMeetDate(by('2'), W), T.ccMeetDate(by('5'), W), T.ccMeetDate(null, W), T.ccMeetDate(by('1'), [])], ['2026-12-05', '2026-11-28', '2026-12-03', '', '']);
  const cdk = T.mtCellDeck({ st: 'ok', rep: W }, '2026-12-08'), s1 = cdk.slides.find(x => /남장년1/.test(x.head) || /남장년1/.test(x.title));
  sc.eq('(1208-D D1 · D2) 셀 보고 타일 — 머리 = 모인 날짜(12/5) · 알약 = 11/29 주간 · 날짜 없으면 머리에 날짜 없음', [s1.head.split(' · ')[0], s1.chip, cdk.slides[0].chip],
    ['12/5', '11/29 주간', '11/29 주간']);
  // E 동정 탭
  const N = [{ id: 'a', met_on: '2026-11-10', person_name: '예시갑', content: '첫째 줄\n둘째 줄' }, { id: 'b', met_on: '2026-11-10', person_name: '예시을', content: 'x' }, { id: 'c', met_on: '2026-12-01', person_name: '예시병', content: 'y' }];
  const tabs = T.ccNewsTabs(T.ccNoteWeeks(N));
  sc.eq('(1208-D E) 동정 탭 = 전체 + 작성한 날(새 날 먼저) · 같은 날은 한 알약 · 주 열쇠 없음', [tabs.map(x => x.all ? 'all' : x.date), tabs.map(x => x.notes.length)], [['all', '2026-12-01', '2026-11-10'], [3, 1, 2]]);
  const ui = HTML, cc = ui.slice(ui.indexOf('function paneCc(P, t) {'), ui.indexOf('function ccClick(t, d) {'));
  sc.eq('(1208-D E · G) 동정 화면: 알약에 개수 · 주 머리 · \'주에 걸쳐\' 없음 · 본문은 chBody(줄바꿈 그대로)',
    [/<i>\$\{x\.notes\.length\}<\/i>/.test(cc), /nwh/.test(cc), /주에 걸쳐/.test(cc), /n\.x \? chBody\(n\.x\)/.test(cc), /news \? mdOf\(x\.date\)/.test(cc)], [false, false, false, true, true]);
  sc.eq('(1208-D D3 · D4 · D5) 셀 보고 화면: 알약 = 주일 + 주간 · 셀 머리는 셀 이름 · 리더만(날짜 없음, HB 12/8 정정) · 범위 wkSpan', [/wkLab\(x\.week\)/.test(cc), !/wkl/.test(cc), /wkSpan\(w\.week\)/.test(cc)], [true, true, true]);
  // F
  const f0 = { head: '', title: 't', foot: 'x' };
  const a = T.chCpMark(f0, { cp: true, why: 'login' }), b = T.chCpMark(f0, { cp: true, why: 'login' }, 'cc'), e = T.chCpMark(f0, { cp: true, why: 'err' }, 'cc'), u = T.chCpMark(f0, { cp: true, why: 'busy' });
  sc.eq('(1208-D F1 · F2) 사본 → 업데이트 멈춤 · 로그인 필요: 교회 보고 = 관리자에게 문의(관리자 누르기) · 셀 케어 = 셀케어 로그인 필요 · 모두 붉은 글씨 · 읽는 중은 붉지 않음',
    [a.foot, a.footBad, a.footAdm, b.foot, b.footBad, b.footAdm, e.foot, u.foot, u.footBad], ['업데이트 멈춤 · 관리자에게 문의', true, true, '업데이트 멈춤 · 셀케어 로그인 필요', true, false, '업데이트 멈춤 · 새로 읽지 못했습니다', '새로 읽는 중입니다', false]);
  const ch = ui.slice(ui.indexOf('function paneCh(P, t) {'), ui.indexOf('function chClick(t, d) {'));
  sc.eq('(1208-D F3 · F4 · F5 · F6) 판 띠: 업데이트 멈춤(붉게) · n시간 전 업데이트 · 관리자(밑줄 · 연락처) 에게 문의 · 셀 보고 · 동정 판에도 띠 + 셀케어 로그인 단추 · 옛 말 없음',
    [/업데이트 멈춤<\/b> · \$\{esc\(gsAgoU\(cp\.at\)\)\}/.test(ch), /class="admc" data-ph="이흥배">관리자<\/span>에게 문의/.test(ch), /저장된 사본입니다/.test(ch + cc), /업데이트 멈춤<\/b> · \$\{esc\(gsAgoU\(cp\.at\)\)\}/.test(cc),
     /셀케어 로그인 필요/.test(cc) && /'셀케어 로그인'/.test(cc), /'chlogin'/.test(cc), /\.replace\(\/읽음\$\/, '업데이트'\)/.test(ui), /closest\('\.admc'\)/.test(ui) && /phMenu\(t\)/.test(ui)], [true, true, false, true, true, true, true, true]);
}

// 1208-E — 교회 로그인 직후 코드 칸 커서 때문에 editing() 이 참이라 카드를 다시 안 그려 '업데이트 멈춤' 이 남던 것
{ const v = HTML.slice(HTML.indexOf("async function chVerify"), HTML.indexOf("// 이어받았음 / 되돌리기"));
  sc.eq('1208-E 로그인 성공 → 코드 칸 놓고 카드 다시 그림', [/chBlurCode\(\); ccLoad\(true\); await chLoad\(true\); laterRender\(\);/.test(v), /function chBlurCode\(\) \{[^}]*'ch-code'[^}]*blur\(\)/.test(v)], [true, true]); }

// (1212-N) 부산 '지금' 화면 · 한 줄 시간표(HB 12/12 시안 C · 첨부 그림) — 오늘 부산인가 · 묶음 날짜 · 지난 / 지금 / 다음 · 지금 예배 섬기는 분. 이름은 모두 지어낸 것
{
  const cn = { console, Math, JSON, Number, Object, Array, String, Date, Map, Set, isNaN, TextEncoder, TextDecoder }; vm.createContext(cn);
  vm.runInContext(m[1] + ';this.M = { nowModel, nowVisit, nowSvc, mtTlDays, mtSecDate, mtDocModel, mtDemo, gsDemo, gsReadTeam, gsReadServe, gsJoin, gsWeek, normBook };', cn);
  const M = cn.M, J = x => JSON.parse(JSON.stringify(x));
  const tl = M.mtDocModel(M.mtDemo('mtl'), {});
  const td = M.gsDemo('bteam', '2026-12'), sd = M.gsDemo('bserve', '2026-12');
  const team = M.gsJoin([M.gsReadTeam(td.values, td.merges, '2026-12')]), serve = M.gsJoin([M.gsReadServe(sd.values, sd.merges, '2026-12')]);
  const book = M.normBook({ people: [{ id: 'p1', name: '예시갑', at: 1 }, { id: 'p2', name: '예시을', at: 1 }], visits: [{ id: 'v|2026-12-13', who: ['p1'], days: '금토일', at: 1 }] });
  const nm = (d, hm, pid) => M.nowModel({ book, pid: pid || 'p1', today: d, hm, tl, team, serve });
  sc.eq('(1212-N) 오늘 부산인가 — 내가 든 일정의 머무는 날만(금 · 토 · 주일) · 다른 분 · 월요일 · 사람 모름 = 없음',
    [!!nm('2026-12-11', '20:00'), !!nm('2026-12-12', '15:40'), !!nm('2026-12-13', '10:50'), !!nm('2026-12-13', '10:50', 'p2'), !!nm('2026-12-14', '09:00'), !!M.nowVisit(book, '', '2026-12-13')],
    [true, true, true, false, false, false]);
  sc.eq('(1212-N) 묶음 날짜 = 그 주말(토요일 · 주일 · 이름 모르면 없음) · 주일엔 그날', [M.mtSecDate('토요일', '2026-12-10'), M.mtSecDate('주일', '2026-12-10'), M.mtSecDate('기타', '2026-12-10'), M.mtSecDate('주일', '2026-12-13'), M.mtSecDate('토요일', '2026-12-13')],
    ['2026-12-12', '2026-12-13', '', '2026-12-13', '2026-12-12']);
  const st = (d, hm) => M.mtTlDays(tl, d, hm).map(x => x.st.map(c => (c || '-')[0]).join(''));
  sc.eq('(1212-N) 한 줄 시간표: 토 15:40 = 토요일 지난 · 지금 · 다음, 주일 묶음 모두 다음 / 주일 11시 = 토요일 모두 지난 · 10:40 지금 / 평일 = 모두 다음 / 토 9시(시작 전) = 모두 다음',
    [st('2026-12-12', '15:40'), st('2026-12-13', '11:00'), st('2026-12-09', '12:00'), st('2026-12-12', '09:00')],
    [['pcnnn', 'nnnnn'], ['ppppp', 'ppcnn'], ['nnnnn', 'nnnnn'], ['nnnnn', 'nnnnn']]);
  const a = nm('2026-12-12', '15:40'), b = nm('2026-12-12', '08:00'), f = nm('2026-12-11', '20:30'), s2 = nm('2026-12-13', '10:50'), s7 = nm('2026-12-13', '07:00');
  sc.eq('(1212-N) 크게 펼칠 일: 토 15:40 = 지금 · 15:30 기도회 / 토 8시 = 다음 · 10:00 / 금요일 = 오늘 묶음 없음 → 다음 묶음(토요일) · 펼칠 일 없음',
    J([a.ci, a.head, a.items[a.ci].title, b.ci, b.head, f.ahead, f.sec.date, f.ci]), [1, '지금 · 15:30', '오벧에돔 기도회 @대예배실', 0, '다음 · 10:00', true, '2026-12-12', -1]);
  sc.eq('(1212-N) 지금 예배(시작 60분 전 ~ 100분 뒤 · 가까운 것): 주일 10:50 = 2부 · 07:00 = 없음 · 금 20:30 = 금요 · 토요일 = 없음',
    [s2.svc && s2.svc.label, s2.svc && s2.svc.started, s7.svc, f.svc && /^금요/.test(f.svc.label), a.svc], ['주일 2부', true, null, true, null]);
  const w = M.gsWeek(team, serve, '2026-12-13'), at = hm => { const x = M.nowSvc(w, '2026-12-13', hm); return x ? x.k : ''; };
  sc.eq('(1212-N) 1부 · 2부 사이: 7:20 = 1부 · 9:39 = 1부(2부는 60분 전부터) · 9:40 = 2부(가까움) · 12:20 = 2부 · 12:21 = 없음 · 17:00 = LL',
    [at('07:20'), at('09:39'), at('09:40'), at('12:20'), at('12:21'), at('17:00')], ['1', '1', '2', '2', '', 'L']);
  sc.eq('(1212-N) 섬기는 분: 예배위원(크게) · 예배팀(작게) 따로 — 역할 이름 여덟 갈래', [s2.svc.serve.map(p => p.role), s2.svc.team.map(p => p.role).slice(0, 2), s2.svc.serve.every(p => p.names.length > 0)],
    [['합독', '안내', '헌금', '광고'], ['예배 인도', '싱어'], true]);
  const ui = HTML.slice(HTML.indexOf('function paneNow() {'), HTML.indexOf('function nowClick(t, d) {'));
  sc.eq('(1212-N) 화면: 판단은 nowModel 한 곳 · 아무것도 쓰지 않음 · × 와 전체 보기 둘 · 미리보기만 시각 흉내 · 교역자도 누름',
    [/nowModel\(/.test(HTML.slice(HTML.indexOf('function nowOf() {'), HTML.indexOf('function nowOpen() {'))), /saveBook|staffWrite|\.set\(/.test(ui), /xBtn/.test(ui), /data-act="nowall" data-k="mtl"/.test(ui) && /data-act="nowall" data-k="bserve"/.test(ui),
     /const NOW_AT = DEMO \?/.test(HTML), /S\.pane\.kind === 'now'\) return true/.test(HTML), /'chout', 'nowopen', 'bview'/.test(HTML)], [true, false, true, true, true, true, true]);
}

// (1212-17) 부산 '지금' 띠 머리 줄 붙박이(HB 12/12) — 탭 바로 위 · 어느 탭에서나 · 부산 탭 안 띠는 뺌 · 1분마다 글만 갱신
{
  const hd = HTML.slice(HTML.indexOf('<header class="top">'), HTML.indexOf('</header>')), rd = HTML.slice(HTML.indexOf('function render() {'), HTML.indexOf('function render() {') + 900);
  const fix = HTML.slice(HTML.indexOf('function nowFixPaint()'), HTML.indexOf('function mtDayLab('));
  sc.eq('(1212-17) 띠 자리: 머리 줄(붙박이) 안 탭 바로 위 · render 가 그림 · 1분 갱신은 글만(저장 · 다시 그리기 없음) · 부산 탭 두 곳 안 띠 없음 · 띠는 nowOf(교역자 · 미리보기 그분 기준) 한 곳',
    [/id="nowfix"[^>]*><\/div>\s*<nav class="tabs"/.test(hd), /nowFixPaint\(\)/.test(rd), /setInterval/.test(fix) && !/render\(|saveBook|\.set\(/.test(fix),
     /\$\{topBanner\(\)\}\$\{nowBandHtml\(\)\}/.test(HTML), /function nowBandHtml\(\) \{ if \(!nowTlDay\(\)\) return ''; const M = nowOf\(\);/.test(HTML) && /function nowTlDay\(\) \{ const w = dowOf\(nowClock\(\)\.today\); return w === 0 \|\| w === 6; \}/.test(HTML) && /function nowOpen\(\) \{ if \(!nowTlDay\(\)\) return false;/.test(HTML)], [true, true, true, false, true]);
}

// (1212-V) 교역자 화면으로 보기(HB 12/12) — 관리자가 그분 눈으로 미리 본다: 그분 책 · 그분 취향 · 쓰기 막기. 이름 · 이메일은 지어낸 것
{
  const cv = { console, Math, JSON, Number, Object, Array, String, Date, Map, Set, isNaN, TextEncoder, TextDecoder }; vm.createContext(cv);
  vm.runInContext(m[1] + ';this.M = { vaStaffDoc, vaBook, vaUi, vaNoMail, vaClickNo, vaBarText, normBook, hidePriv, absorb, VA_SELF, VA_WRITE, VA_PANE_VIEW };', cv);
  const M = cv.M, J = x => JSON.parse(JSON.stringify(x)), V = 'v|2026-12-18';
  const hb = M.normBook({ people: [{ id: 'pa', name: '예시갑', roles: ['busan'], email: 'gap@example.com', at: 1 }, { id: 'pb', name: '예시을', roles: ['busan'], email: 'eul@example.com', at: 1 }, { id: 'pc', name: '예시병', roles: ['busan'], at: 1 }],
    visits: [{ id: V, who: ['pa', 'pb'], days: '금토일', stay: [{ kind: 'hotel', name: '바다 호텔', status: 'done', cost: 120000, cancelBy: '2026-12-10', nofree: true }], stayAt: 1, at: 1 }] });
  const before = JSON.stringify(hb);
  const docA = { email: 'Gap@Example.com', at: 5, away: [{ from: '2026-12-24', to: '2026-12-26', note: '휴가' }], awayAt: 5, ui: { home: 'month:grid', name: { b: false, c: 'blue', h: 'pink' }, at: 9 } };
  const docB = { email: 'eul@example.com', at: 6, away: [{ from: '2026-12-01', to: '2026-12-02', note: '다른 분' }], awayAt: 6 };
  const staffs = [docB, docA];
  sc.eq('(1212-V) 그분 칸 찾기: 이메일(대소문자 무시)이 같은 문서 · 이메일 없는 분은 없음 · 모르는 분은 없음',
    [M.vaStaffDoc(staffs, hb.people[0]) === docA, M.vaStaffDoc(staffs, hb.people[1]) === docB, M.vaStaffDoc(staffs, hb.people[2]), M.vaStaffDoc([], hb.people[0]), M.vaStaffDoc(staffs, null)], [true, true, null, null, null]);
  const vb = M.vaBook(hb, staffs), pa = vb.people.find(x => x.id === 'pa'), pb = vb.people.find(x => x.id === 'pb');
  sc.eq('(1212-V) 그분 화면 책: 교역자 칸을 받아들이고(부재) · 금액 · 취소 기한 · 환불 불가는 걷음 — 교역자 앱 staffView 와 같은 길',
    [pa.away.length, pb.away.length, vb.visits[0].stay.map(s => [s.name, s.cost, s.cancelBy, s.nofree])], [1, 1, [['바다 호텔', 0, undefined, undefined]]]);
  sc.eq('(1212-V) 그분 화면 책 = hidePriv(absorb(…)) 와 값이 같다', J(vb), J(M.hidePriv(M.absorb(hb, staffs).book)));
  sc.eq('(1212-V) HB 책(원본)은 한 글자도 안 바뀐다', JSON.stringify(hb), before);
  vb.visits[0].stay[0].name = '고침'; vb.people[0].name = '고침'; vb.slots.push({ id: 'x' });
  sc.eq('(1212-V) 화면 책은 깊은 사본 — 화면 쪽에서 고쳐도 HB 책에 안 닿는다', [hb.visits[0].stay[0].name, hb.people[0].name, hb.slots.length], ['바다 호텔', '예시갑', 0]);
  const ua = M.vaUi(docA), un = M.vaUi(null);
  sc.eq('(1212-V) 그분 취향: 칸의 ui(첫 화면 · 내 이름 모양) 그대로 · 없으면 교역자 처음 값(오늘 · 기본 이름 모양) · 교역자는 사람 탭으로 못 시작',
    [ua.home, ua.name, un.home, un.name, M.vaUi({ ui: { home: 'people' } }).home], ['month:grid', { b: false, c: 'blue', h: 'pink' }, 'today', { b: true, c: '', h: 'yellow' }, 'today']);
  sc.eq('(1212-V) 계정 이메일 없는 분 알림 · 띠 글', [M.vaNoMail(hb.people[2]), M.vaNoMail(hb.people[0]), M.vaNoMail({ email: '  ' }), M.vaBarText('예시갑')], [true, false, true, '예시갑님 화면으로 보는 중 · 보기만 · 저장되지 않습니다']);
  const no = o => M.vaClickNo(o);
  sc.eq('(1212-V) 누름 거르기: 본인만 쓰는 것(종 · 내 알림 · 알림 켜기 · 교회 로그인 · 읽기 · 로그아웃 · 로그인) = self',
    ['bell', 'rpopen', 'notion', 'chlogin', 'chsend', 'chverify', 'chread', 'ccread', 'chout', 'login', 'glogin', 'logout'].map(a => no({ act: a })), Array(12).fill('self'));
  sc.eq('(1212-V) 누름 거르기: 쓰는 것(가능 일정 · 카톡 글 저장 · 교회 이어받았음 · 부산 상영 · 전달 글 · 출석 저장 · 되돌리기) = write',
    ['avadd', 'ktnew', 'ktedit', 'ktsave', 'ktdel', 'kttok', 'chdone', 'chundo', 'adtxedit', 'adtxreset', 'baadd', 'basave', 'baundo'].map(a => no({ act: a })).concat(no({ act: undefined, adsbs: true })), Array(14).fill('write'));
  sc.eq('(1212-V) 누름 거르기: 순수 보기(탭 · 접기 · 복사 · 부산 판 · 사진 · 열기)는 통과',
    ['', 'ads', 'ktsel', 'ktcopy', 'bview', 'mfold', 'nobopen', 'myavail', 'batt', 'namefmt', 'home', 'vpics', 'nowopen'].map(a => no({ act: a })), Array(13).fill(''));
  sc.eq('(1212-V) 누름 거르기: 열어서 보기만 하는 판(내 부재 · 불가 체크 · 알림 · 부산 출석 · 첫 화면 · 이름 모양 · 기간) 안에서는 닫기뿐',
    VA_PV_KINDS().map(k => [no({ pane: k, inPane: true, act: 'nobok' }), no({ pane: k, inPane: true, act: undefined }), no({ pane: k, inPane: true, act: 'closepane' }), no({ pane: k, inPane: false, act: 'nobopen' })]), VA_PV_KINDS().map(() => ['write', 'write', '', '']));
  function VA_PV_KINDS() { return M.VA_PANE_VIEW.slice(); }
  sc.eq('(1212-V) 누름 거르기: 방문 판 — 고치기에 들어가는 것(vsec)부터 막고 · 고치는 중이면 닫기 · 뒤로뿐 · 보는 중 순서 · 광고는 통과',
    [no({ pane: 'visit', inPane: true, vsec: true, act: undefined }), no({ pane: 'visit', inPane: true, edit: true, act: 'dsave' }), no({ pane: 'visit', inPane: true, edit: true, act: 'vback' }), no({ pane: 'visit', inPane: true, act: 'gsweek' }), no({ pane: 'visit', inPane: true, act: 'closelb' })],
    ['write', 'write', '', '', '']);
  sc.eq('(1212-V) VA 표: 본인만 12 · 쓰기 13 · 보기판 7', [M.VA_SELF.length, M.VA_WRITE.length, M.VA_PANE_VIEW.length], [12, 13, 7]);

  // 쓰기 막는 DB 껍데기(vaDb) — 읽기는 그대로, 쓰기(set · update · delete · add · batch · transaction)는 아무것도 안 함
  const dbSrc = HTML.slice(HTML.indexOf('function vaDb(real) {'), HTML.indexOf('function vaToast('));
  const vaDb = new Function(dbSrc + '; return vaDb;')();
  const log = [], mk = (path) => ({ path, collection: n => mk(path + '/' + n), doc: n => mk(path + '/' + n), set: (...a) => { log.push('set ' + path); return Promise.resolve(); }, update: () => { log.push('update ' + path); return Promise.resolve(); },
    delete: () => { log.push('delete ' + path); return Promise.resolve(); }, add: () => { log.push('add ' + path); return Promise.resolve(); }, get: () => ({ exists: true, path }), where: () => mk(path + '?'), onSnapshot: (f) => { log.push('listen ' + path); return () => log.push('unlisten'); },
    batch: () => ({ set() { log.push('bset'); }, commit: () => { log.push('bcommit'); return Promise.resolve(); } }), runTransaction: () => { log.push('tx'); return Promise.resolve(); } });
  const real = mk('db'), fake = vaDb(real);
  fake.collection('rota').doc('hb').set({ a: 1 }); fake.collection('rota').doc('hb').collection('staff').doc('x').update({ a: 1 });
  fake.collection('rota').doc('hb').delete(); fake.collection('rota').add({}); fake.batch().set(1).commit(); fake.runTransaction(() => 1);
  const wr = log.slice(), d = fake.collection('rota').doc('hb').collection('gs').doc('src').get(), off = fake.collection('rota').doc('hb').onSnapshot(() => { }), q = fake.collection('a').where('x').get();
  sc.eq('(1212-V) DB 껍데기: 어느 길로 써도 진짜 DB 에는 쓰기가 가지 않는다(set · update · delete · add · batch · transaction)', [wr, log.filter(x => /^(set|update|delete|add|bset|bcommit|tx)/.test(x))], [[], []]);
  sc.eq('(1212-V) DB 껍데기: 읽기(get · where · onSnapshot)는 그대로 진짜에 간다', [d.path, q.path, typeof off, log.includes('listen db/rota/hb')], ['db/rota/hb/gs/src', 'db/a?', 'function', true]);

  // 화면 배선 — 막는 자리 한 곳씩(겹겹) · 나가면 돌림
  const fn = (name, next) => HTML.slice(HTML.indexOf(name), HTML.indexOf(next, HTML.indexOf(name) + 1));
  sc.eq('(1212-V) 저장 길마다 미리보기 가드: saveBook(사본 되돌림) · cloudSave · saveUi · staffWrite · ktWrite · bellMark · bafn(/state 만) · rpFn',
    [/function saveBook\(\) \{\n  if \(VA\.on\) \{ vaRebuild\(\); vaToast\('write'\); return; \}/.test(HTML), /function cloudSave\(\) \{\n  if \(VA\.on\) return;/.test(HTML), /function saveUi\(patch\) \{\n  if \(vaNo\(\)\) return;/.test(HTML),
     /function staffWrite\(kind, key, val\) \{\n  if \(vaNo\(\)\) return;/.test(HTML), /function ktWrite\(id, o\) \{\n  if \(vaNo\(\)\) return false;/.test(HTML), /function bellMark\(key\) \{\n  if \(VA\.on\) return;/.test(HTML),
     /async function bafn\(path, body\) \{\n  if \(VA\.on && path !== '\/state'\) throw/.test(HTML), /async function rpFn\(path, body\) \{\n  if \(VA\.on\) throw/.test(HTML)], Array(8).fill(true));
  sc.eq('(1212-V) 계정에서 새 책이 와도(owner · 교역자 칸 스냅샷) 미리보기 중에는 HB 책 원본만 갱신하고 화면 책을 다시 만든다 · 팀 다시 찾기 · 듣기 걷기는 미리보기를 걷는다',
    [/if \(VA\.on\) return vaSnap\(d\);/.test(HTML), /if \(VA\.on\) \{ vaRebuild\(\); if \(!editing\(\)\) rerender\(\); return; \}/.test(HTML), /function stopListen\(\) \{ vaDrop\(\);/.test(HTML), /function teamRecheck\(u, team, pass\) \{\n  if \(VA\.on\) return;/.test(HTML), /async function fbLogout\(\) \{ vaDrop\(\);/.test(HTML)], Array(5).fill(true));
  const sn = fn('function vaSnap(d) {', 'function vaEnter(pid, sv) {');
  sc.eq('(1212-V) vaSnap: HB 책(VA.hold.book)만 합치고 · 이 기기 사본에 두고 · 올릴 것은 나간 뒤로(dirty) · 계정 책을 화면 책(S.book)에 덮지 않음 · 화면 취향(ui)은 받지 않음',
    [/pickDoc\(VA\.hold\.book,/.test(sn), /lsSet\(BOOK_KEY, r\.book\)/.test(sn), /if \(r\.push\) VA\.dirty = true/.test(sn), /S\.book = /.test(sn), /uiFromCloud/.test(sn)], [true, true, true, false, false]);
  const en = fn('function vaEnter(pid, sv) {', 'function vaRestore(full) {');
  sc.eq('(1212-V) 들어가기: 관리자만(owner · 미리보기) · 사람 아님이면 안 감 · 열린 판이 있으면 안 감 · 역할을 교역자로 · DB 껍데기 · 교회 자료 비움 · 셀 케어 비움 · 고른 구글 파일 가림 · 부산 보고는 고른 분만 · HB 취향 찍어 둠 · 화면 자리 찍어 둠',
    [/if \(VA\.on \|\| !\(isOwner\(\) \|\| \(DEMO && !FB\.role\)\)\) return;/.test(en), /!x\.kind\) if|x\.id === pid && !x\.kind/.test(en), /if \(S\.pane\) return;/.test(en), /FB\.role = 'staff';/.test(en), /FB\.db = vaDb\(FB\.db\)/.test(en),
     /Object\.assign\(CH, \{ cp: null/.test(en), /ccReset\(\)/.test(en), /S\.gs\.src = null/.test(en), /FB\.chIn = !DEMO && \(FB\.chp \|\| \[\]\)\.includes\(pid\)/.test(en), /pref: JSON\.parse\(JSON\.stringify\(PREF\)\)/.test(en), /S: keepS/.test(en)], Array(11).fill(true));
  const ex = fn('function vaRestore(full) {', 'function vaDrop() {');
  sc.eq('(1212-V) 나가기: 취향(PREF) · 이름 모양(UIS) · 교회 · 역할 · 책 · 화면 자리 · 스크롤을 돌리고 · 밀린 교역자 칸 · 계정 책은 이제 반영',
    [/Object\.assign\(PREF, h\.pref\)/.test(ex), /UIS\.ui = h\.uis\.ui/.test(ex), /Object\.assign\(CH, h\.ch\)/.test(ex), /FB\.role = h\.role; S\.book = h\.book; Object\.assign\(S, h\.S\)/.test(ex), /window\.scrollTo\(0, h\.y/.test(ex.length ? HTML.slice(HTML.indexOf('function vaExit() {'), HTML.indexOf('function vaDrop() {')) : ''), /staffAbsorb\(\) \|\| dirty/.test(HTML)], Array(6).fill(true));
  sc.eq('(1212-V) 미리보기 중 보기 취향은 저장하지 않는다(savePref) · 나의 사람은 그분(myPid) · 로그아웃 누름은 미리보기만 나감 · 나가기 단추는 어느 판에서도 눌린다(vaoff 는 staffOk 앞)',
    [/const savePref = \(\) => \{ if \(!VA\.on\) lsSet\(PREF_KEY, PREF\); \};/.test(HTML), /function myPid\(\) \{ if \(VA\.on\) return VA\.pid;/.test(HTML), /d\.act === 'vaoff' \|\| \(VA\.on && d\.act === 'logout'\)\) return vaExit\(\)/.test(HTML),
     HTML.indexOf("d.act === 'vaoff'") < HTML.indexOf('if (isStaff() && !staffOk(t, d))')], [true, true, true, true]);
  sc.eq('(1212-V) 막은 누름은 알린다(보기만 · 본인만 쓰는 기능) · staffOk 가 거절해도 미리보기 글 · 누름 거르기는 staffOk 뒤',
    [/if \(isStaff\(\) && !staffOk\(t, d\)\) return VA\.on \? vaToast\('write'\) : toast\(staffNoMsg\(\)\);/.test(HTML), /if \(VA\.on\) \{ const why = vaClickNo\(\{ act: d\.act,/.test(HTML), /보기만 할 수 있습니다\\n\$\{VA\.name\}님 화면 미리보기 중입니다/.test(HTML), /본인만 쓰는 기능이라\\n\$\{VA\.name\}님 화면 미리보기에서는 열 수 없습니다/.test(HTML)], [true, true, true, true]);
  sc.eq('(1212-V) 관리자 것이 그분 것처럼 보이지 않게: 종(bellOn) · 내 알림(rpCan) · 셀 케어 사본(ccCopyCan) · 교회 읽기(chLoad · ccLoad) · 고른 구글 파일(gsFiles) · 개발자 표시(isDev) · 교회 로그아웃 단추(chAcctBtn)',
    [/function bellOn\(\) \{ return !VA\.on &&/.test(HTML), /function rpCan\(\) \{ return !VA\.on &&/.test(HTML), /function ccCopyCan\(\) \{ return !DEMO && !VA\.on &&/.test(HTML), /async function chLoad\(force, auto\) \{\n  if \(force && !auto\)[^\n]*\n  if \(VA\.on && !DEMO\) return;/.test(HTML),
     /async function ccLoad\(force, auto\) \{\n  if \(force && !auto\)[^\n]*\n  if \(VA\.on && !DEMO\) return;/.test(HTML), /function gsFiles\(\) \{ if \(VA\.on\) return \{\};/.test(HTML), /function isDev\(\) \{ return !VA\.on &&/.test(HTML), /function chAcctBtn\(\) \{ return VA\.on \? ''/.test(HTML)], Array(8).fill(true));
  sc.eq('(1212-V) 미리보기(?demo=1)에서도 관리자 몫이 꺼진다: 구글 자료(gsCan) · 예배위원(svCan) · AI(aiCan) · 사유(whyCan) · 출석 관리(baCan · adm) · 불가한 날 기간 · 안 켜지는 개발 탭(menuTabs = 교역자 둘)',
    [/function gsCan\(\) \{ return \(DEMO && !VA\.on\)/.test(HTML), /function svCan\(\) \{ return \(DEMO && !VA\.on\)/.test(HTML), /function aiCan\(\) \{ return \(DEMO && !VA\.on\)/.test(HTML), /function whyCan\(\) \{ return \(DEMO && !VA\.on\)/.test(HTML),
     /function baCan\(\) \{ if \(DEMO && !VA\.on\) return true;/.test(HTML), /adm = isOwner\(\) \|\| \(DEMO && !VA\.on\), base/.test(HTML), /\(FB\.role === 'owner' \|\| \(DEMO && !VA\.on\)\) && m !== 'bs'/.test(HTML), /function menuTabs\(\) \{ return isStaff\(\)/.test(HTML), /owner: \(DEMO && !VA\.on\) \|\|/.test(HTML)], Array(9).fill(true));
  const pe = fn('function viewPeople() {', '// 사람 한눈에');
  sc.eq('(1218-1 · 1226-1) 들어가는 단추: 설정 개발 탭 관리 맨 위 교역자 · 성도 화면 보기(모니터 그림) → 고르기 판 → vaon + 사람 id · 교역자 페이지 하단 버튼 없음',
    [/dv\('vapick', 'monitor', '교역자 · 성도 화면 보기'/.test(HTML), /function paneVaPick\(\)/.test(HTML) && /data-act="vaon" data-pid=/.test(HTML), !/이분 화면으로 보기/.test(pe), /d\.act === 'vaon'\) \{/.test(HTML)], [true, true, true, true]);
  sc.eq('(1212-V) 띠: 머리 줄 안 붙박이(#vabar) + 판이 열리면 판 위로 올라오는 같은 띠(#vapin) · 문구 · 관리자 화면으로 단추 · 메뉴 계정 탭에도 나가기',
    [/<header class="top">[\s\S]*<div class="vabar" id="vabar" hidden><\/div>\s*<div id="ntfix"><\/div>\s*<div id="nowfix" hidden><\/div>\s*<nav class="tabs"/.test(HTML), /<div class="vabar" id="vapin" hidden><\/div>/.test(HTML), /님 화면으로 보는 중<small>보기만 · 저장되지 않습니다/.test(HTML), /data-act="vaoff">관리자 화면으로<\/button>/.test(HTML),
     /vaPerson\(\)[^]*notiLine\(vp\)/.test(HTML)], Array(5).fill(true));
}


// (1212-V) 들어가고 나가기를 실제로 돌려 본다(작은 가짜 화면 + 진짜 va… 함수) — 들어가면 그분 책 · 취향, 나가면 HB 것 그대로 · 도중에 온 계정 책 · 저장 시도는 HB 책을 안 건드림
{
  const cw = { console, Math, JSON, Number, Object, Array, String, Date, Map, Set, isNaN, TextEncoder, TextDecoder, setTimeout: () => 0 }; vm.createContext(cw);
  const va = HTML.slice(HTML.indexOf('function vaDb(real) {'), HTML.indexOf('// 열고 몇 초 만에 계정과 맞췄나'));
  vm.runInContext(m[1] + `
  const DEMO = false, BOOK_KEY = 'bk'; const log = []; const store = {};
  const VA = { on: false, pid: '', name: '', sv: null, hold: null, dirty: false, gen: 0 };
  const G = { join: null }, JN = { all: null }, SVV = { boards: {} }, SV_PARTS = [];
  function svViewJoin(o) { return { join: { pid: o.k, name: o.name, camp: o.camp }, ok: null }; }
  const PREF = { tab: 'people', mview: 'sheet', theme: '' }, UIS = { uid: 'hb', ui: normUi({ home: 'last', name: { b: true, c: 'red', h: '' }, at: 3 }, false), staff: false };
  const CH = { cp: { x: 1 }, st: 'ok', weeks: ['hb-church'], hand: ['hb'], tried: 5, busy: false, me: 'hb@x', set: {}, cpAt: 9, sent: false, msg: '', err: '', ek: '', at: 4 }, CC = { st: 'ok', rep: ['hb-cell'], notes: [], tried: 5, cp: { y: 1 } };
  function ccReset() { Object.assign(CC, { st: 'out', err: '', ek: '', busy: false, rep: null, notes: null, at: 0, tried: 0, cp: null, cpAt: 0 }); }
  const S = { book: null, staff: [], gs: { src: { id: 'hbfile' }, bteam: { a: 1 } }, bell: { ls: ['b'] }, sun: '2026-12-13', ym: '2026-12', open: 'pa', pane: null, navd: true, alset: null, mine: 'z', worship: null, joins: [] };
  const FB = { role: 'owner', db: { tag: 'real-db', collection() { return { doc() { return { set() { log.push('REAL-WRITE'); return Promise.resolve(); } }; } }; } }, chp: ['pa'], chIn: false, team: '', user: { email: 'hb@example.com', uid: 'hb' } };
  const KT = {};
  const $ = () => null, esc = x => String(x);
  const lsSet = (k, v) => { store[k] = JSON.stringify(v); return true; };
  ${HTML.slice(HTML.indexOf('function saveBook() {'), HTML.indexOf('function cloudSave() {'))}
  const clearTimeout = () => { };
  function toast(m) { log.push('toast:' + m.split('\\n')[0]); } function closeMenu() { } function closePhotos() { } function phClose() { } function atInfoClose() { } function pageLock() { }
  function renderVer() { } function refreshTabs() { log.push('tabs:' + FB.role); } function rerender() { } function applyNameStyle() { log.push('name:' + UIS.ui.name.c); } function paintBell() { }
  function applyHome() { const h = homeTo(UIS.ui.home); if (!h || S.navd) return; PREF.tab = h.tab; if (h.mview) PREF.mview = h.mview; }
  function chCopyRead() { log.push('chcopy'); } function ccCopyRead() { log.push('cccopy'); } function ktRef() { return { onSnapshot() { return () => { }; } }; } function ktSet() { } function isOwner() { return FB.role === 'owner'; } function editing() { return false; }
  function staffAbsorb() { log.push('absorb'); return false; } function cloudSave() { log.push('cloudSave'); } function chgCloud() { } function cclClean(x) { return x || {}; }
  const window = { scrollY: 120, scrollTo(x, y) { log.push('scroll:' + y); } }, document = { documentElement: { classList: { add() { }, remove() { } } } };
  ${va}
  this.T = { G, VA, PREF, UIS, CH, CC, S, FB, log, store, vaEnter, vaExit, vaRebuild, vaSnap, vaDrop, saveBookFn: () => { saveBook(); }, normBook, put, set book(b) { S.book = b; }, get book() { return S.book; } };
  `, cw);
  const T = cw.T, J = x => JSON.parse(JSON.stringify(x));
  const hb = T.normBook({ people: [{ id: 'pa', name: '예시갑', roles: ['busan'], email: 'gap@example.com', at: 1 }, { id: 'pc', name: '예시병', roles: ['busan'], at: 1 }],
    visits: [{ id: 'v|2026-12-18', who: ['pa'], days: '금토일', stay: [{ kind: 'hotel', name: '바다 호텔', status: 'done', cost: 99000, cancelBy: '2026-12-10' }], stayAt: 1, at: 1 }] });
  T.book = hb; const hbBefore = JSON.stringify(hb);
  T.S.staff = [{ email: 'gap@example.com', at: 5, away: [{ from: '2026-12-24', to: '2026-12-25', note: '휴가' }], awayAt: 5, ui: { home: 'week', name: { b: true, c: 'green', h: 'blue' }, at: 7 } }];
  const pref0 = J(T.PREF), uis0 = J(T.UIS), ch0 = J(T.CH), cc0 = J(T.CC), s0 = J({ sun: T.S.sun, ym: T.S.ym, open: T.S.open, navd: T.S.navd, mine: T.S.mine });
  T.vaEnter('pc');
  sc.eq('(1212-V) 들어가기 시험: 이메일 없는 분도 들어가지고 · 역할 교역자 · 알림은 그분 이름 · 쓰기 껍데기', [T.VA.on, T.VA.name, T.FB.role, typeof T.FB.db.batch], [true, '예시병', 'staff', 'function']);
  T.vaExit(); T.book = hb;
  T.vaEnter('pa');
  sc.eq('(1212-V) 들어가기 시험: 화면 책 = 그분 것(금액 걷음 · 부재 받음) · 그분 취향(이름 모양 green · 첫 화면 week) · 나는 그분(myPid) · 교회 · 셀 케어 비움 · HB 고른 파일 가림 · 부산 보고는 고른 분(pa)이라 사본 읽기',
    [J(T.S.book.visits[0].stay.map(x => x.cost)), T.S.book.people[0].away.length, T.UIS.ui.name.c, T.PREF.tab, T.PREF.mview, T.CH.weeks, T.CC.rep, T.S.gs.src, T.FB.chIn, T.log.includes('chcopy')],
    [[0], 1, 'green', 'week', 'sheet', null, null, null, true, true]);
  T.PREF.tab = 'busan'; T.PREF.theme = 'dark';
  T.saveBookFn();
  sc.eq('(1212-V) 저장 시도: 화면 책의 고침은 되돌려지고 · HB 책(hold)은 그대로 · 진짜 DB 에는 아무것도 안 감', [J(T.VA.hold.book) && JSON.stringify(T.VA.hold.book) === hbBefore, T.log.includes('toast:보기만 할 수 있습니다'), T.log.includes('REAL-WRITE')], [true, true, false]);
  T.S.book.visits[0].stay[0].name = '화면에서 고침'; T.saveBookFn();
  sc.eq('(1212-V) 화면 책을 고친 뒤 저장 시도 → 그분 책으로 다시 만들어 고침이 사라짐 · HB 책은 그대로', [T.S.book.visits[0].stay[0].name, JSON.stringify(T.VA.hold.book) === hbBefore], ['바다 호텔', true]);
  // 들어가 있는 동안 계정에서 새 HB 책이 옴 — 다른 기기에서 HB 가 일정에 사람을 더함
  const cloud = J(hb); cloud.people.push({ id: 'pz', name: '예시정', roles: ['busan'], at: 50 });
  T.vaSnap({ exists: true, data: () => ({ b18: cloud, at: 50, chp: ['pa'], ccl: {} }) });
  sc.eq('(1212-V) 도중에 계정 HB 책이 와도: HB 원본은 갱신 · 화면은 여전히 그분 책 · 화면 취향은 그대로 · 이 기기 사본(BOOK_KEY)은 HB 책',
    [T.VA.hold.book.people.length, T.S.book.people.length, T.S.book.visits[0].stay[0].cost, T.UIS.ui.name.c, JSON.parse(T.store.bk).people.length], [3, 3, 0, 'green', 3]);
  T.vaExit();
  sc.eq('(1212-V) 나가기 시험: 역할 · DB · 취향(PREF · 이름 모양) · 교회 · 셀 케어 · 고른 파일 · 화면 자리가 들어올 때 그대로',
    [T.VA.on, T.FB.role, T.FB.db.tag, J(T.PREF), J(T.UIS), J(T.CH).weeks, J(T.CC).rep, T.S.gs.src && T.S.gs.src.id, J({ sun: T.S.sun, ym: T.S.ym, open: T.S.open, navd: T.S.navd, mine: T.S.mine })],
    [false, 'owner', 'real-db', pref0, uis0, ch0.weeks, cc0.rep, 'hbfile', s0]);
  sc.eq('(1212-V) 나가기 시험: 책은 HB 원본(미리보기 중 온 사람 포함) · 올릴 것(계정이 더 새것)은 이제 올림 · 스크롤은 들어갈 때 자리로',
    [T.S.book.people.length, T.S.book.visits[0].stay[0].cost, T.log.includes('cloudSave'), T.log.includes('scroll:120')], [3, 99000, false, true]);
  // 성도 화면(1226-1) — 앱 전체가 그분 화면: 역할 serve · 팀 = HB · 그분 신청 · 교역자 책 없음 · 쓰기 껍데기, 나가면 전부 제자리
  { const book0 = T.S.book, b0 = JSON.stringify(book0), p0 = J(T.PREF), n0 = T.log.length;
    T.vaEnter('', { camp: 'bd', k: 'p7', name: '예시성도', ok: null });
    sc.eq('(1226-1) 성도로 들어가기: 역할 serve · 읽을 팀 = HB · 신청 자리 = 그분 · 처음 화면 = 예배위원 탭 내 섬김 · 나의 사람 없음', [T.VA.on, T.VA.name, T.FB.role, T.FB.team, T.G.join.pid, T.PREF.tab, T.PREF.svv, T.VA.pid], [true, '예시성도', 'serve', 'hb', 'p7', 'serve', 'me', '']);
    sc.eq('(1226-1) 성도 화면에는 교역자 책이 없다(성도 앱과 같게) · 부산 보고 · 고른 파일도 없음 · HB 책은 따로 그대로', [T.S.book.people.length, T.S.book.visits.length, T.FB.chIn, T.S.gs.src, JSON.stringify(T.VA.hold.book) === b0], [0, 0, false, null, true]);
    T.saveBookFn(); T.FB.db.collection('rota').doc('hb').set({}); T.PREF.theme = 'light';
    T.vaSnap({ exists: true, data: () => ({ b18: J(T.VA.hold.book), at: 1 }) });
    sc.eq('(1226-1) 저장 시도 · 도중에 온 계정 책: 진짜 DB 에 안 가고 화면은 여전히 빈 책', [T.log.slice(n0).includes('REAL-WRITE'), T.S.book.people.length], [false, 0]);
    T.vaExit();
    sc.eq('(1226-1) 나가기: 역할 · 팀 · 신청 · DB · 취향 · 책이 들어올 때 그대로', [T.VA.on, T.VA.sv, T.FB.role, T.FB.team, T.G.join, T.FB.db.tag, J(T.PREF), JSON.stringify(T.S.book) === b0], [false, null, 'owner', '', null, 'real-db', p0, true]);
    T.vaEnter('', { camp: 'bs', k: 'b:예시', name: '예시', ok: null }); T.vaDrop();
    sc.eq('(1226-1) 도중에 로그아웃(vaDrop): 팀 · 신청도 걷음', [T.VA.on, T.VA.sv, T.FB.team, T.G.join, T.FB.db.tag], [false, null, '', null, 'real-db']); T.FB.role = 'owner'; T.S.book = book0;
  }
  sc.eq('(1226-1) 빈 기기 로그인: 계정 책을 받기 전에는 올리지 않음 · 이 기기 글만 든 답(ui 뿐)은 빈 계정으로 읽지 않고 서버 책을 따로 물음 · 알림 켜짐 기록은 계정 취향을 받은 뒤에만',
    [/FB\.role !== 'owner'\) return;[^\n]*\n  if \(!FB\.synced\) return;/.test(HTML), /onSnapshot\(function got\(d\) \{\n    if \(cacheOnly\(d\)\) return bookAsk\(u, got\);/.test(HTML), /waitForPendingWrites\(\)\.then\(\(\) => [^\n]*source: 'server'/.test(HTML), /function rpNotiSync\(st\) \{[^\n]*\n[^\n]*\n  if \(!FB\.uiIn\) return;/.test(HTML)], [true, true, true, true]);
  { const co = new Function('FB', 'WRITE_FIELD', 'OLD_FIELDS', HTML.match(/function cacheOnly\(d\) \{[^\n]*?return !x[^\n]*?; \}/)[0] + '; return cacheOnly;'), D = (x, c, w) => ({ exists: !!x, data: () => x, metadata: { fromCache: c, hasPendingWrites: w } }), f = co({ synced: false }, 'b18', ['b8']);
    sc.eq('(1226-1) cacheOnly: ui 만(쓰는 중) · 없음(오프라인) = 아직 모름 / 서버가 없다고 함 · 책이 듦(옛 칸도) · 이미 맞춤 = 판단해도 됨',
      [f(D({ ui: 1 }, true, true)), f(D({ ui: 1 }, false, true)), f(D(null, true, false)), f(D(null, false, false)), f(D({ b18: {} }, false, true)), f(D({ b8: {} }, true, false)), co({ synced: true }, 'b18', ['b8'])(D({ ui: 1 }, true, true))], [true, true, true, false, false, false, false]); }
  sc.eq('(1226-1) 성도 화면 배선: 관리자의 성도 화면 단추 · 사람별 이름 → 앱 전체 미리보기 · 관리자만 · 막은 누름은 알림 · 초안 달 숨김 · 연락처 없음 · 성도도 칼라 단추가 눌림 · 띠에 까닭',
    [/if \(d\.svv === 'me' && !isServe\(\)\) \{ if \(svCan\(\)\) vaPick\(/.test(HTML), /return vaServe\(PREF\.svcamp, d\.svk, d\.n\)/.test(HTML), /function vaServe\(camp, k, name\) \{\n  if \(!svCan\(\) \|\| VA\.on/.test(HTML), /!serveOk\(t, d\)\) return VA\.on \? vaToast\('write'\)/.test(HTML),
     /filter\(b => b && \(!isServe\(\) \|\| b\.st === 'open'\)\)/.test(HTML), /function phData\(\) \{\n  if \(isServe\(\)\) return null;/.test(HTML), /d\.theme !== undefined \|\| d\.colr \|\| d\.tab\) return true;/.test(HTML), /배치표는 초안이라 성도님께 안 보입니다/.test(HTML)], Array(8).fill(true));
  T.vaEnter('pa'); T.vaSnap({ exists: true, data: () => ({ b18: Object.assign(J(hb), { at: 99 }), at: 99 }) });
  sc.eq('(1212-V) 도중에 로그아웃 · 듣기 걷기(vaDrop): 미리보기만 풀고 취향 · DB 를 돌림(책은 새로 받음)', (T.vaDrop(), [T.VA.on, T.FB.db.tag, J(T.PREF).tab]), [false, 'real-db', 'people']);
}


// (1212-10) 나온 분 찾기 — 판(P.find)에 사는 상태 · 막대는 paneCh 가 그림 · 칠 · 횟수는 그린 뒤마다 · 같은 알약 = 다음 곳 · 가짜 DOM 으로 실제로 돌림
{
  const a = HTML.indexOf('function chBarHtml(F)'), b = HTML.indexOf('function paneCh(P, t) {'), code = HTML.slice(a, b);
  const mkEl = (nm) => { const cls = new Set(); return { dataset: { nm }, classList: { add: (...c) => c.forEach(x => cls.add(x)), remove: (...c) => c.forEach(x => cls.delete(x)), toggle: (c, on) => on ? cls.add(c) : cls.delete(c), has: c => cls.has(c) }, offsetWidth: 1, getBoundingClientRect: () => ({ top: 400 }), insertAdjacentHTML() { this.cnt = true; }, querySelector: () => null }; };
  const wnm = ['가온누', '장누리', '가온누', '가온누'].map(mkEl), pills = ['가온누', '장누리'].map(mkEl);
  const spanEl = { textContent: '' }, barEl = { style: {}, offsetHeight: 48, removed: false, remove() { this.removed = true; }, querySelector: () => spanEl };
  const pane = { scrollTop: 0, clientHeight: 600, to: null, getBoundingClientRect: () => ({ top: 0 }), scrollTo(o) { this.to = o; },
    querySelectorAll: q => q === '.wnm' ? wnm : q === '.wwho button' ? pills : [], querySelector: q => q === '.phead' ? { offsetHeight: 52 } : q === '.wfbar' && !barEl.removed ? barEl : null };
  const S = { pane: { kind: 'mat', id: 'wrep', all: false, find: null } }; let renders = 0;
  const ctx = { S, $: () => pane, document: { querySelectorAll: () => wnm }, esc: x => x, renderPane() { renders++; ctx.chFindPaint(false); }, matchMedia: () => ({ matches: true }), console };
  vm.createContext(ctx); vm.runInContext(code, ctx);
  const cur = () => wnm.map((x, k) => x.classList.has('wcur') ? k : -1).filter(k => k >= 0), lit = () => wnm.filter(x => x.classList.has('wfind')).length;
  ctx.chGoName('가온누');
  sc.eq('(1212-10) 알약 → 그 이름이 나온 모든 곳(3곳)이 칠해지고 첫 곳으로 · 판은 모두 펼침 · 막대 \'1 / 3\' · 막대는 머리 줄 아래(top 52) · 판 안에서만 굴림(scrollTo)',
    [lit(), cur(), S.pane.all, spanEl.textContent, barEl.style.top, !!pane.to, renders, pills[0].classList.has('on'), pills[1].classList.has('on')], [3, [0], true, '1 / 3', '52px', true, 1, true, false]);
  ctx.chGoName('가온누'); ctx.chGoName('가온누');
  sc.eq('(1212-10) 같은 알약을 또 누르면 다시 시작하지 않고 다음 곳(1 → 2 → 3) · 다시 그리지 않음', [cur(), spanEl.textContent, renders], [[3], '3 / 3', 1]);
  ctx.chFindStep(1); sc.eq('(1212-10) 다음 → 끝에서 처음으로 돌아옴(순환)', [cur(), spanEl.textContent], [[0], '1 / 3']);
  ctx.chFindStep(-1); sc.eq('(1212-10) 이전 → 처음에서 끝으로 돌아옴(순환)', [cur(), spanEl.textContent], [[3], '3 / 3']);
  ctx.chFindStep(-1); ctx.renderPane();
  sc.eq('(1212-10) 다시 그려도(자료 갱신) 찾기 · 지금 자리 · 칠이 그대로 — 상태는 판에 있다', [JSON.stringify(S.pane.find), cur(), lit()], [JSON.stringify({ nm: '가온누', i: 1 }), [2], 3]);
  ctx.chGoName('장누리');
  sc.eq('(1212-10) 다른 알약 = 그 이름으로 새로 시작(한 곳뿐이면 1 / 1)', [S.pane.find.nm, S.pane.find.i, lit(), cur(), spanEl.textContent], ['장누리', 0, 1, [1], '1 / 1']);
  ctx.chFindEnd();
  sc.eq('(1212-10) 닫기 = 칠 · 막대 · 알약 눌림이 모두 사라지고 찾기 끝', [S.pane.find, lit(), barEl.removed, pills.some(p => p.classList.has('on'))], [null, 0, true, false]);
  sc.eq('(1212-10) 막대 글 — 이전 · 다음 · 닫기 단추(chfn · chfx) · 터치 44px · 머리 줄 아래 붙박이 · 칠은 노랑(칼라 꺼짐 값 없음) · 횟수 알약 · 주 넘김은 찾기를 끝냄 · 막대는 판 그리기에서',
    [/data-act="chfn" data-d="-1"/.test(code) && /data-act="chfn" data-d="1"/.test(code) && /data-act="chfx"/.test(code), /\.wfbar\{position:sticky;top:52px/.test(HTML) && /\.wfbar button\{[^}]*min-width:44px;min-height:44px/.test(HTML),
      /\.wnm\.wfind\{background:rgba\(236,178,40/.test(HTML), /\.wcn\{/.test(HTML), (HTML.match(/P\.wk = i; P\.all = false; P\.find = null;/g) || []).length, /chBarHtml\(P\.find\) \+ body/.test(HTML), /host\.prepend|createElement\('div'\)\.*wfbar/.test(code), /mtFocus\(\); chFindPaint\(false\);/.test(HTML)],
    [true, true, true, true, 2, true, false, true]);
}

// (1212-T · T2) 지금 탭(HB 12/12 '알약 없애고 탭이름도 그냥 지금') — 지금 · 가장 가까운 앞날 고르기 · 카드 차례 · 역할 경계 · 탭 · 첫 화면. 이름은 지어낸 것
{
  const ct = { console, Math, JSON, Number, Object, Array, String, Date, Map, Set, isNaN, TextEncoder, TextDecoder }; vm.createContext(ct);
  vm.runInContext(m[1] + ';this.M = { tdDaySlots, tdEvents, tdPick, tdMyPick, tdPlan, tdHero, tdEvLabel, TD_SPAN, normBook, normUi, HOMES, homeTo, vaClickNo, myItems };', ct);
  const M = ct.M, J = x => JSON.parse(JSON.stringify(x));
  const times = { '1': '09:00', '2': '11:00', '3': '13:30', LL: '16:00', W: '19:30', F: '20:00' };
  const book = M.normBook({ people: [{ id: 'p1', name: '예시갑', at: 1 }], visits: [{ id: 'v|2026-12-13', who: ['p1'], days: '금토일', at: 1 }] });
  const bdEv = (today, o) => M.tdEvents(Object.assign({ today, times, from: 0, to: M.TD_SPAN }, o || {}));
  const pk = (today, hm, o) => { const r = M.tdPick({ today, hm, evs: bdEv(today, o) }); return r.ev ? r.state + ':' + r.ev.d.slice(5) + r.ev.k + (r.started ? '+' : '') : r.state || 'none'; };
  // 분당: 12/13 주일 · 14 월 · 15 화 · 16 수 · 17 목 · 18 금 · 19 토 · 20 주일
  sc.eq('(1212-T2) 주일: 예배 2시간 전부터 지금(시작 전 = 곧 시작) · 시작하면 이미 시작한 예배 · 이어지는 예배는 가장 최근에 시작한 것 · 마지막 예배 뒤 = 다음은 앞날',
    [pk('2026-12-13', '06:30'), pk('2026-12-13', '07:00'), pk('2026-12-13', '09:30'), pk('2026-12-13', '11:30'), pk('2026-12-13', '17:39'), pk('2026-12-13', '17:50')], ['next:12-131', 'now:12-131', 'now:12-131+', 'now:12-132+', 'now:12-13LL+', 'next:12-16W']);
  sc.eq('(1212-T2) 지금이 아니면 가장 가까운 앞날 예배: 월 → 수요(수) · 목 → 금요 · 금 밤(끝난 뒤) → 주일 1부 · 토 → 주일 1부 · 시각을 모르면(times 빔) 그 날 끝까지 다음 예배(지금으로 안 침)',
    [pk('2026-12-14', '10:00'), pk('2026-12-17', '10:00'), pk('2026-12-18', '22:00'), pk('2026-12-19', '10:00'), pk('2026-12-13', '10:00', { times: {} }), pk('2026-12-13', '23:00', { times: {} })], ['next:12-16W', 'next:12-18F', 'next:12-201', 'next:12-201', 'next:12-131', 'next:12-131']);
  sc.eq('(1212-T2) 수요 · 금요 예배는 그 날 시작 2시간 전 ~ 100분 뒤가 지금', [pk('2026-12-16', '17:29'), pk('2026-12-16', '17:30'), pk('2026-12-16', '21:10'), pk('2026-12-16', '21:11'), pk('2026-12-18', '18:00')], ['next:12-16W', 'now:12-16W', 'now:12-16W+', 'next:12-18F', 'now:12-18F']);
  sc.eq('(1212-T2) 끝없는 앞날 찾기도 TD_SPAN(14일) 안 · 이상한 시각 · 빈 목록에도 깨지지 않음', [M.TD_SPAN, M.tdPick({ today: '2026-12-15', hm: 'x', evs: [] }).state || 'none', M.tdPick({ today: '2026-12-15', hm: '', evs: null }).state || 'none', M.tdPick({ today: '2026-12-15', hm: 'x', evs: bdEv('2026-12-15') }).ev.k], [14, 'none', 'none', 'W']);
  // 부산(bsAll): 금 20:00 · 주일 1부 08:20 · 2부 10:40 · LL 18:00
  const bk = (today, hm) => pk(today, hm, { bsAll: true });
  sc.eq('(1212-T2) 부산 캠퍼스: 금 19시 = 지금(곧 시작) · 금 22시 = 다음 주일 1부 · 주일 10시 = 지금(1부 이어짐) · 10:30 = 2부(곧 시작) · 21시 = 다음 금요 · 분당 주일 시각(9 · 11시)은 무시 · 월 = 다음 금요',
    [bk('2026-12-11', '19:00'), bk('2026-12-11', '22:00'), bk('2026-12-13', '10:00'), bk('2026-12-13', '10:30'), bk('2026-12-13', '21:00'), bk('2026-12-14', '09:00')], ['now:12-11bsF', 'next:12-13bs1', 'now:12-13bs1+', 'now:12-13bs2', 'next:12-18bsF', 'next:12-18bsF']);
  sc.eq('(1212-T2) 부산 성도(bsAll)는 부산 예배만 · 내가 부산에 머무는 날(pid) 분당 예배는 빠지고 부산 예배만(예전 판단 그대로)',
    [M.tdEvents({ today: '2026-12-13', times, bsAll: true }).filter(e => e.d === '2026-12-13').map(e => e.k + e.t).join(), M.tdEvents({ today: '2026-12-13', times, bsAll: true }).some(e => e.d === '2026-12-13' && /^\d$|^LL$/.test(e.k)), M.tdEvents({ today: '2026-12-13', times, book, pid: 'p1' }).filter(e => e.d === '2026-12-13').map(e => e.k).join()], ['bs108:20,bs210:40,bsL18:00', false, 'bs1,bs2,bsL']);
  sc.eq('(1212-T2) 예배 라벨', [M.tdEvLabel({ k: 'LL' }), M.tdEvLabel({ k: 'F' }), M.tdEvLabel({ k: 'bs2' }), M.tdEvLabel({ k: 'bsX' }), M.tdEvLabel({ k: 'W' }), M.tdEvLabel(null)], ['주일 라이프라인', '금요예배', '부산 주일 2부', '부산 특별예배', '수요예배', '']);
  // 내 섬김 — 교역자 · 관리자
  const bkM = M.normBook({ people: [{ id: 'pa', name: '예시갑', at: 1 }], visits: [{ id: 'v|2026-12-27', who: ['pa'], days: '금토일', at: 1 }],
    slots: [{ id: '2026-12-13|sun2|lead', date: '2026-12-13', svc: 'sun2', role: 'lead', who: ['pa'], at: 5 }, { id: '2026-12-13|sun3|lead', date: '2026-12-13', svc: 'sun3', role: 'lead', who: ['pa'], at: 5 }, { id: '2026-12-20|sun1|preach', date: '2026-12-20', svc: 'sun1', role: 'preach', who: ['pa'], at: 5 }, { id: '2026-12-16|wed|offer', date: '2026-12-16', svc: 'wed', role: 'offer', who: ['pa'], at: 5 }] });
  const my = (today, hm, o) => { const rows = M.myItems(bkM, 'pa', today, '2027-02-28', null), r = M.tdMyPick(Object.assign({ today, hm, times, rows }, o || {})); return r.state ? r.state + ':' + (r.row ? r.row.id : '-') + (r.ev && r.ev.t ? '@' + r.ev.t : '') + (r.started ? '+' : '') : 'none'; };
  sc.eq('(1212-T2) 내 섬김: 오늘 자리가 지금 창 안이면 지금(시작 전 · 후) · 창 밖(이른 아침)이면 오늘의 다음 · 모두 끝났으면 다음 날 자리 · 그 뒤는 가장 이른 다음 자리',
    [my('2026-12-13', '10:00'), my('2026-12-13', '11:30'), my('2026-12-13', '05:00'), my('2026-12-13', '12:50'), my('2026-12-14', '09:00'), my('2026-12-17', '09:00')], ['now:2026-12-13|sun2|lead@11:00', 'now:2026-12-13|sun2|lead@11:00+', 'next:2026-12-13|sun2|lead@11:00', 'next:2026-12-16|wed|offer@19:30', 'next:2026-12-16|wed|offer@19:30', 'next:2026-12-20|sun1|preach@09:00']);
  sc.eq('(1212-T2) 내 섬김: 부산에 머무는 중이면 지금(부산) · 부산 지금 판이 있으면 그것 · 앞날 부산 일정도 가장 가까운 것이면 다음 · 아무것도 없으면 빈 상태',
    [J(M.tdMyPick({ today: '2026-12-26', hm: '12:00', times, rows: M.myItems(bkM, 'pa', '2026-12-26', '2027-02-28', null) })).busan, my('2026-12-14', '09:00', { busanNow: true }), my('2026-12-22', '09:00'), my('2027-03-01', '09:00', { rows: [] }), J(M.tdMyPick(null)).state], [true, 'now:-', 'next:v|2026-12-27', 'none', '']);
  // 카드 차례
  const f = (o) => Object.assign({ my: true, bd: true, bs: true, alert: 3, side: false }, o || {});
  const plan = (role, o) => M.tdPlan({ role, f: f(o) }).join();
  sc.eq('(1212-T2) 카드 차례: 성도 = 내 섬김 · 명단 두 장뿐(교역자 자료 열쇠 없음 · 모르는 역할도 성도) · 교역자 = 내 섬김 · 분당 · 부산(급함 없음) · 관리자 = 교역자 + 급함(맨 아래) · 급함 0 · 넓은 화면(옆 기둥)이면 급함 없음',
    [plan('serve'), plan('모름'), plan(''), plan('staff'), plan('owner'), plan('owner', { alert: 0 }), plan('owner', { side: true })], ['serve,roster', 'serve,roster', 'serve,roster', 'my,bd,bs', 'my,bd,bs', 'my,bd,bs', 'my,bd,bs']);
  const hero = (role, o) => M.tdHero({ keys: M.tdPlan({ role, f: f(o) }), f: f(o) });
  sc.eq('(1212-19) 카드 차례: 내가 지금 부산에 머무는 중(bsFirst)이면 부산 성도 섬김이 분당보다 위 — 교역자 · 관리자 모두(급함은 그대로 맨 아래) · 아니면 분당 먼저 · 성도는 영향 없음 · 가장 큰 카드는 그대로 내 섬김 · 내 섬김이 비면 위에 놓인 부산',
    [plan('staff', { bsFirst: true }), plan('owner', { bsFirst: true }), plan('owner', { bsFirst: true, alert: 0 }), plan('staff', { bsFirst: false }), plan('serve', { bsFirst: true }), hero('staff', { bsFirst: true }), hero('staff', { bsFirst: true, my: false })],
    ['my,bs,bd', 'my,bs,bd', 'my,bs,bd', 'my,bd,bs', 'serve,roster', 'my', 'bs']);
  sc.eq('(1212-T2) 가장 큰 카드: 성도 = 내 섬김 · 교역자 · 관리자 = 내 섬김 · 내 섬김이 비면 분당 → 부산 · 급함 · 명단은 주인공이 되지 않음 · 아무 자료도 없으면 없음',
    [hero('serve'), hero('staff'), hero('owner'), hero('staff', { my: false }), hero('staff', { my: false, bd: false }), hero('owner', { my: false, bd: false, bs: false }), hero('owner', { alert: 9 })], ['serve', 'my', 'my', 'bd', 'bs', '', 'my']);
  sc.eq('(1212-T2) 시기 알약 · 모드 판단은 없음(tdMode · tdLast · tdCards · TD_MODES · TD_PLAN · S.tm · data-tdmode · tdAuto)', ['tdMode', 'tdLast', 'tdCards', 'TD_MODES', 'TD_PLAN', 'S.tm', 'data-tdmode', 'tdmodes', 'tdAuto', 'tdWhy'].filter(w => HTML.includes(w)), []);
  sc.eq('(1212-T2) 첫 화면에 지금 — 저장 이름은 today 그대로(예전에 오늘로 저장한 기기가 같은 탭으로 열림) · 처음 값 · 이미 정한 사람은 그대로 · 탭 이름 지금 · 첫 화면 정하기 이름 지금', [M.HOMES.includes('today'), J(M.homeTo('today')), M.normUi(null).home, M.normUi(null, true).home, M.normUi({ home: 'today' }, true).home, M.normUi({ home: 'week' }, true).home, /\{ id: 'today', label: '지금' \}/.test(HTML), /r\('today', '지금', false, '처음 값'\)/.test(HTML), /label: '오늘' \}/.test(HTML)], [true, { tab: 'today' }, 'today', 'today', 'today', 'week', true, true, false]);
  sc.eq('(1212-T2) 교역자 화면 미리보기: 명단으로 가기 · 부산 지금 열기는 보기만 — 막지 않음(vaClickNo 빈 값)', [M.vaClickNo({ act: undefined, pane: null }), M.vaClickNo({ act: 'nowopen' }), M.vaClickNo({ act: 'batt' })], ['', '', '']);
  // 화면 글: 탭 · 누름 허용 · 저장 없음 · 성도는 책을 읽지 않음 · 아이콘 · 칼라 꺼짐
  const tdSrc = HTML.slice(HTML.indexOf('function tdRole()'), HTML.indexOf('function tdGo(k)'));
  sc.eq('(1212-T2) 탭 첫째 = 지금 · 성도 탭 = 지금 + 예배위원 · 그리는 곳에 today · 누름 허용(성도 serveOk · 교역자 staffOk — tdgo) · 새 판 없음(openPane 안 부름)',
    [/const ALL_TABS = \[\{ id: 'today', label: '지금' \}, \{ id: 'week'/.test(HTML), /filter\(t => t\.id === 'today' \|\| t\.id === 'serve'\)/.test(HTML), /\{ today: viewToday, week: viewWeek/.test(HTML), /function serveOk\(t, d\) \{\n  if \(d\.tdgo\) return true;/.test(HTML), /if \(d\.tdgo \|\| d\.tab \|\| d\.mtab/.test(HTML), /openPane\(/.test(tdSrc)],
    [true, true, true, true, true, false]);
  sc.eq('(1212-T2) 아무것도 저장하지 않음 — 지금 탭 그리기에 saveUi · saveBook · cloudSave · FB.db · lsSet · staffWrite · .set( 없음 · tdGo 만 이 기기 PREF(탭 · 캠퍼스 · 보기 고르기)',
    [/saveUi|saveBook|cloudSave|FB\.db|lsSet|staffWrite|\.set\(/.test(tdSrc), /PREF\.svcamp = k/.test(HTML), /savePref/.test(HTML.slice(HTML.indexOf('function tdGo(k)'), HTML.indexOf('function tdGo(k)') + 500))], [false, true, true]);
  const fi = tdSrc.indexOf("if (X.role === 'serve') { f.serve = true; f.roster = true; return { f }; }");
  sc.eq('(1212-T2) 성도 화면은 책 · 챙길 것 · 부산 자료를 읽지 않음 — tdCtx · tdFacts 가 성도면 myItems · nowOf · alertData · gsBand 앞에서 돌려줌 · 성도 카드 함수는 S.book · alertData · gsWeek 를 안 부름',
    [fi > 0, fi < tdSrc.indexOf('alertData('), /if \(role === 'serve'\) return X;/.test(tdSrc) && tdSrc.indexOf("if (role === 'serve') return X;") < tdSrc.indexOf('myItems('), tdSrc.indexOf("if (role === 'serve') return X;") < tdSrc.indexOf('nowOf('), /function tdServeCard\(\) \{[\s\S]*?\n\}/.exec(tdSrc)[0].match(/S\.book|alertData|myItems|gsBand|gsWeek|nowOf|gsData/g)], [true, true, true, true, null]);
  sc.eq('(1212-T2) 교역자 캠퍼스 카드는 볼 수 있는 자료만 — 분당 = 예배위원 배치표(svvBoards) · 책 자리(tdDaySlots) · 부산 = 구글 자료 사본(gsData bteam · bserve) · 새 저장 칸 · 서버 호출 없음',
    [/svService\(svvBoards\(\), e\.d, e\.k\)/.test(tdSrc), /tdDaySlots\(S\.book, wsExt\(\), e\.d\)/.test(tdSrc), /gsData\('bteam'\)[\s\S]{0,40}gsData\('bserve'\)/.test(tdSrc), /fetch\(|XMLHttpRequest|\.get\(\)/.test(tdSrc), /campus|캠퍼스/.test(tdSrc)], [true, true, true, false, true]);
  sc.eq('(1212-T2) 선 그림 이름이 모두 VPI 에 있음 · 이름 줄바꿈 금지(.tdn · .mename nowrap) · 급함 느낌표 · 칼라 꺼짐에서도 보이는 테두리(--line2) · 큰 카드는 굵은 테두리(--tx) + 큰 글자(.tdmain)',
    [[...new Set([...tdSrc.matchAll(/(?:tdCard\('[a-z]+', |vpi\()'([a-z]+)'/g)].map(x => x[1]))].filter(k => !new RegExp('\\n  ' + k + ': \'').test(HTML)), /\.tdn,\.tdm \.mename\{white-space:nowrap\}/.test(HTML), /class="tdbang"/.test(tdSrc), /\.tdc\{[^}]*border:1px solid var\(--line2\)/.test(HTML), /\.tdc\.hero\{border:2px solid var\(--tx\)/.test(HTML), /\.tdmain\{font-size:clamp\(25px/.test(HTML)], [[], true, true, true, true, true]);
  sc.eq('(1212-T2) 미리보기: 성도 미리보기는 지금 + 예배위원 두 탭(예전 주소는 예배위원부터 · &tab=today 는 지금부터) · 승인 직후는 예배위원 탭(예전 그대로)',
    [/as=sv\\b\/\.test\(location\.search\)\) \{ FB\.role = 'serve'; PREF\.svv = 'me'; TABS = ALL_TABS\.filter\(t => t\.id === 'today'/.test(HTML), /tab=today/.test(HTML), /PREF\.tab = 'serve'; PREF\.svv = 'me'; S\.svym/.test(HTML)], [true, true, true]);
  sc.eq('(1212-T2) 예배 시각이 지나면 다시 그림(1분 · 지금 탭 · 판 · 메뉴 · 글 치는 중 아님) · 설정 times 와 배치표를 읽기 위해 svvLoad(svvYms()) · svvShowing 이 지금도', [/setInterval\(\(\) => \{ if \(PREF\.tab !== 'today'/.test(HTML), /svvLoad\(svvYms\(\)\)/.test(tdSrc), /svvShowing\(\) \{ return PREF\.tab === 'serve' \|\| PREF\.tab === 'today'/.test(HTML)], [true, true, true]);
  // (1212-T 보강) Codex 자동 리뷰 여섯 건(HB '다 고쳐줘' 12/12)
  {
    const bk = M.normBook({ people: [{ id: 'pa', name: '예시갑', at: 1 }, { id: 'pb', name: '예시을', at: 1 }, { id: 'pc', name: '예시병', at: 1 }],
      slots: [{ id: '2026-12-13|sun2|lead', date: '2026-12-13', svc: 'sun2', role: 'lead', who: ['pa'], at: 5 }, { id: '2026-12-13|sun2|preach', date: '2026-12-13', svc: 'sun2', role: 'preach', who: ['pc'], at: 9e11 }] });
    const wsx = { services: [{ date: '2026-12-13', service: '주일 2부', status: 'confirmed', leaders: [{ name: '예시을', pid: 'pb' }] }, { date: '2026-12-13', service: '주일 LL', status: 'confirmed', leaders: [{ name: '예시갑', pid: 'pa' }] }] };
    const sl = x => M.tdDaySlots(bk, x, '2026-12-13').map(r => r.svc + '/' + r.role + ':' + r.who.join('+'));
    sc.eq('(1212 #1) 오늘 카드의 인도자 = leadEff 우선순위: 옛 시트 인도자(가져온 줄)가 예배팀과 다르면 예배팀이 이김 · 예배팀에만 있는 LL 인도자도 줄이 생김 · 다른 자리(설교)는 그대로 · 예배팀이 없으면 옛 값',
      [sl(wsx), sl(null)], [['sun2/preach:pc', 'sun2/lead:pb', 'll/lead:pa'], ['sun2/preach:pc', 'sun2/lead:pa']]);
    sc.eq('(1212 #1) 인도 글만 있는 자리도 줄(txt) · 주일 아닌 날은 인도 줄을 만들지 않음', [M.tdDaySlots(M.normBook({ slots: [{ id: '2026-12-13|ll|lead', date: '2026-12-13', svc: 'll', role: 'lead', who: [], txt: '외부 인도', at: 9e11 }] }), null, '2026-12-13').map(r => r.svc + r.txt), M.tdDaySlots(bk, wsx, '2026-12-16').length], [['ll외부 인도'], 0]);
  }
  const tdSrc2 = HTML.slice(HTML.indexOf('function tdRole()'), HTML.indexOf('function tdGo(k)'));
  sc.eq('(1212 #1) 지금 · 지난 예배 카드와 지금 판단이 dayItems 옛 자리가 아니라 tdDaySlots(wsExt()) 를 씀(지금 탭은 분당 캠퍼스 카드 한 곳)',
    [/dayItems\(/.test(tdSrc2), (tdSrc2.match(/tdDaySlots\(S\.book, wsExt\(\), /g) || []).length], [false, 1]);
  const tdTick = HTML.slice(HTML.indexOf('function tdSig(X)'), HTML.indexOf('/* ---------- 화면: 이번 주'));
  sc.eq('(1212 #2) 1분마다 시기뿐 아니라 현재 예배 · 날짜 · 지금 일 · 다음 섬김 서명(tdSig)이 바뀌어도 다시 그림 · 판 · 메뉴 · 글 치는 중 제외 유지 · 그릴 때 서명 기억',
    [/g !== S\.tdSig/.test(tdTick), /S\.pane \|\| \$\('#menu'\) \|\| editing\(\)/.test(tdTick), /X\.nowM/.test(tdTick), /svNow\(/.test(tdTick), /S\.tdSig = tdSig\(X\)/.test(HTML)], [true, true, true, true, true]);
  const vaS = HTML.slice(HTML.indexOf('function vaEnter('), HTML.indexOf('function vaPaint('));
  sc.eq('(1212 #3) 셀 케어 · 부산 보고 사본 읽기는 시작 때 VA.gen 을 잡고 답이 온 뒤 다르면 버림 · 들어갈 때 · 나올 때 · 걷을 때 gen 이 오르고 나오면 사본 읽기를 다시 함',
    [/async function chCopyRead[\s\S]{0,400}const g = VA\.gen;[\s\S]{0,200}if \(g !== VA\.gen\) return;/.test(HTML), /async function ccCopyRead[\s\S]{0,400}const g = VA\.gen;[\s\S]{0,200}if \(g !== VA\.gen\) return;/.test(HTML), (vaS.match(/VA\.gen\+\+/g) || []).length, /if \(!DEMO\) \{ chCopyRead\(\); ccCopyRead\(\); \}/.test(vaS)], [true, true, 3, true]);
  sc.eq('(1212 #4) 교역자 화면 미리보기는 팀 공개 kt/share 를 읽기만 듣고(본인 전용 mine 은 안 가져옴) 이 기기 사본(ktCache)에 안 쓰고, 나오면 HB 값(hold.kt)으로 복원',
    [/function vaKtOn\(\)[\s\S]*?ktRef\('share'\)\.onSnapshot/.test(vaS), /function vaKtOn\(\)[\s\S]*?KT\.mine = null/.test(vaS), /function vaKtOn\(\)[\s\S]*?\n\}/.exec(vaS)[0].includes('ktCache'), /KT\.share = VA\.hold\.kt\.share; KT\.mine = VA\.hold\.kt\.mine/.test(vaS), /vaKtOff\(\); VA\.on = false/.test(vaS)], [true, true, false, true, true]);
  const nowS = HTML.slice(HTML.indexOf('const NOW_ST ='), HTML.indexOf('let NOW_HID'));
  sc.eq('(1212 #5) 부산 지금 자동 열기: 고정 20초로 끝나지 않고 로그인 · 책 받는 자리(주인 · 교역자)에서 nowTry 로 다시 판단 · 늦게 열 때는 사용자가 눌렀거나 판 · 메뉴가 있으면 안 엶',
    [/n >= 80\) clearInterval/.test(nowS), /NOW_ST\.touched/.test(nowS), /!S\.pane && !\$\('#menu'\)/.test(nowS), (HTML.match(/nowTry\(\)/g) || []).length >= 3, /FB\.unsub = FB\.db\.collection\('rota'\)\.doc\(u\.uid\)[\s\S]{0,2200}nowTry\(\)/.test(HTML)], [true, true, true, true, true]);
  sc.eq('(1212 #6) 메일 판 제목 = 개발 탭 단추 이름(메일에서 숙소 예약 찾기) — 옛 제목 없음', [/<b>메일에서 숙소 예약 찾기<span class="sub">/.test(HTML), HTML.includes('메일에서 찾은 숙소 예약')], [true, false]);

  sc.eq('(1212-14) 설정 메뉴 긴 탭은 판 안에서 굴림 — 판 높이 제한 + 본문 overflow-y:auto · overscroll contain(뒷화면만 굴리던 것, HB 12/12) · 탭 바꾸면 맨 위로',
    [/\.sheet\{[^}]*max-height:calc\(100dvh/.test(HTML), /\.mbody\{overflow-x:hidden;overflow-y:auto;overscroll-behavior:contain/.test(HTML), (HTML.match(/bd\.scrollTop = 0/g) || []).length], [true, true, 2]);

}

// (1212-C) 급함 → 확인 옮기기(HB 12/12) — 저장은 사람마다 자기 ui.chk 열쇠 목록, 항목은 alertsOf 가 매번 계산. 이름은 지어낸 것
{
  let c1k; const TD = '2026-11-18', J = x => JSON.parse(JSON.stringify(x));
  const bk = A.normBook({ people: [{ id: 'pa', name: '예시갑', roles: ['busan'] }, { id: 'pb', name: '예시을', roles: ['busan'] }],
    visits: [{ id: 'v|2026-11-22', who: ['pa'], days: '토일', stay: [{ kind: 'hotel', name: '바다 호텔', status: 'done', cancelBy: '2026-11-19' }], travel: [{ dir: 'down', mode: 'KTX' }, { dir: 'up', mode: 'KTX' }] },
      { id: 'v|2026-11-29', who: ['pb'], days: '토일', stay: [{ kind: 'hotel', name: '언덕 호텔', status: 'done', cancelBy: '2026-11-20' }], travel: [{ dir: 'down', mode: 'KTX' }, { dir: 'up', mode: 'KTX' }] }] });
  const base = A.alertsOf(bk, TD, {}), urg = base.items.filter(x => x.cat === 'urgent'), c1 = urg.find(x => x.kind === 'cancel' && x.date === '2026-11-19'), c2 = urg.find(x => x.kind === 'cancel' && x.date === '2026-11-20');
  sc.eq('(1212-C) 바탕: 취소 기한 급함 둘이 있다', [!!c1, !!c2, base.n.urgent >= 2], [true, true, true]);
  const k1 = A.alKey(c1), k2 = A.alKey(c2);
  sc.eq('(1212-C) 열쇠: 갈래 | 날짜 | 가리키는 곳 | 글 해시 — 줄마다 다르고 같은 줄은 늘 같다 · 이름 · 숫자 아닌 글자 없음', [k1 !== k2, k1 === A.alKey(Object.assign({}, c1)), /^cancel\|2026-11-19\|v\|2026-11-22~cancel~0\|[0-9a-z]+$/.test(k1), A.chkNorm([k1, k2]).length], [true, true, true, 2]);
  const mv = A.alertsOf(bk, TD, { chk: [k1] }), m1 = mv.items.find(x => A.alKey(x) === k1);
  sc.eq('(1212-C) 옮김: 그 줄만 확인으로 · 표시(mv) · 개수가 따라옴 · 다른 급함은 그대로', [m1.cat, m1.mv, mv.n.urgent, mv.n.chk, mv.n.urgent + mv.n.chk, base.n.urgent + base.n.chk, mv.items.find(x => A.alKey(x) === k2).cat], ['chk', true, base.n.urgent - 1, base.n.chk + 1, base.n.urgent + base.n.chk, base.n.urgent + base.n.chk, 'urgent']);
  sc.eq('(1212-C) 화면 글: 옮긴 줄 앞에 \'급함에서 옮김\'', [/function alTag\(x\) \{ return \(x\.mv \? '급함에서 옮김 · ' : ''\)/.test(HTML)], [true]);
  sc.eq('(1212-C) 되돌리기: 열쇠를 빼면 급함으로(옮김 표시도 없음)', [A.alertsOf(bk, TD, { chk: A.chkSet([k1], k1, false) }).items.find(x => A.alKey(x) === k1).cat, A.chkSet([k1], k1, false), A.chkSet([k1], k1, true), A.chkSet([k1], k2, true)], ['urgent', [], [k1], [k1, k2]]);
  // 원래 확인인 줄에 같은 열쇠가 있어도 안 옮김(급함만 옮긴다) · 날짜가 바뀌면 다른 줄
  const bk2 = J(bk); bk2.visits[0].stay[0].cancelBy = '2026-11-21'; const o2 = A.alertsOf(A.normBook(bk2), TD, { chk: [k1] }).items.find(x => x.kind === 'cancel' && x.date === '2026-11-21');
  sc.eq('(1212-C) 날짜가 바뀐 줄은 다른 줄 — 급함으로 돌아온다(숨기는 쪽이 아니라 드러내는 쪽)', [o2.cat, !o2.mv], ['urgent', true]);
  const chkOnly = base.items.find(x => x.cat === 'chk');
  sc.eq('(1212-C) 원래 확인 줄 · 모르는 열쇠는 아무 일 없음', [chkOnly ? A.alertsOf(bk, TD, { chk: [A.alKey(chkOnly)] }).items.filter(x => x.mv).length : 0, A.alertsOf(bk, TD, { chk: ['없는|열쇠'] }).n.urgent === base.n.urgent], [0, true]);
  // 정리: 지난 날짜 + 지금 줄에 없는 것만 버림 · 앞날은 남김 · 상한
  const live = base.items, old = 'cancel|2026-11-01|v|2026-11-01~cancel~0|abc', fut = 'lead|2026-12-31|v|2026-12-31~lead|abc';
  sc.eq('(1212-C) 정리: 지금 있는 줄 · 앞날 열쇠는 남고, 지난 날의 사라진 열쇠만 버림', [A.chkPrune([k1, old, fut], live, TD)], [[k1, fut]]);
  sc.eq('(1212-C) 정리: 지금 줄에 있으면 지난 날짜여도 남김(출석 미입력은 D+n 으로 계속 뜬다)', [A.chkPrune([c1k = A.alKey({ kind: 'batt', date: '2026-11-01', main: 'x', to: { batt: { d: '2026-11-01', k: 'fri' } } })], [{ kind: 'batt', date: '2026-11-01', main: 'x', to: { batt: { d: '2026-11-01', k: 'fri' } } }], TD).length, A.chkPrune([c1k], [], TD).length], [1, 0]);
  const many = Array.from({ length: A.CHK_MAX + 5 }, (_, i) => 'k|2027-01-01|' + i);
  sc.eq('(1212-C) 상한: 오래된 것부터 버려 CHK_MAX 개 · 이상한 글 · 중복은 거름', [A.chkNorm(many).length, A.chkNorm(many)[A.CHK_MAX - 1], A.chkNorm(['a b', 5, null, k1, k1, '가나'])], [A.CHK_MAX, 'k|2027-01-01|' + (A.CHK_MAX + 4), [k1]]);
  sc.eq('(1212-C) 저장 칸: ui.chk — 있을 때만 · HB 도 교역자도(사람마다 자기 것) · 책 · absorb 는 모름', [J(A.normUi({ chk: [k1] }, false).chk), J(A.normUi({ chk: [k1] }, true).chk), 'chk' in A.normUi({}, false), 'chk' in A.normUi({ chk: [] }, true)], [[k1], [k1], false, false]);
  // 교역자 판: 내 급함도 · 관리자와 같이 받은 급함도 내 옮김대로(내 칸) — HB 가 옮긴 것은 교역자 칸에 안 간다(ui 는 사람마다)
  const G = A.alertsOf(bk, TD, { staff: 'pa', chk: [k1] }), G0 = A.alertsOf(bk, TD, { staff: 'pa' });
  sc.eq('(1212-C) 교역자 판(나눠 받은 줄 포함)도 자기 옮김대로 · 안 옮긴 교역자는 그대로', [G0.items.some(x => x.cat === 'urgent' && x.hb && A.alKey(x) === k1), G.items.some(x => A.alKey(x) === k1 && x.cat === 'urgent'), G.items.filter(x => A.alKey(x) === k1).length <= 1], [true, false, true]);
  const Gm = G.items.find(x => A.alKey(x) === k1), Gb = A.alertsOf(bk, TD, { staff: 'pa', chk: A.chkSet([k1], k1, false) }).items.find(x => A.alKey(x) === k1);
  sc.eq('(1212-C) 교역자가 같이 받은 급함을 옮기면 사라지지 않고 확인 갈래에 \'급함에서 옮김\' · 되돌리면 급함으로', [!!Gm, Gm && Gm.cat, Gm && Gm.mv, Gm && Gm.hb, G.n.urgent + G.n.chk, G0.n.urgent + G0.n.chk, Gb && Gb.cat, Gb && !Gb.mv], [true, 'chk', true, true, G0.n.urgent + G0.n.chk, G0.n.urgent + G0.n.chk, 'urgent', true]);
  sc.eq('(1218-3) 날짜 기둥 B · 부산 탭 칸막이 A · 간략히 접힘 초기화',
    [/\.vb-bg\{grid-column:1\/3/.test(HTML) && /\.vrow\.brief>\.vb-lodging\{grid-column:7\}/.test(HTML) && /align-self:stretch/.test(HTML) && /class="vb-bg"/.test(HTML),
     /\.vrow \.vd\{[^}]*background:var\(--col\)/.test(HTML),
     /\.tab\.bs::before,\.tab\.bs::after/.test(HTML) && /t\.id === 'busan' \? ' bs'/.test(HTML),
     /if \(PREF\.bdet !== true\) S\.bexp = null/.test(HTML)],
    [true, true, true, true]);
  // 화면 배선
  const ui = HTML.slice(HTML.indexOf('function alRowOf('), HTML.indexOf('function alGo(x)'));
  sc.eq('(1212-C) 화면: 길게 누름(0.45초) + 우클릭 + 움직이면 취소 + 딸려 온 누름 버림 + 미리보기 막음 + 저장은 saveUi 한 곳(책 · 서버 ✗)',
    [/setTimeout\([^]*450\)/.test(ui), /addEventListener\('contextmenu'/.test(ui), /Math\.hypot\([^)]*\) > 8\) \{ clearTimeout/.test(ui), /AL\.held = false; AL\.eat = Date\.now\(\)/.test(ui), /function alMenu\(r, x, px, py\) \{\s*if \(vaNo\(\)\) return/.test(ui), /function alMove\(x\) \{\s*if \(vaNo\(\) \|\| !x\) return/.test(ui),
     /saveUi\(\{ chk: keys \}\)/.test(ui), /saveBook|staffWrite|\.set\(|cloudSave/.test(ui)], [true, true, true, true, true, true, true, false]);
  sc.eq('(1212-C) 화면: 급함 · 옮긴 확인 줄만 메뉴 · 알림 데이터에 chk 를 넘김 · 줄 글 막기(.arow 선택 · 콜아웃) · 판 안내 글',
    [/x\.cat === 'urgent' \|\| \(x\.cat === 'chk' && x\.mv\)/.test(ui), /chk: UIS\.ui\.chk \|\| \[\] \}, over/.test(HTML), /\.arow\{-webkit-touch-callout:none;-webkit-user-select:none/.test(HTML), /길게 누르면 확인으로 옮길 수 있습니다/.test(HTML), /길게 눌러 되돌립니다/.test(HTML)], [true, true, true, true, true]);
}

// (1212-18) 부산 일정 ↔ 사역 자료 — 위 영역 고정 · 알약만 미끄러짐 · 아래만 좌우 · 일정에만 있는 칸은 접히고 펴짐 (HB 12/12)
{
  const sw = HTML.slice(HTML.indexOf('function bviewGo('), HTML.indexOf('// 타일 얼굴 — core mtFace'));
  const vb = HTML.slice(HTML.indexOf('function bsTopHtml('), HTML.indexOf('function busanList('));
  const sp = HTML.slice(HTML.indexOf('(function swipe()'), HTML.indexOf('/* ---------- 사역 자료 화면'));
  sc.eq('(1212-18) 구조: 위 영역 #bstop(챙길 것 · 띠 · #bscol · 세그먼티드) + 아래 #bsbody — 두 판이 위 영역 한 곳을 나눠 씀 · 일정에만 있는 칸은 자료에서 빔',
    [/<div id="bstop">\$\{mytpCard\(\)\}\$\{topBanner\(gsBandNextHtml\(\)\)\}<div class="bscol" id="bscol">\$\{bsColHtml\(\)\}<\/div>\$\{bswHtml\(\)\}/.test(vb),
     /<div id="bsbody">\$\{bsBodyHtml\(\)\}/.test(vb), /function bsColHtml\(\) \{ return PREF\.bview === 'mat' \? '' : nobBandHtml\(\)/.test(vb), /function viewMat\(\)[^]*?return mtBoardHtml\(\); \}/.test(HTML)], [true, true, true, true]);
  sc.eq('(1212-18) 버튼: 알약 하나(.bspill)가 CSS 전환으로 미끄러짐 · 모션 줄이기면 전환 없음',
    [/<i class="bspill"/.test(HTML), /\.bsw\.mat \.bspill\{transform:translateX/.test(HTML), /\.bspill\{[^}]*transition:transform/.test(HTML), /prefers-reduced-motion:reduce\)\{\.bspill\{transition:none\}/.test(HTML)], [true, true, true, true]);
  sc.eq('(1212-18) 전환: bviewGo 는 slide(#panel 통째) 대신 bsSwap — 아래만 나갔다 들어오고 · 칸은 높이 + 투명도 · 모션 줄이기 · 편집 중이면 그냥 다시 그림',
    [/bsSwap\(v === 'mat'/.test(sw), /slide\(/.test(sw.slice(0, sw.indexOf('const BSW'))), /body\.animate\(/.test(sw), /col\.animate\(\[\{ height: h0/.test(sw), /quiet\(\) \|\| PREF\.tab !== 'busan'/.test(sw), /editing\(\)\) \{ render\(\); return; \}/.test(sw)], [true, false, true, true, true, true]);
  sc.eq('(1212-18) 위 영역은 다시 그리지 않음: 전환 중 바꾸는 것은 #bsbody · #bscol · 알약 클래스뿐(#panel · #bstop innerHTML ✗) · 도는 전환은 마무리하고 시작',
    [/\$\('#panel'\)\.innerHTML|#bstop[^;]*innerHTML/.test(sw), /BSW\.pend\) \{ BSW\.pend\(\)/.test(sw), /body\.innerHTML = bsBodyHtml\(\)/.test(sw)], [false, true, true]);
  sc.eq('(1212-18) 손가락: 일정 ↔ 자료 밀기는 #bsbody 만 따라오고(tgt) 놓으면 같은 bsSwap · 다른 탭으로 넘기기는 #panel 그대로',
    [/const tgt = \(dir\) => \(bsSub\(dir\) && \$\('#bsbody'\)\) \|\| \$\('#panel'\)/.test(sp), /p\.id === 'bsbody'\) \{[^}]*bsSwap\(dir > 0 \? 'mat' : 'list', dir, dx, op\)/.test(sp), /PREF\.tab = TABS\[j\]\.id/.test(sp)], [true, true, true]);
  sc.eq('(1212-18) 다른 탭 → 부산 · 첫 진입은 그대로(goTab 의 slide) · 판단 · 저장 칸 새로 만들지 않음', [/function goTab\([^]*?slide\(to > from/.test(HTML)], [true]);
}

// (1212-19) 지금 탭 다듬기 — 부산 머무는 날 카드 차례 · 카드 칼라 · '← 지금' 돌아가기 알약 (HB 12/12)
{
  const tdS = HTML.slice(HTML.indexOf('function tdRole()'), HTML.indexOf('function tdSig(X)'));
  const bk = HTML.slice(HTML.indexOf('const TDB = {'), HTML.indexOf('function tdGo(k)'));
  const css = HTML.slice(HTML.indexOf('.tdc{--kc:var(--tx2)}'), HTML.indexOf('.stage{overflow:hidden}'));
  sc.eq('(1212-19) 카드 차례 배선: tdFacts 가 내 섬김이 지금 + 부산이면 bsFirst · 미리보기는 selfPid(그분) 기준 그대로 · 차례는 core tdPlan 한 곳',
    [/f\.bsFirst = X\.my\.state === 'now' && !!X\.my\.busan/.test(tdS), /f\.bsFirst \? \['my', 'bs', 'bd'\] : \['my', 'bd', 'bs'\]/.test(HTML), /function tdRender[\s\S]*tdPlan\(\{ role: X\.role, f \}\)/.test(tdS)], [true, true, true]);
  sc.eq('(1212-19) 칼라: 카드 색 이름은 기존 변수만(--sun · --bs · --fri · --wed · --tue · --ll · --sp) · 새 색(#) 없음 · 꺼짐 모드는 변수가 네이비라 점 모양(.dot.bs 네모 · .dot.fri 마름모 · .dot.wed 고리)이 그대로 가름 · 큰 카드 윗선 · 때 · 자리 글자색 · 미정 = 경고색',
    [['sun', 'bs', 'fri', 'wed', 'tue', 'll', 'sp'].filter(k => !new RegExp('\\.tdc\\.kc-' + k + '\\{--kc:var\\(--' + k + '\\)\\}').test(css)), /#[0-9a-fA-F]{3,8}\b/.test(css.slice(0, css.indexOf('#tdback'))), /:root\[data-color="off"\] \.dot\.bs/.test(HTML) && /:root\[data-color="off"\] \.dot\.fri/.test(HTML) && /:root\[data-color="off"\] \.dot\.wed/.test(HTML),
     /\.tdc\[class\*="kc-"\]\.hero\{box-shadow:inset 0 3px 0 var\(--kc\)\}/.test(css), /\.tdc\[class\*="kc-"\] \.tdwhen,\.tdc\[class\*="kc-"\] \.tdsub\{color:var\(--kc\)\}/.test(css), /\.tdun\{color:var\(--warn\)\}/.test(css)], [[], false, true, true, true, true]);
  sc.eq('(1212-19) 칼라 배선: tdCard 가 kc 클래스 · 같은 이름 점(.dot) · 그림 색 --kc 를 입힘 · 내 섬김 = 부산이면 bs · 예배면 종류(주일 sun · LL ll · 금 fri · 수 wed · 특별 sp) · 캠퍼스 카드 = 분당 sun · 부산 bs + 예배 종류 점 · 성도 카드 · 명단 · 명단 미정 칸',
    [/' kc-' \+ kc/.test(tdS), /vpi\(ic, kc \? '--' \+ kc : '--tx2'\)/.test(tdS), /hero, kc\)/.test(tdS), /key === 'bd' \? 'sun' : 'bs'\)/.test(tdS), /<i class="dot \$\{ek\}"/.test(tdS), /kcS = bsn \? 'bs' : 'sun'/.test(tdS), /'', false, 'sun'\)/.test(tdS), /class="tdun">미정/.test(tdS)], [true, true, true, true, true, true, true, true]);
  // 돌아가기 알약 — 표시 · 소멸 · 복원
  sc.eq('(1212-19) 돌아가기 알약 배선: 지금 탭 카드(.tdcards)에서 가는 탭 · 명단 이동만 자국(위 탭 줄 누름 ✗) · tdGo 도 자국 · 자국은 화면 메모리(저장 · 서버 · PREF ✗)',
    [/if \(d\.tab\) \{ S\.navd = true; if \(t\.closest\('\.tdcards'\)\) tdBackSet\(d\.tab\); return goTab\(d\.tab\); \}/.test(HTML), /savePref\(\); tdBackSet\('serve'\); return goTab\('serve'\)/.test(HTML), /saveUi|saveBook|cloudSave|FB\.db|lsSet|savePref|\.set\(/.test(bk)], [true, true, false]);
  sc.eq('(1212-19) 돌아가기 알약 표시 · 소멸: 온 탭에 있는 동안만 보임(render 끝에서 tdBackPaint) · 다른 탭으로 가면 자국 지움(가는 중 1.5초는 봐 줌) · 지금 탭에서는 숨김 · 5초 뒤 화살표만(.sm) · 판 · 메뉴가 열리면 숨김(CSS :has) · 모션 줄이기',
    [/ {2}tdBackPaint\(\);/.test(HTML.slice(HTML.indexOf('function render() {'), HTML.indexOf("addEventListener('resize', () => edgePlace"))), /PREF\.tab !== TDB\.to && !\(PREF\.tab === 'today' && TDB\.pend && Date\.now\(\) - TDB\.pend < 1500\)\) \{ TDB\.to = ''/.test(bk), /if \(!TDB\.to \|\| PREF\.tab !== TDB\.to\) \{ if \(el && !el\.hidden\) \{ el\.hidden = true/.test(bk), /setTimeout\(\(\) => el\.classList\.add\('sm'\), 5000\)/.test(bk),
     /html:has\(#pane\) #tdback,html:has\(#menu\) #tdback\{visibility:hidden\}/.test(css), /prefers-reduced-motion:reduce\)\{#tdback\{animation:none/.test(css), /z-index:15/.test(css) && !/z-index:(2[1-9]|[3-9]\d)/.test(css.slice(css.indexOf('#tdback'), css.indexOf('@keyframes tdbin')))], [true, true, true, true, true, true, true]);
  sc.eq('(1212-19) 돌아가기 알약 복원: 누르면 지금 탭으로 돌아오는 기존 슬라이드(goTab) · 보던 스크롤 자리로(goTab 의 after → scrollTo) · 자국 지움 · 성도 · 교역자 · 미리보기도 누를 수 있음(serveOk · STAFF_ACTS) · vaClickNo 는 막지 않음',
    [/function tdBackGo\(\) \{ const y = TDB\.y; TDB\.to = ''; TDB\.pend = 0; tdBackPaint\(\); S\.navd = true; goTab\('today', \(\) => setTimeout\(\(\) => window\.scrollTo\(0, y\), 0\)\); \}/.test(bk), /function goTab\(id, after\)[\s\S]{0,480}if \(after\) after\(\); else tabYGo\(id\); \}\); \}/.test(HTML), /'upd', 'tdback'\]\.includes\(d\.act\)/.test(HTML), /STAFF_ACTS = new Set\([^\]]*'tdback'\]/.test(HTML), /d\.act === 'tdback'\) return tdBackGo\(\)/.test(HTML)], [true, true, true, true, true]);
}

// (1212-20) 예배위원 알약 역할별 · 타임라인 다듬기 · 이번 주 내 부산 띠 붙박이 · 섬기는 분 표 머리 고정 (HB 12/12). 이름은 모두 지어낸 것.
{
  const cc = { console, Math, JSON, Number, Object, Array, String, Date, Map, Set, isNaN, TextEncoder, TextDecoder }; vm.createContext(cc);
  vm.runInContext(m[1] + ';this.M = { mtTlTidy, mtTlDays, mtDocModel, mtNow };', cc);
  const M = cc.M, J = x => JSON.parse(JSON.stringify(x));
  const it = (t, title, notes) => ({ t, title, notes: (notes || []).map(x => ({ k: '', x, lv: 1, ln: [] })), ln: [] });
  const orig = { name: '타임라인', secs: [{ name: '토요일', intro: [{ k: '', x: '적당히 점심 식사', lv: 1, ln: [] }], items: [it('12:00', '적당히 점심 식사', ['적당히 점심 식사 후 이동']), it('14:00', '전도팀 (쉬는 중)'), it('15:00', '전도팀 모임'), it('16:00', '쉬는 중 확인 (쉬는 중) 안내'), it('17:00', '적당히 점심식사 준비')] }] };
  const keep = JSON.stringify(orig), t = M.mtTlTidy(orig);
  sc.eq('(1212-20) 타임라인: 적당히 점심 식사 → 점심 식사(제목 · 메모 · 소개) · 끝이 (쉬는 중) 인 일은 뺌 · 가운데 낀 (쉬는 중) · 다른 일은 그대로 · 띄어쓰기 달라도',
    [t.secs[0].items.map(x => x.title), t.secs[0].items[0].notes[0].x, t.secs[0].intro[0].x], [['점심 식사', '전도팀 모임', '쉬는 중 확인 (쉬는 중) 안내', '점심 식사 준비'], '점심 식사 후 이동', '점심 식사']);
  sc.eq('(1212-20) 타임라인: 원본(저장된 사본)은 그대로 — 새 모양만 돌려줌 · 모르는 꼴은 그대로 통과', [JSON.stringify(orig) === keep, M.mtTlTidy(null), M.mtTlTidy({ a: 1 }).a], [true, null, 1]);
  const d = M.mtTlDays(t, '2026-12-12', '14:30');
  sc.eq('(1212-20) 타임라인: 다듬은 뒤의 한 줄 시간표 · 지금 판 계산은 빠진 일 없이 이어짐(14:30 → 12:00 점심 · 15:00 전도팀 모임 · 16:00 · 17:00)', [t.secs[0].items.length, d.length], [4, 1]);
  const mtS = HTML.slice(HTML.indexOf('function mtData(k) {'), HTML.indexOf('function mtIds()'));
  sc.eq('(1212-20) 타임라인 배선: mtData 한 곳에서 타임라인(mtl · 문서)만 다듬어 돌려줌(사역 자료 판 · 부산 지금 판 · 지금 띠 · 타일 얼굴이 모두 mtData) · 사본 객체를 고치지 않고 WeakMap 에 새 모양 · 미리보기도 같은 길',
    [/k !== 'mtl' \|\| !d \|\| d\.type !== 'doc'/.test(mtS), /Object\.assign\(\{\}, d, \{ m: mtTlTidy\(d\.m\) \}\)/.test(mtS), /new WeakMap\(\)/.test(mtS), /DEMO \? \(MTS\.demo\[k\] \|\| null\)/.test(mtS), /const MT_TL_LUNCH = \/적당히\\s\*점심\\s\*식사\/g, MT_TL_REST = /.test(HTML)], [true, true, true, true, true]);

  // 예배위원 알약
  const vs = HTML.slice(HTML.indexOf('function viewServe() {'), HTML.indexOf('// 예배위원 탭 \'카톡 글\'(1212'));
  sc.eq('(1212-20) 예배위원 알약: 관리자 = 날짜별 · 예배별 · 사람별 · 성도 화면 · 카톡 글 / 교역자 = 날짜별 · 예배별만 / 성도(승인된 예배위원) = 내 섬김 · 배치표(그대로) · 관리자 판단은 svCan 한 곳(미리보기는 그 교역자 기준 = 교역자)',
    [/sv \? \[\['me', '내 섬김'\], \['board', '배치표'\]\] : adm \? \[\['date', '날짜별'\], \['svc', '예배별'\], \['who', '사람별'\], \['me', '성도 화면'\], \['kt', '카톡 글'\]\] : \[\['date', '날짜별'\], \['svc', '예배별'\]\]/.test(vs), /adm = svCan\(\)/.test(vs), /function svCan\(\) \{ return \(DEMO && !VA\.on\)/.test(HTML)], [true, true, true]);
  sc.eq('(1212-20) 예배위원 알약: 교역자에게 숨긴 보기가 저장돼 있어도(PREF.svv = who · me · kt) 배치표로 · 첫 보기는 날짜별(svbmOf — 예배별을 골라 저장한 기기는 그대로)',
    [/const vk = sv \? [^\n]*: \(vs\.some\(\(\[k\]\) => k === PREF\.svv\) \? PREF\.svv : 'board'\), vv = sv \? vk : vOf\(vk\)/.test(vs), /function svbmOf\(\) \{ return PREF\.svbm === 'svc' \? 'svc' : 'date'; \}/.test(HTML), (HTML.match(/PREF\.svbm/g) || []).length, /PREF\.svbm === 'date'/.test(HTML)], [true, true, (HTML.match(/PREF\.svbm/g) || []).length, false]);
  const sf = new Function('PREF', HTML.match(/function svbmOf\(\) \{[^\n]*\}/)[0] + '; return svbmOf;');
  sc.eq('(1212-20) svbmOf: 처음(없음) = 날짜별 · 저장된 date = 날짜별 · 저장된 svc = 예배별(저장값 호환)', [sf({})(), sf({ svbm: 'date' })(), sf({ svbm: 'svc' })(), sf({ svbm: 'x' })()], ['date', 'date', 'svc', 'date']);
  const clk = HTML.slice(HTML.indexOf('  // 분당 예배위원 열람 (1122-V S2)\n  if (d.svv) {'), HTML.indexOf("  if (d.svdn) return slide"));
  sc.eq('(1212-20) 누름: 날짜별 · 예배별 = 보기 board + PREF.svbm · 교역자는 사람별 · 성도 화면 · 카톡 글 누름이 막힘(관리자 · 성도만) · 사람 이름 누름(svk)도 교역자 막힘',
    [/d\.svv === 'date' \|\| d\.svv === 'svc'\) \{ PREF\.svv = 'board'; PREF\.svbm = d\.svv; \}/.test(clk), /else if \(!svCan\(\) && !isServe\(\) && d\.svv !== 'board'\) return;/.test(clk), /if \(d\.svk\) \{ if \(!svCan\(\) && !isServe\(\)\) return;/.test(HTML)], [true, true, true]);
  sc.eq('(1212-20) 다른 길: 지금 탭 명단 · 캠퍼스 카드는 보기 board 로만 가고(교역자도 같은 알약) · 카톡 글 목록(svKtHtml)은 보기 kt 일 때만 그려지므로 교역자 화면에 없음',
    [/k === 'roster' \|\| k === 'bd' \|\| k === 'bs'\) \{ PREF\.svv = 'board'/.test(HTML), /vv === 'kt' \? svKtHtml/.test(vs)], [true, true]);

  // 이번 주 내 부산 띠 붙박이
  const gf = HTML.slice(HTML.indexOf('function gsFixSun()'), HTML.indexOf("setInterval(() => { if (document.visibilityState === 'visible') nowFixPaint()"));
  sc.eq('(1212-20) 이번 주 내 부산 띠 붙박이: 머무는 날(nowOf)이고 표가 올 때만 · 기다리는 중엔 없음 · 같은 #nowfix 안 부산 지금 띠 아래 · 누르면 기존 섬기는 분 판(data-band="1" → gsweek) · 새 저장 칸 없음',
    [/function gsFixSun\(\) \{ if \(gsBandWaiting\(\) \|\| !nowOf\(\)\) return '';/.test(gf), /visitSun\(nowClock\(\)\.today\)/.test(gf), /data-act="gsweek" data-sun="\$\{sun\}" data-band="1"/.test(gf), /h = nowBandHtml\(\) \+ mytpBand\(\) \+ gsFixHtml\(\)/.test(gf), /saveUi|saveBook|cloudSave|FB\.db|savePref|localStorage/.test(gf)], [true, true, true, true, false]);
  sc.eq('(1212-20) 띠 중복 정리: 주간 맨 위의 같은 주 띠는 붙박이 띠가 대신하므로 뺌(다른 주 · 붙박이가 없을 때는 그대로) · 판 안내 규칙(예배별만 · 알약 숨김 · 1212-Y)은 gsWeekOpen band 그대로',
    [/gsFixSun\(\) === n\.sun\) return ''; return gsBandHtml\(n\.sun, n\.started\)/.test(HTML), /band \? \{ band: 1 \} : \{\}/.test(HTML), /const vw = band \? ''/.test(HTML)], [true, true, true]);
  sc.eq('(1212-20) 띠 모양: 붙박이 안 gsband 는 좁은 여백 · 한 줄 높이(부산 지금 띠 아래 6px) · 미리보기는 nowOf(selfPid = 그분) 기준 그대로',
    [/#nowfix \.banner\.gsband\{margin:6px 0 0;padding:8px 14px/.test(HTML), /function nowOf\(\) \{[\s\S]{0,300}selfPid\(\)/.test(HTML)], [true, true]);

  // 표 머리 고정
  sc.eq('(1212-20) 섬기는 분 표 머리 고정: 머리 칸 sticky(top = 제목줄 높이 --phh) · 배경 막힘(var(--paper)) · 테두리 대신 inset 그림자(collapse 표에서 붙박이 때 사라지지 않게) · 가로 굴림 상자(overflow-x:auto)는 세로로도 굴림 상자가 돼 붙박이를 막으므로 이 표만 clip',
    [/\.gswt\{overflow-x:clip\}/.test(HTML), /\.gswt thead th\{position:sticky;top:var\(--phh,64px\);z-index:1;background:var\(--paper\);border-bottom:0;box-shadow:inset 0 -1\.5px 0 var\(--tx3\)\}/.test(HTML), /el\.style\.setProperty\('--phh', ph\.offsetHeight \+ 'px'\)/.test(HTML), /\.phead\{position:sticky;top:0;z-index:2;background:var\(--paper\)/.test(HTML)], [true, true, true, true]);
}

// (1212-21) 섬기는 분 표 갈래 머리(예배팀 · 예배위원) 오른쪽 'N자리' 를 지움 (HB 12/12)
{
  const g = HTML.slice(HTML.indexOf('const grp = (g) =>'), HTML.indexOf('const grp = (g) =>') + 400);
  sc.eq('(1212-21) 섬기는 분 표 갈래 머리: 이름만 · 오른쪽 N자리 없음(HTML · CSS 모두)', [/class="gh"><th colspan="\$\{nc\}"><span>\$\{esc\(g\.name\)\}<\/span><\/th>/.test(g), /rows\.length\}자리/.test(HTML), /\.gswt \.gh th small/.test(HTML)], [true, false, false]);
}

// (1213-2) 지금 탭 예배 카드 — 기도 · 안내 시간 한 줄 (HB 12/13)
{
  const f = HTML.slice(HTML.indexOf('const TD_PREP_SVC'), HTML.indexOf('function tdSeatLabel'));
  const svPrepSrc = HTML.match(/function svPrep\([\s\S]*?\n\}/)[0], svHmSrc = HTML.match(/function svHm\([^\n]*\}/)[0];
  const build = (cfg) => new Function('svCfg', 'esc', svHmSrc + svPrepSrc + f + '; return { tdPrepTxt, tdPrepLine };')(() => cfg, x => x);
  const A = build({ pray: {}, guide: {} }), B = build({ pray: { '2': '10:30' }, guide: { '2': '10:40' } });
  sc.eq('(1213-2) 기도 · 안내 글: 규칙대로(주일 20 · 15분 전 · 시작 9:00 → 8:40 · 8:45) · 설정 값이 앞섬 · LL 30 · 20분 전 · 수요는 안내만 · 시각 모르면 줄 없음 · 특별예배(bsX) 없음 · 성도가 안내위원이 아니면 기도만 · 부산 예배 이름도 같은 설정',
    [A.tdPrepTxt('1', '09:00'), B.tdPrepTxt('2', '11:00'), A.tdPrepTxt('LL', '16:00'), A.tdPrepTxt('W', '10:00'), A.tdPrepTxt('1', ''), A.tdPrepTxt('bsX', '14:00'), A.tdPrepTxt('1', '9:00', false), A.tdPrepTxt('bsF', '20:00')],
    ['기도 8:40 · 안내 8:45', '기도 10:30 · 안내 10:40', '기도 15:30 · 안내 15:40', '안내 9:40', '', '', '기도 8:40', '기도 19:30 · 안내 19:40']);
  const td = HTML.slice(HTML.indexOf('function tdCampusCard'), HTML.indexOf('function tdRender')), sv = HTML.slice(HTML.indexOf('function tdServeCard'), HTML.indexOf('function viewToday'));
  sc.eq('(1213-2) 배선: 캠퍼스 카드(분당 · 부산)는 예배 머리 아래 · 성도 내 섬김 카드는 큰 글 아래(안내위원일 때만 안내) · 줄은 새 상자 · 테두리 없이 작은 옅은 글(--tx3) · 새 저장 칸 없음',
    [/tdPrepLine\(tdPrepTxt\(e\.k, e\.t\)\)/.test(td), /tdPrepTxt\(c\.svc, st < 24 \* 60 \? svHm\(st\) : '', g\.items\.some\(x => x\.role === 'gd'\)\)/.test(sv), /\.tdprep\{display:block;[^}]*color:var\(--tx3\)[^}]*\}/.test(HTML), !/\.tdprep\{[^}]*(border|background)/.test(HTML)], [true, true, true, true]);
}

// (1213-3) 지금 탭 부산 카드 — 분당 중계 예배는 음향 크게 · 헌금 광고 작게 · '분당 중계' 옆 나열 없음 (HB 12/13)
{
  const nowPpl = new Function('esc', HTML.match(/function nowPpl\(svc\) \{[\s\S]*?\n\}/)[0] + '; return nowPpl;')(x => x);
  const P = (role, ...names) => ({ role, names }), base = { label: '주일 1부', start: '09:00', rr: ['예배 인도', '싱어', '건반'] };
  const relay = nowPpl(Object.assign({}, base, { relay: true, team: [P('음향', '가온')], serve: [P('헌금', '나래'), P('광고', '다온')] }));
  sc.eq('(1213-3) 중계 예배: 음향이 큰 줄(.npr) · 헌금 · 광고는 작은 줄(.nteam) · "분당 중계" 만(나열 없음) · 큰 줄에 헌금 없음',
    [/<div class="npr"><small>음향<\/small><b>가온<\/b>/.test(relay), /<div class="nteam"><span>헌금<\/span> 나래 · <span>광고<\/span> 다온<\/div>/.test(relay), /<div class="nteam">분당 중계<\/div>/.test(relay), /예배 인도|싱어|건반/.test(relay), /npr"><small>헌금/.test(relay)], [true, true, true, false, false]);
  const noTeam = nowPpl(Object.assign({}, base, { relay: true, team: [], serve: [P('헌금', '나래')] })), only = nowPpl(Object.assign({}, base, { relay: true, team: [], serve: [] }));
  sc.eq('(1213-3) 중계 예배 예배팀 이름이 없으면 예배위원이 큰 줄 · 아무도 없으면 "분당 중계" 만(빈 안내 글 없음)', [/npr"><small>헌금/.test(noTeam), /시트에 아직/.test(only), /분당 중계/.test(only)], [true, false, true]);
  const normal = nowPpl({ label: '주일 2부', start: '11:00', relay: false, rr: [], team: [P('음향', '가온')], serve: [P('헌금', '나래')] });
  sc.eq('(1213-3) 중계 아닌 예배는 그대로: 예배위원 큰 줄 · 예배팀 작은 줄 · 분당 중계 줄 없음', [/npr"><small>헌금/.test(normal), /nteam"><span>음향/.test(normal), /분당 중계/.test(normal)], [true, true, false]);
}

// (1213-5) 부산 출석부 표 · 이름 보기 + 출석 현황 돌아가기 알약 (HB 12/13)
{
  const today = '2026-12-13';
  const recs = [   // 지어낸 이름만 · 12/6(일) 1부 · 2부(같은 줄 두 번 = 늦은 것) · 11/29 1부 · 11/27(금) · 너무 옛날 · 미래
    { d: '2026-12-06', k: '1', n: ['가온', '나래', '다솜'], ts: 5 }, { d: '2026-12-06', k: '2', n: ['가온', '라온'], ts: 6 }, { d: '2026-12-06', k: '2', n: ['가온', '라온', '마루'], ts: 9 },
    { d: '2026-11-29', k: '1', n: ['가온', '나래', ' 바다 '], ts: 3 }, { d: '2026-11-22', k: '1', n: ['가온', '나래'], ts: 3 }, { d: '2026-11-27', k: 'F', n: ['가온'], ts: 4 },
    { d: '2026-09-27', k: '1', n: ['사라'], ts: 1 }, { d: '2026-12-20', k: '1', n: ['가온'], ts: 1 }];
  const cols = A.bxCols(recs, '2026-10-18', today);
  sc.eq('(1213-5) 표 열: 기간 안 · 날짜 · 예배마다 가장 늦은 줄 · 최근이 앞(왼쪽) · 같은 날은 예배 차례 · 날 첫 열 표시',
    [cols.map(c => c.d.slice(5) + c.k), cols.map(c => c.cnt), cols.map(c => c.first), cols[1].names], [['12-061', '12-062', '11-29' + '1', '11-27F', '11-221'].map(x => x).map((x, i) => ['12-061', '12-062', '11-291', '11-27F', '11-221'][i]), [3, 3, 3, 1, 2], [true, false, true, true, true], ['가온', '라온', '마루']]);
  // 사본: 최근 26주 안에 온 분 = 가온 · 나래 · 다솜 · 라온 · 마루 · 바다 / 오래 전에만 = 아라 · 자두(시트 오른쪽)
  const copy = { wk0: '2026-01-04', held: '1'.repeat(52), last: '2026-12-27', ppl: [
    { n: '가온', a: '0'.repeat(51) + '2' }, { n: '나래', a: '0'.repeat(30) + '2' + '0'.repeat(21) }, { n: '다솜', a: '0'.repeat(40) + '2' + '0'.repeat(11) }, { n: '라온', a: '0'.repeat(51) + '4' }, { n: '마루', a: '0'.repeat(51) + '4' }, { n: '바다', a: '0'.repeat(51) + '2' },
    { n: '아라', a: '2' + '0'.repeat(51) }, { n: '자두', a: '0'.repeat(52), g: 1 }, { n: '차미', a: '0'.repeat(52) }, { n: '파랑', a: '0'.repeat(30) + '2' + '0'.repeat(21) }] };
  const st = { recs, all: ['가온', '나래', '다솜', '라온', '마루', '바다', '아라', '카이', '자두', '차미', '파랑'], main: ['가온', '나래', '다솜', '라온', '마루', '바다', '아라'] };
  const M = A.bxModel(st, copy, today);
  sc.eq('(1213-5) 제외 판단: 표 기간 기록 있으면 표에 · 왼쪽 칸이어도 사본 26주 기록 없으면 quiet · 오른쪽 칸 + 기록 없음 = right(사본에 최근 기록 있어도) · 명단 탭 안오는 성도 표시 · 둘 다면 both(사본에 없는 새 이름도 quiet)',
    [M.rows.map(r => r.n), M.ex.map(r => r.n + ':' + r.why)], [['가온', '나래', '다솜', '라온', '마루', '바다'], ['아라:quiet', '카이:both', '자두:both', '차미:both', '파랑:right']]);
  sc.eq('(1213-5) 오른쪽 칸 이름이어도 표 기간에 오셨으면 제외하지 않음(앱이 맨 오른쪽에 새로 더한 분) · 사본이 없으면 오래 안 온 분은 판단하지 않음(오른쪽 칸 + 기록 없음만)',
    [A.bxModel({ recs, all: st.all.concat('다온'), main: st.main }, copy, today).ex.map(r => r.n).includes('다온'), A.bxModel({ recs: recs.concat([{ d: '2026-12-06', k: 'L', n: ['카이'], ts: 1 }]), all: st.all, main: st.main }, copy, today).rows.some(r => r.n === '카이'),
      A.bxModel(st, null, today).ex.map(r => r.n)], [true, true, ['카이', '자두', '차미', '파랑']]);
  sc.eq('(1213-5) 오른쪽 영역 판단: 특이 사항 칸이 없으면(main = all) 오른쪽 없음 · main 이 비면 판단 안 함 · 사본 g 표시만 따로', [[...A.bxRight(['가', '나'], ['가', '나'], null)], [...A.bxRight(['가', '나'], [], null)], [...A.bxRight(['가', '나', '다'], ['가'], null)], [...A.bxRight(['가'], ['가'], { ppl: [{ n: '나 나', g: 1 }] })]], [[], [], ['나', '다'], ['나나']]);
  sc.eq('(1213-5) 꾸준한 분 = 표 기간 기록 있는 주의 3/4 이상(주가 3번 넘게 있을 때) · 이름 앞뒤 빈칸 무시 · 표 칸 O 자리', [[...M.reg], J(M.rows.find(r => r.n === '나래').marks), J(M.rows.find(r => r.n === '바다').marks)], [['가온', '나래'], [1, 0, 1, 0, 1], [0, 0, 1, 0, 0]]);
  const days = A.bxDays(M.cols, M.reg);
  sc.eq('(1213-5) 이름 보기: 날짜 묶음(최근이 위) → 예배 줄(이름 · 인원) → 이름 가나다 · 꾸준한 분 표시', [days.map(x => x.d), J(days[0].svcs.map(v => [v.label, v.cnt])), days[0].svcs[1].names.map(o => o.n + (o.reg ? '*' : '')), days[1].svcs[0].names.map(o => o.n + (o.reg ? '*' : ''))],
    [['2026-12-06', '2026-11-29', '2026-11-27', '2026-11-22'], [['주일 1부', 3], ['주일 2부', 3]], ['가온*', '라온', '마루'], ['가온*', '나래*', '바다']]);
  sc.eq('(1213-5) 빈 기록 · 자료 없음도 안 깨짐', [J(A.bxCols(null, '2026-10-18', today)), A.bxModel(null, null, today).rows.length, A.bxDays([], null).length], [[], 0, 0]);
  // 화면 배선
  const ui = HTML.slice(HTML.indexOf('function baxRange'), HTML.indexOf('function baClick')), head = HTML.slice(HTML.indexOf('function paneBatt'), HTML.indexOf('function baSaveBtn'));
  sc.eq('(1213-5) 입력 판 좌상단 단추 둘(표 · 막대) · 머리 칸이 넓어도 제목은 가운데(l2) · 읽기만 하는 판은 저장하지 않음(save · fetch · bafn 없음)',
    [/class="phead l2"><span class="bkhb"><button class="iconbtn" data-act="baname"[^>]*>\$\{BX_NAMES\}<\/button><button class="iconbtn" data-act="bagrid"[^>]*>\$\{BX_GRID\}<\/button><button class="iconbtn" data-act="bagraph"[^>]*>\$\{BX_BARS\}<\/button><\/span><b>부산 캠퍼스 출석/.test(head), /\.phead\.l2\{grid-template-columns:112px 1fr 112px\}/.test(HTML), !/saveBook|cloudSave|bafn\(|fetch\(|gsRef/.test(ui.slice(ui.indexOf('function paneBatab'), ui.indexOf('function baxClick'))), !/PREF\.baView|data-act="baview"/.test(HTML), /openPane\(\{ kind: 'batab', view: view === 'name' \? 'name' : 'grid'/.test(ui)],
    [true, true, true, true, true]);
  sc.eq('(1213-5) 표 판 닫으면 출석 기록 화면 · 보던 자리로(closePane · paneStays · 제목줄 끌어내리기도 ×와 같음) · 교역자도 보기만(staffOk) · 미리보기에서도 열림(VA_BA_VIEW)',
    [/S\.pane\.kind === 'batab' && S\.pane\.back\) return baBackGo\(\)/.test(HTML), /\|\| \(P\.kind === 'batab' && P\.back\) \|\| \(P\.kind === 'mat' && P\.id === 'att' && P\.fromBa\)\)\); \}/.test(HTML), /S\.pane\.kind === 'batt' \|\| S\.pane\.kind === 'batab'\)\) return true/.test(HTML), /const VA_BA_VIEW = \['bagrid', 'baname', 'bagraph', 'gso'\]/.test(HTML), /VA_BA_VIEW\.includes\(a\)/.test(HTML), /batab: paneBatab/.test(HTML)], [true, true, true, true, true, true]);
  sc.eq('(1213-6) 이름 보기는 자기 단추가 연다(표 판 안 전환 알약 · PREF.baView 없음) · 설명 글 없음(색 · 굵기만) · 제외 명단은 표 보기 맨 아래 접힌 묶음 · 이름 색은 기존 변수(--bs)만 + 굵기',
    [/P\.view/.test(ui), !/bxlg|대부분의 주에 오신 분/.test(HTML), /view === 'grid' && M\.cols\.length \? bxExHtml\(P, M\)/.test(ui), /aria-expanded="\$\{!!P\.exOpen\}"/.test(ui), /\.bxn \.reg\{color:var\(--bs\);font-weight:600\}/.test(HTML), !/\.bx[a-z]*\{[^}]*#[0-9a-f]{3,6}/i.test(HTML)], [true, true, true, true, true, true]);
  sc.eq('(1213-6) 돌아가는 길 통일: 표 · 이름 · 출석 현황 좌상단 같은 단추(baBackBtn · baback) · × 와 끌어내리기 · 가장자리 밀기는 같은 closePane/paneStays · 떠 있는 알약 없음',
    [/function baBackBtn\(\)[^\n]*data-act="baback"/.test(ui), /<div class="phead">\$\{baBackBtn\(\)\}<b>부산 출석부/.test(ui), /\$\{P\.fromBa \? baBackBtn\(\) : baCan\(\)/.test(HTML),
      /S\.pane\.kind === 'mat' && S\.pane\.id === 'att' && S\.pane\.fromBa\) return baBackGo\(\)/.test(HTML), /\(P\.kind === 'mat' && P\.id === 'att' && P\.fromBa\)\)\); \}/.test(HTML),
      !/#baback|baBackPaint|hasback|BAB_T/.test(HTML), /d\.act === 'baback'\) return baBackGo\(\)/.test(HTML), /d\.act === 'batt' && S\.pane && S\.pane\.kind === 'mat' && S\.pane\.fromBa\) return baBackGo\(\)/.test(HTML), /'batt', 'baback', 'tdback'\]\)/.test(HTML),
      /function baBackGo\(\) \{ const P = S\.pane, bp = P && \(P\.kind === 'batab' \? P\.back : P\.fromBa\)/.test(ui)], Array(10).fill(true));
  sc.eq('(1213-6) 막대 단추 → 출석 현황: 사본이 있을 때만 · 현황 판에 돌아갈 판(fromBa)을 달고 · 다른 길(attOpen · 3-3 타일 · 알림)로 들어오면 fromBa 없음 = 좌상단은 부산 출석 단추 그대로 · × 는 보통 닫기(fromBa 를 정하는 곳은 baGraph 한 곳)',
    [/function baGraph\(P\) \{\s*if \(!mtTile\('att'\) \|\| !mtData\('att'\)\) return toast/.test(ui), /Q\.kind === 'mat' && Q\.id === 'att'\) \{ Q\.fromBa = P;/.test(ui), (HTML.match(/\.fromBa\s*=/g) || []).length, /function attOpen\(\)[^\n]*\n[^\n]*\n[^\n]*fromBa/.test(HTML)], [true, true, 1, false]);
}

// (1213-7) 부산 출석 입력 판을 열 때 지금 시각에 맞는 날짜 · 예배(HB 12/13) — 지금 탭과 같은 기준(tdPick)을 부산 예배 시각(금 20:00 · 주일 08:20 · 10:40 · 18:00)에 쓴다
{
  const ct = { console, Math, JSON, Number, Object, Array, String, Date, Map, Set, isNaN, TextEncoder, TextDecoder }; vm.createContext(ct);
  vm.runInContext(m[1] + ';this.M = { baNowPick, baKindOf };', ct);
  const M = ct.M, pk = (d, hm) => { const r = M.baNowPick(d, hm); return r.d.slice(5) + r.k; };
  // 12/13 주일 · 14 월 · 18 금 · 19 토 · 20 주일
  sc.eq('(1213-7) 주일: 1부 2시간 전(06:20)부터 1부 · 시작 뒤에도 100분(10:00)까지 1부 · 10:01 부터 2부(곧 시작) · 2부 끝(12:20) 뒤 = 오늘 남은 라이프라인',
    [pk('2026-12-13', '06:19'), pk('2026-12-13', '06:20'), pk('2026-12-13', '09:00'), pk('2026-12-13', '10:00'), pk('2026-12-13', '10:01'), pk('2026-12-13', '11:00'), pk('2026-12-13', '12:20'), pk('2026-12-13', '12:21'), pk('2026-12-13', '17:00')],
    ['12-131', '12-131', '12-131', '12-131', '12-132', '12-132', '12-132', '12-13L', '12-13L']);
  sc.eq('(1213-7 → 1213-8) 라이프라인 끝(19:40) 뒤 · 평일 · 토요일 = 앞날로 열지 않고 가장 최근에 끝난 예배(주일 라이프라인 · 금요) · 금요 당일은 아침부터 그 금요(오늘 남은 예배) · 끝난 뒤 · 토요일도 그 금요',
    [pk('2026-12-13', '19:40'), pk('2026-12-13', '19:41'), pk('2026-12-14', '10:00'), pk('2026-12-17', '23:59'), pk('2026-12-18', '09:00'), pk('2026-12-18', '19:00'), pk('2026-12-18', '21:40'), pk('2026-12-18', '21:41'), pk('2026-12-19', '10:00')],
    ['12-13L', '12-13L', '12-13L', '12-13L', '12-18F', '12-18F', '12-18F', '12-18F', '12-18F']);
  sc.eq('(1213-8) 어느 때든 고른 날짜는 오늘 이전(앞날 ✗ — 이전 꺽쇠가 막혔던 사고) · 시각이 이상해도 깨지지 않고 · 고른 값은 바탕(baKindOf)과 같은 길을 쓴다',
    [['06:00', '10:00', '13:00', '19:50', '23:59', 'x', ''].every(hm => ['2026-12-13', '2026-12-14', '2026-12-17', '2026-12-18', '2026-12-19'].every(d => M.baNowPick(d, hm).d <= d)), pk('2026-12-13', 'x'), pk('2026-12-14', ''), M.baKindOf('2026-12-13'), M.baKindOf('2026-12-14')], [true, '12-131', '12-13L', '1', 'X']);
  const ui2 = HTML.slice(HTML.indexOf('function baOpen('), HTML.indexOf('function baCovers('));
  sc.eq('(1213-7) 배선: 날짜를 안 준 길만 지금 시각(nowClock) · 준 길(알림 · 챙길 것)은 그대로 · 열 때만 판단(고른 뒤 되돌리지 않음 — bakind · baday 는 P.k 만 바꿈) · 저장 칸 없음',
    [/const np = isYmd\(d\) \? null : baNowPick\(nowClock\(\)\.today, nowClock\(\)\.hm\)/.test(ui2), /k: np \? np\.k : k && baLabel\(k\)/.test(ui2), /baNowPick/.test(HTML.slice(HTML.indexOf("if (a === 'bakind' || a === 'baday')"), HTML.indexOf("if (a === 'baretry')"))), /PREF\.\w*[Nn]ow/.test(ui2)], [true, true, false, false]);
  const dayH = HTML.slice(HTML.indexOf("if (a === 'bakind' || a === 'baday')"), HTML.indexOf("if (a === 'baretry')"));
  sc.eq('(1213-8) 날짜 꺽쇠: 앞(+1)만 오늘에서 멈추고 이전(-1)은 막지 않음 · 옮기면 예배 · 누름 · 글 비우고 다시 읽음(baEnsure) · 다음 꺽쇠 disabled 는 오늘 이후만',
    [/\+d\.v > 0 && nd > todayYmd\(\)/.test(dayH), /P\.k = baKindOf\(nd\)/.test(dayH), /P\.sel = \{\}/.test(dayH), /baEnsure\(\)/.test(dayH), /data-v="1" aria-label="다음 날"\$\{P\.d >= t \? ' disabled' : ''\}/.test(HTML)], [true, true, true, true, true]);
}

// (1214-1) 교통 카톡 글 · 안전 시간 설정(HB 12/14) — 이름은 지어낸 것
{
  const mk = (visits) => { const b = A.normBook(null);
    A.put(b, 'people', { id: 'p1', name: '가나다', roles: ['busan'] }, 'u', 10);
    A.put(b, 'people', { id: 'p2', name: '라마바', roles: ['busan'] }, 'u', 10);
    for (const v of visits) A.put(b, 'visits', v, 'u', 10); return b; };
  const V = (date, days, mode, who) => ({ id: 'v|' + date, who: who || ['p1'], days, travel: mode === undefined ? [] : [{ dir: 'down', mode, time: '토 10:00', who: '' }] });
  // HB 예시 그대로 + 두 달 밖 · 남의 일정 · 지난 일정은 빠짐 (1214-2: 고른 교통편을 모든 항목에)
  const b1 = mk([V('2026-12-27', '토일', 'KTX'), V('2027-01-17', '금토일', 'KTX'), V('2027-03-07', '토일', 'KTX'), V('2026-12-20', '토일', '버스', ['p2']), V('2026-12-06', '토일', 'KTX')]);
  sc.eq('(1214-2) 카톡 글: 오늘부터 두 달 이내 그 교역자 일정 모두 · HB 예시 문구 그대로',
    A.trvKtMsg(b1, 'p1', '2026-12-14', '기차표'), { text: '부산 12/26-27 토일 기차표, 1/15-17 금토일 기차표 다 샀지요~?', n: 2 });
  sc.eq('(1214-2) 고른 교통편을 모든 항목에 · 하나여도 양식 그대로 · 달 걸침 · 일정 없음 · 옛 끝맺음 변형 없음',
    [A.trvKtMsg(mk([V('2026-12-27', '토일', '버스')]), 'p1', '2026-12-14', '기차표').text,
     A.trvKtMsg(mk([V('2026-12-27', '토일', 'KTX')]), 'p1', '2026-12-14', '버스표').text,
     A.trvKtMsg(mk([V('2026-12-27', '토일', '')]), 'p1', '2026-12-14', '자차').text,
     A.trvKtMsg(mk([V('2027-01-02', '목금토', 'KTX')]), 'p1', '2026-12-14', '기차표').text,
     A.trvKtMsg(mk([]), 'p1', '2026-12-14', '기차표')],
    ['부산 12/26-27 토일 기차표 다 샀지요~?', '부산 12/26-27 토일 버스표 다 샀지요~?', '부산 12/26-27 토일 자차 다 샀지요~?',
     '부산 12/31-1/2 목금토 기차표 다 샀지요~?', { text: '', n: 0 }]);
  sc.eq('(1214-2) 진행 중 일정 포함 · 두 달 경계(시작이 경계일이면 포함, 다음 날이면 제외)',
    [A.trvKtMsg(mk([V('2026-12-13', '금토일', 'KTX')]), 'p1', '2026-12-12', '기차표').n,
     A.trvKtMsg(mk([V('2027-02-14', '일', 'KTX')]), 'p1', '2026-12-14', '기차표').n,
     A.trvKtMsg(mk([V('2027-02-15', '월', 'KTX')]), 'p1', '2026-12-14', '기차표').n], [1, 1, 0]);
  // 양식 편집 · 저장 · 필수 토큰 거부
  const bt = mk([V('2026-12-27', '토일', 'KTX')]);
  sc.eq('(1214-2) 양식 기본값 · 필수 토큰 빠지면 저장 거부 · 저장하면 문구에 반영 · 책 왕복에도 남음',
    [A.trvKtTpl(bt, '기차표'), !!A.trvKtTplPut(bt, '기차표', '부산 다 샀지요~?', A.TRV_KT_DEF.item, 'u', 20).err,
     !!A.trvKtTplPut(bt, '기차표', A.TRV_KT_DEF.outer, '{{date}} {{transport}}', 'u', 20).err,
     A.trvKtTplPut(bt, '기차표', '부산 일정: {{items}} 확인 부탁해요', '{{date}}({{weekday}}) {{transport}}', 'u', 21).ok,
     A.trvKtMsg(bt, 'p1', '2026-12-14', '기차표', A.trvKtTpl(bt, '기차표')).text,
     A.trvKtTpl(A.normBook(JSON.parse(JSON.stringify(bt))), '기차표').outer],
    [{ ...A.TRV_KT_DEF, saved: false }, true, true, true,
     '부산 일정: 12/26-27(토일) 기차표 확인 부탁해요', '부산 일정: {{items}} 확인 부탁해요']);
  sc.eq('(1214-2) 안전 시간 저장해도 양식 안 지워짐 · 양식 저장해도 안전 시간 그대로',
    [A.trvSafePut(bt, (() => { const c = A.trvSafe(bt); c.ktx.buffer = 60; return c; })(), 'u', 22),
     A.trvKtTpl(bt, '기차표').saved, A.trvSafe(bt).ktx.buffer,
     A.trvKtTplPut(bt, '기차표', A.TRV_KT_DEF.outer, A.TRV_KT_DEF.item, 'u', 23).ok, A.trvSafe(bt).ktx.buffer],
    [true, true, 60, true, 60]);
  // 안전 시간 기본값 · 저장 · 다듬기
  sc.eq('(1214-1) 안전 시간 기본값 = 지금까지 값(KTX 240 · 자차 330 · 버스 390) · 설정 없으면 arriveMin 옛 값 그대로',
    [A.TRV_SAFE_KEYS.map(k => A.trvSafeTotal(A.trvSafe(null)[k])), ['KTX', '버스', '자차', ''].map(m => A.arriveMin(m, null))],
    [[240, 330, 390], [210, 360, 300, 240]]);
  const b2 = mk([V('2026-12-06', '토일', 'KTX')]);
  const lateN = (b) => A.satCheck(b, b.visits[0]).rows.filter(r => r.late).length;
  sc.eq('(1214-1) 여유 이중 계산 없음: 기본 설정 저장해도 늦음 판단 그대로(KTX 토 11:30 출발 = 오벧에돔 경계 안 늦음)',
    [A.trvSafePut(b2, A.trvSafe(null), 'u', 20), lateN(mk([{ id: 'v|2026-12-06', who: ['p1'], days: '토일', travel: [{ dir: 'down', mode: 'KTX', time: '토 11:30', who: '' }] }]))], [false, 0]);
  const b3 = mk([{ id: 'v|2026-12-06', who: ['p1'], days: '토일', travel: [{ dir: 'down', mode: 'KTX', time: '토 11:30', who: '' }] }]);
  const cfg = A.trvSafe(null); cfg.ktx.buffer = 60;
  sc.eq('(1214-1) 여유 30→60이면 30분 일찍 와야 해서 경계 출발이 늦음이 됨 · 이동시간을 줄이면 도착이 빨라짐',
    [A.trvSafePut(b3, cfg, 'u', 20), lateN(b3), A.arriveMin('KTX', b3), A.arriveBuf('KTX', b3)], [true, 1, 210, 60]);
  const cfg2 = A.trvSafe(b3); cfg2.ktx.travel = 120; cfg2.ktx.buffer = 30; A.trvSafePut(b3, cfg2, 'u', 21);
  sc.eq('(1214-1) 이동 150→120이면 도착 30분 빨라져 다시 안 늦음 · 책 왕복(normBook)에도 설정 남음',
    [A.arriveMin('KTX', b3), lateN(b3), A.trvSafe(A.normBook(JSON.parse(JSON.stringify(b3)))).ktx], [180, 0, { travel: 120, taxi: 60, buffer: 30 }]);
  sc.eq('(1214-1) 이상한 설정값은 기본값으로 다듬음 · 모르는 교통편은 옛 4시간 · 여유 30',
    [A.normTrvs({ id: 'w', ktx: { travel: -1, taxi: 'x', buffer: 99999 } }).ktx, A.arriveMin('비행기', b3), A.arriveBuf('비행기', b3), A.normTrvs({ id: 'x' })],
    [{ travel: 150, taxi: 60, buffer: 30 }, 240, 30, null]);
  // (1214-3) 교통편별 양식 분리 · 옛 단일 양식 이어받기
  const bp = mk([V('2026-12-27', '토일', 'KTX')]);
  sc.eq('(1214-3) 양식은 교통편마다 따로: 기차표만 바꿔도 버스표·자차는 기본값 그대로 · 책 왕복에도 분리 유지',
    [A.trvKtTplPut(bp, '기차표', '기차 {{items}} 샀지요~?', A.TRV_KT_DEF.item, 'u', 30).ok,
     A.trvKtTpl(bp, '기차표').outer, A.trvKtTpl(bp, '버스표'), A.trvKtTpl(bp, '자차').saved,
     A.trvKtTplPut(bp, '자차', '자차 {{items}} 오시지요~?', A.TRV_KT_DEF.item, 'u', 31).ok,
     A.trvKtTpl(bp, '기차표').outer, A.trvKtTpl(bp, '자차').outer,
     Object.keys(A.trvKtTpls(A.normBook(JSON.parse(JSON.stringify(bp))))).sort()],
    [true, '기차 {{items}} 샀지요~?', { ...A.TRV_KT_DEF, saved: false }, false,
     true, '기차 {{items}} 샀지요~?', '자차 {{items}} 오시지요~?', ['car', 'ktx']]);
  const bl = mk([V('2026-12-27', '토일', 'KTX')]);
  A.put(bl, 'trvs', { id: 'w', tpl: { outer: '옛 양식 {{items}} 다 샀지요~?', item: A.TRV_KT_DEF.item } }, 'u', 32);
  sc.eq('(1214-3) 옛 단일 양식은 셋 모두의 초기값으로 이어받음 · 한 교통편만 고치면 나머지는 옛 양식 유지',
    [['기차표', '버스표', '자차'].map(m => A.trvKtTpl(bl, m).outer),
     A.trvKtTplPut(bl, '버스표', '버스 {{items}} 샀지요~?', A.TRV_KT_DEF.item, 'u', 33).ok,
     ['기차표', '버스표', '자차'].map(m => A.trvKtTpl(bl, m).outer)],
    [['옛 양식 {{items}} 다 샀지요~?', '옛 양식 {{items}} 다 샀지요~?', '옛 양식 {{items}} 다 샀지요~?'],
     true, ['옛 양식 {{items}} 다 샀지요~?', '버스 {{items}} 샀지요~?', '옛 양식 {{items}} 다 샀지요~?']]);
  sc.eq('(1214-3) 배선: 메뉴는 카톡 글 단추 자리(버튼 rect) 아래 · 화면 밖 보정 · 양식 칸에 교통편 이름 표시',
    [/getBoundingClientRect\(\)/.test(HTML), /step: 'menu', x: r\.left, y: r\.bottom/.test(HTML),
     /style="left:\$\{x\}px;top:\$\{y\}px"/.test(HTML), /vw - mw - 8/.test(HTML),
     /양식 — 교통편마다 따로 저장됩니다/.test(HTML), /trvKtTplPut\(S\.book, kt\.mode/.test(HTML),
     /trvKtTpl\(S\.book, mode\)/.test(HTML)],
    [true, true, true, true, true, true, true]);
  sc.eq('(1217-3) 사진 확대 배선: 두 손가락 핀치 · 확대 중 끌기 · 한 번 누름 확대/원래대로 · 넘기면 초기화',
    [/pts\.size === 2/.test(HTML), /PV\.z\.s = Math\.max\(1, Math\.min\(5/.test(HTML),
     /한 번 누름 = 확대\/원래대로/.test(HTML), /PV\.z = \{ s: 1, x: 0, y: 0 \}; tr\.querySelectorAll/.test(HTML)],
    [true, true, true, true]);
  sc.eq('(1218-1) 묶음: 확대 2배 · 버전 v 생략 · 산 하나 아이콘 · 예약처 약자(T/a/공) · 간략히 열 맞춤',
    [/\{ s: 2, x:/.test(HTML), /APP_VERSION\.replace\(\/\^v\\\.\\s\*\/, ''\)/.test(HTML),
     /산 하나\(왼쪽\)만/.test(HTML), /bkb trip/.test(HTML) && /bkb agoda/.test(HTML) && /bkb official/.test(HTML),
     /bkBadge\(stayBkName\(S\.book, v, i\)\)/.test(HTML), /\.vb-note\{text-align:left/.test(HTML) && /\.vb-lodging\{display:flex/.test(HTML)],
    [true, true, true, true, true, true]);
  sc.eq('(1218-2) 묶음: 알림 띠 모든 페이지(topBanner) · 예약처 옅은 색+칼라 꺼짐 회색+중앙 · 행 펼치기 · 부산 탭 이동 · 부산 띠 담당·관리자만',
    [/isServe\(\) \? '' : mtBandHtml\(\)/.test(HTML), /\.bkb\.trip\{background:var\(--wed-soft\);color:var\(--wed\)\}/.test(HTML) && /data-color="off"\] \.bkb\{background:var\(--s2\);color:var\(--tx2\)\}/.test(HTML) && /\.bkb\{display:inline-flex;align-items:center;justify-content:center/.test(HTML),
     /d\.brow === 'brief'/.test(HTML) && /S\.bexp = d\.visit/.test(HTML), /function tabOrder\(\)/.test(HTML) && /base\[0\], bs/.test(HTML),
     /function gsBandNext\(\)/.test(HTML) && /isOwner\(\) \|\| DEMO \|\| \(me && \(v\.who/.test(HTML) && /gsBandHtml\(n\.sun, n\.started\)/.test(HTML)],
    [true, true, true, true, true]);
  // 화면 배선
  sc.eq('(1214-2) 배선: 카톡 글 단추 관리자만 · 교통편 메뉴 셋 · 중앙 팝업(연필 · 복사 · 양식) · 교역자 누름 막음(staffOk trvkt*)',
    [/ed\.sec === 'travel' && !isStaff\(\) \? `<button class="ktbtn" data-act="trvkt">카톡 글<\/button>`/.test(HTML),
     /TRV_KT_MODES\.map/.test(HTML), /data-act="trvktmode"/.test(HTML), /class="ktpop"/.test(HTML),
     /data-act="trvktedit"/.test(HTML), /data-act="trvktcopy"/.test(HTML), /id="kt-tpl-outer"/.test(HTML), /id="kt-tpl-item"/.test(HTML),
     /data-act="trvkttplsave"/.test(HTML), /startsWith\('trvkt'\)/.test(HTML), /trvKtTplPut\(S\.book/.test(HTML),
     /앞으로 두 달 이내에 예정된 부산 일정이 없습니다/.test(HTML), !/준비되셨지요|모두 확인하셨지요|교통편 미정/.test(HTML)],
    [true, true, true, true, true, true, true, true, true, true, true, true, true]);
  // 1219-R 1단계 — 레이아웃 · 전환 다듬기 (HB 12/19)
  {
    const src = (HTML.match(/function alTone\(dd\) \{[^\n]*\}/) || [''])[0];
    const alTone = src ? new Function(src + '; return alTone;')() : () => '';
    sc.eq('(1219-1 ③) 급함 3단: 지남 · 사흘 안 = 진하게 · 2주 안 = 중간 · 그 뒤 = 옅게 · 숫자 아님 = 진하게',
      [alTone(-8), alTone(0), alTone(3), alTone(4), alTone(14), alTone(15), alTone(43), alTone(undefined), /tone = cat === 'urgent' \? alTone\(x\.dd\)/.test(HTML)],
      [' red', ' red', ' red', ' red mid', ' red mid', ' red far', ' red far', ' red', true]);
  }
  sc.eq('(1219-1 ①) 탭마다 스크롤 자리: 화면 메모리 TABY · 버튼(goTab) · 손짓 넘기기 모두 · 돌아가기 알약(after)은 제 자리',
    [/const TABY = \{\};/.test(HTML), /tabYKeep\(\);\n  slide\(/.test(HTML), /if \(after\) after\(\); else tabYGo\(id\);/.test(HTML),
     /else \{ tabYKeep\(\); PREF\.tab = TABS\[j\]\.id; \}/.test(HTML) && /if \(!sub\) tabYGo\(PREF\.tab\);/.test(HTML), !/TABY[^\n]*savePref|lsSet\([^)]*TABY/.test(HTML)],
    [true, true, true, true, true]);
  sc.eq('(1219-1 ⑨ ⑩) 메뉴 열고 닫기 · 토스트 사라짐 움직임 · 판 여는 길은 메뉴를 바로 걷음 · 움직임 줄이기 설정 따름',
    [/function closeMenu\(now\)/.test(HTML), /if \(now \|\| quiet\(\) \|\| !a \|\| !a\.animate \|\| a\.dataset\.closing\) return menuGone\(\);/.test(HTML),
     /closeMenu\(true\); S\.pane = p;/.test(HTML), /translateY\(-6px\) scale\(\.96\)/.test(HTML), /function toastHide\(\)/.test(HTML),
     /toast\.t = setTimeout\(toastHide,/.test(HTML), /#toast:not\(\[hidden\]\)\{animation:toastIn/.test(HTML)],
    [true, true, true, true, true, true, true]);
  sc.eq('(1219-1 ⑪ ⑫) 접기 스르륵(flipH · foldGo) 배선 · 작은 팝업 등장(popIn)',
    [/if \(a === 'wpast'\) return foldGo\('wpast'/.test(HTML), /<div data-fold="wpast">/.test(HTML), /if \(d\.act === 'svpast'\) return foldGo\('svpast'/.test(HTML),
     /<div data-fold="svpast">/.test(HTML), /flipH\(box, \(\) => \{ P\.more\[k\] = !P\.more\[k\]; renderPane\(\); \}\)/.test(HTML),
     /\.mgrp\[data-mg=/.test(HTML), /if \(a === 'fold'\) return flipH\(/.test(HTML), /if \(d\.ext\) \{ const key = d\.ext/.test(HTML),
     /popIn\('#pane \.ktmenu', 'top left'\)/.test(HTML), /popIn\('#pane \.ktpop'\)/.test(HTML), /popIn\(m, y < r\.top/.test(HTML)],
    [true, true, true, true, true, true, true, true, true, true, true]);
  sc.eq('(1219-1 ⑬) 시스템 확인창(confirm) 없음 · 앱 확인 판 askYes · sure 한 번 통과 · Esc 로 닫힘',
    [/[^.\w]confirm\(/.test(HTML), /function askYes\(msg, yes, danger\)/.test(HTML), /function sure\(key, msg, again, yes, danger\) \{ if \(ASK\.pass === key\)/.test(HTML),
     /sure\('bamove', '누른 것을 저장하지 않고 넘어갈까요\?', \(\) => baClick\(t, d\)/.test(HTML), /sure\('baclose', '누른 것을 저장하지 않고 닫을까요\?', \(\) => closePane\(\)/.test(HTML),
     /await askYes\('방금 적은 줄을 출석부에서 지울까요\?'/.test(HTML), /if \(\$\('#ask'\)\) return askClose\(false\);/.test(HTML)],
    [false, true, true, true, true, true, true]);
  // 1219-R 2단계 — 시안 적용 (HB 12/19 '모두 적용')
  sc.eq('(1219-2 ②) 폰 챙길 것은 처음 접힌 한 줄(PREF.afoldP · 없으면 접힘) · 넓은 기둥은 예전 PREF.afold · 알림 꺼짐 띠는 작은 한 줄(notion 그대로)',
    [/function alFolded\(wide\) \{ return wide \? !!PREF\.afold : PREF\.afoldP !== false; \}/.test(HTML), /fold = alFolded\(wide\);/.test(HTML),
     /PREF\.afoldP = !alFolded\(false\); savePref\(\);/.test(HTML), /<div class="ntb slim">/.test(HTML) && /data-act="notion"/.test(HTML)],
    [true, true, true, true]);
  sc.eq('(1219-2 ⑮ ⑰) 부산 지금 카드 = 분당과 같은 줄(tdBsRows · tdnr) · 큰 판(nowPpl)은 부산 지금 화면 그대로 · 주간 보기 스위치가 띠 위',
    [/return x \? tdBsRows\(nowSvcOf\(/.test(HTML), /function tdBsRows\(svc\)/.test(HTML), /function nowPpl\(svc\)/.test(HTML),
     /return `<div class="nav wnav">[^\n]*\n[^\n]*\n  \$\{topBanner\(gsBandNextHtml\(\)\)\}/.test(HTML)],
    [true, true, true, true]);
  sc.eq('(1219-2 ⑲ ⑳ ㉒) 예배위원 보기 스위치(svseg) + 카톡 글 · 설정 아이콘(svic) · 설명 글 없음 / 불가 체크 한 카드(nobcard · nobopen · nobst) / 판 ‹ 없음 · 안내 글 없음',
    [/<div class="svseg" role="group" aria-label="보는 방식">/.test(HTML), /class="svic" data-svv="kt"/.test(HTML), /class="svic" data-act="svcfg"/.test(HTML), /줄 = 역할\$\{opt\.team/.test(HTML),
     /<section class="nobcard">/.test(HTML), /data-act="nobopen" data-nobmode="\$\{k\}">체크하기/.test(HTML), /class="nobwait" data-act="nobst"/.test(HTML),
     /aria-label="요약으로">‹/.test(HTML), /저장을 눌러야 저장됩니다<\/span>/.test(HTML)],
    [true, true, true, false, true, true, true, false, false]);
  // 1219-3/4 — 카드 안 이름이 불가 체크 판 옛 이름(.nobh/.nobrow)과 겹치지 않게 · '마쳤습니다' 는 정말 마쳤을 때만(Codex #1501)
  sc.eq('(1219-4) 불가 체크 카드: .nbk* 이름 · 분당은 pnoState 로 마침/마감 지남 구분 · 대상이 아니면 글 없음',
    [/<div class="nbkrow">/.test(HTML), /\.nbkrow\{/.test(HTML), /<b class="nobh">불가한 날 체크/.test(HTML),
     /const pgSt = pgMine \? pnoState\(S\.book, pid, pt, today\) : '';/.test(HTML), /pgSt === 'late' \? `마감 /.test(HTML), /: bsMine \? '내 체크는 마쳤습니다' : ''/.test(HTML)],
    [true, true, false, true, true, true]);
}

  sc.eq('(1220-1) 교역자 펼침 알림 여부 — ui.noti 보존 · rpKeep 저장 · notiLine 표시',
    [/nt && nt\.at \? \{ noti: nt \}/.test(HTML), /saveUi\(\{ noti: nt \}\)/.test(HTML), /function notiLine\(p\)/.test(HTML) && /\$\{notiLine\(p\)\}/.test(HTML), /아직 확인 안 됨/.test(HTML)],
    [true, true, true, true]);
  sc.eq('(1220-3) 알림 기록 캐시로도 · 띠 머리 줄 이동 · 메뉴 열 때 상태 · 시트 적용 재대조',
    [/function rpNotiSync\(st\)/.test(HTML) && /if \(st\) rpNotiSync\(st\);/.test(HTML), /id="ntfix"><\/div>\s*<div id="nowfix"/.test(HTML) && !/topBanner[^{]*\{[^}]*mtBandHtml/.test(HTML), /menuSwipe\(sh\); if \(rpCan\(\)\) rpStatus\(\);/.test(HTML) && /'확인 중'/.test(HTML), /svImportTabs\(cur \|\|/.test(HTML)],
    [true, true, true, true]);

  // 1221 — 교통 예비 후보(HB 12/21): 정한 줄은 travel 그대로 · 예비는 새 목록 trva(낡은 앱이 둔갑시키지 않게) · 도착 셈 · 알림은 정한 줄만
  {
    const base0 = { visits: [{ id: 'v|2026-12-26', who: ['pa'], days: '토일', travel: [{ dir: 'down', mode: 'KTX', time: '토 14:38' }, { dir: 'up', mode: 'KTX', time: '일 19:10' }] }],
      trva: [{ id: 'ta|2026-12-26', a: [{ dir: 'down', mode: '버스', time: '토 09:00' }, { dir: 'up', mode: '자차', time: '일 15:00' }, { dir: 'down', mode: '', time: '' }, null] }, { id: 'ta|bad', a: [{ mode: 'x' }] }] };
    const bk = A.normBook(base0), v = bk.visits[0];
    sc.eq('(1221 ①) 방문 줄 travel 은 예전 모양 그대로(alt 칸 없음) · 예비는 trva 에만(빈 줄 · 잘못된 id 는 버림)',
      [Object.keys(v.travel[0]).join(), bk.trva.length, A.trvAlts(bk, v).map(x => x.mode + x.dir), A.trvAlts(bk, { date: '2026-01-01' }).length],
      ['dir,mode,time,who', 1, ['버스down', '자차up'], 0]);
    sc.eq('(1221 ②) 도착 셈은 정한 줄만(예비 버스 09:00 은 무시) · 보이는 차례 = 방향 안 정한 줄 먼저 예비 뒤 · 1순위/예비 수',
      [A.arriveOf(v, bk).dep, A.trvRows(bk, v).map(r => r.t.mode + (r.alt ? '*' : '') + (r.top ? 'T' + r.n : ''))],
      ['토 14:38', ['KTXT1', '버스*', 'KTXT1', '자차*']]);
    const sp = A.trvSplit([{ dir: 'down', mode: '버스', time: '', who: '', alt: true }, { dir: 'down', mode: 'KTX', time: '', who: '', alt: true }, { dir: 'up', mode: 'KTX', time: '일 19:10', who: '' }, { dir: 'up', mode: '', time: '', who: '', alt: true }]);
    sc.eq('(1221 ③) 저장 가르기: 한 방향에 예비만 있으면 맨 앞 예비를 정한 줄로 올림 · 빈 줄은 버림',
      [JSON.stringify(sp.main.map(x => x.mode + x.dir)), JSON.stringify(sp.alts)], ['["버스down","KTXup"]', '[{"dir":"down","mode":"KTX","time":""}]']);
    const b2 = A.normBook({ visits: base0.visits }); b2.at = 1;
    const set1 = A.trvaSet(b2, b2.visits[0], [{ dir: 'down', mode: '버스', time: '토 09:00' }], 'hb', 5), set2 = A.trvaSet(b2, b2.visits[0], [{ dir: 'down', mode: '버스', time: '토 09:00' }], 'hb', 6), set3 = A.trvaSet(b2, b2.visits[0], [], 'hb', 7);
    sc.eq('(1221 ④) trvaSet: 새로 씀 · 같으면 안 씀 · 비우면 지움(표지)', [!!set1, !!set2, !!set3, A.trvAlts(b2, b2.visits[0]).length], [true, false, true, 0]);
    const only = A.normBook({ visits: [{ id: 'v|2026-12-26', who: ['pa'], days: '토일', travel: [] }], trva: [{ id: 'ta|2026-12-26', a: [{ dir: 'down', mode: '버스' }] }] });
    sc.eq('(1221 ⑤) 예비만 있으면 교통 미정(알림은 정한 줄만 봄)', JSON.stringify(A.alertsOf(only, '2026-12-20', { ext: {}, bs: '2026-12-20' }).items).includes('교통 미정'), true);
    sc.eq('(1221 ⑥) 화면: 목록 +n 알약(vtrx · 글자 앞) · 1순위/예비 칩 · 편집 \'+ 예비 교통\' · \'1순위로\' · 저장은 trvaSet · 교역자는 예비 줄 없음',
      [/data-act="vtrx"[^`]*>\+\$\{n\}<\/span>/.test(HTML), /<i class="tc top">1순위<\/i>/.test(HTML), /<i class="tc alt">예비<\/i>/.test(HTML), /data-draddalt="\$\{dir\}">\+ 예비 교통/.test(HTML), /trvReorder\(ed\.d\.rows, order\)/.test(HTML) && !/d\.dtop !== undefined/.test(HTML), /'vpics', 'vtrx'/.test(HTML), /trvaSet\(S\.book, v2, sp\.alts/.test(HTML), /d = \{ rows: clone\(v\.travel\)\.concat\(isStaff\(\) \? \[\]/.test(HTML)],
      [true, true, true, true, true, true, true, true]);
  }
  // 1222 — 교통 줄 끌어 순서(B안) · 교통 사진(줄마다 · 새 목록 trvi) · 업데이트 멈춤 경고 완화(HB 12/22)
  {
    const im = (n) => 'img' + String(n).padStart(4, '0');
    const raw = { visits: [{ id: 'v|2026-12-26', who: ['pa'], days: '토일', travel: [{ dir: 'down', mode: 'KTX', time: '토 14:38' }, { dir: 'up', mode: 'KTX', time: '일 19:10' }],
        stay: [{ kind: 'hotel', name: 'H', imgs: [im(1)] }] }],
      trva: [{ id: 'ta|2026-12-26', a: [{ dir: 'down', mode: '버스', time: '토 09:00' }] }],
      trvi: [{ id: 'ti|2026-12-26', p: [{ d: 'down', s: '0', k: 'KTX|토 14:38', imgs: [im(2), 'BAD!', im(3), im(4), im(5), im(6), im(7)] }, { d: 'down', s: '1', k: '버스|토 09:00', imgs: [im(8)] }, { d: 'up', s: 'x9', k: '', imgs: [im(9)] }] }, { id: 'ti|bad', p: [{ d: 'down', s: '0', imgs: [im(1)] }] }] };
    const bk = A.normBook(raw), v = bk.visits[0];
    sc.eq('(1222 ①) trvi 다듬기: 잘못된 id · 자리 버림 · 사진 id 꼴만 · 줄당 5장 · 방문 줄 travel 모양은 그대로(사진 칸 ✗)',
      [bk.trvi.length, bk.trvi[0].p.length, bk.trvi[0].p[0].imgs.length, bk.trvi[0].p[0].imgs.includes('BAD!'), Object.keys(v.travel[0]).join(), A.TRV_IMG_MAX], [1, 2, 5, false, 'dir,mode,time,who', 5]);
    sc.eq('(1222 ②) 줄 사진 읽기: 1순위 · 예비 줄마다 · visitPicsAll = 숙소 + 교통(겹치면 한 번)',
      [A.trvPicRows(bk, v).map(r => r.d + r.s + ':' + r.imgs.length).join(' '), A.visitPicsAll(bk, v).length, A.trvPics(bk, v)[0]], ['down0:5 down1:1 up0:0', 7, im(2)]);
    // 낡은 앱이 '1순위로' 로 맞바꾼 줄(교통편 · 시각만 바뀜) → 사진이 k 를 따라감 · 시각만 고친 줄 → 자리를 따라감
    const sw = A.normBook(Object.assign({}, raw, { visits: [Object.assign({}, raw.visits[0], { travel: [{ dir: 'down', mode: '버스', time: '토 09:00' }, raw.visits[0].travel[1]] })], trva: [{ id: 'ta|2026-12-26', a: [{ dir: 'down', mode: 'KTX', time: '토 14:38' }] }] }));
    const tm = A.normBook(Object.assign({}, raw, { visits: [Object.assign({}, raw.visits[0], { travel: [{ dir: 'down', mode: 'KTX', time: '토 15:10' }, raw.visits[0].travel[1]] })] }));
    sc.eq('(1222 ③) 줄 찾기: 맞바꾼 줄은 내용을 따라 · 시각만 고친 줄은 자리를 따라(교역자가 고쳐도 사진이 남음)',
      [A.trvPicRows(sw, sw.visits[0]).map(r => r.s + ':' + r.imgs[0]).slice(0, 2).join(' '), A.trvPicRows(tm, tm.visits[0])[0].imgs.length], ['0:' + im(8) + ' 1:' + im(2), 5]);
    const sp = A.trvSplit([{ dir: 'down', mode: '버스', time: '토 09:00', who: '', alt: true, imgs: [im(10)] }, { dir: 'down', mode: 'KTX', time: '토 14:38', who: '', imgs: [im(11), im(12)] }, { dir: 'down', mode: 'KTX', time: '토 16:00', who: '다른 분', imgs: [im(13)] }, { dir: 'up', mode: '', time: '', who: '', imgs: [im(14)] }]);
    sc.eq('(1222 ④) 저장 가르기: 사진은 pics(자리 · k)로만 — 정한 줄 · 예비에는 사진 · alt 칸 없음 · 빈 줄 사진은 버림',
      [sp.pics.map(p => p.d + p.s + ':' + p.k + ':' + p.imgs.length).join(' '), sp.main.some(x => 'imgs' in x || 'alt' in x), JSON.stringify(sp.alts)],
      ['down0:KTX|토 14:38:2 downw1:KTX|토 16:00:1 down1:버스|토 09:00:1', false, '[{"dir":"down","mode":"버스","time":"토 09:00"}]']);
    const b2 = A.normBook({ visits: raw.visits }); b2.at = 1;
    const s1 = A.trviSet(b2, b2.visits[0], sp.pics, 'hb', 5), s2 = A.trviSet(b2, b2.visits[0], sp.pics, 'hb', 6), s3 = A.trviSet(b2, b2.visits[0], [], 'hb', 7);
    sc.eq('(1222 ⑤) trviSet: 새로 씀 · 같으면 안 씀 · 비우면 지움(표지) · 사진은 HB 만(교역자 칸 · absorb ✗)', [s1, s2, s3, A.trvPics(b2, b2.visits[0]).length, /staffWrite\([^)]*trvi/.test(HTML)], [true, false, true, 0, false]);
    const fn = HTML.match(/function trvReorder\(rows, order\) \{[\s\S]*?\n\}/)[0], c2 = {}; vm.runInNewContext(fn + ';this.f = trvReorder;', c2);
    const rows = [{ dir: 'down', mode: 'KTX', who: '', imgs: ['a'] }, { dir: 'up', mode: 'X' }, { dir: 'down', mode: '버스', who: '', alt: true }, { dir: 'down', mode: '자차', who: '', alt: true, imgs: ['b'] }];
    c2.f(rows, [3, 0, 2]);
    sc.eq('(1222 ⑥) 끌어 놓은 차례: 맨 위 = 1순위(정한 줄 자리) · 나머지 예비 · 사진은 줄을 따라감 · 다른 방향 줄은 그대로',
      rows.map(r => r.mode + (r.alt ? '*' : '') + (r.imgs ? '[' + r.imgs + ']' : '')).join(' '), '자차[b] X KTX*[a] 버스*');
    sc.eq('(1222 ⑦) 업데이트 멈춤: 잠깐 끊긴 것(인터넷 · 응답 없음 · 그 밖)만 몇 초 뒤 다시(세 번) · 로그인 · 권한은 바로 멈춤 · 그동안은 작게(붉지 않게) · 다 실패하면 까닭',
      [[0, 1, 2, 3].map(n => A.chRetryDelay('net', n)).join(), A.chRetryDelay('expired', 0), A.chRetryDelay('forbidden', 0), A.chCpMark({ foot: '' }, { cp: true, why: 'busy', soft: true }).foot, A.chCpMark({ foot: '' }, { cp: true, why: 'err', soft: true }).warn,
       A.chCpMark({ foot: '' }, { cp: true, why: 'err', ek: 'net' }).foot, A.chCpMark({ foot: '' }, { cp: true, why: 'login', soft: true }).foot],
      ['8000,20000,45000,0', 0, 0, A.CH_SOFT, false, '업데이트 멈춤 · 인터넷 연결 안 됨', '업데이트 멈춤 · 관리자에게 문의']);
    sc.eq('(1222 ⑧) 화면: 손잡이(.trgrip) · 끌기 tgInit · 교통편 칸 단추 미끄럼 · 빼기는 펼친 칸 아래(오른쪽 위 ✕ · 1순위로 ✗) · 사진 올리기는 관리자만 · 저장은 trviSet · 카드 아이콘은 숙소 없이도 · 저절로 다시 읽기(권한 오류도 재시도 표시를 걷음 — Codex #1530)',
      [/class="trgrip"/.test(HTML) && /function tgInit\(\)/.test(HTML), /data-dtmode="\$\{i\}"/.test(HTML) && /trvSegSlide\(i, from\)/.test(HTML), /data-drmrow="\$\{i\}">이 교통 빼기/.test(HTML) && !/>1순위로</.test(HTML) && !/data-drmrow="\$\{i\}" aria-label="이 줄 빼기"/.test(HTML),
       /own && imgs\.length < TRV_IMG_MAX \? `<button class="addimg" data-dtimg=/.test(HTML) && /if \(d\.dtimg !== undefined\) \{ if \(isStaff\(\)\) return true;/.test(HTML), /trviSet\(S\.book, v2, sp\.pics/.test(HTML),
       /: picsB\.length \? `<span class="vpic"/.test(HTML), /chRetry\(CH, x, chLoad\)/.test(HTML) && /chRetry\(CC, x, ccLoad\);[^\n]*\n    if \(x\.k === 'forbidden'\) \{ Object\.assign\(CC/.test(HTML)],
      [true, true, true, true, true, true, true]);
  }
  sc.eq('(1223 ①) 부산 목록 기둥: 접힌 줄 · 펼친 줄이 같은 날짜 · 요일 폭(--bd · --bw · --bgap)을 씀 · 요일은 제 칸 가운데 · 날짜와 요일 사이 여백',
    [/\.vrow\{--bd:46px;--bw:30px;--bgap:5px;display:grid;grid-template-columns:calc\(var\(--bd\) \+ var\(--bgap\) \+ var\(--bw\)\) minmax\(0,1fr\) auto;/.test(HTML),
     /\.vrow\.brief\{grid-template-columns:var\(--bd\) var\(--bw\) /.test(HTML), /\.vrow\.brief>\.vb-day\{text-align:center\}/.test(HTML), /\.vrow\.brief>\.vb-date\{padding-left:6px\}/.test(HTML),
     /\.vrow\{grid-template-columns:calc\(var\(--bd\) \+ var\(--bgap\) \+ var\(--bw\)\) minmax\(0,1fr\) 230px\}/.test(HTML), /\.vrow\.brief>\.vb-day\{text-align:left/.test(HTML)],
    [true, true, true, true, true, false]);
  sc.eq('(1223 ②) 교통 사진 아이콘: 펼친 카드 교통 줄마다 그 줄 왼쪽(vtpics · +n 칩 앞) · 숙소 아이콘은 숙소 사진만 · 교역자도 보기',
    [/<span class="vtl">\$\{pic\}\$\{pill\}/.test(HTML), /data-act="vtpics" data-vid=/.test(HTML), /if \(d\.act === 'vtpics'\) \{[^\n]*trvPicRows\(S\.book, v\)\.find\(o => o\.d \+ o\.s === d\.tk\)[^\n]*openPhotos\(r\.imgs, 0, !isStaff\(\), v\.id\)/.test(HTML),
     /const STAFF_ACTS = new Set\([^\n]*'vtpics'/.test(HTML), /const pics = visitPics\(v\);/.test(HTML) && /data-vid="\$\{esc\(v\.id\)\}" data-only="stay" role="button" aria-label="예약 화면 사진 \$\{pics\.length\}장"/.test(HTML) && /openPhotos\(d\.only === 'stay' \? visitPics\(v\) : visitPicsAll\(S\.book, v\), 0, !isStaff\(\), v\.id\)/.test(HTML) && /const left = PV\.ids\.filter\(x => x !== id\); closePhotos\(true\); render\(\);/.test(HTML)],
    [true, true, true, true, true]);
  sc.eq('(1223 ③) 핀치 확대(iPad) 중에는 넘기기 손짓 ✗ · 두 번째 손가락이 닿으면 끌던 판을 제자리로(탭 · 부산 판 · 자료 타일 · 셀 주간 · 열린 판 · 메뉴)',
    [/function zoomedIn\(\) \{ return !!\(window\.visualViewport && visualViewport\.scale > 1\.02\); \}/.test(HTML),
     /st\.addEventListener\('touchstart', e => \{ if \(e\.touches\.length !== 1 \|\| zoomedIn\(\)[^\n]*\{ cancel\(\); return; \}/.test(HTML) && /if \(!on\) return; if \(e\.touches\.length !== 1 \|\| zoomedIn\(\)\) return cancel\(\);/.test(HTML),
     /const t = e\.touches\.length === 1 && !zoomedIn\(\) && tileOf\(e\)/.test(HTML), /if \(e\.touches\.length > 1 \|\| zoomedIn\(\)\) return chsHalt\(\);/.test(HTML),
     /if \(e\.touches\.length !== 1 \|\| zoomedIn\(\)\) \{ if \(g\) end\(true\); g = null; return; \}/.test(HTML), /if \(!on\) return; if \(e\.touches\.length !== 1 \|\| zoomedIn\(\)\) return halt\(\);/.test(HTML)],
    [true, true, true, true, true, true]);
  { const head = HTML.slice(0, HTML.indexOf('</head>')), bare = head.replace(/<!--[\s\S]*?-->/g, '');
    sc.eq('(1223-4) 머리 주석은 2번째 줄에서 닫힘 · 주석을 걷어 낸 head 에 viewport · charset 이 살아 있음(주석이 안 닫히면 iPhone · iPad 가 980px 로 그려 화면이 작아짐)',
      [/-->\s*$/.test(HTML.split('\n')[1]), /<meta name="viewport" content="width=device-width, initial-scale=1/.test(bare), /<meta charset="utf-8">/.test(bare), (bare.match(/<!--/g) || []).length],
      [true, true, true, 0]); }
  sc.eq('(1223-5) 매끄럽게: 부산 줄 펴기 · 자세히 · 예비 교통 · 사람 카드는 높이 스르륵(growKeys) · 달력 날 · 판 안 펴기는 flipH · 판 안 화면 바뀜은 밀려 들어옴 · 조각 단추 미끄럼 · 접는 글 스르륵 · 모두 동작 줄이기면 바로',
    [/function growKeys\(sel, key, change\) \{ if \(quiet\(\)\) return change\(\);/.test(HTML),
     /PREF\.tab === 'busan' && !S\.pane\) return growKeys\(VROWS, vrowKey/.test(HTML) && /if \(d\.act === 'bdet'\) return growKeys\(VROWS/.test(HTML) && /if \(d\.act === 'vtrx'\) return growKeys\(VROWS/.test(HTML) && /if \(d\.open !== undefined\) return growKeys\('#panel \.prow'/.test(HTML),
     /if \(d\.calday\) return flipH\(/.test(HTML),
     /if \(pk0 !== undefined && pk0 !== pk\) paneMove\(el, pk0, pk, ph0\); el\._pk = pk;/.test(HTML) && /function paneMove\(el, a, b, h0\) \{ queueMicrotask\(\(\) => \{\n  if \(quiet\(\)/.test(HTML),
     /const SEG_SEL = '[^']*\.mseg[^']*'/.test(HTML) && !/const SEG_SEL = '[^']*\.trseg/.test(HTML) && /\.segmv\{background:transparent!important/.test(HTML) && /x\.closest\(SEG_SEL\) === nb && !\/\^\(transparent/.test(HTML),
     /e\.target\.closest\('details > summary'\); if \(!s \|\| quiet\(\)/.test(HTML),
     /if \(d\.dtopen !== undefined\) \{[^\n]*return growKeys\('#pane \.trow\[data-ti\]'/.test(HTML)],
    [true, true, true, true, true, true, true]);
  sc.eq('(1223-9) 부산 간략히: 예배인도 줄인 이름(주일 · AW · REV · ENC + 인도) · 예배 색 · 이름 오른쪽 글자 한 스텝 작게 · 펼친 줄 글자 = 카드 + 음파 3번, 여백 = 접힘',
    [/const BRIEF_LEAD = \{ '주일예배': '주일', AWAKE: 'AW', REVIVED: 'REV', ENCOUNTER: 'ENC' \}/.test(HTML) && /\(BRIEF_LEAD\[b\] \|\| b\) \+ '인도'/.test(HTML),
     /\.vb-service \.vl\.h-fri\{color:var\(--bz-fri\)\}/.test(HTML) && /\.vrow\.brief>\.vb-stay,\.vrow\.brief>\.vb-service,\.vrow\.brief>\.vb-note,\.vrow\.brief>\.vb-lodging\{font-size:12\.5px\}/.test(HTML),
     /\.vprip\{animation:vpRip 1\.1s ease-out 3\}/.test(HTML),
     /d\.brow === 'detail' && PREF\.bdet !== true && S\.bexp === d\.visit/.test(HTML) && /if \(!sec\) return growKeys\(VROWS, vrowKey, \(\) => \{ S\.bexp = null; render\(\); \}\)/.test(HTML) && /openVisitCol\(d\.visit\); return vpRipple\(sec\)/.test(HTML)],
    [true, true, true, true]);
  sc.eq('(1223-7) 칸마다 바탕이 있던 조각 단추(.seg3 · .svseg · .gseg)도 회색 트랙 위 투명 단추로 — 고른 바탕이 미끄러짐 · 둘 다 켜는 .jparts 는 제외 · 줄이 넘치면 접혀 내려감(가로 넘침 ✗)',
    [/\.seg3:not\(\.jparts\)\{display:flex;width:fit-content;max-width:100%;box-sizing:border-box;flex-wrap:wrap;/.test(HTML) && /\.seg3:not\(\.jparts\) button\{border-color:transparent;background:transparent;text-align:center\}/.test(HTML),
     /\.svseg button\{[^}]*background:transparent;transition:color \.2s\}/.test(HTML), /\.gseg button\{[^}]*background:transparent\}/.test(HTML) && /\.gseg\{[^}]*background:var\(--s2\)\}/.test(HTML),
     /const SEG_SEL = '[^']*\.seg3:not\(\.jparts\)[^']*'/.test(HTML), /x: r\.left - o\.left - box\.clientLeft \+ box\.scrollLeft/.test(HTML)],
    [true, true, true, true, true]);
// ---- 새 디자인 층 (1224-D, HB 12/24) — 생김새 · 움직임만. 저장 · 새 판단 없음 · 그리는 그때 만든다 ----
{ const at = HTML.indexOf('// ── 새 디자인 층'), LAY = HTML.slice(at), CSS = HTML.slice(HTML.indexOf('<style id="nd-css">'), HTML.indexOf('</head>'));
  sc.eq('(1224-D) 층은 본문 뒤 · 끄는 길 ?nd=0 · 다 얹은 뒤 한 번 다시 그림', [at > HTML.indexOf('/* ---------- 시작 ---------- */'), /\[\?&\]nd=0\\b/.test(LAY), /childElementCount\) render\(\);/.test(LAY)], [true, true, true]);
  sc.eq('(1224-D) 층은 책 · 계정에 쓰지 않는다', /\b(saveBook|saveUi|staffWrite|cloudSave)\(|\bput\(S\.book|\bdrop\(S\.book|FB\.db/.test(LAY), false);
  sc.eq('(1224-D) 화면 함수는 감싸서 만든다(그린 뒤 끼우기 ✗) · 층이 꺼져 있으면 옛 글 그대로', [/wrap\('viewWeek'/.test(LAY), /wrap\('viewMonth'/.test(LAY), /wrap\('viewServe'/.test(LAY), /contains\('nds'\)\) return h; try/.test(LAY)], [true, true, true, true]);
  sc.eq('(1224-D) 층이 기대는 본문 칸 이름이 살아 있다', ['wnav', 'whint', 'markline', 'mbar', 'svvs', 'svseg', 'extbox', 'wsw'].filter(c => !new RegExp('class="[^"]*\\b' + c + '\\b').test(HTML.slice(0, at))), []);
  sc.eq('(1224-D) 동작 줄이기를 따른다 · 새 칸은 층이 켜졌을 때만 보인다', [/prefers-reduced-motion:reduce/.test(CSS), /html\.nds \.ndold\{display:none!important\}/.test(CSS), /\.evw/.test(CSS)], [true, true, true]);
  // 1224-E: 층이 옛 칸을 숨기는 이름(ndold)은 본문이 쓰지 않는 이름이어야 — 'now' 를 쓰다 오늘 칸 · 이번 주 줄 · 이번 달 주보가 함께 숨었다
  sc.eq('(1224-E) 숨기는 이름은 본문이 안 쓴다 · 본문의 now(오늘 · 이번 주 · 이번 달)를 숨기지 않는다', [/\bndold\b/.test(HTML.slice(0, HTML.indexOf('id="nd-css"')) + HTML.slice(HTML.indexOf('</style>', HTML.indexOf('id="nd-css"')), at)), /\.now\s*\{[^}]*display:none/.test(CSS), /\.classList\.add\('now'\)|class="now"/.test(LAY)], [false, false, false]);
  sc.eq('(1224-E) 이름이 겹친 모양 막기 — 메뉴 밑줄(span.mbar) · 막대 알약(.hl) · 요일 줄(.bl)', [/html\.nd[sm] \.mbar\{/.test(CSS), /#nfdock \.hl,\.mpic \.hl\{animation:none!important\}/.test(CSS), /#nfwk \.bl::before\{content:none\}/.test(CSS)], [false, true, true]); }
// ---- 안쪽 화면 층 (1224-G, HB 12/24 '전체 배포') — 판 · 교역자 고치기 · 예배위원 표. 판의 글을 넣기 전에 종이로 묶기만 한다 ----
{ const at = HTML.indexOf('// ── 안쪽 화면 층'), LAY = HTML.slice(at, HTML.indexOf('</script>', at)), c0 = HTML.indexOf('<style id="in-css">'), CSS = HTML.slice(c0, HTML.indexOf('</style>', c0)), REST = HTML.slice(0, c0) + HTML.slice(HTML.indexOf('</style>', c0), at);
  sc.eq('(1224-G) 층은 새 디자인 층 뒤 · 다시 그리기 앞 · ?nd=0 이면 함께 꺼진다(ndi 는 nds 일 때만)', [at > HTML.indexOf('// ── 새 디자인 층'), at < HTML.indexOf("childElementCount) render();"), /classList\.toggle\('ndi', live\(\)\)/.test(LAY), /live\(\) && typeof h === 'string' \? deco\(h, k\) : h/.test(LAY)], [true, true, true, true]);
  sc.eq('(1224-G) 층은 책 · 계정 · 취향에 쓰지 않는다', /\b(saveBook|saveUi|savePref|staffWrite|cloudSave)\(|\bput\(S\.book|\bdrop\(S\.book|FB\.db|localStorage/.test(LAY), false);
  sc.eq('(1224-G) 층이 감싸는 판 함수가 본문에 모두 있다(이름을 바꾸면 층도 함께)', [...LAY.matchAll(/: '(pane[A-Z]\w*)'/g)].map(m => m[1]).filter(n => !new RegExp('function ' + n + '\\(').test(REST)), []);
  const own = [...new Set([...CSS.matchAll(/\.(in[a-z0-9]+)/g)].map(m => m[1]))].filter(n => n !== 'inp');
  sc.eq('(1224-G) 층의 칸 이름은 본문이 안 쓴다(1224-E 와 같은 까닭)', [own.length > 10, own.filter(n => new RegExp('\\.' + n + '(?![\\w-])|["\' ]' + n + '["\' ]').test(REST))], [true, []]);
  sc.eq('(1224-G) 모양은 모두 html.ndi 아래 · 동작 줄이기를 따른다', [/html\.ndi[^{]*\{display:none!important\}/.test(CSS), /prefers-reduced-motion:reduce/.test(CSS), /quiet\(\)/.test(LAY)], [false, true, true]); }
// ---- 부산 출석 층 (1225-A, HB 12/25 '1번으로 배포') — 헤더를 올리고 줄여 명단 자리를 넓힘. 자리만 바꾼다 ----
{ const at = HTML.indexOf('// ── 부산 출석 층'), LAY = HTML.slice(at, HTML.indexOf('</script>', at)), c0 = HTML.indexOf('<style id="at-css">'), CSS = HTML.slice(c0, HTML.indexOf('</style>', c0)), REST = HTML.slice(0, c0) + HTML.slice(HTML.indexOf('</style>', c0), at);
  sc.eq('(1225-A) 안쪽 화면 층 뒤 · 다시 그리기 앞 · ndi 가 꺼지면(?nd=0) 함께 꺼진다', [c0 > HTML.indexOf('<style id="in-css">'), at > HTML.indexOf('// ── 안쪽 화면 층'), at < HTML.indexOf('childElementCount) render();'), /classList\.toggle\('atz', on\(\)\)/.test(LAY), /return on\(\) \? lay\(h\) : h/.test(LAY)], [true, true, true, true, true]);
  sc.eq('(1225-A) 저장하지 않는다', /\b(saveBook|saveUi|savePref|staffWrite|cloudSave|baSave)\(|\bput\(S\.book|FB\.db|localStorage/.test(LAY), false);
  sc.eq('(1225-A) 기대는 본문 칸 · 함수가 살아 있다', ['bkdt', 'bksvc', 'bkcnt', 'bksrch', 'bkjump', 'bkgrid', 'bkfoot', 'bktop'].filter(c => !new RegExp('class="' + c + '[" ]').test(REST)).concat(['paneBatt', 'renderPane', 'baClick'].filter(n => !new RegExp('function ' + n + '\\(').test(REST))), []);
  const own = [...new Set([...CSS.matchAll(/\.(atz[a-z]*)/g)].map(m => m[1]))];
  sc.eq('(1225-A) 층의 칸 이름은 본문이 안 쓴다 · 동작 줄이기를 따른다', [own.length > 5, own.filter(n => new RegExp('["\' .]' + n + '(?![\\w-])').test(REST)), /prefers-reduced-motion:reduce/.test(CSS), /quiet\(\)/.test(LAY)], [true, [], true, true]); }
// ---- 원본 열기 단추 (1225-B, HB 12/25) — 구글 파일에서 온 화면마다 오른쪽 위 같은 자리. HB · 교역자(gs/link) · 파일 id 는 계정에서만 ----
{ const at = HTML.indexOf('/* ---------- 원본 열기 (1225-B'), SRC = HTML.slice(at, HTML.indexOf('/* ---------- 구글 자료 보이기 (1121-G G3', at));
  const LN = HTML.slice(HTML.indexOf('const LN_SRC = '), HTML.indexOf("const GS_RELAY = '"));
  const mk = (o = {}) => { const LS = {}, W = [], T = [], CL = [], c = { DEMO: false, LS, W, T, CL, files: { bteam: { id: 'fileTeam' }, bserve: { id: 'fileServe' }, mtl: { id: 'docTl' }, att: { id: 'fileAtt' }, at: 9 }, sv: { id: 'fileSv' }, can: true, camp: { camp: 'bs', part: 'tm' }, tabs: [{ ym: '2026-12', title: '26년 12월 1201-2' }, { ym: '2027-01', title: '' }], ...o };
    const f = new Function('c', `const DEMO = c.DEMO, VPI = { note: '', sheet: '' }, S = { gs: c.gs || {} }, SV = { src: c.sv }, FB = { user: {}, role: c.role || 'owner', db: { runTransaction: f => { const now = c.cloud || (c.gs || {}).link; f({ get: () => ({ then: g => g({ exists: !!now, data: () => now }) }), set: (r, v) => { c.W.push([r, JSON.parse(JSON.stringify(v))]); c.cloud = v; } }); return { catch: () => {} }; } } }, PREF = {}, isStaff = () => FB.role === 'staff', gsCanon = x => JSON.stringify(x, (k, v) => v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort()) : v), gsSrcNorm = x => x || {}, svSrcNorm = x => x || null, svYms = () => ['2026-11', '2026-12', '2027-01'], gsRef = k => k, $ = q => (c.inp && c.inp[q] !== undefined ? { value: c.inp[q] } : null), phClose = () => {}, laterRender = () => {}, xBtn = '', GS_KEY = 'gs', toast = t => { c.T.push(t); }, openPane = p => c.T.push('판:' + p.kind), closePane = () => c.T.push('닫음'), renderPane = () => {}, render = () => {}, gsCloudSrc = o => c.CL.push(JSON.parse(JSON.stringify(o))), esc = s => String(s), todayYmd = () => '2026-12-25', lsGet = (k, d) => c.LS[k] || d, lsSet = (k, v) => { c.LS[k] = v; }, gsCan = () => c.can, svCan = gsCan, gsFiles = () => c.files, svSrcNow = () => c.sv, svWhat = () => c.camp, gsData = () => ({ tabs: c.tabs }),
      GS_SRC = [{ k: 'bteam', name: '부산 예배팀' }, { k: 'bserve', name: '부산 예배위원' }], MT_SRC = [{ k: 'mtl', name: '사역 타임라인', type: 'doc' }, { k: 'att', name: '부산 예배 출석부', type: 'att' }],
      svPickTabs = (ts, yms) => yms.map(ym => ({ ym, title: ts.find(t => t === (+ym.slice(2, 4)) + '.' + (+ym.slice(5, 7)) + '월') || '' }));
      ${LN}
${SRC}; return { LN_SRC, gsoParse, gsoNeed, gslPut, gslSave, gsoUrl, gsoNote, gsoGid, gsoOf, gsoBtn, gsoPut, gsoList, gsoLink, gsoNext, gsoShare, S, FB };`); return Object.assign(f(c), { LS, W, T, CL }); };
  const sh = (...xs) => xs.map(([title, sheetId]) => ({ properties: { title, sheetId } })), A = mk();
  sc.eq('(1225-B) 주소: 문서 · 시트 · 시트는 탭 번호까지(0 도) · 모르면 파일만 · 이상한 id 는 단추 없음', [A.gsoUrl('ab_C-1', 'doc', 3), A.gsoUrl('ab', 'sheet', 0), A.gsoUrl('ab', 'sheet', null), A.gsoUrl('a"b', 'sheet', 1), A.gsoUrl('', 'doc')],
    ['https://docs.google.com/document/d/ab_C-1/edit', 'https://docs.google.com/spreadsheets/d/ab/edit?gid=0#gid=0', 'https://docs.google.com/spreadsheets/d/ab/edit', '', '']);
  A.gsoNote('fileTeam', sh(['26년 12월 1201-2', 77], ['26년 12월 1201-1', 11])); A.gsoNote('fileSv', sh(['26.12월', 5])); A.gsoNote('fileAtt', sh(['설문지 응답 시트1', 8], ['명단', 9]), '설문지 응답 시트1');
  sc.eq('(1225-B) 그 달 탭으로: 예배팀 = 사본이 읽은 바로 그 탭 · 분당 = 그 달 탭 · 출석부 = 응답 탭 · 탭이 없는 달 · 아직 안 읽은 파일은 모름(짐작 ✗)',
    [A.gsoGid('bteam', 'fileTeam', '2026-12'), A.gsoGid('sv', 'fileSv', '2026-12'), A.gsoGid('att', 'fileAtt', '2026-12'), A.gsoGid('bteam', 'fileTeam', '2027-01'), A.gsoGid('sv', 'fileSv', '2027-01'), A.gsoGid('bserve', 'fileServe', '2026-12')], [77, 5, 8, null, null, null]);
  A.gsoNote('old', sh(['x', 1])); A.gsoNote('fileTeam', sh(['26년 12월 1201-2', 78]));
  sc.eq('(1225-B) 탭 번호는 이 기기에 지금 고른 파일 것만', Object.keys(A.LS.rota_gso_v1).sort(), ['fileAtt', 'fileSv', 'fileTeam']);
  sc.eq('(1225-B) 판 → 파일: 사역 자료 · 출석 · 섬기는 분(둘) · 부산 지금(셋) · 하루 보기는 보던 캠퍼스 · 앱 자료 · 교회 보고 · 사유 고치기에는 없음',
    [{ kind: 'mat', id: 'mtl' }, { kind: 'batt' }, { kind: 'batab' }, { kind: 'gsweek', sun: '2027-01-03' }, { kind: 'gsweek', sun: '2026-12-27', camp: 'bd' }, { kind: 'now' }, { kind: 'svday', id: '2027-01-03|1' }, { kind: 'svimp' }, { kind: 'mat', id: 'wrep' }, { kind: 'mat', id: 'att', whyEd: true }, { kind: 'visit' }, null].map(p => { const o = A.gsoOf(p); return o && o.keys.join() + ' ' + o.ym; }),
    ['mtl 2026-12', 'att 2026-12', 'att 2026-12', 'bteam,bserve 2027-01', 'sv 2026-12', 'mtl,bteam,bserve 2026-12', 'bteam 2027-01', 'sv 2026-12', null, null, null, null]);
  const X = '<div class="phead l2"><span></span><b>이름</b><button class="iconbtn modal-x" data-act="closepane"></button></div>', one = A.gsoPut(X, { kind: 'batt' }), two = A.gsoPut(X, { kind: 'gsweek', sun: '2026-12-27' });
  sc.eq('(1225-B) 단추는 닫기 바로 왼쪽 하나 · 파일 하나 = 새 창 링크 · 여럿 = 고르는 메뉴', [/class="phead gsoh l2"/.test(one), /<a class="gso" href="https:\/\/docs\.google\.com\/spreadsheets\/d\/fileAtt\/edit\?gid=8#gid=8" target="_blank" rel="noopener"[^>]*><svg.*?<\/svg><\/a><button class="iconbtn modal-x"/.test(one), (one.match(/class="gso"/g) || []).length, /<button class="gso" data-act="gso" data-gk="bteam,bserve"/.test(two), /fileTeam/.test(two)], [true, true, 1, true, false]);
  sc.eq('(1225-B) 성도 · 파일을 안 고른 화면 · 구글과 상관없는 판은 글 그대로', [mk({ can: false, role: 'serve', gs: { link: { f: { att: { id: 'fileAtt' } } } } }).gsoPut(X, { kind: 'batt' }), mk({ files: {} }).gsoPut(X, { kind: 'batt' }), A.gsoPut(X, { kind: 'visit' })], [X, X, X]);
  sc.eq('(1225-B) 고른 파일이 하나 빠지면 있는 것만(하나면 바로)', /<a class="gso" href="[^"]*fileTeam/.test(mk({ files: { bteam: { id: 'fileTeam' } } }).gsoPut(X, { kind: 'gsweek', sun: '2026-12-27' })), true);
  sc.eq('(1225-B) 배선: 넣기 전에 끼움 · 예배위원 줄 끝 · 월간 부산 표 줄 끝 · 새 디자인 줄에도 · 맨 아래 옛 원본 링크는 없앰(둘 ✗) · 다른 파일 고르기 · 다시 읽기는 그대로 · 읽을 때 탭 번호 셋 다 배움 · 계정에 쓰는 곳은 gs/link 하나',
    [/el\.innerHTML = gsoPut\(\(\{ pick: panePick/.test(HTML), /\+ gsoBtn\(vv === 'kt' && bsn/.test(HTML), /GS_VIEWS\.includes\(mview\) \? gsoBtn\(/.test(HTML), /const so = q\('\.gso', vs\); if \(so\) row\.append\(so\.cloneNode\(true\)\)/.test(HTML), /원본 · 구글/.test(HTML), /data-act="mtpick" data-id="\$\{k\}">다른 파일 고르기/.test(HTML) && /data-act="mtread" data-id="\$\{k\}"/.test(HTML), (HTML.match(/gsoNote\(f\.id, meta\.sheets/g) || []).length, (SRC.match(/\.set\(/g) || []).length, /ref = gsRef\('link'\)/.test(SRC), /saveUi|saveBook/.test(SRC)], [true, true, true, true, false, true, 4, 1, true, false]);
  // 교역자도(v. 26-1225-6) — HB 앱이 gs/link 에 옮겨 두고 교역자 앱은 그것만 읽는다
  const src = { bteam: { id: 'fileTeam', name: '비밀 이름' }, bserve: { id: 'fileServe' }, mtl: { id: 'docTl' }, att: { id: 'fileAtt' } }, all = ['bteam', 'bserve', 'mtl', 'att'];
  const O = mk({ gs: { src } }); O.gsoNote('fileTeam', sh(['26년 12월 1201-2', 77])); O.gsoNote('fileSv', sh(['26.12월', 5])); O.gsoNote('fileAtt', sh(['응답', 8]), '응답');
  O.gsoShare(all); const w0 = O.W.length; O.S.gs.link = null; O.gsoShare(['sv']); const w1 = O.W[0], doc = w1 && w1[1];
  sc.eq('(1225-B) HB 앱: 지금 것을 듣기 전엔 안 씀 · 들은 뒤 밀린 것까지 한 번에 gs/link 로 · 파일 id 와 탭 번호만(이름 ✗)', [w0, O.W.length, w1 && w1[0], doc && doc.f], [0, 1, 'link',
    { bteam: { id: 'fileTeam', g: { '2026-12': 77 } }, bserve: { id: 'fileServe', g: {} }, mtl: { id: 'docTl', g: {} }, att: { id: 'fileAtt', g: { '#': 8 } }, sv: { id: 'fileSv', g: { '2026-12': 5 } } }]);
  O.S.gs.link = O.gsoLink(doc); O.gsoShare(all.concat('sv')); const w2 = O.W.length;
  const B = mk({ gs: { src, link: O.gsoLink(doc) } }); B.gsoShare(all.concat('sv'));   // 탭 번호를 모르는 다른 기기
  sc.eq('(1225-B) 같으면 다시 안 씀 · 탭 번호를 모르는 HB 의 다른 기기도 있던 번호를 지우지 않아 안 씀(두 기기가 돌지 않음)', [w2, B.W.length], [1, 0]);
  const C = mk({ gs: { src: { ...src, att: { id: 'fileNew' } }, link: O.gsoLink({ f: { ...doc.f, bteam: { id: 'fileTeam', g: { '2026-09': 3, '2026-12': 77 } } } }) } }); C.gsoShare(all);
  sc.eq('(1225-B) 파일을 바꾸면 탭 번호는 새로 · 지난 달 번호는 걷음 · 안 부른 파일은 그대로', C.W[0] && C.W[0][1].f, { ...doc.f, att: { id: 'fileNew', g: {} } });
  const D = mk({ gs: { src, link: null }, cloud: doc }); D.gsoShare(['bteam']); const E = mk({ gs: { src, link: null }, cloud: { f: { bteam: doc.f.bteam } } }); E.gsoShare(['sv']);
  sc.eq('(1225-B) HB 의 두 기기가 거의 함께 쓰면: 계정의 지금 것에 합침 — 다른 기기가 방금 적은 파일 · 탭 번호가 남음(Codex #1580)', [D.W.length, E.W[0] && E.W[0][1].f], [0, { bteam: doc.f.bteam, sv: { id: 'fileSv', g: {} } }]);
  const T = o => mk({ can: false, role: 'staff', files: {}, sv: null, gs: { link: doc }, ...o }), t1 = T().gsoPut(X, { kind: 'batt' }), t2 = T().gsoPut(X, { kind: 'gsweek', sun: '2026-12-27' });
  sc.eq('(1225-B) 교역자: 같은 자리에 같은 단추 · 그 달 탭까지 · 여럿 = 메뉴 · 분당도 · 아직 안 왔으면 글 그대로 · 교역자 앱은 쓰지 않음', [t1 === one, /data-gk="bteam,bserve"/.test(t2), T().gsoList(['bteam', 'sv'], '2026-12').map(x => x.url), T({ gs: {} }).gsoPut(X, { kind: 'batt' }) === X, (() => { const t = T({ gs: { src, link: null } }); t.gsoShare(all); return t.W.length; })()],
    [true, true, ['https://docs.google.com/spreadsheets/d/fileTeam/edit?gid=77#gid=77', 'https://docs.google.com/spreadsheets/d/fileSv/edit?gid=5#gid=5'], true, 0]);
  sc.eq('(1225-B) 이상한 link 는 버림(id · 탭 번호 · 달)', O.gsoLink({ f: { att: { id: 'a"b' }, mtl: { id: 'ok', g: { x: 1, '#': '3', '2026-12': 4 } }, zz: { id: 'q' } } }), { f: { mtl: { id: 'ok', g: { '2026-12': 4 } } } });
  sc.eq('(1225-B) 배선: 교역자도 link 를 들음 · link 가 와도 다시 쓰지 않음(처음 한 번만) · 메뉴 단추는 교역자 · 미리보기에서 눌림 · 못 읽으면 못 들은 것으로', [/'attnames', 'link'\], own \? \['src'\]/.test(HTML), /if \(own && k === 'src' && d\.exists\) gsoShare\(/.test(HTML), /if \(own && link0\) \{ gsoShare\(\[\]\); gsoSvLoad\(\); \}/.test(HTML), /STAFF_ACTS = new Set\([^\]]*'gso'/.test(HTML), /VA_BA_VIEW = \[[^\]]*'gso'\]/.test(HTML), /if \(k !== 'link'\) S\.gs\[k\] = null/.test(HTML)], [true, true, true, true, true, true]);
  // ---- 월간 · 주간 · 부산 일정의 원본 둘(1225-C) — 열기만 · 주소는 HB 가 한 번 붙여 넣음 ----
  const U = (id, u = '') => 'https://docs.google.com/spreadsheets/' + u + 'd/' + id + '/edit?usp=sharing', wid = 'W'.repeat(30), bid = 'B'.repeat(30);
  sc.eq('(1225-C) 주소 읽기: 이름과 함께 둘 · 이름만 바뀐 차례 · 이름 없는 하나 = 넣은 칸 · 계정 번호(/u/0/) · 어느 것인지 모르면 비움 · 시트 주소가 아니면 비움',
    [A.gsoParse('예배 구성 ' + U(wid) + '\n부산 교역자 로테이션 ' + U(bid), ''), A.gsoParse('부산 교역자 로테이션\n' + U(bid) + '\n예배 구성\n' + U(wid), ''), A.gsoParse(U(bid, 'u/0/'), 'brot'), A.gsoParse(U(wid), ''), A.gsoParse('https://example.com/d/' + wid, 'wor'), A.gsoParse(null, 'wor')],
    [{ wor: wid, brot: bid }, { brot: bid, wor: wid }, { brot: bid }, {}, {}, {}]);
  const n0 = mk(), nS = mk({ can: false, role: 'staff', gs: { link: null } }), nL = mk({ can: false, role: 'serve' });
  sc.eq('(1225-C) 주소를 넣기 전: HB 에게만 단추(누르면 넣는 판) · 교역자 · 성도에게는 없음', [/<button class="gso" data-act="gso" data-gk="wor,brot"/.test(n0.gsoBtn(['wor', 'brot'], '2026-12')), n0.gsoList(['wor', 'brot'], '2026-12').every(x => x.need && !x.url), n0.gsoNeed('bteam'), nS.gsoBtn(['wor', 'brot'], '2026-12'), nL.gsoBtn(['wor', 'brot'], '2026-12')], [true, true, false, '', '']);
  const lk = { f: { wor: { id: wid, g: {} }, brot: { id: bid, g: {} } } }, sf = mk({ can: false, role: 'staff', gs: { link: lk } });
  sc.eq('(1225-C) 주소를 넣은 뒤 교역자: 둘 = 메뉴 · 부산 일정 = 바로 열기 · 성도에게는 주소가 있어도 없음', [/data-act="gso" data-gk="wor,brot"/.test(sf.gsoBtn(['wor', 'brot'], '2026-12')), sf.gsoBtn(['brot'], '2026-12').includes('href="https://docs.google.com/spreadsheets/d/' + bid + '/edit"'), mk({ can: false, role: 'serve', gs: { link: lk } }).gsoBtn(['brot'], '2026-12')], [true, true, '']);
  const g1 = mk({ gs: { src: null }, inp: { '#gsl-wor': U(wid), '#gsl-brot': '' } }); g1.gslSave();
  const g2 = mk({ gs: {} }); g2.gslPut({ wor: wid }); const g3 = mk({ gs: { src: null } }); g3.gslPut({}); const g4 = mk({ can: false, role: 'staff', gs: { src: null } }); g4.gslPut({ wor: wid });
  sc.eq('(1225-C) 저장: 고른 파일은 그대로 두고 새 주소만 더함 · 계정 것을 듣기 전 · 주소가 없을 때 · HB 가 아니면 안 씀',
    [g1.CL.length, g1.CL[0] && g1.CL[0].wor, g1.CL[0] && g1.CL[0].bteam, g1.CL[0] && g1.CL[0].att, [g2, g3, g4].map(x => x.CL.length + Object.keys(x.LS).length)], [1, { id: wid, name: '예배 구성' }, { id: 'fileTeam' }, { id: 'fileAtt' }, [0, 0, 0]]);
  const g5 = mk({ gs: { src: null } }); g5.gslPut({ wor: wid, brot: bid }); sc.eq('(1225-C) 둘 다 넣으면 판을 닫음', g5.T.includes('닫음'), true); }
{ sc.eq('(1225-C) 자리: 월간 단추 줄 끝(부산 요약은 로테이션 하나) · 주간 두 단추 오른쪽 · 부산 일정 자세히 오른쪽 — 화면마다 하나',
    [/mview === 'busan' \? \['brot'\] : \['wor', 'brot'\]/.test(HTML), /\$\{calB\}\$\{upB\}<\/span>\$\{gsoBtn\(\['wor', 'brot'\], today\.slice\(0, 7\)\)\}<\/div>/.test(HTML), /'간략히' : '자세히'\}<\/button>\$\{gsoBtn\(\['brot'\], today\.slice\(0, 7\)\)\}<\/div>/.test(HTML), (HTML.match(/gsoBtn\(\['wor', 'brot'\], today/g) || []).length], [true, true, true, 1]);
  sc.eq('(1225-C) 두 시트는 열기만: 읽는 · 고르는 길(MT_SRC · GS_SRC)에 없음 · 코드에 구글 파일 주소 ✗ · 넣는 판은 HB 만(교역자 누름 ✗)', [/k: 'wor'/.test(HTML.slice(HTML.indexOf('const MT_SRC'), HTML.indexOf('const MT_SRC') + 1200)), /spreadsheets\/d\/[\w-]{25,}/.test(HTML), /STAFF_ACTS = new Set\([^\]]*'gsl/.test(HTML)], [false, false, false]);
  sc.eq('(1225-C) 특별예배 카드 머리(단추)는 카드 폭을 다 채움 — 바깥 여백 -18px 두 쪽만큼 넓게', /html\.ndw \.card>button\.h\{width:calc\(100% \+ 36px\)\}/.test(HTML), true);
  sc.eq('(1225-C) 내보내기 · 자동 배열 제안은 코드에 없음(함수 · 단추 · 판)', ['function propose(', 'function applyProposal(', 'function exportRows(', 'function sheetTSV(', 'function paneExport(', 'function paneAuto(', 'data-act="export"', 'data-act="auto"', 'data-act="autogo"', 'data-act="expcopy"', '내보내기</button>', '>자동 배열 제안<'].filter(x => HTML.includes(x)), []); }
// (1225-D) 출석 현황 · 부산 성탄 카드 피드백 A ~ E (HB 12/25). 이름 · 자료는 모두 지어낸 것
{ const cd = {}; vm.createContext(cd); vm.runInContext(m[1] + ';this.T = { attReadResp, attModel, attView, attLane, attSpan, attSvcOf, attInfo, baLast, bxActive, addDays, ATT_C, attDropTxt, attFace, mtPack, mtUnpack };', cd); const T = cd.T;
  const E = '2026-12-27', wk = i => T.addDays(E, -7 * i), dm = d => +d.slice(5, 7) + '. ' + +d.slice(8, 10), ts = d => d.slice(0, 4) + '. ' + +d.slice(5, 7) + '. ' + +d.slice(8, 10) + ' 오후 9:00:00';
  const N = ['가람', '나린', '다온', '라온', '마루', '바다'], rows = [['타임스탬프', '예배 날짜', '작성자', '예배 이름', '출석\n인원'].concat(N)];
  const put = (d, sv, on, t) => rows.push([t || ts(d), dm(d), '하람', sv, String(on.length)].concat(N.map(n => (on.includes(n) ? 'O' : ''))));
  // 다온 = 20주 전까지 꾸준 → 특별예배에만 다시 · 라온 = 20주 전까지 꾸준, 그 뒤 없음 · 마루 = 매주 · 바다 = 특별예배 두 번뿐
  for (let i = 30; i >= 1; i--) put(wk(i), '주일 2부 대예배', ['마루'].concat(i > 20 ? ['다온', '라온'] : [], i % 2 ? ['가람'] : []));
  put('2026-12-24', '크리스마스 이브 특별예배', ['가람'], '2026. 12. 24 오후 8:00:00'); put('2026-12-24', '크리스마스 이브 특별예배', ['다온', '마루', '바다']); put('2026-12-25', '특별예배', ['마루', '바다', '나린']);
  put('2026-12-23', '수요 예배', ['가람']);
  const r = T.attReadResp(rows), md0 = T.attModel(r, {}, [], '출석부'), v = T.attView(md0), g = n => v.P.find(x => x.n === n), M0 = JSON.parse(JSON.stringify(md0));
  sc.eq("(1225-D ①) 특별예배 = 날짜마다 따로(한 주에 둘 · 늦게 적은 줄) · 네 예배 · 수요는 그대로 · 사람마다 온 날만 글로(없으면 칸 ✗) · 마지막 기록도 특별예배",
    [md0.x, N.map(n => (md0.ppl.find(p => p.n === n).x || '-')), md0.other, md0.lastD, md0.lastSvc, md0.held.slice(-2), ['성탄 특별예배', '금요 예배', '수요 예배'].map(x => (T.attSvcOf(x) || {}).k || '')],
    [['2026-12-24', '2026-12-25'], ['-', '01', '10', '-', '11', '11'], 1, '2026-12-25', 'X', '40', ['X', 'F', '']]);
  sc.eq('(1225-D ①) 특별예배에 오신 분은 오신 것 — 마지막 온 날 = 그 특별예배 날 · 안 오신 기간 0 · 이번 주 오신 분에 들어감 · 오래 안 오시는 분에서 빠짐',
    [g('다온').lastW, g('다온').gap, v.now, v.long.map(x => x.n), g('다온').rk12, g('다온').xn, g('마루').lastW], ['2026-12-25'.replace('25', '24'), 0, 4, ['라온'], 1, 1, '2026-12-25']);
  sc.eq('(1225-D ①) 특별예배에 안 오신 것은 아무 데도 안 셈 — 안 오신 기간 · 연속 빠짐 · 꾸준 · 저녁 · 많은 순의 기준 주 수가 특별예배를 안 적었을 때와 같음',
    (() => { const q = rows.filter(x => !/특별/.test(x[3])), v2 = T.attView(T.attModel(T.attReadResp(q), {}, [], '')), p = (w, n) => { const x = w.P.find(y => y.n === n); return [x.gap, x.missed, x.e8, x.he8, x.steady]; };
      return [p(v, '라온'), p(v2, '라온'), p(v, '가람').slice(0, 4), p(v2, '가람').slice(0, 4), v.rank.h, g('마루').rk12 <= v.rank.h, g('마루').e8]; })(), [[20, 20, 0, 0, false], [20, 20, 0, 0, false], [0, 0, 0, 0], [0, 0, 0, 0], 11, true, 0]);
  const grid = n => v.rank.rows.filter(z => z.c.some(c => c.some(x => x.n === n))).map(z => z.l)[0];
  sc.eq("(1225-D ①) 많은 순 격자: 특별예배에만 오신 분은 '안 오심' 이 아니라 '가끔'(특별이 든 12주면 줄 글도 '주일 · 특별') · 한 번도 안 오신 분만 '안 오심'", [grid('다온'), grid('라온'), v.rank.x, /주일\$\{R\.x \? ' · 특별' : ''\}/.test(HTML)], ['가끔', '안 오심', true, true]);
  sc.eq('(1225-D ①) 출석 기록 알약의 마지막 온 날 · 오래 기록 없는 분 판단에도 특별예배 · 그날 자신은 안 셈', [T.baLast(M0, [], '2026-12-26')[' 다온'.trim()], T.baLast(M0, [], '2026-12-25')['다온'], T.baLast(M0, [], '2026-12-24')['다온'], T.bxActive(M0, 4).has('다온'), T.bxActive(M0, 4).has('라온')],
    ['2026-12-24', '2026-12-24', wk(21), true, false]);
  const old = JSON.parse(JSON.stringify(md0)); delete old.x; old.ppl.forEach(p => delete p.x);
  sc.eq("(1225-D ①) 옛 사본(특별 칸 없음)도 그대로 열림 · 다시 읽을 것으로 봄(한 시간을 안 기다림) · 출석을 적거나 되돌리면 사본도 바로 다시 읽음", [T.attView(old).spec, T.attView(old).P.find(x => x.n === '다온').gap, /x\.type === 'att' && x\.k in S\.gs && S\.gs\[x\.k\] && !Array\.isArray\(S\.gs\[x\.k\]\.m\.x\)/.test(HTML), (HTML.match(/attReread\(\);/g) || []).length], [[], 20, true, 2]);
  // ③ 예배 하나 자세히
  put('2026-12-04', '금요 예배', ['가람', '마루']); put('2026-12-18', '금요 예배', []);
  const v3 = T.attView(T.attModel(T.attReadResp(rows), {}, [], '')), F = T.attLane(v3, 'F'), L2 = T.attLane(v3, '2'), X = T.attLane(v3, 'X'), lane2 = v3.lanes.find(x => x.k === '2');
  sc.eq('(1225-D ③) 예배 자세히: 금요는 금요일 날짜 · 처음 기록부터 · 기록 없는 주는 null(0명과 다름) · 처음 고를 칸 = 마지막 기록 · 기록 없는 예배는 없음',
    [F.cols.map(c => c.d.slice(5) + ':' + c.n), F.at, F.top.d, T.attLane(v3, 'L'), T.attLane(v3, '1')], [['12-04:2', '12-11:null', '12-18:0', '12-25:null'], 2, '2026-12-04', null, null]);
  sc.eq('(1225-D ③) 26주 · 평균은 요약 칸과 같은 값 · 그날 오신 분은 가나다 · 특별은 날짜마다', [L2.cols.length, L2.avg === lane2.avg && L2.avg != null, L2.cols[L2.at].d, L2.cols[L2.at].names, X.cols.map(c => c.d + ' ' + c.names.join('')), X.avg], [26, true, wk(1), ['가람', '마루'], ['2026-12-24 다온마루바다', '2026-12-25 나린마루바다'], null]);
  const pa = HTML.slice(HTML.indexOf('function paneAtt('), HTML.indexOf('function attPerson('));
  sc.eq('(1225-D ③) 화면: 칸은 단추(기록이 있을 때) · 작은 막대는 그대로 · 같은 판이 바뀌고 × 는 온 길로(자세히에서 연 사람 → 자세히) · 날짜를 눌러도 다시 그리지 않음 · 막대 폭 46px 넘게 · 이름 44px',
    [/tg = go \? 'button' : 'div'/.test(pa) && /attSpark\(L\.v\)/.test(pa), /data-act="attwk"/.test(pa), !/renderPane/.test(pa.slice(pa.indexOf('function attWkPick('))), /inSv \? Q\.svTop : Q\.top/.test(HTML), /minmax\(46px,1fr\)/.test(HTML), /\.atlwn button\{[^}]*min-height:44px/.test(HTML), /기록<br>없음/.test(pa)], [true, true, true, true, true, true, true]);
  // ② · ④
  sc.eq("(1225-D ②) 부산 출석부 제목 옆 그림 없음(왼쪽 둥근 단추는 그대로)", [/batab: \['batt'/.test(HTML), /const P = S\.pane, view = P\.view, head = sub => `<div class="phead">\$\{baBackBtn\(\)\}<b>부산 출석부/.test(HTML)], [false, true]);
  sc.eq("(1225-D ④) 안 오신 기간은 어디서나 attSpan 한 곳 — 'n주째' · 'n주 안 오심' 을 따로 적지 않음 · 범위 글 2주~1달 반 · 점 그림 눈금은 달", [/x\.gap\}주|x\.gap \+ '주/.test(HTML), T.attDropTxt(), /Math\.round\(a \/ ATT_WM\) \+ '달'/.test(HTML), /5주가 넘으면 반 달 단위/.test(T.attInfo(v).s1)], [false, '2주~1달 반', true, true]);
  // ⑤ 시트의 특별예배 판 — 실제 2026-12 탭 꼴(이름 · 옆 표 · 합친 '분당 중계' · 날짜 오타 12/31)로 지어낸 것
  const ce = {}; vm.createContext(ce); vm.runInContext(m[1] + ';this.G = { gsReadTeam, gsReadServe, gsJoin, gsPack, gsUnpack, gsOld, gsStale, gsWeek, gsWeekTable, gsWeekPeople, gsMine, gsCount, gsModes, gsMonthTeam, gsMonthServe, gsPeople, gsEvMap, gsSpecLines, gsSpDate, gsSum, nowSvc, nowSvcOf, normBook, GS_READ_V };', ce); const G = ce.G;
  const sheet = () => { const v = [], mg = []; return { v, mg, set: (r, c, x) => { while (v.length <= r) v.push([]); while (v[r].length < c) v[r].push(''); v[r][c] = x; } }; };
  const team = (typo) => { const t = sheet(), R = ['예배 인도', '싱어 1', '음향 & 중계', '교역자']; t.set(0, 0, '주  일  예  배'); t.set(1, 1, '12/20'); t.set(1, 2, '12/27'); t.set(2, 1, '2부'); t.set(2, 2, '2부'); R.forEach((x, i) => { t.set(3 + i, 0, x); t.set(3 + i, 1, '갑' + i); t.set(3 + i, 2, '을' + i); });
    t.set(9, 0, '금 요 예 배'); ['어웨이크', '워십나잇'].forEach((x, i) => t.set(9, 1 + i, x)); t.set(10, 1, '12/4'); t.set(10, 2, '12/25'); R.forEach((x, i) => { t.set(11 + i, 0, x); t.set(11 + i, 1, '병' + i); }); t.set(11, 2, '분당 중계'); t.mg.push({ startRowIndex: 11, endRowIndex: 15, startColumnIndex: 2, endColumnIndex: 3 });
    ['크리스마스\n이브예배 (목 저녁)', '크리스마스\n오전예배 (금)', '송구영신 (목)'].forEach((x, i) => t.set(9, 4 + i, x)); ['12/24', typo ? '12/31' : '12/25', '12/31'].forEach((x, i) => t.set(10, 4 + i, x)); R.forEach((x, i) => { t.set(11 + i, 3, x); t.set(11 + i, 4, '정' + i); t.set(11 + i, 6, '무' + i); });
    t.set(11, 5, '분당 중계'); t.mg.push({ startRowIndex: 11, endRowIndex: 13, startColumnIndex: 5, endColumnIndex: 6 }); t.set(13, 5, '기음'); t.set(9, 8, '예배팀 청소(토요일)'); t.set(10, 9, '12/5'); return t; };
  const serve = () => { const t = sheet(); ['주일', '구분', '1부 예배', '2부 예배'].forEach((x, i) => t.set(1, i, x)); t.set(2, 0, '12/27'); t.set(2, 1, '안내위원'); t.set(2, 3, '경일'); t.set(1, 6, '헌금 위원'); t.set(2, 5, '금요예배'); t.set(3, 5, '12/4'); t.set(3, 6, '신일'); t.set(4, 5, '12/25'); t.set(4, 6, '신이');
    [['크리스마스 이브 예배\n(목 저녁)', '12/24', '임일'], ['크리스마스 \n전 성도 연합예배', '12/25', '임이'], ['송구영신 예배', '12/31', '임삼']].forEach(([n, d, w], i) => { const r = 6 + i * 2; t.set(r, 5, n); t.set(r, 6, '안내위원'); t.set(r, 7, w); t.set(r + 1, 5, d); t.set(r + 1, 6, '헌금위원'); t.set(r + 1, 7, '계' + i + ', 자' + i); }); t.set(13, 5, '안내 글은 읽지 않음'); return t; };
  const tt = team(true), ss = serve(), rt = G.gsReadTeam(tt.v, tt.mg, '2026-12'), rs = G.gsReadServe(ss.v, ss.mg, '2026-12');
  sc.eq('(1225-D ⑤) 예배팀 시트: 금요 판 오른쪽 특별예배 판을 읽음(빈 칸 너머 · 줄바꿈 이름 · 요일 글 걷음) · 금요 판 · 청소 표는 그대로 · 합친 분당 중계', [rt.sp.map(e => e.date + ' ' + e.name + (e.relay ? ' 중계' : '')), rt.sp[0].cells['예배인도'], rt.sp[1].rl, rt.sp[1].cells, rt.fri.map(e => e.date), rt.roles.sp.length],
    [['2026-12-24 크리스마스 이브예배', '2026-12-25 크리스마스 오전예배 중계', '2026-12-31 송구영신'], ['정0'], ['예배인도', '싱어1'], { '음향&중계': ['기음'] }, ['2026-12-04', '2026-12-25'], 4]);
  sc.eq("(1225-D ⑤) 시트 날짜 오타(성탄 오전 (금) 에 12/31) — 이름표의 요일 · 성탄 날로 12/25 로 읽고 알림 · 맞게 고치면 알림 없음", [rt.warn, G.gsReadTeam(team(false).v, team(false).mg, '2026-12').warn], [["'크리스마스 오전예배' 시트 날짜 12/31(목) 를 12/25(금) 로 읽었습니다"], []]);
  const sd = (n, d) => { const x = G.gsSpDate(n, d); return x.date.slice(5) + (x.warn ? '!' : ''); };
  sc.eq('(1225-D ⑤) 날짜와 이름이 안 맞아 알 수 없으면 붙이지 않고 알림 — 요일도 이름 날도 어긋남 · 요일 글 없이 다른 특별예배 날 · 요일은 맞는데 다른 특별예배 날 / 그대로: 콘서트 12/19 · 이름 모르는 예배',
    [sd('크리스마스 예배 (월)', '2026-12-31'), sd('성탄 예배', '2026-12-31'), sd('성탄 예배 (목)', '2026-12-31'), sd('크리스마스 콘서트 (토)', '2026-12-19'), sd('크리스마스 콘서트', '2026-12-19'), sd('새해 예배', '2026-12-30'), sd('송구영신 (목)', '2026-12-31')], ['!', '!', '!', '12-19', '12-19', '12-30', '12-31']);
  sc.eq('(1225-D ⑤) 예배위원 시트: 금요 줄 아래 특별예배(이름 줄 + 날짜 줄 · 안내 · 헌금) · 금요 줄은 그대로 · 아래 안내 글은 안 읽음', [rs.sp.map(e => [e.date, e.name, e.cells['안내'], e.cells['헌금']]), rs.fri.length, rs.warn],
    [[['2026-12-24', '크리스마스 이브 예배', ['임일'], ['계0', '자0']], ['2026-12-25', '크리스마스 전 성도 연합예배', ['임이'], ['계1', '자1']], ['2026-12-31', '송구영신 예배', ['임삼'], ['계2', '자2']]], 2, []]);
  const pk = (x, ym) => G.gsUnpack(J(G.gsPack({ tabs: [], parts: [], joined: G.gsJoin([Object.assign({ ym }, x)]) }, 5))), T5 = pk(rt, '2026-12'), V5 = pk(rs, '2026-12'), W5 = G.gsWeek(T5, V5, '2026-12-27');
  const nos = G.gsPack({ tabs: [], parts: [], joined: { sun: [], fri: [], roles: { sun: [], fri: [] } } }, 5);
  sc.eq('(1225-D ⑤) 사본: 특별예배까지 돌아옴 · 없는 달은 칸도 없음(지문 예전 그대로) · 옛 규칙 사본은 다시 읽을 것 · 두 달 탭에 다 있으면 그 달 탭', [T5.joined.sp.length, G.gsCount(T5.joined), 'sp' in nos, 'sp' in nos.roles, G.gsOld(T5), G.gsOld({ at: 1 }), G.gsOld(null),
    G.gsJoin([{ ym: '2027-01', sp: [{ date: '2026-12-31', name: '송구영신 예배', cells: { a: ['다음달'] } }] }, { ym: '2026-12', sp: [{ date: '2026-12-31', name: '송구영신', cells: { a: ['그달'] } }] }]).sp.map(e => e.cells.a[0])], [3, '주일 2 · 금요 2 · 특별 3', false, false, false, true, false, ['그달']]);
  sc.eq('(1225-D ⑤) 한 주로 모음: 두 시트 이름이 달라도 그 날 하나씩이면 한 예배 · 차례 = 24일 → 25일 특별 → 25일 금요 → 주일 · 표 · 사람별에도', [W5.map(x => x.label + ':' + (x.team ? 1 : 0) + (x.serve ? 1 : 0)), G.gsWeekTable(T5, V5, '2026-12-27').cols.map(c => c.sub), G.gsWeekPeople(T5, V5, '2026-12-27').find(p => p.name === '임이').parts],
    [['크리스마스 이브예배:11', '크리스마스 오전예배:11', '워십나잇:11', '1부:01', '2부:11'], ['12/24 목', '12/25 금', '12/25 금', '주일', '주일'], [{ whats: ['크리스마스 오전예배'], roles: ['안내'] }]]);
  { const tp = p => G.gsWeekTable(T5, V5, '2026-12-27', p), all = tp(), sp = tp('sp'), rg = tp('reg');
    sc.eq('(1225-D ⑥) 특별예배가 있는 주는 표 둘: 특별예배만 · 나머지만, 합치면 한 표의 예배 그대로 · 그 표에 이름이 없는 줄은 빠짐 · 보통 주는 한 표 그대로', [sp.cols.map(c => c.side).every(x => x === 'sp'), rg.cols.some(c => c.side === 'sp'), JSON.stringify(sp.cols.concat(rg.cols)) === JSON.stringify(all.cols), [sp, rg].every(t => t.groups.every(g => g.rows.every(r => r.cells.length === t.cols.length && r.cells.some(c => c.length)))), /spW \? \['sp', 'reg'\]\.map/.test(HTML), /\.gswt td span\{display:block;white-space:nowrap\}/.test(HTML)], [true, false, true, true, true, true]); }
  const vv = (id, date, days, evs) => ({ id, date, days, who: [], evs, at: 1 }), bk = { visits: [vv('v24', '2026-12-24', '목', [{ d: '2026-12-24', t: '20:00', n: '크리스마스 이브 예배' }]), vv('v25', '2026-12-25', '금', [{ d: '2026-12-25', t: '', n: '크리스마스 워십나잇 중계' }, { d: '2026-12-25', t: '11:00', n: '크리스마스 전 성도 연합예배 중계' }]), vv('v27', '2026-12-26', '토일', []), vv('v31', '2026-12-31', '목', [])] };
  const SL = id => G.gsSpecLines(bk, bk.visits.find(v => v.id === id), T5, V5).map(x => [x.id, x.sun, x.label, x.text]);
  sc.eq('(1225-D ⑤) 주간 카드에 붙는 줄 — 24일 · 25일(특별 + 워십나잇, 이름으로 짝) · 토 · 주일 일정에는 없음 · 더한 예배가 없어도 그 날 머물면(송구영신)', [SL('v24'), SL('v25'), SL('v27'), SL('v31')],
    [[['sp|2026-12-24|크리스마스이브', '2026-12-27', '크리스마스 이브예배', '예배 인도 정0 · 안내 임일 · 헌금 계0 자0']],
     [['sp|2026-12-25|크리스마스오전', '2026-12-27', '크리스마스 오전예배', '분당 중계 · 음향 기음 · 안내 임이 · 헌금 계1 자1'], ['fri|2026-12-25|', '2026-12-27', '워십나잇', '분당 중계 · 헌금 신이']], [],
     [['sp|2026-12-31|송구영신', '2027-01-03', '송구영신', '예배 인도 무0 · 안내 임삼 · 헌금 계2 자2']]]);
  const wk1 = [{ side: 'sp', date: '2026-12-25', name: '성탄 1부', names: ['성탄 1부'] }, { side: 'sp', date: '2026-12-25', name: '성탄 2부', names: ['성탄 2부'] }], mp = evs => G.gsEvMap(evs.map(n => ({ d: '2026-12-25', n })), wk1).map(x => x && x.name);
  sc.eq('(1225-D ⑤) 짝이 하나로 정해지지 않으면 잇지 않음(짐작 ✗) · 이름이 같으면 그것끼리 · 남은 하나씩은 짝', [mp(['성탄 예배']), mp(['성탄 2부 예배', '성탄 1부 예배']), mp(['성탄 2부 예배', '가족 예배']), mp(['가족 예배', '연합 예배'])], [[null], ['성탄 2부', '성탄 1부'], ['성탄 2부', '성탄 1부'], [null, null]]);
  sc.eq('(1225-D ⑤) 지금 화면: 특별예배 시작 시각은 부산 일정에 적은 때로(없으면 치지 않음) · 금요 · 주일은 예전 시각 그대로', [(G.nowSvc(W5, '2026-12-24', '19:30', bk.visits[0].evs) || {}).label, G.nowSvc(W5, '2026-12-24', '19:30'), (G.nowSvc(W5, '2026-12-25', '11:20', bk.visits[1].evs) || {}).label, (G.nowSvc(W5, '2026-12-25', '19:40', bk.visits[1].evs) || {}).label, (G.nowSvc(W5, '2026-12-27', '10:30') || {}).k],
    ['크리스마스 이브예배', null, '크리스마스 오전예배', '금요 워십나잇', '2']);
  sc.eq("(1225-D ⑤) 월간 '특별' 알약(있는 달만) · 예배 이름이 열 머리에 · 내 일정 · 사람별 횟수에도", [G.gsModes(T5, '2026-12'), G.gsModes(T5, '2026-11'), G.gsMonthTeam(T5, '2026-12', 'sp').cols.map(c => c.name), G.gsMonthServe(V5, '2026-12', 'sp').rows.length, G.gsMine(T5, V5, ['정0'], '2026-12-01', '2026-12-31'), G.gsPeople(T5, V5, '2026-12').find(p => p.name === '임이').n],
    [['2', 'fri', 'sp'], [], ['크리스마스 이브예배', '크리스마스 오전예배', '송구영신'], 3, [{ date: '2026-12-24', sun: '2026-12-27', items: [{ whats: ['크리스마스 이브예배'], roles: ['예배 인도'] }] }], 1]);
  const two = (...a) => ({ joined: { sun: [], fri: [], roles: { sun: [], fri: [], sp: [{ k: '안내', label: '안내' }] }, sp: a.map(n => ({ date: '2026-12-25', name: n, cells: { 안내: ['가람'] } })) } }), cn = (t, v) => G.gsPeople(t, v, '2026-12')[0].n;
  sc.eq('(1225-D ⑤) 사람별 횟수: 같은 날 다른 특별예배 둘은 두 번 · 두 시트에 적힌 같은 예배는 이름이 달라도 한 번 (Codex #1584)', [cn(null, two('성탄 1부', '성탄 2부')), cn(two('크리스마스 오전예배'), two('전 성도 연합예배')), cn(two('성탄 1부', '성탄 2부'), two('성탄 2부 예배', '성탄 1부 예배'))], [2, 1, 2]);
  sc.eq('(1225-D ⑤) 화면: 주간 카드 · 예배 섬김 칸 · 달력 주 줄이 같은 gsLines 하나 · 지금 탭 특별예배도 시트와 짝 · 옛 규칙 사본은 앱을 열 때 바로 다시 읽음 · 시트에는 쓰지 않음',
    [/function gsSumSpan\(v\) \{ const L = gsLines\(v\)/.test(HTML), /function gsSumLine\(v\) \{ return gsLines\(v\)/.test(HTML), /e\.k === 'bsX' \? gsEvMap\(evs, wk\)/.test(HTML), /gsStale\(S\.gs\[x\.k\], now\) \|\| gsOld\(S\.gs\[x\.k\]\)/.test(HTML), /set\(\{ at: doc\.at, rv: doc\.rv \}, \{ merge: true \}\)/.test(HTML)], [true, true, true, true, true]);
}
// 1226-2 (HB 12/26) 부산 간략히 줄을 누르면 생기는 물감 판(NX ink)이 펴고 접히며 움직이는 그 줄을 따라간다 — 예전엔 누른 순간 자리에 붙박여 다른 줄에 걸쳤다
sc.eq('(1226-2) 물감 판은 다시 그려진 같은 줄(일정 id)을 매 장면 따라감 · 누름 처리는 그 따라갈 줄을 넘김',
  [/function ink\(e, x, y, c, a = \.2, d = T\.f, trk\)/.test(HTML), /if \(trk\) \{ const dx = r\.left - x, dy = r\.top - y;[^\n]*requestAnimationFrame\(step\)/.test(HTML), /const trackOf = b => \{ const v = b\.matches\('\.vrow\[data-visit\]'\) && b\.dataset\.visit; if \(v\) return \(\) => q\(`#panel \.vrow\[data-visit="\$\{esc\(v\)\}"\]`\)/.test(HTML), /ink\(b, x, y, hue\(b\), small\(r\) \? \.24 : \.15, small\(r\) \? T\.l : T\.f, trackOf\(b\)\)/.test(HTML)],
  [true, true, true, true]);
// 1227-1 (HB 12/27) 카톡 글 화면 — 본문을 가져온 Monday 아이템으로 바로 가는 링크(서버 /verses 의 u). 옛 서버는 u 가 없어 보드 주소로 대신
{ const U = 'https://example-church.monday.com/boards/6353654594/pulses/77', vs = A.ktVerses([{ d: '2026-11-29', k: 'sun', bu: [], n: 'a', v: 'Matt. 9:9-13', u: U }, { d: '2026-11-29', k: 'll', v: 'x', u: 'https://evil.example.com/x' }, { d: '2026-11-29', k: 'fri', v: 'y' }]);
  sc.eq('(1227-1) 본문 목록은 Monday 주소만 받는다(아닌 것 · 없는 것은 빈 글) · 본문 찾기가 주소를 함께 돌려줌',
    [vs.map(x => x.u), A.ktMonVerse(vs, { side: 'sun', svc: '2', date: '2026-11-29' }, '2026-11-29').u, A.ktMonVerse(vs, { side: 'sun', svc: 'LL', date: '2026-11-29' }, '2026-11-29').u],
    [[U, '', ''], U, '']);
  sc.eq('(1227-1) 판에 링크 칸(kt-vl)이 있고 다시 그릴 때(ktLive)도 함께 바뀜 · 아이템 주소가 없으면 계정 주소 + 보드 번호로',
    [/id="kt-vl">\$\{ktVerseLinksHtml\(v0\)\}/.test(HTML), /vl\.innerHTML = ktVerseLinksHtml\(v0\)/.test(HTML), /const VERSE_BOARD = '6353654594'/.test(HTML), /v\.u \|\| \(org \? org \+ '\/boards\/' \+ VERSE_BOARD : ''\)/.test(HTML)],
    [true, true, true, true]); }
// 1229-1 (HB 12/29) 삭제 확인은 사진 보기 위 · 날짜 칸은 고른 날짜 유지(기본 다음 빈 주일) · 마우스 기기 달력 그림 하나만
sc.eq('(1229-1) 확인 판 z-index 가 사진 보기(60) 위 · 날짜 칸 값 보존 · 챙길 것 열린 채 단추 클릭 진행 · 마우스 기기 왼쪽 달력 그림 없음',
  [/\.askbg\{[^}]*z-index:61\}/.test(HTML), /\.ask\{[^}]*z-index:62;/.test(HTML), /value="\$\{S\.nvDate \|\| nextFreeSunday\(\)\}"/.test(HTML), /e\.target\.id === 'nv-date'\) S\.nvDate = e\.target\.value/.test(HTML), /t\.closest\('button,input,select,textarea,a,\[data-act\]'\)\) \{ alSet\(false\); return; \}/.test(HTML), /@media \(hover:hover\) and \(pointer:fine\)\{\.inp\[type=date\]\{background-image:none/.test(HTML)],
  [true, true, true, true, true, true]);
// 27-0102-1 (HB 1/2) 내 부산 예약 사진 — 부산 탭은 맨 위 사진, 다른 탭은 띠
{ const im = n => 'img' + String(n).padStart(4, '0');
  const mk = (o) => A.normBook(Object.assign({ people: [{ id: 'pa', name: '가온', roles: ['busan'] }, { id: 'pb', name: '나래', roles: ['busan'] }],
    visits: [{ id: 'v|2027-01-10', who: ['pa', 'pb'], days: '토일', travel: [{ dir: 'down', mode: 'KTX', time: '토 10:00' }, { dir: 'down', mode: '버스', time: '토 08:00', who: '나래' }, { dir: 'up', mode: 'KTX', time: '일 19:10' }],
      stay: [{ kind: 'hotel', name: '취소 호텔', status: 'cancel', imgs: [im(9)] }, { kind: 'hotel', name: '호텔 남', for: '남', imgs: [im(1)] }, { kind: 'hotel', name: '호텔 여', for: '여', imgs: [im(2)] }] },
      { id: 'v|2027-01-24', who: ['pa'], days: '토일', stay: [{ kind: 'hotel', name: '다음 호텔', imgs: [im(8)] }] }],
    gend: [{ id: 'g|pb', s: 'f' }], trva: [{ id: 'ta|2027-01-10', a: [{ dir: 'down', mode: '자차', time: '토 12:00' }] }],
    trvi: [{ id: 'ti|2027-01-10', p: [{ d: 'down', s: '1', k: '자차|토 12:00', imgs: [im(5)] }, { d: 'down', s: '0', k: 'KTX|토 10:00', imgs: [im(3)] }, { d: 'down', s: 'w1', k: '버스|토 08:00', imgs: [im(4)] }] }] }, o || {}));
  const bk = mk(), f = (p, d) => { const T = A.myTripPics(bk, p, d); return T && [T.id, T.on, T.slots.map(x => x.g + ':' + x.name + ':' + x.pics.map(q => +q.id.slice(3)).join('')).join(' ')]; };
  sc.eq('(27-0102-1) 내려가는 편 → 숙소(취소 뺌) → 올라오는 편 · 사진 있는 칸만 · 내 것 먼저(따로 가는 줄 · 여자 숙소) · 예비는 맨 뒤',
    [f('pa', '2027-01-09'), f('pb', '2027-01-09')], [['v|2027-01-10', true, 'down:KTX 10:00:345 stay:호텔 남:12'], ['v|2027-01-10', true, 'down:버스 08:00:435 stay:호텔 여:21']]);
  sc.eq('(27-0102-1) 때: 7일 전부터 · 머무는 날만 on · 끝나면 다음 일정으로 · 나를 모르거나 사진이 없으면 없음',
    [f('pa', '2027-01-01'), f('pa', '2027-01-02')[1], f('pa', '2027-01-10')[1], f('pa', '2027-01-11'), f('pa', '2027-01-17')[0], f('', '2027-01-09'), f('pz', '2027-01-09'), A.myTripPics(mk({ trvi: [], visits: [{ id: 'v|2027-01-10', who: ['pa'], days: '토일' }] }), 'pa', '2027-01-09')],
    [null, false, true, null, 'v|2027-01-24', null, null, null]);
  // 27-0102-2 — 금 · 토만 머무는 일정의 대표 날(주일)은 머무는 날이 아니다
  const ft = (days, evs) => mk({ trva: [], trvi: [], visits: [{ id: 'v|2027-01-10', who: ['pa'], days, evs, stay: [{ kind: 'hotel', name: '호텔', imgs: [im(1)] }] }, { id: 'v|2027-01-17', who: ['pa'], days: '토일', stay: [{ kind: 'hotel', name: '다음 호텔', imgs: [im(8)] }] }] });
  const on = (b, d) => { const T = A.myTripPics(b, 'pa', d); return T && [T.id.slice(2), T.to.slice(5), T.on]; };
  sc.eq('(27-0102-2) 금 · 토만 머물면 토요일까지만 — 주일엔 내리고 다음 일정으로 · 주일까지면 그대로 · 주일에 더한 예배가 있으면 주일까지',
    [on(ft('금토'), '2027-01-09'), on(ft('금토'), '2027-01-10'), on(ft('금토일'), '2027-01-10'), on(ft('금토', [{ d: '2027-01-10', n: '특별예배' }]), '2027-01-10')],
    [['2027-01-10', '01-09', true], ['2027-01-17', '01-17', false], ['2027-01-10', '01-10', true], ['2027-01-10', '01-10', true]]);
  sc.eq('(27-0102-1) 화면: 부산 탭 맨 위 = 사진 · 다른 탭 = 띠(한 화면에 하나) · 교역자도 누름 · 성도 ✗ · 여기서 연 사진은 빼기 단추 없음',
    [/<div id="bstop">\$\{mytpCard\(\)\}/.test(HTML), /function mytpBand\(\) \{ if \(PREF\.tab === 'busan'\) return '';/.test(HTML), /const STAFF_ACTS = new Set\([^\n]*'mytp', 'pvg',/.test(HTML), /function mytpOf\(\)[^\n]*isServe\(\) \? null/.test(HTML), /findIndex\(p => p\.g === g\)\), false, '', ps\)/.test(HTML)], [true, true, true, true, true]); }
sc.done();
