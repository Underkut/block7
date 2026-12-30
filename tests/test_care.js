// 심방 노트(care/index.html) 핵심 규칙 — 화면 없이 도는 덩어리(<script id="care-core">)를 떼어 시험한다.
// 시트 · 폼은 HB 의 실제 자료 모양을 본떴지만 **이름 · 내용은 모두 지어낸 것**이다 (공개 저장소).
//
// 지키는 것:
//  ① 열은 순서가 아니라 머리글 이름으로 찾는다 — 폼이 질문을 끼워 넣어 열이 밀려도 같은 칸을 읽는다
//  ② 응답 탭은 이름('Form Responses 1')이 아니라 머리글로 찾는다
//  ③ 날짜 — 폼의 '연도 없는' 날짜("10/31")는 타임스탬프의 해 · 해를 넘긴 기록은 지난해 · 시트 날짜 숫자 · 앱이 적은 심방일이 먼저
//  ④ 여럿 고르기 — 쉼표가 든 선택지('카톡, 문자')를 쪼개지 않는다 · 모르는 글은 기타로
//  ⑤ 앱 열 · 새 탭 계획 — 있는 것은 건너뛰고 마지막 머리글 뒤에 붙인다 · 칸이 모자라면 늘린다 · 열 글자(A · Z · AA)
//  ⑥ 폼 읽기 — 하나/여럿 · 기타 · 날짜(연도 없음) · 시트 머리글과 비교
//  ⑦ C0 쓰기 시험은 10줄 이하(사본)에만 · 폼 줄이 앱 줄을 건드렸으면 잡아낸다 · 기록ID 붙이기는 상한까지만
//  ⑩ C1 열람 — 줄 → 기록 · 보관(지우지 않고 감춤) · 필터(속성 안 '또는', 속성끼리 '그리고') · 성도 · 주 · 달 · 대시보드 셈
//  ⑪ 기기끼리 설정 맞추기 — 고른 시트 · 폼 · 보관 기준만 계정에(users/{uid}/data/care), 나중에 고친 쪽을 따른다 · 심방 내용 · 시험 상태는 안 올린다
//  ⑫ C2 쓰기 — 새 줄은 이름으로 찾은 칸에만 · 안 바꾼 기록을 저장하면 칸이 하나도 안 바뀐다 · 바뀐 칸만 · 그사이 시트에서 고친 칸은 잡는다 · 같은 기록ID 가 둘이면 쓰지 않는다
//  ⑬ 할 일 체크('액션' 탭) · 덧붙임 탭
//  ⑮ (1109-T) 나눈 이야기 주제 칸 — 시트 한 칸 글 ↔ 칸 · 옛 글 · 폼 글은 그대로 메모 · 기록 태그 = 칸 태그 ∪ 직접 고른 것 · 안 바꾸면 칸이 안 바뀐다
//  ⑭ 지우기 → 휴지통 — 원래 줄을 {머리글: 값} 으로 통째로 · 되살리면 지금 머리글 자리에 · 그사이 열이 밀려도 · 없는 칸은 알린다
//  ⑯ 속성 · 폼 맞추기 — 처음엔 폼 선택지를 탭으로 · 폼에서 새로 → 앱에 · 앱에서 새로 → 폼에 · 폼에서 뺌 → 앱에서 숨김 · 앱에서 숨김 → 폼에서 뺌(상한) · 한 번 맞추면 다시 맞춰도 할 일 없음
//  ㉟ (1112-M) 한 심방에 여러 이름 — 이름 칸 쉼표 · 셀 표시('이름 셀') · 사람별 내용('◆ 이름' 줄) · 성도 모음 · 제목 · 셀 명단 찾기 · 안 바꾸면 칸이 안 바뀐다
//  ㉞ (1110-Q) 다음 심방 질문 — 플라우드 붙여넣기 → 체크리스트 · 시트 칸 글 '[ ] / [x]' · 탭 한 줄 = 기록 하나 · BLOCK7 쪽지에 하위 항목(안 물어본 것만)
//  ⑱ 할 일 → BLOCK7 할일 — 보낼 글은 종류 · 이름뿐 · 쪽지 모양(BLOCK7 받기와 같은 꼴, sec 비움) · 빈 글 · 틀린 날짜는 안 보냄 · 보낸 날은 'BLOCK7 할일' 칸에만
//  ⑲ 기록도 '심방' 캘린더에 — 2026-10-01 부터 · ✓ 하루 종일 · 계획에서 온 기록은 건너뜀 · 날짜 · 이름은 시트가 이김 · 지운 기록의 일정은 지움(상한 · 우리 표식만 · 시트를 못 읽었으면 안 지움) · 여벌
//  ⑰ 계획 · '심방' 캘린더 — 계획 줄 읽기 · 일정 모양(제목은 이름만 + 앞뒤 글자, 표식만) · 캘린더에서 옮김 → 계획 따라감 · 지움 → 취소됨 · 만들다 끊긴 일정 이어 붙이기 · 두 기기 여벌 지우기(상한) · 기록됨 → ✓
//  ⑳ 출석 — 예배 · 모임 · 개인 기도 · 탭은 머리글 이름으로 · 띄어쓰기 무시로 사람 맞춤 · 바뀐 칸만 고침
//  ㉑ 기도노트 표시색 — 기도노트 규칙대로(사람 색 · 묶음 · 분류에 이은 색, 앞 차례가 이김) · 색 이름은 기도노트 것 · 덩어리는 wid 가 같을 때만
//  ㉓ 출석 입력 새로 — '언제 보였나' · 알약 목록(탭 · 기본값 · 더하기 · 옮기기 · 이름 바꾸기 · 지우기 · 상한) · 이름 쉼표로 여럿 · 날짜 단추
//  ㊱ (1112-N) vNext 칸 — 오른쪽 끝에 더한 열만 · 열이 없는 시트는 예전과 같다 · 긴 글은 줄바꿈까지 · 5만 자 · 다음 질문은 탭 · 시험 시트는 이 기기에만 · 이름 후보 명단 넓힘
//  ㊲ (1112-N 2·3·4) 붙여넣어 채우기 — 규격 검사(JSON) · Markdown 규칙 읽기(추측 없음) · 초안 · 속성 대조 · 성도 연결(이름만 → 후보) · 중복(원본ID · 해시) · 할 일(세부 칸 · 미채택은 상세 기록 끝) · 모임
//  ㊳ (1112-N 5) AI 입력대기함 — 대기 줄만 · 규격 오류는 '오류' + 사유(상한) · 접수ID 붙이기 · 줄 다시 찾기(접수ID · 없으면 같은 패킷) · 완료 칸 · ChatGPT 지시문(지금 시트 주소)
//  ㊴ (1112-N 6) 화면 정리 — 상세 기록 Markdown 안전하게(제목 · 목록 · 굵게만, 나머지는 글자) · 성도 화면 요약(최근 핵심 · 장기 관찰 · 다음 질문 = 기록 + 계획) · 같은 날 계획 찾기
//  ㊼ (1115-V) 한눈에 카드 셈 — 돌봄 지도(4주 · 8주 · 그 뒤 · 기록 없음) · 구분 알약 · 구분 나란히 · 심방+출석 네 칸 · 안 보임 · 달라짐 · 다시 보임 · 챙길 것
//  ㊾ (1115-4 ③) 자리 배치 — 가로 6칸 · 겹치면 안 놓임(다른 알약은 그대로) · 빈 곳 찾기 · 끌기 · 당기기 · 알약 이름 따라가기 · 틀린 저장값 거르기 · 배치는 제 시각으로 기기끼리 맞춤
//  ㊿ (1115-4 ④) 자리 보기 — 배치 위에 그 모임에 온 분 이름 · 배치에 없는 자리 · 자리 기록 없음 · 한 분도 안 빠짐
//  ㉜ (1115-5 ④) 구분은 사람에게 — '성도' 탭 '구분' 칸이 그분 값('없음' = 일부러 비움) · 칸이 비면 지난 기록을 모아(혼자 받은 기록 먼저) · 옛 기록 칸은 안 바뀜 · 더하고 뺀 것만 사람마다 · 탭엔 그 칸만
//  (55) (1122-C) 개인 페이지에서 이름 · 소속 · 역할 고치기 — 성도 탭 그분 줄만(이름 · 구분 · '예전 이름') · 옛 기록은 안 고침 · 옛 이름 기록을 새 이름에 잇기 · 합치기 · 되돌리기
//  (56) (1122-F) 이름 칸 빈칸으로도 여럿 — 모두 아는 이름 · 나누는 길이 하나일 때만 · 셀 표시 · 아는 한 이름 · 모르는 낱말은 그대로 · 쉼표는 예전 그대로
//  (57) (1128-P1) 성도 삭제 — 기록 0건이면 '성도' 탭 그분 줄만 지움(아래 줄부터 · 원래 칸 보관 = 되돌리기) · 기록이 있으면 '상태' 칸에 삭제됨(숨김) · 상한 · 숨김 풀기 · 목록에서 빠짐
//  (58) (1128-P2) 주요 시기 — '주요 시기' 탭(한 줄 = 한 사건) · 정확한 날 또는 대략('2026년 11월 초') · 대략은 기간(초 1~10 · 중순 11~20 · 말 21~끝) · 지난 · 다가올 나누기 · 한눈에 2주 · 줄 쓰기 · 고치기는 바뀐 칸만 · 같은 ID 둘이면 안 씀
//  (59) (1128-P3) 이야기 대상 — 응답 탭 끝 '이야기 대상' 열(쉼표) · 열이 없는 옛 시트도 읽힘 · v.names 에 넣지 않음(셀 inside · 기도노트 꼴 그대로) · 그 기록의 이름은 빼고 · 안 바꾸면 칸이 안 바뀜 · @이름 찾기 · 고르기 · B 쪽 모음(B 심방 셈 밖)
//  (60) (1129-2) 이야기 대상을 AI 묶음(hb-care.v1)에 — records[].story_about(글 목록 · 없어도 됨) · 틀린 꼴은 오류 · 초안 → v.about 자리(이름 칸 · v.names 아님) · 확인 창에서 명단 이름으로 이음 · 갱신은 합침 · Markdown '이야기 대상' · ChatGPT 지시문
//  (61) (1129-3 D) 예배 시작 · 커버 시간 — 탭 셋째 열 '… · 시작 HH:MM'(옛 글 · 옛 앱 그대로) · 갈래(주일 1 · 2 · 3부 · 라이프라인 · 금요 · 수요) · 지금 예배 · '언제 왔나 · 보였나' 미리 고르기(HB D2 분 규칙 경계값) · 접기
//  (65) (1206-6) 결석 — '결석' · '결석 사유' 두 칸(옛 탭 그대로 읽힘) · parseAttend 는 결석 줄을 뺀다(셀 inside · 기도노트) · 출석 셈마다 섞인 목록도 거름 · 겹침은 막기 · 결석 줄은 AB() 로 정한 자리에서만
//  ⑧ 열쇠 서버: 심방 노트는 '고른 파일만'(drive.file) 권한만 더 묻고, sweeter.my/care/ 로만 돌아간다
const fs = require('fs'), path = require('path'), vm = require('vm');
const { makeScorer } = require('./_load');
const sc = makeScorer();
process.env.TZ = 'Asia/Seoul';

const HTML = fs.readFileSync(path.join(__dirname, '..', 'care', 'index.html'), 'utf8');
const m = HTML.match(/<script id="care-core">([\s\S]*?)<\/script>/);
if (!m) { console.error('care-core 덩어리를 못 찾았습니다'); process.exit(2); }
const ctx = { console, Math, JSON, Number, Object, Set, Array, String, Date, isFinite };
vm.createContext(ctx);
vm.runInContext(m[1] + `
this.A = { APP_VERSION, CARE_KEY, PICKER_KEY, APP_COLS, TABS, C0_MAX_ROWS, headerMap, findResponsesTab, colLetter, planColumns, planTabs, serialYmd, tsYmd, visitYmd,
  splitMulti, splitOne, rowToVisit, formSummary, formVsSheet, optionsOf, canWriteC0, newId, testRowValues, verifyAfterForm, idPatches,
  CFG_FIELDS, CFG_DOC, pickCfg, mergeCfg,
  SEAT_COLS, SEAT_ROWS_MAX, seatOver, seatValid, seatWhyNot, seatClean, seatView, seatRows, seatFree, seatPut, seatOut, seatDragTo, seatSizeTo, seatRename, seatDrop, seatPack, seatFill,
  joinMulti, splitEtc, blankRecord, parseTalk, talkText, talkTags, talkPreview, talkTopicsOf, talkTagCounts, talkNext, talkCycle, talkPaste, talkTagSync, recordTags, recordFromVisit, validateRecord, recordCells, newRowValues, editPatch, conflictCells, findRowById, a1,
  actionKey, parseActionTab, checkPlan, b7Text, b7Note, b7MarkPlan, parseAddenda, attachExtras, ACT_TAB_HEAD, ID_PATCH_MAX, sheetSerial,
  TRASH_TAB, TRASH_HEAD, trashRow, restoreRow, parseTrash,
  PLAN_NOCAL, PLAN_ST, CAL_DEL_MAX, REC_CAL_FROM, REC_CREATE_MAX, REC_DEL_MAX, recEventBody, recCalSync, evOurs, evRecId, parsePlans, calTitle, evWhen, calEventBody, evCareId, evTitleTime, planCalSync, recordFromPlan, planRow, planWhyFor,
  ATTR_MANAGED, FORM_REMOVE_MAX, parseAttrRows, planAttrSync, formUpdateRequests, placeQuestionRequest, etcCandidates, rowHasId, trashHeadState, backupMatches,
  ymdAdd, daysBetween, weekStartOf, monthCells, relDay, buildModel, filterVisits, filterOptions, peopleList, strip10, weeklyDepth, roleHeat, splitPeriods, countBy, ARCHIVE_DEFAULT, glanceModel, absInsight, attMark,
  ATT_TAB, ATT_HEAD, ATT_SVC, parseAttend, attendOf, attHabit, seatRecent, attRow, attPatch, validateAttend, attendOnlyPeople, prayMarkIndex, prayPeople, prayJoin, attQuiet, ATT_QUIET_DAYS,
  ATT_OPT_TAB, ATT_OPT_FIELDS, ATT_OPT_MAX, attOptDefaults, attWithText, attWithList, attWithJoin, attWithToggle, attRoleList, attOptsParse, attOptsUse, attOptsRows, attOptAdd, attOptRemove, attOptRename, attOptMove, svcTimeParse, svcTimeText, svcTimeHit, svcPick, attOptSetTime, SVC_PRE, svcKind, svcOffset, svcPreOf, svcPreFill, svcNowList, pillFold, bulkNowKind, NG_TABS, nameCho, nameGroupOf, nameGroups, splitNames, attDays, formQOf, PAY_DEFAULT, verNum, isNewer, isDevEmail, optsParse, optsRows, VIS_OPT_TAB, VIS_OPT_FIELDS, visOptDefaults, visOptsUse, recentNames, cellToken, cellGroups, CELL_SB_KEY, QN_TAB, QN_HEAD, QN_MAX, qnParse, qnEncode, qnDecode, parseQnTab, qnPlan, qnB7Text, qnSubs,
  groupCanon, parseWho, whoKeys, whoMerge, whoRemove, whoShort, splitNotes, joinNotes, visitPreview, personNote, cellFind, cellPeople, groupFromHistory,
  NX_COLS, NX_TABS, ACT_NX, NX_PRIO, NX_BASIS, CELL_MAX, NX_LIVE, nxReady, nxPlan, qnMerge, qnText, cfgView, nameCands, newRowValues, editPatch, recordCells, qnEncode,
  PK_VER, PK_AI_HEAD, pkValidate, pkJsonText, pkParse, mdToPacket, pkDate, pkCleanName, pkNormText, pkHash, pkDraft, pkAttrIssues, pkApplyAttrs, pkLinkCands, pkBodyNames, pkLinkRows, pkLinkOpen, pkResolve, pkNewPeople, pkDups, pkMeetDup, parseMeetTab, parseRosterTab, pkEtcText, pkActRows, pkUnadopted, pkRecordOut, pkMeetRow, pkActTabRow, importRowValues,
  phoneTel, phoneFind, INBOX_TAB, INBOX_ST, parseInbox, inboxCheck, inboxFind, inboxDoneCells, chatgptGuide, pkContext, prayNote, mdSafe, personSummary, planForRecord, actLineText, actLinesOf, actLinesPlan, actLineRow, ACT_HINT, kstOf, inboxRecAt, clockOf, cellGroups, rosterClean, rosterCount, rosterSig, rosterCheck, rosterUse, ROSTER_MAX_G, ROSTER_MAX_N,
  PROLE_NONE, PROLE_MAX, proleSplit, proleCell, parsePeopleTab, roleUnion, personRoleMap, applyPersonRoles, roleDiff, roleApply, roleCarry, personRoleChanges, peopleRolePlan, roleMerge, roleState, roleTogAll, roleTogOne, rolePerChanges, attrOrderPlan, attrOrderCells, attWithAuto, attPerRows,
  PALIAS_COL, peopleAliases, aliasOf, aliasNames, attAlias, peopleEditPlan, spaceSplit, splitNamesBy, spaceNames, spaceStuck,
  PGONE, PDEL_MAX, peopleGone, personDelPlan, personShowPlan,
  SIGI_TAB, SIGI_HEAD, SIGI_KINDS, SIGI_SOON_DAYS, STORY_COL, REPORT_COL, storyNames, atQuery, atApply, storyOf, sigiApprox, sigiText, sigiRange, sigiLabel, parseSigiTab, sigiOfPerson, sigiSoon, sigiRow, sigiPatch, sigiFindRow, sigiValidate, SR_WEEKS, SR_TREND, srchPeople, attSearchStats, attInsightLines, ngActive,
  ATT_ABS, ATT_ABS_HEAD, attAbsOn, attOnly, svcTrend, trendScale, trendWeeksOn, roleTally, attClash, attClashPlan, parseAbsent, attMixed, absRowOf, ATT_KEYS,
  attParseAll, SVC_JOIN_MARK, svcJoin, svcAbbr, bulkKinds, bulkKeyOf, bulkFull, bulkHave, bulkApart, bulkRelAll, bulkGiveBack, attOver, attOverKeep, attWrote, absRowOf,
  BULK_KINDS, BULK_MAX, BULK_WIN, bulkSvcName, bulkKindOf, bulkHit, bulkShort, bulkDone, bulkFrom, bulkPre, bulkPrev, bulkOn, bulkTap, bulkSet, bulkNames, bulkTop, bulkPlan, bulkUndoRows, BULK_DEL_MAX, bulkSimple, bulkDelPlan, bulkDelAll, bulkNewOk, bulkPeoplePlan, bulkExcl,
  BS_SVC, bsSvcName, bsAttParse, bulkDayOk, nameHit, bulkAbsPlan, archKeys, REP_ALL, REP_COLS, REP_WHY, REP_ON, REP_DEF, repCfg, repYmd, repOutParse, repOutOn, repOutPlan, repModel, repText, REP_HIST, FLOW_URL, FLOW_PUB, flowKeyOk, flowSvcOf, repPayload, flowNotesMerge, flowSinceOf, flowNoteK, flowPresentRow, repDays, repKinds, flowAutoK, repSvcCounts, repSvcLabel, REP_ABSWHY, prRatio };`, ctx);
const A = ctx.A, J = v => JSON.parse(JSON.stringify(v));

// 지금 시트 머리글 (2026-11-06 HB 시트에서 본 그대로) + 폼 선택지 (HB 캡처)
const HEAD = ['Timestamp', '심방 날짜', '성도 이름', '구분', '전화 / 만남', '내용', '태그', '액션', '대화 깊이'];
const OPT = { roles: ['예배인도자', '예배팀', '셀리더', '셀원', '장년부', '청년부', '중고등부'], methods: ['지나가다 대화', '티타임', '식사', '전화', '카톡, 문자'],
  tags: ['신앙', '교회', '가정', '직장', '학교', '건강'], acts: ['중보', '연결', '보고'] };

// ① 머리글 이름으로
{
  const h = A.headerMap(HEAD).map;
  sc.eq('① 질문 열을 이름으로 찾는다', J([h.ts, h.date, h.name, h.roles, h.method, h.text, h.tags, h.acts, h.depth]), [0, 1, 2, 3, 4, 5, 6, 7, 8]);
  const moved = ['Timestamp', '심방 날짜', '성도 이름', '대화 깊이', '구분', '장소 · 메모', '전화 / 만남', '내용', '태그', '액션', '기록ID'];
  const h2 = A.headerMap(moved).map;
  sc.eq('① 폼이 질문을 끼워 넣어 열이 밀려도 같은 칸', J([h2.depth, h2.place, h2.method, h2.text, h2['@기록ID']]), [3, 5, 6, 7, 10]);
  sc.eq('① 머리글 앞뒤 빈칸 · 두 칸 빈칸도 같은 이름', A.headerMap([' 성도  이름 ', '내용']).map.name, 0);
  sc.eq('① 한국어 타임스탬프 머리글도', A.headerMap(['타임스탬프', '성도 이름', '내용']).map.ts, 0);
}
// ② 응답 탭 찾기
sc.eq('② 이름이 아니라 머리글로 응답 탭을 찾는다', A.findResponsesTab([{ title: '성도', header: ['성도ID', '이름'] }, { title: '설문지 응답 시트1', header: HEAD }]).title, '설문지 응답 시트1');
sc.eq('② 없으면 null', A.findResponsesTab([{ title: 'x', header: ['a'] }]), null);

// ③ 날짜
sc.eq('③ 연도 없는 날짜 = 타임스탬프의 해', A.visitYmd('10/31', '11/6/2026 10:40:51'), '2026-10-31');
sc.eq('③ 1월 초에 적은 12월 말 심방은 지난해', A.visitYmd('12/30', '1/2/2027 09:00:00'), '2026-12-30');
sc.eq('③ 타임스탬프가 시트 날짜 숫자여도', A.visitYmd('5/21', 43972.44), '2020-05-21');
sc.eq('③ 날짜 칸이 날짜 숫자면 그대로', A.visitYmd(46332, ''), '2026-11-06');
sc.eq('③ 연도가 든 날짜 글은 그대로', A.visitYmd('2026. 11. 4', ''), '2026-11-04');
sc.eq('③ 타임스탬프 없이 연도 없는 날짜는 비운다(지어내지 않는다)', A.visitYmd('10/31', ''), '');
sc.eq('③ 타임스탬프 꼴', J([A.tsYmd('11/6/2026 10:40:51'), A.tsYmd('2026. 11. 6 오전 10:40:51'), A.tsYmd('2026-11-06T01:00:00Z')]), ['2026-11-06', '2026-11-06', '2026-11-06']);
{
  const row = ['', '10/31', '시험성도', '', '', '', '', '', '', '2026-10-30'], h = A.headerMap(HEAD.concat(['심방일'])).map;
  sc.eq('③ 앱이 적은 심방일이 있으면 그것이 먼저', A.rowToVisit(row, h, OPT).ymd, '2026-10-30');
}

// ④ 여럿 고르기
sc.eq('④ 쉼표로 이어진 선택지', J(A.splitMulti('신앙, 교회, 가정', OPT.tags)), { vals: ['신앙', '교회', '가정'], etc: [] });
sc.eq("④ '카톡, 문자' 는 하나", J(A.splitOne('카톡, 문자', OPT.methods)), { val: '카톡, 문자', etc: '' });
sc.eq("④ 여럿 칸 안의 '카톡, 문자' 도 하나", J(A.splitMulti('전화, 카톡, 문자', OPT.methods)), { vals: ['전화', '카톡, 문자'], etc: [] });
sc.eq('④ 모르는 글은 기타로 (구분 여럿 + 기타)', J(A.splitMulti('예배팀, 셀리더, 두나미스', OPT.roles)), { vals: ['예배팀', '셀리더'], etc: ['두나미스'] });
sc.eq('④ 방식 칸의 자유 글("보고 ○○")은 기타', J(A.splitOne('보고 홍길동', OPT.methods)), { val: '', etc: '보고 홍길동' });
sc.eq('④ 빈 칸', J(A.splitMulti('', OPT.tags)), { vals: [], etc: [] });
{
  const h = A.headerMap(HEAD).map;
  const v = A.rowToVisit([46332.44, '11/4', '가나다', '예배팀, 셀리더', '식사', '셀원 근황', '교회, 건강', '중보, 보고', '중간'], h, OPT);
  sc.eq('④ 한 줄 읽기', J([v.ymd, v.name, v.roles, v.method, v.tags, v.acts, v.depth, v.src, v.id]), ['2026-11-04', '가나다', ['예배팀', '셀리더'], '식사', ['교회', '건강'], ['중보', '보고'], '중간', '폼', '']);
}

// ⑤ 열 · 탭 계획
sc.eq('⑤ 열 글자', J([A.colLetter(0), A.colLetter(25), A.colLetter(26), A.colLetter(27), A.colLetter(701), A.colLetter(702)]), ['A', 'Z', 'AA', 'AB', 'ZZ', 'AAA']);
sc.eq('⑤ 앱 열은 마지막 머리글 바로 뒤', J(A.planColumns(HEAD, 26)), { add: A.APP_COLS, start: 9, grow: 0 });
sc.eq('⑤ 칸이 모자라면 늘린다', A.planColumns(HEAD, 10).grow, 5);
sc.eq('⑤ 이미 있는 앱 열은 건너뛴다', J(A.planColumns(HEAD.concat(['기록ID', '출처']), 26).add), ['심방일', '수정', '확인', '보관']);
sc.eq('⑤ 뒤쪽 빈 머리글은 무시하고 붙인다', A.planColumns(HEAD.concat(['', '']), 26).start, 9);
sc.eq('⑤ 새 탭 다섯 · 있는 것은 건너뛴다', J(A.planTabs(['Form Responses 1', '계획'])), ['성도', '액션', '덧붙임', '속성']);

// ⑥ 폼 읽기 (Forms API forms.get 모양)
const FORM = { items: [
  { title: '심방 날짜', questionItem: { question: { questionId: 'q1', dateQuestion: { includeYear: false } } } },
  { title: '성도 이름', questionItem: { question: { questionId: 'q2', textQuestion: {} } } },
  { title: '대화 깊이', questionItem: { question: { questionId: 'q3', choiceQuestion: { type: 'RADIO', options: [{ value: '깊음' }, { value: '중간' }, { value: '얕음' }] } } } },
  { title: '구분', questionItem: { question: { questionId: 'q4', choiceQuestion: { type: 'CHECKBOX', options: OPT.roles.map(v => ({ value: v })).concat([{ isOther: true }]) } } } },
  { title: '전화 / 만남', questionItem: { question: { questionId: 'q5', choiceQuestion: { type: 'RADIO', options: OPT.methods.map(v => ({ value: v })).concat([{ isOther: true }]) } } } },
  { title: '내용', questionItem: { question: { questionId: 'q6', textQuestion: { paragraph: true } } } },
  { title: '태그', questionItem: { question: { questionId: 'q7', choiceQuestion: { type: 'CHECKBOX', options: OPT.tags.map(v => ({ value: v })).concat([{ isOther: true }]) } } } },
  { title: '액션', questionItem: { question: { questionId: 'q8', choiceQuestion: { type: 'CHECKBOX', options: OPT.acts.map(v => ({ value: v })).concat([{ isOther: true }]) } } } },
  { title: '안내 문구', textItem: {} },
] };
{
  const S = A.formSummary(FORM);
  sc.eq('⑥ 질문만 8개 (안내 문구는 뺀다)', S.length, 8);
  sc.eq('⑥ 날짜 · 연도 없음', J([S[0].kind, S[0].includeYear]), ['date', false]);
  sc.eq('⑥ 구분 = 여럿 + 기타 · 선택지 7', J([S[3].multi, S[3].other, S[3].options.length]), [true, true, 7]);
  sc.eq('⑥ 전화 / 만남 = 하나', J([S[4].multi, S[4].options]), [false, OPT.methods]);
  sc.eq('⑥ 긴 글 · 짧은 글', J([S[5].kind, S[1].kind]), ['long', 'short']);
  sc.eq('⑥ 폼과 시트 머리글이 같으면 차이 없음', J(A.formVsSheet(S, HEAD.concat(A.APP_COLS))), { notInSheet: [], notInForm: [] });
  const S2 = S.concat([{ title: '장소 · 메모', kind: 'short', options: [] }]);
  sc.eq('⑥ 폼에 새 질문 → 시트에 아직 없음', J(A.formVsSheet(S2, HEAD).notInSheet), ['장소 · 메모']);
  sc.eq('⑥ 선택지 꺼내기', J(A.optionsOf(S, '액션')), OPT.acts);
}

// ⑦ C0 쓰기 시험
sc.eq('⑦ 10줄 이하만 쓴다 (진짜 시트 36줄은 거절)', J([A.canWriteC0(3), A.canWriteC0(10), A.canWriteC0(36)]), [true, true, false]);
{
  const head = HEAD.concat(A.APP_COLS), h = A.headerMap(head).map;
  const now = Date.parse('2026-11-06T10:00:00+09:00');
  const tr = A.testRowValues(head, h, 'T1', now);
  sc.eq('⑦ 시험 줄 — 이름 · 출처 · 기록ID · 심방일 · 연도 없는 날짜', J([tr[h.name], tr[h['@출처']], tr[h['@기록ID']], tr[h['@심방일']], tr[h.date]]), ['시험 성도 (지워도 됨)', '앱 시험', 'T1', '2026-11-06', '11/6']);
  sc.eq('⑦ 시험 줄 타임스탬프 = 그 시각의 시트 날짜 숫자', A.serialYmd(tr[h.ts]), '2026-11-06');
  const before = [head, tr];
  const formRow = [46332.5, '11/6', '폼시험', '셀원', '전화', '폼으로 낸 줄', '', '', '얕음'];
  const ok = A.verifyAfterForm(before, [head, tr, formRow], 'T1');
  sc.eq('⑦ 폼 줄이 뒤에 붙고 시험 줄은 그대로 → 통과', J([ok.ok, ok.formRows, ok.testRow]), [true, [3], 2]);
  const over = A.verifyAfterForm(before, [head, formRow], 'T1');
  sc.eq('⑦ 폼 줄이 시험 줄을 덮었으면 잡는다', J([over.ok, over.problems[0]]), [false, '앱이 넣은 시험 줄이 사라졌습니다']);
  const changed = tr.slice(); changed[h.text] = '바뀜';
  sc.eq('⑦ 시험 줄 칸이 바뀌었으면 잡는다', A.verifyAfterForm(before, [head, changed, formRow], 'T1').ok, false);
  sc.eq('⑦ 폼을 안 냈으면 그렇다고 말한다', A.verifyAfterForm(before, before, 'T1').problems[0].includes('폼으로 낸 새 줄'), true);
  const dirty = formRow.concat(['', '', '', '', '', '', '']); dirty[h['@출처']] = '폼';
  sc.eq('⑦ 폼 줄의 앱 열에 무언가 있으면 잡는다', A.verifyAfterForm(before, [head, tr, dirty], 'T1').ok, false);
  const ps = A.idPatches([head, tr, formRow, formRow.slice(), ['']], now, 1);
  sc.eq('⑦ 기록ID 붙이기는 빈 줄만 · 상한까지만', J([ps.length, ps[0].row, ps[0].ymd]), [1, 3, '2026-11-06']);
  sc.eq('⑦ 기록ID 열이 없으면 아무것도 안 붙인다', A.idPatches([HEAD, formRow], now, 5).length, 0);
}

// ⑧ 열쇠 서버
{
  const src = fs.readFileSync(path.join(__dirname, '..', 'gcal-functions', 'src', 'index.js'), 'utf8');
  const okLine = src.match(/^const okRet = .*$/m)[0], scLine = src.match(/^const CARE_SCOPES = .*$/m)[0];
  const okRet = new Function(okLine.replace('const okRet =', 'return'))(), CS = new Function(scLine.replace('const CARE_SCOPES =', 'return'))();
  sc.eq('⑧ 심방 노트 권한은 drive.file 하나 (모든 파일 권한 아님)', J(CS), ['https://www.googleapis.com/auth/drive.file']);
  sc.eq('⑧ 돌아갈 자리 — sweeter.my/care/ 와 BLOCK7 은 되고 Sweeter 첫 화면 · 남의 주소는 안 된다',
    J(['https://sweeter.my/care/', 'https://block7.my/', 'https://sweeter.my/', 'https://evil.example/care/', 'https://sweeter.my.evil.com/care/'].map(okRet)), [true, true, false, false, false]);
  sc.eq('⑧ care:true 일 때만 덧붙여 묻는다', /SCOPES\.concat\(req\.body && req\.body\.care === true \? CARE_SCOPES : \[\]\)/.test(src), true);
}
// ⑨ 앱 껍데기
sc.eq('⑨ block7.my 로 열리면 sweeter.my/care/ 로 넘긴다', HTML.includes("location.replace('https://sweeter.my/care/'"), true);
sc.eq('⑨ 2번째 줄 버전 주석 = APP_VERSION', HTML.split('\n')[1].includes(A.APP_VERSION), true);
sc.eq('⑨ 로그인은 따로(앱 이름 care) — Sweeter 로그아웃과 묶이지 않게', HTML.includes("firebase.initializeApp(FB_CFG, 'care')"), true);
sc.eq('⑨ 고르기 창은 전용 키로 — 로그인 · 동기화가 쓰는 파이어베이스 키가 아니다',
  [/^AIza/.test(A.PICKER_KEY), A.PICKER_KEY !== 'AIzaSyDeMIzExHqyeqHQrqpPbcOJqYO9a7qmrkE', HTML.includes('.setDeveloperKey(PICKER_KEY)'), HTML.includes('setDeveloperKey(FB_CFG')], [true, true, true, false]);
sc.eq('⑨ 이 기기 저장 이름이 다른 앱과 겹치지 않는다', ['b7v1', 'b7timer_v1', 'pray.v1', 'b7wallet'].includes(A.CARE_KEY), false);

// ⑩ C1 열람 — 지어낸 시트 (HB 시트 모양: 2020년 기록 · 연도 없는 날짜 · '보고 ○○' 기타 글 · 빈 칸)
{
  const H = HEAD.concat(['장소 · 메모']), ts = '11/6/2026 10:40:51';
  const vals = [H,
    [ts, '10/31', '가나다', '장년부', '지나가다 대화', '첫 줄\n둘째 줄', '신앙, 교회', '중보, 보고', '깊음', '바자회'],
    [ts, '11/4', '라마바', '청년부', '티타임', '학교 이야기', '학교', '중보', '중간', ''],
    [ts, '11/3', '사아자', '예배팀, 셀리더', '식사', '근황', '', '', '중간', ''],
    ['5/21/2020 10:37:02', '5/21', '가나다', '두나미스', '보고 차카타', '옛 기록', '', '', '', ''],
    ['', '', '', '', '', '', '', '', '', ''],
    [ts, '11/1', '', '', '', '', '', '', '', ''],
    [ts, '11/5', '라마바', '청년부', '전화', '기타 할 일', '관계', '연결, 상담 연결하기', '얕음', ''],
  ];
  const O = Object.assign({ cutoff: '2025-01-01' }, OPT);
  const m = A.buildModel(vals, O);
  sc.eq('⑩ 빈 줄은 건너뛰고, 이름 · 내용 다 없는 줄은 셈만', J([m.visits.length, m.skipped]), [5, 1]);
  sc.eq('⑩ 최근 것부터 (날짜 내림차순)', J(m.visits.map(v => v.ymd)), ['2026-11-05', '2026-11-04', '2026-11-03', '2026-10-31', '2020-05-21']);
  const old = m.visits.find(v => v.ymd === '2020-05-21');
  sc.eq('⑩ 2020년 기록은 보관(감춤) — 지우지 않고 그대로 있다', J([old.archived, old.text, old.methodLabel, old.allRoles]), [true, '옛 기록', '보고 차카타', ['두나미스']]);
  sc.eq('⑩ 보관 기준을 끄면 보관 안 함', A.buildModel(vals, Object.assign({}, O, { cutoff: '' })).visits.filter(v => v.archived).length, 0);
  const g = m.visits.find(v => v.ymd === '2026-10-31');
  sc.eq('⑩ 깊이 숫자 · 할 일 종류 색 · 장소 · 줄 번호 · 기록ID 없으면 줄 번호로', J([g.depthN, g.actions.map(a => a.k), g.place, g.row, g.key]), [3, ['k1', 'k3'], '바자회', 2, 'r2']);
  const e = m.visits.find(v => v.ymd === '2026-11-05');
  sc.eq("⑩ 폼 '기타' 로 적은 할 일은 기타 + 그 글", J(e.actions), [{ t: '연결', x: '', k: 'k2' }, { t: '기타', x: '상담 연결하기', k: 'k4' }]);
  sc.eq('⑩ 선택지에 없는 태그도 보인다', J(e.allTags), ['관계']);
  sc.eq('⑩ 성도의 구분은 가장 최근 기록 것', J(m.people['가나다'].roles), ['장년부']);
  sc.eq('⑩ 깊이가 빈 옛 기록은 0', old.depthN, 0);
  // 필터
  const live = (f, q) => J(A.filterVisits(m.visits, f, q, false, '').map(v => v.name + v.ymd.slice(5)));
  sc.eq('⑩ 보관 기록은 기본으로 안 보인다', A.filterVisits(m.visits, {}, '', false, '').length, 4);
  sc.eq('⑩ 보관 함께 보기', A.filterVisits(m.visits, {}, '', true, '').length, 5);
  sc.eq('⑩ 같은 속성 안은 또는 (중보 또는 연결)', live({ act: ['중보', '연결'] }), ['라마바11-05', '라마바11-04', '가나다10-31']);
  sc.eq('⑩ 속성끼리는 그리고 (중보 그리고 청년부)', live({ act: ['중보'], role: ['청년부'] }), ['라마바11-04']);
  sc.eq('⑩ 깊이는 숫자로 고른다', live({ depth: [2] }), ['라마바11-04', '사아자11-03']);
  sc.eq('⑩ 여럿 구분 중 하나만 맞아도', live({ role: ['셀리더'] }), ['사아자11-03']);
  sc.eq("⑩ '할 일 있는 기록만'", live({}, 'act'), ['라마바11-05', '라마바11-04', '가나다10-31']);
  sc.eq('⑩ 찾기 — 이름 · 내용', J(A.filterVisits(m.visits, {}, '', false, '학교').map(v => v.name)), ['라마바']);
  const FO = A.filterOptions(m.visits, OPT);
  sc.eq('⑩ 필터 선택지 = 폼 순서 먼저 + 기록에 나온 기타', J([FO.tag.slice(-1)[0], FO.act.includes('기타'), FO.method[0], FO.role.includes('두나미스')]), ['관계', true, '지나가다 대화', false]);
  // 날짜 셈
  sc.eq('⑩ 주는 주일부터', J([A.weekStartOf('2026-11-06'), A.weekStartOf('2026-11-01'), A.weekStartOf('2026-11-07')]), ['2026-11-01', '2026-11-01', '2026-11-01']);
  sc.eq('⑩ 11월 달력 5주 · 첫 칸 11/1 · 3월은 6주가 필요하면 6주', J([A.monthCells('2026-11').length, A.monthCells('2026-11')[0], A.monthCells('2026-08').length]), [35, '2026-11-01', 42]);
  sc.eq('⑩ 날 말', J([A.relDay('2026-11-06', '2026-11-06'), A.relDay('2026-11-05', '2026-11-06'), A.relDay('2026-10-31', '2026-11-06'), A.relDay('', '2026-11-06')]), ['오늘', '어제', '6일 전', '날짜 모름']);
  sc.eq('⑩ 달 넘김 날 셈', A.daysBetween('2026-10-31', '2026-11-06'), 6);
  // 성도
  const P = A.peopleList(m, m.visits.filter(v => !v.archived), '2026-11-30', 21);
  const pg = P.find(p => p.name === '가나다');
  sc.eq('⑩ 성도 — 보관 기록은 빼고 · 마지막 날 · 3주 넘으면 오래 못 만남', J([P.length, pg.visits.length, pg.last, pg.days, pg.stale]), [3, 1, '2026-10-31', 30, true]);
  sc.eq('⑩ 최근 10주 띠 — 그 주 가장 깊은 대화', J(A.strip10(m.visits.filter(v => v.name === '라마바'), '2026-11-06').slice(-1)), [2]);
  // 대시보드
  const wk = A.weeklyDepth(m.visits.filter(v => !v.archived), '2026-11-06', 8);
  sc.eq('⑩ 주별 — 8주 · 이번 주(11/1~)에 3번 · 깊이별 · 그 전 주 1번', J([wk.length, wk[7].t, wk[7].c, wk[6].t]), [8, 3, { 0: 0, 1: 1, 2: 2, 3: 0 }, 1]);
  const hm = A.roleHeat(m.visits, '2026-11-06', ['청년부', '장년부'], 8);
  sc.eq('⑩ 구분 × 주 칸표', J(hm.map(r => r.cells[7].n)), [2, 0]);
  const sp = A.splitPeriods(m.visits.filter(v => !v.archived), '2026-11-06');
  sc.eq('⑩ 최근 4주 / 그 전 4주', J([sp.last4.length, sp.prev4.length]), [4, 0]);
  { const c = A.countBy(sp.last4, v => v.allTags); sc.eq('⑩ 세기 — 여럿 칸은 하나씩', Object.keys(c).sort().map(k => k + c[k]), ['관계1', '교회1', '신앙1', '학교1']); }
}

// ⑪ 기기끼리 설정 맞추기
{
  const NOW = 1000;
  const S1 = { id: 'S1', name: '진짜 시트' }, S2 = { id: 'S2', name: '사본' };
  sc.eq('⑪ 올리는 칸 — 파일 · 기준값 · 일정 제목 앞뒤 글자 · 대화 보기 · 자리 배치뿐(심방 내용 · 시험 상태 없음)', J(A.CFG_FIELDS), ['sheet', 'form', 'responder', 'cutoff', 'stale', 'calPre', 'calSuf', 'talk', 'seats', 'absRep']);
  sc.eq('⑪ 문서 자리', A.CFG_DOC, 'data/care');
  sc.eq('⑪ 고르기 — 시험 상태 · 모르는 칸은 뺀다', J(A.pickCfg({ sheet: S1, test: { before: [['x']] }, junk: 1, at: 5 })), { sheet: S1, at: 5 });
  // 폰에서 골랐다(시각 없음 — 예전 판), 계정엔 아직 없다 → 지금 시각을 붙여 올린다
  let r = A.mergeCfg({ sheet: S1, form: S2, test: {} }, null, NOW);
  sc.eq('⑪ 계정에 없으면 이 기기 것을 올린다(시각을 붙여)', J([r.local, r.push]), [null, { sheet: S1, form: S2, at: NOW }]);
  // PC: 아무것도 안 골랐다 → 계정 것을 받는다
  r = A.mergeCfg({}, { sheet: S1, form: S2, at: NOW }, NOW + 5);
  sc.eq('⑪ 빈 기기는 계정 것을 받는다 (PC 문제)', J([r.local, r.push]), [{ sheet: S1, form: S2, at: NOW }, null]);
  // PC 에 예전에 사본을 골라 둔 것(시각 없음)이 있어도 계정 것이 이긴다
  r = A.mergeCfg({ sheet: S2 }, { sheet: S1, at: NOW }, NOW + 5);
  sc.eq('⑪ 시각 없는 옛 기기 값보다 계정 것이 먼저', J(r.local.sheet), S1);
  // 둘 다 시각이 있으면 나중 것
  r = A.mergeCfg({ sheet: S2, at: NOW + 9 }, { sheet: S1, at: NOW }, NOW + 10);
  sc.eq('⑪ 이 기기에서 더 나중에 골랐으면 올린다', J([r.local, r.push && r.push.sheet]), [null, S2]);
  r = A.mergeCfg({ sheet: S2, at: NOW }, { sheet: S1, at: NOW + 9 }, NOW + 10);
  sc.eq('⑪ 다른 기기에서 더 나중에 골랐으면 받는다', J(r.local.sheet), S1);
  r = A.mergeCfg({ sheet: S1, at: NOW }, { sheet: S1, at: NOW }, NOW + 10);
  sc.eq('⑪ 같으면 아무것도 안 한다', J([r.local, r.push]), [null, null]);
  r = A.mergeCfg({}, null, NOW);
  sc.eq('⑪ 둘 다 비었으면 아무것도 안 한다', J([r.local, r.push]), [null, null]);
  r = A.mergeCfg({ sheet: S1, test: { id: 'T' } }, { sheet: S2, at: NOW }, NOW + 1);
  sc.eq('⑪ 받을 때 이 기기의 시험 상태는 남긴다', J(r.local.test), { id: 'T' });
}

// ⑫ C2 쓰기
{
  const H = HEAD.concat(['기록ID', '출처', '심방일', '수정', '확인', '보관']), map = A.headerMap(H).map, NOW = Date.parse('2026-11-07T09:30:00+09:00');
  const rec = { name: ' 가나다 ', ymd: '2026-11-06', roles: ['예배팀', '셀리더'], rolesEtc: '두나미스', method: '카톡, 문자', methodEtc: '', place: '카페', text: '첫 줄\r\n둘째 줄 ', depth: '깊음',
    tags: ['신앙'], tagsEtc: '관계, 진로', acts: ['중보', '연결'], actsEtc: '병문안 가기' };
  sc.eq('⑫ 이름 · 이야기는 꼭 (이야기가 없으면 방식이라도)', J(A.validateRecord({ name: '', ymd: '', text: '' })), ['성도 이름을 적어 주세요', '날짜를 골라 주세요', '나눈 이야기나 방식 중 하나는 적어 주세요']);
  sc.eq('⑫ 맞는 기록은 통과', J(A.validateRecord(rec)), []);
  const c = A.recordCells(rec);
  sc.eq('⑫ 칸 꼴 — 날짜는 폼처럼 월/일 · 연도는 심방일 · 여럿은 ", " · 기타는 끝에', J([c.date, c['@심방일'], c.name, c.roles, c.method, c.tags, c.acts, c.text]),
    ['11/6', '2026-11-06', '가나다', '예배팀, 셀리더, 두나미스', '카톡, 문자', '신앙, 관계, 진로', '중보, 연결, 병문안 가기', '첫 줄\n둘째 줄']);
  const nr = A.newRowValues(H, map, rec, 'C1', NOW);
  sc.eq('⑫ 새 줄 — 머리글 길이 · 기록ID · 출처 앱 · 타임스탬프는 시트 날짜 숫자', J([nr.row.length, nr.row[map['@기록ID']], nr.row[map['@출처']], A.serialYmd(nr.row[map.ts])]), [H.length, 'C1', '앱', '2026-11-07']);
  sc.eq('⑫ 시트에 장소 칸이 없으면 쓰지 않고 알린다', J(nr.lost), ['place']);
  sc.eq('⑫ 쓴 줄을 다시 읽으면 같은 기록', J((() => { const v = A.rowToVisit(nr.row, map, OPT); return [v.name, v.ymd, v.roles, v.rolesEtc, v.method, v.tags, v.tagsEtc, v.acts, v.actsEtc, v.depth]; })()),
    ['가나다', '2026-11-06', ['예배팀', '셀리더'], ['두나미스'], '카톡, 문자', ['신앙'], ['관계', '진로'], ['중보', '연결'], ['병문안 가기'], '깊음']);
  // 폼이 쓴 줄을 읽어 그대로 저장 → 아무 칸도 안 바뀐다
  const formRow = [46332.4, '11/4', '라마바', '셀리더, 예배팀', '보고 차카타', '셀원 근황\n건강', '건강, 교회', '보고, 중보', '중간', 'C9', '폼', '2026-11-04', '', '', ''];
  const v0 = A.rowToVisit(formRow, map, OPT);
  sc.eq('⑫ 안 바꾸고 저장하면 칸이 하나도 안 바뀐다 (여럿 칸 순서 · 기타 방식 · 여러 줄)', J(A.editPatch(H, map, formRow, A.recordFromVisit(v0), NOW).cells), []);
  const r2 = A.recordFromVisit(v0); r2.depth = '깊음'; r2.tags = ['교회'];
  const pt = A.editPatch(H, map, formRow, r2, NOW);
  sc.eq('⑫ 바꾼 칸만 + 수정 시각', J(pt.cells.map(x => [x.k, x.value, x.prev])), [['tags', '교회', '건강, 교회'], ['depth', '깊음', '중간'], ['@수정', '2026-11-07T00:30:00.000Z', '']]);
  sc.eq('⑫ 날짜 칸이 날짜 숫자여도 같은 날이면 안 고친다', J(A.editPatch(H, map, Object.assign(formRow.slice(), { 1: 46330 }), A.recordFromVisit(A.rowToVisit(Object.assign(formRow.slice(), { 1: 46330 }), map, OPT)), NOW).cells), []);
  const now = formRow.slice(); now[map.depth] = '얕음';
  sc.eq('⑫ 그사이 시트에서 같은 칸을 고쳤으면 잡는다', J(A.conflictCells(formRow, now, pt.cells)), ['depth']);
  sc.eq('⑫ 다른 칸이 바뀐 것은 부딪침이 아니다', J(A.conflictCells(formRow, Object.assign(formRow.slice(), { 5: '다른 내용' }), pt.cells)), []);
  const ids = [['기록ID'], ['C1'], [''], ['C2'], ['C1x']];
  sc.eq('⑫ 기록ID 로 줄 찾기 · 없으면 -1', J([A.findRowById(ids, 'C2'), A.findRowById(ids, 'C3')]), [4, -1]);
  sc.eq('⑫ 같은 기록ID 가 둘이면 -2 (쓰지 않는다)', A.findRowById([['기록ID'], ['C1'], ['C1']], 'C1'), -2);
  sc.eq("⑫ 칸 주소 — 탭 이름의 ' 는 두 번", A.a1("HB's 탭", 10, 5), "'HB''s 탭'!K5");
  sc.eq('⑫ 새 기록 꼴 — 오늘 · 지난번 구분', J([A.blankRecord('2026-11-07', { roles: ['청년부'] }).ymd, A.blankRecord('2026-11-07', { roles: ['청년부'] }).roles]), ['2026-11-07', ['청년부']]);
}
// ⑬ 할 일 체크 · 덧붙임
{
  const act = [A.ACT_TAB_HEAD, ['A1', 'C1', '가나다', '중보', '', '', '', '마침', '2026-11-06', ''], ['A2', 'C1', '가나다', '기타', '', '병문안 가기', '', '할 일', '', '']];
  const st = A.parseActionTab(act);
  sc.eq('⑬ 액션 탭 읽기 — 열쇠 = 기록ID|종류|내용', J(Object.keys(st)), ['C1|중보|', 'C1|기타|병문안 가기']);
  const v = { id: 'C1', name: '가나다', actions: [{ t: '중보', x: '', k: 'k1' }, { t: '연결', x: '', k: 'k2' }, { t: '기타', x: '병문안 가기', k: 'k4' }] };
  A.attachExtras({ visits: [v] }, st, {});
  sc.eq('⑬ 체크 붙이기 — 마침만 done', J(v.actions.map(a => a.done)), [true, false, false]);
  sc.eq('⑬ 액션 탭에 없는 할 일을 체크 → 한 줄 더한다', J(A.checkPlan(st, v, v.actions[1], true, '2026-11-07', 'A9')), { append: ['A9', 'C1', '가나다', '연결', '', '', '', '마침', '2026-11-07', ''] });
  sc.eq('⑬ 있는 줄은 상태 · 완료일만', J(A.checkPlan(st, v, v.actions[2], true, '2026-11-07', 'A9')), { update: { row: 3, cells: { '상태': '마침', '완료일': '2026-11-07' } } });
  sc.eq('⑬ 풀기 → 할 일 · 완료일 비움', J(A.checkPlan(st, v, v.actions[0], false, '2026-11-07', 'A9')), { update: { row: 2, cells: { '상태': '할 일', '완료일': '' } } });
  sc.eq('⑬ 기록ID 없는 기록(준비 전)은 체크가 안 붙는다', (() => { const w = { id: '', actions: [{ t: '중보', x: '' }] }; A.attachExtras({ visits: [w] }, { '|중보|': { st: '마침' } }, {}); return w.actions[0].done; })(), false);
  const ad = A.parseAddenda([['기록ID', '시각', '쓴 사람', '내용'], ['C1', '2026-11-07 10:00', 'a@b', '둘째'], ['C1', '2026-11-06 09:00', 'a@b', '첫째'], ['C2', '', '', ''], ['', 'x', 'y', '주인 없음']]);
  sc.eq('⑬ 덧붙임 — 기록마다 시각순 · 빈 줄 · 주인 없는 줄은 버린다', J([Object.keys(ad), ad.C1.map(x => x.x)]), [['C1'], ['첫째', '둘째']]);
  sc.eq('⑬ 기록ID 붙이기 상한', A.ID_PATCH_MAX <= 500, true);
}

// ⑭ 지우기 → 휴지통
{
  const H = HEAD.concat(['기록ID', '출처', '심방일', '수정', '확인', '보관']);
  const row = [46332.4, '11/4', '라마바', '청년부', '식사', '학교 이야기\n둘째 줄', '학교', '중보', '중간', 'C7', '폼', '2026-11-04', '', '', ''];
  const tr = A.trashRow(H, row, { id: 'C7', name: '라마바', ymd: '2026-11-04' }, '2026-11-07 10:00', 'a@b');
  sc.eq('⑭ 휴지통 줄 — 기록ID · 이름 · 심방일 · 지운 시각 · 사람 · 원래 줄', J(tr.slice(0, 5)), ['C7', '라마바', '2026-11-04', '2026-11-07 10:00', 'a@b']);
  sc.eq('⑭ 원래 줄은 빈 칸 빼고 머리글: 값', Object.keys(JSON.parse(tr[5])).length, 12);
  sc.eq('⑭ 되살리기 — 같은 머리글이면 같은 줄', J(A.restoreRow(H, tr[5]).row), J(row));
  const H2 = ['Timestamp', '장소 · 메모'].concat(H.slice(1));   // 그사이 폼에 질문이 하나 더 생겨 열이 밀렸다
  const rr = A.restoreRow(H2, tr[5]);
  sc.eq('⑭ 열이 밀려도 이름으로 제자리 · 새 칸은 빈 값', J([rr.row[0], rr.row[1], rr.row[3], rr.row[10]]), [46332.4, '', '라마바', 'C7']);
  const rl = A.restoreRow(H.filter(x => x !== '태그'), tr[5]);
  sc.eq('⑭ 지금 시트에 없는 칸은 lost 로 알린다', J(rl.lost), ['태그']);
  sc.eq('⑭ 깨진 원래 줄은 되살리지 않는다', A.restoreRow(H, '{깨짐').bad, true);
  const T = A.parseTrash([A.TRASH_HEAD, tr, ['C8', '가나다', '2026-10-31', '2026-11-07 11:00', 'a@b', '{"내용":"둘"}'], ['', '', '', '', '', '']]);
  sc.eq('⑭ 휴지통 목록 — 최근에 지운 것부터 · 빈 줄 버림 · 줄 번호', J(T.map(x => [x.id, x.row, x.text])), [['C8', 3, '둘'], ['C7', 2, '학교 이야기\n둘째 줄']]);
  sc.eq('⑭ 휴지통 줄 찾기는 기록ID 로 (같은 함수)', A.findRowById([['기록ID'], ['C7'], ['C8']], 'C8'), 3);
  // 코덱스 검토(PR 962) — 두 기기 · 끊김
  const map = A.headerMap(H).map;
  sc.eq('⑭ 읽은 줄이 그 기록인지 — 다른 기기가 앞줄을 지워 한 줄 밀렸으면 아니다', J([A.rowHasId(map, row, 'C7'), A.rowHasId(map, row, 'C8'), A.rowHasId(map, row, '')]), [true, false, false]);
  sc.eq('⑭ 휴지통 첫 줄 — 머리글 · 비었음 · 만들다 끊겨 백업이 먼저 · 남의 것', J([A.trashHeadState(A.TRASH_HEAD), A.trashHeadState([]), A.trashHeadState(tr), A.trashHeadState(['메모', '아무거나'])]), ['ok', 'empty', 'data', 'other']);
  const tv = [A.TRASH_HEAD, tr];
  sc.eq('⑭ 휴지통에 꼭 하나, 방금 적은 그대로일 때만 원래 줄을 지운다', J([A.backupMatches(tv, 'C7', tr[5]), A.backupMatches(tv, 'C7', '{}'), A.backupMatches([A.TRASH_HEAD, tr, tr], 'C7', tr[5]), A.backupMatches([A.TRASH_HEAD], 'C7', tr[5])]), [true, false, false, false]);
}

// ⑮ (1109-T) 나눈 이야기 — 주제 칸 · 주고받기. 시트에는 한 칸 글 그대로
{
  const P = x => J(A.parseTalk(x)), L = (w, t) => ({ w, t });
  sc.eq('⑮ 그냥 글(옛 기록 · 폼) = 주제 하나 · 메모 — 붙은 줄은 한 메모, 빈 줄이 가른다', P('허리가 아프셔서 기도함\n다음 달 다시 연락\n\n둘째 문단'),
    [{ title: '', tags: [], lines: [L('n', '허리가 아프셔서 기도함\n다음 달 다시 연락'), L('n', '둘째 문단')] }]);
  sc.eq('⑮ 그냥 글은 다시 써도 한 글자도 같다(■ 줄을 붙이지 않는다)', A.talkText(A.parseTalk('허리가 아프셔서 기도함\n다음 달 다시 연락\n\n둘째 문단')), '허리가 아프셔서 기도함\n다음 달 다시 연락\n\n둘째 문단');
  sc.eq("⑮ 예전 '나눈 이야기 N' 제목 줄도 주제 칸으로", J(A.parseTalk('나눈 이야기 1\n이사 준비로 바쁨\n\n나눈 이야기 2\n딸 수능 기도 부탁').map(tp => [tp.title, tp.lines.map(l => l.t)])), [['', ['이사 준비로 바쁨']], ['', ['딸 수능 기도 부탁']]]);
  const TXT = '■ 어머님 수술 #건강 #가정\n성도: 다음 주 화요일에 수술해요.\n나: 전날 같이 기도해요.\n성도: 사흘 입원\n\n목소리가 지쳐 있었음\n\n■ #자녀 문제\n성도: 큰아이가 입대해요.\n\n■ 구역 모임\n나: 천천히 오셔도 돼요.';
  const T = A.parseTalk(TXT);
  sc.eq('⑮ ■ 줄 = 제목 · 태그(띄어쓰기 든 태그도 \' #\' 로 가른다)', J(T.map(tp => [tp.title, tp.tags])), [['어머님 수술', ['건강', '가정']], ['', ['자녀 문제']], ['구역 모임', []]]);
  sc.eq('⑮ 줄 맨 앞 성도: · 나: = 누가 한 말 · 빈 줄 뒤 이름표 없는 줄 = 메모', J(T[0].lines), [L('s', '다음 주 화요일에 수술해요.'), L('m', '전날 같이 기도해요.'), L('s', '사흘 입원'), L('n', '목소리가 지쳐 있었음')]);
  sc.eq('⑮ 새 모양 글 → 칸 → 글 이 같다', A.talkText(T), TXT);
  sc.eq('⑮ 한 말이 여러 줄이면 이어 붙는다 · 글 가운데의 나: 는 그냥 글 · 전각 콜론', J(A.parseTalk('성도: 첫 줄\n둘째 줄 나: 여기\n나：좋아요')[0].lines), [L('s', '첫 줄\n둘째 줄 나: 여기'), L('m', '좋아요')]);
  sc.eq('⑮ 메모는 앞 말과 빈 줄로 떼어 쓴다(안 그러면 다시 읽을 때 앞 말에 붙는다)', A.talkText([{ title: '', tags: [], lines: [L('s', '가'), L('n', '나'), L('n', '다'), L('m', '라')] }]), '성도: 가\n\n나\n\n다\n나: 라');
  sc.eq('⑮ 빈 말 · 빈 칸은 빠지고, 한 말 안의 빈 줄은 접힌다', A.talkText([{ title: '', tags: [], lines: [L('s', '  '), L('n', '')] }, { title: '둘', tags: [' 건강 ', '건강'], lines: [L('s', '가\n\n나 ')] }, { title: '', tags: [], lines: [] }]), '■ 둘 #건강\n성도: 가\n나');
  sc.eq('⑮ 맨 앞 칸이 제목 없이 말만 있고 뒤에 칸이 있으면 뒤 칸만 ■', A.talkText([{ title: '', tags: [], lines: [L('n', '가')] }, { title: '', tags: [], lines: [L('n', '나')] }]), '가\n\n■\n나');
  sc.eq('⑮ 칸 태그 모으기 · 목록 한 줄(이름표 · ■ 없이)', J([A.talkTags(T), A.talkPreview(TXT), A.talkPreview('■ 제목만'), A.talkPreview('')]), [['건강', '가정', '자녀 문제'], '다음 주 화요일에 수술해요.', '제목만', '']);
  sc.eq('⑮ 입력줄 차례 — 성도 ↔ 나, 메모는 그대로 · 이름표 누르면 성도 → 나 → 메모', J(['s', 'm', 'n'].map(A.talkNext).concat(['s', 'm', 'n'].map(A.talkCycle))), ['m', 's', 'n', 'm', 'n', 's']);
  sc.eq('⑮ 여러 줄 붙여 넣기 — 이름표 · ■ 는 알아보고, 없는 줄은 고른 사람 말로', J(A.talkPaste('■ 새 주제\n첫 말\n나: 내 말\n둘째 말', 's').map(tp => [tp.title, tp.lines])), [['새 주제', [L('s', '첫 말'), L('m', '내 말'), L('s', '둘째 말')]]]);
  sc.eq('⑮ 메모로 붙여 넣으면 붙은 줄은 한 메모', J(A.talkPaste('가\n나', 'n')[0].lines), [L('n', '가\n나')]);
  // 기록 태그 = 칸 태그 ∪ 직접 고른 것
  const H = HEAD.concat(['기록ID', '출처', '심방일', '수정', '확인', '보관']), map = A.headerMap(H).map;
  const row = ['', '11/9', '가나다', '장년부', '전화', TXT, '건강, 가정, 자녀 문제, 신앙', '', '깊음', 'C1', '앱', '2026-11-09', '', '', ''];
  const v = A.buildModel([H, row], { tags: OPT.tags, cutoff: '' }).visits[0], r = A.recordFromVisit(v);
  sc.eq('⑮ (T6) 고치기 입력 꼴의 태그 = 기록 태그 그대로(칸 태그도 정리 알약에 켜짐)', J([r.tags, r.tagsEtc]), [['건강', '가정', '신앙'], '자녀 문제']);
  sc.eq('⑮ 저장하면 태그 칸 그대로', A.recordCells(r).tags, '건강, 가정, 신앙, 자녀 문제');
  sc.eq('⑮ 안 바꾸고 저장 → 칸이 하나도 안 바뀐다(태그 순서만 다른 것도 같은 값)', A.editPatch(H, map, row, r, 0).cells.length, 0);
  const r2 = J(r); A.talkTagSync(r2, ['건강', '가정', '자녀 문제'], ['자녀 문제'], OPT.tags); r2.text = A.talkText(A.parseTalk(TXT).slice(1));
  sc.eq('⑮ 칸을 지우면 그 칸에만 있던 태그는 꺼진다(직접 고른 것은 남음)', A.recordCells(r2).tags, '신앙, 자녀 문제');
  const r3 = { tags: ['신앙'], tagsEtc: '' }; A.talkTagSync(r3, [], ['건강', '새말'], OPT.tags);
  sc.eq('⑮ 칸에서 켠 태그 → 알약에 있으면 알약, 없으면 직접 적기 · 이미 켜진 것은 그대로', J([r3.tags, r3.tagsEtc]), [['신앙', '건강'], '새말']);
  A.talkTagSync(r3, ['건강', '새말'], [], OPT.tags);
  sc.eq('⑮ 칸에서 끄면 정리 태그에서도 꺼짐', J([r3.tags, r3.tagsEtc]), [['신앙'], '']);
  sc.eq('⑮ 새 기록 — 칸 태그만 있어도 태그 칸에 들어간다', A.recordCells(Object.assign(A.blankRecord('2026-11-09', null), { name: '가', text: '■ #건강\n성도: 가' })).tags, '건강');
  // 성도 화면 주제로 보기
  const V = [{ key: 'a', ymd: '2026-11-09', text: TXT, allTags: ['건강'] }, { key: 'b', ymd: '2026-10-12', text: '그냥 메모', allTags: ['건강', '신앙'] }, { key: 'c', ymd: '2026-09-01', text: '가\n\n■ 둘\n나', allTags: ['직장'] }];
  const it = A.talkTopicsOf(V);
  sc.eq('⑮ 주제 펼치기 — 칸마다 · 칸 하나뿐인 옛 기록은 기록 태그 · 칸 여럿인데 태그 없는 칸은 태그 없음', J(it.map(x => [x.key, x.i, x.tags])), [['a', 0, ['건강', '가정']], ['a', 1, ['자녀 문제']], ['a', 2, []], ['b', 0, ['건강', '신앙']], ['c', 0, []], ['c', 1, []]]);
  sc.eq('⑮ 태그별 칸 수 — 많은 순 · 같으면 가나다', J(A.talkTagCounts(it)), [{ t: '건강', n: 2 }, { t: '가정', n: 1 }, { t: '신앙', n: 1 }, { t: '자녀 문제', n: 1 }]);
}
// ⑯ 속성 · 폼 맞추기
{
  const S0 = A.formSummary(FORM), qid = t => S0.find(q => q.title === t).qid;
  const HEADA = A.TABS['속성'];
  // 폼을 그대로 탭에 옮긴 것처럼 줄을 만들어 주는 도구
  const tabFrom = (plan, base, noMark) => { const v = (base || [HEADA]).map(r => r.slice()); plan.append.forEach(r => v.push(r)); plan.update.concat(noMark ? [] : plan.mark).forEach(u => { v[u.row - 1][HEADA.indexOf(u.k)] = u.v; }); return v; };
  const sumWith = (title, opts) => S0.map(q => q.title === title ? Object.assign({}, q, { options: opts }) : q);
  sc.eq('⑯ 폼 요약에 질문 자리 · 종류', J([S0[3].idx, S0[3].ctype]), [3, 'CHECKBOX']);
  const seed = A.planAttrSync(S0, A.parseAttrRows([HEADA]));
  sc.eq('⑯ 처음 — 폼 선택지를 탭으로 (구분 7 · 방식 5 · 태그 6 · 액션 3) · 폼은 안 고친다', J([seed.append.length, Object.keys(seed.form).length, seed.n.fromForm]), [21, 0, 21]);
  sc.eq('⑯ 대화 깊이는 맞추지 않는다', seed.append.some(r => r[0] === '대화 깊이'), false);
  const T1 = tabFrom(seed), R1 = A.parseAttrRows(T1);
  sc.eq('⑯ 한 번 맞추면 다시 맞춰도 할 일 없음', J(A.planAttrSync(S0, R1)), J({ append: [], update: [], mark: [], form: {}, n: { fromForm: 0, toForm: 0, hidFromForm: 0, removeFromForm: 0, heldBack: 0 } }));
  // 폼에서 '진로' 를 더했다
  const p2 = A.planAttrSync(sumWith('태그', OPT.tags.concat(['진로'])), R1);
  sc.eq('⑯ 폼에서 새로 → 탭에 한 줄(맞춘 표시와 함께)', J(p2.append), [['태그', '진로', '', 7, '', '', qid('태그'), '']]);
  // 앱에서 '관계' 를 더했다(폼 질문 번호 없음)
  const T3 = T1.concat([['태그', '관계', '', 7, '', '', '', '']]), p3 = A.planAttrSync(S0, A.parseAttrRows(T3));
  sc.eq('⑯ 앱에서 새로 → 폼 선택지 끝에 · 맞춘 표시는 따로(폼 고치기 뒤에 쓴다)', J([p3.form[qid('태그')], p3.mark, p3.update]), [OPT.tags.concat(['관계']), [{ row: T3.length, k: '폼 질문 번호', v: qid('태그') }], []]);
  // (코덱스 검토 PR 976) 폼 고치기가 실패해 맞춘 표시가 안 남았다 → 다음에도 숨기지 않고 다시 폼에 더하려 한다
  const p3b = A.planAttrSync(S0, A.parseAttrRows(tabFrom(p3, T3, true)));
  sc.eq('⑯ 폼 고치기가 실패했으면 다음 맞춤도 숨기지 않고 다시 폼에 더한다', J([p3b.n.toForm, p3b.n.hidFromForm, p3b.update]), [1, 0, []]);
  sc.eq('⑯ 그다음엔 할 일 없음', A.planAttrSync(sumWith('태그', OPT.tags.concat(['관계'])), A.parseAttrRows(tabFrom(p3, T3))).update.length, 0);
  // 폼에서 '학교' 를 뺐다
  const p4 = A.planAttrSync(sumWith('태그', OPT.tags.filter(x => x !== '학교')), R1);
  sc.eq('⑯ 폼에서 뺌 → 앱에서 숨김 (폼은 안 고침)', J([p4.update.map(u => [T1[u.row - 1][1], u.k]), Object.keys(p4.form)]), [[['학교', '숨김']], []]);
  // 앱에서 '건강' 을 숨겼다
  const T5 = T1.map(r => r.slice()); T5[T5.findIndex(r => r[1] === '건강')][4] = '숨김';
  const p5 = A.planAttrSync(S0, A.parseAttrRows(T5));
  sc.eq('⑯ 앱에서 숨김 → 폼에서 뺀다', J(p5.form[qid('태그')]), OPT.tags.filter(x => x !== '건강'));
  sc.eq('⑯ 숨긴 값이 폼에 없으면 할 일 없음', Object.keys(A.planAttrSync(sumWith('태그', OPT.tags.filter(x => x !== '건강')), A.parseAttrRows(T5)).form).length, 0);
  // 한꺼번에 많이 숨겨도 폼에서는 다섯까지만
  const T6 = T1.map(r => r.slice()); T6.forEach((r, i) => { if (i && r[0] === '구분') r[4] = '숨김'; });
  const p6 = A.planAttrSync(S0, A.parseAttrRows(T6));
  sc.eq('⑯ 폼에서 빼기는 한 번에 다섯까지 · 나머지는 미룬다', J([p6.n.removeFromForm, p6.n.heldBack, p6.form[qid('구분')].length]), [A.FORM_REMOVE_MAX, 2, 2]);
  sc.eq('⑯ 같은 값이 두 줄이어도 하나로 읽는다', A.parseAttrRows(T1.concat([T1[1].slice()])).length, 21);
  // 폼 요청 모양
  const FR = JSON.parse(JSON.stringify(FORM)); FR.items.forEach((it, i) => { it.itemId = 'i' + i; });
  const rq = A.formUpdateRequests(FR, { [qid('태그')]: ['신앙', '관계'] });
  sc.eq('⑯ 폼 요청 — 선택지만 · 기타 칸은 끝에 그대로 · 자리 번호', J([rq.length, rq[0].updateItem.location.index, rq[0].updateItem.updateMask, rq[0].updateItem.item.questionItem.question.choiceQuestion.options]),
    [1, 6, 'questionItem.question.choiceQuestion.options', [{ value: '신앙' }, { value: '관계' }, { isOther: true }]]);
  const pq = A.placeQuestionRequest(FR);
  sc.eq("⑯ '장소 · 메모' 질문 — '전화 / 만남' 바로 뒤에 짧은 글로", J([pq.createItem.location.index, pq.createItem.item.title, pq.createItem.item.questionItem.question.textQuestion.paragraph]), [5, '장소 · 메모', false]);
  sc.eq("⑯ 이미 있으면 더하지 않는다", A.placeQuestionRequest({ items: FR.items.concat([{ title: '장소 · 메모', questionItem: { question: { textQuestion: {} } } }]) }), null);
  // 기타 후보
  const vs = [{ rolesEtc: ['두나미스'], tagsEtc: ['관계'] }, { rolesEtc: ['두나미스', '새가족'], tagsEtc: [] }, { rolesEtc: ['청년부'] }];
  sc.eq('⑯ 기타 글 후보 — 많이 나온 것부터 · 이미 선택지인 것은 빼고', J(A.etcCandidates(vs, '구분', R1)), [{ val: '두나미스', n: 2 }, { val: '새가족', n: 1 }]);
}

// ⑰ 계획 · 캘린더
{
  const PH = ['계획ID', '성도', '날짜', '시간', '방식', '장소', '물어볼 것', '상태', '캘린더 일정ID', '기록ID'];
  const P = A.parsePlans([PH, ['P1', '가나다', '2026-11-10', '14:00', '전화', '', '근황', '', 'E1', ''], ['P2', '라마바', 46340, 0.5625, '', '', '', '예정', '없음', ''], ['', 'x'], ['P3', '사아자', '2026-11-12', '', '', '', '', '기록됨', 'E3', 'C9']]);
  sc.eq('⑰ 계획 줄 — 빈 상태는 예정 · 시트 날짜 숫자 · 시간 숫자 · 계획ID 없는 줄 버림', J(P.map(p => [p.id, p.date, p.time, p.status, p.evId])), [['P1', '2026-11-10', '14:00', '예정', 'E1'], ['P2', '2026-11-14', '13:30', '예정', '없음'], ['P3', '2026-11-12', '', '기록됨', 'E3']]);
  sc.eq('⑰ 일정 제목 = 앞 글자 + 이름 + 뒤 글자', J([A.calTitle('가나다'), A.calTitle(' 가나다 ', '심방 · ', ''), A.calTitle('가나다', '', ' 심방')]), ['가나다', '심방 · 가나다', '가나다 심방']);
  const b1 = A.calEventBody(P[0], '', '', 'Asia/Seoul'), b2 = A.calEventBody(Object.assign({}, P[0], { time: '' })), b3 = A.calEventBody(Object.assign({}, P[0], { time: '23:30' }), '', '', 'Asia/Seoul', true);
  sc.eq('⑰ 일정 — 시간 있으면 한 시간 · 없으면 하루 종일 · 자정 넘김 · 기록됨도 ✓ 없음', J([b1.start, b1.end, b2.start, b2.end, b3.end.dateTime, b3.summary]),
    [{ dateTime: '2026-11-10T14:00:00', timeZone: 'Asia/Seoul' }, { dateTime: '2026-11-10T15:00:00', timeZone: 'Asia/Seoul' }, { date: '2026-11-10' }, { date: '2026-11-11' }, '2026-11-11T00:30:00', '가나다']);
  sc.eq('⑰ 일정엔 표식만 — 장소 · 물어볼 것은 안 싣는다', J([b1.extendedProperties.private, Object.keys(b1).sort()]), [{ careApp: 'care', careId: 'P1' }, ['end', 'extendedProperties', 'start', 'summary']]);
  sc.eq('⑰ 일정 시각 읽기 (이 기기 시각)', J([A.evWhen({ start: { dateTime: '2026-11-10T05:00:00Z' } }), A.evWhen({ start: { date: '2026-11-11' } })]), [{ date: '2026-11-10', time: '14:00' }, { date: '2026-11-11', time: '' }]);
  const ev = (id, care, when, extra) => Object.assign({ id, status: 'confirmed', summary: '가나다', start: when.includes('T') ? { dateTime: when } : { date: when }, extendedProperties: { private: { careApp: 'care', careId: care } } }, extra || {});
  const E1 = ev('E1', 'P1', '2026-11-10T05:00:00Z');
  const none = A.planCalSync([P[0]], [E1]);
  sc.eq('⑰ 같으면 할 일 없음', J([none.planCells, none.create, none.patch, none.del]), [[], [], [], []]);
  const mv = A.planCalSync([P[0]], [ev('E1', 'P1', '2026-11-11T01:00:00Z')]);
  sc.eq('⑰ 캘린더에서 옮김 → 계획 날짜 · 시간이 따라간다', J(mv.planCells), [{ id: 'P1', row: 2, cells: { '날짜': '2026-11-11', '시간': '10:00' } }]);
  const cx = A.planCalSync([P[0]], [ev('E1', 'P1', '2026-11-10T05:00:00Z', { status: 'cancelled' })]);
  sc.eq('⑰ 캘린더에서 지움 → 계획 취소됨 · 일정은 건드리지 않는다', J([cx.planCells, cx.del]), [[{ id: 'P1', row: 2, cells: { '상태': '취소됨' } }], []]);
  sc.eq('⑰ 일정을 목록에서 못 찾으면 아무것도 안 한다', J(A.planCalSync([P[0]], []).planCells), []);
  sc.eq("⑰ '캘린더에 안 넣음' 계획은 건드리지 않는다", J(A.planCalSync([P[1]], [])), J({ planCells: [], create: [], patch: [], del: [], n: { moved: 0, canceled: 0, created: 0, adopted: 0, dup: 0, titled: 0, heldBack: 0 } }));
  const P0n = Object.assign({}, P[0], { evId: '' });
  sc.eq('⑰ 일정ID 가 빈 계획 → 만든다', J(A.planCalSync([P0n], []).create), ['P1']);
  const ad = A.planCalSync([P0n], [E1]);
  sc.eq('⑰ 만들다 끊긴 일정(표식 있음)이 있으면 새로 만들지 않고 이어 붙인다', J([ad.create, ad.planCells]), [[], [{ id: 'P1', row: 2, cells: { '캘린더 일정ID': 'E1' } }]]);
  const dp = A.planCalSync([P[0]], [E1, ev('E1b', 'P1', '2026-11-10T05:00:00Z')]);
  sc.eq('⑰ 두 기기가 같이 만든 여벌 일정은 지운다(계획이 가리키는 것은 남김)', J([dp.del, dp.n.dup]), [['E1b'], 1]);
  const many = A.planCalSync([P[0]], [E1].concat([1, 2, 3, 4, 5, 6, 7].map(i => ev('X' + i, 'P1', '2026-11-10T05:00:00Z'))));
  sc.eq('⑰ 지우기는 한 번에 다섯까지', J([many.del.length, many.n.heldBack]), [A.CAL_DEL_MAX, 2]);
  const other = A.planCalSync([P[0]], [E1, { id: 'Z', status: 'confirmed', summary: '남의 일정', start: { date: '2026-11-10' } }]);
  sc.eq('⑰ 우리 표식이 없는 일정은 절대 안 지운다', J(other.del), []);
  // 1217 제목 앞 숫자 시간 표기 — 종일 일정에 적어 둔 시간을 읽고, 제목에서 지우지 않는다
  sc.eq('⑰ 제목 앞 시간 표기 읽기 (12 · 19.3 · 10.10 · 뒤가 우리 제목일 때만)', J([A.evTitleTime('12 가나다', '가나다'), A.evTitleTime('19.3 가나다', '가나다'), A.evTitleTime('10.10 가나다', '가나다'), A.evTitleTime('12 남의 일정', '가나다'), A.evTitleTime('가나다', '가나다')]),
    [{ tok: '12', time: '12:00' }, { tok: '19.3', time: '19:30' }, { tok: '10.10', time: '10:10' }, null, null]);
  const PnoT = Object.assign({}, P[0], { time: '' });
  const tok = A.planCalSync([PnoT], [ev('E1', 'P1', '2026-11-10', { summary: '12 가나다' })]);
  sc.eq('⑰ 종일 일정 제목 12 → 계획 시간 12:00 으로 따라가고 제목은 안 고친다', J([tok.planCells, tok.patch]), [[{ id: 'P1', row: 2, cells: { '날짜': '2026-11-10', '시간': '12:00' } }], []]);
  const tokSame = A.planCalSync([Object.assign({}, P[0], { time: '12:00' })], [ev('E1', 'P1', '2026-11-10', { summary: '12 가나다' })]);
  sc.eq('⑰ 제목 표기와 계획 시간이 같으면 할 일 없음 (시간을 지우지 않는다)', J([tokSame.planCells, tokSame.patch]), [[], []]);
  sc.eq('⑰ 종일↔시간 전환 PATCH 는 반대 칸을 null 로 비운다', /function evPatchBody[\s\S]{0,300}date: null[\s\S]{0,120}dateTime: null/.test(HTML), true);
  sc.eq('⑰ 제목이 다르면(앞뒤 글자를 바꿈) 일정 제목을 고친다', J(A.planCalSync([P[0]], [E1], '심방 · ', '').patch), [{ evId: 'E1', body: { summary: '심방 · 가나다' } }]);
  const dn = A.planCalSync([P[2]], [ev('E3', 'P3', '2026-11-12', { summary: '✓ 사아자' })]);
  sc.eq('⑰ (1113-E 7) 기록됨도 ✓ 없이 — 예전에 ✓ 를 붙인 일정은 제목을 고쳐 뺀다', J(dn.patch), [{ evId: 'E3', body: { summary: '사아자' } }]);
  sc.eq('⑰ (1113-E 7) 이미 ✓ 없는 기록됨 일정은 그대로', J(A.planCalSync([P[2]], [ev('E3', 'P3', '2026-11-12', { summary: '사아자' })]).patch), []);
  const cc = A.planCalSync([Object.assign({}, P[0], { status: '취소됨' })], [E1]);
  sc.eq('⑰ 앱에서 취소했는데 일정이 남아 있으면 지운다', J(cc.del), ['E1']);
  sc.eq('⑰ 계획 탭 줄 — 머리글 이름으로 자리', J(A.planRow(['상태', '계획ID', '성도', '메모'], { id: 'P9', name: '가나다', status: '예정' })), ['예정', 'P9', '가나다', '']);
  const rf = A.recordFromPlan(Object.assign({}, P[0], { place: '카페' }), { '가나다': { roles: ['장년부'] } });
  sc.eq('⑰ 계획 → 기록 꼴 — 이름 · 날짜 · 방식 · 장소 · 지난 구분', J([rf.name, rf.ymd, rf.method, rf.place, rf.roles]), ['가나다', '2026-11-10', '전화', '카페', ['장년부']]);
  const why = A.planWhyFor({ visits: [{ ymd: '2026-10-31', text: '\n직장 일이 힘들다고 함\n둘째 줄', actions: [{ t: '중보', done: false }, { t: '기타', x: '병문안', done: false }, { t: '보고', done: true }] }] });
  sc.eq('⑰ 제안의 물어볼 것 — 남은 할 일 · 지난 이야기 첫 줄', why, '남은 할 일: 중보, 병문안\n지난번(10/31): 직장 일이 힘들다고 함');
}

// ⑱ 할 일 → BLOCK7 할일
{
  const v = { id: 'C1', name: ' 가나다 ', text: '아주 사적인 이야기', actions: [] };
  sc.eq('⑱ 보낼 글 — 종류 · 이름 (기타는 그 글, 세부는 붙여서)', [A.b7Text(v, { t: '중보', x: '' }), A.b7Text(v, { t: '기타', x: '병문안 가기' }), A.b7Text(v, { t: '연결', x: '셀' })], ['중보 · 가나다', '병문안 가기 · 가나다', '연결 셀 · 가나다']);
  const n = A.b7Note('  중보 ·\n가나다 ', '2026-11-09', 1700000000000, 'N1');
  sc.eq('⑱ 쪽지 — BLOCK7 받기 꼴 {id, from, date, sec, text, at} · 줄바꿈은 한 칸 · sec 비움(첫 구간)', J(n), { id: 'N1', from: 'care', date: '2026-11-09', sec: '', text: '중보 · 가나다', at: 1700000000000 });
  sc.eq('⑱ 쪽지에 나눈 이야기는 없다', JSON.stringify(n).includes('사적인'), false);
  sc.eq('⑱ 빈 글 · 틀린 날짜는 보내지 않는다 · 200자까지', [A.b7Note('  ', '2026-11-09', 1, 'x'), A.b7Note('a', '11/9', 1, 'x'), A.b7Note('가'.repeat(300), '2026-11-09', 1, 'x').text.length], [null, null, 200]);
  const act = [A.ACT_TAB_HEAD, ['A1', 'C1', '가나다', '중보', '', '', '', '할 일', '', '2026-11-08']];
  const st = A.parseActionTab(act);
  sc.eq("⑱ 액션 탭의 'BLOCK7 할일' 칸을 읽는다", st['C1|중보|'].b7, '2026-11-08');
  const w = { id: 'C1', actions: [{ t: '중보', x: '' }, { t: '연결', x: '' }] }; A.attachExtras({ visits: [w] }, st, {});
  sc.eq('⑱ 할 일에 보낸 날이 붙는다 (안 보낸 것은 빈 칸)', [w.actions[0].b7, w.actions[1].b7], ['2026-11-08', '']);
  sc.eq("⑱ 보낸 날 적기 — 줄이 있으면 'BLOCK7 할일' 칸만 (상태는 그대로)", J(A.b7MarkPlan(st, v, { t: '중보', x: '' }, '2026-11-09', 'A9')), { update: { row: 2, cells: { 'BLOCK7 할일': '2026-11-09' } } });
  const ap = A.b7MarkPlan(st, v, { t: '기타', x: '병문안' }, '2026-11-09', 'A9').append;
  sc.eq("⑱ 줄이 없으면 '할 일' 상태로 한 줄 — 칸 자리는 액션 탭 머리글대로", [ap.length, ap[A.ACT_TAB_HEAD.indexOf('상태')], ap[A.ACT_TAB_HEAD.indexOf('BLOCK7 할일')], ap[A.ACT_TAB_HEAD.indexOf('내용')]], [A.ACT_TAB_HEAD.length, '할 일', '2026-11-09', '병문안']);
}

// ⑲ 기록도 '심방' 캘린더에
{
  const vs = [{ id: 'C1', name: '가나다', ymd: '2026-10-05' }, { id: 'C2', name: '라마바', ymd: '2026-09-30' }, { id: 'C3', name: '사아자', ymd: '2026-11-02' }, { id: '', name: '준비 전', ymd: '2026-11-03' }, { id: 'C5', name: '보관', ymd: '2026-11-04', archived: true }];
  const rev = (id, rec, date, o) => Object.assign({ id, status: 'confirmed', summary: '' + ({ C1: '가나다', C3: '사아자' }[rec] || rec), start: { date }, end: { date }, extendedProperties: { private: { careApp: 'care', careRec: rec, careSheet: 'S' } } }, o || {});
  const O = (o) => Object.assign({ sheet: 'S', readOk: true }, o || {});
  sc.eq('⑲ 기준 날짜는 HB 결정대로 2026-10-01', A.REC_CAL_FROM, '2026-10-01');
  const r0 = A.recCalSync(vs, [], [], O());
  sc.eq('⑲ 2026-10-01 부터 · 기록ID 있는 것 · 보관 아닌 것만 만든다', J(r0.create), ['C1', 'C3']);
  const b = A.recEventBody(vs[0], '심방 · ', '', 'S');
  sc.eq('⑲ 일정 — (1113-E ✓ 없음) 제목(앞뒤 글자) · 그날 하루 종일 · 표식 careRec', J([b.summary, b.start, b.end, b.extendedProperties.private]), ['심방 · 가나다', { date: '2026-10-05' }, { date: '2026-10-06' }, { careApp: 'care', careRec: 'C1', careSheet: 'S' }]);
  sc.eq('⑲ 기록 일정은 계획 표식(careId)이 아니다 · 그래도 우리 것', [A.evCareId(b), A.evRecId(b), A.evOurs(b), A.evOurs({ summary: '남의 것' })], ['', 'C1', true, false]);
  const plans = [{ id: 'P1', recId: 'C3', evId: 'E9', status: '기록됨' }];
  sc.eq('⑲ 계획에서 온 기록(계획 일정이 있음)은 건너뛴다', J(A.recCalSync(vs, plans, [], O()).create), ['C1']);
  sc.eq("⑲ 계획이 '캘린더에 안 넣음' 이었으면 기록 일정은 만든다", J(A.recCalSync(vs, [{ recId: 'C3', evId: '없음' }], [], O()).create), ['C1', 'C3']);
  const same = A.recCalSync(vs, [], [rev('E1', 'C1', '2026-10-05'), rev('E3', 'C3', '2026-11-02')], O());
  sc.eq('⑲ 같으면 할 일 없음', J([same.create, same.patch, same.del]), [[], [], []]);
  const mv = A.recCalSync(vs, [], [rev('E1', 'C1', '2026-10-09'), rev('E3', 'C3', '2026-11-02', { summary: '사아자 메모' })], O());
  sc.eq('⑲ 날짜 · 제목은 시트가 이긴다 — 옮긴 일정은 기록 날짜로 · 고친 제목은 되돌림', J(mv.patch), [{ evId: 'E1', body: { start: { date: '2026-10-05' }, end: { date: '2026-10-06' } } }, { evId: 'E3', body: { summary: '사아자' } }]);
  sc.eq('⑲ 시간 있는 일정으로 바뀌었으면 하루 종일로 되돌림', J(A.recCalSync(vs, [], [rev('E1', 'C1', '2026-10-05', { start: { dateTime: '2026-10-05T10:00:00+09:00' } }), rev('E3', 'C3', '2026-11-02')], O()).patch.map(x => Object.keys(x.body))), [['start', 'end']]);
  const gone = A.recCalSync(vs, [], [rev('E1', 'C1', '2026-10-05'), rev('E3', 'C3', '2026-11-02'), rev('EX', 'C99', '2026-10-20'), rev('EO', 'C2', '2026-09-30')], O());
  sc.eq('⑲ 지운 기록 · 기준 날짜 앞 기록의 일정은 지운다', J(gone.del.sort()), ['EO', 'EX']);
  sc.eq('⑲ 시트를 못 읽었으면 하나도 안 지운다', J(A.recCalSync([], [], [rev('EX', 'C99', '2026-10-20')], O({ readOk: false })).del), []);
  sc.eq('⑲ 이미 지운(cancelled) 일정 · 남의 일정은 건드리지 않는다', J(A.recCalSync(vs, [], [rev('E1', 'C1', '2026-10-05'), rev('E3', 'C3', '2026-11-02'), rev('EZ', 'C99', '2026-10-20', { status: 'cancelled' }), { id: 'N', status: 'confirmed', summary: '✓ 가나다', start: { date: '2026-10-05' } }], O()).del), []);
  const many = A.recCalSync(vs, [], [rev('E1', 'C1', '2026-10-05'), rev('E3', 'C3', '2026-11-02')].concat([1, 2, 3, 4, 5, 6, 7].map(i => rev('G' + i, 'Cg' + i, '2026-10-20'))), O());
  sc.eq('⑲ 지우기는 한 번에 다섯까지', J([many.del.length, many.n.heldBack]), [A.REC_DEL_MAX, 2]);
  const dup = A.recCalSync(vs, [], [rev('E1', 'C1', '2026-10-05'), rev('E1b', 'C1', '2026-10-05'), rev('E3', 'C3', '2026-11-02')], O());
  sc.eq('⑲ 같은 기록의 여벌 일정은 하나만 남긴다', J(dup.del), ['E1b']);
  const lots = Array.from({ length: 40 }, (_, i) => ({ id: 'L' + i, name: 'n' + i, ymd: '2026-10-10' }));
  // (코덱스 검토 PR 983) ① 다른 시트의 기록 일정은 지우지 않는다 ② 마지막 기록을 지워 시트가 비어도(제대로 읽었으면) 일정을 지운다
  const other = A.recCalSync(vs, [], [rev('E1', 'C1', '2026-10-05'), rev('E3', 'C3', '2026-11-02'), rev('EA', 'CA1', '2026-10-20', { extendedProperties: { private: { careApp: 'care', careRec: 'CA1', careSheet: 'OTHER' } } }), rev('EN', 'CN1', '2026-10-20', { extendedProperties: { private: { careApp: 'care', careRec: 'CN1' } } })], O());
  sc.eq('⑲ 다른 시트(또는 시트 표시 없는) 기록 일정은 지우지 않는다', J(other.del), []);
  sc.eq('⑲ 마지막 기록을 지워 시트가 비어도 — 제대로 읽었으면 그 일정을 지운다', J(A.recCalSync([], [], [rev('EX', 'C99', '2026-10-20')], O()).del), ['EX']);
  sc.eq('⑲ 만들기는 한 번에 30까지(나머지는 다음에)', J([A.recCalSync(lots, [], [], O()).create.length, A.recCalSync(lots, [], [], O()).n.heldBack]), [A.REC_CREATE_MAX, 10]);
}

// ⑳ 출석 (1108-A) — 이름 · 내용은 모두 지어낸 것
{
  sc.eq("⑳ 탭 이름 '출석' · 머리글 — '예배 · 모임' (예배 · 부서 모임 · 개인 기도)", [A.ATT_TAB, A.ATT_HEAD[3]], ['출석', '예배 · 모임']);
  sc.eq('⑳ 고르는 칩에 모임 · 개인 기도도', ['부서 모임', '개인 기도'].every(x => A.ATT_SVC.includes(x)), true);
  const vals = [['출석ID', '날짜', '성도', '예배 · 모임', '언제 왔나', '언제 갔나', '자리', '함께', '메모', '적은 시각'],
    ['T1', '2026-11-01', '가나다', '주일 3부', '', '', '맨 앞', '', '', ''], ['T2', 46334, '가 나다', '주일 3부', '', '', '맨 앞', '', '두 줄\n메모', ''], ['T3', '2026-11-08', '라마바', '개인 기도', '', '', '', '', '', ''], ['', '', '', '', '', '', '', '', '', '']];
  const P = A.parseAttend(vals);
  sc.eq('⑳ 탭 읽기 — 최근 먼저(같은 날이면 나중에 적은 줄 먼저) · 날짜 숫자도 · 빈 줄 건너뜀 · 메모 줄바꿈 그대로', J(P.map(a => [a.id, a.date, a.row])), [['T3', '2026-11-08', 4], ['T2', '2026-11-08', 3], ['T1', '2026-11-01', 2]]);
  sc.eq('⑳ 열은 머리글 이름으로 — 순서가 달라도', J(A.parseAttend([['성도', '출석ID', '날짜'], ['가나다', 'T9', '2026-11-08']]).map(a => [a.id, a.name, a.date])), [['T9', '가나다', '2026-11-08']]);
  sc.eq('⑳ 사람 맞추기는 띄어쓰기 무시', A.attendOf(P, '가나다').map(a => a.id), ['T2', 'T1']);
  sc.eq('⑳ 자주 온 예배 · 자리를 새로 적을 때 미리', J(A.attHabit(P, '가나다')), { svc: '주일 3부', seat: '맨 앞' });
  sc.eq('⑳ 줄 만들기 — 머리글 자리대로', J(A.attRow(['성도', '출석ID', '모르는 칸', '날짜'], { id: 'T5', name: '가나다', date: '2026-11-08' })), ['가나다', 'T5', '', '2026-11-08']);
  sc.eq('⑳ 고치기 — 바뀐 칸만', J(A.attPatch(P[2], Object.assign({}, P[2], { seat: '둘째 줄' }))), { '자리': '둘째 줄' });
  sc.eq('⑳ 안 바꾸면 쓸 칸 없음', J(A.attPatch(P[2], Object.assign({}, P[2]))), {});
  sc.eq('⑳ 이름 · 날짜 없으면 안 적는다', J([A.validateAttend({ name: '', date: '2026-11-08' }).length, A.validateAttend({ name: '가', date: '11/8' }).length, A.validateAttend({ name: '가', date: '2026-11-08' }).length]), [1, 1, 0]);
  sc.eq('⑳ 출석만 있는 분 — 심방 이름(띄어쓰기 무시)과 같으면 뺀다', J(A.attendOnlyPeople(P, ['가나다'])), [{ name: '라마바', last: '2026-11-08' }]);
}

// ㉑ 기도노트 표시색 (1108-A2) — 읽기만, 색 이름은 기도노트 것
{
  const db = { T: [{ id: 'a', kind: 'person', name: '가나다', mark: 'blue' }, { id: 'b', kind: 'person', name: '라 마바', mark: '' }, { id: 'c', kind: 'item', name: '주일 예배', mark: 'red' },
    { id: 'd', kind: 'person', name: '사아자', mark: '', cat: 'K' }, { id: 'e', kind: 'person', name: '가나다', mark: 'red' }, { id: 'f', kind: 'person', name: '무색', mark: '' }],
    G: [{ id: 'g', lines: [{ segs: [['b']] }] }, { id: 'g2', parent: 'g', lines: [{ segs: [['f']] }] }], marks: { blue: '새가족', yellow: '' }, markLinks: { yellow: { t: 'group', id: 'g' }, green: { t: 'cat', id: 'K' }, red: { t: 'cat', id: 'K' } } };
  const ix = A.prayMarkIndex(db), g = n => ix[n] ? [ix[n].m, ix[n].label] : null;
  sc.eq('㉑ 같은 이름이 둘이면 앞 차례 색(빨강 1순위)', g('가나다'), ['red', '1순위']);
  sc.eq('㉑ 묶음에 이어 둔 색 · 이름 없는 색은 색 이름 그대로(노랑) · 띄어쓰기 무시', g('라마바'), ['yellow', '노랑']);
  sc.eq('㉑ 큰 묶음에 이은 색은 작은 묶음 사람에게도', g('무색'), ['yellow', '노랑']);
  sc.eq('㉑ 분류에 이은 색 · 빨강 · 회색은 이어 두기를 받지 않는다', g('사아자'), ['green', '초록']);
  sc.eq('㉑ 사람이 아닌 항목은 빼고 · 사람 이름 목록', [g('주일예배'), J(A.prayPeople(db))], [null, ['가나다', '라 마바', '사아자', '가나다', '무색']]);
  sc.eq('㉑ 빈 것 · 모양이 다른 것은 빈 표', [J(A.prayMarkIndex(null)), J(A.prayMarkIndex({}))], [{}, {}]);
  const s = JSON.stringify({ T: [] });
  sc.eq('㉑ 덩어리 잇기 — wid 가 모두 같을 때만', [J(A.prayJoin({ wid: 'W', n: 2 }, [{ wid: 'W', s: s.slice(0, 3) }, { wid: 'W', s: s.slice(3) }])), A.prayJoin({ wid: 'W', n: 2 }, [{ wid: 'W', s: s.slice(0, 3) }, { wid: 'X', s: s.slice(3) }]), A.prayJoin({ wid: 'W', n: 2 }, [{ wid: 'W', s: s }])], [{ T: [] }, null, null]);
}

// ㉒ 요즘 안 보이는 분 (1108-A5)
{
  const L = [{ name: '가나다', date: '2026-10-04', svc: '주일 1부' }, { name: '가 나다', date: '2026-10-18', svc: '주일 2부' }, { name: '라마바', date: '2026-10-18' }, { name: '사아자', date: '2026-10-11' }, { name: '사아자', date: '2026-11-01' }, { name: '차카', date: '2026-10-01' }, { name: '차카', date: '2026-10-25' }];
  const q = A.attQuiet(L, '2026-11-08');
  sc.eq('㉒ 기준 14일 · 두 번 넘게 온 분만 · 띄어쓰기 무시 · 오래된 순 · 마지막 예배', J(q.map(o => [o.name, o.n, o.last, o.days, o.svc])), [['가 나다', 2, '2026-10-18', 21, '주일 2부'], ['차카', 2, '2026-10-25', 14, '']]);
  sc.eq('㉒ 한 번만 온 분(라마바) · 최근에 온 분(사아자)은 빼고 · 기준은 바꿀 수 있다', J([A.ATT_QUIET_DAYS, A.attQuiet(L, '2026-11-08', 30).length, A.attQuiet([], '2026-11-08').length]), [14, 0, 0]);
}

// ㉓ 출석 입력 새로 (1108-B3) — 알약 목록 · 이름 여럿 · 날짜 단추 · '언제 보였나'
{
  sc.eq("㉓ 머리글에 '언제 보였나' — 왔나와 갔나 사이", A.ATT_HEAD.slice(4, 7), ['언제 왔나', '언제 보였나', '언제 갔나']);
  const hist = [{ seat: '맨 앞' }, { seat: '맨 앞' }, { seat: '2층' }, { with: '아내' }];
  const d = A.attOptDefaults(hist);
  sc.eq('㉓ 탭이 없으면 기본 알약 · 자리 · 함께는 자주 쓴 것', J([d.svc.slice(0, 2), d.seen.length > 0, d.seat, d.with]), [['주일 1부', '주일 2부'], true, ['맨 앞', '2층'], ['아내']]);
  sc.eq('㉓ 빈 탭 · 머리글만 있는 탭은 null (기본값을 쓴다)', [A.attOptsParse([]), A.attOptsParse([['칸', '값']])], [null, null]);
  const P = A.attOptsParse([['칸', '값'], ['예배 · 모임', '주일 3부'], ['예배 · 모임', '청년부 모임'], ['예배 · 모임', '주일 3부'], ['모르는 칸', 'x'], ['자리', ' 맨 앞 '], ['자리', '']]);
  sc.eq('㉓ 탭 읽기 — 줄 차례 = 알약 차례 · 겹침 · 빈 값 · 모르는 칸은 버림', J([P.svc, P.seat, P.from]), [['주일 3부', '청년부 모임'], ['맨 앞'], []]);
  const U = A.attOptsUse(P, hist);
  sc.eq('㉓ 탭에 없는 칸은 기본값으로 채운다(나중에 생긴 칸)', J([U.svc, U.from[0], U.seen[0]]), [['주일 3부', '주일 오전', '청년부 모임', '특별'], '처음부터', '찬양 때']);
  sc.eq('㉓ 탭에 쓸 줄 — [칸 이름, 값], 칸 차례대로', J(A.attOptsRows({ svc: ['A'], seat: ['B', 'C'] })), [['칸', '값'], ['예배 · 모임', 'A'], ['자리', 'B'], ['자리', 'C']]);
  const o = { svc: ['A', 'B', 'C'] };
  sc.eq('㉓ 더하기 — 겹치거나 빈 것은 안 더함', [A.attOptAdd(o, 'svc', ' D '), A.attOptAdd(o, 'svc', 'A'), A.attOptAdd(o, 'svc', ' '), J(o.svc)], [true, false, false, ['A', 'B', 'C', 'D']]);
  sc.eq('㉓ 옮기기 · 이름 바꾸기(같은 이름이 있으면 안 됨) · 지우기', [A.attOptMove(o, 'svc', 3, 0), J(o.svc), A.attOptRename(o, 'svc', 'B', 'C'), A.attOptRename(o, 'svc', 'B', '비'), A.attOptRemove(o, 'svc', 'A'), J(o.svc)], [true, ['D', 'A', 'B', 'C'], false, true, true, ['D', '비', 'C']]);
  const many = { with: [] }; for (let i = 0; i < 40; i++) A.attOptAdd(many, 'with', 'w' + i);
  sc.eq('㉓ 한 칸 알약은 30개까지', many.with.length, A.ATT_OPT_MAX);
  sc.eq('㉓ 이름 여럿 — 쉼표 · 전각 쉼표 · 、 · 빈칸 정리 · 띄어쓰기만 다른 같은 이름은 하나', J(A.splitNames(' 가나다, 라마바，사 아자、 사아자 ,, ')), ['가나다', '라마바', '사 아자']);
  sc.eq('㉓ 날짜 단추 — 그제 · 어제 · 오늘 (달이 바뀌어도)', J(A.attDays('2026-11-01')), [['2026-10-30', '그제'], ['2026-10-31', '어제'], ['2026-11-01', '오늘']]);
}

// ㉔ HB 가 폼에 직접 더한 '장소' · '사주심/사드림' (2026-11-09) — 제목 꼴이 달라도 알아보고, 입력 · 고치기에서 쓴다
{
  const H = HEAD.concat(['장소', '사주심/사드림', '기록ID', '출처', '심방일', '수정']);
  const m = A.headerMap(H).map;
  sc.eq("㉔ '장소' · '사주심/사드림' 머리글을 알아본다", J([m.place, m.pay, m['@기록ID']]), [9, 10, 11]);
  sc.eq('㉔ 띄어쓰기 · 꼴이 달라도 (사주심 / 사드림 · 사드림 여부)', J([A.headerMap(['성도 이름', '내용', '사주심 / 사드림']).map.pay, A.headerMap(['성도 이름', '내용', '사드림 여부']).map.pay, A.headerMap(['성도 이름', '내용', '장소(카페 등)']).map.place]), [2, 2, 2]);
  sc.eq("㉔ HB 폼의 실제 제목 'PAY'(대소문자 무시)도 사주심 칸", [A.headerMap(['성도 이름', '내용', '장소', 'PAY']).map.pay, A.headerMap(['성도 이름', '내용', 'Pay']).map.pay, A.headerMap(['성도 이름', '내용', 'PAYMENT 메모']).map.pay], [3, 2, undefined]);
  sc.eq("㉔ 폼 질문 'PAY' 의 선택지를 읽는다", J(A.formQOf(A.formSummary({ items: [{ itemId: 'i8', title: 'PAY', questionItem: { question: { questionId: 'q8', choiceQuestion: { type: 'RADIO', options: [{ value: '사주심' }, { value: '사드림' }, { isOther: true }] } } } }] }), 'pay').options), ['사주심', '사드림']);
  sc.eq("㉔ '장소 · 메모' 가 있으면 그것이 먼저", A.headerMap(['장소', '장소 · 메모', '성도 이름', '내용']).map.place, 1);
  sc.eq('㉔ 없으면 칸도 없다(예전 시트 그대로)', [A.headerMap(HEAD).map.place, A.headerMap(HEAD).map.pay], [undefined, undefined]);
  const row = ['11/6/2026 10:40:51', '11/6', '가나다', '셀원', '티타임', '이야기', '', '', '중간', '역 앞 카페', '사주심', 'R1', '앱', '2026-11-06', ''];
  const v = A.rowToVisit(row, m, OPT);
  sc.eq('㉔ 읽기 — 장소 · 사주심', J([v.place, v.pay]), ['역 앞 카페', '사주심']);
  const r = A.recordFromVisit(Object.assign({}, v, { roles: v.roles, rolesEtc: v.rolesEtc, tagsEtc: v.tagsEtc, actsEtc: v.actsEtc }));
  sc.eq('㉔ 그대로 다시 쓰면 바뀐 칸 없음', A.editPatch(H, m, row, r, 1).cells.length, 0);
  r.pay = '사드림'; r.place = '교회 카페';
  const pt = A.editPatch(H, m, row, r, Date.parse('2026-11-09T00:00:00Z')).cells.filter(c => c.k !== '@수정');
  sc.eq('㉔ 고치기 — 바꾼 두 칸만 그 열에', J(pt.map(c => [c.k, c.col, c.value])), [['place', 9, '교회 카페'], ['pay', 10, '사드림']]);
  const b = Object.assign(A.blankRecord('2026-11-09'), { name: '라마바', text: '첫 만남', place: '집 앞', pay: '사드림' });
  const nr = A.newRowValues(H, m, b, 'R2', Date.parse('2026-11-09T00:00:00Z'));
  sc.eq('㉔ 새 기록 — 장소 · 사드림을 제 열에', J([nr.row[9], nr.row[10], nr.lost]), ['집 앞', '사드림', []]);
  sc.eq('㉔ 시트에 사주심 칸이 없으면 쓰지 않고 알린다', J(A.newRowValues(HEAD, A.headerMap(HEAD).map, b, 'R3', 1).lost.filter(k => k[0] !== '@')), ['place', 'pay']);
  const FS = A.formSummary({ items: [{ itemId: 'i9', title: '사주심/사드림', questionItem: { question: { questionId: 'q9', choiceQuestion: { type: 'RADIO', options: [{ value: '사주심' }, { value: '사드림' }, { value: '각자' }] } } } }] });
  sc.eq('㉔ 폼 질문에서 선택지를 읽는다', J(A.formQOf(FS, 'pay').options), ['사주심', '사드림', '각자']);
  sc.eq("㉔ 폼에 '장소' 가 있으면 '장소 · 메모' 를 또 더하자고 하지 않는다", A.placeQuestionRequest({ items: [{ title: '장소', questionItem: { question: { textQuestion: {} } } }] }), null);
  sc.eq('㉔ 사주심 칸은 앱 열로 잡히지 않는다(기록ID 등과 섞이지 않음)', A.headerMap(['성도 이름', '내용', '기록ID']).map.pay, undefined);
}

// ㉕ (1109-D) 새 버전 받기 · 개발자 배지 · 장소 · 사주심 알약 목록
{
  sc.eq('㉕ 버전 견주기 — 같은 날 빌드 번호 · 날짜 · 해', [A.isNewer('v. 26-1109-5', 'v. 26-1109-4'), A.isNewer('v. 26-1109-10', 'v. 26-1109-9'), A.isNewer('v. 26-1110-1', 'v. 26-1109-12'), A.isNewer('v. 27-0101-1', 'v. 26-1231-9')], [true, true, true, true]);
  sc.eq('㉕ 같거나 옛것 · 꼴이 이상하면 새 버전이 아니다(다시 열기 되풀이 막기)', [A.isNewer('v. 26-1109-4', 'v. 26-1109-4'), A.isNewer('v. 26-1109-3', 'v. 26-1109-4'), A.isNewer('', 'v. 26-1109-4'), A.isNewer('<html>', 'v. 26-1109-4')], [false, false, false, false]);
  sc.eq('㉕ 지금 앱 버전도 그 꼴이다', A.verNum(A.APP_VERSION) > 0, true);
  sc.eq('㉕ 개발자 배지는 HB 계정에만(대소문자 무시)', [A.isDevEmail('denartist@gmail.com'), A.isDevEmail('DenArtist@Gmail.com'), A.isDevEmail('test@example.com'), A.isDevEmail(undefined)], [true, true, false, false]);
  sc.eq("㉕ 탭 이름 '심방 선택지' · 칸 어떻게 · 장소 · 사주심 · 주요 시기(1128-P2)", [A.VIS_OPT_TAB, J(A.VIS_OPT_FIELDS.map(f => f[0]))], ['심방 선택지', ['method', 'place', 'pay', 'event']]);
  sc.eq('㉕ 어떻게 알약 — 폼 선택지가 처음 목록 · 없으면 지난 기록에서 · 더하기 · 이름 바꾸기 · 지우기', (() => { const a = A.visOptDefaults([], { methods: ['전화', '만남'] }).method, b = A.visOptDefaults([{ methodLabel: '카톡' }, { methodLabel: '카톡' }, { methodLabel: '전화' }], {}).method, o = { method: ['전화', '만남'] }; A.attOptAdd(o, 'method', '화상'); A.attOptRename(o, 'method', '만남', '방문'); A.attOptRemove(o, 'method', '전화'); return J([a, b, o.method]); })(), J([['전화', '만남'], ['카톡', '전화'], ['방문', '화상']]));
  const vis = [{ place: '역 앞 카페' }, { place: '역 앞 카페' }, { place: '교회 카페' }, { place: '' }];
  const d0 = A.visOptDefaults(vis, {});
  sc.eq('㉕ 탭이 비면 — 장소는 자주 쓴 것, 사주심은 사주심 · 사드림', J([d0.place, d0.pay]), [['역 앞 카페', '교회 카페'], ['사주심', '사드림']]);
  const d1 = A.visOptDefaults(vis, { places: ['교회', '집'], pays: ['사주심', '사드림', '각자'] });
  sc.eq('㉕ 폼 질문에 선택지가 있으면 그것을 처음 목록으로', J([d1.place, d1.pay]), [['교회', '집'], ['사주심', '사드림', '각자']]);
  const P = A.optsParse([['칸', '값'], ['장소', '스타벅스'], ['장소', '집'], ['출석 칸', 'x'], ['사주심 / 사드림', '사드림']], A.VIS_OPT_FIELDS);
  sc.eq('㉕ 탭 읽기 — 칸 이름으로 · 모르는 칸은 버림', J([P.place, P.pay]), [['스타벅스', '집'], ['사드림']]);
  const U = A.visOptsUse(A.optsParse([['칸', '값'], ['장소', '스타벅스']], A.VIS_OPT_FIELDS), vis, {});
  sc.eq('㉕ 탭에 없는 칸(사주심)은 기본값으로', J([U.place, U.pay]), [['스타벅스'], ['사주심', '사드림']]);
  sc.eq('㉕ 탭에 쓸 줄', J(A.optsRows({ place: ['집'], pay: ['사주심'] }, A.VIS_OPT_FIELDS)), [['칸', '값'], ['장소', '집'], ['사주심 / 사드림', '사주심']]);
  sc.eq('㉕ 출석 선택지 읽기 · 쓰기는 예전 그대로', J(A.attOptsRows(A.attOptsParse([['칸', '값'], ['자리', '맨 앞']]))), [['칸', '값'], ['자리', '맨 앞']]);
}

// ㉖ (1109-E2) '누구를' 아래 최근 이름 — 심방 · 출석 합쳐 최근 순
{
  const V = [{ name: '가나다', ymd: '2026-10-01' }, { name: '라마바', ymd: '2026-11-05' }, { name: '가 나다', ymd: '2026-11-01' }, { name: '', ymd: '2026-11-09' }];
  const T = [{ name: '사아자', date: '2026-11-08' }, { name: '라마바', date: '2026-10-01' }, { name: '차카타', date: '2026-11-05' }];
  sc.eq('㉖ 마지막 날 최근 순 · 띄어쓰기만 다른 이름은 하나 · 같은 날은 가나다 순 · 빈 이름 뺌', J(A.recentNames(V, T)), ['사아자', '라마바', '차카타', '가나다']);
  sc.eq('㉖ 비어 있으면 빈 목록', J(A.recentNames([], null)), []);
  // 1109-J 10-1 보관 기준 — 마지막 날이 기준보다 옛 이름은 알약에서 뺀다(보관 기준 없으면 그대로)
  sc.eq('㉖ 보관 기준(2026-11-01) — 옛 이름은 알약에서 빠짐 · 경계 당일은 남음 · 기준 없으면 전부', J([A.recentNames(V, T, '2026-11-02'), A.recentNames(V, T, '2026-11-01'), A.recentNames(V, T, null).length]), [['사아자', '라마바', '차카타'], ['사아자', '라마바', '차카타', '가나다'], 4]);
}

// ㉗ (1109-E3) '셀' 단추 — 셀 inside 로그인 읽기만 · 내 분파셀 셀원 · 셀 케어엔 읽기 넷뿐
{
  const now = Date.parse('2026-11-09T01:00:00Z'), sec = Math.floor(now / 1000);
  sc.eq('㉗ 로그인 없음 · 깨진 값 · 만료(1분 안 남음) · 살아 있음 · 옛 꼴(currentSession)', J([
    A.cellToken(null, now).state, A.cellToken('{깨짐', now).state, A.cellToken(JSON.stringify({ access_token: 'a', expires_at: sec + 30 }), now).state,
    A.cellToken(JSON.stringify({ access_token: 'a', expires_at: sec + 3600 }), now), A.cellToken(JSON.stringify({ currentSession: { access_token: 'b', expires_at: sec + 3600 } }), now).tok]),
    ['none', 'none', 'expired', { state: 'ok', tok: 'a' }, 'b']);
  sc.eq('㉗ 열쇠 이름 = 셀 inside(supabase 기본 이름)', A.CELL_SB_KEY, 'sb-mcbbhsvvzqvtrxlbdcks-auth-token');
  const G = A.cellGroups([{ cell_id: 'c2', cell_name: '나무셀', leader_names: '가리더' }, { cell_id: 'c1', cell_name: '하늘셀', leader_names: '나리더', i_am_leader: true }],
    [{ cell_id: 'c2', name: '가 리더' }, { cell_id: 'c2', name: '다다', active: true }, { cell_id: 'c2', name: '가가' }, { cell_id: 'c2', name: '빠짐', active: false }, { cell_id: 'c2', name: '떠남', left_at: '2026-01-01' }, { cell_id: 'c1', name: '라라' }, { cell_id: 'c2', name: '가가' }]);
  sc.eq('㉗ 내가 인도하는 셀 먼저 · 셀리더 따로(셀원 명단에선 뺌, 띄어쓰기 무시) · 셀원은 가나다 순 · 쉬는 분 · 떠난 분 · 겹침 뺌', J(G.map(g => [g.name, g.lead, g.leaders, g.members])), [['하늘셀', true, ['나리더'], ['라라']], ['나무셀', false, ['가리더'], ['가가', '다다']]]);
  sc.eq('㉗ 셀리더가 둘이면 둘 다 (쉼표 · 가운뎃점)', J(A.cellGroups([{ cell_id: 'x', cell_name: 'x', leader_names: '가가, 나나 · 다다' }], []).map(g => g.leaders)), [['가가', '나나', '다다']]);
  const code = HTML.replace(/<!--[\s\S]*?-->/g, '').replace(/\/\/[^\n]*/g, '');
  const calls = [...code.matchAll(/ccFetch\('([a-z_\/]+)/g)].map(x => x[1]).sort();
  sc.eq('㉗ 셀 케어에 부르는 것은 읽기 넷뿐', J([...new Set(calls)]), ['cell_members', 'leadership_assignments', 'rpc/get_my_context', 'rpc/get_week_status']);
  sc.eq('㉗ 갱신 열쇠를 쓰지 않는다 · supabase 도구를 싣지 않는다(로그인을 건드릴 길이 없게)', [/refresh_token|grant_type/.test(code), /supabase-js|createClient\(/.test(code)], [false, false]);
  const cell = fs.readFileSync(path.join(__dirname, '..', 'cell', 'index.html'), 'utf8');
  sc.eq("㉗ 셀 inside의 cell-core 에 pickMine 이 있다(심방 노트가 그대로 불러 씀)", /<script id="cell-core">[\s\S]*?function pickMine\(/.test(cell), true);
}

// ㉞ 다음 심방 질문 (1110-Q) — 이름은 지어낸 것
{
  const PLAUD = '7. 다음 심방 질문\n\n1. 가가 님께서 내려오신 이후 혼자 계시는 시간대는 어떻게 조정되고 있나요?\n2. 2026-11-07 섬김 이후 나나 자매의 마음은 지금 어떻게\n정리되었나요?\n3. 다다와 토요일 대화로 정리된 부분이 이어지고 있는지요?\n';
  sc.eq('㉞ 플라우드 붙여넣기 — 제목 줄 버림 · 번호 뗌 · 줄바꿈된 질문은 앞 질문에 이어 붙임', J(A.qnParse(PLAUD)),
    ['가가 님께서 내려오신 이후 혼자 계시는 시간대는 어떻게 조정되고 있나요?', '2026-11-07 섬김 이후 나나 자매의 마음은 지금 어떻게 정리되었나요?', '다다와 토요일 대화로 정리된 부분이 이어지고 있는지요?']);
  sc.eq('㉞ 번호 없는 목록은 한 줄 = 하나 · 글머리(- • □ 1) )도 뗀다', J(A.qnParse('- 가\n• 나\n□ 다\n2) 라\n')), ['가', '나', '다', '라']);
  sc.eq('㉞ 번호가 하나도 없으면 줄마다 하나', J(A.qnParse('첫 질문\n둘째 질문')), ['첫 질문', '둘째 질문']);
  sc.eq('㉞ 빈 글 · 제목만 → 없음 · 30개까지 · 300자까지', [A.qnParse('').length, A.qnParse('다음 심방 질문').length, A.qnParse(Array.from({ length: 40 }, (_, i) => (i + 1) + '. q' + i).join('\n')).length, A.qnParse('가'.repeat(500))[0].length], [0, 0, 30, 300]);
  const items = [{ t: '가 질문', done: false }, { t: '나 질문', done: true }];
  sc.eq("㉞ 시트 칸 글 — '[ ] ' 아직 · '[x] ' 물어봄 · 한 줄에 하나", A.qnEncode(items), '[ ] 가 질문\n[x] 나 질문');
  sc.eq('㉞ 칸 글 → 목록 (되읽기 그대로 · 표시 없는 줄은 아직 · 사람이 [X] · [✓] 로 고쳐도 읽음)', [J(A.qnDecode(A.qnEncode(items))), J(A.qnDecode('맨 글\n[X] 큰 엑스\n[✓] 체크'))],
    [J(items), [{ t: '맨 글', done: false }, { t: '큰 엑스', done: true }, { t: '체크', done: true }]]);
  const tab = [A.QN_HEAD, ['C1', '가가', '[ ] 하나', 's'], ['C2', '나나', '[x] 둘', 's'], ['C2', '나나', '[ ] 겹침', 's'], ['', 'x', 'y', '']];
  const m = A.parseQnTab(tab);
  sc.eq('㉞ 탭 읽기 — 기록ID 로 · 줄 번호 · 같은 기록ID 둘이면 dup', [m.C1.row, J(m.C1.items), !!m.C2.dup, Object.keys(m).length], [2, [{ t: '하나', done: false }], true, 2]);
  sc.eq('㉞ 머리글이 다르면 아무것도 읽지 않는다', J(A.parseQnTab([['가', '나'], ['C1', 'x']])), {});
  const v = { id: 'C1', name: '가가' };
  sc.eq('㉞ 쓰기 — 줄이 있으면 질문 · 수정 칸만', J(A.qnPlan(m, v, items, '2026-11-10 10:00')), { update: { row: 2, cells: { '질문': '[ ] 가 질문\n[x] 나 질문', '수정': '2026-11-10 10:00' } } });
  sc.eq('㉞ 쓰기 — 줄이 없으면 머리글 순서대로 한 줄 (사람이 열을 옮겨도)', J(A.qnPlan({}, { id: 'C9', name: '다다' }, items, 'T', ['질문', '기록ID', '수정', '성도'])), { append: ['[ ] 가 질문\n[x] 나 질문', 'C9', 'T', '다다'] });
  sc.eq('㉞ 쓰기 — 같은 기록ID 줄이 둘이면 쓰지 않는다', J(A.qnPlan(m, { id: 'C2', name: '나나' }, items, 'T')), { dup: true });
  sc.eq("㉞ BLOCK7 로 — '이름 심방' · 하위 항목은 안 물어본 것만", [A.qnB7Text(v), J(A.qnSubs(items))], ['가가 심방', ['가 질문']]);
  const n = A.b7Note('가가 심방', '2026-11-10', 1, 'N', A.qnSubs(items));
  sc.eq('㉞ 쪽지 — 받는 꼴 그대로 + subs', J(n), { id: 'N', from: 'care', date: '2026-11-10', sec: '', text: '가가 심방', at: 1, subs: ['가 질문'] });
  sc.eq('㉞ 하위 항목이 없으면 subs 칸도 없다(예전 쪽지와 같은 꼴)', 'subs' in A.b7Note('a', '2026-11-10', 1, 'N', []), false);
  sc.eq('㉞ 하위 항목도 공백 정리 · 200자 · 30개까지', [A.b7Note('a', '2026-11-10', 1, 'N', ['  가   나 ', '', 'ㄱ'.repeat(300)]).subs.map(x => x.length), A.b7Note('a', '2026-11-10', 1, 'N', Array(40).fill('q')).subs.length], [[3, 200], 30]);
}

// ㉟ (1112-M) 한 심방에 여러 이름 · 셀 표시 · 사람별 내용 — 시트 모양은 그대로(이름 칸 쉼표 · 내용 칸 '◆ 이름' 줄)
{
  // 셀 표시 — '이름 셀'(빈칸 한 칸) · 세 글자 넘는 이름 + 셀. 두 글자 + 셀(사람 이름일 수 있음)은 사람으로
  sc.eq('㉟ 셀 표시 알아보기 — 빈칸 · 빈칸 여럿 · 붙여 씀(긴 이름) · 짧게 붙여 씀은 사람 · 그냥 이름', J(['가나다 셀', '가나다   셀', '가나다라셀', '가나셀', '가나다', '셀'].map(A.groupCanon)),
    ['가나다 셀', '가나다 셀', '가나다라 셀', '', '', '']);
  sc.eq('㉟ 이름 칸 → 사람 · 셀 표시 (쉼표 · 전각 쉼표 · 、, 띄어쓰기만 다른 같은 이름은 하나)', J(A.parseWho(' 가나다 셀, 가나다，라마바、 라 마바 ,사아자')),
    { names: ['가나다', '라마바', '사아자'], groups: ['가나다 셀'] });
  sc.eq('㉟ 한 분 · 빈 칸', J([A.parseWho('가나다'), A.parseWho('')]), [{ names: ['가나다'], groups: [] }, { names: [], groups: [] }]);
  sc.eq('㉟ 이어 붙일 사람 — 사람이 있으면 사람들 · 셀 표시만 있으면 그 표시 · 빈 칸이면 없음', J([A.whoKeys('가나다 셀, 라마바, 사아자'), A.whoKeys('가나다 셀'), A.whoKeys(''), A.whoKeys('가나다')]),
    [['라마바', '사아자'], ['가나다 셀'], [], ['가나다']]);
  sc.eq('㉟ 더하기 — 셀 표시는 앞에 · 이미 있는 이름은 건너뜀 · 빼기', [A.whoMerge('라마바', ['가나다 셀', '라 마바', '사아자']), A.whoMerge('', ['가나다']), A.whoRemove('가나다 셀, 라마바, 사아자', '라마바'), A.whoRemove('가나다 셀, 라마바', '가나다셀')],
    ['가나다 셀, 라마바, 사아자', '가나다', '가나다 셀, 사아자', '라마바']);
  sc.eq('㉟ 짧은 제목(캘린더 · BLOCK7) — 한 분은 예전 그대로 · 셋까지 · 넘으면 외 N명 · 셀 표시가 있으면 그것만',
    J(['가나다', '가나다, 라마바', '가나다, 라마바, 사아자', '가나다, 라마바, 사아자, 차카타', '가나다 셀, 라마바, 사아자', ''].map(A.whoShort)),
    ['가나다', '가나다, 라마바', '가나다, 라마바, 사아자', '가나다, 라마바 외 2명', '가나다 셀', '']);
  sc.eq('㉟ 캘린더 제목 · BLOCK7 할 일 글도 짧은 제목으로 (한 분이면 예전과 같다)', [A.calTitle('가나다, 라마바, 사아자, 차카타', '심방 · ', ''), A.calTitle('가나다', '', ' 심방'),
    A.b7Text({ name: '가나다 셀, 라마바' }, { t: '중보', x: '' }), A.qnB7Text({ name: '가나다 셀, 라마바' })],
    ['심방 · 가나다, 라마바 외 2명', '가나다 심방', '중보 · 가나다 셀', '가나다 셀 심방']);

  // 사람별 내용 — '내용' 칸 글 끝에 '◆ 이름' 줄로 칸을 나눈다
  const raw = '■ 근황\n성도: 다들 잘 지내요.\n\n◆ 라마바\n이직 준비 중.\n기도 부탁.\n\n◆ 사아자\n허리가 아프다.';
  const sp = A.splitNotes(raw);
  sc.eq('㉟ 내용 칸 → 함께 나눈 이야기 + 사람별 (여러 줄 그대로)', J(sp), { main: '■ 근황\n성도: 다들 잘 지내요.', notes: [{ name: '라마바', text: '이직 준비 중.\n기도 부탁.' }, { name: '사아자', text: '허리가 아프다.' }] });
  sc.eq('㉟ 다시 쓰면 한 글자도 같다', A.joinNotes(sp.main, sp.notes), raw);
  sc.eq('㉟ ◆ 줄이 없는 옛 글은 그대로 (끝 빈칸까지)', J(A.splitNotes('그냥 글\n둘째 줄 ')), { main: '그냥 글\n둘째 줄 ', notes: [] });
  sc.eq('㉟ 사람별만 있고 함께 이야기가 없으면 ◆ 부터', A.joinNotes('', [{ name: '라마바', text: '가' }]), '◆ 라마바\n가');
  sc.eq('㉟ 빈 사람별 칸은 빠지고, 다 비면 예전 글 그대로 · 사람별 글 안의 ◆ 줄은 ◇ 로(다시 읽을 때 칸이 갈라지지 않게)',
    [A.joinNotes('본문', [{ name: '라마바', text: '  ' }, { name: '', text: 'x' }]), A.joinNotes('본문', [{ name: '라마바', text: '◆ 가\n나' }])], ['본문', '본문\n\n◆ 라마바\n◇ 가\n나']);

  // 읽기 — 줄 → 기록: 이름은 사람마다, 이야기는 함께 몫만(목록 · 미리보기 · 주제 칸이 사람별 글을 섞지 않게)
  const H = ['Timestamp', '심방 날짜', '성도 이름', '구분', '전화 / 만남', '내용', '태그', '액션', '대화 깊이', '기록ID', '출처', '심방일'];
  const rows = [H,
    ['11/10/2026 9:00:00', '11/10', '가나다 셀, 라마바, 사아자', '셀원', '식사', raw, '', '중보', '깊음', 'C1', '앱', '2026-11-10'],
    ['11/3/2026 9:00:00', '11/3', '라마바', '셀원', '티타임', '지난주 이야기', '', '', '중간', 'C2', '앱', '2026-11-03'],
    ['11/1/2026 9:00:00', '11/1', '가나다 셀', '', '', '셀 모임', '', '', '', 'C3', '폼', '2026-11-01']];
  const M = A.buildModel(rows, { cutoff: '2025-01-01' }), v1 = M.visits.find(v => v.id === 'C1');
  sc.eq('㉟ 기록 — 이름 칸은 그대로 · 사람 · 셀 표시 · 이야기는 함께 몫 · 사람별 따로', J([v1.name, v1.names, v1.groups, v1.who, v1.text, v1.notes.map(n => n.name)]),
    ['가나다 셀, 라마바, 사아자', ['라마바', '사아자'], ['가나다 셀'], ['라마바', '사아자'], '■ 근황\n성도: 다들 잘 지내요.', ['라마바', '사아자']]);
  sc.eq('㉟ 성도 모음은 사람 하나하나로 · 셀 표시만 적은 기록은 그 표시로', J(Object.keys(M.people).sort()), ['가나다 셀', '라마바', '사아자']);
  const PL = A.peopleList(M, M.visits, '2026-11-12', 21), ra = PL.find(p => p.name === '라마바');
  sc.eq('㉟ 성도 목록 — 라마바는 함께 한 심방 + 혼자 한 심방 둘 다 · 마지막은 함께 한 날', J([ra.visits.map(v => v.id), ra.last, PL.find(p => p.name === '사아자').visits.length]), [['C1', 'C2'], '2026-11-10', 1]);
  sc.eq('㉟ 찾기 — 사람별 글로도 찾힌다', J(A.filterVisits(M.visits, {}, '', false, '허리').map(v => v.id)), ['C1']);
  sc.eq('㉟ 최근 이름 — 사람 하나하나 + 셀 표시도 한 알약', J(A.recentNames(M.visits, [])), ['가나다 셀', '라마바', '사아자']);
  sc.eq('㉟ 미리보기 — 함께 이야기 첫 말 · 없으면 첫 사람별 글', [A.visitPreview(v1), A.visitPreview({ text: '', notes: [{ name: '라마바', text: '\n첫 줄\n둘째' }] })], ['다들 잘 지내요.', '라마바 · 첫 줄']);
  sc.eq('㉟ 그 분 몫 — 사람별 글이 있으면 그것(띄어쓰기 무시) · 없으면 빈 글', [A.personNote(v1, '사 아자'), A.personNote(v1, '차카타'), A.personNote({ text: 'x' }, '라마바')], ['허리가 아프다.', '', '']);

  // 쓰기 — 고치기 꼴 ↔ 칸
  const f = A.recordFromVisit(v1);
  sc.eq('㉟ 고치기 꼴 — 이름 칸 그대로 · 이야기는 함께 몫 · 사람별은 이름 열쇠로', J([f.name, f.text, f.pn]),
    ['가나다 셀, 라마바, 사아자', '■ 근황\n성도: 다들 잘 지내요.', { '라마바': { name: '라마바', text: '이직 준비 중.\n기도 부탁.' }, '사아자': { name: '사아자', text: '허리가 아프다.' } }]);
  const hm = A.headerMap(H).map, cur = rows[1].slice();
  sc.eq('㉟ 안 바꾸고 저장하면 칸이 하나도 안 바뀐다', J(A.editPatch(H, hm, cur, f, 1).cells), []);
  sc.eq('㉟ 이름 칸 띄어쓰기 · 쉼표 꼴만 다르면 같은 값', J(A.editPatch(H, hm, cur, Object.assign({}, f, { name: '가나다 셀,라마바,  사아자' }), 1).cells), []);
  const f2 = A.recordFromVisit(v1); f2.name = A.whoMerge(f2.name, ['차카타']); f2.pn['차카타'] = { name: '차카타', text: '처음 오심' }; f2.pn['사아자'].text = '';
  const p2 = A.editPatch(H, hm, cur, f2, Date.parse('2026-11-12T01:00:00Z')).cells;
  sc.eq('㉟ 한 분 더 · 한 분 글 지움 → 이름 칸 · 내용 칸만 (빈 사람별 칸은 빠짐 · 차례는 이름 차례)', J(p2.map(c => [c.k, c.value])),
    [['name', '가나다 셀, 라마바, 사아자, 차카타'], ['text', '■ 근황\n성도: 다들 잘 지내요.\n\n◆ 라마바\n이직 준비 중.\n기도 부탁.\n\n◆ 차카타\n처음 오심']]);
  const f3 = A.recordFromVisit(v1); f3.name = A.whoRemove(f3.name, '사아자');
  sc.eq('㉟ 이름을 빼도 그 분 글은 남아 있으면 끝에 그대로 적는다(지우는 것은 화면에서 따로 — 모르게 사라지지 않게)', A.recordCells(f3).text, raw);
  sc.eq('㉟ 이름 칸 꼴 · 필수 — 셀 표시만으로도 · 이야기 없이 사람별 글만 있어도 통과', J([A.recordCells(Object.assign(A.blankRecord('2026-11-12'), { name: '가나다 셀, 라마바', text: 'x' })).name,
    A.validateRecord(Object.assign(A.blankRecord('2026-11-12'), { name: '가나다 셀', text: 'x' })),
    A.validateRecord(Object.assign(A.blankRecord('2026-11-12'), { name: '라마바, 사아자', pn: { '라마바': { name: '라마바', text: '글' } } })),
    A.validateRecord(Object.assign(A.blankRecord('2026-11-12'), { name: ' , ', text: 'x' }))]),
    ['가나다 셀, 라마바', [], [], ['성도 이름을 적어 주세요']]);
  sc.eq('㉟ 새 기록의 빈 꼴에 사람별 칸', J(A.blankRecord('2026-11-12').pn), {});
  sc.eq('㉟ 계획 → 기록 — 여러 이름 그대로 · 구분은 첫 분 것', J(A.recordFromPlan({ name: '라마바, 사아자', date: '2026-11-12', method: '', place: '' }, M.people)).roles, ['셀원']);

  // 셀 명단 — '가나다 셀' 로 찾기 (셀 이름 · 셀리더 이름 · 띄어쓰기 · 끝 '셀' 무시) · 못 찾으면 지난 그 셀 심방 명단
  const G = [{ name: '가나다셀', leaders: ['가나다'], members: ['라마바', '사아자'] }, { name: '하늘셀', leaders: ['차카타'], members: ['파하'] }, { name: '두리셀', leaders: ['자차'], members: [] }];
  sc.eq('㉟ 셀 찾기 — 셀 이름으로 · 셀리더 이름으로 · 셀 표시가 아니면 · 모르는 셀', J([A.cellFind(G, '가나다 셀'), A.cellFind(G, '차카타 셀') && A.cellFind(G, '차카타 셀').name, A.cellFind(G, '가나다'), A.cellFind(G, '없는 셀')]),
    [G[0], '하늘셀', null, null]);
  sc.eq('㉟ 셀 이름과 셀리더가 다른 셀로 갈리면 셀 이름 쪽', A.cellFind([{ name: '자차셀', leaders: ['가'], members: [] }, { name: '다른셀', leaders: ['자차'], members: [] }], '자차 셀').name, '자차셀');
  sc.eq('㉟ 셀 사람 — 셀리더 먼저 · 겹침 없이', J(A.cellPeople({ leaders: ['가나다'], members: ['라마바', '가 나다'] })), ['가나다', '라마바']);
  sc.eq('㉟ 지난 그 셀 심방 명단 — 가장 최근 것 · 사람 없는 기록은 건너뜀 · 없으면 빈 목록',
    J([A.groupFromHistory(M.visits.concat([{ name: '가나다 셀, 차카타', ymd: '2026-10-01', names: ['차카타'], groups: ['가나다 셀'] }]), '가나다셀'), A.groupFromHistory(M.visits, '하늘 셀')]),
    [['라마바', '사아자'], []]);
}

// ㊱ 1112-N vNext — 핵심 한줄 · 상세 기록 · 장기 관찰 · 우선순위 · 정보 성격 · 시험 시트 · 이름 후보
{
  const J = x => JSON.parse(JSON.stringify(x));
  const H0 = ['Timestamp', '심방 날짜', '성도 이름', '구분', '전화 / 만남', '내용', '태그', '액션', '대화 깊이', '장소', 'PAY', '기록ID', '출처', '심방일', '수정', '확인', '보관'];
  const H1 = H0.concat(A.NX_COLS);
  sc.eq('㊱ 더할 열 — 응답 탭 끝(R 부터) 아홉(2·3·4단계 언급된 성도 포함) · 다음 질문 열은 없음(탭을 쓴다)', J(A.nxPlan({ header: H0, cols: 17 }, null, []).resp), { add: A.NX_COLS.slice(), start: 17, grow: 9 });
  sc.eq('㊱ 1단계에서 여덟 칸을 더한 시트 → 언급된 성도 한 칸만 더 붙는다', J(A.nxPlan({ header: H0.concat(A.NX_COLS.slice(0, 8)), cols: 26 }, null, []).resp), { add: ['언급된 성도'], start: 25, grow: 0 });
  sc.eq('㊱ 여덟 칸만 있으면 아직 새 칸을 안 보인다(한 칸 더 눌러야)', A.nxReady(A.headerMap(H0.concat(A.NX_COLS.slice(0, 8))).map), false);
  sc.eq('㊱ 첫 새 열은 R', A.colLetter(A.nxPlan({ header: H0, cols: 26 }, null, []).resp.start), 'R');
  sc.eq('㊱ 다음 질문은 열로 만들지 않는다', !A.NX_COLS.includes('다음 질문'), true);
  const ACT = ['액션ID', '기록ID', '성도', '종류', '세부', '내용', '기한', '상태', '완료일', 'BLOCK7 할일'];
  const pl = A.nxPlan({ header: H0, cols: 17 }, { header: ACT, cols: 10 }, ['Form Responses 1', '액션', '모임']);
  sc.eq('㊱ 액션 탭은 K 에 실행근거 · 없는 새 탭만', J([pl.act, A.colLetter(pl.act.start), pl.tabs]), [{ add: ['실행근거'], start: 10, grow: 1 }, 'K', ['AI 입력대기']]);
  sc.eq('㊱ 이미 더했으면 더할 것이 없다(여러 번 눌러도 같다)', J(A.nxPlan({ header: H1, cols: 26 }, { header: ACT.concat(['실행근거']), cols: 11 }, ['모임', 'AI 입력대기'])), { resp: { add: [], start: 26, grow: 0 }, act: { add: [], start: 11, grow: 0 }, tabs: [] });
  sc.eq('㊱ 새 탭 머리글', J(A.NX_TABS), { '모임': ['모임ID', '날짜', '제목', '유형', '공통 핵심', '공통 상세 기록', '원본ID', '원본 링크', '미확인 화자', '만든 시각'], 'AI 입력대기': ['접수ID', '접수시각', '스키마버전', '패킷JSON', '상태', '오류', '원본ID', '생성된 기록ID', '처리시각'] });
  sc.eq('㊱ 운영 시트에 열 더하기 — HB 승인(2026-11-13) 뒤 열림', A.NX_LIVE, true);

  const m0 = A.headerMap(H0).map, m1 = A.headerMap(H1).map;
  sc.eq('㊱ 열이 모두 있어야 새 칸을 보인다', [A.nxReady(m0), A.nxReady(m1), A.nxReady(A.headerMap(H0.concat(['핵심 한줄'])).map)], [false, true, false]);
  sc.eq('㊱ 새 열이 폼 질문으로 잘못 잡히지 않는다(폼에 없는 열 경고에도 안 뜸)', A.formVsSheet([{ title: '성도 이름' }], H1).notInForm.filter(h => A.NX_COLS.includes(h)), []);
  // 열 순서가 섞여도 이름으로
  const Hx = H1.slice(0, 11).concat(['상세 기록'], H1.slice(11).filter(h => h !== '상세 기록'));
  const row = new Array(Hx.length).fill(''), put = (h, v) => { row[Hx.indexOf(h)] = v; };
  put('성도 이름', '가나다'); put('심방 날짜', '11/11'); put('Timestamp', '11/11/2026 10:00:00'); put('내용', '짧은 메모'); put('기록ID', 'C1'); put('심방일', '2026-11-11');
  put('핵심 한줄', '어머니 수술 앞두고 불안'); put('상세 기록', '## 상황\r\n- 다음 주 수술\n\n- 기도 부탁'); put('장기 관찰', '가정 돌봄 부담'); put('우선순위', '이번주'); put('정보 성격', '전언'); put('원본ID', 'plaud-1');
  const v = A.rowToVisit(row, A.headerMap(Hx).map, {});
  sc.eq('㊱ 줄 → 기록 — 새 칸을 이름으로 읽고, 긴 글은 줄바꿈 그대로(\\r 만 뺌)', J([v.core, v.detail, v.longObs, v.prio, v.basis, v.srcId, v.meetId, v.text]),
    ['어머니 수술 앞두고 불안', '## 상황\n- 다음 주 수술\n\n- 기도 부탁', '가정 돌봄 부담', '이번주', '전언', 'plaud-1', '', '짧은 메모']);
  const vOld = A.rowToVisit(['11/1/2026 9:00:00', '11/1', '가나다', '', '', '옛 글'], A.headerMap(H0).map, {});
  sc.eq('㊱ 열이 없는 옛 시트는 새 칸이 모두 비어 있다', J([vOld.core, vOld.detail, vOld.prio, vOld.basis]), ['', '', '', '']);

  // 쓰기
  const f = A.recordFromVisit(Object.assign({ names: ['가나다'], groups: [], notes: [], roles: [], rolesEtc: [], tags: [], tagsEtc: [], acts: [], actsEtc: [], methodEtc: '', method: '' }, v));
  sc.eq('㊱ 안 바꾸고 저장하면 칸이 하나도 안 바뀐다(긴 글 \\r 포함)', J(A.editPatch(Hx, A.headerMap(Hx).map, row, f, 1).cells.map(c => c.k)), []);
  const f2 = Object.assign({}, f, { detail: '## 상황\n- 다음 주 수술\n- 기도 부탁', prio: '긴급' });
  sc.eq('㊱ 상세 기록은 줄바꿈만 바뀌어도 값이 바뀐 것 · 우선순위', J(A.editPatch(Hx, A.headerMap(Hx).map, row, f2, 1).cells.map(c => c.k)), ['@상세 기록', '@우선순위', '@수정']);
  const nr = A.newRowValues(H1, m1, Object.assign(A.blankRecord('2026-11-12'), { name: '라마바', core: '한줄', detail: '줄1\n줄2', basis: '직접' }), 'C9', Date.parse('2026-11-12T01:00:00Z'));
  sc.eq('㊱ 새 줄 — 새 칸에 이름으로 · 빈 칸은 비움', J([nr.row[H1.indexOf('핵심 한줄')], nr.row[H1.indexOf('상세 기록')], nr.row[H1.indexOf('정보 성격')], nr.row[H1.indexOf('우선순위')], nr.lost]), ['한줄', '줄1\n줄2', '직접', '', []]);
  const nr0 = A.newRowValues(H0, m0, Object.assign(A.blankRecord('2026-11-12'), { name: '라마바', text: 'x' }), 'C9', 1);
  sc.eq('㊱ 열 없는 시트에 새 칸 비워 적으면 잃는 것 없음 · 줄 길이 그대로', J([nr0.lost, nr0.row.length]), [[], 17]);
  const nr0b = A.newRowValues(H0, m0, Object.assign(A.blankRecord('2026-11-12'), { name: '라마바', text: 'x', core: '한줄' }), 'C9', 1);
  sc.eq('㊱ 열 없는 시트에 새 칸을 적으면 잃은 칸으로 알린다(조용히 버리지 않음)', J(nr0b.lost), ['@핵심 한줄']);
  sc.eq('㊱ 핵심 한줄 · 상세 기록만 있어도 저장할 수 있다', J([A.validateRecord(Object.assign(A.blankRecord('2026-11-12'), { name: '가', core: '한줄' })), A.validateRecord(Object.assign(A.blankRecord('2026-11-12'), { name: '가', detail: '길게' }))]), [[], []]);
  const big = 'ㄱ'.repeat(A.CELL_MAX + 1);
  sc.eq('㊱ 상세 기록 5만 자 넘으면 저장 전에 막는다', A.validateRecord(Object.assign(A.blankRecord('2026-11-12'), { name: '가', detail: big })).some(x => /상세 기록이 너무 깁니다/.test(x)), true);
  sc.eq('㊱ 딱 5만 자는 된다', A.validateRecord(Object.assign(A.blankRecord('2026-11-12'), { name: '가', detail: 'ㄱ'.repeat(A.CELL_MAX) })), []);

  // 다음 질문 — 입력 칸(줄바꿈) ↔ 탭 항목
  const old = [{ t: '수술 날짜는 정해졌나요?', done: true }, { t: '가족은 어떠세요?', done: false }];
  const qm = A.qnMerge(old, '1. 수술 날짜는 정해졌나요?\n2. 새 질문\n');
  sc.eq('㊱ 다음 질문 — 줄마다 하나 · 번호 떼기 · 물어봄 표시는 같은 질문이면 이어받음', J(qm), [{ t: '수술 날짜는 정해졌나요?', done: true }, { t: '새 질문', done: false }]);
  sc.eq('㊱ 다음 질문 → 입력 칸 글', A.qnText(old), '수술 날짜는 정해졌나요?\n가족은 어떠세요?');
  sc.eq('㊱ 다음 질문 탭 칸 글은 예전 꼴 그대로', A.qnEncode(qm), '[x] 수술 날짜는 정해졌나요?\n[ ] 새 질문');

  // 시험 시트 — 이 기기에만
  const raw = { sheet: { id: 'LIVE', name: '운영' }, form: { id: 'F', name: '폼' }, responder: 'https://f', cutoff: '2025-01-01', at: 5, trial: { sheet: { id: 'TEST', name: '사본' } }, lmode: 'brief' };
  const vw = A.cfgView(raw);
  sc.eq('㊱ 시험 시트 — 보이는 시트는 사본 · 폼은 없음(선택지 맞춤 안 돎) · 운영 값은 따로 들고 있음', J([vw.sheet.id, vw.form, vw.responder, vw.trialOn, vw.live.sheet.id, vw.cutoff, vw.lmode]), ['TEST', null, '', true, 'LIVE', '2025-01-01', 'brief']);
  sc.eq('㊱ 시험 시트는 계정에 안 올린다 — 올리는 값은 운영 시트 그대로', J(A.pickCfg(raw)), { sheet: { id: 'LIVE', name: '운영' }, form: { id: 'F', name: '폼' }, responder: 'https://f', cutoff: '2025-01-01', at: 5 });
  sc.eq('㊱ 다른 기기에서 계정 설정이 내려와도 이 기기 시험 시트는 그대로', J(A.mergeCfg(raw, { sheet: { id: 'LIVE2', name: '운영2' }, at: 9 }, 10).local.trial), { sheet: { id: 'TEST', name: '사본' } });
  sc.eq('㊱ 시험이 없으면 예전과 같다', J(A.cfgView({ sheet: { id: 'LIVE' }, form: { id: 'F' } })), { sheet: { id: 'LIVE' }, form: { id: 'F' } });
  sc.eq('㊱ 시험 시트 id 가 비면 시험 아님', A.cfgView({ sheet: { id: 'LIVE' }, trial: { sheet: { id: '' } } }).sheet.id, 'LIVE');

  // 이름 후보 — 심방 + 기도노트 + 셀
  const people = { '가나다': { roles: ['셀원'], last: '2026-11-01' }, '라 마바': { roles: [], last: '2026-10-01' }, '(이름 없음)': { roles: [] } };
  const cands = A.nameCands(people, ['라마바', '사아자', '가나다 셀'], [{ name: '하늘셀', leaders: ['차카타'], members: ['사아자', '파하'] }]);
  sc.eq('㊱ 이름 후보 — 셋을 띄어쓰기 무시로 하나로 · 심방 기록 꼴 먼저 · 어디서 왔는지 · 셀 표시는 뺌', J(cands.map(c => [c.name, c.src, c.cell])),
    [['가나다', ['심방'], ''], ['라 마바', ['심방', '기도'], ''], ['사아자', ['기도', '셀'], '하늘셀'], ['차카타', ['셀'], '하늘셀'], ['파하', ['셀'], '하늘셀']]);
  sc.eq('㊱ 심방 기록 성도의 구분 · 최근 날은 그대로', J([cands[0].roles, cands[0].last]), [['셀원'], '2026-11-01']);
}

// ㊲ 1112-N 2·3·4 — 붙여넣어 채우기 (이름 · 내용은 지어낸 것. 실제 샘플은 저장소에 넣지 않는다)
{
  const J = x => JSON.parse(JSON.stringify(x));
  const act = (text, authority, kind, extra) => Object.assign({ text, authority, owner: null, due_date: null, priority: '일반', kind, target_person: null }, extra || {});
  const rec = (name, extra) => Object.assign({ person_name: name, person_confirmed: true, speaker_label: null, category: null, contact_method: '전화', depth: '중간', summary_line: name + ' 핵심', brief_note: name + ' 짧은 메모',
    detailed_note_markdown: '### 경과\n' + name + ' 자세히', priority: '일반', long_term_watch: '', information_basis: '직접', tags: [], next_questions: [], actions: [] }, extra || {});
  const P1 = { schema_version: 'hb-care.v1', source: { kind: 'plaud', source_id: 'f_test_call', source_url: null, title: '11/12 가미정 통화', recorded_at: '2026-11-12T16:18:46+09:00', duration_ms: 220340 },
    event: { kind: 'call', date: '2026-11-12', title: '가미정 — 섬김 이야기', group_summary: '', details_markdown: '', location: null },
    records: [rec('가미정', { category: '부산', summary_line: '봉사 오해가 배움으로 이어졌다는 소식.', information_basis: '전언', tags: ['관계', '교회', '사역'], next_questions: ['마음이 어떻게 정리되었나?', '안내 방식을 보완할 수 있나?'],
      actions: [act('가미정 성도에게 감사 인사, 짧게', 'AI 제안', '연락', { owner: '목회자', target_person: '가미정' }), act('다음 봉사 안내 보완', 'AI 제안', '기타')] })],
    unknown_speakers: [], mentioned_people: ['윤정(이 통화에서 성씨 미확인)', '형만(이 통화에서 성씨 미확인)'], import_notes: '전언만' };
  const P2 = { schema_version: 'hb-care.v1', source: { kind: 'plaud', source_id: 'f_test_cell', source_url: null, title: '11-11 셀 모임', recorded_at: null, duration_ms: null },
    event: { kind: 'group', date: '2026-11-11', title: '셀모임 — 첫사랑', group_summary: '기도 · 말씀 생활 나눔', details_markdown: '### 공동체 권면\n예배 · 기도', location: null },
    records: [rec('나호근', { contact_method: '셀모임', depth: '깊음', priority: '장기관찰', actions: [act('개인 예배 회복 경청', 'AI 제안', '중보')] }),
      rec('다종만', { contact_method: '셀모임', priority: '장기관찰', actions: [act('새벽기도 시도 확인', 'AI 제안', '연락')] }),
      rec('라요한', { contact_method: '셀모임', priority: '장기관찰', actions: [act('라요한 성도가 연주할 쉬운 코드 찬양곡 찾아주기', '실제 약속', '연락', { owner: '목회자' })] })],
    unknown_speakers: ['화자3: 말씀 읽기를 시도하겠다는 발언자. 실명 미확인.'], mentioned_people: [] };

  // 규격 검사
  sc.eq('㊲ 규격 — 두 샘플 꼴은 통과', [A.pkValidate(P1), A.pkValidate(P2)], [[], []]);
  const bad = J(P1); bad.records[0].priority = '급함'; bad.event.date = '2026-02-30'; bad.extra = 1; delete bad.records[0].brief_note; bad.records[0].actions[0].due_date = '내일';
  sc.eq('㊲ 규격 — 틀린 값 · 없는 날 · 모르는 칸 · 빠진 칸 · 기한 꼴을 모두 알린다(어디가 왜)', A.pkValidate(bad), [
    "(맨 바깥) — 모르는 칸 'extra' (규격에 없음)", 'event.date — 날짜(2026-11-12 꼴)여야 합니다', "records[0] — 'brief_note' 칸이 없습니다",
    'records[0].priority — "급함" 는 허용 값(긴급 · 이번주 · 장기관찰 · 일반)이 아닙니다', 'records[0].actions[0].due_date — 날짜(2026-11-12 꼴) 또는 null']);
  sc.eq('㊲ 규격 — 버전 · 기록 없음', A.pkValidate(Object.assign(J(P1), { schema_version: 'hb-care.v2', records: [] })), ['schema_version — "hb-care.v2" — \'hb-care.v1\' 이어야 합니다', 'records — 기록이 하나 이상 든 목록이어야 합니다']);
  sc.eq('㊲ 규격 — 구분은 null · 글 · 글 목록 · 태그는 겹치면 안 됨', A.pkValidate(Object.assign(J(P1), { records: [rec('가', { category: ['셀원', '부산'], tags: ['교회', '교회'] })] })), ['records[0].tags — 같은 값이 두 번 있습니다']);
  // 읽기
  const txt = JSON.stringify(P1, null, 2);
  sc.eq('㊲ 읽기 — 그냥 JSON · ```json 울타리 · 앞뒤 말이 붙은 것 모두 JSON 으로', [A.pkParse(txt).kind, A.pkParse('```json\n' + txt + '\n```').ok, A.pkParse('정리했습니다:\n' + txt + '\n끝').ok], ['json', true, true]);
  sc.eq('㊲ 읽기 — 깨진 JSON 은 오류 · 빈 글', [A.pkParse('{"schema_version": "hb-care.v1",').errs[0].startsWith('JSON 을 읽지 못했습니다'), A.pkParse('  ').errs], [true, ['붙여 넣은 글이 비어 있습니다']]);
  sc.eq('㊲ 읽기 — 알아볼 것이 없는 글', A.pkParse('그냥 아무 메모입니다.\n둘째 줄').ok, false);

  // Markdown — 제목 · 굵은 이름표 · '이름표: 값'
  const MD = ['# 11/12 가미정 통화 정리', '', '성도: 가미정 성도', '날짜: 2026년 11월 12일', '**방식**: 전화', '대화 깊이: 중간', '', '## 핵심 한줄', '봉사 오해가 배움으로.', '', '## 내용', '처음 맡은 봉사 이야기.', '요약: 이 줄은 내용 칸 안의 글', '',
    '## 상세 기록', '### 경과', '준비량이 전달되지 않음.', '- 동환 : 다른 사람 이야기', '', '### 목양 판단', '**전언.**', '', '우선순위: 장기 관찰', '정보 성격: 전해 들음', '', '## 장기 관찰', '소통 · 역할 안내', '',
    '## 다음 질문', '1. 마음은 정리되었나?', '2. 안내를 보완할까?', '', '## 실제 약속', '- [연락] 찬양곡 찾아 보내기 (기한 2026-11-20)', '', '## AI 제안', '- 감사 인사하기', '- 연결: 봉사팀장과 이야기',
    '', '태그: #관계 #교회, 사역', '언급된 사람: 윤정, 형만', '원본ID: f_md_1'].join('\n');
  const pm = A.pkParse(MD), r0 = pm.packet.records[0];
  sc.eq('㊲ Markdown — 기록 하나 · 성도(호칭 그대로 둠 — 연결에서 뗀다) · 날짜 · 방식 · 깊이', [pm.kind, pm.packet.records.length, r0.person_name, pm.packet.event.date, r0.contact_method, r0.depth], ['md', 1, '가미정 성도', '2026-11-12', '전화', '중간']);
  sc.eq('㊲ Markdown — 긴 글 칸 안의 \'요약:\' · 소제목 · \'이름 : 글\' 은 그 칸 글로 둔다', [r0.brief_note, r0.detailed_note_markdown], ['처음 맡은 봉사 이야기.\n요약: 이 줄은 내용 칸 안의 글', '### 경과\n준비량이 전달되지 않음.\n- 동환 : 다른 사람 이야기\n\n### 목양 판단\n**전언.**']);
  sc.eq('㊲ Markdown — 우선순위 \'장기 관찰\' → 장기관찰 · \'전해 들음\' → 전언 · 장기 관찰 · 다음 질문 목록', [r0.priority, r0.information_basis, r0.long_term_watch, r0.next_questions], ['장기관찰', '전언', '소통 · 역할 안내', ['마음은 정리되었나?', '안내를 보완할까?']]);
  sc.eq('㊲ Markdown — 할 일: 실제 약속([종류] · 기한) · AI 제안(종류: 글) · 그냥 글은 기타', J(r0.actions.map(a => [a.authority, a.kind, a.text, a.due_date])),
    [['실제 약속', '연락', '찬양곡 찾아 보내기', '2026-11-20'], ['AI 제안', '기타', '감사 인사하기', null], ['AI 제안', '연결', '봉사팀장과 이야기', null]]);
  sc.eq('㊲ Markdown — 태그(# · 쉼표 · 띄어쓰기) · 언급된 사람 · 원본ID · 제목 · 못 찾은 칸 없음', [r0.tags, pm.packet.mentioned_people, pm.packet.source.source_id, pm.packet.event.title, pm.missing], [['관계', '교회', '사역'], ['윤정', '형만'], 'f_md_1', '11/12 가미정 통화 정리', []]);
  const pm2 = A.mdToPacket('### 핵심 한줄: 짧은 통화\n내용: 안부만\n성도: 가\n우선순위: 아주 급함\n날짜: 11/12');
  sc.eq('㊲ Markdown — 못 찾은 칸은 비워 두고 알린다(연도 없는 날짜 · 모르는 우선순위 값 · 방식) — 추측하지 않는다', [pm2.packet.event.date, pm2.packet.records[0].priority, J(pm2.missing)],
    ['', '', [{ rec: 0, k: '방식' }, { rec: 0, k: '우선순위' }, { rec: -1, k: '날짜(연도까지 적힌 날짜가 아님: 11/12)' }]]);
  const pm3 = A.mdToPacket('# 셀모임\n날짜: 2026-11-11\n## 공통 핵심\n함께 나눔\n## 미확인 화자\n- 화자3: 누군지 모름\n\n## 성도: 나호근\n핵심 한줄: 첫사랑\n내용: 회상\n방식: 셀모임\n## 성도: 다종만\n핵심 한줄: 아침 기도\n내용: 3분 기도\n방식: 셀모임');
  sc.eq('㊲ Markdown — 성도마다 새 기록 · 모임 공통 · 미확인 화자 → 모임', [pm3.packet.records.map(r => [r.person_name, r.summary_line, r.brief_note]), pm3.packet.event.kind, pm3.packet.event.group_summary, pm3.packet.unknown_speakers],
    [[['나호근', '첫사랑', '회상'], ['다종만', '아침 기도', '3분 기도']], 'group', '함께 나눔', ['화자3: 누군지 모름']]);
  sc.eq('㊲ 날짜 꼴', [A.pkDate('2026-11-12'), A.pkDate('2026.11.2'), A.pkDate('2026년 11월 12일 (목)'), A.pkDate('11/12'), A.pkDate('2026-02-30')], ['2026-11-12', '2026-11-02', '2026-11-12', '', '']);

  // 초안
  const d1 = A.pkDraft(P1, 'json'), d2 = A.pkDraft(P2, 'json'), f1 = d1.recs[0].form;
  sc.eq('㊲ 초안 — 통화는 모임 없음 · 칸 채움(핵심 한줄 · 내용 · 상세 · 우선순위 · 정보 성격 · 구분 · 태그 · 다음 질문)', [d1.meet, f1.name, f1.ymd, f1.core, f1.text, f1.detail, f1.prio, f1.basis, f1.roles, f1.tags, f1.qn],
    [false, '가미정', '2026-11-12', '봉사 오해가 배움으로 이어졌다는 소식.', '가미정 짧은 메모', '### 경과\n가미정 자세히', '일반', '전언', ['부산'], ['관계', '교회', '사역'], '마음이 어떻게 정리되었나?\n안내 방식을 보완할 수 있나?']);
  sc.eq('㊲ 초안 — AI 제안은 체크 안 됨 · 실제 약속은 체크됨', [d1.recs[0].acts.map(a => a.on), d2.recs[2].acts.map(a => a.on)], [[false, false], [true]]);
  sc.eq('㊲ 초안 — 셀모임은 모임 하나 · 미확인 화자는 모임에만', [d2.meet, d2.recs.length, d2.unknown, d2.recs.map(r => r.form.name)], [true, 3, ['화자3: 말씀 읽기를 시도하겠다는 발언자. 실명 미확인.'], ['나호근', '다종만', '라요한']]);

  // 속성 대조
  const known = { '구분': ['셀원', '부산'], '전화 / 만남': ['전화', '식사'], '태그': ['관계', '교회', '신앙'], '액션': ['중보', '연결', '보고', '연락'] };
  const is1 = A.pkAttrIssues(d1, known), is2 = A.pkAttrIssues(d2, known);
  sc.eq('㊲ 속성 — 없는 값만 · 기록 번호와 함께 · 기타 할 일은 늘 됨', [J(is1.map(x => [x.attr, x.val, x.recs])), J(is2.map(x => [x.attr, x.val, x.recs]))], [[['태그', '사역', [0]]], [['전화 / 만남', '셀모임', [0, 1, 2]]]]);
  const d1b = A.pkDraft(P1, 'json'), is1b = A.pkAttrIssues(d1b, Object.assign({}, known, { '액션': ['중보'] }));
  is1b.forEach(x => { if (x.val === '사역') { x.mode = 'map'; x.to = '교회'; } if (x.val === '연락') x.mode = 'drop'; });
  A.pkApplyAttrs(d1b, is1b);
  sc.eq('㊲ 속성 — 기존 값으로 바꿈(겹치면 하나로) · 할 일 종류 버림 → 기타', [d1b.recs[0].form.tags, d1b.recs[0].acts.map(a => a.kind)], [['관계', '교회'], ['기타', '기타']]);
  const d2b = A.pkDraft(P2, 'json'), is2b = A.pkAttrIssues(d2b, known); is2b[0].mode = 'add'; A.pkApplyAttrs(d2b, is2b);
  sc.eq('㊲ 속성 — 새 선택지로 더하기는 값 그대로', d2b.recs.map(r => r.form.method), ['셀모임', '셀모임', '셀모임']);

  // 성도 연결
  const C = A.nameCands({ '나호근': { roles: ['셀원'], last: '2026-11-08' }, '김윤정': { roles: [], last: '' } }, ['박윤정', '윤정민'], [], ['차형만']);
  sc.eq('㊲ 연결 — 성까지 같으면 하나 · 이름만이면 끝이 같은 분들 · 호칭 · 괄호 떼기', J([A.pkLinkCands('나호근 성도', C), A.pkLinkCands('윤정(이 통화에서 성씨 미확인)', C), A.pkLinkCands('형만', C), A.pkLinkCands('가미정', C)]),
    [{ name: '나호근', exact: '나호근', list: ['나호근'] }, { name: '윤정', exact: null, list: ['김윤정', '박윤정'] }, { name: '형만', exact: null, list: ['차형만'] }, { name: '가미정', exact: null, list: [] }]);
  const rows1 = A.pkLinkRows(d1, C);
  sc.eq('㊲ 확인 창 — 기록 성도(명단에 없음 → 새 성도) · 언급(후보 여럿 → 고르기 전 · 후보 하나 → 저절로)', J(rows1.map(x => [x.role, x.raw, x.list, x.pick, x.mode])),
    [['rec', '가미정', [], '가미정', 'new'], ['men', '윤정(이 통화에서 성씨 미확인)', ['김윤정', '박윤정'], '', ''], ['men', '형만(이 통화에서 성씨 미확인)', ['차형만'], '차형만', 'auto']]);
  sc.eq('㊲ 확인 창 — 후보 여럿을 안 고르면 남은 줄', A.pkLinkOpen(rows1).map(x => x.id), ['m0']);
  rows1[1].mode = 'ok'; rows1[1].pick = '박윤정';
  const res1 = A.pkResolve(d1, rows1);
  sc.eq('㊲ 확인 끝 — 기록은 가미정 하나 · 언급은 고른 분들(그 분 기록은 안 만듦)', J(res1.map(x => x && [x.person, x.mentions])), [['가미정', ['박윤정', '차형만']]]);
  sc.eq('㊲ 새 성도 목록', A.pkNewPeople(rows1), ['가미정']);
  const rows2 = A.pkLinkRows(d2, C);
  sc.eq('㊲ 셀모임 — 있는 분은 저절로 · 없는 분은 새 성도', J(rows2.map(x => [x.raw, x.mode])), [['나호근', 'auto'], ['다종만', 'new'], ['라요한', 'new']]);
  rows2[1].mode = 'skip';
  sc.eq('㊲ 기록 성도를 취소하면 그 기록은 저장하지 않는다', A.pkResolve(d2, rows2).map(x => x && x.person), ['나호근', null, '라요한']);
  const dB = A.pkDraft(Object.assign(J(P1), { mentioned_people: [], records: [rec('가미정', { brief_note: '나호근 집사와 차 형만 이야기' })] }), 'json');
  sc.eq('㊲ 본문에서 찾은 이름(세 글자 이상 · 띄어쓰기 무시)도 확인 창에', J(A.pkLinkRows(dB, C).filter(x => x.role === 'body').map(x => [x.pick, x.mode, x.rec])), [['나호근', 'auto', 0], ['차형만', 'auto', 0]]);

  // 해시 · 중복
  const h = A.pkHash('2026-11-12', '가미정', A.pkNormText('봉사 오해가, 배움으로!|### 경과'));
  sc.eq('㊲ 해시 — 띄어쓰기 · 기호가 달라도 같고 · 사람 · 날짜 · 글이 다르면 다르다', [h === A.pkHash('2026-11-12', '가 미정', A.pkNormText('봉사오해가 배움으로|경과')), h === A.pkHash('2026-11-12', '나미정', A.pkNormText('봉사 오해가, 배움으로!|### 경과')), h === A.pkHash('2026-11-13', '가미정', A.pkNormText('봉사 오해가, 배움으로!|### 경과'))], [true, false, false]);
  const V = [{ key: 'C1', id: 'C1', who: ['나호근'], srcId: 'f_test_cell', meetId: 'G1', hash: 'hx' }, { key: 'C2', id: 'C2', who: ['가미정'], srcId: '', meetId: '', hash: A.pkResolve(d1, rows1)[0].hash }, { key: 'C3', id: 'C3', who: ['라요한'], srcId: 'f_test_cell', meetId: '', hash: '' }];
  sc.eq('㊲ 중복 — 원본ID + 성도 + 모임(개인 기록이면 모임 아닌 것) · 원본ID 없으면 같은 내용', J(A.pkDups(d2, A.pkResolve(d2, A.pkLinkRows(d2, C)), V).map(x => x && x.why)), ['원본ID', null, null]);
  const d1n = A.pkDraft(Object.assign(J(P1), { source: Object.assign({}, P1.source, { source_id: null }) }), 'json');
  sc.eq('㊲ 중복 — 원본ID 를 지운 같은 내용은 해시로 잡는다', J(A.pkDups(d1n, A.pkResolve(d1n, rows1), V).map(x => x && [x.why, x.id])), [['같은 내용', 'C2']]);
  const MT = A.parseMeetTab([['모임ID', '날짜', '제목', '유형', '공통 핵심', '공통 상세 기록', '원본ID', '원본 링크', '미확인 화자', '만든 시각'], ['G1', '2026-11-11', '셀모임 — 첫사랑', '모임', '기도 · 말씀 생활 나눔', '### 공동체 권면\n예배 · 기도', 'f_test_cell', '', '화자3', '']]);
  sc.eq('㊲ 모임 중복 — 원본ID · (원본ID 없으면) 날짜 + 같은 글', [!!A.pkMeetDup(d2, MT), !!A.pkMeetDup(Object.assign({}, d2, { src: { id: '' } }), MT), !!A.pkMeetDup(Object.assign({}, d2, { src: { id: 'other' } }), MT)], [true, true, false]);

  // 저장할 것
  const acts = [{ text: '감사 인사, 짧게', auth: 'AI 제안', kind: '연락', on: true, prio: '이번주' }, { text: '찬양곡 찾아주기', auth: '실제 약속', kind: '연락', on: true, due: '2026-11-20', prio: '일반' },
    { text: '안내 보완, 다음에', auth: 'AI 제안', kind: '기타', on: true, prio: '일반' }, { text: '팀장과 이야기', auth: 'AI 제안', kind: '연결', on: false, owner: '목회자', prio: '일반' }];
  sc.eq('㊲ (1113-E 4-1) 할 일 줄 — 한 줄 = 한 할 일(같은 종류도 따로) · 줄 글은 내용 · 우선순위는 세부 · 기타 쉼표는 · · 근거 · 기한', J(A.pkActRows(acts)),
    [{ t: '연락', x: '감사 인사, 짧게', det: '(이번주) 감사 인사, 짧게', due: '', why: 'AI 제안 채택' }, { t: '연락', x: '찬양곡 찾아주기', det: '', due: '2026-11-20', why: '실제 약속' }, { t: '기타', x: '안내 보완 · 다음에', det: '안내 보완, 다음에', due: '', why: 'AI 제안 채택' }]);
  sc.eq('㊲ (1113-E) 같은 종류 같은 글은 한 번만', A.pkActRows([{ text: '전화', kind: '연락', on: true }, { text: '전화 ', kind: '연락', on: true }]).length, 1);
  sc.eq('㊲ 체크 안 한 제안 → 상세 기록 끝 글', A.pkUnadopted(acts), '### AI 제안(미채택)\n- 팀장과 이야기 · 연결 · 담당 목회자');
  const res = A.pkResolve(d1, rows1)[0], out = A.pkRecordOut(d1, d1.recs[0], res, '', Date.parse('2026-11-12T08:00:00Z'));
  sc.eq('㊲ 기록 하나 — AI 제안 둘 안 체크 → 할 일 없음 · 상세 기록 끝에 글로만 · 출처 AI · 확인 시각 · 원본ID · 해시 · 언급', [out.acts, out.form.acts, out.form.detail.split('\n').slice(-3), out.extra['@출처'], !!out.extra['@확인'], out.extra['@원본ID'], out.extra['@가져오기 해시'] === res.hash, out.extra['@언급된 성도'], out.extra['@모임ID']],
    [[], [], ['### AI 제안(미채택)', '- 가미정 성도에게 감사 인사, 짧게 · 연락 · 담당 목회자', '- 다음 봉사 안내 보완'], 'AI', true, 'f_test_call', true, '박윤정, 차형만', '']);
  { const r0 = JSON.parse(JSON.stringify(d1.recs[0])); r0.qoff = [0]; const o0 = A.pkRecordOut(d1, r0, res, '', 0);
    sc.eq('1122-L E 질문 체크를 끄면 그 질문은 저장하지 않는다(안 끈 것은 그대로)', [J(o0.qn), J(out.qn).length], [[{ t: '안내 방식을 보완할 수 있나?', done: false }], 2]); }
  sc.eq('㊲ 다음 질문은 탭 항목으로', J(out.qn), [{ t: '마음이 어떻게 정리되었나?', done: false }, { t: '안내 방식을 보완할 수 있나?', done: false }]);
  const r2 = A.pkResolve(d2, A.pkLinkRows(d2, C)), o2 = A.pkRecordOut(d2, d2.recs[2], r2[2], 'G9', 0);
  sc.eq('㊲ 셀모임 라요한 — 실제 약속은 할 일(연락)로 · 모임ID', [o2.form.acts, J(o2.acts), o2.extra['@모임ID']], [['연락'], [{ t: '연락', x: '라요한 성도가 연주할 쉬운 코드 찬양곡 찾아주기', det: '', due: '', why: '실제 약속' }], 'G9']);
  const HD = ['Timestamp', '심방 날짜', '성도 이름', '구분', '전화 / 만남', '내용', '태그', '액션', '대화 깊이', '기록ID', '출처', '심방일', '수정', '확인', '보관'].concat(A.NX_COLS);
  const ir = A.importRowValues(HD, A.headerMap(HD).map, o2.form, 'C77', Date.parse('2026-11-12T08:00:00Z'), o2.extra), at = n => ir.row[HD.indexOf(n)];
  sc.eq('㊲ 새 줄 — 출처 AI · 확인 · 모임ID · 원본ID · 해시 · 핵심 한줄 · 내용(짧은 메모) · 액션 칸', [at('출처'), !!at('확인'), at('모임ID'), at('원본ID'), !!at('가져오기 해시'), at('핵심 한줄'), at('내용'), at('액션'), at('우선순위'), at('기록ID'), ir.lost],
    ['AI', true, 'G9', 'f_test_cell', true, '라요한 핵심', '라요한 짧은 메모', '연락', '장기관찰', 'C77', []]);
  sc.eq('㊲ 모임 줄 — 머리글 차례대로 · 미확인 화자', A.pkMeetRow(null, d2, 'G9', 0).slice(0, 9), ['G9', '2026-11-11', '셀모임 — 첫사랑', '모임', '기도 · 말씀 생활 나눔', '### 공동체 권면\n예배 · 기도', 'f_test_cell', '', '화자3: 말씀 읽기를 시도하겠다는 발언자. 실명 미확인.']);
  const AH = A.ACT_TAB_HEAD.concat(['실행근거']), arow = A.pkActTabRow(AH, o2.acts[0], 'C77', '라요한', 'A1');
  sc.eq('㊲ 액션 탭 줄 — 세부 · 상태 할 일 · 실행근거(K)', arow, ['A1', 'C77', '라요한', '연락', '', '라요한 성도가 연주할 쉬운 코드 찬양곡 찾아주기', '', '할 일', '', '', '실제 약속']);
  const st = A.parseActionTab([AH, arow]), vv = { id: 'C77', actions: [{ t: '연락', x: '', k: 'k4' }] }; A.attachExtras({ visits: [vv] }, st, {});
  sc.eq('㊲ (1113-E) 줄 할 일이 기록 할 일로 — 종류만 있던 \'연락\' 은 줄로 바뀜 · 열쇠 기록ID|종류|글 · 근거', [Object.keys(st), J(vv.actions.map(a => [a.t, a.x])), vv.actions[0].why, vv.actions[0].done], [['C77|연락|라요한 성도가 연주할 쉬운 코드 찬양곡 찾아주기'], [['연락', '라요한 성도가 연주할 쉬운 코드 찬양곡 찾아주기']], '실제 약속', false]);
  { const dc = A.pkDraft(Object.assign(J(P1), { records: [rec('가미정', { brief_note: '가족 건강을 돌봄. 주빌리가 아팠다고 함.\n형만 이야기는 없었음', detailed_note_markdown: '### 경위\n- 가족 모두 감기' })] }), 'json');
    sc.eq('㊲ 이름이 나온 문장 — 두 문장까지 · 소제목 기호 떼고 · 없으면 빈 목록', [A.pkContext(dc, '가족(성명 미확인)'), A.pkContext(dc, '주빌리'), A.pkContext(dc, '없는이')], [['가족 건강을 돌봄.', '가족 모두 감기'], ['주빌리가 아팠다고 함.'], []]);
    sc.eq('㊲ 기도노트 쪽지 — 이름뿐(내용 없음) · 빈 이름은 안 보냄', [A.prayNote(' 가미정 ', 5, 'N1'), A.prayNote('', 5, 'N2')], [{ id: 'N1', text: '가미정', at: 5, from: 'care', kind: 'person' }, null]); }
  sc.eq('㊲ 성도 탭 → 이름 · 이름 후보에 성도 탭', [A.parseRosterTab([['성도ID', '이름'], ['P1', '가미정'], ['P2', ' 가미정 '], ['P3', '']]), A.nameCands({}, [], [], ['가미정'])[0].src], [['가미정'], ['성도']]);
}

// ㊳ 1112-N 5 AI 입력대기함 (이름 · 내용은 지어낸 것)
{
  const J = x => JSON.parse(JSON.stringify(x));
  const pk = (name, src) => JSON.stringify({ schema_version: 'hb-care.v1', source: { kind: 'plaud', source_id: src, source_url: null, title: name + ' 통화', recorded_at: null, duration_ms: null },
    event: { kind: 'call', date: '2026-11-12', title: name, group_summary: '', details_markdown: '', location: null },
    records: [{ person_name: name + ' 성도', person_confirmed: true, contact_method: '전화', depth: '얕음', summary_line: '안부', brief_note: '안부 통화', detailed_note_markdown: '', priority: '일반', long_term_watch: '', information_basis: '직접', tags: [], next_questions: [], actions: [] }], unknown_speakers: [] });
  const H = ['접수ID', '접수시각', '스키마버전', '패킷JSON', '상태', '오류', '원본ID', '생성된 기록ID', '처리시각'];
  const bad = JSON.parse(pk('나쁨', 'f3')); bad.records[0].priority = '급함';
  const V = [H, ['Q1', '2026-11-12 10:00', 'hb-care.v1', pk('가나다', 'f1'), '대기', '', 'f1', '', ''], ['', '2026-11-12 10:05', 'hb-care.v1', '```json\n' + pk('라마바', 'f2') + '\n```', '대기', '', '', '', ''],
    ['Q3', '', '', JSON.stringify(bad), '대기', '', 'f3', '', ''], ['Q4', '', '', pk('사아자', 'f4'), '완료', '', 'f4', 'C1', '2026-11-11 09:00'], ['Q5', '', '', '그냥 글입니다', '대기', '', '', '', ''], [], ['Q6', '', '', pk('차카타', 'f6'), '자동', '', '', '', '']];
  const items = A.parseInbox(V);
  sc.eq('㊳ 대기함 읽기 — 빈 줄은 건너뜀 · 상태 그대로', J(items.map(x => [x.row, x.id, x.st])), [[2, 'Q1', '대기'], [3, '', '대기'], [4, 'Q3', '대기'], [5, 'Q4', '완료'], [6, 'Q5', '대기'], [8, 'Q6', '자동']]);
  const ck = A.inboxCheck(items, Date.parse('2026-11-12T03:00:00Z'));
  sc.eq('㊳ 대기 중 맞는 것만 기다림 목록(울타리 친 JSON 도) · 제목 · 이름(호칭 뗌) · 원본ID', J(ck.waiting.map(x => [x.row, x.title, x.names, x.srcId, !!x.id])), [[2, '가나다 통화', ['가나다'], 'f1', true], [3, '라마바 통화', ['라마바'], 'f2', true]]);
  sc.eq('㊳ 고칠 것 — 접수ID 붙이기 · 규격 오류는 오류 + 사유 + 처리시각 · 완료 · 다른 상태(자동)는 손대지 않음', J(ck.patches.map(p => [p.row, Object.keys(p.cells), p.cells['상태'] || ''])),
    [[3, ['접수ID'], ''], [4, ['상태', '오류', '처리시각'], '오류'], [6, ['상태', '오류', '처리시각'], '오류']]);
  sc.eq('㊳ 오류 사유 — 어디가 왜', [ck.patches[1].cells['오류'], ck.patches[2].cells['오류']], ['records[0].priority — "급함" 는 허용 값(긴급 · 이번주 · 장기관찰 · 일반)이 아닙니다', '패킷JSON 칸이 JSON 이 아닙니다']);
  sc.eq('㊳ 붙인 접수ID 가 기다림 목록에도', ck.waiting[1].id, ck.patches[0].id);
  sc.eq('㊳ 오류 목록 — 이미 오류인 줄 + 이번에 오류로 잡은 줄(사유와 함께)', J(ck.bad.map(x => [x.row, !!x.err])), [[4, true], [6, true]]);
  const V2 = [H, ['Q3', '', '', JSON.stringify(bad), '오류', '옛 사유', 'f3', '', ''], ['Q7', '', '', pk('나쁨', 'f3'), '대기', '', 'f3', '', ''], ['Q8', '', '', '{', '오류', '사유', 'f9', '', '']];
  const ck2 = A.inboxCheck(A.parseInbox(V2), 0);
  sc.eq('㊳ 같은 녹음을 고쳐 다시 보내면 옛 오류 줄은 저절로 취소 · 다른 오류 줄은 남는다', [J(ck2.patches.map(p => [p.row, p.cells['상태']])), ck2.bad.map(x => x.row), ck2.waiting.length], [[[2, '취소']], [4], 1]);
  sc.eq('㊳ 고치는 줄 상한', A.inboxCheck(items, 0, 1).patches.length, 1);
  sc.eq('㊳ 줄 다시 찾기 — 접수ID 로 · 앞줄이 지워져 밀려도', A.inboxFind([H, V[2], V[1]], items[0]).row, 3);
  sc.eq('㊳ 접수ID 가 없던 줄은 같은 패킷 글로 · 같은 접수ID 가 둘이면 쓰지 않음', [A.inboxFind(V, items[1]).row, A.inboxFind([H, V[1], V[1]], items[0])], [3, null]);
  sc.eq('㊳ 완료 칸 — 상태 · 생성된 기록ID · 처리시각 · 오류 비움', A.inboxDoneCells('완료', ['C1', 'C2'], Date.parse('2026-11-12T03:00:00Z')), { '상태': '완료', '생성된 기록ID': 'C1, C2', '처리시각': '2026-11-12 12:00', '오류': '' });
  const g = A.chatgptGuide('SHEET123');
  sc.eq('㊳ ChatGPT 지시문 — 규격 · 탭 이름 · 상태 · 지금 시트 주소', [g.includes('hb-care.v1'), g.includes("'AI 입력대기' 탭"), g.includes('| 대기 |'), g.endsWith('https://docs.google.com/spreadsheets/d/SHEET123/edit')], [true, true, true, true]);
}

// ㊴ 1112-N 6 화면 정리
{
  const J = x => JSON.parse(JSON.stringify(x));
  sc.eq('㊴ Markdown — 제목 · 목록 · 번호 목록 · 굵게 · 문단', A.mdSafe('### 경과\n- 하나\n- **둘**\n\n1. 첫째\n2. 둘째\n그냥 글\n이어진 줄'),
    '<div class="md-h">경과</div><ul><li>하나</li><li><b>둘</b></li></ul><ol><li>첫째</li><li>둘째</li></ol><p>그냥 글<br>이어진 줄</p>');
  sc.eq('㊴ Markdown — HTML · 링크 · 속성은 글자로만(XSS 막기)', A.mdSafe('<img src=x onerror=alert(1)>\n[눌러](javascript:alert(1)) "따옴표" \'홑\'\n**<b>굵게</b>**'),
    '<p>&lt;img src=x onerror=alert(1)&gt;<br>[눌러](javascript:alert(1)) &quot;따옴표&quot; &#39;홑&#39;<br><b>&lt;b&gt;굵게&lt;/b&gt;</b></p>');
  sc.eq('㊴ Markdown — 빈 글', A.mdSafe(''), '');
  const V = [
    { key: 'a', id: 'C1', ymd: '2026-11-01', who: ['가나다'], core: '옛 핵심', longObs: '가정 돌봄', srcId: 'f1', meetId: 'G1' },
    { key: 'b', id: 'C2', ymd: '2026-11-10', who: ['가나다', '라마바'], core: '', longObs: '가정  돌봄', srcId: '' },
    { key: 'c', id: 'C3', ymd: '2026-11-08', who: ['가나다'], core: '최근 핵심', prio: '이번주', basis: '전언', longObs: '직장 스트레스', srcId: 'f2' },
    { key: 'd', id: 'C4', ymd: '2026-11-11', who: ['가나다'], core: '보관된 것', archived: true },
    { key: 'e', id: 'C5', ymd: '2026-11-11', who: ['라마바'], core: '남의 것' }];
  const QN = { C1: { items: [{ t: '수술은?', done: true }, { t: '가족은?', done: false }] }, C3: { items: [{ t: '직장은 어떠세요?', done: false }, { t: '가족은?', done: false }] } };
  const PL = [{ id: 'P1', name: '가나다', date: '2026-11-15', status: '예정', why: '1. 이사 날짜\n2. 직장은 어떠세요?' }, { id: 'P2', name: '가나다', date: '2026-11-01', status: '예정', why: '지난 계획' }, { id: 'P3', name: '라마바, 가나다', date: '2026-11-20', status: '취소됨', why: '취소' }];
  const ps = A.personSummary(V, QN, PL, '가나다', '2026-11-12', [{ id: 'G1', url: 'https://plaud.example/1' }]);
  sc.eq('㊴ 성도 요약 — 최근 핵심(핵심이 있는 가장 최근 · 보관 · 남의 것 빼고)', J(ps.core), { text: '최근 핵심', ymd: '2026-11-08', key: 'c', prio: '이번주', basis: '전언' });
  sc.eq('㊴ 성도 요약 — 장기 관찰(최근 차례 · 같은 글은 하나)', ps.obs.map(x => x.text), ['가정  돌봄', '직장 스트레스']);
  sc.eq('㊴ 성도 요약 — 다음 질문: 앞으로의 예정 계획 \'물어볼 것\' 먼저 · 기록의 안 물어본 것 · 겹침 하나', J(ps.qs.map(x => [x.t, x.from])), [['이사 날짜', '계획'], ['직장은 어떠세요?', '계획'], ['가족은?', '기록']]);
  sc.eq('㊴ 성도 요약 — 원본(모임 원본 링크)', J(ps.src.map(x => [x.id, x.url])), [['f2', ''], ['f1', 'https://plaud.example/1']]);
  sc.eq('㊴ 같은 날 예정 계획 — 이름 하나하나로 · 취소된 것 · 다른 날은 아님', [A.planForRecord(PL, '가나다', '2026-11-15').id, A.planForRecord(PL, '가나다', '2026-11-20'), A.planForRecord(PL, '라마바', '2026-11-15'), A.planForRecord([{ id: 'P9', name: '라마바, 가나다', date: '2026-11-11', status: '예정' }], '가 나다', '2026-11-11').id], ['P1', null, null, 'P9']);
}

// ㊵ 1113-D B · B2 녹음 한국 시각 · 같은 날 순서
{
  sc.eq('㊵ 녹음 시각 — Z 는 한국 시각으로 · +09:00 그대로 · 시간대 없으면 적힌 그대로 · 빈 값', J([A.kstOf('2026-11-13T07:50:00Z'), A.kstOf('2026-11-13T16:50:00+09:00'), A.kstOf('2026-11-13 08:05'), A.kstOf(''), A.kstOf('2026-11-12T20:30:00Z')]),
    [{ ymd: '2026-11-13', hm: '16:50' }, { ymd: '2026-11-13', hm: '16:50' }, { ymd: '2026-11-13', hm: '08:05' }, null, { ymd: '2026-11-13', hm: '05:30' }]);
  sc.eq('㊵ 입력 시각 — 미국꼴 · 앱꼴 · 오후 · 일련번호 · 없음', [A.clockOf('11/6/2026 10:40:51'), A.clockOf('2026-11-13 17:23'), A.clockOf('2026. 11. 13 오후 3:20:00'), A.clockOf(46000.75), A.clockOf('11/6')], ['10:40', '17:23', '15:20', '18:00', '']);
  const pk = (id, at) => JSON.stringify({ schema_version: 'hb-care.v1', source: { kind: 'plaud', source_id: id, recorded_at: at } });
  const items = [{ st: '완료', srcId: 'f1', json: pk('f1', '2026-11-13T00:10:00Z') }, { st: '대기', srcId: '', json: pk('f2', '2026-11-13T14:00:00+09:00') }, { st: '취소', srcId: 'f3', json: pk('f3', '2026-11-13T23:00:00+09:00') }, { st: '완료', srcId: 'f4', json: '깨진 글' }];
  sc.eq('㊵ 대기함 → 원본ID 별 녹음 시각(완료 · 대기만, 깨진 줄은 건너뜀)', J(A.inboxRecAt(items)), { f1: '2026-11-13 09:10', f2: '2026-11-13 14:00' });
  const H = ['Timestamp', '심방 날짜', '성도 이름', '내용', '원본ID'];
  const rows = [H, ['2026-11-13 20:00', '2026-11-13', '가나다', '나중에 입력 · 녹음은 아침', 'f1'], ['2026-11-13 15:00', '2026-11-13', '라마바', '녹음 없음 15시 입력', ''], ['2026-11-13 21:00', '2026-11-13', '사아자', '녹음 오후 2시', 'f2'], ['2026-11-12 09:00', '2026-11-12', '차카타', '어제', '']];
  const mm = A.buildModel(rows, { cutoff: '', recAt: A.inboxRecAt(items) });
  sc.eq('㊵ 같은 날은 녹음 시각(없으면 입력 시각) 늦은 것이 위 · 날짜가 먼저', mm.visits.map(v => v.name + ' ' + v.clock), ['라마바 15:00', '사아자 14:00', '가나다 09:10', '차카타 09:00']);
}

// ㊶ 1113-D H2 셀 명단 계정 사본 — 이름은 지어낸 것
{
  const rows = [{ cell_id: 'c1', cell_name: '하늘셀', leader_names: '가리더', i_am_leader: true }, { cell_id: 'c2', cell_name: '나무셀', leader_names: '나리더' }];
  const mem = [{ cell_id: 'c1', name: '셀원하나' }, { cell_id: 'c1', name: '셀원둘' }, { cell_id: 'c1', name: '가리더' }, { cell_id: 'c2', name: '셀원셋' }, { cell_id: 'c2', name: '쉬는분', active: false }];
  const G = A.cellGroups(rows, mem);
  sc.eq('㊶ 명단 꼴 — cellGroups 그대로 · 이름 · 셀 이름만', J(A.rosterClean(G)), [{ id: 'c1', name: '하늘셀', leader: '가리더', leaders: ['가리더'], lead: true, members: ['셀원둘', '셀원하나'] }, { id: 'c2', name: '나무셀', leader: '나리더', leaders: ['나리더'], lead: false, members: ['셀원셋'] }]);
  sc.eq('㊶ 사람 수(리더 포함, 겹치면 하나)', A.rosterCount(G), 5);
  sc.eq('㊶ 처음 → 저장 · 같은 명단 → 안 씀 · 빈 명단 → 안 씀', J([A.rosterCheck(null, G), A.rosterCheck({ groups: A.rosterClean(G) }, G), A.rosterCheck({ groups: A.rosterClean(G) }, [])]),
    [{ save: true, why: 'new' }, { save: false, why: 'same' }, { save: false, why: 'empty' }]);
  const G2 = A.cellGroups(rows, mem.concat([{ cell_id: 'c2', name: '새가족' }]));
  sc.eq('㊶ 셀원이 바뀌면 저장', J(A.rosterCheck({ groups: A.rosterClean(G) }, G2)), { save: true, why: 'changed' });
  const big = [{ id: 'x', name: '큰셀', leaders: ['리'], members: Array.from({ length: 19 }, (_, i) => '사람' + i) }];
  sc.eq('㊶ 절반 넘게 줄면 안 씀(읽다 끊긴 명단일 수 있다) · 절반까지는 씀 · 적은 명단은 줄어도 씀',
    [A.rosterCheck({ groups: big }, [{ id: 'x', name: '큰셀', leaders: ['리'], members: ['사람1', '사람2'] }]).why, A.rosterCheck({ groups: big }, [{ id: 'x', name: '큰셀', leaders: ['리'], members: Array.from({ length: 9 }, (_, i) => '사람' + i) }]).why, A.rosterCheck({ groups: A.rosterClean(G) }, [{ id: 'c1', name: '하늘셀', leaders: ['가리더'], members: [] }]).why],
    ['shrink', 'changed', 'changed']);
  sc.eq('㊶ 상한 — 셀 수 · 셀마다 이름 수 · 이상한 값은 버림', [A.rosterClean(Array.from({ length: 60 }, (_, i) => ({ id: i, name: '셀' + i }))).length, A.rosterClean([{ id: 1, name: '셀', members: Array.from({ length: 300 }, (_, i) => 'n' + i) }])[0].members.length, A.rosterClean([null, { name: '' }, { id: 2, name: ' 셀 ', members: 'x', leaders: [' 가 ', '가', ''] }])],
    [A.ROSTER_MAX_G, A.ROSTER_MAX_N, [{ id: '2', name: '셀', leader: '', leaders: ['가'], lead: false, members: [] }]]);
  sc.eq('㊶ 계정 문서 읽기 — 없거나 빈 것은 null', J([A.rosterUse(null), A.rosterUse({ groups: [] }), A.rosterUse({ groups: G, at: 123 }).at, A.rosterUse({ groups: G, at: 123 }).groups.length]), [null, null, 123, 2]);
}

// ㊷ 1113-E 7 — 예전에 '✓ 이름' 으로 들어간 기록 일정은 다음 맞춤에서 ✓ 를 뺀다(남의 일정 · 다른 시트 것은 안 건드림)
{
  const vs = [{ id: 'C1', name: '가나다', ymd: '2026-10-05' }];
  const old = { id: 'E1', status: 'confirmed', summary: '✓ 가나다', start: { date: '2026-10-05' }, end: { date: '2026-10-06' }, extendedProperties: { private: { careApp: 'care', careRec: 'C1', careSheet: 'S' } } };
  const other = { id: 'E9', status: 'confirmed', summary: '✓ 남의 일정', start: { date: '2026-10-05' } };
  const r = A.recCalSync(vs, [], [old, other], { sheet: 'S', readOk: true });
  sc.eq('㊷ 기록 일정 제목에서 ✓ 빼기 · 남의 일정 그대로', J([r.patch, r.del]), [[{ evId: 'E1', body: { summary: '가나다' } }], []]);
  sc.eq('㊷ 새 일정 · 계획 일정도 ✓ 없음', [A.recEventBody(vs[0], '', '', 'S').summary, A.calEventBody({ id: 'P', name: '가나다', date: '2026-10-05' }, '', ' 심방', 'Asia/Seoul', true).summary], ['가나다', '가나다 심방']);
}

// ㊸ 1113-E 4 할 일 한 줄씩 — 예전 덩어리 줄은 그대로 · 줄 더하기/취소 계획
{
  const AH = A.ACT_TAB_HEAD.concat(['실행근거']);
  const row = (id, rec, t, det, x, st) => [id, rec, '가나다', t, det, x, '', st || '할 일', '', '', ''];
  const tabv = [AH, row('A1', 'C1', '연락', '옛 덩어리\n둘째 줄', ''), row('A2', 'C2', '연락', '', '화요일 통화'), row('A3', 'C2', '중보', '', '수술', '마침'), row('A4', 'C2', '연락', '', '지운 줄', '취소'), row('A5', 'C2', '기타', '', '병문안')];
  const st = A.parseActionTab(tabv);
  const v1 = { id: 'C1', actions: [{ t: '연락', x: '', k: 'k4' }] }, v2 = { id: 'C2', actions: [{ t: '연락', x: '', k: 'k4' }, { t: '중보', x: '', k: 'k1' }, { t: '기타', x: '병문안', k: 'k4' }] };
  A.attachExtras({ visits: [v1, v2] }, st, {});
  sc.eq('㊸ 예전 덩어리 줄(내용 빈 칸)은 그대로 하나 · 세부 글', [J(v1.actions.map(a => [a.t, a.x])), v1.actions[0].det], [[['연락', '']], '옛 덩어리\n둘째 줄']);
  sc.eq('㊸ 새 꼴 — 종류만 있던 할 일 대신 줄마다 · 취소 줄 빠짐 · 마침은 체크됨 · 기타는 예전 그대로', J(v2.actions.map(a => [a.t, a.x, !!a.done])), [['기타', '병문안', false], ['연락', '화요일 통화', false], ['중보', '수술', true]]);
  sc.eq('㊸ 기록의 줄 목록(탭 차례 · 취소 · 기타 빼고)', J(A.actLinesOf(st, 'C2').map(a => [a.t, a.x])), [['연락', '화요일 통화'], ['중보', '수술']]);
  const pl = A.actLinesPlan(st, 'C2', { '연락': ['화요일 통화', '토요일 문자', '토요일 문자 '], '중보': [], '기타': ['무시'] });
  sc.eq('㊸ 고치기 → 새 줄만 더하고 · 화면에서 뺀 줄은 취소(지우지 않음) · 겹친 글 하나 · 기타는 이 길로 안 감', J([pl.add, pl.cancel]), [[{ t: '연락', x: '토요일 문자' }], [4]]);
  sc.eq('㊸ 새 기록 — 줄마다 한 줄씩', J(A.actLinesPlan({}, 'C9', { '보고': ['목사님께 공유'], '연결': ['청년부 담당자'] }).add), [{ t: '보고', x: '목사님께 공유' }, { t: '연결', x: '청년부 담당자' }]);
  sc.eq('㊸ 줄 글 — 100자 · | 는 / 로(열쇠 깨짐 막기)', [A.actLineText('가|나'), A.actLineText('가'.repeat(150)).length], ['가/나', 100]);
  sc.eq('㊸ 탭 줄 꼴 — 종류 · 내용 · 상태 할 일', A.actLineRow(AH, 'C9', '가나다', { t: '보고', x: '목사님께 공유' }, 'A9'), ['A9', 'C9', '가나다', '보고', '', '목사님께 공유', '', '할 일', '', '', '']);
  sc.eq('㊸ 종류별 안내 글', [A.ACT_HINT['중보'], A.ACT_HINT['연락']], ['무엇을 위해 기도할까요', '언제 · 무엇으로']);
}

// ㊺ (1115) 예배 · 모임 알약의 요일 · 시작 · 마침 — 탭 셋째 열 '시간' · 출석 입력을 열 때 고르는 알약
{
  const J = x => JSON.parse(JSON.stringify(x));
  sc.eq('㊺ 시간 글 읽기 · 쓰기', [J(A.svcTimeParse('수 · 금 20:00~22:00')), A.svcTimeText({ days: [5, 3], s: '9:30', e: '11:00' }), A.svcTimeParse('20:00~22:00'), A.svcTimeParse('금 20:00~20:00')], [{ days: [3, 5], s: '20:00', e: '22:00' }, '수 · 금 09:30~11:00', null, null]);
  const P = A.attOptsParse([['칸', '값', '시간'], ['예배 · 모임', '주일 3부', '일 13:00~14:30'], ['예배 · 모임', '수요예배', '수 19:30~21:00'], ['예배 · 모임', '기타 모임', ''], ['자리', '맨 앞', '']]);
  const U = A.attOptsUse(P, []);
  sc.eq('㊺ 탭 읽기 — 시간은 알약 이름에', J(U.svcTime), { '주일 3부': { days: [0], s: '13:00', e: '14:30' }, '수요예배': { days: [3], s: '19:30', e: '21:00' } });
  sc.eq('㊺ 탭 쓰기 — 셋째 열 시간', J(A.attOptsRows({ svc: ['주일 3부', '기타 모임'], seat: ['맨 앞'], svcTime: U.svcTime })), [['칸', '값', '시간'], ['예배 · 모임', '주일 3부', '일 13:00~14:30'], ['예배 · 모임', '기타 모임', ''], ['자리', '맨 앞', '']]);
  const at = (d, h, m) => new Date(2026, 10, 15 + d, h, m);   // 2026-11-15 = 일요일
  sc.eq('㊺ 고르기 — 시간 안 · 마침 시각은 안 듦 · 없으면 시간 없는 맨 앞', [A.svcPick(U, at(0, 13, 30)), A.svcPick(U, at(3, 19, 30)), A.svcPick(U, at(3, 21, 0)), A.svcPick(U, at(1, 10, 0))], ['주일 3부', '수요예배', '기타 모임', '기타 모임']);
  sc.eq('㊺ 시간 없는 알약이 하나도 없으면 빈 칸', A.svcPick({ svc: ['가'], svcTime: { '가': { days: [1], s: '10:00', e: '11:00' } } }, at(0, 9, 0)), '');
  sc.eq('㊺ 밤을 넘기는 모임', [A.svcTimeHit({ days: [6], s: '22:00', e: '01:00' }, at(6, 23, 0)), A.svcTimeHit({ days: [6], s: '22:00', e: '01:00' }, at(7, 0, 30)), A.svcTimeHit({ days: [6], s: '22:00', e: '01:00' }, at(7, 2, 0))], [true, true, false]);
  const o = J(U);
  sc.eq('㊺ 정하기 · 이름 바꾸면 따라감 · 지우면 함께 빠짐', [A.attOptSetTime(o, '기타 모임', { days: [5], s: '20:00', e: '22:00' }), A.attOptRename(o, 'svc', '기타 모임', '금요 모임'), J(o.svcTime['금요 모임']), A.attOptRemove(o, 'svc', '금요 모임'), '금요 모임' in o.svcTime, A.attOptSetTime(o, '수요예배', null), J(o.svcTime)],
    [true, true, { days: [5], s: '20:00', e: '22:00' }, true, false, true, { '주일 3부': { days: [0], s: '13:00', e: '14:30' } }]);
  sc.eq('㊺ 시간 없는 목록은 예전 두 열 그대로', J(A.attOptsRows({ svc: ['A'] })), [['칸', '값'], ['예배 · 모임', 'A']]);
}

// ㊻ (1115) 섬김 — 출석 입력 '함께 온 분' 아래 알약 칸
{
  const J = x => JSON.parse(JSON.stringify(x));
  const d = A.attOptDefaults([]);
  sc.eq('㊻ 섬김 기본 알약 다섯', d.serve, ['예배팀', '기술팀', '예배위원', '교회학교', '스데반']);
  sc.eq("㊻ 선택지 칸 이름 '섬김' · 함께 온 분 바로 뒤", [A.ATT_OPT_FIELDS.map(f => f[0]).slice(5, 7), A.ATT_OPT_FIELDS.find(f => f[0] === 'serve')[1]], [['with', 'serve'], '섬김']);
  sc.eq("㊻ 출석 탭 머리글 '섬김' · 줄 읽기 · 줄 쓰기", [A.ATT_HEAD.includes('섬김'), J(A.parseAttend([['출석ID', '성도', '날짜', '섬김'], ['T1', '가나다', '2026-11-15', '기술팀']])[0].serve), J(A.attRow(['성도', '섬김'], { name: '가나다', serve: '스데반' }))], [true, '기술팀', ['가나다', '스데반']]);
  sc.eq('㊻ 섬김 열이 없는 옛 탭도 읽힌다(빈 값)', A.parseAttend([['출석ID', '성도', '날짜'], ['T1', '가나다', '2026-11-15']])[0].serve, '');
  const o = J(d);
  sc.eq('㊻ 더하기 · 이름 바꾸기 · 지우기', [A.attOptAdd(o, 'serve', '찬양팀'), A.attOptRename(o, 'serve', '찬양팀', '찬양단'), o.serve.includes('찬양단'), A.attOptRemove(o, 'serve', '스데반'), o.serve.length], [true, true, true, true, 5]);
  const rows = A.attOptsRows(o), back = A.attOptsUse(A.attOptsParse(rows), []);
  sc.eq('㊻ 탭에 쓰고 다시 읽어도 섬김이 그대로', J(back.serve), J(o.serve));
  sc.eq('㊻ 섬김 줄이 없는 옛 선택지 탭이면 기본 다섯', J(A.attOptsUse(A.attOptsParse([['칸', '값'], ['자리', '맨 앞']]), []).serve), ['예배팀', '기술팀', '예배위원', '교회학교', '스데반']);
}

// ㊼ (1115-V) 한눈에 카드 — 이름은 모두 지어낸 것
{
  const T = '2026-11-15';   // 주일
  const V = (id, ymd, name, roles, o) => Object.assign({ id, key: id, ymd, name, who: name.split(', '), allRoles: roles, allTags: [], depthN: 1, actions: [], prio: '', archived: false }, o || {});
  const visits = [
    V('C1', '2026-11-10', '가나다', ['청년부'], { depthN: 3, allTags: ['진로'], actions: [{ t: '중보', done: false }, { t: '연락', done: true }] }),
    V('C2', '2026-10-01', '가나다', ['청년부'], { allTags: ['가정'], actions: [{ t: '만남', done: false }] }),
    V('C3', '2026-10-05', '라마바', ['청년부'], { prio: '긴급', allTags: ['진로'] }),            // 41일 전 = 8주 안
    V('C4', '2026-08-01', '사아자', ['장년부'], {}),                                              // 8주 넘음
    V('C5', '2025-01-01', '차카타', ['장년부'], { archived: true, actions: [{ t: '중보', done: false }] }),   // 보관 — 지도에는 나오되 할 일은 안 셈
    V('C6', '2026-11-12', '파하가, 가나다', ['청년부'], { allTags: ['진로'] }),
  ];
  const model = { people: { '가나다': { roles: ['청년부'] }, '라마바': { roles: ['청년부'] }, '사아자': { roles: ['장년부'] }, '차카타': { roles: ['장년부'] }, '파하가': { roles: ['청년부'] } } };
  const at = (date, name, o) => Object.assign({ date, name, svc: '주일 2부', from: '처음부터', to: '끝까지' }, o || {});
  const attend = [
    at('2026-09-27', '사아자'), at('2026-10-04', '사아자'), at('2026-10-11', '사아자'),                 // 늘 오다 5주째 안 보임 · 심방도 오래됨 → 먼저 볼 분
    at('2026-10-18', '라 마바'), at('2026-10-25', '라마바'),                                             // 3주째 안 보임 · 심방은 8주 안이지만 기준(21일) 밖 → 먼저 볼 분
    at('2026-11-01', '가나다'), at('2026-11-08', '가나다', { from: '말씀 중' }), at('2026-11-15', '가나다', { from: '말씀 중' }),   // 늦게 옴 2번 → 달라짐 · 최근 만남
    at('2026-09-20', '파하가'), at('2026-11-15', '파하가'),                                              // 8주 만에 다시 보임
    at('2026-11-15', '나그네'),                                                                          // 처음 적힌 분 (구분 없음)
  ];
  const plans = [{ id: 'P1', name: '라마바', date: '2026-11-18', time: '19:30', status: '예정', why: '' }, { id: 'P2', name: '가나다', date: '2026-11-25', status: '예정' }, { id: 'P3', name: '사아자', date: '2026-11-17', status: '취소됨' }];
  const qn = { C1: { items: [{ t: '면접은 어땠는지', done: false }, { t: '물어본 것', done: true }] } };
  const base = { model, visits, attend, plans, qn, roster: ['거너더'], today: T, stale: 21, roles: ['청년부', '장년부'] };
  const G = A.glanceModel(base), nmOf = a => a.map(p => p.name).sort();
  sc.eq('㊼ 돌봄 지도 — 4주 안 · 8주 안 · 8주 넘음 · 기록 없음 (보관 기록 뺌)', J(G.map.cnt), { ok: 2, mid: 1, old: 1, none: 2 });
  sc.eq('㊼ 보관 기록만 있는 분은 설정이 꺼져 있으면 아무 데도 안 나온다', G.people.some(p => p.name === '차카타'), false);
  const GA = A.glanceModel(Object.assign({}, base, { showArch: true }));
  sc.eq('㊼ 보관 기록 함께 보기를 켜면 들어온다', [J(GA.map.cnt), GA.people.some(p => p.name === '차카타'), GA.todo.acts.length], [{ ok: 2, mid: 1, old: 2, none: 2 }, true, 3]);
  sc.eq('㊼ 명단 · 출석에만 있는 분은 기록 없음 칸에', nmOf(G.people.filter(p => p.band === 'none')), ['거너더', '나그네']);
  sc.eq('㊼ 띄어쓰기가 달라도 같은 분', G.people.filter(p => p.name.replace(/ /g, '') === '라마바').length, 1);
  sc.eq('㊼ 지도 묶음 — 구분 차례대로, 구분 없는 분은 맨 뒤', G.map.groups.map(g => g.role + ':' + g.met + '/' + g.people.length), ['청년부:3/3', '장년부:0/1', ':0/2']);
  sc.eq('㊼ 묶음 안은 오래된 분이 앞', G.map.groups[0].people.map(p => p.name), ['라마바', '가나다', '파하가']);
  sc.eq('㊼ 심방 흐름 — 최근 4주 번 · 만난 사람 · 깊은 대화 · 늘어난 주제', [G.flow.last4, G.flow.met, G.flow.deep, G.flow.up], [2, 2, 1, '진로']);
  sc.eq('㊼ 구분 나란히 — 만난 분 / 전체 · 절반 못 미치면 표시', G.roles.map(r => [r.role, r.met, r.total, r.low]), [['청년부', 3, 3, false], ['장년부', 0, 1, true]]);
  sc.eq('㊼ 심방 격자 — 끊긴 지 오래된 분부터 · 12칸', [G.grid.map(p => p.name), G.grid[0].weeks.length, G.far, G.soon.map(p => p.name)], [['사아자', '라마바', '가나다', '파하가'], 12, 1, ['라마바', '가나다', '파하가']]);
  sc.eq('㊼ 격자 칸 — 그 주 가장 깊은 대화', G.people.find(p => p.name === '가나다').weeks.slice(-2), [3, 0]);
  sc.eq('㊼ 안 보이는 분 — 늘 오던 분만, 오래된 순', G.att.quiet.map(x => x.q.name), ['사아자', '라마바']);
  sc.eq('㊼ 달라진 분(늦게 옴 2번) · 다시 보인 분 · 처음 적힌 분', [G.att.changed.map(x => x.p.name + x.late), G.att.back.map(x => x.p.name + x.gap), nmOf(G.att.first)], [['가나다2'], ['파하가56'], ['나그네']]);
  sc.eq('㊼ 출석 격자 — 8칸 · 늦게 온 주는 l', G.people.find(p => p.name === '가나다').att, ['', '', '', '', '', 'o', 'l', 'l']);
  sc.eq('㊼ 이번 주 · 지난주 적힌 분', [G.att.now, G.att.prev], [3, 1]);
  sc.eq('㊼ 이번 주 예배 · 모임별 인원', J(G.att.svc), [{ svc: '주일 2부', n: 3 }]);
  sc.eq('㊼ 심방+출석 네 칸 — 안 보임·못 만남 / 안 보임·만남 / 잘 나옴·오래됨 / 잘 나옴·만남', [nmOf(G.both.a), nmOf(G.both.b), nmOf(G.both.c), nmOf(G.both.d)], [['라마바', '사아자'], [], [], ['가나다', '파하가']]);
  sc.eq('㊼ 한 번만 적힌 분은 네 칸에 안 넣는다', ['a', 'b', 'c', 'd'].some(k => G.both[k].some(p => p.name === '나그네')), false);
  sc.eq('㊼ 챙길 것 — 급히 · 남은 할 일(보관 기록 빼고, 오래된 순) · 안 물은 질문 · 이번 주 잡힌 심방', [G.todo.urgent.map(u => u.p.name), G.todo.acts.map(x => x.a.t + x.days), G.todo.qs.map(q => q.t), G.todo.plans.map(p => p.id), G.todo.oldest], [['라마바'], ['만남45', '중보5'], ['면접은 어땠는지'], ['P1'], 45]);
  const R = A.glanceModel(Object.assign({}, base, { role: '장년부' }));
  sc.eq('㊼ 구분 알약 — 그 구분 사람만', [nmOf(R.people), R.map.total, R.flow.last4, R.todo.acts.length, R.att.quiet.map(x => x.q.name)], [['사아자'], 1, 0, 0, ['사아자']]);
  sc.eq('㊼ 구분 나란히는 알약과 상관없이 전체', R.roles.length, 2);
  sc.eq('㊼ 빈 자료여도 죽지 않는다', A.glanceModel({ today: T }).map.total, 0);
  sc.eq('㊼ 출석 표시 — 늦게 l · 일찍 h · 그 밖 o', [A.attMark({ from: '헌금부터' }), A.attMark({ to: '중간에 나감' }), A.attMark({ from: '찬양 중', to: '끝까지' })], ['l', 'h', 'o']);
}

// ㊽ 1115-4 출석 '구분' · '혼자' — 이름은 지어낸 것
{
  sc.eq("㊽ 출석 탭 머리글에 '구분'", A.ATT_HEAD.includes('구분'), true);
  const P = A.parseAttend([['출석ID', '성도', '날짜', '구분', '함께'], ['T1', '가나다', '2026-11-15', '청년부, 새가족', '혼자']]);
  sc.eq("㊽ 구분 읽기 · 함께 '혼자'", [P[0].role, P[0].with], ['청년부, 새가족', '혼자']);
  sc.eq('㊽ 구분 쓰기 — 머리글 자리대로', J(A.attRow(['성도', '구분'], { name: '가나다', role: '장년부' })), ['가나다', '장년부']);
  sc.eq('㊽ 구분만 바꾸면 그 칸만', J(A.attPatch(P[0], Object.assign({}, P[0], { role: '청년부' }))), { '구분': '청년부' });
  sc.eq('㊽ 구분 목록 — 알약 + 직접 적기(쉼표) · 겹침 빼기', A.attRoleList(['청년부'], '새가족, 청년부 ,'), ['청년부', '새가족']);
  sc.eq("㊽ 결과 글 — '혼자' 는 그대로, 그 밖은 'ㅇㅇ 함께'", [A.attWithText('혼자'), A.attWithText('아내'), A.attWithText('')], ['혼자', '아내 함께', '']);
  sc.eq("㊽ '혼자' 는 함께 알약 기본값에 끼지 않는다", A.attOptDefaults([{ with: '혼자' }, { with: '혼자' }, { with: '아내' }]).with, ['아내']);
}

// ㊾ (1115-4 ③) 자리 배치 — 이름은 모두 지어낸 자리 이름
{
  const B = (n, x, y, w, h) => ({ n, x, y, w, h });
  const base = [B('맨 앞', 0, 0, 6, 1), B('앞 왼쪽', 0, 1, 2, 2), B('앞 가운데', 2, 1, 2, 2), B('앞 오른쪽', 4, 1, 2, 2)];
  sc.eq('㊾ 가로는 6칸', A.SEAT_COLS, 6);
  // 놓아도 되나
  sc.eq('㊾ 빈 곳이면 된다', A.seatWhyNot(base, '앞 왼쪽', { x: 0, y: 3, w: 2, h: 2 }), '');
  sc.eq('㊾ 제자리(자기 자신과는 안 겹친다)', A.seatWhyNot(base, '앞 왼쪽', { x: 0, y: 1, w: 2, h: 2 }), '');
  sc.eq('㊾ 다른 알약과 겹치면 안 된다', !!(/겹칩니다/.test(A.seatWhyNot(base, '앞 왼쪽', { x: 1, y: 1, w: 2, h: 2 }))), true);
  sc.eq('㊾ 가로 6칸을 넘으면 안 된다', !!(/6칸/.test(A.seatWhyNot(base, '앞 오른쪽', { x: 5, y: 3, w: 2, h: 1 }))), true);
  sc.eq('㊾ 0칸으로는 못 줄인다', !!(/줄일 수 없/.test(A.seatWhyNot(base, '앞 오른쪽', { x: 4, y: 1, w: 0, h: 2 }))), true);
  sc.eq('㊾ 세로 상한', !!(/줄까지/.test(A.seatWhyNot(base, '앞 오른쪽', { x: 4, y: A.SEAT_ROWS_MAX, w: 1, h: 1 }))), true);
  sc.eq('㊾ 소수 칸 · 빈 값은 안 된다', !!(!!A.seatWhyNot(base, '앞 오른쪽', { x: 0.5, y: 3, w: 1, h: 1 }) && !!A.seatWhyNot(base, '앞 오른쪽', null)), true);
  // 놓기 — 다른 알약은 한 칸도 안 움직인다
  let r = A.seatPut(base, '앞 왼쪽', { x: 0, y: 3, w: 3, h: 1 });
  sc.eq('㊾ 옮기고 크기 바꾸기 — 그 알약만 바뀐다', J(r), [base[0], B('앞 왼쪽', 0, 3, 3, 1), base[2], base[3]]);
  sc.eq('㊾ 원래 목록은 그대로(새 목록을 돌려준다)', J(base[1]), B('앞 왼쪽', 0, 1, 2, 2));
  sc.eq('㊾ 겹치면 안 놓인다(null) — 밀어내지 않는다', A.seatPut(base, '앞 왼쪽', { x: 2, y: 1, w: 2, h: 2 }), null);
  r = A.seatPut(base, '2층', { x: 0, y: 3, w: 2, h: 1 });
  sc.eq('㊾ 새 알약 놓기 — 끝에 더한다', J(r[4]), B('2층', 0, 3, 2, 1));
  sc.eq('㊾ 띄어쓰기만 다른 이름은 같은 알약', A.seatPut(base, '앞왼쪽', { x: 0, y: 3, w: 2, h: 1 }).length, 4);
  sc.eq('㊾ 빼기 — 그 알약만', J(A.seatOut(base, '앞 가운데').map(i => i.n)), ['맨 앞', '앞 왼쪽', '앞 오른쪽']);
  // 빈 곳 찾기
  sc.eq('㊾ 빈 곳 — 위에서부터 왼쪽부터', J(A.seatFree(base, 2, 1)), { x: 0, y: 3, w: 2, h: 1 });
  sc.eq('㊾ 빈 곳 — 사이 틈이 맞으면 거기', J(A.seatFree([B('가', 0, 0, 2, 1), B('나', 4, 0, 2, 1)], 2, 1)), { x: 2, y: 0, w: 2, h: 1 });
  sc.eq('㊾ 빈 판', J(A.seatFree([], 2, 1)), { x: 0, y: 0, w: 2, h: 1 });
  sc.eq('㊾ 꽉 차면 null', A.seatFree([B('가', 0, 0, 6, A.SEAT_ROWS_MAX)], 1, 1), null);
  // 줄 수 — 늘 빈 줄 하나
  sc.eq('㊾ 줄 수 — 적어도 6줄 + 빈 줄 하나', A.seatRows(base), 7);
  sc.eq('㊾ 줄 수 — 놓인 데까지 + 빈 줄 하나', A.seatRows([B('가', 0, 8, 1, 2)]), 11);
  sc.eq('㊾ 줄 수 — 끄는 중인 알약의 아래 끝까지', A.seatRows(base, 9), 10);
  sc.eq('㊾ 줄 수 — 상한을 넘지 않는다', A.seatRows([B('가', 0, A.SEAT_ROWS_MAX - 1, 1, 1)]), A.SEAT_ROWS_MAX);
  // 끌기 · 당기기 (칸 단위로 붙는다 · 판 밖으로 안 나간다)
  const o = { x: 2, y: 1, w: 2, h: 2 };
  sc.eq('㊾ 끌기 — 반 칸 넘게 가면 다음 칸', J(A.seatDragTo(o, 0.6, 1.4)), { x: 3, y: 2, w: 2, h: 2 });
  sc.eq('㊾ 끌기 — 왼쪽 · 위 끝에서 멈춘다', J(A.seatDragTo(o, -9, -9)), { x: 0, y: 0, w: 2, h: 2 });
  sc.eq('㊾ 끌기 — 오른쪽 끝에서 멈춘다(폭만큼 안쪽)', J(A.seatDragTo(o, 9, 0)), { x: 4, y: 1, w: 2, h: 2 });
  sc.eq('㊾ 당기기 — 폭 · 높이', J(A.seatSizeTo(o, 1.2, 0.7)), { x: 2, y: 1, w: 3, h: 3 });
  sc.eq('㊾ 당기기 — 1칸보다 작아지지 않는다', J(A.seatSizeTo(o, -9, -9)), { x: 2, y: 1, w: 1, h: 1 });
  sc.eq('㊾ 당기기 — 오른쪽 끝을 넘지 않는다', J(A.seatSizeTo(o, 9, 0)), { x: 2, y: 1, w: 4, h: 2 });
  // 저장값 거르기
  const dirty = { items: [B(' 맨 앞 ', 0, 0, 6, 1), B('맨앞', 0, 2, 1, 1), B('겹침', 5, 0, 1, 1), B('', 0, 3, 1, 1), B('밖', 5, 3, 2, 1), { n: '글자', x: '0', y: 4, w: 1, h: 1 }, null, B('뒤', 0, 5, 2, 1)], at: 7 };
  sc.eq('㊾ 거르기 — 겹친 이름 · 겹친 자리 · 빈 이름 · 판 밖 · 틀린 값은 버린다', J(A.seatClean(dirty)), [B('맨 앞', 0, 0, 6, 1), B('뒤', 0, 5, 2, 1)]);
  sc.eq('㊾ 거르기 — 빈 값', [J(A.seatClean(null)), J(A.seatClean({}))], [[], []]);
  { const many = []; for (let i = 0; i < 40; i++) many.push(B('자리' + i, i % 6, Math.floor(i / 6), 1, 1)); sc.eq('㊾ 거르기 — 알약 상한까지만', A.seatClean({ items: many }).length, A.ATT_OPT_MAX); }
  sc.eq('㊾ 저장할 모양 — 줄 + 시각뿐', J(A.seatPack(dirty.items, 99)), { items: [B('맨 앞', 0, 0, 6, 1), B('뒤', 0, 5, 2, 1)], at: 99 });
  // 알약 목록에 맞추기
  let v = A.seatView({ items: base }, ['앞 가운데', '맨앞', '2층', '로비', '앞 왼쪽']);
  sc.eq('㊾ 맞추기 — 알약에 없는 자리는 안 보인다 · 이름은 알약 꼴로', J(v.items.map(i => i.n)), ['맨앞', '앞 왼쪽', '앞 가운데']);
  sc.eq('㊾ 맞추기 — 아직 안 놓은 알약(알약 차례)', J(v.tray), ['2층', '로비']);
  sc.eq('㊾ 맞추기 — 배치가 없으면 모두 안 놓은 알약', J(A.seatView(undefined, ['가', '나'])), { items: [], tray: ['가', '나'] });
  // 이름 따라가기
  sc.eq('㊾ 알약 이름을 바꾸면 따라간다', J(A.seatRename({ items: base }, '앞 왼쪽', '왼쪽 앞')[1]), B('왼쪽 앞', 0, 1, 2, 2));
  sc.eq('㊾ 안 놓은 알약 이름을 바꾸면 할 일 없음', A.seatRename({ items: base }, '로비', '입구'), null);
  sc.eq('㊾ 이미 놓인 이름으로는 안 바꾼다', A.seatRename({ items: base }, '앞 왼쪽', '맨 앞'), null);
  sc.eq('㊾ 알약을 지우면 빠진다', J(A.seatDrop({ items: base }, '맨 앞').map(i => i.n)), ['앞 왼쪽', '앞 가운데', '앞 오른쪽']);
  sc.eq('㊾ 안 놓은 알약을 지우면 할 일 없음', A.seatDrop({ items: base }, '로비'), null);
  // 기기끼리 — 배치는 제 시각으로
  const S1 = { id: 'S1', name: '시트' }, M1 = { items: [B('가', 0, 0, 1, 1)], at: 50 }, M2 = { items: [B('가', 1, 0, 2, 1)], at: 80 };
  r = A.mergeCfg({ sheet: S1, at: 10, seats: M1 }, null, 100);
  sc.eq('㊾ 계정에 없으면 배치도 함께 올린다', J(r.push), { sheet: S1, seats: M1, at: 10 });
  r = A.mergeCfg({ sheet: S1, at: 10 }, { sheet: S1, at: 10, seats: M1 }, 100);
  sc.eq('㊾ 다른 기기가 놓은 배치를 받는다(시트 고르기는 그대로)', J([r.local, r.push]), [{ sheet: S1, at: 10, seats: M1 }, null]);
  r = A.mergeCfg({ sheet: S1, at: 10, seats: M2 }, { sheet: S1, at: 10, seats: M1 }, 100);
  sc.eq('㊾ 이 기기 배치가 더 나중이면 올린다', J([r.local, r.push]), [null, { sheet: S1, seats: M2, at: 10 }]);
  r = A.mergeCfg({ sheet: S1, at: 10, seats: M1 }, { sheet: S1, at: 10, seats: M2 }, 100);
  sc.eq('㊾ 계정 배치가 더 나중이면 받는다', J([r.local.seats, r.push]), [M2, null]);
  r = A.mergeCfg({ sheet: S1, at: 10, seats: M1 }, { sheet: S1, at: 10, seats: M1 }, 100);
  sc.eq('㊾ 같으면 아무것도 안 한다', J([r.local, r.push]), [null, null]);
  // 낡은 창이 계정 문서를 통째로 다시 써서 배치가 빠졌다(문서 시각은 더 나중) → 시트 고르기는 받고, 배치는 지키고 다시 올린다
  const S2 = { id: 'S2', name: '다른 시트' };
  r = A.mergeCfg({ sheet: S1, at: 10, seats: M2, test: { id: 'T' } }, { sheet: S2, at: 60 }, 100);
  sc.eq('㊾ 낡은 창이 배치를 떨궈도 지킨다 — 이 기기', J(r.local), { test: { id: 'T' }, sheet: S2, at: 60, seats: M2 });
  sc.eq('㊾ 낡은 창이 배치를 떨궈도 지킨다 — 다시 올림', J(r.push), { sheet: S2, at: 60, seats: M2 });
  // 이 기기가 시트를 더 나중에 골랐어도 배치는 계정의 더 나중 것
  r = A.mergeCfg({ sheet: S2, at: 90, seats: M1 }, { sheet: S1, at: 10, seats: M2 }, 100);
  sc.eq('㊾ 시트는 올리고 배치는 받는다', J([r.local.seats, r.push]), [M2, { sheet: S2, seats: M2, at: 90 }]);
  sc.eq('㊾ 올리는 것에 성도 이름 칸이 없다(알약 이름 · 위치 · 크기 · 시각뿐)', !!(Object.keys(A.seatPack(base, 1)).join() === 'items,at' && Object.keys(A.seatPack(base, 1).items[0]).join() === 'n,x,y,w,h'), true);
}

// ㊿ (1115-4 ④) 자리 보기 — 배치 위에 이름. 이름 · 자리는 모두 지어낸 것
{
  const B = (n, x, y, w, h) => ({ n, x, y, w, h }), P = (name, seat, row) => ({ id: 'A' + row, name, seat, row });
  const items = [B('맨 앞', 0, 0, 6, 1), B('앞 왼쪽', 0, 1, 2, 2), B('뒤', 2, 4, 2, 1)];
  const f = A.seatFill(items, [P('다람', '뒤', 5), P('가온', '앞왼쪽', 2), P('나래', '', 3), P('라온', '로비', 4), P('마루', '앞 왼쪽', 1), P('바다', ' 로 비 ', 6), P('사랑', undefined, 7)]);
  sc.eq('㊿ 자리 이름이 같으면(띄어쓰기 무시) 그 블록에 — 적은 차례로', J(f.blocks.map(b => [b.n, b.x, b.y, b.w, b.h, b.who.map(a => a.name)])), [['맨 앞', 0, 0, 6, 1, []], ['앞 왼쪽', 0, 1, 2, 2, ['마루', '가온']], ['뒤', 2, 4, 2, 1, ['다람']]]);
  sc.eq('㊿ 줄 수 = 놓인 데까지(빈 줄 안 더함)', f.rows, 5);
  sc.eq('㊿ 자리는 적었지만 배치에 없는 자리 — 자리별로 따로', J(f.off.map(g => [g.n, g.who.map(a => a.name)])), [['로비', ['라온', '바다']]]);
  sc.eq('㊿ 자리를 안 적은 분 — 자리 기록 없음', J(f.none.map(a => a.name)), ['나래', '사랑']);
  sc.eq('㊿ 한 분도 빠지지 않는다', f.blocks.reduce((n, b) => n + b.who.length, 0) + f.off.reduce((n, g) => n + g.who.length, 0) + f.none.length, 7);
  sc.eq('㊿ 배치 원본은 안 건드린다', J(items[1]), B('앞 왼쪽', 0, 1, 2, 2));
  const e = A.seatFill([], [P('가온', '뒤', 1), P('나래', '', 2)]);
  sc.eq('㊿ 배치가 없으면 — 자리별 묶음 + 자리 기록 없음', J([e.blocks, e.rows, e.off.map(g => [g.n, g.who.length]), e.none.length]), [[], 0, [['뒤', 1]], 1]);
  sc.eq('㊿ 빈 값', J(A.seatFill(null, null)), { blocks: [], rows: 0, off: [], none: [] });
}

// ㉜ (1115-5 ④) 구분은 사람에게 — 이름은 모두 지어낸 것
{
  sc.eq("㉜ 칸 읽기 — 빈 칸 = 안 정함 · '없음' = 비움 · 쉼표로 여럿", J([A.proleSplit(''), A.proleSplit('없음'), A.proleSplit('셀원, 장년부 ,셀원')]), [null, [], ['셀원', '장년부']]);
  sc.eq("㉜ 칸 쓰기 — 비우면 '없음'", [A.proleCell(['셀원', '장년부']), A.proleCell([])], ['셀원, 장년부', '없음']);
  const PT = A.parsePeopleTab([['성도ID', '이름', '부르는 이름', '구분', '메모'], ['P1', '가 온', '', '청년부', ''], ['P2', '나래', '', '', '붙여넣기로 추가'], ['P3', '다람', '', '없음', ''], ['P4', '가온', '', '장년부', ''], ['', '', '', '셀원', '']]);
  sc.eq('㉜ 성도 탭 — 띄어쓰기 무시 · 같은 이름이면 위 줄 · 이름 없는 줄은 건너뜀', J(PT), { '가온': { row: 2, name: '가 온', roles: ['청년부'] }, '나래': { row: 3, name: '나래', roles: null }, '다람': { row: 4, name: '다람', roles: [] } });
  sc.eq("㉜ '구분' 열이 없는 탭 — 이름은 알지만 구분은 안 정함", J(A.parsePeopleTab([['이름'], ['가온']])), { '가온': { row: 2, name: '가온', roles: null } });
  sc.eq("㉜ '이름' 열이 없으면 빈 것", J(A.parsePeopleTab([['성도ID'], ['P1']])), {});

  // 기록: 혼자 받은 심방 둘(구분이 달라짐) · 셀 모임(여럿) · 출석(구분 칸)
  const V = (name, ymd, roles) => ({ name, who: A.parseWho(name).names.length ? A.parseWho(name).names : A.parseWho(name).groups, ymd, clock: '', allRoles: roles });
  const vs = [V('가온', '2026-11-01', ['청년부']), V('가온', '2026-11-10', ['장년부']), V('라온 셀, 라온, 마루, 바다', '2026-11-12', ['셀리더', '셀원']), V('마루', '2026-10-01', ['예배팀']), V('라온 셀', '2026-11-13', ['셀원'])];
  const at = [{ name: '바다', date: '2026-11-14', at: '2026-11-14 10:00', role: '새가족' }, { name: '마루', date: '2026-11-02', role: '' }, { name: '사랑', date: '2026-11-03', role: '청년부, 새가족' }];
  const RM = A.personRoleMap(vs, at, {});
  sc.eq('㉜ 지난 기록을 모아 — 최근 것부터 · 겹침 없이', RM['가온'].roles, ['장년부', '청년부']);
  sc.eq('㉜ 혼자 받은 기록(심방 · 출석)이 있으면 그것만 — 셀 모임 구분이 모두에게 안 붙는다', [RM['마루'].roles, RM['바다'].roles], [['예배팀'], ['새가족']]);
  sc.eq('㉜ 여럿이 함께한 기록뿐인 분 — 그 기록 구분', RM['라온'].roles, ['셀리더', '셀원']);
  sc.eq('㉜ 출석만 있는 분도', [RM['사랑'].roles, RM['사랑'].from], [['청년부', '새가족'], 'rec']);
  sc.eq('㉜ 셀 표시는 사람이 아니다', !!RM['라온셀'], false);

  const RS = A.personRoleMap(vs, at, A.parsePeopleTab([['이름', '구분'], ['가온', '장년부, 셀리더'], ['마루', '없음'], ['바다', ''], ['아라', '청년부']]));
  sc.eq('㉜ 성도 탭에 적힌 값이 이긴다 — 기록과 달라도', J([RS['가온'], RS['마루']]), [{ name: '가온', roles: ['장년부', '셀리더'], from: 'sheet' }, { name: '마루', roles: [], from: 'sheet' }]);
  sc.eq('㉜ 성도 탭 칸이 비었으면 지난 기록에서', J(RS['바다']), { name: '바다', roles: ['새가족'], from: 'rec' });
  sc.eq('㉜ 기록 없이 성도 탭에만 있는 분', J(RS['아라']), { name: '아라', roles: ['청년부'], from: 'sheet' });

  // 모형에 입히기 — 옛 기록 칸은 recRoles 로 그대로, 화면 · 셈은 사람 값
  const model = { visits: vs.map(v => Object.assign({}, v)), people: { '가온': { roles: ['장년부'] }, '마루': { roles: ['셀리더', '셀원'] } } };
  A.applyPersonRoles(model, RS);
  sc.eq('㉜ 성도의 구분 = 사람 값', J([model.people['가온'].roles, model.people['마루'].roles]), [['장년부', '셀리더'], []]);
  sc.eq('㉜ 기록 카드 · 필터 = 그 기록에 든 분들 구분', J(model.visits.map(v => v.allRoles)), [['장년부', '셀리더'], ['장년부', '셀리더'], ['셀리더', '셀원', '새가족'], [], ['셀원']]);
  sc.eq('㉜ 기록 칸 그대로의 값은 남긴다', J(model.visits.map(v => v.recRoles)), [['청년부'], ['장년부'], ['셀리더', '셀원'], ['예배팀'], ['셀원']]);
  sc.eq('㉜ 다시 셈해도 기록 칸 값으로 — 두 번 입혀도 같다', J(A.personRoleMap(model.visits, at, {})['가온'].roles), ['장년부', '청년부']);
  A.applyPersonRoles(model, RS);
  sc.eq('㉜ 두 번 입혀도 recRoles 는 처음 것', J(model.visits[0].recRoles), ['청년부']);

  // 입력 창 — 더하고 뺀 것
  sc.eq('㉜ 더하고 뺀 것', J(A.roleDiff(['셀원', '장년부'], ['장년부', '셀리더'])), { added: ['셀리더'], removed: ['셀원'] });
  sc.eq('㉜ 이름이 바뀌어도 손댄 것은 그대로', A.roleCarry(['장년부', '셀리더'], ['셀원', '장년부'], ['청년부', '셀원']), ['청년부', '셀리더']);
  sc.eq('㉜ 손 안 댄 채 이름만 바뀌면 새 이름 값', A.roleCarry(['셀원'], ['셀원'], ['청년부']), ['청년부']);
  sc.eq('㉜ 안 고쳤으면 사람 값도 안 바뀜', J(A.personRoleChanges(['가온'], RS, A.roleDiff(['장년부', '셀리더'], ['셀리더', '장년부']))), []);
  sc.eq('㉜ 한 분 — 고친 값 그대로', J(A.personRoleChanges(['가온'], RS, A.roleDiff(['장년부', '셀리더'], ['장년부'])))
    , [{ name: '가온', roles: ['장년부'] }]);
  sc.eq('㉜ 여러 분 — 더한 것은 모두에게 · 뺀 것은 가진 분에게서만 · 안 바뀌는 분 · 셀 표시는 빼고', J(A.personRoleChanges(['라온 셀', '가온', '마루', '바다', '가 온'], RS, A.roleDiff(['장년부', '셀리더', '새가족'], ['장년부', '새가족', '셀원']))),
    [{ name: '가온', roles: ['장년부', '셀원'] }, { name: '마루', roles: ['셀원'] }, { name: '바다', roles: ['새가족', '셀원'] }]);
  sc.eq('㉜ 처음 적는 분 — 고른 구분이 그분 값', J(A.personRoleChanges(['하늘'], RS, A.roleDiff([], ['청년부']))), [{ name: '하늘', roles: ['청년부'] }]);
  sc.eq('㉜ 모두 빼면 빈 값(시트엔 없음)', J(A.personRoleChanges(['바다'], RS, A.roleDiff(['새가족'], []))), [{ name: '바다', roles: [] }]);

  // 성도 탭에 쓰기 — 그 칸만 · 없는 분은 새 줄 · 머리글
  const tab = [['성도ID', '이름', '부르는 이름', '구분', '메모'], ['P1', '가 온', '', '청년부', '메모 그대로'], ['P2', '나래', '', '', '']];
  const pl = A.peopleRolePlan(tab, [{ name: '가온', roles: ['장년부'] }, { name: '나래', roles: [] }, { name: '하늘', roles: ['청년부', '새가족'] }], 1700000000000, 0.5);
  sc.eq('㉜ 있는 분은 구분 칸만(띄어쓰기 무시)', J(pl.set), [{ row: 2, col: 3, value: '장년부' }, { row: 3, col: 3, value: '없음' }]);
  sc.eq('㉜ 없는 분은 새 줄 — 머리글 자리대로 성도ID · 이름 · 구분', J(pl.add.map(r => [r[0].charAt(0), r[1], r[2], r[3], r[4]])), [['P', '하늘', '', '청년부, 새가족', '']]);
  sc.eq('㉜ 머리글은 그대로', pl.head, null);
  const p2 = A.peopleRolePlan([['성도ID', '이름'], ['P1', '가온']], [{ name: '가온', roles: ['셀원'] }], 1, 0.1);
  sc.eq("㉜ '구분' 열이 없으면 오른쪽 끝에 머리글만 더하고 그 칸에", J([p2.head, p2.set]), [{ col: 2, cells: ['구분'] }, [{ row: 2, col: 2, value: '셀원' }]]);
  const p3 = A.peopleRolePlan([], [{ name: '가온', roles: ['셀원'] }], 1, 0.1);
  sc.eq('㉜ 빈 탭이면 앱의 성도 머리글부터', J([p3.head.col, p3.head.cells, p3.add[0][1], p3.add[0][3]]), [0, A.TABS['성도'], '가온', '셀원']);
  sc.eq('㉜ 같은 분이 두 번이면 나중 것 하나만', J(A.peopleRolePlan(tab, [{ name: '나래', roles: ['셀원'] }, { name: '나 래', roles: ['장년부'] }], 1, 0.1).set), [{ row: 3, col: 3, value: '장년부' }]);
  sc.eq('㉜ 이름 열이 없으면 쓰지 않는다', (() => { try { A.peopleRolePlan([['성도ID']], [{ name: '가온', roles: [] }], 1, 0.1); return 'wrote'; } catch (e) { return 'refused'; } })(), 'refused');
  sc.eq('㉜ 상한을 넘으면 쓰지 않는다', (() => { try { A.peopleRolePlan(tab, Array.from({ length: A.PROLE_MAX + 1 }, (_, i) => ({ name: 'n' + i, roles: [] })), 1, 0.1); return 'wrote'; } catch (e) { return 'refused'; } })(), 'refused');

  // 한눈에 — 출석만 · 성도 탭에만 있는 분도 사람 값으로
  const G = A.glanceModel({ model: { people: {} }, visits: [], attend: [{ name: '사랑', date: '2026-11-03', role: '청년부' }], roster: ['아라'], today: '2026-11-15', proles: { '사랑': { roles: ['새가족'] }, '아라': { roles: ['청년부'] } } });
  sc.eq('㉜ 한눈에 — 출석만 · 성도 탭에만 있는 분도 그분 구분', J(G.map.groups.map(g => [g.role, g.people.map(p => p.name)]).sort()), [['새가족', ['사랑']], ['청년부', ['아라']]]);
}

// ── 1115-5 3 '함께 온 분' 은 여럿 ──
{
  sc.eq('㉛ 함께 — 쉼표로 이은 여럿을 하나씩', A.attWithList('아내, 철수 ,아내，영희'), ['아내', '철수', '영희']);
  sc.eq("㉛ 함께 — 예전 한 명 기록 · '혼자' · 빈 값", [A.attWithList('아내'), A.attWithList('혼자'), A.attWithList('')], [['아내'], [], []]);
  sc.eq('㉛ 결과 글 — 여럿이면 이름 모두 + 함께', [A.attWithText('아내, 철수'), A.attWithText('아내'), A.attWithText('혼자'), A.attWithText('')], ['아내, 철수 함께', '아내 함께', '혼자', '']);
  sc.eq('㉛ 눌러 더하고 · 다시 눌러 빼기', [A.attWithToggle('', '아내'), A.attWithToggle('아내', '철수'), A.attWithToggle('아내, 철수', '아내'), A.attWithToggle('아내', '아내')], ['아내', '아내, 철수', '철수', '']);
  sc.eq("㉛ '혼자' 였다가 이름을 누르면 그 이름만", A.attWithToggle('혼자', '아내'), '아내');
  sc.eq('㉛ 띄어쓰기 달라도 한 사람', A.attWithJoin(['김 철수', '김철수', '영희']), '김 철수, 영희');
  sc.eq('㉛ 알약 기본값 — 여럿 칸도 이름 하나씩 센다', A.attOptDefaults([{ with: '아내, 철수' }, { with: '아내' }, { with: '혼자' }]).with, ['아내', '철수']);
}

// ── 계획 '미정' (날짜 칸을 비운 계획) ──
{
  const PH2 = ['계획ID', '성도', '날짜', '시간', '방식', '장소', '물어볼 것', '상태', '캘린더 일정ID', '기록ID'];
  const T = A.parsePlans([PH2, ['P9', '가나다', '', '', '', '', '근황', '', '없음', '']]);
  sc.eq('미정 — 날짜 칸이 비어도 계획으로 읽는다(예정 · 캘린더 안 넣음)', J(T.map(p => [p.id, p.date, p.status, p.evId])), [['P9', '', '예정', '없음']]);
  const pl = A.planCalSync(T, []);
  sc.eq('미정 — 캘린더 일정을 만들지도 · 옮기지도 않는다', J([pl.create, pl.planCells, pl.patch, pl.del]), [[], [], [], []]);
}

// ── 미정 계획 → BLOCK7 (이름 심방 한 줄 + 물어볼 것이 하위 항목, 장소 · 방식 · 시트 내용은 안 감) ──
{
  const pl = { name: '가나다', place: '카페', method: '전화', why: '1. 근황\n2. 직장 이야기' };
  const n = A.b7Note(A.qnB7Text(pl), '2026-11-18', 1, 'B1', A.qnParse(pl.why));
  sc.eq('미정 → BLOCK7 — 이름 심방 + 물어볼 것만, 장소 · 방식은 안 감', J([n.text, n.subs, Object.keys(n).sort()]), ['가나다 심방', ['근황', '직장 이야기'], ['at', 'date', 'from', 'id', 'sec', 'subs', 'text']]);
}

// ── (51) 1122-K 여럿을 한꺼번에 적을 때 구분을 사람마다 (시안 1 '사람 탭') — 이름은 지어낸 것 ──
{
  const per = { '하늘': ['장년부', '셀리더'], '도윤': ['장년부', '셀원'], '서준': ['셀원'] };
  sc.eq('(51) 알약 모양 — 모두 · 일부 · 아무도', [A.roleState(per, '장년부'), A.roleState(per, '셀원'), A.roleState(per, '셀리더'), A.roleState(per, '청년부'), A.roleState({}, '셀원')], ['part', 'part', 'part', '', '']);
  const t1 = A.roleTogAll(per, '셀원');
  sc.eq('(51) 모두 — 일부만 가진 구분을 누르면 모두에게 더함(가진 분은 그대로)', J(t1.per), { '하늘': ['장년부', '셀리더', '셀원'], '도윤': ['장년부', '셀원'], '서준': ['셀원'] });
  sc.eq('(51) 모두 — 더한 것을 기억(나중에 들어온 이름도 받게)', J(t1.d), { added: ['셀원'], removed: [] });
  const t2 = A.roleTogAll(t1.per, '셀원');
  sc.eq('(51) 모두 — 모두 가진 구분을 누르면 모두에게서 뺌', J([t2.per, t2.d]), [{ '하늘': ['장년부', '셀리더'], '도윤': ['장년부'], '서준': [] }, { added: [], removed: ['셀원'] }]);
  sc.eq('(51) 이름 탭 — 그분만 켜고 끈다', J(A.roleTogOne(A.roleTogOne(per, '서준', '예배팀'), '하늘', '셀리더')), { '하늘': ['장년부'], '도윤': ['장년부', '셀원'], '서준': ['셀원', '예배팀'] });
  sc.eq('(51) 원래 per 는 건드리지 않는다', J(per['하늘']), ['장년부', '셀리더']);
  sc.eq('(51) 누적 — 더했다 빼면 뺀 것만', J(A.roleMerge(A.roleMerge(null, { added: ['셀원'], removed: [] }), { added: [], removed: ['셀원'] })), { added: [], removed: ['셀원'] });
  const map = { '하늘': { roles: ['셀리더', '장년부'] }, '도윤': { roles: ['장년부', '셀원'] } };
  const per2 = { '하늘': ['장년부', '셀리더'], '도윤': ['장년부'], '서준': ['셀원'] };
  sc.eq('(51) 저장 — 바뀐 분만 · 차례만 다른 분은 안 바뀐 것 · 처음 적는 분은 그 값 · 셀 표시는 빼고',
    J(A.rolePerChanges(['하늘 셀', '하늘', '도윤', '서준', '하 늘'], per2, map)), [{ name: '도윤', roles: ['장년부'] }, { name: '서준', roles: ['셀원'] }]);
  sc.eq('(51) 저장 — 섞이지 않는다(한 분에게 더한 것이 다른 분에게 가지 않음)',
    J(A.rolePerChanges(['하늘', '도윤'], A.roleTogOne({ '하늘': ['셀리더', '장년부'], '도윤': ['장년부', '셀원'] }, '하늘', '예배팀'), map)), [{ name: '하늘', roles: ['셀리더', '장년부', '예배팀'] }]);
}

// ── (52) 1122-K K2 알약 끌어 순서 바꾸기 → 폼 선택지 차례 ──
{
  const O = ['예배인도자', '예배팀', '셀리더', '셀원', '장년부'];
  sc.eq('(52) 끌어 놓은 차례 그대로', A.attrOrderPlan(O, ['셀원', '예배인도자', '예배팀', '셀리더', '장년부']), ['셀원', '예배인도자', '예배팀', '셀리더', '장년부']);
  sc.eq('(52) 화면에 없던 선택지는 제자리 · 직접 적은 값은 버린다', A.attrOrderPlan(O, ['셀리더', '예배인도자', '새값', '장년부']), ['셀리더', '예배팀', '예배인도자', '셀원', '장년부']);
  sc.eq('(52) 같은 차례면 null(폼을 고치지 않는다)', [A.attrOrderPlan(O, O.slice()), A.attrOrderPlan(O, ['셀원']), A.attrOrderPlan([], ['a', 'b'])], [null, null, null]);
  const rows = [{ row: 2, attr: '구분', val: '셀원', parent: '', order: 4 }, { row: 3, attr: '구분', val: '예배팀', parent: '', order: 2 }, { row: 4, attr: '태그', val: '셀원', parent: '', order: 9 }, { row: 5, attr: '구분', val: '셀원', parent: '예배팀', order: 1 }];
  sc.eq("(52) 속성 탭 '순서' — 그 속성 · 상위 값 없는 줄 · 바뀐 칸만", J(A.attrOrderCells(rows, '구분', ['셀원', '예배팀'])), [{ row: 2, v: 1 }]);
}

// ── (53) 1122-K K3 여럿 출석 — 함께 온 분 · 섬김 사람마다 ──
{
  const N = ['하늘', '도윤', '서준'];
  sc.eq('(53) 함께 — 같이 적은 분들로 저절로 · 본인은 빼고', [A.attWithAuto(N, '하늘', ''), A.attWithAuto(N, '서준', '')], ['도윤, 서준', '하늘, 도윤']);
  sc.eq('(53) 함께 — 모두 값(아내 등)은 뒤에 더한다 · 본인 이름이 모두 값에 있어도 뺀다', A.attWithAuto(N, '도윤', '아내, 도윤'), '하늘, 서준, 아내');
  sc.eq("(53) 함께 — '모두' 가 혼자면 모두 혼자(따로 온 분들)", A.attWithAuto(N, '하늘', '혼자'), '혼자');
  sc.eq('(53) 셀 표시는 함께에 넣지 않는다', A.attWithAuto(['하늘 셀', '하늘', '도윤'], '하늘', ''), '도윤');
  const R = A.attPerRows(N, { with: '', serve: '안내' }, { '도윤': { serve: '' }, '서준': { with: '하늘, 서준, 아내' } });
  sc.eq('(53) 줄마다 — 그분만 고른 것 우선 · 없으면 모두 값', J(R), [{ name: '하늘', with: '도윤, 서준', serve: '안내' }, { name: '도윤', with: '하늘, 서준', serve: '' }, { name: '서준', with: '하늘, 아내', serve: '안내' }]);
  sc.eq('(53) 그분이 고른 혼자는 그대로', A.attPerRows(['하늘', '도윤'], {}, { '하늘': { with: '혼자' } })[0].with, '혼자');
}

// ── (54) 1122-S 출석 입력 '자리' — 그분(들)이 앉았던 자리 ──
{
  const L = [ // 최근 먼저 · 이름 · 자리는 모두 지어낸 것
    { name: '하늘', seat: '앞 왼쪽' }, { name: '도윤', seat: '2층' }, { name: '하 늘', seat: '로비' }, { name: '하늘', seat: '앞왼쪽' }, { name: '하늘', seat: '' },
    { name: '서준', seat: '뒤' }, { name: '하늘', seat: '뒤' }, { name: '하늘', seat: '로비' }, { name: '하늘', seat: '가운데' }];
  sc.eq('(54) 많이 앉은 순 · 같으면 최근 순 · 띄어쓰기 무시로 하나로(보이는 꼴은 최근 것) · 빈 자리 빼고 · 셋까지', J(A.seatRecent(L, ['하늘'])), [{ seat: '앞 왼쪽', n: 2 }, { seat: '로비', n: 2 }, { seat: '뒤', n: 1 }]);
  sc.eq('(54) 여럿이면 함께 적은 분들 모두를 센다', J(A.seatRecent(L, ['도윤', '서준'])), [{ seat: '2층', n: 1 }, { seat: '뒤', n: 1 }]);
  sc.eq('(54) 미리 고르는 자리(attHabit)도 띄어쓰기 무시로 센다 — 칩 첫째와 같다', A.attHabit([{ name: '가온', seat: '가운데' }, { name: '가온', seat: '맨 앞' }, { name: '가온', seat: '맨앞' }], '가온').seat, '맨 앞');
  sc.eq('(54) 몇 개까지 · 이름 없음 · 기록 없음', [A.seatRecent(L, ['하늘'], 1).length, J(A.seatRecent(L, [])), J(A.seatRecent(L, ['없는분'])), J(A.seatRecent(null, ['하늘']))], [1, [], [], []]);
}

// ── (55) 1122-C 개인 페이지에서 이름 · 소속 · 역할 고치기 ──
{
  const H = ['성도ID', '이름', '부르는 이름', '구분', '메모'];
  const tab = [H, ['P1', '가온', '', '장년부', ''], ['P2', '나래', '', '', '메모 하나']];
  const p1 = A.peopleEditPlan(tab, { old: '가온', name: '가온누리', roles: null }, 1, 0.5);
  sc.eq("(55) 이름 바꾸기 — '예전 이름' 머리글은 오른쪽 끝에 · 그 줄 이름 칸 · 예전 이름 칸만", J(p1), { head: { col: 5, cells: ['예전 이름'] }, set: [{ row: 2, col: 1, value: '가온누리' }, { row: 2, col: 5, value: '가온' }], add: [], merge: false });
  const p2 = A.peopleEditPlan(tab, { old: '나래', name: '나래', roles: ['청년부', '셀원'] }, 1, 0.5);
  sc.eq('(55) 구분만 — 구분 칸 하나 · 머리글 안 더함', J(p2), { head: null, set: [{ row: 3, col: 3, value: '청년부, 셀원' }], add: [], merge: false });
  sc.eq("(55) 모두 빼면 '없음'", J(A.peopleEditPlan(tab, { old: '가온', name: '가온', roles: [] }, 1, 0.5).set), [{ row: 2, col: 3, value: '없음' }]);
  sc.eq('(55) 아무것도 안 고치면 할 일 없음', J(A.peopleEditPlan(tab, { old: '가온', name: '가온', roles: null }, 1, 0.5)), { head: null, set: [], add: [], merge: false });
  sc.eq('(55) 띄어쓰기만 고치면 이름 칸만(기록은 띄어쓰기 무시로 이미 이어짐 · 예전 이름 안 적음)', J(A.peopleEditPlan(tab, { old: '가온', name: '가 온', roles: null }, 1, 0.5)), { head: null, set: [{ row: 2, col: 1, value: '가 온' }], add: [], merge: false });
  const p3 = A.peopleEditPlan(tab, { old: '다온', name: '다온빛', roles: ['셀원'] }, 1700000000000, 0.5);
  sc.eq('(55) 성도 탭에 줄이 없는 분 — 새 줄 하나(새 이름 · 구분 · 예전 이름)', J([p3.head, p3.set, p3.add.map(r => r.slice(1))]), [{ col: 5, cells: ['예전 이름'] }, [], [['다온빛', '', '셀원', '', '다온']]]);
  sc.eq('(55) 새 줄 성도ID', /^P/.test(p3.add[0][0]), true);
  const T2 = [H.concat('예전 이름'), ['P1', '가온누리', '', '', '', '가온'], ['P2', '나래', '', '', '', '']];
  sc.eq('(55) 되돌리기 — 지금 이름이 된 옛 이름은 예전 이름에서 빠지고 바꾸기 전 이름이 들어간다', J(A.peopleEditPlan(T2, { old: '가온누리', name: '가온', roles: null }, 1, 0.5).set), [{ row: 2, col: 1, value: '가온' }, { row: 2, col: 5, value: '가온누리' }]);
  const pm = A.peopleEditPlan(T2, { old: '나래', name: '가온누리', roles: ['셀원'] }, 1, 0.5);
  sc.eq('(55) 이미 있는 이름으로 — 합치기(옛 줄도 새 이름 · 예전 이름 · 구분은 두 줄 다)', J(pm), { head: null, set: [{ row: 3, col: 1, value: '가온누리' }, { row: 3, col: 5, value: '나래' }, { row: 3, col: 3, value: '셀원' }, { row: 2, col: 3, value: '셀원' }], add: [], merge: true });
  const pm2 = A.peopleEditPlan(T2, { old: '라온', name: '가온누리', roles: null }, 1, 0.5);
  sc.eq('(55) 줄 없는 분을 있는 분으로 합치기 — 있는 줄 예전 이름에 더함 · 새 줄 없음', J(pm2), { head: null, set: [{ row: 2, col: 5, value: '가온, 라온' }], add: [], merge: true });
  sc.eq('(55) 지우는 칸 없음 — 모든 쓰기는 값 넣기 · 줄 더하기뿐', [p1, p2, p3, pm, pm2].every(p => p.set.every(c => c.value !== undefined) && !('del' in p)), true);
  let err = ''; try { A.peopleEditPlan(tab, { old: '가온', name: '  ', roles: null }); } catch (e) { err = e.message; }
  sc.eq('(55) 빈 이름은 쓰지 않는다', /비었습니다/.test(err), true);
  sc.eq('(55) 빈 탭이면 머리글부터(예전 이름 포함)', J(A.peopleEditPlan([], { old: '가온', name: '가온누리', roles: null }, 1, 0.5).head), { col: 0, cells: ['성도ID', '이름', '부르는 이름', '구분', '메모', '기도노트', 'BLOCK7 연락처', '상태', '예전 이름'] });

  // 읽기 — 옛 이름 → 새 이름
  const T3 = [H.concat('예전 이름'), ['P1', '가온누리', '', '', '', '가온, 가 온 '], ['P2', '나래', '', '', '', '나래'], ['P3', '하늘', '', '', '', '나래, 바다'], ['P4', '바다', '', '', '', '']];
  sc.eq('(55) 예전 이름 읽기 — 띄어쓰기 무시 · 자기 이름 · 지금 다른 줄 이름(그분이 따로 있음)은 잇지 않는다', J(A.peopleAliases(T3)), { '가온': '가온누리' });
  sc.eq("(55) '예전 이름' 머리글이 없으면 아무것도 잇지 않는다", J(A.peopleAliases(tab)), {});
  const AL = A.peopleAliases(T3);
  sc.eq('(55) 이름 바꿔 읽기 · 같은 분은 한 번', [A.aliasOf(AL, '가 온'), A.aliasOf(AL, '나래'), J(A.aliasNames(AL, ['가온', '가온누리', '나래']))], ['가온누리', '나래', ['가온누리', '나래']]);
  const HEAD = ['Timestamp', '심방 날짜', '성도 이름', '구분', '전화 / 만남', '내용', '태그', '액션', '대화 깊이'];
  const vals = [HEAD, ['11/2/2026 10:00:00', '11/1', '가온', '', '식사', '혼자 나눈 이야기', '', '', '중간'],
    ['11/5/2026 10:00:00', '11/4', '가온누리, 나래', '', '식사', '함께 나눈 이야기\n◆ 가온\n그분 몫', '', '', '얕음'],
    ['11/6/2026 10:00:00', '11/5', '나무 셀, 가온', '', '식사', '셀 모임', '', '', '얕음']];
  const m0 = A.buildModel(vals, { cutoff: '' }), m1 = A.buildModel(vals, { cutoff: '', alias: AL });
  const byRow = m => m.visits.slice().sort((a, b) => a.row - b.row);
  sc.eq('(55) 잇기 없이는 예전과 같다', J([Object.keys(m0.people).sort(), byRow(m0).map(v => v.who)]), [['가온', '가온누리', '나래'], [['가온'], ['가온누리', '나래'], ['가온']]]);
  sc.eq('(55) 옛 이름 기록이 새 이름에 — 성도 하나 · 기록 셋', J([Object.keys(m1.people).sort(), m1.people['가온누리'].keys.length]), [['가온누리', '나래'], 3]);
  sc.eq('(55) 시트 글(name)은 그대로 · 사람 목록만 새 이름 · 셀 표시는 그대로', J(byRow(m1).map(v => [v.name, v.names, v.groups])), [['가온', ['가온누리'], []], ['가온누리, 나래', ['가온누리', '나래'], []], ['나무 셀, 가온', ['가온누리'], ['나무 셀']]]);
  sc.eq("(55) 사람별 내용 '◆ 옛 이름' 도 새 이름에", byRow(m1)[1].notes.map(x => x.name), ['가온누리']);
  const at = A.attAlias([{ name: '가온', date: '2026-11-01' }, { name: '나래', date: '2026-11-01' }], AL);
  sc.eq('(55) 출석도 새 이름 · 옛 글은 name0 에', J(at), [{ name: '가온누리', date: '2026-11-01', name0: '가온' }, { name: '나래', date: '2026-11-01' }]);
  const pr = A.personRoleMap(m1.visits, at, A.parsePeopleTab(T3));
  sc.eq('(55) 구분 모음도 한 분으로', pr[A.aliasOf(AL, '가온')] ? Object.keys(pr).filter(k => k.startsWith('가온')) : null, ['가온누리']);
}

// ── (56) 1122-F 이름 칸 빈칸으로도 여럿 ──
{
  const K = ['가온', '나래', '다온', '김하늘', '케이트 최', '케이트', '최', '라온', '라', '온'];
  sc.eq('(56) 모두 아는 이름이면 빈칸으로 나눈다', J(A.spaceSplit('가온 나래  다온', K)), ['가온', '나래', '다온']);
  sc.eq("(56) 셀 표시('가온 셀')는 나누지 않는다", J(A.spaceSplit('가온 셀', K)), ['가온 셀']);
  sc.eq('(56) 모르는 낱말이 끼면 그대로(처음 적는 분일 수 있다)', J(A.spaceSplit('가온 새사람', K)), ['가온 새사람']);
  sc.eq("(56) 아는 한 이름('케이트 최')이 두 이름으로도 나뉘면 애매 — 그대로", J(A.spaceSplit('케이트 최', K)), ['케이트 최']);
  sc.eq('(56) 나누는 길이 둘이면 그대로(라 온 · 라온 …)', J(A.spaceSplit('가온 라 온', K)), ['가온 라 온']);
  sc.eq('(56) 빈칸 없는 한 이름 · 빈 칸', J([A.spaceSplit('가온', K), A.spaceSplit('  ', K)]), [['가온'], []]);
  sc.eq('(56) 쉼표는 예전 그대로 · 쉼표 조각마다 빈칸 나누기 · 같은 이름은 한 번', J(A.splitNamesBy('가온 나래, 다온，김하늘 가온', K)), ['가온', '나래', '다온', '김하늘']);
  sc.eq('(56) 셀 표시와 섞여도', J(A.splitNamesBy('나무 셀, 가온 나래', K)), ['나무 셀', '가온', '나래']);
  sc.eq('(56) 명단이 비면 쉼표만(splitNames 와 같다)', J(A.splitNamesBy('가온 나래, 다온', [])), J(A.splitNames('가온 나래, 다온')));
  sc.eq('(56) 칸 글 고치기 — 나눈 곳만 쉼표로', J([A.spaceNames('가온 나래', K), A.spaceNames('가온 셀, 다온', K), A.spaceNames('가온 새사람', K)]),
    [{ text: '가온, 나래', changed: true }, { text: '가온 셀, 다온', changed: false }, { text: '가온 새사람', changed: false }]);
  sc.eq('(56) 못 나눈 빈칸 조각 — 알림용(셀 표시 · 아는 한 이름은 빼고)', J(A.spaceStuck('가온 새사람, 나무 셀, 케이트 최, 다온', K)), ['가온 새사람']);
  // 다른 앱이 읽는 꼴은 그대로 — 나눈 뒤 칸에 적는 글은 쉼표
  sc.eq('(56) 나눈 이름을 칸에 적으면 쉼표 글(셀 inside · 기도노트가 읽는 꼴)', A.whoMerge('', A.splitNamesBy('나무 셀, 가온 나래', K)), '나무 셀, 가온, 나래');
}

// ── (57) 1128-P1 성도 삭제 ──
{
  const H = ['성도ID', '이름', '부르는 이름', '구분', '메모', '기도노트', 'BLOCK7 연락처', '상태', '예전 이름'];
  const tab = [H, ['P1', '가온', '', '장년부', '', '', '', '', ''], ['P2', '나래', '', '', '메모', '', '', '', ''], ['P3', '가 온', '', '', '', '', '', '', '']];
  const d = A.personDelPlan(tab, '가온', 0);
  sc.eq('(57) 기록 0건 — 그 이름 줄(띄어쓰기 무시)만 지움 · 아래 줄부터', J([d.mode, d.rows]), ['del', [4, 2]]);
  sc.eq('(57) 지운 줄의 원래 칸을 들고 있다(되돌리기 = 다시 붙이기)', J(d.keep), [['P3', '가 온', '', '', '', '', '', '', ''], ['P1', '가온', '', '장년부', '', '', '', '', '']]);
  sc.eq('(57) 기록 0건 · 탭에 줄도 없음 — 할 일 없음', A.personDelPlan(tab, '다온', 0).mode, 'none');
  const h = A.personDelPlan(tab, '나래', 3, 1, 0.5);
  sc.eq("(57) 기록이 있으면 숨김 — 그 줄 '상태' 칸만 · 지우는 줄 없음", J([h.mode, h.head, h.set, h.add, h.rows]), ['hide', null, [{ row: 3, col: 7, value: '삭제됨' }], [], []]);
  const h2 = A.personDelPlan(tab, '다온', 2, 1, 0.5);
  sc.eq("(57) 기록은 있는데 탭에 줄이 없는 분 — 새 줄(이름 · 상태)", J([h2.mode, h2.set, h2.add.map(r => r.slice(1))]), ['hide', [], [['다온', '', '', '', '', '', '삭제됨', '']]]);
  const old = [['성도ID', '이름', '구분'], ['P1', '가온', '셀원']];
  sc.eq("(57) '상태' 머리글이 없으면 오른쪽 끝에 더한다", J(A.personDelPlan(old, '가온', 1)), { mode: 'hide', head: { col: 3, cells: ['상태'] }, set: [{ row: 2, col: 3, value: '삭제됨' }], add: [], rows: [], keep: [] });
  sc.eq('(57) 빈 탭 + 기록 있음 — 머리글째 새 줄', J(A.personDelPlan([], '가온', 1, 1, 0.5).head), { col: 0, cells: A.TABS['성도'] });
  const many = [H].concat([1, 2, 3, 4].map(i => ['P' + i, '가온', '', '', '', '', '', '', '']));
  let err = ''; try { A.personDelPlan(many, '가온', 0); } catch (e) { err = e.message; }
  sc.eq('(57) 상한 — 같은 이름 줄이 ' + A.PDEL_MAX + '줄 넘으면 쓰지 않는다', /쓰지 않았습니다/.test(err), true);
  let err2 = ''; try { A.personDelPlan([['성도ID', '구분'], ['P1', '셀원']], '가온', 0); } catch (e) { err2 = e.message; }
  sc.eq("(57) '이름' 머리글이 없으면 쓰지 않는다", /이름/.test(err2), true);
  // 숨김 읽기 · 풀기
  const T2 = [H, ['P1', '가온', '', '', '', '', '', '삭제됨', ''], ['P2', '나래', '', '', '', '', '', '', ''], ['P3', '다온', '', '', '', '', '', '삭제됨', ''], ['P4', '다 온', '', '', '', '', '', '', '']];
  sc.eq('(57) 숨긴 분 — 그 이름 줄이 모두 삭제됨일 때만(한 줄이라도 살아 있으면 보임)', J(A.peopleGone(T2)), { '가온': true });
  sc.eq("(57) '상태' 칸이 없는 탭 · 빈 탭 — 아무도 안 숨김", J([A.peopleGone(old), A.peopleGone([])]), [{}, {}]);
  sc.eq('(57) 다시 보이기 — 삭제됨인 줄의 상태 칸만 비운다', J(A.personShowPlan(T2, '가온')), [{ row: 2, col: 7, value: '' }]);
  sc.eq('(57) 다시 보이기 — 숨긴 줄이 없으면 할 일 없음', J(A.personShowPlan(T2, '나래')), []);
  // 숨긴 분은 한눈에 사람 셈에서 빠진다(기록은 그대로)
  const V = [{ ymd: '2026-11-01', name: '가온', who: ['가온'], allRoles: [], actions: [], depthN: 1 }, { ymd: '2026-11-02', name: '나래', who: ['나래'], allRoles: [], actions: [], depthN: 1 }];
  const g0 = A.glanceModel({ model: { people: {} }, visits: V, attend: [], today: '2026-11-28' }), g1 = A.glanceModel({ model: { people: {} }, visits: V, attend: [], today: '2026-11-28', gone: { '가온': true } });
  sc.eq('(57) 한눈에 — 숨긴 분은 사람 셈에서 빠짐', [g0.people.length, g1.people.length, g1.people[0].name], [2, 1, '나래']);
}

// ── (58) 1128-P2 주요 시기 ──
{
  sc.eq('(58) 기본 종류 열 가지 · 탭 머리글', [A.SIGI_KINDS.length, J(A.SIGI_HEAD)], [10, ['시기ID', '성도', '종류', '날짜', '대략', '메모', '적은 시각']]);
  sc.eq("(58) 대략 — '2026년 11월 초' = 1~10일", J(A.sigiApprox('2026년 11월 초')), { s: '2026-11-01', e: '2026-11-10', text: '2026년 11월 초' });
  sc.eq('(58) 대략 — 중순 · 말(달 끝까지 · 2월 윤년)', J([A.sigiApprox('2026년 11월 중순'), A.sigiApprox('2028년 2월 말')]), [{ s: '2026-11-11', e: '2026-11-20', text: '2026년 11월 중순' }, { s: '2028-02-21', e: '2028-02-29', text: '2028년 2월 말' }]);
  sc.eq("(58) 대략 — 달만 · 해만 · 띄어쓰기 · '중' 도 중순 · 2026-11 꼴", J([A.sigiApprox('2026년 11월'), A.sigiApprox('2027년'), A.sigiApprox('2026년11월중'), A.sigiApprox('2026-11')]),
    [{ s: '2026-11-01', e: '2026-11-30', text: '2026년 11월' }, { s: '2027-01-01', e: '2027-12-31', text: '2027년' }, { s: '2026-11-11', e: '2026-11-20', text: '2026년 11월 중순' }, { s: '2026-11-01', e: '2026-11-30', text: '2026년 11월' }]);
  sc.eq('(58) 대략 — 해가 없거나 틀린 달은 못 읽음(짐작하지 않음)', J([A.sigiApprox('11월 초'), A.sigiApprox('2026년 13월'), A.sigiApprox(''), A.sigiApprox('언젠가')]), [null, null, null, null]);
  sc.eq('(58) 글 만들기', [A.sigiText(2026, 11, '초'), A.sigiText(2026, 11, ''), A.sigiText(2026, 0, '')], ['2026년 11월 초', '2026년 11월', '2026년']);
  sc.eq('(58) 기간 — 정확한 날이 대략보다 먼저 · 둘 다 없으면 없음', J([A.sigiRange({ ymd: '2026-11-16', approx: '2026년 11월' }), A.sigiRange({ approx: '2026년 11월 말' }), A.sigiRange({})]), [{ s: '2026-11-16', e: '2026-11-16' }, { s: '2026-11-21', e: '2026-11-30' }, null]);
  sc.eq('(58) 보이는 날짜 글', [A.sigiLabel({ ymd: '2026-11-16' }), A.sigiLabel({ approx: '2027년 2월 초' }), A.sigiLabel({})], ['2026년 11월 16일', '2027년 2월 초', '날짜 미정']);
  // 탭 읽기
  const T = [A.SIGI_HEAD, ['E1', '가온', '이사', '2026-11-16', '', '교회 근처로', '2026-11-28 10:00'], ['E2', '가온', '시험', '', '2027년 2월 초', '', ''],
    ['E3', '나래', '셀리더 시작', 46266, '', '', ''], ['', '', '', '', '', '', ''], ['E4', '옛이름', '이직', '2026-12-01', '', '', '']];
  const L = A.parseSigiTab(T, { '옛이름': '다온' });
  sc.eq('(58) 탭 읽기 — 빈 줄 빼고 · 시트 날짜 숫자도 · 옛 이름은 새 이름에(시트 글은 name0)', J(L.map(e => [e.row, e.id, e.name, e.kind, e.ymd, e.approx, e.s, e.e])),
    [[2, 'E1', '가온', '이사', '2026-11-16', '', '2026-11-16', '2026-11-16'], [3, 'E2', '가온', '시험', '', '2027년 2월 초', '2027-02-01', '2027-02-10'], [4, 'E3', '나래', '셀리더 시작', '2026-09-01', '', '2026-09-01', '2026-09-01'], [6, 'E4', '다온', '이직', '2026-12-01', '', '2026-12-01', '2026-12-01']]);
  sc.eq('(58) 열은 이름으로 찾는다(차례가 달라도)', A.parseSigiTab([['종류', '성도', '날짜', '시기ID'], ['이사', '가온', '2026-11-16', 'E9']])[0].id, 'E9');
  sc.eq('(58) 탭이 없거나 머리글이 다르면 빈 목록', J([A.parseSigiTab([]), A.parseSigiTab([['이름', '값']])]), [[], []]);
  // 사람마다 — 다가올(가까운 순) · 지난(최근 순)
  const P = A.parseSigiTab([A.SIGI_HEAD, ['A', '가온', '이사', '2026-11-16', '', '', ''], ['B', '가온', '시험', '', '2027년 2월 초', '', ''], ['C', '가온', '갈등', '2026-10-01', '', '', ''],
    ['D', '가 온', '이직', '', '2026년 11월 말', '', ''], ['F', '가온', '안수기도', '', '', '', ''], ['G', '나래', '이사', '2026-12-01', '', '', '']]);
  const o = A.sigiOfPerson(P, '가온', '2026-11-28');
  sc.eq("(58) 다가올 시기 — 기간 끝이 오늘 이후면 다가올(이번 달 '말' 도) · 가까운 순", o.soon.map(e => e.id), ['D', 'B']);
  sc.eq('(58) 지난 시기 — 최근 순 · 날짜 없는 것은 따로', [o.past.map(e => e.id), o.undated.map(e => e.id)], [['A', 'C'], ['F']]);
  sc.eq('(58) 한눈에 — 앞으로 2주 안에 걸치는 것만 · 가까운 순', A.sigiSoon(P, '2026-11-28', A.SIGI_SOON_DAYS).map(e => e.id), ['D', 'G']);
  sc.eq('(58) 한눈에 — 사람 거르기(숨긴 분 · 구분 알약)', A.sigiSoon(P, '2026-11-28', 14, n => n !== '나래').map(e => e.id), ['D']);
  // 쓰기
  const ev = { name: '가온', kind: '이사', ymd: '2026-11-16', approx: '', memo: '교회 근처로' };
  const r0 = A.sigiRow([], ev, Date.UTC(2026, 10, 28, 1, 0), 0.5);
  sc.eq('(58) 새 탭이면 머리글째 · 줄은 머리글 차례대로', [J(r0.head), r0.row.slice(1)], [{ col: 0, cells: A.SIGI_HEAD }, ['가온', '이사', '2026-11-16', '', '교회 근처로', '2026-11-28 10:00']]);
  sc.eq('(58) 시기ID 는 E 로 시작', /^E/.test(r0.row[0]), true);
  const r1 = A.sigiRow([['시기ID', '종류', '성도', '날짜', '대략', '메모', '적은 시각']], ev, 0, 0.5);
  sc.eq('(58) 있는 탭 — 그 탭 머리글 차례 · 머리글 안 씀', [r1.head, r1.row.slice(1, 4)], [null, ['이사', '가온', '2026-11-16']]);
  sc.eq('(58) 정확한 날을 고르면 대략은 비운다', A.sigiRow([], { name: '가온', kind: '이사', ymd: '2026-11-16', approx: '2026년 11월' }, 0, 0.5).row[4], '');
  const TT = [A.SIGI_HEAD, ['E1', '가온', '이사', '2026-11-16', '', '교회 근처로', '2026-11-28 10:00'], ['E2', '가온', '시험', '', '2027년 2월 초', '', '']];
  sc.eq('(58) 고치기 — 바뀐 칸만', J(A.sigiPatch(TT, 'E2', { name: '가온', kind: '임용 시험', ymd: '', approx: '2027년 2월 초', memo: '' })), { row: 3, cells: [{ col: 2, value: '임용 시험', prev: '시험' }] });
  sc.eq('(58) 고치기 — 대략 → 정확한 날(대략 칸 비움)', J(A.sigiPatch(TT, 'E2', { name: '가온', kind: '시험', ymd: '2027-02-03', approx: '2027년 2월 초', memo: '' }).cells), [{ col: 3, value: '2027-02-03', prev: '' }, { col: 4, value: '', prev: '2027년 2월 초' }]);
  sc.eq('(58) 줄 찾기 — 없으면 -1 · 둘이면 -2(쓰지 않음)', [A.sigiFindRow(TT, 'E2'), A.sigiFindRow(TT, 'E9'), A.sigiFindRow(TT.concat([['E2']]), 'E2')], [3, -1, -2]);
  let pe = ''; try { A.sigiPatch(TT.concat([['E2']]), 'E2', ev); } catch (e) { pe = e.message; }
  sc.eq('(58) 같은 시기ID 가 둘이면 고치지 않는다', /쓰지 않았습니다/.test(pe), true);
  sc.eq("(58) 종류 알약 — '심방 선택지' 칸 '주요 시기' 가 비면 기본 열 가지 · 적어 둔 것이 있으면 그것", J([A.visOptsUse(null, [], {}).event, A.visOptsUse(A.optsParse([['칸', '값'], ['주요 시기', '이사'], ['주요 시기', '전역']], A.VIS_OPT_FIELDS), [], {}).event]), [A.SIGI_KINDS, ['이사', '전역']]);
  sc.eq('(58) 확인 — 이름 · 종류 · 날짜(정확 또는 읽을 수 있는 대략)', J([A.sigiValidate(ev), A.sigiValidate({ name: '', kind: '', ymd: '', approx: '11월 초' })]), [[], ['성도 이름이 없습니다', '종류를 골라 주세요', '날짜를 골라 주세요 (정확한 날 또는 대략)']]);
}

// ── 1128-P2 에서 잡힌 것: 같은 이름 함수를 두 번 선언하면 뒤의 것이 앞의 것을 조용히 덮는다(캘린더 evPatch · evWhen 과 겹칠 뻔) ──
{
  const names = (HTML.match(/^(?:async )?function [A-Za-z0-9_$]+/gm) || []).map(x => x.split(' ').pop()), seen = new Set(), dup = [];
  names.forEach(n => { if (seen.has(n)) dup.push(n); seen.add(n); });
  sc.eq('(58) care/index.html 안에 같은 이름의 함수 선언이 둘 없다', dup, []);
}

// ── (59) 1128-P3 이야기 대상 ──
{
  const H = ['Timestamp', '심방 날짜', '성도 이름', '구분', '전화 / 만남', '내용', '태그', '액션', '대화 깊이', '기록ID', '출처', '심방일', '수정', '확인', '보관', '이야기 대상'];
  const hm = A.headerMap(H).map;
  sc.eq("(59) 열 이름 '이야기 대상' · 머리글로 찾는다", [A.STORY_COL, hm['@이야기 대상']], ['이야기 대상', 15]);
  const row = ['', '11/20', '가온', '', '식사', '나래 이야기를 많이 함', '', '', '중간', 'C1', '앱', '2026-11-20', '', '', '', '나래, 다온'];
  const v = A.rowToVisit(row, hm, {});
  sc.eq('(59) 읽기 — about 따로 · names 에는 안 들어감(1112-M 꼴 그대로)', J([v.names, v.who, v.about]), [['가온'], ['가온'], ['나래', '다온']]);
  const old = A.rowToVisit(row.slice(0, 15), A.headerMap(H.slice(0, 15)).map, {});
  sc.eq('(59) 열이 없는 옛 시트 — 빈 목록 · 나머지는 그대로', J([old.about, old.names, old.text]), [[], ['가온'], '나래 이야기를 많이 함']);
  sc.eq('(59) 옛 이름(1122-C)도 새 이름으로', J(A.rowToVisit(row, hm, { alias: { '나래': '나래빛' } }).about), ['나래빛', '다온']);
  // 쓰기
  const r = A.recordFromVisit(v);
  sc.eq('(59) 고치기 꼴 — about 글', r.about, '나래, 다온');
  sc.eq('(59) 안 바꾸면 칸이 하나도 안 바뀐다', A.editPatch(H, hm, row, r, 0).cells.length, 0);
  r.about = '다온, 라온';
  sc.eq('(59) 바꾸면 그 칸만', J(A.editPatch(H, hm, row, r, 0).cells.filter(c => c.k !== '@수정').map(c => [c.k, c.value])), [['@이야기 대상', '다온, 라온']]);
  sc.eq('(59) 차례만 다르면 같은 값', A.editPatch(H, hm, row, Object.assign({}, r, { about: '다온, 나래' }), 0).cells.length, 0);
  const nr = A.newRowValues(H, hm, Object.assign(A.blankRecord('2026-11-20'), { name: '가온', text: '이야기', about: '나래' }), 'C2', 0);
  sc.eq('(59) 새 줄 — 이야기 대상 칸에', [nr.row[15], nr.lost], ['나래', []]);
  const nr0 = A.newRowValues(H.slice(0, 15), A.headerMap(H.slice(0, 15)).map, Object.assign(A.blankRecord('2026-11-20'), { name: '가온', text: '이야기', about: '나래' }), 'C3', 0);
  sc.eq('(59) 열이 없는 시트에 쓰면 lost 로 알림(앱이 먼저 열을 더한다)', nr0.lost, ['@이야기 대상']);
  sc.eq("(59) 이름 다듬기 — 그 기록의 이름 · 셀 표시 · 같은 이름(띄어쓰기) 빼고", J(A.storyNames('나래, 가온, 나 래, 나무 셀, , 다온', '가온, 라온')), ['나래', '다온']);
  // @이름
  sc.eq('(59) @ 찾기 — 커서 앞 @ 뒤 글', J([A.atQuery('어제 @나', 5), A.atQuery('@', 1), A.atQuery('a@b.com', 7), A.atQuery('@나래 이야기', 9), A.atQuery('글 @나래 @다', 10)]),
    [{ start: 3, q: '나' }, { start: 0, q: '' }, null, null, { start: 6, q: '다' }]);
  sc.eq('(59) 고르면 @글 → 이름 + 빈칸 · 커서는 그 뒤', J(A.atApply('어제 @나 만남', 3, 5, '나래')), { text: '어제 나래 만남', pos: 6 });
  sc.eq('(59) 줄 끝에서 고르면 빈칸 하나', J(A.atApply('어제 @나', 3, 5, '나래')), { text: '어제 나래 ', pos: 6 });
  // B 쪽 모음
  const V = [Object.assign({}, v, { key: 'k1', ymd: '2026-11-20' }), { key: 'k2', ymd: '2026-11-21', names: ['나래'], who: ['나래'], about: [] }, { key: 'k3', ymd: '2026-11-22', names: ['나래', '라온'], who: ['나래', '라온'], about: ['나래'] }, { key: 'k4', ymd: '2026-11-18', names: ['다온'], who: ['다온'], about: ['나 래'], archived: true }];
  sc.eq('(59) B 쪽 — 다른 분 기록에서 B 를 말한 것만(B 본인 기록은 빼고) · 최근 순 · 보관은 따로', J([A.storyOf(V, '나래').map(x => x.key), A.storyOf(V, '나래', true).map(x => x.key)]), [['k1'], ['k1', 'k4']]);
}

// ── (60) 1129-2 이야기 대상을 AI 묶음(hb-care.v1)에 — 이름 · 내용은 지어낸 것 ──
{
  const rec = (name, extra) => Object.assign({ person_name: name, person_confirmed: true, speaker_label: null, category: null, contact_method: '전화', depth: '중간', summary_line: name + ' 핵심', brief_note: name + ' 짧은 메모',
    detailed_note_markdown: '', priority: '일반', long_term_watch: '', information_basis: '직접', tags: [], next_questions: [], actions: [] }, extra || {});
  const pk = (recs, men) => ({ schema_version: 'hb-care.v1', source: { kind: 'plaud', source_id: 'f_story', source_url: null, title: '가온 통화', recorded_at: null, duration_ms: null },
    event: { kind: 'call', date: '2026-12-01', title: '가온 통화', group_summary: '', details_markdown: '', location: null }, records: recs, unknown_speakers: [], mentioned_people: men || [] });
  // 규격
  const P = pk([rec('가온 성도', { story_about: ['나래빛 자매', '다온'] })], ['나래빛']);
  sc.eq('(60) 규격 — story_about(글 목록)은 받는다 · 없는 옛 묶음도 그대로', [A.pkValidate(P), A.pkValidate(pk([rec('가온')]))], [[], []]);
  sc.eq('(60) 규격 — 목록이 아니거나 글이 아니면 어디가 왜', [A.pkValidate(pk([rec('가온', { story_about: '나래' })])), A.pkValidate(pk([rec('가온', { story_about: [{ name: '나래' }] })]))],
    [['records[0].story_about — 목록이어야 합니다'], ['records[0].story_about[0] — 글이어야 합니다']]);
  sc.eq('(60) 규격 — 맨 바깥에 두면 모르는 칸(기록마다 칸)', A.pkValidate(Object.assign(pk([rec('가온')]), { story_about: ['나래'] })), ["(맨 바깥) — 모르는 칸 'story_about' (규격에 없음)"]);
  sc.eq('(60) 대기함 — 새 칸이 든 줄도 기다림 목록으로', A.inboxCheck(A.parseInbox([['접수ID', '접수시각', '스키마버전', '패킷JSON', '상태', '오류', '원본ID', '생성된 기록ID', '처리시각'], ['Q1', '', 'hb-care.v1', JSON.stringify(P), '대기', '', 'f_story', '', '']]), 0).waiting.length, 1);
  // 초안 — 이름 칸은 그대로, 이야기 대상 칸에(호칭 떼고 · 그 기록 본인 · 셀 표시 · 겹침 빼고)
  const d = A.pkDraft(pk([rec('가온 성도', { story_about: ['나래 자매', '가온', '다온', '다 온', '모래 셀', ''] })]), 'json');
  sc.eq('(60) 초안 — about 칸 · 이름 칸 그대로', [d.recs[0].form.name, d.recs[0].form.about], ['가온', '나래, 다온']);
  sc.eq('(60) 초안 — 칸이 없으면 빈 글', A.pkDraft(pk([rec('가온')]), 'json').recs[0].form.about, '');
  // 확인 창 — 이야기 대상 이름도 명단에 잇는다(언급된 사람에 없던 이름도)
  const C = A.nameCands({ '가온': { roles: [], last: '' }, '박나래': { roles: [], last: '' } }, [], [], []);
  const rows = A.pkLinkRows(d, C);
  sc.eq('(60) 확인 창 — 이야기 대상 이름도 줄로(명단에 있으면 이음 · 없으면 잇지 않음)', J(rows.map(x => [x.role, x.raw, x.pick, x.mode])), [['rec', '가온 성도', '가온', 'auto'], ['men', '나래', '박나래', 'auto'], ['men', '다온', '', 'skip']]);
  const res = A.pkResolve(d, rows)[0];
  sc.eq('(60) 확인 끝 — 이은 이름으로 · 잇지 않은 이름은 적힌 그대로', J([res.person, res.about, res.mentions]), ['가온', ['박나래', '다온'], ['박나래']]);
  const out = A.pkRecordOut(d, d.recs[0], res, '', 0);
  sc.eq('(60) 저장할 꼴 — about 은 이야기 대상 열로 · 이름 칸에는 안 섞임', [out.form.name, out.form.about], ['가온', '박나래, 다온']);
  const H = ['Timestamp', '심방 날짜', '성도 이름', '구분', '전화 / 만남', '내용', '태그', '액션', '대화 깊이', '기록ID', '출처', '심방일', '수정', '확인', '보관'].concat(A.NX_COLS, [A.STORY_COL]);
  const hm = A.headerMap(H).map, ir = A.importRowValues(H, hm, out.form, 'C9', 0, out.extra), at = n => ir.row[H.indexOf(n)];
  sc.eq('(60) 새 줄 — 응답 탭 끝 이야기 대상 열 · 성도 이름 칸은 그분만', [at('이야기 대상'), at('성도 이름'), ir.lost], ['박나래, 다온', '가온', []]);
  const v = A.rowToVisit(ir.row, hm, {});
  sc.eq('(60) 다시 읽으면 v.about · v.names 에는 안 들어감(셀 inside · 기도노트 꼴 그대로)', J([v.names, v.about]), [['가온'], ['박나래', '다온']]);
  sc.eq('(60) 옛 시트(열 없음) — lost 로 알림(저장 단계가 먼저 열을 더한다)', A.importRowValues(H.slice(0, -1), A.headerMap(H.slice(0, -1)).map, out.form, 'C9', 0, out.extra).lost, ['@이야기 대상']);
  sc.eq('(60) 옛 묶음 — 이야기 대상 없음 → 칸 비움', (() => { const d0 = A.pkDraft(pk([rec('가온')]), 'json'), r0 = A.pkLinkRows(d0, C); return A.pkRecordOut(d0, d0.recs[0], A.pkResolve(d0, r0)[0], '', 0).form.about; })(), '');
  sc.eq('(60) 예전 부름(about 없는 res)도 초안 값 그대로', A.pkRecordOut(d, d.recs[0], { person: '가온', mentions: [], hash: 'h' }, '', 0).form.about, '나래, 다온');
  // 셀모임 — 기록마다 따로, 다른 기록의 본인이 이야기 대상이어도 된다(그 기록 본인만 빼기)
  const dg = A.pkDraft(Object.assign(pk([rec('가온', { story_about: ['라온'] }), rec('라온', { story_about: ['라온', '가온'] })]), { event: { kind: 'group', date: '2026-12-01', title: '셀', group_summary: '나눔', details_markdown: '', location: null } }), 'json');
  sc.eq('(60) 셀모임 — 기록마다 따로 · 그 기록 본인만 뺌', dg.recs.map(r => r.form.about), ['라온', '가온']);
  { const rg = A.pkLinkRows(dg, A.nameCands({ '가온': {}, '김라온': {} }, [], [], [])); rg[1].mode = 'ok'; rg[1].pick = '김라온';
    sc.eq('(60) 셀모임 — 다른 기록 본인을 이야기 대상으로 · 확인 창에서 그 기록을 이은 이름으로', A.pkResolve(dg, rg).map(x => [x.person, x.about]), [['가온', ['김라온']], ['김라온', ['가온']]]); }
  // Markdown 보고서
  const mp = A.mdToPacket('날짜: 2026-12-01\n## 성도: 가온\n핵심 한줄: 안부\n내용: 나래 이야기\n이야기 대상: 나래, 다온\n방식: 전화\n## 성도: 라온\n핵심 한줄: 짧게\n내용: 안부\n방식: 전화');
  sc.eq("(60) Markdown '이야기 대상' — 그 성도 기록에만(내용 글 사이에 적어도) · 없는 기록은 칸도 없음 · 초안 about", [J(mp.packet.records.map(r => r.story_about || null)), mp.packet.records[0].brief_note, A.pkDraft(mp.packet, 'md').recs.map(r => r.form.about)], [[['나래', '다온'], null], '나래 이야기', ['나래, 다온', '']]);
  // ChatGPT 지시문
  sc.eq('(60) ChatGPT 지시문 — story_about 안내(두 꼴 모두)', [A.chatgptGuide('S').includes('story_about'), A.chatgptGuide('S', 'paste').includes('story_about')], [true, true]);
}

// ── (61) 1129-3 D 예배 시작 · 지금 예배 · 미리 고르기 (분 규칙 = HB 1129 D2) ──
{
  const J = x => JSON.parse(JSON.stringify(x));
  sc.eq('(61) 시간 글 — 예배 시작은 커버 글 뒤에 · 없으면 예전 글 그대로', [A.svcTimeText({ days: [0], s: '10:30', e: '12:30', st: '11:00' }), A.svcTimeText({ days: [0], s: '10:30', e: '12:30' })], ['일 10:30~12:30 · 시작 11:00', '일 10:30~12:30']);
  sc.eq('(61) 읽기 — 시작이 있으면 st · 옛 글은 st 없음 · 틀린 시작은 버림', J([A.svcTimeParse('일 10:30~12:30 · 시작 11:00'), A.svcTimeParse('수 19:00~21:30'), A.svcTimeParse('금 19:00~23:00 · 시작 25:00')]),
    [{ days: [0], s: '10:30', e: '12:30', st: '11:00' }, { days: [3], s: '19:00', e: '21:30' }, { days: [5], s: '19:00', e: '23:00' }]);
  { const old = /(\d{1,2}:\d{2})\s*[~\-–]\s*(\d{1,2}:\d{2})/.exec('일 10:30~12:30 · 시작 11:00');   // 옛 앱의 읽기 — 커버는 그대로
    sc.eq('(61) 옛 앱도 커버 시간은 그대로 읽는다', [old[1], old[2]], ['10:30', '12:30']); }
  const P = A.attOptsParse([['칸', '값', '시간'], ['예배 · 모임', '주일 2부', '일 10:30~12:30 · 시작 11:00'], ['예배 · 모임', '주일 3부', '일 12:30~14:30 · 시작 13:00'], ['예배 · 모임', '라이프라인', '일 15:00~18:00 · 시작 16:00'],
    ['예배 · 모임', '금요예배', '금 19:00~23:00 · 시작 20:00'], ['예배 · 모임', '수요예배', '수 18:30~21:30 · 시작 19:30'], ['예배 · 모임', '부서 모임', '일 10:00~14:00 · 시작 10:00'], ['예배 · 모임', '개인 기도', ''],
    ['언제 왔나', '예배 전'], ['언제 왔나', '찬양 중'], ['언제 왔나', '헌금 부터'], ['언제 보였나', '말씀 중'], ['언제 보였나', '말씀 후'], ['언제 갔나', '끝까지']]);
  const U = A.attOptsUse(P, []);
  sc.eq('(61) 탭 읽기 · 다시 쓰기 — 시작이 따라간다', [J(U.svcTime['주일 2부']), A.attOptsRows(U).find(r => r[1] === '수요예배')[2]], [{ days: [0], s: '10:30', e: '12:30', st: '11:00' }, '수 18:30~21:30 · 시작 19:30']);
  sc.eq('(61) 갈래 — 주일 1 · 2 · 3부 · 라이프라인 · 금요 · 수요 · 그 밖은 없음', ['주일 1부', '주일2부', '주일 3부', '라이프라인', 'LL', '금요예배', '수요 예배', '부서 모임', '주일 학교', '개인 기도'].map(A.svcKind), ['sun', 'sun', 'sun', 'll', 'll', 'fri', 'wed', '', '', '']);
  const sun = (h, m) => new Date(2026, 10, 15, h, m), fri = (h, m) => new Date(2026, 10, 20, h, m), wed = (h, m) => new Date(2026, 10, 18, h, m);   // 2026-11-15 = 일요일
  sc.eq('(61) 시작에서 몇 분 — 커버 밖 · 시작 없음은 null', [A.svcOffset(U.svcTime['주일 2부'], sun(10, 50)), A.svcOffset(U.svcTime['주일 2부'], sun(12, 0)), A.svcOffset(U.svcTime['주일 2부'], sun(12, 40)), A.svcOffset({ days: [0], s: '10:00', e: '11:00' }, sun(10, 30)), A.svcOffset(U.svcTime['주일 2부'], fri(10, 50))], [-10, 60, null, null, null]);
  sc.eq('(61) 밤을 넘기는 커버 — 자정 뒤도 이어서 셈', A.svcOffset({ days: [5], s: '22:00', e: '02:00', st: '23:30' }, new Date(2026, 10, 21, 0, 30)), 60);
  const pre = (svc, d) => { const p = A.svcPreFill(U, svc, d); return p && [p.from, p.seen]; };
  // 주일 2부(시작 11:00) — 예배 전 -10~0 · 찬양 0~20 · 헌금부터 20~30 · 말씀 중 30~60 · 말씀 후 60~70
  sc.eq('(61) 주일 경계 — 10:49 없음 · 10:50 예배 전 · 11:00 찬양 · 11:19 찬양 · 11:20 헌금 · 11:30 말씀 중 · 11:59 말씀 중 · 12:00 말씀 후 · 12:09 말씀 후 · 12:10 없음',
    [[10, 49], [10, 50], [11, 0], [11, 19], [11, 20], [11, 30], [11, 59], [12, 0], [12, 9], [12, 10]].map(x => pre('주일 2부', sun(x[0], x[1]))),
    [['', ''], ['예배 전', ''], ['찬양 중', ''], ['찬양 중', ''], ['헌금 부터', ''], ['', '말씀 중'], ['', '말씀 중'], ['', '말씀 후'], ['', '말씀 후'], ['', '']]);
  sc.eq('(61) 헌금부터 — 알약 이름의 빈칸은 따지지 않는다(헌금 부터)', pre('주일 3부', sun(13, 25)), ['헌금 부터', '']);
  // 라이프라인(시작 16:00) — 예배 전 -60 · 찬양 45분 · 헌금 45~55 · 말씀 중 55분 이후 쭉(커버 끝 18:00 전까지) · 말씀 후 없음
  sc.eq('(61) 라이프라인 경계 — 15:00 예배 전 · 16:44 찬양 · 16:45 헌금 · 16:55 말씀 중 · 17:59 말씀 중 · 18:00 커버 밖',
    [[15, 0], [16, 44], [16, 45], [16, 55], [17, 59], [18, 0]].map(x => pre('라이프라인', sun(x[0], x[1]))), [['예배 전', ''], ['찬양 중', ''], ['헌금 부터', ''], ['', '말씀 중'], ['', '말씀 중'], null]);
  // 금요(시작 20:00) — 예배 전 -60 · 찬양 40 · 헌금 40~50 · 말씀 중 50 이후 쭉
  sc.eq('(61) 금요 경계 — 18:59 커버 밖 · 19:00 예배 전 · 20:39 찬양 · 20:40 헌금 · 20:49 헌금 · 20:50 말씀 중 · 22:30 말씀 중',
    [[18, 59], [19, 0], [20, 39], [20, 40], [20, 49], [20, 50], [22, 30]].map(x => pre('금요예배', fri(x[0], x[1]))), [null, ['예배 전', ''], ['찬양 중', ''], ['헌금 부터', ''], ['헌금 부터', ''], ['', '말씀 중'], ['', '말씀 중']]);
  // 수요(시작 19:30) — 예배 전 -60(커버가 18:30 부터) · 찬양 30 · 헌금 30~40 · 말씀 중 40~60 · 말씀 후 60~90
  sc.eq('(61) 수요 경계 — 18:30 예배 전 · 19:59 찬양 · 20:00 헌금 · 20:10 말씀 중 · 20:29 말씀 중 · 20:30 말씀 후 · 20:59 말씀 후 · 21:00 없음',
    [[18, 30], [19, 59], [20, 0], [20, 10], [20, 29], [20, 30], [20, 59], [21, 0]].map(x => pre('수요예배', wed(x[0], x[1]))), [['예배 전', ''], ['찬양 중', ''], ['헌금 부터', ''], ['', '말씀 중'], ['', '말씀 중'], ['', '말씀 후'], ['', '말씀 후'], ['', '']]);
  sc.eq('(61) 미리 고르지 않음 — 모르는 갈래(부서 모임) · 시간 없음 · 다른 요일', [A.svcPreFill(U, '부서 모임', sun(10, 30)), A.svcPreFill(U, '개인 기도', sun(11, 0)), A.svcPreFill(U, '주일 2부', wed(11, 0))], [null, null, null]);
  sc.eq('(61) 규칙 이름이 목록에 없으면 짐작하지 않는다', (() => { const p = A.svcPreFill(Object.assign({}, U, { from: ['처음부터'], seen: ['말씀 때'] }), '주일 2부', sun(10, 55)); return [p.from, p.seen]; })(), ['', '']);
  sc.eq('(61) 분 규칙 표 — HB D2 그대로', J(A.SVC_PRE), {
    sun: { from: [['예배 전', -10, 0], ['찬양 중', 0, 20], ['헌금부터', 20, 30]], seen: [['말씀 중', 30, 60], ['말씀 후', 60, 70]] },
    ll: { from: [['예배 전', -60, 0], ['찬양 중', 0, 45], ['헌금부터', 45, 55]], seen: [['말씀 중', 55, null]] },
    fri: { from: [['예배 전', -60, 0], ['찬양 중', 0, 40], ['헌금부터', 40, 50]], seen: [['말씀 중', 50, null]] },
    wed: { from: [['예배 전', -60, 0], ['찬양 중', 0, 30], ['헌금부터', 30, 40]], seen: [['말씀 중', 40, 60], ['말씀 후', 60, 90]] } });
  // 지금 예배(D1) · 접기
  sc.eq('(61) 지금 커버 시간의 모임 — 겹치면 둘 다(차례대로) · 없으면 빈 목록', [J(A.svcNowList(U, sun(11, 0))), J(A.svcNowList(U, sun(12, 30))), J(A.svcNowList(U, sun(14, 40)))], [['주일 2부', '부서 모임'], ['주일 3부', '부서 모임'], []]);
  sc.eq('(61) 접기 — 차례 그대로 · 빈 값 무시 · 남길 것이 없으면 모두 접음', [J(A.pillFold(['가', '나', '다', '라'], ['다', '가', ''])), J(A.pillFold(['가', '나'], ['']))], [{ show: ['가', '다'], rest: ['나', '라'] }, { show: [], rest: ['가', '나'] }]);
  sc.eq('(61) 고르기(svcPick)는 예전 그대로 — 커버 시간 안 맨 앞', A.svcPick(U, sun(11, 0)), '주일 2부');
}

// ── (62) 1129-4 F 이름 알약 묶음 — ★ · 셀 · ㄱ · ㄴ-ㅅ · ㅇ · ㅈ-ㅎ (초성으로 나눔, 이름은 지어낸 것) ──
{
  const J = x => JSON.parse(JSON.stringify(x));
  sc.eq('(62) 묶음 차례 · 이름 — HB 가 적은 여섯 그대로', A.NG_TABS.map(t => t[1]), ['★', '셀', 'ㄱ', 'ㄴ-ㅅ', 'ㅇ', 'ㅈ-ㅎ']);
  sc.eq('(62) 경계 — 가 · 까 ㄱ / 나 · 시 · 싸 ㄴ-ㅅ / 아 ㅇ / 자 · 짜 · 히 ㅈ-ㅎ', ['가람', '까치', '나래', '다온', '라온', '보미', '빛나', '시온', '쌍별', '아라', '자람', '짜온', '하늘', '힘찬'].map(A.nameGroupOf),
    ['g', 'g', 'n', 'n', 'n', 'n', 'n', 'n', 'n', 'o', 'j', 'j', 'j', 'j']);
  sc.eq('(62) 경계 끝 글자 — 낗(ㄲ 끝) ㄱ · 낙(ㄴ 처음) ㄴ-ㅅ · 앃(ㅆ 끝) ㄴ-ㅅ · 아(ㅇ 처음) ㅇ · 잏(ㅇ 끝) ㅇ · 자(ㅈ 처음) ㅈ-ㅎ', ['낗', '낙', '앃', '아', '잏', '자'].map(A.nameGroupOf), ['g', 'n', 'n', 'o', 'o', 'j']);
  sc.eq('(62) 영문 · 숫자 → ㅈ-ㅎ 끝 · 빈 이름 · 빈칸만 → 없음 · 앞 기호는 건너뜀 · 낱자모도', ['Kate', 'abc', '7번', '', '   ', null, '(가온)', ' 나래', 'ㅇㅇ', 'ㅎ'].map(A.nameGroupOf), ['j', 'j', 'j', '', '', '', 'g', 'n', 'o', 'j']);
  const G = A.nameGroups(['하늘', 'Kate', '가람', '나래', '아라', '가 람', '', '다온', '빛나', '자람'], ['아라', '하늘'], ['시온', '가람']);
  sc.eq('(62) 묶기 — ★ · 셀은 차례 그대로 · 초성 묶음은 가나다 · 영문은 끝 · 띄어쓰기 무시로 하나 · 셀 이름도 초성 묶음에', J(G),
    { star: ['아라', '하늘'], cell: ['시온', '가람'], g: ['가람'], n: ['나래', '다온', '빛나', '시온'], o: ['아라'], j: ['자람', '하늘', 'Kate'] });
  sc.eq('(62) 빈 목록 · 없는 인자도 깨지지 않음', J(A.nameGroups()), { star: [], cell: [], g: [], n: [], o: [], j: [] });
  sc.eq('(62) 같은 이름 둘(★ 안) — 하나만', J(A.nameGroups([], ['가온', '가 온', '가온'], []).star), ['가온']);
}

// ── (63) 1129-5 E 출석 탭 사람 찾기 — 띄어쓰기 무시 · 예전 이름 · 숨긴 분 빼기 · 12주 셈 (이름은 지어낸 것) ──
{
  const J = x => JSON.parse(JSON.stringify(x));
  const names = ['한가온', '한가람', '김 한가', '나래', '한가 희', '두리'];
  sc.eq('(63) 띄어쓰기 무시 — 이름으로 시작하는 것 먼저(가나다) → 가운데 든 것', J(A.srchPeople(names, '한 가')).map(o => o.name), ['한가람', '한가온', '한가 희', '김 한가']);
  sc.eq('(63) 빈 찾기 · 빈칸만 → 없음 · 없는 인자도 깨지지 않음', [A.srchPeople(names, '').length, A.srchPeople(names, '  ').length, A.srchPeople(null, '가').length], [0, 0, 0]);
  sc.eq('(63) 예전 이름으로도 — 지금 이름이 나오고 via 에 예전 이름 · 이미 찾은 분은 한 번만', J(A.srchPeople(names, '은', { '한가은': '한가희', '두은': '두리' })),
    [{ name: '두리', via: '두은' }, { name: '한가희', via: '한가은' }]);
  sc.eq('(63) 지금 이름으로 이미 찾았으면 예전 이름 줄은 안 더함(via 비움)', J(A.srchPeople(['한가희'], '한가', { '한가은': '한가희' })), [{ name: '한가희', via: '' }]);
  sc.eq('(63) 숨긴 분(삭제됨)은 빠짐 — 지금 이름 · 예전 이름 길 모두', J(A.srchPeople(['한가온', '한가람'], '한가', { '한가솔': '한가람' }, { '한가람': true })).map(o => o.name), ['한가온']);
  // 12주 셈 — 오늘 2026-12-06(주일) · 12주 = 2026-09-20 주부터
  const T = '2026-12-06', mk = (date, svc, from, extra) => Object.assign({ name: '한가온', date, svc, from: from || '' }, extra || {});
  const L = [
    mk('2026-12-06', '주일 2부', '처음부터', { with: '한다솜', seat: '오른쪽 앞' }), mk('2026-11-29', '주일 2부', '처음부터', { with: '한다솜', seat: '오른쪽 앞' }),
    mk('2026-11-15', '주일 1부', '찬양 중'), mk('2026-11-13', '금요예배', ''), mk('2026-11-08', '주일 2부', '처음부터'), mk('2026-11-01', '주일 2부', '처음부터'),
    mk('2026-10-25', '주일 2부', '말씀 전'), mk('2026-10-18', '주일 2부', ''), mk('2026-10-11', '주일 2부', '처음부터'), mk('2026-10-04', '주일 2부', '찬양 중'),
    mk('2026-09-27', '주일 2부', '처음부터'), mk('2026-09-20', '주일 2부', '처음부터'), mk('2026-08-30', '주일 2부', '처음부터'),
    { name: '한 가온', date: '2026-12-13', svc: '주일 2부' }, { name: '다른분', date: '2026-12-06', svc: '주일 1부' }];
  const S = A.attSearchStats(L, '한가온', T, ['처음부터', '찬양 중', '말씀 전', '말씀 중', '헌금부터']);
  sc.eq('(63) 셈 — 12주 안 12번(앞날 · 남 · 12주 밖은 뺌) · 마지막 · 처음', [S.n, J(S.last), S.first, S.weeks[0], S.weeks[11], S.weeks.length], [12, { date: '2026-12-06', svc: '주일 2부' }, '2026-08-30', '2026-09-20', '2026-12-06', 12]);
  sc.eq('(63) 예배 갈래 — 많은 순 · 주로', [J(S.svc), S.top], [[{ svc: '주일 2부', n: 10 }, { svc: '주일 1부', n: 1 }, { svc: '금요예배', n: 1 }], '주일 2부']);
  sc.eq('(63) 주마다 온 예배 — 11/22 주는 빔 · 11/8 주는 2부 · 11/15 주는 1부 + 금요(11/13 은 11/8 주)', [J(S.week[9]), J(S.week[8]), J(S.week[7])], [[], ['주일 1부'], ['주일 2부', '금요예배']]);
  sc.eq('(63) 경향 — 앞 6주 6 · 뒤 6주 6 → 꾸준', [S.trend, S.a, S.b], ['flat', 6, 6]);
  sc.eq('(63) 언제 오나 — 알약 차례 · 안 적은 수 따로 · 가장 많은 것', [J(S.from), S.fromTop, S.fromTopN, S.fromN, S.fromBlank], [[{ v: '처음부터', n: 7 }, { v: '찬양 중', n: 2 }, { v: '말씀 전', n: 1 }], '처음부터', 7, 10, 2]);
  sc.eq('(63) 내리 온 주 · 지난 주 · 빠진 주(처음 온 뒤 · 이번 주 빼고)', [S.streak, S.gap, J(S.missed)], [2, 0, ['2026-11-22']]);
  sc.eq('(63) 자주 함께(두 번 넘게) · 자주 앉는 자리', [J(S.with), S.seat], [[{ name: '한다솜', n: 2 }], '오른쪽 앞']);
  sc.eq('(63) 문장 — 한 번만 빠짐 + 그 뒤 내리 · 함께 · 자리', J(A.attInsightLines(S)), ['11/22 주 한 번만 빠짐 — 그 뒤 2주 내리 오심', '자주 함께: 한다솜 · 자주 앉는 자리: 오른쪽 앞']);
  // 이번 주에 아직 안 왔으면 지난주부터 센다
  const S2 = A.attSearchStats(L, '한가온', '2026-12-12', []);
  sc.eq('(63) 이번 주가 아직 비었으면 지난주부터 내리 셈', [S2.streak, S2.gap], [2, 0]);
  // 줄어듦 · 늘어남 · 새로 오심 · 없음
  const run = (dates, svc) => dates.map(d => ({ name: '두리', date: d, svc: svc || '금요예배' }));
  const down = A.attSearchStats(run(['2026-08-01', '2026-09-25', '2026-10-02', '2026-10-09', '2026-10-16', '2026-10-23', '2026-11-13']), '두리', T, []);
  sc.eq('(63) 줄어듦 — 앞 5 · 뒤 1 · 3주째 안 보임', [down.trend, down.a, down.b, down.gap], ['down', 5, 1, 3]);
  sc.eq('(63) 줄어듦 문장 — n주째 안 보이십니다', A.attInsightLines(down)[0], '3주째 안 보이십니다 — 마지막 11/13');
  const up = A.attSearchStats(run(['2026-08-01', '2026-11-13', '2026-11-20', '2026-11-27', '2026-12-04']), '두리', T, []);
  sc.eq('(63) 늘어남 — 앞 0 · 뒤 4', [up.trend, up.a, up.b], ['up', 0, 4]);
  const nw = A.attSearchStats(run(['2026-11-22', '2026-11-29'], '주일 1부'), '두리', T, []);
  sc.eq('(63) 새로 오심 — 처음 온 날이 12주 안 · 문장', [nw.trend, J(A.attInsightLines(nw))], ['new', ['처음 오신 날 11/22']]);
  const old = A.attSearchStats(run(['2026-05-01']), '두리', T, []);
  sc.eq('(63) 석 달 없음 — 문장 · 기록이 아예 없으면', [old.trend, old.n, A.attInsightLines(old)[0], A.attInsightLines(A.attSearchStats([], '두리', T, []))[0]], ['none', 0, '석 달 동안 출석이 없습니다 — 마지막 5/1', '출석 기록이 없습니다.']);
  sc.eq('(63) 모르는 \'언제 왔나\' 글은 알약 뒤에 · 예배 이름 없으면 \'출석\'', J(A.attSearchStats([{ name: '두리', date: '2026-12-06', from: '늦게' }, { name: '두리', date: '2026-11-29', from: '처음부터' }], '두리', T, ['처음부터']).from).map(o => o.v).concat(A.attSearchStats([{ name: '두리', date: '2026-12-06' }], '두리', T, []).top), ['처음부터', '늦게', '출석']);
  const many = A.attSearchStats(run(['2026-08-01', '2026-09-27', '2026-10-11', '2026-10-25', '2026-11-08', '2026-11-29', '2026-12-06'], '주일 2부'), '두리', T, []);
  sc.eq('(63) 빠진 주가 셋 넘으면 — n주 중 m주 + 요즘 내리', [many.missed.length, A.attInsightLines(many)[0]], [6, '12주 중 6주 오심 — 요즘 2주 내리']);
  sc.eq('(63) 앞뒤 차이 2번은 꾸준(작은 수의 오르내림)', A.attSearchStats(run(['2026-08-01', '2026-11-01', '2026-11-08', '2026-11-15', '2026-11-22', '2026-10-04', '2026-10-11']), '두리', T, []).trend, 'flat');
  sc.eq('(63) 경향 글 — 다섯', J(A.SR_TREND), { flat: '꾸준 →', up: '늘어남 ↑', down: '줄어듦 ↓', new: '새로 오심', none: '석 달 없음' });
}

// ── (64) 1206-3 ⑦ 이름 알약 묶음에 보관 기준 — 기준 앞 기록뿐인 분은 뺀다 (이름은 지어낸 것) ──
{
  const people = { '한새벽': { archivedOnly: false }, '두메': { archivedOnly: true }, '(이름 없음)': { archivedOnly: false }, '여울': { archivedOnly: true } };
  const at = [{ name: '여울', date: '2026-03-01' }, { name: '들녘', date: '2024-05-01' }, { name: '한 새벽', date: '2026-01-02' }, { name: '마루', date: '2025-06-01' }];
  sc.eq('(64) 심방 = archivedOnly 아닌 분 · 출석 = 기준 뒤 날 · 띄어쓰기만 다른 이름은 하나 · (이름 없음) 뺌', A.ngActive(people, at, '2025-01-01'), ['한새벽', '여울', '마루']);
  sc.eq('(64) 기준을 올리면 그 앞 출석뿐인 분도 빠짐', A.ngActive(people, at, '2026-01-01'), ['한새벽', '여울']);
  sc.eq('(64) 보관 안 함(빈 기준) — 출석은 모두 · 심방은 archivedOnly 만 뺌', A.ngActive(people, at, ''), ['한새벽', '여울', '들녘', '마루']);
  sc.eq('(64) 없는 인자도 깨지지 않음', [A.ngActive(null, null, '2025-01-01').length, A.ngActive({}, [{ name: '' }], '').length], [0, 0]);
  sc.eq('(64) ★ · 셀은 nameGroups 가 따로 더해 기준과 무관', A.nameGroups(A.ngActive(people, at, '2026-01-01'), ['두메'], ['들녘']).star.concat(A.nameGroups([], [], ['들녘']).cell), ['두메', '들녘']);
}

// ── (65) 1206-6 결석 — 같은 '출석' 탭에 '결석' · '결석 사유' 두 칸(이름은 지어낸 것). 결석 줄은 어떤 출석 셈에도 들지 않는다 ──
{
  const T = '2026-12-06';
  const HEADX = A.ATT_HEAD.concat(A.ATT_ABS_HEAD);
  sc.eq('(65) 머리글 — 결석 두 칸은 맨 끝, 기본 머리글(ATT_HEAD)에는 없다(처음 결석을 적을 때만 더함)', [J(A.ATT_ABS_HEAD), A.ATT_HEAD.includes('결석'), A.ATT_KEYS['결석'], A.ATT_KEYS['결석 사유']], [['결석', '결석 사유'], false, 'abs', 'why']);
  const row = (id, d, n, svc, abs, why) => { const r = A.attRow(HEADX, Object.assign({ id, date: d, name: n, svc }, abs ? { abs: true, why } : {})); return r; };
  const vals = [HEADX,
    row('T1', '2026-11-01', '한새벽', '주일 2부'), row('T2', '2026-11-08', '한새벽', '주일 2부'), row('T3', '2026-11-15', '한새벽', '주일 2부', true, '출장'),
    row('T4', '2026-11-22', '한새벽', '주일 2부', true, ''), row('T5', '2026-11-29', '두메', '주일 1부', true, '아픔'), row('T6', '2026-11-29', '여울', '주일 1부')];
  sc.eq('(65) 쓰기 꼴 — 결석 줄은 결석 칸에 \'결석\' · 사유, 출석 줄은 두 칸이 비어 있다', [vals[3].slice(-2), vals[1].slice(-2)], [['결석', '출장'], ['', '']]);
  const P = A.parseAttend(vals), B = A.parseAbsent(vals);
  sc.eq('(65) parseAttend 는 결석 줄을 뺀다(셀 inside · 기도노트도 이것을 부름)', P.map(a => a.id), ['T6', 'T2', 'T1']);
  sc.eq('(65) parseAbsent 는 결석 줄만 — abs · why', J(B.map(a => [a.id, a.abs, a.why])), [['T5', true, '아픔'], ['T4', true, ''], ['T3', true, '출장']]);
  sc.eq('(65) 출석 줄 모양은 예전 그대로(abs · why 칸이 붙지 않음)', ['abs' in P[0], 'why' in P[0]], [false, false]);
  sc.eq('(65) 결석 칸이 없는 옛 탭도 그대로 — 모두 출석', A.parseAttend([['출석ID', '성도', '날짜'], ['T1', '가람', '2026-11-15']]).length + A.parseAbsent([['출석ID', '성도', '날짜'], ['T1', '가람', '2026-11-15']]).length, 1);
  sc.eq("(65) 결석 칸 값 — 무엇이든 적혀 있으면 결석 · 'X' · '아니오' · '출석' · 빈칸은 아님", ['결석', 'O', '✓', 'x', '아니오', '출석', '', ' '].map(A.attAbsOn), [true, true, true, false, false, false, false, false]);
  const MIX = P.concat(B);   // 일부러 섞은 목록 — 판단 함수가 스스로 걸러야 한다
  sc.eq('(65) attendOf — 결석 줄은 그분 출석이 아니다', A.attendOf(MIX, '한새벽').map(a => a.id).sort(), ['T1', 'T2']);
  sc.eq('(65) attOnly — 결석만 뺀다 · 빈 값도', [A.attOnly(MIX).length, A.attOnly(null).length], [3, 0]);
  sc.eq('(65) 요즘 안 보이는 분(attQuiet) — 결석 두 번이 마지막 출석을 새로 만들지 않는다', J(A.attQuiet(MIX, T).map(o => [o.name, o.last, o.n])), [['한새벽', '2026-11-08', 2]]);
  sc.eq('(65) 12주 점 줄 · 큰 카드(attSearchStats) — 결석은 출석 수 · 주 · 마지막에 안 듦', (st => [st.n, st.last.date, st.week.filter(w => w.length).length])(A.attSearchStats(MIX, '한새벽', T, [])), [2, '2026-11-08', 2]);
  sc.eq('(65) 결석뿐인 분은 출석 셈이 0', A.attSearchStats(MIX, '두메', T, []).n, 0);
  sc.eq('(65) 이름 알약 묶음(ngActive) — 결석뿐인 분은 묶음에 안 듦', A.ngActive({}, MIX, ''), ['여울', '한새벽']);
  sc.eq('(65) 최근 이름 줄(recentNames) — 결석 날이 마지막 날로 안 듦', J(A.recentNames([], MIX).map(x => x.name || x)), J(A.recentNames([], P).map(x => x.name || x)));
  sc.eq("(65) 성도 목록 '출석만 적은 분'(attendOnlyPeople) — 결석뿐인 분 ✗", A.attendOnlyPeople(MIX, []).map(x => x.name).sort(), ['여울', '한새벽']);
  sc.eq('(65) 앉았던 자리 · 버릇(seatRecent · attHabit) — 결석 줄 ✗', [J(A.seatRecent(MIX.concat([{ name: '두메', abs: true, seat: '맨 앞', date: T }]), ['두메'])), A.attHabit(MIX, '두메').svc], [[], '']);
  sc.eq('(65) 소속 · 역할(personRoleMap) — 결석 줄의 구분은 안 읽는다', J(A.personRoleMap([], [{ name: '두메', date: T, role: '청년부', abs: true }], {})), J(A.personRoleMap([], [], {})));
  const gl = att => A.glanceModel({ model: { people: {} }, visits: [], attend: att, plans: [], qn: {}, roster: null, proles: {}, gone: {}, events: [], today: T, stale: 42 });
  sc.eq('(65) 한눈에(glanceModel) — 섞인 목록도 출석만 넣은 것과 같다', J(gl(MIX)), J(gl(P)));
  // 겹침 — 막는다(덮지 않음)
  sc.eq('(65) 겹침 — 같은 분 · 같은 날 · 같은 예배(띄어쓰기 · \'예배\' 붙임 무시)', [!!A.attClash(P, '여 울', '2026-11-29', '주일1부 예배'), !!A.attClash(P, '여울', '2026-11-29', '주일 2부'), !!A.attClash(P, '여울', '2026-11-22', '주일 1부')], [true, false, false]);
  sc.eq('(65) 겹침 — 결석의 예배가 비면 그날 하루 전체와 겹침', [!!A.attClash(P, '여울', '2026-11-29', ''), !!A.attClash([{ name: '여울', date: '2026-11-29', svc: '' }], '여울', '2026-11-29', '주일 1부')], [true, true]);
  sc.eq('(65) 여럿 결석 — 출석한 분 · 이미 결석인 분은 빼고 적는다', J(A.attClashPlan(['여울', '두메', '마루'], '2026-11-29', '주일 1부', true, P, B)), { ok: ['마루'], clash: [{ name: '여울', abs: false }, { name: '두메', abs: true }] });
  sc.eq('(65) 여럿 출석 — 결석으로 적힌 분만 막는다(출석 위 출석은 예전 그대로)', J(A.attClashPlan(['여울', '두메'], '2026-11-29', '주일 1부', false, P, B)), { ok: ['여울'], clash: [{ name: '두메', abs: true }] });
  // 결석 한 줄 · 고치기
  const ab = A.absRowOf({ name: ' 마루 ', date: T, svc: '주일 2부', role: '청년부', from: '처음부터', seat: '맨 앞', with: '여울', memo: '감춘 메모', why: ' 가족 행사 ' });
  sc.eq('(65) 결석 한 줄 — 이름 · 날짜 · 예배 · 구분 · 사유만(감춘 칸 값은 싣지 않음)', J(ab), { name: '마루', date: T, svc: '주일 2부', role: '청년부', abs: true, why: '가족 행사' });
  sc.eq('(65) 결석 줄 쓰기 — 자리 · 함께 · 메모 칸 빈칸', (r => [r[HEADX.indexOf('자리')], r[HEADX.indexOf('함께')], r[HEADX.indexOf('메모')], r[HEADX.indexOf('결석')]])(A.attRow(HEADX, ab)), ['', '', '', '결석']);
  sc.eq('(65) 결석 칸이 없는 옛 탭에 쓰면 그 칸은 그냥 없다(앱이 먼저 칸을 더한 뒤 쓴다)', A.attRow(A.ATT_HEAD, ab).length, A.ATT_HEAD.length);
  const o = B.find(a => a.id === 'T3');
  sc.eq('(65) 고치기 — 사유만 바꿈', J(A.attPatch(o, Object.assign({}, o, { why: '해외 출장' }))), { '결석 사유': '해외 출장' });
  sc.eq('(65) 고치기 — 결석 → 출석으로 돌리면 결석 칸 · 사유를 비운다', J(A.attPatch(o, Object.assign({}, o, { abs: false }))), { '결석': '', '결석 사유': '' });
  sc.eq('(65) 고치기 — 출석 → 결석(다른 칸은 그대로)', J(A.attPatch(P[0], Object.assign({}, P[0], { abs: true, why: '아픔' }))), { '결석': '결석', '결석 사유': '아픔' });
  sc.eq('(65) 고치기 — 출석 줄 예전 고치기는 결석 칸을 건드리지 않음', J(A.attPatch(P[0], Object.assign({}, P[0], { seat: '뒤' }))), { '자리': '뒤' });
  sc.eq('(65) 출석 탭 날짜 목록(attMixed) — 출석 · 결석을 날짜 최근 순 한 목록으로', A.attMixed(P, B).map(a => a.id), ['T6', 'T5', 'T4', 'T3', 'T2', 'T1']);
  // 앱 쪽 — 결석 줄은 DATA.absent(AB()) 로만, 출석 셈은 모두 AT()
  sc.eq('(65) 앱 — DATA.attend 는 출석만 · DATA.absent 는 결석 줄만(attMerge 한 곳, 1225-3)', [/DATA\.attend = all\.filter\(a => !a\.abs\);/.test(HTML), /DATA\.absent = all\.filter\(a => a\.abs\);/.test(HTML)], [true, true]);
  const fnOf = i => { const before = HTML.slice(0, i), mm = before.match(/(?:^|\n)(?:async )?function (\w+)\(|(?:^|\n)\s*if \(a === '(\w+)'\)/g); const last = mm ? mm[mm.length - 1] : ''; const f = last.match(/function (\w+)|a === '(\w+)'/); return f ? (f[1] || f[2]) : '?'; };
  const uses = new Set(); let mi; const re = /\bAB\(\)/g; while ((mi = re.exec(HTML))) if (HTML.slice(mi.index - 9, mi.index) !== 'function ') uses.add(fnOf(mi.index));
  sc.eq('(65) 앱 — 결석 줄(AB())은 정한 자리에서만 읽는다(출석 셈에는 없음)', [...uses].sort(), ['GM', 'arModel', 'arWhyAb', 'archSet', 'attPopHtml', 'flowApply', 'attdel', 'bulkCalc', 'bulkSave', 'openAttEdit', 'peditTaken', 'peopleAttList', 'personAbs', 'personRecCount', 'saveAbsent', 'saveAttend', 'vAttend'].sort());
}

// ── (80) 1221-4 결석 보고 대상 범위 · 출석 찾기 Esc · 플로우앱 잇기 (이름은 모두 지어낸 것 · 열쇠는 지어낸 모양) ──
{
  const UI = HTML.slice(HTML.indexOf('</script>', HTML.indexOf('<script id="care-core">')));
  const D = '2026-12-20', r = (name, date, svc) => ({ name, date, svc: svc || '주일 2부' });
  const present = [r('가온', '2026-12-13'), r('가온', '2026-12-06'), r('나래', '2026-12-13', '수요예배'), r('다솜', '2026-12-06'), r('라온', '2026-12-13', '금요예배'), r('라온', D, '수요예배'), r('마루', D), r('바다', '2026-09-06', '수요예배'), r('새봄', '2026-11-22')];
  const absent = [{ name: '가온', date: D, svc: '주일 2부', abs: true, why: '' }, { name: '새봄', date: '2026-12-06', svc: '주일 2부', abs: true, why: '' }];
  const base = { present, extra: [], absent, date: D, k: 'sun2', svc: '주일 2부', out: {}, visits: {}, dept: n => ({ 가온: '장년부' })[n] || '', arch: new Set() };
  const nm = a => a.map(x => x.name);
  const any = A.repModel(Object.assign({ cfg: {} }, base)), svc = A.repModel(Object.assign({ cfg: { v: 2, who: 'svc' } }, base)), old = A.repModel(Object.assign({ cfg: { min: 2, who: 'svc', win: 8 } }, base));
  sc.eq('(80) repModel — 기본(어느 예배든 · 1번): 다른 예배만 오던 분도 · 이 예배만: 그 예배에 온 분만 · 다른 날 다른 예배는 other',
    [nm(any.today), nm(any.long), any.who, nm(svc.today), nm(svc.long), svc.who, nm(any.other)], [['가온', '나래', '다솜'], ['새봄'], 'any', ['가온', '다솜'], ['새봄'], 'svc', ['라온']]);
  sc.eq('(80) repModel — 화면에서만 바꾼 대상(o.who)이 기준값보다 먼저 · 1221-2 에 저장한 값(v 없음)은 새 기본(1번 · 어느 예배든)', [nm(A.repModel(Object.assign({ cfg: {}, who: 'svc' }, base)).today), old.who, old.cfg.min, old.cfg.win, A.repCfg({ v: 2, min: 3, who: 'svc' }).min, A.repCfg({ v: 2, who: 'x' }).who], [['가온', '다솜'], 'any', 1, 8, 3, 'any']);
  sc.eq('(80) repModel — 최근 12주 표시(오래된 → 이번 주 · 1 출석 · 2 결석 줄 · 0 없음) · 온 횟수', [any.today.find(x => x.name === '가온').hist, any.today.find(x => x.name === '가온').n, any.long[0].hist], ['000000000112', 2, '000000010200']);
  const p = A.repPayload(any, new Set(['다솜']));
  sc.eq('(80) repPayload — v1 꼴 · 이번에만 뺀 분은 빼고 숫자만(hidden) · 뺀 이유 글 없음', [p.v, J(p.rules), J(p.count), J(p.today.map(x => [x.name, x.group, x.seen, x.of, x.last])), J(p.weeks.map(x => [x.name, x.weeks])), J(p.first), p.hidden, JSON.stringify(p).includes('why')],
    [1, { seen: 1, of: 8, wkMin: 3, wkMax: 12 }, { present: 1, prev: 1 }, [['가온', '장년부', 2, 8, '2026-12-13'], ['나래', '', 1, 8, '2026-12-13']], [['새봄', 4]], [{ name: '마루', group: '' }], 1, false]);
  const p2 = A.repPayload(Object.assign({}, any, { cnt: { n: 3, prev: null }, excl: [{ name: '아라' }], long: [{ name: '오래', w: 13, last: '', hist: '' }] }));
  sc.eq('(80) repPayload — 지난번 없으면 prev 빼기 · 12주 넘으면 weeks 에 안 넣음 · 보고에서 뺀 분 수', [J(p2.count), p2.weeks.length, p2.hidden], [{ present: 3 }, 0, 1]);
  sc.eq('(80) flowSvcOf · flowKeyOk — 출석 한꺼번에 예배 글 그대로 · 날짜만은 안 올림 · 열쇠 모양', [A.flowSvcOf('sun'), A.flowSvcOf('sun1'), A.flowSvcOf('fri'), A.flowSvcOf('date'), A.flowKeyOk('tlcatt_' + 'a1B2'.repeat(12)), A.flowKeyOk(' tlcatt_abc '), A.flowKeyOk('abc'), A.flowKeyOk(null)], ['주일 오전', '1부', '금요', '', true, false, false, false]);
  const rows = [{ id: 'n1', report_date: '2026-12-20', service: '주일 오전', person: '가온', kind: 'reason', body: '출장', author_name: '교역자 갑', created_at: '2026-12-20T03:00:00Z' },
    { id: 'n2', report_date: '2026-12-20', service: '주일 오전', person: '다솜', kind: 'present', seen_service: '3부', body: '로비', author_email: 'x@y', created_at: '2026-12-20T02:00:00Z' },
    { id: 'n3', report_date: '2026-12-20', service: '주일 오전', person: '나래', kind: 'reason', body: '지움', created_at: '2026-12-20T01:00:00Z', deleted: true }];
  const pend = A.flowNotesMerge([], rows);
  sc.eq('(80) flowNotesMerge — 지운 것 빼고 오래된 순 · 다시 받으면 시트에 들어간 것은 빠짐', [pend.map(n => n.id), pend[1].who, pend[0].kind, A.flowNotesMerge(pend, [{ id: 'n2', resolved_at: '2026-12-20T05:00:00Z' }]).map(n => n.id)], [['n2', 'n1'], '교역자 갑', 'present', ['n1']]);
  const keep = A.flowNotesMerge(pend.map(n => n.id === 'n1' ? Object.assign({}, n, { inSheet: true }) : n), rows);
  sc.eq('(80) 1221-5 flowNotesMerge — 다시 받아도 시트에 넣은 표시(inSheet)는 그대로(Codex #1520)', [keep.find(n => n.id === 'n1').inSheet, keep.find(n => n.id === 'n2').inSheet], [true, false]);
  const ret = [r('누리', '2026-11-01'), r('누리', D), r('도담', '2026-11-01'), r('도담', D), r('새얼', D)];
  const xo = A.repOutParse([['이름', '보고 제외'], ['누리', '모든 예배'], ['새얼', '모든 예배']]);
  const mr = A.repModel(Object.assign({}, base, { present: ret, absent: [], cfg: {}, out: xo })), pr = A.repPayload(mr);
  sc.eq('(80) 1221-5 보고에서 뺀 분은 오랜만 · 처음 오신 분 목록과 플로우에도 이름 ✗(다시 오신 분에만)', [mr.ret.map(x => x.name), mr.nw.map(x => x.name), mr.back.map(x => x.name).sort(), JSON.stringify(pr).includes('누리') || JSON.stringify(pr).includes('새얼')], [['도담'], [], ['누리', '새얼'], false]);
  sc.eq('(80) flowSinceOf — 남은 소식이 있으면 가장 오래된 것 1초 앞부터 · 없으면 마지막 시각 · 처음엔 null', [A.flowSinceOf(pend, '2026-12-20T03:00:00Z'), A.flowSinceOf([], '2026-12-20T03:00:00Z'), A.flowSinceOf([], null)], ['2026-12-20T01:59:59.000Z', '2026-12-20T03:00:00Z', null]);
  sc.eq('(80) flowPresentRow — 주일 오전은 그대로 · 몇 부 · 어디서 · 적은 분은 메모 · 금요는 출석 선택지 이름', [J(A.flowPresentRow(pend[0], [])), A.flowPresentRow({ person: '라온', date: D, svc: '금요', seen: '', body: '', who: '' }, ['금요 기도회']).svc],
    [{ name: '다솜', date: D, svc: '주일 오전', memo: '3부 · 로비 (플로우 · x@y)' }, '금요 기도회']);
  sc.eq('(80) 앱 — 결석 보고 화면 대상 두 칸(이번만) · 기준 화면 처음 볼 대상(계정 absRep) · 1번 = 한 번이라도',
    [/data-act="arwho" data-v="svc"/.test(UI), /data-act="arwho" data-v="any"/.test(UI), /data-act="arwhod"/.test(UI), /L\.who = v === 'svc'/.test(UI), /arCfgSave\(\{ who:/.test(UI), /1번 = 한 번이라도 온 분/.test(UI), /who: L\.who \}\)/.test(UI)], [true, true, true, true, true, true, true]);
  sc.eq('(80) 앱 — 찾기 칸에 글이 있으면 ESC = 그 칸 ×(출석 사람 찾기 · 출석 한꺼번에 · 자리 보기) · 비었으면 예전처럼 닫기',
    [/fe\.id === 'q' \? '\[data-act="qclear"\]'/.test(UI), /'bkq' \? '\[data-act="bkclr"\]'/.test(UI), /'seatq' \? '\[data-act="seatqx"\]'/.test(UI), UI.indexOf('xb.click(); return;') < UI.indexOf('if (S.newBox) { S.newBox = false;')], [true, true, true, true]);
  sc.eq('(80) 앱 — 연결 열쇠는 이 기기 localStorage 에만(계정 문서 · CFG_FIELDS ✗) · 공개용 키만 머리에 · 복사 · 빼기 · 이유 바뀔 때 뒤에서 올림 · 실패는 다시',
    [/localStorage\.setItem\(FLOW_KEY, v\)/.test(UI), A.CFG_FIELDS.some(f => /flow/i.test(f)), /saveCfg\(\{[^}]*flow/i.test(UI), /apikey: FLOW_PUB, Authorization: 'Bearer ' \+ FLOW_PUB/.test(UI), /arCopy\(L\._text\); L\._pub = true; flowPublishSoon\(L, 0\)/.test(UI), (UI.match(/flowPublishSoon\(/g) || []).length >= 5, /2000 \* Math\.pow\(2, n\)/.test(UI), /tlcatt_[A-Za-z0-9]{40}/.test(HTML)],
    [true, false, false, true, true, true, true, false]);
  sc.eq('(80) 앱 — 교역자 소식: 결석 보고 화면 묶음 · 사유는 결석 줄 결석 사유(이미 있으면 묻기) · 출석으로 바꿈은 결석 줄 지우고 출석 줄 · 그 뒤 시트에 들어감 표시',
    [/교역자 소식 ' \+ FLOW\.notes\.length \+ '건/.test(UI), /attWriteEdit\(ab, Object\.assign\(\{\}, ab, \{ why \}\)\)/.test(UI), /confirm\(n\.person \+ ' 님 ' \+ md\(n\.date\) \+ ' 결석 사유가 이미 있습니다/.test(UI), /const d = await attDelete\(ab\);/.test(UI), /flow_att_notes_resolve/.test(UI), /플로우에서 새 열쇠를 받아 다시 붙여 주세요/.test(UI)], [true, true, true, true, true, true]);
}

// ── (81) 1221-6 출석만 적어도 플로우에 · 결석 보고 날짜 · 예배 옮기기 · 하루 모든 예배 합쳐 · 세그먼트 미끄러짐 (이름은 지어낸 것) ──
{
  const UI = HTML.slice(HTML.indexOf('</script>', HTML.indexOf('<script id="care-core">')));
  const r = (name, date, svc) => ({ name, date, svc });
  const rows = [r('가온', '2026-12-13', '주일 1부'), r('나래', '2026-12-13', '라이프라인'), r('가온', '2026-12-20', '주일 1부'), r('나래', '2026-12-19', '라이프라인'), r('다솜', '2026-12-13', '라이프라인'), r('다솜', '2026-12-16', '수요예배'), r('라온', '2026-12-25', '주일 2부')];
  sc.eq('(81) repDays · repKinds — 출석이 적힌 날(오늘까지) · 그날 갈래 · 예배가 둘 이상이면 하루 전체', [A.repDays(rows, '2026-12-21'), A.repKinds(rows, '2026-12-13'), A.repKinds(rows, '2026-12-20'), A.repKinds(rows, '2026-12-22')],
    [['2026-12-13', '2026-12-16', '2026-12-19', '2026-12-20'], ['sun1', 'sun', 'll', 'date'], ['sun1', 'sun'], ['date']]);
  sc.eq('(81) flowAutoK — 주일 N부도 주일 오전 하나로 · 라이프라인 · 금요 · 수요 · 그 밖은 안 올림', [A.flowAutoK('주일 2부'), A.flowAutoK('주일 오전'), A.flowAutoK('라이프라인'), A.flowAutoK('금요예배'), A.flowAutoK('수요예배'), A.flowAutoK('부서 모임'), A.flowAutoK('')], ['sun', 'sun', 'll', 'fri', 'wed', '', '']);
  const D = '2026-12-20', pres = [r('가온', '2026-12-13', '주일 1부'), r('가온', '2026-12-06', '주일 1부'), r('나래', '2026-12-13', '라이프라인'), r('나래', D, '라이프라인'), r('다솜', '2026-12-13', '주일 1부'), r('다솜', D, '주일 1부'), r('라온', '2026-12-18', '금요예배')];
  const base = { present: pres, extra: [], absent: [], date: D, svc: '모든 예배', cfg: {}, out: {}, visits: {}, dept: () => '', arch: new Set() }, nm = a => a.map(x => x.name);
  const day = A.repModel(Object.assign({ k: 'date' }, base)), s1 = A.repModel(Object.assign({}, base, { k: 'sun1', svc: '주일 1부' }));
  sc.eq('(81) 하루 모든 예배 합쳐(k date) — 라이프라인에 오셨으면 1부에 안 오셔도 출석 · 지난번은 지난주 같은 요일', [nm(day.today), day.cnt.n, day.cnt.prevDate, day.cnt.prev, nm(s1.today), nm(s1.other)], [['가온', '라온'], 2, '2026-12-13', 3, ['가온', '라온'], ['나래']]);
  sc.eq('(81) 앱 — 화면 제목 안 오신 분 · 날짜 앞뒤 · 예배 갈래 단추 · 하루 전체는 모든 예배 합쳐(어디서 뺄까요 없음)',
    [/lhead\('안 오신 분', L, \['abscfg'/.test(UI), /data-act="arday"/.test(UI), /data-act="arkind"/.test(UI), /k === 'date' \? '모든 예배 합쳐'/.test(UI), /L\.k === 'date' \? '' : '<div class="fld"><span class="lb">어디에서 뺄까요/.test(UI)], [true, true, true, true, true]);
  sc.eq('(81) 앱 — 세그먼트 단추 가운데 정렬 · 고른 바탕이 미끄러짐(모든 .seg · .arseg · 움직임 줄이기면 끔)',
    [/\.arseg button\{[^}]*justify-content:center;text-align:center/.test(HTML), /const SEG_SEL = '\.seg,\.arseg'/.test(UI), /closest\('\.seg > button, \.arseg > button'\); if \(!b \|\| RM\.matches\) return;/.test(UI), /\.seg-anim>button\[aria-pressed="true"\]\{background:transparent!important/.test(HTML)], [true, true, true, true]);
  sc.eq('(81) 앱 — 출석을 적기만 해도 플로우에(새 줄 · 고침 · 지우기 · 한꺼번에 빼기) · 저장 · 다시 읽기 끝난 뒤 뒤에서',
    [/flowMark\(items\);   \/\/ 1221-6/.test(UI), /flowMark\(\[old, a\]\)/.test(UI), /deleteOneRow\(s\.id, t\.properties\.sheetId, r\);\n  flowMark\(\[a\]\);/.test(UI), /flowMark\(marks\);/.test(UI.slice(UI.indexOf('async function bulkRun'), UI.indexOf('async function bulkUndo'))), /if \(BUSY\.on \|\| ATTQ\.n \|\| DATA\.state !== 'ok'\) \{ FLOW_AUTO\.timer = setTimeout\(flowAutoRun, 2000\)/.test(UI)], [true, true, true, true, true]);
  sc.eq('(81) 1221-7 같은 날 · 예배는 가장 새 요청만(예전 다시 하기 버림) · 되돌리기도 플로우에(Codex #1523)',
    [/if \(!n\) g = FLOW\.gen\[id\] = \(FLOW\.gen\[id\] \|\| 0\) \+ 1; else if \(FLOW\.gen\[id\] !== g\) return;/.test(UI), /flowPublishNow\(at, n \+ 1, g\)/.test(UI), /appendTo\(s\.id, ATT_TAB, cur\); flowMark\(/.test(UI), /flowMark\(marks\);/.test(UI.slice(UI.indexOf('async function bulkUndo')))], [true, true, true, true]);
}

// ── (82) 1221-8 모아 둔 피드백 FB10~FB19 (이름은 지어낸 것) ──
{
  const UI = HTML.slice(HTML.indexOf('</script>', HTML.indexOf('<script id="care-core">')));
  const D = '2026-12-20', r = (name, svc) => ({ name, date: D, svc });
  sc.eq('(82) repSvcCounts — 예배마다 따로(한 예배 안에서는 한 번) · 1부 2부 3부 주일 오전 라이프라인 금요 수요 차례 · 다른 날은 안 셈',
    J(A.repSvcCounts([r('가온', '라이프라인'), r('가온', '주일 1부'), r('나래', '주일 2부'), r('다솜', '주일 1부'), r('다솜', '주일 1부'), r('라온', '주일 오전'), r('마루', '부서 모임'), { name: '바다', date: '2026-12-13', svc: '주일 1부' }], D)),
    [['1부', 2], ['2부', 1], ['주일 오전', 1], ['라이프라인', 1], ['부서 모임', 1]]);
  const m = { date: D, svc: '모든 예배', cfg: A.repCfg({}), today: [], long: [], other: [], excl: [], back: [], nw: [], ret: [], care: [], need: [], depts: {}, svcs: [['1부', 3], ['라이프라인', 2]], cnt: { n: 4, prev: 4, prevDate: '2026-12-13' } };
  sc.eq('(82) repText 머리 — HB 문구 그대로(순출석 · 같음 · 지난번 없음) · 예배별 줄', [A.repText(m, { label: '모든 예배', today: D }).split('\n').slice(1, 3), A.repText(Object.assign({}, m, { cnt: { n: 4, prev: null } }), { today: D }).split('\n')[1]],
    [['순출석 4명 (지난번 4명과 같음. *순출석: 예배 여러 번 드려도 1명으로 셈)', '1부 3 · 라이프라인 2'], '순출석 4명 (*순출석: 예배 여러 번 드려도 1명으로 셈)']);
  sc.eq('(82) 결석 사유 칩 처음 값 · 출석 선택지 칸', [A.REP_ABSWHY, /\['abswhy', '결석 사유'\]/.test(HTML)], [['질병', '출장', '여행', '가족 일', '근무', '학업'], true]);
  sc.eq('(82) 앱 — 안 오신 분: 화살표 선 모양(v-7 안 보이던 까닭) · 처음엔 모든 예배 합쳐 · 부산 - 단추(이 기기에만) · 이름 누르면 결석 사유 창',
    [/\.arnav \.ic svg\{[^}]*stroke:currentColor/.test(HTML), /openLayer\('absrep', \{ d: L\.d, k: 'date', drop: \{\} \}\)/.test(UI), /data-act="arbs"/.test(UI), /save\(\{ absNoBusan: on \}\)/.test(UI), A.CFG_FIELDS.includes('absNoBusan'), /data-act="arpick"/.test(UI), /abswhy: lAbsWhy/.test(UI)], [true, true, true, true, false, true, true]);
  sc.eq('(82) 앱 — 결석 사유 저장은 그날 결석 줄(없으면 새 결석 줄) · 빼기 둘은 사유 창 안 · 칩은 다른 알약과 같은 길(optCtx)',
    [/attWriteEdit\(ab, Object\.assign\(\{\}, ab, \{ why \}\)\)/.test(UI.slice(UI.indexOf('async function arWhySave'))), /attWriteNew\(\[absRowOf\(\{ name: L\.name, date: L\.d, svc, why \}\)\]\)/.test(UI), /data-act="arwdrop"/.test(UI), /data-act="arwout"/.test(UI), /L\.type === 'abswhy'\) return \{ opts: ATTO/.test(UI)], [true, true, true, true, true]);
  sc.eq('(82) 앱 — 빼기 언제까지: 오늘만(기본) → 다시 넣을 때까지 → 날짜까지', [/data-v="t" aria-pressed="' \+ \(!!c\.until && c\.until === L\.d\) \+ '">오늘만<\/button><button class="opt" data-act="aruntil" data-v=""/.test(UI), /until: x \? \(x\.until \|\| ''\) : \(\(R && R\.d\) \|\| today\(\)\)/.test(UI)], [true, true]);
  sc.eq('(82) 앱 — 출석 탭 날짜 카드 말풍선 · 찾기 카드 머리 줄 전체가 접기 · 한글 쓰는 중 글자도 바로 찾기',
    [/data-act="aropend" data-v="' \+ esc\(d\.date\)/.test(UI), /<div class="srl" data-act="srtog"/.test(UI), /function searchInput\(e\) \{\n  if \(e\.target\.id !== 'q'\) return;/.test(UI)], [true, true, true]);
  sc.eq('(82) 앱 — 성도 여럿 고르기: 위 단추 · 길게 누름 · 우클릭 · Shift 범위 · 묶음 · 이 목록 모두 · 문지르기 · 두 손가락(고르기 모드만) · 200명 · 되돌리기 · 더하기 기본',
    [/data-act="pselon"/.test(UI), /pselStart\(row\.dataset\.v\); render\(\); try \{ if \(navigator\.vibrate\)/.test(UI), /e && e\.shiftKey && ps\.last >= 0/.test(UI), /data-act="pselg"/.test(UI), /data-act="pselall"/.test(UI), /closest\('#results \.psck'\)/.test(UI), /e\.touches\.length !== 2/.test(UI), /picked\.length > PROLE_MAX/.test(UI), /personRolesWrite\(before\)/.test(UI), /mode: 'add'/.test(UI), /\.psck\{[^}]*touch-action:none/.test(HTML)],
    [true, true, true, true, true, true, true, true, true, true, true]);
}

// ── (66) 1206-D 2-3 C 연락해 볼 분 — 결석 기록 + 안 보이는 분 한 목록(사유 모름이 위) · 통계. 출석 셈에는 결석을 섞지 않는다(이름은 지어낸 것) ──
{
  const T = '2026-12-06';
  const at = (d, n, svc) => ({ id: 'a' + d + n, date: d, name: n, svc: svc || '주일 2부' });
  const ab = (d, n, why, svc) => ({ id: 'b' + d + n, date: d, name: n, svc: svc || '주일 2부', abs: true, why: why || '' });
  const attend = [
    at('2026-11-01', '가나'), at('2026-11-15', '가나'),                      // 가나: 안 보임(결석 기록 없음)
    at('2026-11-08', '다라'), at('2026-11-22', '다라'),                      // 다라: 11/29 결석(사유 없음) — 최근
    at('2026-10-04', '마바'), at('2026-10-11', '마바'),                      // 마바: 결석(사유) 뒤 안 옴
    at('2026-10-04', '사아'), at('2026-10-11', '사아'),                      // 사아: 결석 둘 연속(사유)
    at('2026-11-29', '자차'), at('2026-11-22', '자차'), at('2026-11-01', '자차'), at('2026-11-08', '자차'),   // 자차: 결석했다가 돌아옴
    at('2026-11-29', '카타'), at('2026-11-22', '카타'),
  ];
  const absent = [ab('2026-11-29', '다라'), ab('2026-10-25', '마바', '출장'), ab('2026-10-25', '사아', '아픔'), ab('2026-11-01', '사아', '아픔'), ab('2026-11-15', '자차', '여행', '주일 3부')];
  const R = A.absInsight({ attend, absent, today: T });
  sc.eq('(66) 연락해 볼 분 — 사유 모름이 위, 돌아온 분 · 잘 오시는 분은 목록에 없음', R.rows.map(r => r.name + ':' + r.k), ['다라:0', '가나:1', '마바:2', '사아:3']);
  sc.eq('(66) 사유 모름 수 · 안 보이는 분 중 사유 아는 분 / 모르는 분', [R.unknown, R.quietKnown, R.quietUnknown], [2, 2, 2]);
  sc.eq('(66) 사유 분포 — 12주 결석 5건(사유 안 적음 1)', R.stats.reasons.map(x => x.why + x.n), ['아픔2', '(사유 안 적음)1', '여행1', '출장1']);
  sc.eq('(66) 돌아오기까지 — 자차는 11/15 결석 뒤 11/22 에 옴(1주 안)', [R.stats.ret.w1, R.stats.retN], [1, 1]);
  sc.eq('(66) 예배별 — 결석을 적은 예배만(주일 2부 · 주일 3부)', R.stats.svc.map(x => x.svc).sort(), ['주일 2부', '주일 3부']);
  sc.eq('(66) 결석을 넣어도 안 보이는 분(출석 셈)은 그대로 — attQuiet 는 출석만', A.attQuiet(attend.concat(absent), T).map(q => q.name).sort(), A.attQuiet(attend, T).map(q => q.name).sort());
  sc.eq('(66) 결석 기록이 없으면 안 보이는 분만 사유 모름으로', A.absInsight({ attend, absent: [], today: T }).rows.every(r => r.k === 1), true);
  sc.eq('(66) 명단 밖(숨긴 분 · 구분 걸림)은 뺀다', A.absInsight({ attend, absent, today: T, names: new Set(['가나']) }).rows.map(r => r.name), ['가나']);
}

// ── (67) 1206-E 대량 간단 출첵 — '주일 오전' · 이미 출석 · 미리 눌러 두기(A) · 위 모음(C) · 저장 계획 · 되돌리기(이름은 지어낸 것) ──
{
  const T = '2026-12-06';   // 주일
  const at = (d, n, svc) => ({ id: 'a' + d + n + svc, date: d, name: n, svc: svc == null ? '주일 2부' : svc });
  const ab = (d, n, svc) => ({ id: 'b' + d + n, date: d, name: n, svc: svc || '', abs: true, why: '' });
  sc.eq('(67) 주일 오전은 주일 갈래 · 이름 다듬기에 안 깨짐', [A.svcKind('주일 오전'), A.svcKind('주일오전'), A.svcKind('주일 2부'), A.svcKind('라이프라인'), A.svcKind('금요예배')], ['sun', 'sun', 'sun', 'll', 'fri']);
  sc.eq('(67) 적을 예배 이름 — 주일 오전 그대로 · 나머지는 HB 선택지의 같은 갈래 · 날짜만은 비움',
    ['sun', 'll', 'fri', 'wed', 'date'].map(k => A.bulkSvcName(k, ['주일 1부', '라이프 라인', '금요 제자예배', '수요예배'])), ['주일 오전', '라이프라인', '금요제자예배', '수요예배', '']);
  sc.eq('(67) 선택지에 없으면 기본 이름', ['ll', 'fri', 'wed'].map(k => A.bulkSvcName(k, [])), ['라이프라인', '금요예배', '수요예배']);
  sc.eq('(67) 처음 고를 예배 — 주일 · 수 · 금, 그 밖은 날짜만', ['2026-12-06', '2026-12-02', '2026-12-04', '2026-12-05'].map(A.bulkKindOf), ['sun', 'wed', 'fri', 'date']);
  const present = [
    at(T, '가온', '주일 1부'), at(T, '나래', '주일 3부'), at(T, '다솜', '라이프라인'), at(T, '라온', ''),
    at('2026-11-29', '가온'), at('2026-11-29', '마루'), at('2026-11-29', '바다', '주일 오전'),
    at('2026-11-22', '가온'), at('2026-11-22', '마루'), at('2026-11-15', '가온'), at('2026-11-15', '사랑'),
    at('2026-11-27', '마루', '금요예배'), at('2026-08-02', '아름'),
  ];
  const absent = [ab(T, '보람', '주일 2부'), ab(T, '소담', '')];
  const D = A.bulkDone(present, absent, T, 'sun');
  sc.eq('(67) 주일 오전의 이미 출석 — 1 · 3부 출석 · 예배 칸 빈 출석(그날 하루) · 결석(주일 · 그날 하루)', Object.keys(D).sort(), ['가온', '나래', '라온', '보람', '소담']);
  sc.eq('(67) 이름 아래 작은 글 — 몇 부 · 결석', [D['가온'].label, D['나래'].label, D['보람'].label, D['보람'].abs], ['1부', '3부', '결석', true]);
  sc.eq('(67) 라이프라인의 이미 출석 — 라이프라인 · 빈 칸 · 그날 결석만', Object.keys(A.bulkDone(present, absent, T, 'll')).sort(), ['다솜', '라온', '소담']);
  sc.eq('(67) 날짜만 — 그날 아무 예배 · 결석', Object.keys(A.bulkDone(present, absent, T, 'date')).sort(), ['가온', '나래', '다솜', '라온', '보람', '소담']);
  sc.eq('(67) 결석 줄을 출석 목록에 섞여 받아도 결석으로만', A.bulkDone(present.concat(absent), [], T, 'sun')['보람'], undefined);
  // 미리 눌러 두기 — 기간 안 주일 예배가 있었던 날 = 11/15 · 11/22 · 11/29 (3날). 8/2 는 기간 밖
  const from = A.bulkFrom(T, 12, null);
  sc.eq('(67) 기간 — 주 수 · 보관 기준(없으면 12주) · 안 함', [from, A.bulkFrom(T, '', '2026-10-01'), A.bulkFrom(T, '', null), A.bulkFrom(T, '', '2027-01-01'), A.bulkFrom(T, 'off', '2026-10-01')], ['2026-09-13', '2026-10-01', '2026-09-13', '2026-09-13', null]);
  const P = A.bulkPre(present, T, 'sun', from);
  sc.eq('(67) 미리 눌린 분 · 온 날 / 예배 날 · 단계(3분의 2 넘게 = 3)', Object.keys(P).sort().map(k => k + P[k].n + '/' + P[k].of + 'f' + P[k].f), ['가온3/3f3', '마루2/3f2', '바다1/3f1', '사랑1/3f1']);
  sc.eq('(67) 오늘 기록 · 다른 갈래(금요) · 기간 밖은 셈에 안 듦', [!!P['아름'], P['마루'].n], [false, 2]);
  sc.eq('(67) 날짜만 · 기간 없음은 미리 안 누름', [Object.keys(A.bulkPre(present, T, 'date', from)).length, Object.keys(A.bulkPre(present, T, 'sun', null)).length], [0, 0]);
  sc.eq('(67) 결석은 미리 눌러 두기 셈에 안 듦', Object.keys(A.bulkPre(present.concat([ab('2026-11-29', '자람', '주일 2부')]), T, 'sun', from)).includes('자람'), false);
  // 누름(A): 미리 눌린 것 → 뺌 → 내가 누름 · 안 눌린 것 → 내가 누름 → 해제
  const st = {};
  st['마루'] = A.bulkTap('마루', P, st); const s1 = st['마루'];
  st['마루'] = A.bulkTap('마루', P, st); const s2 = st['마루'];
  st['나무'] = A.bulkTap('나무', P, st); const s3 = st['나무'];
  sc.eq('(67) 누름 — 미리 눌린 분: 뺌 → 내가 누름 · 안 눌린 분: 내가 누름 → 해제', [s1, s2, s3, A.bulkTap('나무', P, st)], ['off', 'me', 'me', undefined]);
  sc.eq('(67) 미리 눌린 분은 그대로 고른 것(A — 저장됨) · 뺀 분은 아님', [A.bulkOn('가온', P, {}), A.bulkOn('사랑', P, { 사랑: 'off' }), A.bulkOn('나무', P, {})], [true, false, false]);
  sc.eq('(67) 문지르기 — 첫 알약과 같은 상태', [A.bulkSet('사랑', P, false), A.bulkSet('나무', P, false), A.bulkSet('사랑', P, true)], ['off', undefined, 'me']);
  const names = A.bulkNames(['차오', '나무', '가온 '], P, D);
  sc.eq('(67) 화면 명단 — 바탕 + 미리 눌린 분 + 이미 적힌 분 · 하나씩 · 가나다', names, ['가온', '나래', '나무', '라온', '마루', '바다', '보람', '사랑', '소담', '차오']);
  sc.eq('(67) 위 모음(C) — 이미 적힌 가온은 빼고 온 날 많은 순', A.bulkTop(names, P, D), ['마루', '바다', '사랑']);
  // 저장 계획
  const pl = A.bulkPlan(['마루', '가온', '마루', ' 차 오', '보람', ''], T, 'sun', present, absent, ['주일 1부']);
  sc.eq('(67) 저장 계획 — 이미 적힌 분(출석 · 결석) 빼고 · 같은 분 한 번 · 띄어쓰기 무시', [pl.rows.map(r => r.name + '|' + r.svc + '|' + r.date), pl.skip.map(x => x.name + (x.abs ? '결석' : '출석'))],
    [['마루|주일 오전|2026-12-06', '차 오|주일 오전|2026-12-06'], ['가온출석', '보람결석']]);
  const big = A.bulkPlan(Array.from({ length: 10000 }, (_, i) => '가' + i), T, 'date', [], [], []);
  sc.eq('(67) 한도 없음 — 10000줄도 over 아님 · 날짜만은 예배 칸 비움', [big.over, A.bulkPlan(['가1'], T, 'date', [], [], []).rows[0].svc, A.bulkPlan(['가1'], T, 'sun', [], [], []).over], [false, '', false]);
  sc.eq('(67) 같은 날 두 번 저장해도 두 줄이 안 생김 — 첫 저장 줄이 이미 출석이 된다',
    A.bulkPlan(['마루'], T, 'sun', present.concat([{ id: 'n1', date: T, name: '마루', svc: '주일 오전' }]), absent, []).rows.length, 0);
  // 되돌리기
  const V = [['출석ID', '날짜', '성도'], ['T1', T, '가'], ['T2', T, '나'], ['X', T, '다'], ['T3', T, '라'], ['T3', T, '라2'], ['T4', T, '마']];
  const U = A.bulkUndoRows(V, ['T1', 'T2', 'T3', 'T4', 'T9']);
  sc.eq('(67) 되돌리기 — 아래 줄부터 · 같은 ID 둘(T3) · 없는 ID 는 건드리지 않음', [U.rows, U.miss, U.over], [[7, 3, 2], 2, false]);
  sc.eq('(67) 되돌리기 상한 · 출석ID 칸 없음', [A.bulkUndoRows(V, Array.from({ length: 401 }, (_, i) => 'Z' + i)).over, A.bulkUndoRows([['날짜']], ['T1']).rows.length], [false, 0]);
}

// (68) 1206-E2 출석 빼기 — 회색 알약을 누르면 그 날 · 그 예배 출석 줄을 뺀다. 이 화면 꼴은 바로, 다른 길로 적은 줄은 묻고
{
  const T = '2026-12-06', L = [
    { id: 'a1', row: 2, date: T, name: '마루', svc: '주일 오전' },
    { id: 'a2', row: 3, date: T, name: '가 온', svc: '주일 2부', from: '설교 중', memo: '' },
    { id: 'a3', row: 4, date: T, name: '보람', svc: '주일 1부', role: '청년' },
    { id: 'a4', row: 5, date: T, name: '보람', svc: '수요예배' },
    { id: 'a5', row: 6, date: '2026-11-29', name: '마루', svc: '주일 오전' },
    { id: 'a6', row: 7, date: T, name: '마루', svc: '', abs: true },
    { id: '', row: 8, date: T, name: '하늘', svc: '' },
    { id: 'b1', row: 9, date: T, name: '다솜', svc: '주일 1부' }, { id: 'b2', row: 10, date: T, name: '다솜', svc: '주일 2부' }, { id: 'b3', row: 11, date: T, name: '다솜', svc: '주일 3부' }, { id: 'b4', row: 12, date: T, name: '다솜', svc: '주일 오전' }];
  const P = (n, k) => J(A.bulkDelPlan(L, n, T, k));
  sc.eq('(68) 이 화면 꼴(이름 · 날짜 · 예배만) — 바로 · 결석 줄 · 다른 날은 안 건드림', P('마루', 'sun'), { rows: [{ id: 'a1', row: 2, simple: true }], noid: false, detail: false, over: false });
  sc.eq('(68) 다른 길로 적은 줄(언제 왔나 · 구분) — 묻기 · 띄어쓰기 무시', [P('가온', 'sun').detail, P('보람', 'sun').detail, P('보람', 'sun').rows.map(r => r.id)], [true, true, ['a3']]);
  sc.eq('(68) 날짜만 = 그날 모든 예배 줄 · 예배 갈래가 다르면 안 건드림', [P('보람', 'date').rows.map(r => r.id), P('보람', 'wed').rows.map(r => r.id), P('보람', 'fri').rows.length], [['a3', 'a4'], ['a4'], 0]);
  sc.eq('(68) 출석ID 없는 줄 — noid(지우지 않음) · 한 분 4줄 — over', [P('하늘', 'date').noid, P('다솜', 'sun').over, P('다솜', 'sun').rows.length], [true, true, 4]);
  sc.eq('(68) 간단 판정 — 빈칸만인 칸은 간단', [A.bulkSimple({ name: '가', from: ' ', memo: '' }), A.bulkSimple({ name: '가', serve: '안내' }), A.BULK_DEL_MAX], [true, false, 3]);
  // (69) 1206-E4 빼기도 저장 때 한꺼번에
  const D = { 마루: { name: '마루', abs: false }, 보람: { name: '보람', abs: true } };
  sc.eq('(69) 이미 출석 누름 = 뺄 예정 · 다시 누르면 취소 · 결석은 풀림(1225-3) · 안 적힌 분은 예전 그대로',
    [A.bulkTap('마루', {}, {}, D), A.bulkTap('마루', {}, { 마루: 'del' }, D), A.bulkTap('보람', {}, {}, D), A.bulkTap('가온', {}, {}, D), A.bulkTap('가온', { 가온: {} }, {}, D)], ['del', undefined, 'rel', 'me', 'off']);
  const all = A.bulkDelAll(L, ['마루', '가온', '하늘', '다솜', '없는분', '마루'], T, 'sun');
  sc.eq('(69) 한꺼번에 — 한 분씩 판단 · 안 되는 분만 건너뜀 · 같은 분 한 번', [all.rows.map(r => r.name + r.id), all.skip.map(x => x.name + ':' + x.why), all.detail, all.over],
    [['마루a1', '가온a2'], ['하늘:noid', '다솜:over', '없는분:none'], ['가온'], false]);
  sc.eq('(69) 합쳐서 상한 넘으면 over', A.bulkDelAll(L, ['마루', '가온'], T, 'sun', 1).over, true);

  // (70) 1206-E6 없는 이름 추가 → 성도 탭 줄 · 부산 제외
  const PV = [['성도ID', '이름', '부르는 이름', '구분', '메모', '기도노트', 'BLOCK7 연락처', '상태', '예전 이름'], ['P1', '마루', '', '청년', '', '', '', '', ''], ['P2', '새봄', '', '', '', '', '', '삭제됨', '옛봄']];
  const kn = ['가온', '나래'];
  sc.eq('(70) 새 이름 판단 — 빈 글 · 아는 이름(띄어쓰기 무시) · 예전 이름 · 성도 탭에 있는 이름(숨긴 분도)은 새 이름이 아님',
    [A.bulkNewOk('  ', kn, {}, PV), A.bulkNewOk('가 온', kn, {}, PV), A.bulkNewOk('옛봄', kn, { 옛봄: '새봄' }, PV), A.bulkNewOk('새봄', kn, {}, PV), A.bulkNewOk('마 루', kn, {}, PV)], [null, null, null, null, null]);
  sc.eq('(70) 새 이름 — 다듬어 돌려줌 · 쉼표는 까닭', [A.bulkNewOk('  다 솜 ', kn, {}, PV), A.bulkNewOk('가,나', kn, {}, PV, n => (/[,，、]/.test(n) ? '한 분 이름만 적어 주세요(쉼표 없이)' : ''))], [{ name: '다 솜' }, { bad: '한 분 이름만 적어 주세요(쉼표 없이)' }]);
  const pp = A.bulkPeoplePlan(PV, ['가온', '다솜', '다 솜', '마루', '옛봄'], ['다솜', '마루', '옛봄'], 1000, 0.5);
  sc.eq('(70) 성도 탭 줄 — 새로 더한 분만 한 줄 · 이미 있는 이름(예전 이름 포함) · 같은 분 둘은 더하지 않음 · 열은 머리글 자리', [pp.names, pp.add.length, pp.add[0].slice(0, 3), pp.add[0].length, pp.head], [['다솜'], 1, [pp.add[0][0], '다솜', ''], 9, null]);
  sc.eq('(70) 성도 ID 는 P 로 시작', /^P/.test(pp.add[0][0]), true);
  sc.eq('(70) 더한 분이 아니면(미리 눌린 분 · 누른 분) 성도 탭을 건드리지 않음', A.bulkPeoplePlan(PV, ['가온', '나래'], [], 1, 0.1).add, []);
  const fp = A.bulkPeoplePlan([], ['다솜'], ['다솜'], 1, 0.1);
  sc.eq('(70) 빈 성도 탭 — 머리글부터', [fp.head && fp.head.cells.slice(0, 2), fp.add.length], [['성도ID', '이름'], 1]);
  let thr = ''; try { A.bulkPeoplePlan([['엉뚱']], ['다솜'], ['다솜'], 1, 0.1); } catch (e) { thr = e.message; }
  sc.eq('(70) 이름 머리글이 없으면 쓰지 않고 던짐', /머리글/.test(thr), true);
  const RL = { 가온: ['부산'], 나래: ['청년', '부산 '], 다솜: [], 마루: ['청년'] };
  sc.eq('(70) 부산 제외 — 구분에 부산이 든 분만 빠짐 · 비면 그대로', [A.bulkExcl(['가온', '나래', '다솜', '마루'], n => RL[n], '부산'), A.bulkExcl(['가온', '다솜'], n => RL[n], '')], [['다솜', '마루'], ['가온', '다솜']]);
}

// (71) 1207-3 부산 캠퍼스 출석부(섬김 로테이션이 적는 시트) — 읽기만 · 보기만. 지어낸 이름만
{
  const T = 46000.5;   // 날짜 값(2025-12 언저리) — 타임스탬프
  const ts = d => (Date.parse(d + 'T00:00:00Z') - Date.UTC(1899, 11, 30)) / 86400e3 + 0.5;
  const H = ['타임스탬프', '예배 날짜', '작성자', '예배 이름', '출석\n인원', '가온 ', '나래', '다솜', '특이 사항 (결석, 온라인 참석 등)', '라온', '나래'];
  const V = [H,
    [ts('2026-12-06'), '12. 6', 'ㅎ', '주일 2부 대예배', 2, 'O', '', 'O', '', '', ''],
    [ts('2026-12-06') - 0.1, '12. 6', 'ㅎ', '주일 2부 대예배', 1, 'O', '', '', '', '', ''],   // 같은 예배 앞 줄 — 늦게 적은 줄이 이김
    [ts('2026-12-05'), ts('2026-12-05') - 0.5, 'ㅎ', '금요 예배', 1, '', 'o', '', '온라인', 'O', 'O'],
    [ts('2026-11-30'), '11. 29', 'ㅎ', '라이프라인 예배', 1, '', '', '', '', 'O', ''],
    [ts('2026-11-21'), '11. 21', 'ㅎ', '특별예배', 1, 'O', '', '', '', '', ''],
    [ts('2026-11-21'), '11. 21', 'ㅎ', '수요 기도회', 1, 'O', '', '', '', '', ''],   // 모르는 예배 = 뺌(짐작 ✗)
    [ts('2026-11-21'), '', 'ㅎ', '주일 1부 대예배', 1, 'O', '', '', '', '', '']];      // 날짜 없음 = 뺌
  const L = A.bsAttParse(V);
  sc.eq('(71) 한 사람 · 한 예배 = 한 줄 · 늦게 적은 줄이 이김 · 이름 끝 빈칸 걷음 · 같은 이름 칸 둘은 첫 칸 · 모르는 예배 · 날짜 없음 뺌',
    L.map(a => [a.date, a.name, a.svc]).sort((x, y) => (x.join() < y.join() ? -1 : 1)),
    [['2026-11-21', '가온', '부산 특별예배'], ['2026-11-29', '라온', '부산 라이프라인'], ['2026-12-05', '나래', '부산 금요'], ['2026-12-05', '라온', '부산 금요'], ['2026-12-06', '가온', '부산 주일 2부'], ['2026-12-06', '다솜', '부산 주일 2부']]);
  sc.eq('(71) 보기만 표지(bs) · id 는 bs: 로 시작(출석 탭 id 와 안 겹침) · 결석 줄 아님 · 최근 것 먼저', [L.every(a => a.bs === true && /^bs:/.test(a.id) && !a.abs), L[0].date], [true, '2026-12-06']);
  sc.eq('(71) 예배 이름 → 부산 갈래', ['금요 예배', '주일 1부 대예배', '주일 2부 대예배', '라이프라인 예배', '특별예배', '수요'].map(A.bsSvcName), ['부산 금요', '부산 주일 1부', '부산 주일 2부', '부산 라이프라인', '부산 특별예배', '']);
  sc.eq('(71) 머리줄이 다르면(타임스탬프 · 예배 날짜 · 예배 이름) 아무것도 안 읽음 · 빈 값', [A.bsAttParse([['이름', '날짜'], [1, 2]]).length, A.bsAttParse(null).length, A.bsAttParse([]).length], [0, 0, 0]);
  sc.eq('(71) 섞인 목록에 넣어도 출석 셈에 들어감(attendOf) — 결석으로 안 셈', A.attendOf(L, '가온').length, 2);
  const UI = HTML.slice(HTML.indexOf('</script>', HTML.indexOf('<script id="care-core">')));
  sc.eq('(71) 화면: 시트 id 는 계정 rota/{uid}/gs/src 의 att(코드에 박지 않음) · 쓰기 없음 · 사람 페이지 · 한눈에만 합침 · 부산 줄은 누를 수 없는 줄',
    [/DB\.doc\('rota\/' \+ USER\.uid \+ '\/gs\/src'\)\.get\(\)/.test(UI), /function bsLoad[\s\S]{0,1500}?(\.set\(|\.update\(|method: 'POST'|method: 'PUT')/.test(UI), /const att = attendOf\(ATB\(\), n\)/.test(UI), /attend: ATBK\(\)/.test(UI), /a\.bs \? '<div class="tlx bsrow/.test(UI), /['"`][\w-]{40,46}['"`]/.test(UI.slice(UI.indexOf('function bsLoad'), UI.indexOf('function bsLoad') + 2000))],
    [true, false, true, true, true, false]);
}

// (72) 1207-3 ⑥ 출석 한꺼번에 — 예배 알약은 요일에 맞을 때만 · 머리 아이콘은 섬김 로테이션과 같은 그림
{
  const K = ['sun', 'll', 'fri', 'wed', 'date'];
  sc.eq('(72) 주일 오전 · 라이프라인 = 주일 · 금요 = 금 · 수요 = 수 · 날짜만 = 아무 날', [K.map(k => A.bulkDayOk('2026-12-06', k)), K.map(k => A.bulkDayOk('2026-12-04', k)), K.map(k => A.bulkDayOk('2026-12-09', k)), K.map(k => A.bulkDayOk('2026-12-08', k))],
    [[true, true, false, false, true], [false, false, true, false, true], [false, false, false, true, true], [false, false, false, false, true]]);
  // 1213 '1부 · 2부 · 3부' 알약 — 주일 오전 알약은 그대로 · 기존 '주일 N부' 값에 잇는다
  sc.eq('(72) 1213 알약 차례 — 1부 · 2부 · 3부 · 주일 오전 · 라이프라인 · 금요 · 수요 · 특별 · 날짜만', A.BULK_KINDS.map(x => x[0] + ':' + x[1]), ['sun1:1부', 'sun2:2부', 'sun3:3부', 'sun:주일 오전', 'll:라이프라인', 'fri:금요', 'wed:수요', 'special:특별', 'date:날짜만']);
  sc.eq('(72) 1213 부 알약은 주일에만', [['2026-12-06', true], ['2026-12-04', false], ['2026-12-09', false]].map(([d, v]) => ['sun1', 'sun2', 'sun3'].every(k => A.bulkDayOk(d, k) === v)), [true, true, true]);
  sc.eq('(72) 1213 처음 고를 예배는 그대로 주일 = 주일 오전', A.bulkKindOf('2026-12-06'), 'sun');
  {
    const T = (s, e) => ({ days: [0], s, e }), at = (h, m) => new Date(2026, 11, 6, h, m);   // 2026-12-06 = 일요일
    const O = { svc: ['부서 모임', '주일 1부', '주일 2부', '주일 3부', '주일 오전', '라이프라인'], svcTime: { '부서 모임': T('09:00', '15:00'), '주일 1부': T('08:00', '10:00'), '주일 2부': T('10:30', '12:30'), '주일 3부': T('13:00', '14:30'), '주일 오전': T('07:00', '09:00'), '라이프라인': T('15:30', '18:00') } };
    sc.eq('(72) 1213-2 지금 시간으로 열 알약 — 2부 시간 sun2 · 3부 sun3 · 라이프라인 ll · 시간 밖 ""',
      [at(11, 0), at(13, 30), at(16, 0), at(19, 0)].map(n => A.bulkNowKind(O, n)), ['sun2', 'sun3', 'll', '']);
    sc.eq('(72) 1213-2 부서 모임만 걸리면 "" · 주일 오전 이름이면 sun', [A.bulkNowKind({ svc: ['부서 모임'], svcTime: { '부서 모임': T('09:00', '15:00') } }, at(11, 0)), A.bulkNowKind({ svc: ['주일 오전'], svcTime: { '주일 오전': T('07:00', '09:00') } }, at(8, 0))], ['', 'sun']);
    sc.eq('(72) 1213-2 겹치면 앞 차례(부서 모임은 건너뜀)', A.bulkNowKind(O, at(9, 30)), 'sun1');
  }
  sc.eq('(72) 1213 적을 예배 이름 — 선택지의 기존 주일 N부 값 · 없으면 기본', [A.bulkSvcName('sun2', ['주일 1부', '주일2부', '라이프라인']), A.bulkSvcName('sun1', []), A.bulkSvcName('sun3', ['주일 1부'])], ['주일 2부', '주일 1부', '주일 3부']);
  sc.eq('(72) 1213 이미 적힌 것 — 그 부 + 주일 오전 · 다른 부 ✗ · 예배 칸 빈 줄은 그날 하루 · 주일 오전 알약은 전부',
    [['주일 2부', 'sun2'], ['주일 오전', 'sun2'], ['주일 1부', 'sun2'], ['주일 3부', 'sun2'], ['', 'sun2'], ['금요예배', 'sun2'], ['주일 1부', 'sun'], ['주일 3부', 'sun']].map(([s, k]) => A.bulkHit(s, k)),
    [true, true, false, false, true, false, true, true]);
  {
    const d = '2026-12-06', pr = [{ id: 'p1', date: d, name: '가온', svc: '주일 2부' }, { id: 'p2', date: d, name: '나래', svc: '주일 1부' }, { id: 'p3', date: d, name: '다솜', svc: '주일 오전' }];
    sc.eq('(72) 1213 이미 적힌 분 — 2부 알약은 2부 · 오전만(라벨 2부 · 오전)', Object.keys(A.bulkDone(pr, [], d, 'sun2')).sort().map(k => k + A.bulkDone(pr, [], d, 'sun2')[k].label), ['가온2부', '다솜오전']);
    const old = [['2026-11-29', '가온', '주일 2부'], ['2026-11-22', '가온', '주일 2부'], ['2026-11-29', '나래', '주일 1부'], ['2026-11-29', '다솜', '주일 오전']].map(([dt, n, s], i) => ({ id: 'o' + i, date: dt, name: n, svc: s }));
    const P2 = A.bulkPre(old, d, 'sun2', '2026-09-13');
    sc.eq('(72) 1213 지난번 · 자주 온 순 — 2부 기록만으로(오전 · 1부 제외)', Object.keys(P2).map(k => k + P2[k].n + '/' + P2[k].of), ['가온2/2']);
    sc.eq('(72) 1213 주일 오전 알약 셈은 그대로(1·2·3부·오전 전부)', Object.keys(A.bulkPre(old, d, 'sun', '2026-09-13')).sort(), ['가온', '나래', '다솜']);
    const pl = A.bulkPlan(['가온', '라온'], d, 'sun2', pr, [], ['주일 2부']);
    sc.eq('(72) 1213 저장 줄 — 기존 값 주일 2부 · 이미 적힌 분은 건너뜀', [pl.svc, pl.rows.map(r => r.name + r.svc), pl.skip.map(x => x.name)], ['주일 2부', ['라온주일 2부'], ['가온']]);
    sc.eq('(72) 1213 결석도 같은 예배 이름', A.bulkAbsPlan(['라온'], d, 'sun3', pr, [], []).rows.map(r => r.svc), ['주일 3부']);
  }
  sc.eq('(72) 처음 고르는 예배는 늘 요일에 맞음', ['2026-12-06', '2026-12-04', '2026-12-09', '2026-12-08'].every(d => A.bulkDayOk(d, A.bulkKindOf(d))), true);
  const UI = HTML.slice(HTML.indexOf('</script>', HTML.indexOf('<script id="care-core">')));
  sc.eq('(72) 화면: 안 맞는 알약 흐림 · 누르면 막고 토스트 · 아이콘 = 체크 + 가로줄 두 벌',
    [/bulkDayOk\(L\.d, x\.k\) \? '' : ' class="off"'/.test(UI), /a === 'bkkind' && v !== L\.k && !bulkDayOk\(L\.d, v\)\) \{[^\n]*toast\(/.test(UI), /bulk: '<svg viewBox="0 0 24 24"><path d="M3\.6 7\.3l2\.3 2\.3 4\.3-4\.5"\/><path d="M13\.8 7\.6h6\.6"\/>/.test(UI)], [true, true, true]);
}

// (73) 1212 사람 페이지 전화 · 문자 — 셀 inside 가 둔 번호(cellbook phones)를 읽기만 · 이름이 꼭 같을 때만. 지어낸 이름 · 번호만
{
  const PH = { m1: { n: '가온', c: '청년1', p: '010-0000-0001', at: 1 }, m2: { n: '나래', c: '청년2', p: '010-0000-0002', at: 2 },
    m3: { n: '가온', c: '청년1', p: '010 0000 0001', at: 5 }, m4: { n: '가온', c: '여장년1', p: '+82 10-0000-0009', at: 3 }, m5: { n: '다온', c: '', p: '' }, m6: null };
  sc.eq('(73) 이름이 꼭 같은 번호만 · 같은 번호는 한 번 · 늦게 둔 것 먼저 · 띄어쓰기 무시', A.phoneFind(PH, '가 온').map(e => e.tel), ['01000000001', '+821000000009']);
  sc.eq('(73) 이름 · 셀 이름 · 번호 글은 그대로', A.phoneFind(PH, '나래'), [{ n: '나래', c: '청년2', p: '010-0000-0002', tel: '01000000002' }]);
  sc.eq('(73) 번호가 비었거나 이름이 다르면(짐작 ✗) · 자료가 없으면 빈 목록', [A.phoneFind(PH, '다온'), A.phoneFind(PH, '라온'), A.phoneFind(null, '가온'), A.phoneFind(PH, '')], [[], [], [], []]);
  sc.eq('(73) 전화 걸 글 — 숫자(앞의 + 만) · 너무 짧으면 빈 글', [A.phoneTel('010-0000-0001'), A.phoneTel('+82 10 0000 0009'), A.phoneTel('12'), A.phoneTel(null)], ['01000000001', '+821000000009', '', '']);
  const UI = HTML.slice(HTML.indexOf('</script>', HTML.indexOf('<script id="care-core">')));
  sc.eq('(73) 화면: 연필 오른쪽 수화기 · 번호는 읽기만(쓰기 없음) · 이 앱 어디에도 저장하지 않음 · tel / sms 링크',
    [/class="pe-ph" data-act="pcall"/.test(UI), /async function phoneLoad[\s\S]{0,600}?(\.set\(|\.update\(|localStorage|save\()/.test(UI), /href="tel:/.test(UI) && /href="sms:/.test(UI)], [true, false, true]);
}

// (74) 1212 출석 한꺼번에 — 초성 찾기 · 결석 저장 계획 · 미리 눌러 두지 않음 · 손짓 규칙 · 출석 탭 이름 가나다순
{
  sc.eq('(74) 초성 찾기 — 띄어쓰기 무시 · 가운데 든 것 · 글자 + 초성 섞기 · 한글 아닌 것은 글자 그대로',
    [A.nameHit('김은지', 'ㄱㅇㅈ'), A.nameHit('김은지', 'ㅇㅈ'), A.nameHit('김은지', '김ㅇ'), A.nameHit('김은지', 'ㄴㅇ'), A.nameHit('김 은지', '김은 ㅈ'), A.nameHit('가온', '가온'), A.nameHit('가온', '가ㅇ'), A.nameHit('가온', 'ㅗ'), A.nameHit('Ann', 'an'), A.nameHit('가온', '')],
    [true, true, true, false, true, true, true, false, true, true]);
  sc.eq('(74) 쌍자음 찾기는 쌍자음 초성만 · 단자음은 쌍자음에 안 걸림', [A.nameHit('꿈나무', 'ㄲ'), A.nameHit('꿈나무', 'ㄱ'), A.nameHit('가온', 'ㄲ')], [true, false, false]);
  const pres = [{ name: '가온', date: '2026-12-06', svc: '주일 2부' }], abss = [{ name: '나래', date: '2026-12-06', svc: '주일 1부', abs: true }];
  const R = A.bulkAbsPlan(['가온', '나래', '다솜', '다솜 ', '라온'], '2026-12-06', 'sun', pres, abss, []);
  sc.eq('(74) 결석 계획 — 이미 적힌 분(출석 · 결석)은 빼고 · 같은 분 두 번 ✗ · 예배는 출석과 같은 이름', [R.rows.map(r => r.name), R.skip.map(x => x.name + ':' + !!x.abs), R.rows.map(r => r.svc)], [['다솜', '라온'], ['가온:false', '나래:true'], ['주일 오전', '주일 오전']]);
  const R2 = A.bulkAbsPlan(['가온'], '2026-12-06', 'date', [{ name: '가온', date: '2026-12-06', svc: '주일 2부' }], [], []);
  sc.eq('(74) 날짜만 결석 — 그날 같은 분 출석이 있으면 막음(예배 칸 비면 그날 하루)', [R2.rows.length, R2.skip.map(x => x.name)], [0, ['가온']]);
  const UI = HTML.slice(HTML.indexOf('</script>', HTML.indexOf('<script id="care-core">')));
  sc.eq('(74) 화면: 미리 눌러 두지 않음(bulkTap 에 빈 pre) · 전체 선택 네모 · 접기는 이 기기에만 · 알약 touch-action:pan-y · 길게 누름 0.45초 · 우클릭 결석 · 찾기는 nameHit',
    [/L\.st\[k\] = bulkTap\(k, \{\}, L\.st, c\.done, L\.seatIn\)/.test(UI), /data-act="bkall"/.test(UI), /save\(\{ \[key \|\| 'bulkDnFold'\]: shut \}\)/.test(UI), /\.bkp\{[^}]*touch-action:pan-y/.test(HTML), /const BK_HOLD = 450/.test(UI), /document\.addEventListener\('contextmenu'[\s\S]{0,400}bkAbsToggle/.test(UI), /nameHit\(n, L\.q\)/.test(UI), /CFG_FIELDS[^;]*bulkDnFold/.test(UI)],
    [true, true, true, true, true, true, true, false]);
  sc.eq('(74) 1220 위 모음 정렬 글자버튼 — 자주 온 순 ↔ ㄱㄴㄷ순, 이 기기에만',
    [/data-act="bksort"/.test(UI), /bulkSortAbc\(\) \? 'ㄱㄴㄷ순' : '자주 온 순'/.test(UI), /top\.sort\(\(a, b\) => a\.localeCompare\(b, 'ko'\)\)/.test(UI), /CFG_FIELDS[^;]*bulkSort/.test(UI)],
    [true, true, true, false]);
  sc.eq('(74) 1220-2 빈 화면 수정(rest0 선언 분리) · 전부 출석 네모 오른쪽 인원 앞 · 맵포인터 자리 국한 · 머리글 유지(topAll)',
    [/const rest0 = shown\.filter/.test(UI), /전부 출석<button class="bkall"/.test(UI), /data-act="bkseatonly"/.test(UI), /bkSeatLimit\(L, c, bulkTop/.test(UI), /if \(topAll\.length\)/.test(UI)],
    [true, true, true, true, true]);
  sc.eq('(75) 1220-3 자리 보기 — 연필 자리 = 출석 한꺼번에 · 돋보기 칸 · 빈 블록 누르면 자리 고른 채 한꺼번에 · 맵포인터 작게(× 아래)',
    [/\['seatbulk', '출석 한꺼번에', 'bulk'\]/.test(UI), /data-act="seatq"/.test(UI), /class="svb[^"]*" data-act="seatblk"/.test(UI), /L\.seatF = \[key\]; L\.seatIn = norm\(seat\)/.test(UI), /class="svpin" data-act="seatmap"/.test(UI), /\['seatmap', '자리 배치 고치기', 'pen'\]/.test(UI)],
    [true, true, true, true, true, false]);
  sc.eq('(75) 1220-4 출석 한꺼번에 — 작은 글 = 가장 최근 출석 MM/DD(앞 부 온 분은 오늘) · 오늘- 필터(이 기기에만) · 글자버튼 부산- 출석▲ 자주▲',
    [(() => { const r = A.bulkPre([{ name: '가온', date: '2026-12-06', svc: '주일 2부' }, { name: '가온', date: '2026-12-13', svc: '주일 2부' }], '2026-12-20', 'sun2', '2026-11-01'); return r['가온'] && r['가온'].last; })() === '2026-12-13', /bkMD\(pv \? L\.d : p && p\.last\)/.test(UI), /data-act="bktod"/.test(UI), /부산<i class="bkdash"><\/i><\/button>/.test(UI), />출석▲<\/button>/.test(UI), />자주▲<\/button>/.test(UI), A.CFG_FIELDS.includes('bulkTodayOut'), /p\.n \+ '\/' \+ p\.of/.test(UI)],
    [true, true, true, true, true, true, false, false]);
  sc.eq('(75) 1220-6 출석 한꺼번에 — 자리 고르면 머리 한 줄(bkCompact) · 칩 끌어 순서(attOptChange · attrOrderPlan · 길게 0.45초) · 약도 손잡이(bkhdl) · 열릴 때 칩 가운데로(bkSeatCenter)',
    [/function bkCompact\(L\)/.test(UI), /bkCompactHead\(L, t\)/.test(UI), /BKD\.t = setTimeout\([\s\S]{0,400}\}, 450\)/.test(UI), /attrOrderPlan\(o\.seat, order\)/.test(UI), /class="bkhdl" data-act="bkseatmap"/.test(UI), /render\(\); bkSeatCenter\(seat\)/.test(UI), /bulkTodayOut|bulkSeatMap/.test(UI)],
    [true, true, true, true, true, true, true]);
  sc.eq('(75) 1220-6 초성 검색 — 출석 사람 찾기(srchPeople)도 · 성도 초성 레일(prailHtml · 시안 C 부드럽게 · 저장 ✗)',
    [A.srchPeople(['김가온', '이나래', '김다솜'], 'ㄱㄱㅇ').map(x => x.name), A.srchPeople(['김가온', '이나래', '김다솜'], '김ㄷ').map(x => x.name), /function prailHtml/.test(UI), /id="prail"/.test(UI), !/Math\.exp\(-d \* d\)/.test(UI), /prailHtml\(P, \(S\.pASort/.test(UI), /prailHtml\(P, S\.pSort === 'name'\)/.test(UI)],
    [['김가온'], ['김다솜'], true, true, true, true, true]);
  sc.eq('(75) 1220-7 약도 높이 손잡이 — 최소 높이 아래까지 올려 놓으면 약도가 닫힘(끄는 동안 30px 까지 따라옴) · 끌지 않은 긴 누름은 보통 누름',
    [/BKMH\.raw < BK_MAP_MIN\) \{[^}]*bulkAct\('bkseatmap', '', null\)/.test(UI), /Math\.max\(30, Math\.min\(bkMapMax\(\), BKMH\.raw\)\)/.test(UI), /if \(!on \|\| same\) return; BKD\.at = Date\.now\(\)/.test(UI)],
    [true, true, true]);
  sc.eq('(75) 1220-8 약도 손잡이 — 잡는 자리 112 × 38(막대보다 훨씬 넓게) · 6px 만 당겨도 열림 · touch-action:none',
    [/\.bkhdl\{[^}]*width:112px;height:38px[^}]*touch-action:none/.test(HTML), /e\.clientY - BKH\.y < 6/.test(UI)], [true, true]);
  sc.eq('(75) 1220-9 세 줄 ↔ 한 줄 모션(bkMorph · 아래가 미끄러짐 · 모션 줄이기 제외) · 찾기에서 고른 칩 음파(bkRipple · .bkp.rip) · 칩 끌 때 글자 선택 막기(selectstart · user-select)',
    [/function bkMorph\(L, h0\)/.test(UI), /was !== cmp && h0 != null && !RM\.matches\) queueMicrotask\(\(\) => bkMorph/.test(UI), /L\.rip = k;/.test(UI), /function bkRipple\(L, k\)/.test(UI), /\.bkp\.rip::before/.test(HTML), /addEventListener\('selectstart', e => \{ if \(BKD\.el\) e\.preventDefault/.test(UI), /\.bkseat button,\.bkseat\{-webkit-user-select:none/.test(HTML)],
    [true, true, true, true, true, true, true]);
  sc.eq('(74) 1213-3 쓸기 — 이미 적힌 출석도 뺄 예정 켜고 풀기 · 결석으로 적힌 분 · 결석 브러시는 제외 · 건너뛰던 done 검사 없음',
    [/function bkBrushSet[\s\S]{0,200}d\.abs \|\| B\.mode !== 'me'/.test(UI), /bulkTap\(k, \{\}, L\.st, c\.done\); BK\.brush = \{ L, mode: 'me', v: c\.done\[k\] \? L\.st\[k\] !== 'del'/.test(UI), /!\(c\.done\[k\] && c\.done\[k\]\.abs\) && Math\.abs/.test(UI), /if \(B\.seen\.has\(k\)\) return;/.test(UI), /\(c\.done\[k\] && !\(c\.done\[k\]\.abs && L\.st\[k\]\)\)\) return;/.test(UI)],
    [true, true, true, true, true]);
  sc.eq('(74) 1213-4 찾기 결과에서 고르면 찾기 칸 자동 초기화 — 누르기 · 없는 이름 추가 · 체크 방향 쓸기, 커서는 찾기 칸에',
    [/const clr = \(L\.st\[k\] === 'me' \|\| L\.st\[k\] === 'mv'\) && bkClearQ\(L\); render\(\); if \(clr\) bkFocusQ\(\);/.test(UI), /L\.st\[k\] = 'me'; L\.rip = k; bkDirty\(L\); const clr = bkClearQ\(L\);/.test(UI), /B\.mode === 'me' && B\.v && bkClearQ\(B\.L\)/.test(UI), /function bkClearQ\(L\) \{ if \(!L\.q\) return false; L\.q = ''; return true; \}/.test(UI)],
    [true, true, true, true]);
  sc.eq('(74) 1213-9 찾기 결과 · \'+ 추가\' 첫 누름에 자판을 안 내림 — TAP_PICK 에 bktap · bkadd, 뗄 때 칸을 안 풂, 쓸기 · 길게 누름이 선 누름은 click 을 안 보냄',
    [/const TAP_PICK = [^\n]*\[data-act="bktap"\],\[data-act="bkadd"\]/.test(UI), /if \(BK\.brush\) return;[^\n]*\n\s*TP\.eat = Date\.now\(\); b\.click\(\);/.test(UI), /if \(b\.dataset\.act !== 'abpick' && b\.dataset\.act !== 'bktap' && b\.dataset\.act !== 'bkadd' && b\.dataset\.act !== 'seatqx'\) \{ const ae/.test(UI)],
    [true, true, true]);
  sc.eq('(74) 1213-10 자리 배치도 — 배치 단추(bkseatmap · aria-expanded) · 블록이 bkseat 액션 · 높이 핸들(touch-action:none · 포인터 잡기 · 두 번 누르면 처음) · 이 기기에만(CFG_FIELDS ✗)',
    [/class="bkdt">[^\n]*class="bkmapgo" data-act="bkseatmap" aria-label="MAP" aria-expanded="[^\n]*IC\.mappin/.test(UI) && !/>배치<\/button>/.test(UI), /class="bkb[^\n]*data-act="bkseat" data-v="/.test(UI), /\.bkmaph\{[^}]*touch-action:none/.test(HTML) && /setPointerCapture/.test(UI) && /e\.timeStamp - BKMH\.last < 350/.test(UI),
      /save\(\{ bulkSeatMapH: h \}\)/.test(UI) && /save\(\{ bulkSeatMap: !open \}\)/.test(UI), !/CFG_FIELDS\s*=[^;]*bulkSeatMap/.test(UI), /c\.d \? c\.d \+ '명' : ''[^\n]*'체크 ' \+ c\.m/.test(UI), /\.bkmapbox\{overflow-y:auto/.test(HTML)],
    [true, true, true, true, true, true, true]);
  sc.eq('(74) 1213-11 MAP 핀 — 날짜 줄 우측 핀 · 입력창 두 곳은 핀만(글자 없음) · 맵에서 고르면 알약 줄 가운데로 부드럽게 · 자리 알약은 네모(예배 알약은 둥글게)',
    [/mappin: '<svg[^\n]*fill-rule="evenodd"/.test(UI), (UI.match(/data-act="seatmap" aria-label="MAP">' \+ IC\.mappin \+ '<\/button>/g) || []).length === 2, /\.bkdt \.bkmapgo\{position:absolute/.test(HTML), /function bkMapOn\(L\)/.test(UI) && /bkMapOn\(L\) \? '<button class="bkmapgo"/.test(UI),
      /const fromMap = !!\(b && b\.closest && b\.closest\('\.bkb'\)\); render\(\);\s*\n\s*if \(fromMap\) bkSeatCenter\(v\)/.test(UI), /row\.scrollTo\(\{ left:[^\n]*behavior: RM\.matches \? 'auto' : 'smooth'/.test(UI), /\.bksvc\.bkseat button\{border-radius:10px\}/.test(HTML), /\.bksvc button\{flex:none;padding:6px 12px;border-radius:999px/.test(HTML)],
    [true, true, true, true, true, true, true, true]);
  {
    const d = '2026-12-06', r = (id, date, name, svc, abs) => ({ id, date, name, svc, abs });
    const pr = [r('a', d, '가온', '주일 1부'), r('b', d, '가온', '주일 2부'), r('c', d, '나래', '주일 1부'), r('d', d, '다솜', '주일 2부'), r('e', d, '라온', '주일 오전'), r('f', '2026-11-29', '마루', '주일 1부'), r('g', d, '바다', '금요예배'), r('h', d, '아라', '주일 1부', true)];
    const f = k => { const o = A.bulkPrev(pr, d, k); return Object.keys(o).sort().map(x => x + ':' + o[x].label); };
    sc.eq('(74) 1213-5 앞 부 참석자 — 2부는 1부만 · 3부는 1·2부 합쳐 표시', [f('sun2'), f('sun3')], [['가온:1부', '나래:1부'], ['가온:1·2부', '나래:1부', '다솜:2부']]);
    sc.eq('(74) 1213-5 앞 부 — 오전 · 다른 날 · 금요 · 결석 제외 · 1부 · 오전 · 그 밖은 빈 객체', [f('sun1'), f('sun'), f('fri'), f('wed'), f('date'), Object.keys(A.bulkPrev(pr, '2026-12-13', 'sun2')).length], [[], [], [], [], [], 0]);
    sc.eq('(75) 1220-6 라이프라인 — 그날 앞 예배(1·2·3부 + 주일 오전)에 온 분을 앞 예배 묶음으로', f('ll'), ['가온:1·2부', '나래:1부', '다솜:2부', '라온:오전']);
    sc.eq('(74) 1213-5 화면: 접힌 묶음 제목 · 이 기기에만 · 검색 중 접지 않음 · 명단에 prev 포함',
      [/'오늘 앞 예배'\) \+ '에 오신 분/.test(UI), /bkprevfold/.test(UI), /bulkPrevFold/.test(UI), /CFG_FIELDS[^;]*bulkPrevFold/.test(UI), /const prevFold = nameKey\(L\.q\) \? \[\]/.test(UI), /bulkNames\(base, Object\.assign\(\{\}, prev, pre\), done\)/.test(UI)],
      [true, true, true, false, true, true]);
  }
  sc.eq('(74) 1213-6 요즘 안 보이는 분 접기 — 접히면 목록 줄을 아예 안 그림 · 머리 선택자는 .h-sec.qhd',
    [/saved\(\)\.quietFold \? '' : '<div class="qbody">' \+ quiet\.map/.test(UI), /querySelector\('\.h-sec\.qhd'\)/.test(UI)],
    [true, true]);
  sc.eq('(74) 1213-7 출석 위로 — 새로 체크한 분도 위로(쓸기 중 제외) · 명단 밖 체크한 분도 명단에',
    [/!BK\.brush && \(L\.st\[nameKey\(n\)\] === 'me'/.test(UI), /dnNew \? '체크 · 이미 적힌 분'/.test(UI), /const extra = Object\.keys\(L\.st\)/.test(UI)],
    [true, true, true]);
  {
    const sp = [{ name: '가온', date: '2026-12-13', svc: '주일 2부', seat: ' 앞자리 ' }, { name: '나래', date: '2026-12-13', svc: '주일 2부' }], sab = [{ name: '다솜', date: '2026-12-13', svc: '주일 2부', abs: true, seat: '뒷자리' }];
    const dn = A.bulkDone(sp, sab, '2026-12-13', 'sun'), P1 = A.bulkPlan(['라온', '마루'], '2026-12-13', 'sun', [], [], [], undefined, { 라온: '앞자리' }), P2 = A.bulkPlan(['라온'], '2026-12-13', 'sun', [], [], []);
    sc.eq('(74) 1213-8 자리 — bulkDone 이 자리를 돌려줌(결석은 빈 자리) · bulkPlan 은 seatOf 가 있으면 자리를 붙이고 없으면 빈 자리',
      [dn['가온'].seat, dn['나래'].seat, dn['다솜'].seat, P1.rows.map(r => r.seat), P2.rows.map(r => r.seat)], ['앞자리', '', '', ['앞자리', ''], ['']]);
    sc.eq('(74) 1213-8 자리만 적힌 줄은 simple · 언제 왔나 · 메모는 detail', [A.bulkSimple({ seat: '앞자리' }), A.bulkSimple({ seat: '앞자리', memo: '글' }), A.bulkSimple({ from: '집' })], [true, false, false]);
    sc.eq('(74) 1213-8 화면: 자리 줄 · bkseat · 검색 중 거르지 않음 · 결석에는 자리 안 붙음 · 저장에 seatOf',
      [/class="bksvc bkseat"/.test(UI), /a === 'bkseat'/.test(UI), /const sf = !nameKey\(L\.q\) && L\.seatF/.test(UI), /L\.seatOf\[k\] = L\.seatIn/.test(UI), /bulkPlan\(R\.picked\.concat\(mv, rme\), R\.d, R\.k, pres, abss, list, undefined, R\.seatOf, mv, rme\)/.test(UI), /svc: r\.svc, seat: r\.seat/.test(UI)],
      [true, true, true, true, true, true]);
  }
  {   // (75) 1213-12 이미 다른 자리로 적힌 분 — 고른 자리로 옮김(mv)
    const D2 = { 마루: { name: '마루', abs: false, seat: '앞자리' }, 보람: { name: '보람', abs: true, seat: '' }, 나무: { name: '나무', abs: false, seat: '' } };
    const cyc = (k, seat) => { const o = []; let s = {}; for (let i = 0; i < 3; i++) { const v = A.bulkTap(k, {}, s, D2, seat); o.push(v); s = v ? { [k]: v } : {}; } return o; };
    sc.eq('(75) 순환 — 다른 자리를 골랐으면 del → mv → 없음 · 자리 없음 · 같은 자리 · 자리 비던 분은 del → 없음(자리를 골랐으면 mv)',
      [cyc('마루', '뒷자리'), cyc('마루', ''), cyc('마루', ' 앞자리 '), A.bulkTap('나무', {}, { 나무: 'del' }, D2, '앞자리'), A.bulkTap('보람', {}, {}, D2, '뒷자리')],
      [['del', 'mv', undefined], ['del', undefined, 'del'], ['del', undefined, 'del'], 'mv', 'rel']);
    const pr = [{ id: 'a1', date: '2026-12-13', name: '마루', svc: '주일 2부', seat: '앞자리' }, { id: 'a2', date: '2026-12-13', name: '나래', svc: '주일 2부' }];
    const P = A.bulkPlan(['마루', '나래', '라온'], '2026-12-13', 'sun', pr, [], [], undefined, { 마루: '뒷자리', 라온: '앞자리' }, ['마루']);
    const P0 = A.bulkPlan(['마루'], '2026-12-13', 'sun', pr, [], [], undefined, { 마루: '뒷자리' });
    sc.eq('(75) bulkPlan — mv 분은 이미 적혀 있어도 새 자리 줄 · 아닌 분은 그대로 건너뜀', [P.rows.map(r => r.name + ':' + r.seat), P.skip.map(x => x.name), P0.rows.length], [['마루:뒷자리', '라온:앞자리'], ['나래'], 0]);
    sc.eq('(75) 화면: 누름이 seatIn 을 넘기고 mv 때 seatOf 고정 · 자리 셈 · 저장 단추',
      [/L\.seatOf\[k\] = L\.seatIn; \} else if \(c\.done\[k\]\)/.test(UI), /L\.st\[k\] !== 'mv'\) at\(nameKey\(d\.seat\)\)\.d\+\+/.test(UI), /dl = bulkDelAll\(pres, R\.del\.concat\(mv\)/.test(UI), /\.bkp\.me\{/.test(HTML)],
      [true, true, true, true]);
    sc.eq('(76) 1213-13 자리 거르기 — 옮길 분은 새 자리 기준(bkSeatNow) · 거르기가 그것을 씀',
      [/function bkSeatNow\(L, k, d\) \{ return d && !d\.abs && L\.st\[k\] === 'mv' && L\.seatOf && L\.seatOf\[k\] \? L\.seatOf\[k\] : d && d\.seat; \}/.test(UI), /sf\.has\(nameKey\(bkSeatNow\(L, k, d\)\)\)/.test(UI)],
      [true, true]);
  }
  sc.eq('(77) 출석 한꺼번에 — 아래로 끌기는 머리줄에서만 · 왼쪽 가장자리 밀기와 맵 높이 조절 유지',
    [/head = e\.target\.closest\('\.ph-head'\)/.test(UI),
      /const mode = t\.clientX <= 24 \? 'x' : \(head \|\| \(\(!top \|\| top\.type !== 'bulk'\) && el\.scrollTop <= 0\)\) && !e\.target\.closest\('\.sugg,\[data-noswipe\]'\) \? \(nav \? 'hy' : 'y'\)/.test(UI),
      /\.bkmaph\{[^}]*touch-action:none/.test(HTML)],
    [true, true, true]);
  sc.eq('(77) 출석 한꺼번에 — 자리 옮김만 있어도 저장 버튼 활성화',
    /data-act="bksave"' \+ \(lab \? '' : ' disabled'\)/.test(UI), true);
  sc.eq('(74) 출석 탭 — 예배 줄 머리줄: 이름 글자 버튼(출석 한꺼번에) · 인원 · 비교 · 꺾은선 · 꺾쇠 · 자리 보기 핀 · 접으면 소속 알약',
    [/<button class="asv-t" data-act="asvbulk" data-v="' \+ sv \+ '"/.test(UI) && /<button class="asv-fb" data-act="asvfold"/.test(UI) && /class="asv-m" data-act="seatsee"/.test(UI),
      /\.asv-g\{display:grid;grid-template-rows:0fr/.test(HTML) && /\.asv\[data-open="1"\] \.asv-pg/.test(HTML) && /prefers-reduced-motion:reduce\)\{\.asv-g/.test(HTML),
      /if \(a === 'asvbulk'\) \{[^}]*seatBulkOpen\(/.test(HTML) && /if \(a === 'asvfold'\)/.test(HTML)],
    [true, true, true]);
  sc.eq('(74) 출석 탭 — 예배 묶음 안 출석 · 결석을 가른 뒤 각각 ㄱㄴㄷ 순', [/attByName/.test(UI) && /filter\(a => !a\.abs\)\.sort\(attByName\), ab = g\.items\.filter\(a => a\.abs\)\.sort\(attByName\)/.test(UI)], [true]);
}

// ── (78) 1221-1 보관 기준 앞 분은 찾기 · 후보에서 빼기 · 자리 보기 × · 자리 이름 맨 위 · 초성 레일 시안 C (이름은 지어낸 것) ──
{
  const UI = HTML.slice(HTML.indexOf('</script>', HTML.indexOf('<script id="care-core">')));
  const people = { '한새벽': { archivedOnly: false }, '두메': { archivedOnly: true }, '여울': { archivedOnly: true }, '(이름 없음)': { archivedOnly: true } };
  const rows = [{ name: '여울', date: '2026-03-01' }, { name: '들녘', date: '2024-05-01' }, { name: '마루', date: '2024-02-01' }, { name: '마루', date: '2025-07-01', abs: true }, { name: '두 메', date: '2024-12-30' }];
  const k = A.archKeys(people, rows, '2025-01-01');
  sc.eq('(78) archKeys — 심방 보관뿐 + 기준 앞 출석뿐인 분만 · 기준 뒤 줄(결석 포함)이 있으면 지금 분 · 띄어쓰기 무시', [...k].sort(), ['두메', '들녘'].sort());
  sc.eq('(78) 보관 안 함(빈 기준) — 출석은 모두 지금 · 심방 archivedOnly 뿐인 분만', [...A.archKeys(people, rows, '')].sort(), []);
  sc.eq('(78) 없는 인자도 깨지지 않음', [A.archKeys(null, null, '2025-01-01').size, A.archKeys({}, [null, { name: '' }], '2025-01-01').size], [0, 0]);
  sc.eq('(78) 앱 — 찾기 · 후보(attNames · 심방 이름 후보 · @ 후보 · 연결 후보)는 보관된 분을 빼고, 아는 이름 판단은 attNamesAll',
    [/function attNames\(\) \{ return attNamesAll\(\)\.filter\(n => !isArch\(n\)\); \}/.test(UI), /allCands\(\)\.filter\(c => !have\.has\(nameKey\(c\.name\)\) && !isArch\(c\.name\)/.test(UI), /isGone\(n\) \|\| isArch\(n\)/.test(UI), /allCands\(\)\.filter\(c => !isArch\(c\.name\) && nameKey/.test(UI), /function knownNames\(\) \{ return attNamesAll\(\)/.test(UI), /srchPeople\(attNames\(\)/.test(UI)],
    [true, true, true, true, true, true]);
  sc.eq('(78) 1221-3 성도 → 출석 명단(peopleAttList)도 보관된 분을 뺀다', /isGone\(a\.name\) \|\| isArch\(a\.name\)\) return; seen\.add\(k\);/.test(UI), true);
  sc.eq('(78) 설정 · 목록 · 개인 페이지에 \'보관 기록 함께 보기\' 가 없다', [/보관 기록 함께 보기<\/span>/.test(UI), /data-act="arch"/.test(UI)], [false, false]);
  sc.eq('(78) 자리 보기 — 찾기 칸 × (seatqx · 자판 유지 TAP_PICK) · 자리 이름은 카드 맨 위',
    [/data-act="seatqx" aria-label="찾기 지우기"/.test(UI), /if \(a === 'seatqx'\)/.test(UI), /const TAP_PICK = [^\n]*\[data-act="seatqx"\]/.test(UI), /\.svb \.in\{[^}]*justify-content:flex-start/.test(HTML)],
    [true, true, true, true]);
  sc.eq('(78) 초성 레일 시안 C — 레일 24px · 글자 12.5px · 확대 · 밀기 없음 · 큰 글자 불투명 36px · 서서히만',
    [/#prail\{[^}]*width:24px/.test(HTML), /#prail span\{font-size:12\.5px[^}]*\}/.test(HTML) && !/#prail span\{[^}]*transform/.test(HTML), /#prbub\{[^}]*background:#2c1c13;color:#f6ecdc[^}]*font-size:36px[^}]*transition:opacity \.22s ease\}/.test(HTML), !/x\.style\.transform = 'translateX/.test(UI)],
    [true, true, true, true]);
  sc.eq('(78) 칩을 길게 누르는 순간부터 글자 선택 막기(holdNoSel · touch-callout)', [/BKD\.was = [^\n]*\n\s*holdNoSel\(true\);/.test(UI), /body\.bkdrag \*\{[^}]*-webkit-touch-callout:none/.test(HTML)], [true, true]);
}

// ── (79) 1221-2 결석 보고 — 나누기 · 카톡 글 · 보고에서 빼기(성도 탭) · 기준값 (이름은 모두 지어낸 것) ──
{
  const UI = HTML.slice(HTML.indexOf('</script>', HTML.indexOf('<script id="care-core">')));
  const D = '2026-12-20', r = (name, date, svc) => ({ name, date, svc: svc || '주일 2부' });
  const present = [r('가온', '2026-12-13'), r('가온', '2026-12-06'), r('가온', '2026-11-29'), r('나래', '2026-11-22'), r('나래', '2026-11-29'),
    r('다솜', '2026-12-13'), r('다솜', '2026-12-06'), r('다솜', D, '주일 3부'), r('라온', '2026-12-13'), r('마루', '2026-12-13'), r('마루', '2026-12-06'), r('마루', D),
    r('바다', '2026-08-02'), r('바다', '2026-08-09'), r('새봄', '2026-12-06'), r('새봄', '2026-11-29'), r('아라', '2026-12-13'), r('아라', '2026-12-06'), r('자람', D),
    r('차오름', '2026-10-04'), r('차오름', '2026-10-11'), r('차오름', D), r('하늘', '2026-12-13'), r('하늘', '2026-12-06'), r('별', '2026-12-13'), r('별', '2026-12-06'),
    r('옛날', '2026-12-13'), r('옛날', '2026-12-06'), r('누리', '2026-12-13'), r('누리', D)];
  const extra = [{ name: '하늘', date: D, svc: '부산 주일 2부' }], absent = [{ name: '별', date: D, svc: '주일 2부', abs: true, why: '출장' }];
  const out = A.repOutParse([['성도ID', '이름', '구분', '보고 제외', '제외 이유', '제외 메모', '제외 기한', '제외한 날'], ['P1', '새봄', '', '모든 예배', '군대', '1월부터', '', '2026-12-13'], ['P2', '아라', '', '주일 1부', '분당 캠퍼스', '', '', ''], ['P3', '누리', '', '모든 예배', '유학', '', '2027-08-31', ''], ['P4', '지남', '', '모든 예배', '이사', '', '2026-12-01', ''], ['P5', '빈칸', '', '', '이사', '', '', '']]);
  sc.eq('(79) repOutParse — 보고 제외 칸이 찬 줄만 · 날짜 꼴', [Object.keys(out).sort(), out['새봄'].why, out['누리'].until, out['새봄'].row], [['누리', '새봄', '아라', '지남'].sort(), '군대', '2027-08-31', 2]);
  sc.eq('(79) repOutOn — 모든 예배 · 그 예배만 · 기한 지나면 풀림', [A.repOutOn(out['새봄'], '주일 3부', D), A.repOutOn(out['아라'], '주일 2부', D), A.repOutOn(out['아라'], '주일1부', D), A.repOutOn(out['지남'], '주일 2부', D), A.repOutOn(null, '주일 2부', D)], [true, false, true, false, false]);
  const dept = { 가온: '장년부', 별: '장년부', 마루: '장년부', 나래: '청년부', 아라: '청년부', 자람: '청년부' };
  const m = A.repModel({ present, extra, absent, date: D, k: 'sun2', svc: '주일 2부', cfg: { v: 2, min: 2, who: 'svc' }, out, visits: { 차오름: ['2026-11-15'] }, dept: n => dept[n] || '', arch: new Set(['옛날']) });   // 1221-4 기본은 1번 · 어느 예배든 — 여기서는 1221-2 기준(2번 · 이 예배)
  const nm = a => a.map(x => x.name);
  sc.eq('(79) repModel — 오늘 안 보인 분 · 몇 주째 · 다른 예배(부산 포함) · 뺀 분 · 다시 오신 분', [nm(m.today), nm(m.long), m.long[0].w, nm(m.other), nm(m.excl), nm(m.back)], [['가온', '별', '아라'], ['나래'], 3, ['다솜', '하늘'], ['새봄'], ['누리']]);
  sc.eq('(79) repModel — 8주 중 2번 미만 · 12주 넘음 · 보관된 분은 빠짐 · 결석 사유', [nm(m.today.concat(m.long)).some(n => ['라온', '바다', '옛날'].includes(n)), m.today.find(x => x.name === '별').why, m.today.find(x => x.name === '별').abs], [false, '출장', true]);
  sc.eq('(79) repModel — 인원 · 지난번 · 부서별 · 처음 · 오랜만 · 심방 뒤 · 심방 살펴볼 분', [m.cnt.n, m.cnt.prev, m.cnt.prevDate, J(m.depts), nm(m.nw), J(m.ret), nm(m.care), J(m.need)],
    [4, 9, '2026-12-13', { 장년부: 1, 청년부: 1, '': 2 }, ['자람'], [{ name: '차오름', dept: '', w: 10 }], ['차오름'], [{ name: '나래', w: 3 }]]);
  const o = { order: ['장년부', '청년부'], label: '주일 2부', today: D };
  sc.eq('(79) repText — 목록형(기본) · HB 예시 꼴: 부서별 오늘 안 보인 분 + 몇 주째', A.repText(m, o),
    '[12/20 주일 2부 출석 보고]\n순출석 4명 (지난번 9명보다 5명 적음. *순출석: 예배 여러 번 드려도 1명으로 셈)\n장년부 1 · 청년부 1 · 그 밖 2\n2부 4 · 3부 1\n\n오늘 안 보인 분\n· 장년부: 가온, 별\n· 청년부: 아라\n\n몇 주째 안 보인 분\n· 청년부: 나래(3주)\n\n반가운 소식\n· 처음 오신 분: 자람(청년부)\n· 오랜만에 오신 분: 차오름(10주 만)');
  sc.eq('(79) repText — 문장형 · 결석 사유 글 켬 · 이번에만 뺀 분 · 뺀 분 수', A.repText(m, Object.assign({ fmt: 'sent', on: { cnt: false, dept: false, nw: false, ret: false, why: true, outn: true }, drop: new Set(['가온']) }, o)),
    '[12/20 주일 2부 출석 보고]\n\n오늘 주일 2부에 장년부 별(출장) 님, 청년부 아라 님이 안 보였고, 나래(3주) 님은 안 보인 지 몇 주 되었습니다.\n\n(보고에서 뺀 분 2명)');
  sc.eq('(79) repText — 다른 날이면 날짜 · 모두 오셨으면 한 줄 · 심방 소식 켬', [A.repText(m, Object.assign({}, o, { today: '2026-12-21' })).split('\n')[5], A.repText(Object.assign({}, m, { today: [], long: [] }), o).split('\n')[5], A.repText(m, Object.assign({}, o, { on: { care: true, need: true } })).split('\n').slice(-3)],
    ['12/20 안 보인 분', '안 보인 분이 없습니다.', ['· 심방 뒤 다시 나오신 분: 차오름', '', '심방 살펴볼 분: 나래(3주째)']]);
  const c = A.repCfg({ win: 99, min: 0, near: 3, far: 2, gap: 'x', fmt: 'sent', on: { why: true, cnt: 'yes' } });
  sc.eq('(79) repCfg — 범위 밖 · 틀린 값은 기본값 · 몇 주째는 오늘 기준보다 커야', [c.win, c.min, c.near, c.far, c.gap, c.fmt, c.on.why, c.on.cnt, c.on.care], [8, 1, 3, 12, 4, 'sent', true, true, false]);
  const V = [['성도ID', '이름', '구분'], ['P1', '새봄', '청년부']];
  const p1 = A.repOutPlan(V, { name: '새봄', scope: '모든 예배', why: '군대', memo: '', until: '2028-10-31', since: D }, 1, 0.5);
  sc.eq('(79) repOutPlan — 칸이 없으면 오른쪽 끝에 머리글만 · 그분 줄 칸만', [J(p1.head), J(p1.set.map(x => [x.row, x.col, x.value])), p1.add.length],
    [{ col: 3, cells: ['보고 제외', '제외 이유', '제외 메모', '제외 기한', '제외한 날'] }, [[2, 3, '모든 예배'], [2, 4, '군대'], [2, 6, '2028-10-31'], [2, 7, D]], 0]);
  const p2 = A.repOutPlan(V, { name: '새 사람', scope: '주일 2부', why: '이사' }, 1, 0.5), p3 = A.repOutPlan(V, { name: '새봄', clear: true }), p4 = A.repOutPlan([V[0].concat(A.REP_COLS), ['P1', '새봄', '', '모든 예배', '군대', '', '', '']], { name: '새봄', clear: true });
  sc.eq('(79) repOutPlan — 줄이 없는 분은 새 줄 · 칸 없는 탭에 다시 넣기는 아무것도 안 씀 · 다시 넣기는 찬 칸만 비움', [p2.add.length && p2.add[0][1], p2.add[0][3], p3.head, p3.set.length, J(p4.set.map(x => [x.col, x.value]))], ['새 사람', '주일 2부', null, 0, [[3, ''], [4, '']]]);
  sc.eq('(79) 앱 — 출석 한꺼번에 머리 왼쪽 단추 · 겹 화면 셋 · 빼는 이유 칩은 출석 선택지(길게 눌러 끌기 · 더하기 그대로) · 이유는 성도 탭 한 길(peopleWrite)',
    [/lhead\('출석 한꺼번에', L, \['aropen', '안 오신 분 · 카톡 보고', 'chat'\]\)/.test(UI), /absrep: lAbsRep, absout: lAbsOut, abscfg: lAbsCfg/.test(UI), /L\.type === 'absout'\) return \{ opts: ATTO/.test(UI), /attFieldHtml\(L, 'why', true\)/.test(UI), /\['why', '빼는 이유'\]/.test(HTML), /await peopleWrite\(v => repOutPlan\(v, e, Date\.now\(\)\)\)/.test(UI), /DATA\.repout = repOutParse\(V\('성도'\)\)/.test(UI), /omenuHtml\(L\)/.test(UI.slice(UI.indexOf('function lAbsOut')))],
    [true, true, true, true, true, true, true, true]);
  sc.eq('(79) 앱 — 이번에만 빼기는 저장 안 함(L.drop) · 기준은 계정 absRep · 이유 칩 길게 누를 때 글자 선택 막기', [/L\.drop\[v\] = !L\.drop\[v\]/.test(UI), /saveCfg\(\{ absRep:/.test(UI), /holdNoSel\(true\);   \/\/ 1221-2/.test(UI), /holdNoSel\(false\); \}/.test(UI)], [true, true, true, true]);
  // (80) 1221-9 — 보고에서 빼기 오류 · 여럿 고르기 · 칸막이
  sc.eq('(80) 앱 — 보고에서 빼기는 닫기 모션 없이 바로 빼고 연다(닫힘 모션이 새 창을 닫던 오류) · 결석 사유 단추 순서 보고에서 먼저',
    [/a === 'arwout'\) \{ if \(L\.type === 'abswhy' && dataOk\(true\)\) \{ const n = L\.name; S\.layers\.pop\(\); arOut\(n\)/.test(UI), HTML.indexOf('data-act="arwout">보고에서 빼기') < HTML.indexOf('data-act="arwdrop">'), /\.arwcard\{[^}]*border-radius:16px/.test(HTML)], [true, true, true]);
  sc.eq('(80) 앱 — 여럿 고르기 중 + 단추 숨김 · 끌다 되돌아가면 벗어난 줄은 원래대로(st.orig) · 칸막이 ‖ 는 이 기기(roleDiv) · 더보기 뒤 · 없음은 맨 끝',
    [/S\.view === 'people' && S\.psel \? '' : f/.test(UI), /st\.orig\[j\]/.test(UI), /save\(\{ roleDiv:/.test(UI), /act="rmore"/.test(UI), /shown\.indexOf\(NONE\) >= 0 \? rb\(NONE\)/.test(UI)], [true, true, true, true, true]);
  sc.eq('(80) 1223 소속 알약 더보기 — 앞 5개만 · 고른 것은 항상 · 펼치면 줄바꿈',
    [/vis0\.slice\(0, 5\)/.test(UI), /rtabs' \+ \(more \? ' wrap'/.test(UI), /\.rtabs\.wrap\{flex-wrap:wrap/.test(HTML)], [true, true, true]);
  // (81) 1221-10 — 결석 사유 B안 · 부서(싱글즈 · 초등 이하) · 그 외 주일오전 · 레일 당기기 끝내기
  sc.eq('(81) 앱 — 결석 사유 세 카드(arwcard) · 칸막이 여럿 주기 창 · 부서 규칙 · 레일 멈춤 · 목록 잡으면 당기기 놓음',
    [/class="arwcard act arwwhy"/.test(UI), /roleDivChips\(list, f\.roles\) \+ plusHtml\(L, 'roles', '소속 · 역할', false, true\) \+ '<\/div><\/div>'/.test(UI), /REP_DEPT_OK = x => \/부\$\/\.test\(x\) \|\| \/\^\(싱글즈\|초등 \?이하\)\$\//.test(UI), /PR\.n > 80/.test(UI), /\['touchstart', 'wheel'\]\.forEach/.test(UI)], [true, true, true, true, true]);
  sc.eq('(81) 카톡 글 — 1 · 2 · 3부가 있으면 부 밖 주일 오전은 그 외 주일오전', [/'그 외 주일오전'/.test(HTML)], [true]);
}

// ── (82) 1223-2 초성 레일 — 손 자리 비율 = 명단 전체의 같은 비율 자리(초성 첫 분으로만 뛰던 계단 없앰 · HB 12/23) ──
{
  const UI = HTML.slice(HTML.indexOf('</script>', HTML.indexOf('<script id="care-core">')));
  const T = [100, 140, 180, 260, 300], R = (f, t, mx) => { const o = A.prRatio(f, t, mx); return [o.y, o.i]; };
  sc.eq('(82) prRatio — 0 = 첫 분 · 1 = 끝 분 · 가운데는 같은 비율 자리 · 그 자리의 분', [R(0, T, 1000), R(1, T, 1000), R(0.5, T, 1000), R(0.25, T, 1000), R(0.75, T, 1000)],
    [[100, 0], [300, 4], [200, 2], [150, 1], [250, 2]]);
  sc.eq('(82) prRatio — 손을 조금 움직이면 조금만(계단 없음) · 비율이 늘면 자리도 늘기만', [Math.round((A.prRatio(0.51, T, 1000).y - A.prRatio(0.5, T, 1000).y) * 100) / 100,
    [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1].map(f => A.prRatio(f, T, 1000).y).every((y, j, a) => !j || y > a[j - 1])], [2, true]);
  sc.eq('(82) prRatio — 스크롤 없는 짧은 명단(max 0)도 끝 비율에서 처음 · 끝 분 · 끝 줄까지 못 내려가면 맨 아래까지만',
    [R(0, T, 0), R(1, T, 0), R(1, T, 220), R(0.5, T, 220), R(0, [-30, 10], 500)], [[0, 0], [0, 4], [220, 4], [160, 2], [0, 0]]);
  sc.eq('(82) prRatio — 빈 명단 · 범위 밖 비율', [R(0.5, [], 100), R(-1, T, 1000), R(2, T, 1000), R(0.5, [50], 1000)], [[0, -1], [100, 0], [300, 4], [50, 0]]);
  sc.eq('(82) 앱 — prJump 는 prRatio 로(초성 첫 분 고르기 prPick 없음) · 말풍선은 그 자리 분 초성 · 손가락 잡기 · 레일 터치 막기 그대로 · 여럿 고르기 줄(.psr)도',
    [/prRatio\(f, rows\.tops/.test(UI), !/function prPick|prPick\(/.test(UI), /const k = bkCho\(rows\.names\[pk\.i\]\)/.test(UI), /rail\.setPointerCapture\(e\.pointerId\)/.test(UI), /#prail\{[^}]*touch-action:none/.test(HTML), /#results \.psr\[data-v\]/.test(UI.slice(UI.indexOf('function prRows'))), /PR\.down = true; PR\.rows = null;/.test(UI)],
    [true, true, true, true, true, true, true]);
}

// ── (83) 1223-3 보고문 — 응답 탭 오른쪽 끝 '보고문' 열 · 긴 글 · 줄바꿈 · 열 없는 옛 시트는 그대로 (HB 12/23) ──
{
  const J = x => JSON.parse(JSON.stringify(x));
  const H = ['Timestamp', '심방 날짜', '성도 이름', '구분', '전화 / 만남', '내용', '태그', '액션', '대화 깊이', '기록ID', '출처', '심방일', '수정', '확인', '보관', '보고문'];
  const hm = A.headerMap(H).map, H0 = H.slice(0, 15), hm0 = A.headerMap(H0).map;
  const row = ['', '12/20', '가온', '', '식사', '이야기', '', '', '중간', 'C1', '앱', '2026-12-20', '', '', '', '첫 줄\n둘째 줄'];
  sc.eq("(83) 열 이름 '보고문' · 머리글로 찾는다", [A.REPORT_COL, hm['@보고문']], ['보고문', 15]);
  const v = A.rowToVisit(row, hm, {});
  sc.eq('(83) 읽기 — 줄바꿈 그대로 · 이름 · 내용 칸은 그대로', J([v.report, v.names, v.text]), ['첫 줄\n둘째 줄', ['가온'], '이야기']);
  const old = A.rowToVisit(row.slice(0, 15), hm0, {});
  sc.eq('(83) 열이 없는 옛 시트 — 빈 글 · 나머지 그대로', J([old.report, old.names, old.text]), ['', ['가온'], '이야기']);
  sc.eq('(83) 빈 칸 — 빈 글', A.rowToVisit(row.slice(0, 15).concat(['']), hm, {}).report, '');
  const r = A.recordFromVisit(v);
  sc.eq('(83) 고치기 꼴 — report 글', r.report, '첫 줄\n둘째 줄');
  sc.eq('(83) 새 기록 틀은 빈 보고문', A.blankRecord('2026-12-23').report, '');
  sc.eq('(83) 안 바꾸면 칸이 하나도 안 바뀐다', A.editPatch(H, hm, row, r, 0).cells.length, 0);
  sc.eq('(83) 열이 없는 옛 시트에서 빈 보고문이면 아무것도 안 바뀌고 lost 도 없다', [A.editPatch(H0, hm0, row.slice(0, 15), A.recordFromVisit(old), 0).cells.length, A.editPatch(H0, hm0, row.slice(0, 15), A.recordFromVisit(old), 0).lost], [0, []]);
  r.report = '바뀐 글\n\n셋째 줄';
  sc.eq('(83) 바꾸면 그 칸만 · 줄바꿈 보존', J(A.editPatch(H, hm, row, r, 0).cells.filter(c => c.k !== '@수정').map(c => [c.k, c.value])), [['@보고문', '바뀐 글\n\n셋째 줄']]);
  r.report = '';
  sc.eq('(83) 지우면 빈 칸으로', J(A.editPatch(H, hm, row, r, 0).cells.filter(c => c.k !== '@수정').map(c => [c.k, c.value])), [['@보고문', '']]);
  const base = Object.assign(A.blankRecord('2026-12-23'), { name: '가온', text: '이야기' });
  const nr = A.newRowValues(H, hm, Object.assign({}, base, { report: '보고\r\n내용 ' }), 'C2', 0);
  sc.eq('(83) 새 줄 — 보고문 칸에(\\r 걷고 앞뒤 공백 정리)', [nr.row[15], nr.lost], ['보고\n내용', []]);
  const nb = A.newRowValues(H, hm, base, 'C3', 0);
  sc.eq('(83) 새 줄 — 보고문이 비면 칸은 비고 lost 도 없다', [nb.row[15], nb.lost], ['', []]);
  const n0 = A.newRowValues(H0, hm0, base, 'C4', 0);
  sc.eq('(83) 열 없는 시트 + 빈 보고문 — 예전과 같다(lost 없음)', n0.lost, []);
  const n1 = A.newRowValues(H0, hm0, Object.assign({}, base, { report: '글' }), 'C5', 0);
  sc.eq('(83) 열 없는 시트에 보고문을 쓰면 lost 로 알림(앱이 먼저 열을 더한다)', n1.lost, ['@보고문']);
  const long = 'ㄱ'.repeat(3000) + '\n' + 'ㄴ'.repeat(3000);
  sc.eq('(83) 긴 보고문도 그대로 저장', A.newRowValues(H, hm, Object.assign({}, base, { report: long }), 'C6', 0).row[15], long);
  sc.eq('(83) 앱 — 입력 칸은 맨 아래(다음 질문 뒤) · 상세 보기는 rptSecHtml · 열은 쓸 때만 더함',
    [/qnF \+ rptF \+ '<\/div>'/.test(HTML), /'<\/div>' \+ ttF \+ longF \+ qnF \+ rptF;/.test(HTML), /h \+= rptSecHtml\(v\);/.test(HTML), /if \(longText\(rec\.report\)\) need\.push\(REPORT_COL\)/.test(HTML)], [true, true, true, true]);
}

// ── (84) 1223-4 보고문 — 결과 열람(기록 상세)에서 접기 · 펴기 · 바로 적기 · 그 자리에서 고치기 (HB 12/23) ──
{
  sc.eq('(84) 보고문 섹션 — 있을 때 3줄 접기 · 펴기/접기 · 고치기, 없을 때 + 적기',
    [/function rptSecHtml\(v\)/.test(HTML), /-webkit-line-clamp:3/.test(HTML), /rptLong\(rep\)/.test(HTML), /\(op \? '접기' : '펴기'\)/.test(HTML), /data-act="rptedit" data-v="' \+ dv \+ '">고치기</.test(HTML), /\+ 적기</.test(HTML), /h \+= rptSecHtml\(v\)/.test(HTML)], [true, true, true, true, true, true, true]);
  sc.eq('(84) 3줄 이하 짧은 글은 접기 단추 없음 — 줄 수 · 길이 기준 · 실제 높이로 한 번 더(rptFit)',
    [/function rptLong\(t\) \{ return t\.split\('\\n'\)\.length > 3 \|\| t\.length > 60; \}/.test(HTML), /function rptFit\(\)/.test(HTML), /rptFit\(\);   \/\/ 1223-4/.test(HTML)], [true, true, true]);
  sc.eq('(84) 저장 — writeEdit 한 길(바뀐 칸만) · 실패하면 편집 상태와 글을 지키고 되돌리기 줄',
    [/if \(a === 'rptsave'\)/.test(HTML), /const rec = recordFromVisit\(vv\); rec\.report = text;/.test(HTML), /const r = await writeEdit\(vv, rec\); if \(r\.cancel\) return;/.test(HTML), /쓰던 글은 그대로 있습니다'\); \}\n/.test(HTML), /undoEdit\(r\.id, r\.cells\)/.test(HTML)], [true, true, true, true, true]);
  sc.eq('(84) 취소 — 편집 상태와 초안을 버리고 원래 글로 · 쓰는 동안 초안은 화면 메모리에',
    [/if \(a === 'rptcancel'\) \{ S\.rptEd = null; S\.rptDraft = ''; render\(\); return; \}/.test(HTML), /e\.target\.id === 'rptText'\) S\.rptDraft = e\.target\.value/.test(HTML)], [true, true]);
  const H = ['Timestamp', '심방 날짜', '성도 이름', '구분', '전화 / 만남', '내용', '태그', '액션', '대화 깊이', '기록ID', '출처', '심방일', '수정', '확인', '보관', '보고문'];
  const hm = A.headerMap(H).map, row = ['', '12/20', '가온', '', '식사', '이야기', '', '', '중간', 'C1', '앱', '2026-12-20', '', '', '', ''];
  const v = A.rowToVisit(row, hm, {}), r = A.recordFromVisit(v); r.report = '처음 적은 글\n둘째 줄';
  const ks = x => JSON.parse(JSON.stringify(x.cells.filter(c => c.k !== '@수정').map(c => [c.k, c.value])));
  sc.eq('(84) 미작성에서 적으면 보고문 칸 하나만', ks(A.editPatch(H, hm, row, r, 0)), [['@보고문', '처음 적은 글\n둘째 줄']]);
  const row2 = row.slice(); row2[15] = '처음 적은 글\n둘째 줄'; const r2 = A.recordFromVisit(A.rowToVisit(row2, hm, {})); r2.report = '';
  sc.eq('(84) 고친 글을 비우면 빈 칸(미작성으로 돌아감)', ks(A.editPatch(H, hm, row2, r2, 0)), [['@보고문', '']]);
  r2.report = '처음 적은 글\n둘째 줄';
  sc.eq('(84) 취소와 같은 글이면 아무 칸도 안 바뀐다', A.editPatch(H, hm, row2, r2, 0).cells.length, 0);
}

// ── (85) 1225-1 '특별' 예배 종류 — 출석 한꺼번에 알약(아무 날) (HB 12/25 "여기 \"특별\" 이라는 예배 종류 추가해줘") ──
{
  sc.eq('(85) 알약 차례 — 수요 다음 특별, 날짜만 앞', A.BULK_KINDS.map(x => x[1]), ['1부', '2부', '3부', '주일 오전', '라이프라인', '금요', '수요', '특별', '날짜만']);
  sc.eq('(85) 특별은 아무 요일이나 고를 수 있다', ['2026-12-25', '2026-12-27', '2026-12-28'].map(d => A.bulkDayOk(d, 'special')), [true, true, true]);
  sc.eq('(85) 시트 예배 칸에는 특별 그대로 · 갈래도 특별', [A.bulkSvcName('special', []), A.svcKind('특별'), A.svcKind('특별예배'), A.repSvcLabel('특별'), A.flowSvcOf('special'), A.flowAutoK('특별')], ['특별', 'special', 'special', '특별', '특별', 'special']);
  sc.eq('(85) 이미 출석 대조 — 특별 기록만 특별로 침', [A.bulkHit('특별', 'special'), A.bulkHit('금요예배', 'special'), A.bulkHit('특별', 'fri')], [true, false, false]);
}

// ── (86) 1225-2 출석 한꺼번에 한도 없음 — 연합예배 134명도 한 번에 (HB 12/25 사진) ──
{
  sc.eq('(86) 한도 없음 — 134명도, 명단 전체도 한 번에', [A.BULK_MAX, 134 > A.BULK_MAX, 10000 > A.BULK_MAX], [Infinity, false, false]);
}

// ── (87) 1225-3 예배 목록 하나로 — 출석했어요 = 출석 한꺼번에 (HB 12/25 "이 두 목록이 같은 목록이 아닌가? 같아야 하는데" · 한꺼번에에는 줄임말) ──
{
  const L0 = ['주일 1부', '주일 2부', '주일 3부', '라이프라인', '수요예배', '금요예배', '개인 기도', '예배팀 모임', '데코'], V = [['칸', '값']].concat(L0.map(v => ['예배 · 모임', v]));
  const o = A.attOptsUse(A.attOptsParse(V), []), full = ['주일 1부', '주일 2부', '주일 3부', '주일 오전', '라이프라인', '수요예배', '금요예배', '특별', '개인 기도', '예배팀 모임', '데코'];
  sc.eq('(87) 옛 탭 — 한꺼번에에만 있던 주일 오전 · 특별을 끼워 한 목록으로', J(o.svc), full);
  sc.eq('(87) 한꺼번에 알약 = 같은 차례 · 줄임말 · 맨 끝 날짜만', J(A.bulkKinds(o.svc).map(x => x.short)), ['1부', '2부', '3부', '오전', '라이프라인', '수요', '금요', '특별', '기도', '예배팀', '데코', '날짜만']);
  sc.eq('(87) 시트에 적는 이름은 언제나 본래 이름', J(A.bulkKinds(o.svc).map(x => A.bulkFull(x.k, o.svc))), full.concat(['날짜만']));
  const back = A.attOptsParse(A.attOptsRows(Object.assign({}, o, { svc: o.svc.filter(v => v !== '특별') })));
  sc.eq('(87) 다시 쓴 탭에는 합침 줄 — HB 가 지운 특별이 되살아나지 않음 · 옛 판은 모르는 줄로 넘김', [A.attOptsUse(back, []).svc.includes('특별'), back.svcJoin], [false, 1]);
  sc.eq('(87) 나중에 더한 것도 저절로 줄임 · 같아지면 본래 이름 · 남는 글이 없으면 그대로', [J(A.bulkKinds(['새벽예배', '새벽 모임', '청년부 모임', '모임']).map(x => x.short)), A.svcAbbr('송구영신예배'), A.svcAbbr('예배 모임')], [['새벽예배', '새벽 모임', '청년부', '모임', '날짜만'], '송구영신', '예배 모임']);
  sc.eq('(87) 같은 갈래가 둘이면 으뜸만 갈래를 맡고 나머지는 제 이름 — 둘 다 보인다', J(A.bulkKinds(['금요제자예배', '금요예배']).map(x => x.k + '|' + x.full)), ['x:금요제자예배|금요제자예배', 'fri|금요예배', 'date|날짜만']);
  { const S2 = ['금요예배', '금요제자예배'], R = [{ id: 'a', name: '가온', date: '2026-12-25', svc: '금요예배' }, { id: 'b', name: '가온', date: '2026-12-25', svc: '금요제자예배' }, { id: 'c', name: '나래', date: '2026-12-25', svc: '금요제자예배' }], F = A.bulkApart(R, 'fri', S2);
    sc.eq('(87) 제 알약이 따로 있는 예배 줄은 으뜸 알약의 이미 적힘 · 빼기에 안 듦(Codex #1586) · 알약이 하나면 예전처럼 묶음', [Object.keys(A.bulkDone(F, [], '2026-12-25', 'fri')), A.bulkDelAll(F, ['가온'], '2026-12-25', 'fri').rows.map(x => x.id), A.bulkApart(R, 'fri', ['금요예배']).length, A.bulkApart(R, 'x:금요제자예배', S2).length], [['가온'], ['a'], 3, 3]); }
  sc.eq('(87) 새 갈래 셈 — 아무 날 · 제 이름 기록만(예배 칸 빈 줄은 그날 하루)', [A.bulkDayOk('2026-12-28', 'x:데코'), A.bulkHit('데코', 'x:데코'), A.bulkHit('개인 기도', 'x:데코'), A.bulkHit('', 'x:데코'), A.bulkSvcName('x:예배팀 모임', [])], [true, true, false, true, '예배팀 모임']);
  sc.eq('(87) 옛 기록 셈 그대로 — 주일 오전은 1 · 2 · 3부를 묶음 · 목록에서 뺀 예배로는 안 엶', [A.bulkHit('주일 2부', 'sun'), A.bulkHit('주일 오전', 'sun2'), A.bulkHit('주일 1부', 'sun2'), A.bulkHave('fri', ['주일 1부']), A.bulkHave('sun1', ['주일 1부'])], [true, true, false, 'date', 'sun1']);
  sc.eq('(87) 출석했어요 — 합친 둘을 저절로 고르지 않음(시간 없는 첫 알약은 예전 그대로)', A.svcPick({ svc: ['주일 오전', '특별', '데코'], svcTime: {} }, new Date(2026, 11, 28, 9)), '데코');
}

// ── (88) 1225-3 적힌 결석을 누르면 풀림 (HB 12/25 "이거 불편해. 결석 칩 누르면 풀리게 해") ──
{
  const T = '2026-12-25', ab = [{ id: 'B1', row: 5, name: '보람', date: T, svc: '금요예배', abs: true, why: '' }, { id: 'B2', row: 6, name: '자람', date: T, svc: '금요예배', abs: true, why: '출장' }], D = A.bulkDone([], ab, T, 'fri');
  let st = {}; const seq = []; for (let i = 0; i < 4; i++) { st.보람 = A.bulkTap('보람', {}, st, D); seq.push(st.보람); }
  sc.eq('(88) 결석 → 풀림 → 출석 → 풀림 …', seq, ['rel', 'relme', 'rel', 'relme']);
  const r = A.bulkRelAll(ab, ['보람', '자람', '하늘'], T, 'fri');
  sc.eq('(90) 자판이 떠 있어도 자리 알약 · 이미 적힌 분 머리 · 접기 첫 누름이 먹는다(TAP_PICK) · 켜졌지만 마지막이 아닌 자리는 먼저 마지막 선택으로(한 번 더 누르면 꺼짐)',
    [/const TAP_PICK = [^\n]*\[data-act="bkseat"\],\[data-act="bkdnfold"\],\[data-act="bkprevfold"\],\[data-act="bkall"\]/.test(HTML),
     /if \(at >= 0 && v !== '' && L\.seatIn && nameKey\(L\.seatIn\) !== k\) \{ L\.seatIn = v; render\(\);/.test(HTML)], [true, true]);
  { const mk = (d, s, n, abs) => ({ name: n, date: d, svc: s, abs: !!abs });
    const L = [mk('2026-12-30', '수요예배', '가'), mk('2026-12-30', '수요예배', '나'), mk('2026-12-30', '수요 예배', '다'), mk('2026-12-23', '수요예배', '가'), mk('2026-12-23', '수요예배', '나'), mk('2026-12-23', '수요예배', '라', true), mk('2026-12-16', '수요예배', '가'), mk('2026-12-30', '금요예배', '가')];
    sc.eq('(92) 예배 최근 세 회차 — 같은 예배 이름 · 결석 줄 ✗ · 지난주 비교', [J(A.svcTrend(L, '2026-12-30', '수요예배')), J(A.svcTrend(L, '2026-12-30', '금요예배')), A.svcTrend(L, 'x', '수요예배')], [{ pts: [1, 2, 3], diff: 1 }, { pts: [null, null, 1], diff: null }, null]);
    sc.eq('(92) 이름 후보 초성 · 같은 이름 맨 앞 · 이름 상자 기본 접힘 · 어떻게 접기 · 소속 더보기 · 약도 손잡이 · 지난주 비교 삼각형',
      [/hit = attNames\(\)\.filter\(n => nameHit\(n, q\)\)/.test(HTML),
       /function ngFolded\(L\) \{ return !L && saved\(\)\.ngFold !== false; \}/.test(HTML),
       /function hwFoldHtml\(/.test(HTML) && /a === 'hwfold'/.test(HTML) && /a === 'rmoreb'/.test(HTML),
       /\.bkmaph::before/.test(HTML) && /BKMH\.dbl/.test(HTML),
       /function trendDelta\(/.test(HTML) && /function trendSvg\(/.test(HTML) && /\.dl\.up\{color:var\(--done\)\}/.test(HTML) && /\.dl\.dn\{color:var\(--abs\)\}/.test(HTML)], [true, true, true, true, true]); }
  sc.eq('(94) 머리줄 질서 — 이름 아래 글자 · 그래프 · 핀 · 꺾쇠는 요일 열 날짜 · 인원과 같은 크기(10.5px) · 색(--tx3), 순서 이름 · 인원 · 변화 · 그래프 ··· 핀 · 꺾쇠, 요일 열에 지난주 같은 요일 비교',
    [/\.asv-c\{[^}]*font-size:10\.5px[^}]*color:var\(--tx3\)/.test(HTML), /\.drail small\{display:block;font-size:10\.5px[^}]*color:var\(--tx3\)/.test(HTML),
     /<span class="asv-c">' \+ pr\.length \+ trendDelta\(tr\) \+ '<\/span>' \+ trendSvg\(tr\) \+ '<span class="asv-sp"><\/span><\/button><button class="asv-m"[^>]*>[^<]*' \+ IC\.mappin \+ '<\/button><button class="asv-x"/.test(HTML),
     /dayDelta = prevC \? '<small>' \+ trendDelta\(\{ diff: cnt - prevC \}\)/.test(HTML)], [true, true, true, true]);
  { const mk = (d, s) => ({ name: 'x', date: d, svc: s }), L = [mk('2026-12-30', '수'), mk('2026-12-23', '수'), mk('2026-12-02', '수')];
    sc.eq('(95) 꺾은선 N회차 — 오늘이 맨 끝 · 기록 없는 주는 null · 지난주 비교는 끝에서 둘째', [J(A.svcTrend(L, '2026-12-30', '수', 5)), J(A.svcTrend(L, '2026-12-30', '수').pts)], [{ pts: [1, null, null, 1, 1], diff: 0 }, [null, 1, 1]]);
    const flat = A.trendScale([100, 99]), steep = A.trendScale([100, 90]);
    sc.eq('(95) 세로 범위 최소 폭 — 1명 변화는 평평 · 10명 변화는 가득 · 가운데 맞춤', [Math.round((flat.hi - flat.lo) * 10) / 10, Math.round((steep.hi - steep.lo) * 10) / 10, (flat.hi + flat.lo) / 2], [14.9, 14.3, 99.5]);
    sc.eq('(95) 기간은 날짜 자동 계산(1230-7에서 폰 8주·넓은 화면 12주 폐기)', [/function trendWeeks\(\) \{ return trendWeeksOn\(today\(\)\); \}/.test(HTML), /svcTrend\(all, d\.date, g\.svc, trendWeeks\(\)\)/.test(HTML)], [true, true]); }
  sc.eq('(96) 꺾은선 끝은 점이 아니라 작은 삼각형 화살표 · 소속 칩은 복수 선택 거르기(접힘에서 칩 = 그 소속만 펴기 · 머리줄 = 모든 칩 눌린 채 펴기 · 모두 풀면 접기)',
    [/<path d="M2\.6 0L-1\.5 2L-1\.5 -2Z" transform=/.test(HTML) && !/<circle cx="' \+ px\(last/.test(HTML),
     /data-act="asvchip"[^>]*aria-pressed="' \+ \(open && \(!sel \|\| sel\.includes\(t\[0\]\)\)\)/.test(HTML),
     /asvApply\(w, w\.dataset\.open !== '1', undefined, false\)/.test(HTML) && /if \(!v\.length\) asvApply\(w, false, undefined, anim\)/.test(HTML) && /function asvCur\(w\)/.test(HTML),
     /\.asv-p \.an\.nf\{display:none\}/.test(HTML)], [true, true, true, true]);
  sc.eq('(97) 칩 쓸기 — 좌우로 쓸면 지나간 칩이 처음 칩과 같은 쪽으로 · 거꾸로 되돌아오면 취소(범위 재계산) · 위아래는 스크롤 · 쓴 뒤 따라오는 누름은 버림',
    [/const lo = Math\.min\(ASW\.i0, i\), hi = Math\.max\(ASW\.i0, i\)/.test(HTML), /Math\.abs\(dx\) < 8 \|\| Math\.abs\(dx\) < Math\.abs\(dy\)/.test(HTML), /\.asv-chip\{touch-action:pan-y/.test(HTML), /if \(ASW\.sup && e\.target\.closest/.test(HTML)], [true, true, true, true]);
  sc.eq('(93) 소속별 인원 알약 — 첫 소속으로 세어 많은 순 · 넘치면 그 밖에 합침', [J(A.roleTally([['장년부'], ['청년부'], ['장년부', '셀리더'], [], ['중고등부'], ['싱글즈'], ['초등이하'], ['청년부']], 3)), J(A.roleTally([], 3))], [[['장년부', 2], ['청년부', 2], ['중고등부', 1], ['그 밖', 3]], []]);
  sc.eq('(93) 이름 알약 — 누르면 복수 선택(바로 입력 창 ✗) · 탭 줄 오른쪽 끝 > 탭이 입력 창으로 · 입력 창 안 묶음에는 없음',
    [/if \(a === 'favgo'\) \{ msToggle\(v\); return; \}/.test(HTML), /\.join\(''\) \+ \(L \? '' : ngGoHtml\(\)\) \+ '<\/div>'/.test(HTML), /data-act="msgo" data-n=/.test(HTML), /\.ngtabs \.ngtab-go\{flex:1/.test(HTML)], [true, true, true, true]);
  sc.eq('(91) 안 오신 분 \'중고이하 -\': 중고등부 · 초등이하 소속을 셈 · 명단에서 뺌(이 기기에만 absNoYouth · 부산 - 와 겹쳐 씀)',
    [/function arYouth\(n\) \{ return rolesOf\(n\)\.map\(norm\)\.some\(r => \/\^\(중고등부\|초등 \?이하\)\$\/\.test\(r\)\); \}/.test(HTML),
     /data-act="aryh" aria-pressed="' \+ arNoYouth\(\)/.test(HTML) && /if \(a === 'aryh'\) \{ const on = !arNoYouth\(\); save\(\{ absNoYouth: on \}\)/.test(HTML),
     /keep = a => !\(nb && a && arBusan\(a\.name\)\) && !\(ny && a && arYouth\(a\.name\)\)/.test(HTML)], [true, true, true]);
  sc.eq('(88) 지울 줄은 출석ID 로 · 사유가 적힌 분은 묻는다', [r.rows.map(x => x.id), J(r.detail), r.skip.map(x => x.name)], [['B1', 'B2'], ['자람'], ['하늘']]);
  sc.eq('(88) 풀고 출석 — 그 분만 새 줄 · 안 푼 결석은 예전처럼 건너뜀', [A.bulkPlan(['보람', '자람'], T, 'fri', [], ab, [], undefined, {}, [], ['보람']).rows.map(x => x.name + x.svc), A.bulkPlan(['보람'], T, 'fri', [], ab, []).skip.length], [['보람금요예배'], 1]);
  sc.eq('(88) 출석 빼기는 결석 줄을 여전히 안 봄', A.bulkDelAll(ab, ['보람'], T, 'fri').rows.length, 0);
}

// ── (89) 1225-3 출석 저장 — 먼저 보이고 뒤에서 쓴다 (HB 12/25 "출석 저장 시 시간이오래걸리는 걸 개선할 수 없나") ──
{
  const a = (id, name, row) => ({ id, name, date: '2026-12-25', row }), all = [a('T1', '가온', 2), a('T2', '나래', 3)];
  const pend = { sid: 'S', add: [a('T3', '다솜', 1e7)], del: ['T1'], done: 0 }, old = { sid: 'S', add: [a('T4', '라온', 1e7)], del: [], done: 100 }, late = { sid: 'S', add: [a('T5', '마루', 1e7)], del: [], done: 300 };
  sc.eq('(89) 겹침 — 뺀 줄은 빠지고 더한 줄이 위에 · 같은 출석ID 는 한 줄 · 원래 목록은 그대로', [A.attOver(all, [pend]).map(x => x.id), A.attOver(all.concat([a('T3', '다솜', 4)]), [pend]).map(x => x.id), all.length], [['T3', 'T2'], ['T3', 'T2'], 2]);
  sc.eq('(89) 되돌리기 — 뺐다가 다시 붙인 줄은 보인다', A.attOver(all, [{ add: [], del: ['T2'] }, { add: [all[1]], del: [] }]).map(x => x.id), ['T2', 'T1']);
  sc.eq('(89) 새로 읽은 시트 — 읽기 전에 다 쓴 것만 걷고, 쓰는 중 · 읽는 사이에 쓴 것은 남긴다(옛 자료가 새 저장을 덮지 않게)', A.attOverKeep([pend, old, late, { sid: 'T', done: 1 }], 200, 'S').map(x => x.sid + x.done), ['S0', 'S300', 'T1']);
  const V = [['출석ID', '성도'], ['T1', '가온'], ['T2', '나래']];
  sc.eq('(89) 답을 못 받은 저장 — 더한 것이 모두 있고 뺀 것이 없을 때만 적힌 것', [A.attWrote(V, ['T1', 'T2'], ['T9']), A.attWrote(V, ['T1', 'T3'], []), A.attWrote(V, ['T1'], ['T2']), A.attWrote([], ['T1'], [])], [true, false, false, false]);
  const g = A.bulkGiveBack({ st: { 나래: 'me', 다솜: 'del', 라온: 'mv', 보람: 'me' }, seatOf: { 라온: '새자리' } }, { st: { 가온: 'me', 다솜: 'me', 라온: 'me', 마루: 'abs', 보람: 'rel', 자람: 'relme' }, seatOf: { 가온: '앞', 라온: '뒤' } });
  sc.eq('(89) 실패하면 누른 것을 돌려놓기 — 새로 누른 것은 그대로 · 그사이 뺀 분은 취소 · 새로 고른 자리 그대로', J(g), { st: { 나래: 'me', 라온: 'me', 보람: 'relme', 가온: 'me', 마루: 'abs', 자람: 'relme' }, seatOf: { 라온: '새자리', 가온: '앞' } });
  const UI = HTML.slice(HTML.indexOf('</script>', HTML.indexOf('<script id="care-core">'))), fn = (n, m) => UI.slice(UI.indexOf(n), UI.indexOf(m, UI.indexOf(n)));
  const paths = fn('async function saveAttend', 'const BK = {') + fn('async function bulkSave', 'function bkTop()');
  sc.eq('(89) 출석 저장 길은 전체 다시 읽기를 기다리지 않는다 · 쓰기 직전 읽기는 탭 목록과 함께 한 번', [/loadData/.test(paths), /Promise\.all\(\[sheetMeta\(s\.id, ATT_MS\), readTab\(s\.id, ATT_TAB, ATT_MS\)/.test(UI), (fn('async function bulkRun', 'async function bulkUndo').match(/attSnap\(/g) || []).length], [false, true, 1]);
  sc.eq('(89) 빼기 + 더하기는 한 묶음(batchUpdate — 둘 다 되거나 둘 다 안 됨) · 확인 못 하면 저장했다고 안 함 · 저장 중 · 못 한 것이 있으면 닫기 전에 묻기',
    [/go\(del\.concat\(\[\{ appendCells:/.test(UI), /if \(!v\) e\.unsure = true; throw e;/.test(UI), /ATTQ\.n > 0 \|\| ATTQ\.fail\.length > 0; \}/.test(UI)], [true, true, true]);
  sc.eq('(89) 전체 다시 읽기도 읽기 전에 다 쓴 겹침을 걷는다 — 다른 기기에서 고치고 지운 것이 옛 모습으로 되살아나지 않게(Codex #1586)', /DATA\.attAll = attParseAll\(V\(ATT_TAB\)\);[^\n]*attOverKeep\(ATTOV, t0, s\.id\)/.test(UI), true);
  // 저장 줄 — 앞이 비면 바로 · 차례대로 · 앞이 실패해도 다음 것은 간다
  const c2 = { Promise, out: [] }; vm.createContext(c2); vm.runInContext('const LINE = { n: 0, p: Promise.resolve() };' + fn('function inLine(fn)', 'function attMerge') + ';this.inLine = inLine;', c2);
  const w = (n, ms, bad) => () => { c2.out.push('>' + n); return new Promise((ok, no) => setTimeout(() => { c2.out.push(n); bad ? no(new Error('x')) : ok(); }, ms)); };
  c2.inLine(w('a', 20, true)).catch(() => { }); const now = c2.out.slice(); c2.inLine(w('b', 1)); c2.inLine(w('c', 1)).then(() => {
    sc.eq('(89) 쓰기는 하나씩 차례대로 — 빈 줄이면 바로 시작 · 앞이 실패해도 이어 감', [now, c2.out], [['>a'], ['>a', 'a', '>b', 'b', '>c', 'c']]); // ── (98) 1230-7 꺾은선 기간 자동 계산 · 소속 칩 더보기 · 그날 카드 기본 접힘 (HB 12/30) ──
{
  sc.eq('(98) 기간 — 1/7까지 3주 · 1/8부터 매주 금요일 +1주 · 12주에서 멈춤',
    ['2026-12-30', '2027-01-07', '2027-01-08', '2027-01-14', '2027-01-15', '2027-03-04', '2027-03-05', '2027-06-01'].map(A.trendWeeksOn),
    [3, 3, 4, 4, 5, 11, 12, 12]);
  sc.eq('(98) 칩 — 다섯 소속만 처음 보이고 나머지는 더보기 · 그날 카드 기본 접힘',
    [/MAIN = \['장년부', '싱글즈', '청년부', '중고등부', '초등이하'\]/.test(HTML), /asv-xchip/.test(HTML), /data-act="asvmore"/.test(HTML), /open = !!ov, sv =/.test(HTML)], [true, true, true, true]);
}

sc.done(); });
}
