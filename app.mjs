import "./header/theme.mjs?v=dc05a3ee0aac";
import * as dialog from "./header/dialog.mjs?v=dc05a3ee0aac";
import "./header/github.mjs?v=dc05a3ee0aac";
import "./header/share.mjs?v=dc05a3ee0aac";
import * as dimensions from "./dimensions.mjs?v=dc05a3ee0aac";
import * as available from "./available-markets/available.mjs?v=dc05a3ee0aac";
import * as current from "./current-markets/current.mjs?v=dc05a3ee0aac";
import "./opacity.mjs?v=dc05a3ee0aac";
available.subscribe(current.addCurrentMarket);
available.subscribeCurrent(current.getCurrentMarkets, current.applyMarketMetadata);
dimensions.manage();
current.loadCurrentMarkets();
available.loadAvailable();

