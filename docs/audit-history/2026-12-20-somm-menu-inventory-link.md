# Wine inventory opens the Somm menu

Date: 2026-12-20

Trevor requested that Wine inventory clicks open the new private Somm PDF rather than the underlying spreadsheet. He also requested a current PDF at the root of a personal Drive folder, with prior PDF versions in an Archive subfolder. Somm owns the menu content, design, source snapshots and version receipts; this repository owns the dashboard link.

The Wine view had thirteen direct spreadsheet URL actions across its cards and collection chips. All thirteen now use the same stable, private Drive PDF URL. The refresh chip's ordinary `homeassistant.update_entity` action remains unchanged; its existing URL hold action opens the PDF. Inventory sensors, formulas, categories, environmental controls and charts are unchanged. The spreadsheet remains the inventory authority.

The deployment was based on the exact live dashboard hash, with a private staging copy inside `.audit-tmp/`. The reviewed diff contained only thirteen URL replacements. Existing repository edits were preserved, and only this logical link change and audit record were staged.

Checks passed: YAML syntax; reverse-replacement byte comparison; changes confined to the Wine view; real HA configuration validation during deployment; live readback hash and thirteen PDF links with zero remaining old spreadsheet links. No reload domains or Core restart were needed. A new Safari tab loaded the Wine dashboard, and clicking the total-inventory chip navigated to the exact current PDF's Google Drive URL.

Safari then requested reauthentication for its existing Ames Google session. No reauthentication or sharing expansion was attempted. The menu is privately owned by Trevor in his personal Drive; connector readback verified ownership and exact PDF bytes. The Google Drive viewer on a signed-in Trevor browser and actual iPhone opening remain unverified. Both temporary test tabs were closed and the original five tabs were restored.

Detailed deployment, Drive organization and PDF receipts remain in Somm's private `data/design/2026-12-20-guest-menus/drive-ha/` records. Future menu revisions must archive the prior verified PDF and replace the current Drive file's bytes in place, preserving the dashboard URL.

The configured GitHub remote was verified public. This task was committed locally but not pushed, to avoid publishing the private menu's Drive file identifier. Live deployment and verification are complete independently of repository publication.
