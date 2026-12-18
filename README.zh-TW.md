![SquadVela Lite 封面](docs/cover.png)

# SquadVela Lite 免費運動隊伍管理工具

[**線上體驗與使用**](https://squadvela-lite.netlify.app/app/) · [產品介紹](https://squadvela-lite.netlify.app/)

手機可直接開啟線上版，點「繁中」再選「使用我的隊伍」即可長期使用。請固定使用相同瀏覽器與網址，網站與下載版的資料分開儲存。

[**下載離線 ZIP**](https://github.com/gemberliao/squadvela-lite/releases/latest/download/SquadVela-Lite-v1.0.zip) · [English](README.md)

適合教練、大學社團和業餘球隊。免註冊、免設定資料庫或 API 金鑰。名單與出席紀錄只存在目前的瀏覽器。僅限個人及自有隊伍內部非商業自用，可私下修改，禁止轉售及另行散布。

## 第一次使用

1. 下載 Release 的 **SquadVela-Lite-v1.0.zip**，完整解壓縮至私人資料夾。在新版電腦版 Chrome 或 Edge 開啟 **SquadVela-Lite.html**，點右上角「繁中」。
2. 先用虛構隊伍熟悉功能，按「使用我的隊伍」切換至獨立空白工作區。到「設定」編輯隊名與隊徽。支援 PNG、JPEG 或 WebP，大小上限 200 KB。
3. 用「隊員」加入、搜尋及封存隊員。匯入 UTF-8 CSV 時，首列使用「姓名,背號」，可加第三欄「狀態」，填「在隊」或「封存」。姓名及選填的背號不可重複。每次最多 1,000 筆、1 MB。預覽如有錯誤，修改後再匯入。
4. 從行事曆選日期新增活動，可編輯或取消。手機左上選單可開啟完整清單。點名時先標示請假與缺席，再按「其餘設為出席」。重按相同狀態可清除。
5. 總覽會顯示最近六場已點名活動的趨勢。整體與個人出席率為出席次數除以出席加缺席次數，請假、未點名與取消場次不列入。
6. 隊員與出缺席頁可匯出 CSV 報表。每次結束後請在「設定」備份 JSON，將完整工作區保存在私人位置。確認還原後會取代目前工作區。

![中文版儀表板](docs/zh.png)

[手機版](docs/mobile.png) · [行事曆](docs/calendar.png) · [隊員名單](docs/members.png) · [點名畫面](docs/attendance.png)

![實際操作流程](docs/tour.gif)

## Lite 與 Pro 比較

| 功能 | Lite 免費版 | Pro US$19.99 |
| --- | --- | --- |
| 使用方式 | 單一瀏覽器本機儲存 | 自行架設網站與 Supabase |
| 隊員、活動、行事曆、出勤與 CSV | 支援 | 支援 |
| 隊名、隊徽、中英文 | 支援 | 支援 |
| 離線單檔與 JSON 還原 | 支援 | 由管理者規劃備份 |
| 會員登入、審核、報名與請假 | 無 | 支援 |
| 週期活動、公告與選用排點 | 無 | 支援 |
| 隊費、收入與支出 | 無 | 支援 |

Pro 是一次購買的自架原始碼模板，授權一支隊伍、一個正式站。主機、郵件和資料庫依使用情況可能另有費用。Lite 的 JSON 僅適用於 Lite，轉移名單需調整 CSV 欄位並補上已驗證的電子郵件。

[**Get SquadVela Pro — $19.99**](https://gember.gumroad.com/l/squadvela?utm_source=github&utm_medium=referral&utm_campaign=lite_v1)

## 常見問題

**換裝置或找不到資料時怎麼辦？** 先確認工作區、瀏覽器設定檔及開啟位置。網站與本機檔案分開儲存，不會自動同步。瀏覽器儲存空間有限，本機檔案的儲存支援各異。搬移、更新檔案或清除資料前先備份 JSON，換裝置後在「我的隊伍」還原。避免無痕模式或多分頁同時編輯。

**誰能看到資料？** 同一瀏覽器設定檔的使用者可能讀取資料。匯出檔未加密。請使用可信任裝置，僅記錄有權使用的資料，勿將名單與備份放入公開倉庫。參閱[隱私說明](PRIVACY.md)。

**能分享嗎？** 請分享官方連結。依[自用授權](LICENSE)保留 GitHub 平台必要的查看與 Fork 權利，禁止其他形式的再散布、轉售與代管。免費指零費用，程式碼公開且受自訂授權限制。品牌與 Logo 保留權利，Pro 另有授權。

## 本機開發

使用 Node.js 24 與 npm。依序執行 `npm ci`、`npm test`、`npm run lint`、`npm run build`、`npm run preview`。開啟 http://localhost:4173/app/ 。一般使用者只需下載離線版。

程式、介面、測試、翻譯與文件有 AI 輔助。截圖與 GIF 使用實際 Lite 介面及虛構資料。[第三方授權](THIRD-PARTY.txt)涵蓋 React、React DOM、Scheduler、Papa Parse 與 Lucide。開發套件列於 [lockfile](package-lock.json)。
