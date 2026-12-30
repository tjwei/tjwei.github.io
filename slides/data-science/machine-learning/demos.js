/* Computed animations of this deck, drawn on <canvas data-demo="...">. See ../../assets/anim.js for how demo() works.
   Every number shown is computed here; random data use a fixed seed, so each replay is the same. */
(() => {
  /* ---------- data ---------- */
  const DATA = {
    ols: {"x":[0.0779,-0.0396,0.011,-0.0407,-0.0342,0.0056,0.0886,-0.0332,-0.0569,-0.031,0.0552,-0.0601,0.0013,-0.0235,-0.0741,0.0197,-0.0159,-0.0159,0.0391,-0.073],"y":[233.0,91.0,111.0,152.0,120.0,67.0,310.0,94.0,183.0,66.0,173.0,72.0,49.0,64.0,48.0,178.0,104.0,132.0,220.0,57.0],"n":422,"sx":0.19956592788769845,"sxx":0.9557781601836866,"sy":64719.0,"sxy":927.2646513933626},
    poly: {"y":[-16.99,-16.56,-17.42,-10.54,-15.59,-9.68,-1.51,-7.2,-2.26,-3.01,0.86,6.99,5.59,9.14,10.86,21.61,24.3,25.59,24.52,28.17],"y2":[-18.06,-15.59,-13.66,-15.48,-13.12,-8.49,-12.26,-2.69,-0.97,-7.2,2.47,5.05,5.05,1.72,5.38,5.27,9.46,11.18,12.9,17.8,22.9,22.04,26.02,23.98,24.62]},
    gram: [[1.0,0.173737,0.185085,0.335428,0.260061,0.219243,-0.075181,0.203841,0.270774,0.301731],[0.173737,1.0,0.088161,0.24101,0.035277,0.142637,-0.37909,0.332115,0.149916,0.208133],[0.185085,0.088161,1.0,0.395411,0.249777,0.26117,-0.366811,0.413807,0.446157,0.38868],[0.335428,0.24101,0.395411,1.0,0.242464,0.185548,-0.178762,0.25765,0.39348,0.39043],[0.260061,0.035277,0.249777,0.242464,1.0,0.896663,0.051519,0.542207,0.515503,0.325717],[0.219243,0.142637,0.26117,0.185548,0.896663,1.0,-0.196455,0.659817,0.318357,0.2906],[-0.075181,-0.37909,-0.366811,-0.178762,0.051519,-0.196455,1.0,-0.738493,-0.398577,-0.273697],[0.203841,0.332115,0.413807,0.25765,0.542207,0.659817,-0.738493,1.0,0.617859,0.417212],[0.270774,0.149916,0.446157,0.39348,0.515503,0.318357,-0.398577,0.617859,1.0,0.464669],[0.301731,0.208133,0.38868,0.39043,0.325717,0.2906,-0.273697,0.417212,0.464669,1.0]],
    xty: [304.183,69.715,949.435,714.738,343.254,281.785,-639.145,696.883,916.137,619.223],
    names: ["age","sex","bmi","bp","s1","s2","s3","s4","s5","s6"],
    logi: [1.741,4.126,13.319,8.296,-3.207,4.974,1.883,5.743,-3.041,6.209,6.177,12.878,6.583,7.553,-2.466,16.264,-4.578,10.509,3.35,0.597,1.719,1.64,6.901,4.45,12.413,-4.148,4.985,0.54,8.879,-5.59,3.282,6.051,-2.421,9.926,5.894,10.034,9.796,0.101,1.011,3.983,8.74,9.255,1.452,1.964,1.011,2.079,3.81,4.341,15.291,2.468],
    circ: [-1.243,-0.79,0.904,0.246,-1.218,-0.201,-0.063,-1.021,0.704,-1.159,-0.326,0.05,-0.208,0.26,0.714,1.369,-0.647,0.446,0.589,-0.622,-1.496,1.42,-0.605,-0.558,1.175,0.255,-0.086,0.82,-1.409,0.621,-0.377,-1.227,0.482,1.294,-0.878,0.39,-0.606,0.725,0.666,-0.844,0.99,0.473,0.548,0.96,-0.214,0.776,1.135,-1.193,1.049,-0.318,-0.061,-1.061,0.595,-0.624,1.113,-0.674,0.185,-0.301,0.339,-0.91,-0.959,0.741,0.757,0.201,1.263,-0.883,1.053,-0.993,1.393,0.371,0.321,1.412,0.861,0.87,-1.338,-0.392,-1.245,-0.919,-0.858,1.076,-1.12,-0.61,-0.021,1.048,1.396,0.624,-0.859,0.135,0.618,-1.344,0.54,-0.395,0.269,0.509,0.507,0.069,0.164,-0.906,-0.014,-1.124,-0.058,0.109,0.822,-0.319,-1.441,0.083,-0.884,0.724,-0.334,-0.359,1.228,-0.321,-0.453,-0.456,-0.058,-1.22,0.14,1.264,0.189,0.732,1.341,1.026,0.732,0.939,0.96,-0.739,-0.054,-0.472,-0.715,0.215,-0.546,0.356,0.247,-1.187,-0.173,-0.33,0.62,-1.236,-0.993,0.038,-0.286,0.496,-0.501,-0.908,1.296,-0.768,-1.059,-0.66,-0.481,-0.825,0.109,1.311,-1.122,-0.255,0.504,1.154,1.499,-1.069,0.112,1.144,-1.341,0.265,-0.978,0.803,1.313,0.115,-1.473,-1.307,-0.253,1.042,-0.79,0.507,-0.284,-0.705,0.612,-0.575,-0.384,0.796,-0.014,0.852,0.049,-1.02,-0.169,1.118,0.195,1.394,-1.497,-0.479,0.807,0.558,0.183,0.491,1.129,0.551,0.142,0.187,0.499,-0.528,0.508,0.345],
    iris: "513549304732463150365439463450344429493154374834483043305840574454395135573851385434513746365133483450305034523552344732483154345241554249315032553549364430513450354523443250355138483051384632533750337032643269315523652857286333492466295227502059306022612956296731563058276222562559326128632561286429663068286730602957265524552458276027543060346731632356305525552661305826502356275730572962295125572863335827713063296530763049257329672572366532642768305725582864326530773877266022693256287728632767337232622861306428723074287938642863286126773063346431603069316731693158276832673367306325653062345930",
    dig: "vPsHxgzgx6xAtxvvzFvltPuNzmvbvyzjvbvQv9uLxMtnwuxUvEwNsnwjzRvBvOyvyIwowUy1vAyftSuEx0sZw0xDuLxot0wJyLviwZwTzluLwMwQw4xatLuyw2rStUuSvewAv4xMyQvtvwxwwZtxtWusw0xRsNu0vkxIzWvUwsxtwVxEvsyZsLvxwuxOwgxHwOsMwDsLwax4w_x9x5y5whxAxHxsxDtQwxxwx3xRzwums-xhskvswMxRshvWsExoAquSzmugzmuJyktlz2wIuPz0xfxJv2wVw_sTt8uavPvSwuxswrxNx2ybvussvPsiw2yswdz4zpuUsSwSvrwnxbzhx1wBySy4ztvGsfwiwvydsOylsSu8x-zav-yLz9wLwvxEzyvVs9wQz7z0zAvexmslw0wDtNzDzRvPtsucyRwevUxswBxNw9x7yEweyXvBwoyNvIxFwAxNwsxbvewJvwyyw3yvu9udvvwByDxVw0yYvrymzRvQtuw5xdsJwixItCtRwHyswksfvpvquIxcsYxUyUymvSy4yitlwbyQwcwRt9tQwAsFwsx9usxQrOvUzwxJvlyMyQuowNzcwGw2t8u9xhsxvGwpu8yetnxgz4xYw_wmz8uYwDz4x8xXtuucwYsMt-uJwgyqwOxKyStCwoxDwHsutLu5wBx4tnu1wExZzZx-vFwyw1z8vGz3sFxmvDxwvJvswssdxItuuwxyuvxZw8zuvdwaw2wLxHsFwlxavwxpyttXrXvtt1wmxpzjsBvFsqwozcxEzJv9yUtWyZtpzjy0upunx8xzv_xYwVsctHvbwtwEuCxXv_ykvax-ykttxNsOwewTwbzIyJtxsQx3vbxtwbxHwVz6t9xvvMw2sWxotQvcxcxJvMzqz3vFwivyA7xStdxrwDxKzUy3w1s5vZxKtVxqyLtStRuxxzsExvxyv-zhxdxnzgy1zvywwTzdwfvOwSyuvPw5vlxVwJxKwwy0yLxiwexbvYxgzzy5uCu1xgsovKwtvnuIwRwSwUt4xIzlumwHsZvvzhwgucugyitAv7zwuZvLuNxnwwsMxoyWukx2tzwcA9wDv2yLyUtEwbyOwixsvlyHw6sMy6yQtXwQsvvUzGwauDvMymtDxbygx7xdsmuFwWt7tjumuRvcuWu0yOuruHtMvwt2tFuZvBwitwtRvRwiAkvnyeyYvmyNwey9sPw0uVvOxxyEwBsPvWs8u4wfurwSvbz4uLvktXxpwbsHwUxQu4wAwTtUttwysNwjwjyDs2vWsQwhAxvBydtnyjtGz0ugA4vCvwxNxOzcwRvRwksNuXy8v9vAtBxevgvjtGwBwysaw5tcxjzZwqyfzevbsPw6tww_x5zewayeA8wGyctos4wrxJzDtwwruUwZxBzfvIyKyJugwjwIAMuOuovSwzzZzfx0wcsRuqucswvpyHtguNy5ymtzyox-wIyGuNwdADuyApw7w1ywtTwPuWvRuex4t_xLtVuewQxTw8wavGybAxvLuXuJvfvLAcwcwnuQwpsfwyxUv_xjsjwivbs6v3vEuQxMsHvKyOwCuqwtzgujwqxmw1wbs-uvvUs7wpxFuUwjtiuJzsxxvNxhyduLwywTvqxitTuiwJsgwJxlv3wXuztUztxhvYwXyyuqw-wLwPuXtKuexbtmuluktEvRvtvXxAuhu5vbvBsutYuqvgvNsNuav9wjz0x0vPwyx8wjvkyCsNu-vMwIwfxewsrTwSsFuow-ucxlwpx7uWvCu3wPvarWvZwyuawkxMuTtOvjueuvw-w6tRuvu0uAzywMz2u0yEuMyMu9zawZsJujvXxhvbv3wmt4u9uWv6v-v8xzuYwzuCxkvTsiw1rNx0x_xovVzjuytUuJv4wtx_xVvbydyKvRy8uju0uMvZxGtwvquauDwexMvNwny0tXvFuAzlwJtEvuwdwWzgx7wtswuWwvu8v0zhugu-ukzjwDwnwAwMw-vewlylwyzowFwtwnu_wFvNuLuhx4wvxyw5xzvOxMuhtXxlwezbwjvDwEw6xuy-xvu0uxw6sxv5uFtJu1uNwnvtsgvTwUvxwCtQtVz2x0vIv1ycu5v6yVwAxguMusw1sBv-wEvdxbt0v0xSxcustLx-tKuUzuwCwtuFtPu_t9wgx0uKwuu7vFzvwdtUujy3tjvDywvqwmtTuzw2syv3wMu9vFuftMydubuduav2sos-u2wYwguIv2w3wVz0wsxawAwCyCvlzatdv7tXu6xUwsvDs9versupxivewRv7yCwwv-u1wTwBsIxxwtv1wVy2uKtFuMsYupvOz1uiuOuauZzTwpy0tEyUu4xZtvyjxstQtQxVwbuIuSwht3t1uquMtVunwGwbwct-wtuGtbvLsSxjwRv9zhygu4tOv6vww1wOwLvHzhyFx1yNv3uyvQxpwiuKvjuqtJw4xtwrz2yAtMwnw-yWwksZvlxfxPz6wAuFt0udtktmu_yLu2uAufyhtRv-w_vizcumu-ytv-zQw8vyyLuQxox1wot2xsuSwPvKvCv0zusMu5u6tYxYw-wlwgwBxEynwHt8tsvzs9wox3tSuewVx2wvsmxDA5ufwUtxwezFxEwIvMyEu1vMyNv5vQwovDvTudy9ywumwtt6uOAgxtwpvZz1tRwlyZvPvqxcvMxbsJyRxLtLwstKwxyHwBw8wryJtSwEy1vwvtwhuTwNs_xDvxySvww_y8zbtaxkxhv_s6wawJvswpxlvPvrv_yUxGxCzuyix8xgxkubuZwIxxxEz3xdsww0tYtFwXuixiwFyyvXw-urxlyiuyw6zOuvwvxTtbscu-sBw1w6yGsdv0smwFytwXyqtIyLuFyotyzwx3wRw3ynyexxv4xksUwQwvxPvKtUxzvuvKv3wUwWtewDsow7A7wCy7yPtAsLvGuuvOxgylxyxzzYx3z7uEsHvgxzyFvcwBwavCyayVxdyiyotnw3xnz3wUuvw2ykyLxexSwGsuvsuYtoxqzDunxywsySuLxHzuwVxZwaxLymw7ywxzx_xitSxyxBxvtXxau4xmxfxkvEz7xsw3wCw2zGvCvBvgx8wLyaxNwgvswytjvSvhxjxLwzwAvvsXwpAcucxnvavIAqvxvqz6xrsKvFyywHvSsZtRvnrTvDzctVxxsJwgAGwGvNxixhsWvzzlxjwCuDtHwHtbwGA7utwNsyvLA1vDvPxFyiueuYzAxDxguftUwDs3trtBuOzqxixXxMt7vjznwAskuiuBv6vOtftKv8vvAyvxxYxvuKyRvxyHsPv-vPyAxbyZwitewStju2xTv-v5wsyBwaveuyx3wBsDw0wuuSxozdv1tSx2u5wWuSzet5wfttx6Aew9z5u0ybtFxNtjAxw7tqtpw8znvyy7x3swu3uhvryHvqwCv3x5vwwkxRtZvdsHxKy0vcyXy-t8sGw5uaxXxtz5w8yKzZtUxLtit0w9xDzZsFvQu2uKxqzxvQzly5tmwkwBz-vFtRvMwVA4A1vkvzssvlyitiwhyYvEtnu1yKtuw-A5w0yWwhxUAhw6Aww4vFz0vnwsvMwTuSx6tWwRuzynuOzatItSvHy1AEvpvLwzw2uPA8uxudtwx4sLwawHsLu8xEx4wtwWu5xNs_uCAquwuyvtxZtfwQxluCvesZujvss7vJx6uVvRtcuOAwuXtZtUyutkvxybuxvTsTtRvkstxewQtxxLsSv3zcv9tYtUxDtww3y3uUvpsCuDw7sbs7tYtFtotSu1yptrtxtGv0sstftGuevcsItNu_whzzvsuNvSwzykwsy0tMu_tJtevcvDtQy8wox_udvqtZwYvisqvZw1ugxIxxtlsTvjsYuLw6yctRuktlu3yEuZyKtwyctzy4tFz7w1t9ulvdwztMufupsfsKustHtLttwAuFv2u7xFuWsWuUsgvDwovCyNxGtquNtOu8xMwCwKzptQz7uKsEuGvIwTu0uptTtOvGwXwSydyCu9v0vfy9uZtkvmvpwezxwfvnsqu5vrtiu6yttvsttMyvtrvYw9wxxXtStrAgvxzdvgvNymu6wYuOuSugx9tUxNu2t6wdyetgtutou0y8wDzQwtukuVu4sTuBvSsIunuavhwasJx1yvudwHspvayGwjwhxUy0tqvayTwfwDt_wawCrVxpyGuFxdsmvayhvRvixGxLs-w0ywugypujuQwlsrxnzUtEwvsavwzlvSvov2yIu4vPyhuJvVu5uSvAsguNw1wywMwdxdyZv4xrxJx7r_tZuXvjw6uGvfvqx1yBuZxsz6veypvyyksevCuZwax-zvwLt8w3sUv8youxyKtBxgvdrKyIxRtNwPyCuVr8uJrAvwvqz6rvuRrwvkyRv_ypu4yJuMz6uhwPxeuvuox5zZwCvUvvsyufwJwox-t-wAuqwot1w8werEvVrjy4z0vjyvzJuQs8vgtoxdwQzKwnypyJwfyNu8rFvlwdzvvwy3uPvgxgzFwfyuy8u7v0wCzaw_rNv4ygyszFvzvUsBwewnrJvhz2uMsZuzyntxxQzouPz3wyueA4uAygvwvGyltDx1vcxAv3xxuBwEwkxvuSyRtlvVxtvCzKvwv4wSuHwRyMx8vFvEvYrWvYxStiwcvlx6w4stwVyiu6x2rWv2AcvJvUtOwSsYuWy-u8vFtKtswntaw-xJtsxYs3vJAhuCv8uiyPtVvOyGw0xptluqwotgxkystcy6rZukzivSvpxHyOu4vWyvvwyxu_u2vSu6tctTu-vfuAxDyLu2v4yKwusttsu6vkxftcudvwxDAouqwRzwv5yDv4z8udA5xhuFwNyDvUsrvZs-t4xMtCxKvKzevFy7t-x9w5tqx6A8t3xsyatPrTu6siwUvly-smwsrAu_A6u1ysudy-u8z2ujAivqtkufxAyKxgx7wrtTtMuGv2uPsVxQuDyytlxrvquavutkwTAcuMyHy7u0sjxJsWx9w1zbvByGAyvQypuhsqwexIzxsAw2s-ugxYz2vGyXyIuwunykAmu_sovTyixfADuYwqt0vuxxsny1yqtRsxuiyBucy7wyuDyHvXxjzLv3AIuMvUyYuAw4vOwUtywZsBxIwMwguRzlt6uPvsxqApuswayJvmy1yAvKsmtVvCuSvcyMu7uDviy3wvsfvLvIuiwSrhv_zHuhuwtvxuvTviyVwrxAsOtRxjscx3yHuHv_rZv5zdtdu2v3xIvAuDyIwhy5sHucwQrFvCuUurwUsIv2yUuTwkvixKuFu1yUwsyasStWvArus_t-vevewdvnxUuCv3wIxttUtPugvNymubuhwsyczRu3xDzIuBy2u1ywrSvevnu_wVAdx1rXx1s3tew4tEuHusz0vUy5u4vTvWsawkvLtEvLyEu9tbwtsdv2v1y_s1uBrAu8zGuly3ugy9ufylugADuZtIujwFzQvYtUwOsRs-tXxpuQtfxdwux3u1ukvOsyvTstwIxeuIzdyavls5vGupwQwez8vNyVzTupyDvhsCxpwqzZsjvusXtRxdzEw0yqxSvKuZyAzitXsuuzxIzrAwvIwQrQxFwzrUvOxOuPtbukxEtLxMyPvAyLvJx9zYugA9ugw7ymtTv8uNy0tPwqtKwsvStUuZySt3uRuewoz-uBwNyRwBxJAuuvurukxttqvtxRuTsUvfweuuwMtfvcyRwuu3uVxRt6wXxJu3vnsFuovrt0v9vhu_wLsGuSA2w5tZt_xysVwhxEuMw2squkvOtavxw8tXx9t6vSzWwBuGtExNsXwpy1uIvVsyukvWsNsbtVtRtVtRu9y4tyuLu6vKsEsOuavnviswtYuVvCAbvVvdupvyykwTxvsFvvtptQuYulvLstvqsRtCxYt_xiw_xNwGvdtVxvvbryuQunuexLxFs8t8vxsTu-vTyEsovdrFv8zIwmyytvxGsSyHtBA1wpsDtYuTunv0ubv7sds7uhvquiucxHuVv-tMxxu-rOvSsNuPtPvixMyhsNsPvvu_wbuGw3vNy8AcvSydtcsAvSvyv-sHv1t1tYuTv2vExRyjt5v7w9zXwFs-uNvbtOzQwOvDsrtKujsDvXyGtksdumyUtVuQvkwhxjtHu6Abw0yWxavYy3tnxLvUvHt7xkuhxGvbu9woxEsrtXuFviAewnwdwfvuxoAjwTtpvivus-wtxcsTuyv-wBx3sjxzzJvfw_tqx3zvwewxxnx2wJuUyXxzwUw5vvx2slxuyYvpvztgwSzNw5xYxbypvkuFwRxct2yJyevjx3sox1zdwlw0xLy_wKuLzmwpwSv6wbz9vivnvUvxz7w7xcyIuTxdxCwEs5w9xRynx2uUyZwDvYAhvQwZA0w2yPvwyjtrzZwfvXxszCyut-w4tSuVuetpxKx0xgwrxxvhvyxGsXyyzauqwOyvvEu8zntVAjuVyFuRzftRz0yxw_zluWzrvNyJuXuVyQvTwmyfzwwhy1yKtEtbu7xfwWuDwawqxeworwxEzzw0yPysv0stxuuAxrwLzxwfydvQyGygvJtowpxaA7tUwQw4y7xoA2uAyvz0uYxew9ArvlsOwSw-A9A7wuxMsMwKxPsXw1yPwit3u1zkwiwPzOxmyTvXyBzKv_yBxywJz0vBx5tKwqxzwZvGy5u4vUxoxOuOycAbvVvKyrwqsLxoxsw5yuxwxPvDsIxJxst_xiu_vGydwtv7uFzcufvyzquowxsyu3w0skyyyHvSxHuKybAzvjwdvwywtExny5vUxysZu2wosNxRxDuMxJvhwLAmvbxhuFzou2w0zDvcw8tou5w0sitru8wtvLwbvPyxtwvCwqxDsSsDuNw4vbspu0vWxsAfvGxqxXwLygwCyvvqznwmvgxHzbwat8wzspv5vwugxzwJyRuYxRuVwrxwumxDywvlwrz4tZuDxSvfyqwHyJw0uOuMypAyw2zguPyMu9y3sCzYv-tbtDxCyVvrvawitnsUuqx3u7uqy3v-wftKxywFt9vNtcy0xNxKyuzBurtByxuxxmwjyUx_y-zIv3zNv3sWxfwJzyuiwbt1u1yIylvWzgyLtLw2xUAsu5vNwBx-y3zIvuxAtmuIu0t5wBzQvWt0vdyvtmxFydvxzJvTuszavEAcvGwxz2uqxBw3w5uYxSuNxcwgudwDyXtpuNvotQAquOwAyQw1yWAZvAtKtXx1sOxIx6vfu4vZv0",
    db: "zTHmkSptyFE7wYnNENJTm9y8lRq3ABtmEtCXDXGvmwrjmfnLnOpWF0qYpUmsxBICkRhMoSsgs3tIzqnHzGopA5q_DprMDpoGlbqem_u3zToBCWJ1xZIiE2tmzLFnmIs1hvlDA8GooRqWBWDcCIsfzSJXy-FMuJviCLtKl-r3kCqnksnqeVr5nCsjAfE3CstYzAM5jCrMGotjBnsbjswzk1rzEdrxBKrgn7vvGII-xLqXmLpVyPrsACudC7t2FWpjAjpZDHDZByubw8oOxfJazVFjz5EFA5oSySKWyJFUDzsEn5sVuZMvmKxwxSJrB4oIjCpCnRtLzGzxwaHExvEHHBKilQn0BXsijYqGAapYCIlvzaIhlRpRDCFtocr6FAzXn0xOlJr5z9F0wJIFAHqcliomA4oQAYFmBIrZy3w6DZpMExs4I0C_A0BjJcF_hDoYmIsolWygg8p0A9B7zGBWjduPALJkq0o5zjpFmSvoB-KgvLHjjsr5BFt8kpr6DFEfzyEUF_saBCE_Bxo3AclKycmWylEXk2ipzPrlzcpRy_KUjtq1FFLsD7rbzUCICdCUyJsWzEprsJuxDlugjEppHWBPzJrhlBpSlOrPzurzynl3zVqRE1N2p4p1vXM9malAyDA-f-saA0C2A-mnCAoNsom7livEx0uTAXrLlYujA_D-h6mgDIomBUsDxXoqkVo9lnsnBJnfG4mJDkCCkWlAzytnCZBmDpCDA2nbBcBbDJFTk-oCB1GJlGrZz3F8pJrdqjsezTq3wXsyDSHcC5Mnqbq6oJvcBltTmWtyBOvhCIx-CilDznq5AGJHD-sAyoHpFjrtDBs0BtHsA_q2GzqOxZmHG2GJv0EBiktZlmnKoYxwxjpfxQqHyLtII3ron7uZBhr4yDmDA8Gwy6BLyrqkDbGezmH2xAIZmRoBAHFkkGp2kWtTjJsJE9tbfhsfkfuswrGqnaqWEoqCAAsan5qzwOwTxKpmn7rCD5EQBHG4nFsmp8n_kLovDXFLo7nOz-GIFVqsGiIjyDprChxOGPq-DcmuDhuok0s0qPqetoIdFIKHlqrjn0tVAMHtEiERDnqdm-sCIHwpCHr_n4sbkdvLCUpdllq6AJmxvxENBOrwuAv1zhFvmLokErpswJmdwdFAEUsyFFntyMHSy0F-CfuBGjJfDlsKz2GkDVt5nxudDuGtDyGfAXGUk-pgy3n_p7qPDLqcCOq0EFHbC2qCyIogBXI4ByHnBzl4jkv0i-w8hUtFkGrQkxqOCtH4hGnljfrCqfpNhKx5EwCtxyM8ovv9mGnmoQqvFbE7zRpOvOHBjQrDwJpFEcsuB1Hnz6EEDSsqD6HtD4jklSr0xLGozeoxDnGBG2mjt4I4DhpUEesRFzL-nmrAA_HxqgtqD9KbCosGB8pdnorkoSqdlpqHBqp1DFJIAckYEyJwCNrthWqVv0sPAfurBnH_s5q5zhCQgaofxXJVyuM1FEHVzQDYBMrEwjI4yKwjCcGFhcokA9FwmnpTxDramatFnrwinoltDIH3iunzoRvkysEtvnqumDujzzNzzIs9G6rYmcqnmClCELqryGqmAQpjo3pSCopcizpXCCs7GZHpCTo1p5plznsti6uVCFFIlDsfAUFVnJn7l4otD0BskXugwBvADWxVk0w8CuBzAhCODpqDmIvfyOrXFQoCDwnozGtHnqpVzWGwvfGOubG-DsEPjKqTyeE-E-sVjdquz6F1pkqjBQvGxHD_CNFyp7kOyDBMiBtpoRpqDhGDsEnqBwKEDKsYzvucCxo4lLvbgxrYCVuqAvF1jbrLCmIhuhD7lIo1BWFWobnGmYmRx6sGAzputykcCsDiq9puDAswFosim6qPhOpemUjZollZx7EQBVDwxBFhCFpoBQueh4pOC4qAq0qJBAI9FvIPnxqYBuk_k2tZGTKKAGJvCiuHzbEMmApSBIJcyus1pAp6DXFMBorryVojo2oTEoKayjz3z0LgBKrkm5rkjVt5CqHeBXt_DUHgykJDjMr7jFumkquljKokAcDVkvoyAsIVphp6AgIGzMLRwZwYEuHKm8mgnsruBRpNqwsCnyqGuMGCpvryCiE8CVnRkUniAHGwDTH_imq5BdFFefnwkqs-BzvNxXnKlSqdBFnwCDq1oitGCfvSm3tdjgrOjcu7m3vOBzo7z0CxCzFTGLC7gNn3AzqDD9raC9InCmsHBvFfAap0nnwbxoIOq0rFnSmYEoIdFAFCjzmMHyqLnCrNDhqQCJtcx-F9F8tNjdnblHl-ntzqDopLA1GIATLrxFnkwOEKzDr1y1pcByGXzKlJANEck4stjWq8s4qUkOtezIGhxDEUAQGPAZs2n6qBlDutmAw6itu-yPnnwDn9zQnHyNBSBFtIgXqHoWv3zwDfzhG3jroiIfJ5BIsEleqtBnvPjrmlxjIBDSqDGeoDEDFHF2DyiWpIAwDMDpJmAsoZy9HbB6LFAJE9BtmLy3BxvEshybDPxWBVkvnQkZmVyYJ5zrHupQrGA1xaAmqhvZHpzyCEACN5GoHrF3qveUtFkmpBkwr5GxsmjBnDycFaCQHiASn4CkpuC_BjrjqDB9sUD9Ilknliy9v7zIvmnfqrxVIJyVDLDGy9pgjfBLlWGIDfxbH1wBHzzgnxKDrCGqpQzEI6iapfrBqnlmoqlmofl-txHUG5DQHbxupvoipoDLvvDaFKkOopkFsftRpOz8ztBXq5gZokoDoAt5n8zcu2nrrZBfrXCFGvFSs_yKrRm2sDBhH8CFEux8LgkSpGjarMzEtTDoHjCPFBFgubBLqMhZoJCYp6FYowCBopDpIKBaorotsPE8t9mUsho6tsj-uZAUuSBeHKC5t0ylGoAUmGClrNzHHHx3C8J9qqmInXwjxRzLGNItqoyRDJC0DDDxGpmHsdypAcDZrJm8tmAZo8CgCVh6qQzaF7AZCGxssiyUC0Bhtoi0l2hmsizTpCjvpezZFvjcslvzoVmTwky4oN",
    w: [0.3882,-0.4126,12.9286,14.7817,1.4724,-14.779]
  };
  const B64 = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ-_';
  const unpack = (s, k) => { const v = i => (B64.indexOf(s[i]) * 64 + B64.indexOf(s[i + 1]) - 2048) / k, o = []; for (let i = 0; i < s.length; i += 4) o.push([v(i), v(i + 2)]); return o; };

  /* ---------- helpers ---------- */
  const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const gauss = r => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const ease = x => { x = clamp(x); return x * x * (3 - 2 * x); };
  const part = (t, a, b) => ease((t - a) / (b - a));            // 0 → 1 between second a and second b
  const mix = (a, b, k) => a + (b - a) * k;
  const sum = a => a.reduce((s, x) => s + x, 0), mean = a => sum(a) / a.length;
  const AMB = '#d98200';                                         // the brighter amber used for data points
  const pen = (ctx, P) => {
    const text = (s, x, y, size = 26, color = P.muted, align = 'center', weight = 500, font = P.sans) => { ctx.font = `${weight} ${size}px ${font}`; ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'alphabetic'; ctx.fillText(s, x, y); };
    const line = (x1, y1, x2, y2, color = P.ink, w = 3, dash = []) => { ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = dash.length ? 'butt' : 'round'; ctx.setLineDash(dash); ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.setLineDash([]); };
    const dot = (x, y, r, color, edge, lw = 2) => { ctx.beginPath(); ctx.arc(x, y, Math.max(r, 0), 0, 7); if (color) { ctx.fillStyle = color; ctx.fill(); } if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = lw; ctx.stroke(); } };
    const box = (x, y, w, h, fill, edge, lw = 3, r = 8) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2)); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = lw; ctx.stroke(); } };
    const path = (pts, color, w = 4, dash = []) => { ctx.beginPath(); pts.forEach(([x, y], i) => ctx[i ? 'lineTo' : 'moveTo'](x, y)); ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineJoin = ctx.lineCap = 'round'; ctx.setLineDash(dash); ctx.stroke(); ctx.setLineDash([]); };
    const cross = (x, y, s, color, w = 3) => { line(x - s, y - s, x + s, y + s, color, w); line(x - s, y + s, x + s, y - s, color, w); };
    const arrow = (x1, y1, x2, y2, color, w = 5, h = 16) => { const a = Math.atan2(y2 - y1, x2 - x1); line(x1, y1, x2 - h * Math.cos(a), y2 - h * Math.sin(a), color, w); ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(x2, y2); for (const s of [-.45, .45]) ctx.lineTo(x2 - h * 1.3 * Math.cos(a + s), y2 - h * 1.3 * Math.sin(a + s)); ctx.fill(); };
    // axes box with light grid; returns the two scales
    const axes = (x, y, w, h, [xa, xb], [ya, yb], { xt = [], yt = [], xl, yl, size = 23, fx = String, fy = String } = {}) => {
      const X = v => x + (v - xa) / (xb - xa) * w, Y = v => y + h - (v - ya) / (yb - ya) * h;
      xt.forEach(v => { line(X(v), y, X(v), y + h, P.line, 1.5); text(fx(v), X(v), y + h + size + 9, size); }); yt.forEach(v => { line(x, Y(v), x + w, Y(v), P.line, 1.5); text(fy(v), x - 12, Y(v) + size * .36, size, P.muted, 'right'); });
      line(x, y, x, y + h, '#9db3ab', 2); line(x, y + h, x + w, y + h, '#9db3ab', 2);
      if (xl) text(xl, x + w / 2, y + h + (xt.length ? 2 * size + 18 : size + 14), size + 2, P.ink); if (yl) { ctx.save(); ctx.translate(x - (yt.length ? 70 : 18), y + h / 2); ctx.rotate(-Math.PI / 2); text(yl, 0, 0, size + 2, P.ink); ctx.restore(); }
      return { X, Y };
    };
    const clip = (x, y, w, h, f) => { ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); f(); ctx.restore(); };
    const fade = (a, f) => { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= Math.min(1, a); f(); ctx.restore(); };
    return { text, line, dot, box, path, cross, arrow, axes, clip, fade };
  };

  /* ---------- least squares: gradient descent, with the squares drawn ---------- */
  demo('ols', ({ ctx, W, H, P }) => {
    const g = pen(ctx, P), { x, y } = DATA.ols, m = mean(x), s = Math.sqrt(mean(x.map(v => (v - m) ** 2))), z = x.map(v => (v - m) / s);
    const path = [[-28, 95]]; for (let k = 0; k < 60; k++) { const [w, b] = path.at(-1), e = z.map((v, i) => w * v + b - y[i]); path.push([w - .16 * mean(e.map((q, i) => q * z[i])), b - .16 * mean(e)]); }
    const px = 40, py = 14, pw = W - 60, ph = H - 60, xa = Math.min(...z) - .35, xb = Math.max(...z) + .35, X = v => px + (v - xa) / (xb - xa) * pw, Y = v => py + ph - v / 340 * ph;
    return { dur: 6, draw(t) {
      ctx.clearRect(0, 0, W, H); const k = 60 * (1 - (1 - clamp(t / 5.4)) ** 1.7), i = Math.min(59, Math.floor(k)), w = mix(path[i][0], path[i + 1][0], k - i), b = mix(path[i][1], path[i + 1][1], k - i);
      g.line(px, py, px, py + ph, '#9db3ab', 2.5); g.line(px, py + ph, px + pw, py + ph, '#9db3ab', 2.5); g.text('x', px + pw / 2, H - 10, 28, P.ink); g.text('y', 16, py + ph / 2, 28, P.ink);
      let S = 0; ctx.save(); ctx.beginPath(); ctx.rect(px, 0, pw + 20, py + ph); ctx.clip();
      z.forEach((v, j) => { const f = w * v + b, e = y[j] - f, a = Math.abs(e) / 340 * ph, dir = v > .6 ? -1 : 1; S += e * e; g.box(dir > 0 ? X(v) : X(v) - a, Math.min(Y(f), Y(y[j])), a, a, 'rgba(179,54,74,.10)', 'rgba(179,54,74,.42)', 2, 0); });
      g.line(X(xa), Y(w * xa + b), X(xb), Y(w * xb + b), P.green, 6); z.forEach((v, j) => g.dot(X(v), Y(y[j]), 9, P.blue, '#fff')); ctx.restore();
      g.box(px + 18, py + 6, 400, 100, '#ffffffee', P.line, 2, 14); g.text('sum of the squares', px + 38, py + 44, 25, P.rose, 'left', 650); g.text(Math.round(S).toLocaleString('en-US'), px + 38, py + 88, 38, P.ink, 'left', 750); g.text(`step ${Math.round(k)}`, px + 396, py + 88, 24, P.muted, 'right');
    } };
  });

  /* ---------- polynomial fits: the degree goes up, the training loss goes down ---------- */
  demo('polyfits', ({ ctx, W, H, P }) => {
    const g = pen(ctx, P), n = 20, x = [...Array(n)].map((_, i) => -5 + 10 * i / 19), y = DATA.poly.y.slice(), G = [...Array(1001)].map((_, i) => -5 + i / 100);
    // orthogonal polynomials on the 20 points (three-term recurrence): degree d adds one term c·q
    const dotp = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0); let q0 = x.map(() => 0), h0 = G.map(() => 0), b0 = 0, l = Math.sqrt(n), q = x.map(() => 1 / l), h = G.map(() => 1 / l), fit = x.map(() => 0), cur = G.map(() => 0); const curves = [], loss = [], known = { 1: 14.72, 2: 12.5, 5: 10.98 };   // losses of the original run; the points were read off its figure
    const need = c => { let left = 0; for (let k = 19; k > 5; k--) left += c[k] ** 2; const scale = (ks, v) => { const f = Math.sqrt(v / sum(ks.map(k => c[k] ** 2))); ks.forEach(k => c[k] *= f); }; scale([...Array(14)].map((_, i) => i + 6), known[5] ** 2); scale([3, 4, 5], known[2] ** 2 - known[5] ** 2); scale([2], known[1] ** 2 - known[2] ** 2); return c; };
    const Qs = [], Hs = [], C = []; for (let d = 0; d < n; d++) {
      const c = dotp(q, y.map((v, i) => v - fit[i])); fit = fit.map((v, i) => v + c * q[i]); C.push(c); Qs.push(q); Hs.push(h);
      const a = dotp(q.map((v, i) => v * x[i]), q), r = q.map((v, i) => (x[i] - a) * v - b0 * q0[i]), s = G.map((v, i) => (v - a) * h[i] - b0 * h0[i]), b = Math.sqrt(dotp(r, r)); q0 = q; h0 = h; q = r.map(v => v / b); h = s.map(v => v / b); b0 = b;
    }
    need(C); fit = x.map(() => 0); C.forEach((c, d) => { fit = fit.map((v, i) => v + c * Qs[d][i]); cur = cur.map((v, i) => v + c * Hs[d][i]); curves.push(cur); loss.push(Math.sqrt(sum(C.slice(d + 1).map(v => v * v)))); }); fit.forEach((v, i) => { y[i] = v; });
    curves.push(curves[19]); loss.push(loss[19]);               // 20 points: degree 19 already passes through all of them
    const panels = [['Linear', 0, 1], ['Quadratic', 1, 2], ['Degree 5', 2, 5], ['Degree 20', 5, 20]], at = [.2, 1.5, 2.6, 4.2], len = [.9, .7, 1.2, 4];
    const pw = (W - 160) / 2, ph = 292;
    return { dur: 8.6, draw(t) {
      ctx.clearRect(0, 0, W, H);
      panels.forEach(([name, from, to], k) => {
        const u = (t - at[k]) / len[k]; const x0 = 66 + k % 2 * (pw + 80), y0 = 46 + (k >> 1) * (ph + 72), s = g.axes(x0, y0, pw, ph, [-5.4, 5.4], [-30, 34], { xt: k > 1 ? [-4, -2, 0, 2, 4] : [], yt: k % 2 ? [] : [-20, 0, 20] });
        const d = mix(from, to, clamp(u) ** 1.0), i = Math.min(19, Math.floor(d)), f = d - i, on = u >= 0, col = k === 3 ? P.rose : P.green;
        g.text(u >= 1 || !on ? name : `Degree ${Math.max(1, Math.round(d))}`, x0 + pw / 2, y0 - 14, 28, on ? P.ink : '#a9bab4', 'center', 750);
        if (on) g.clip(x0, y0, pw, ph, () => g.path(G.map((v, j) => [s.X(v), s.Y(clamp(mix(curves[i][j], curves[i + 1][j], f), -90, 90))]), col, 5));
        x.forEach((v, j) => g.dot(s.X(v), s.Y(y[j]), 7, on ? P.blue : '#b9cde6'));
        if (on) { g.box(x0 + pw - 226, y0 + ph - 62, 216, 48, '#ffffffee', P.line, 2, 10); g.text('loss: ' + mix(loss[i], loss[i + 1], f).toFixed(2), x0 + pw - 118, y0 + ph - 29, 27, col, 'center', 700); }
      });
    } };
  });

  /* ---------- coefficient paths of lasso and ridge on the diabetes data ---------- */
  const paths = kind => ({ ctx, W, H, P }) => {
    const g = pen(ctx, P), A = DATA.gram, b = DATA.xty, p = 10, N = 442, ridge = kind === 'ridge', lo = -3, hi = ridge ? 2 : Math.log10(2.6), K = 120;
    const solve = a => { const M = A.map((r, i) => [...r.map((v, j) => v + (i === j ? a : 0)), b[i]]); for (let i = 0; i < p; i++) for (let r = i + 1; r < p; r++) { const f = M[r][i] / M[i][i]; for (let c = i; c <= p; c++) M[r][c] -= f * M[i][c]; } const w = Array(p); for (let i = p - 1; i >= 0; i--) w[i] = (M[i][p] - sum(w.slice(i + 1).map((v, k) => v * M[i][i + 1 + k]))) / M[i][i]; return w; };
    const L = []; let w = Array(p).fill(0);
    for (let k = K; k >= 0; k--) { const a = 10 ** mix(lo, hi, k / K); if (ridge) w = solve(a); else for (let it = 0; it < 4000; it++) { let mv = 0; for (let j = 0; j < p; j++) { const r = b[j] - sum(A[j].map((v, i) => i === j ? 0 : v * w[i])), nw = Math.sign(r) * Math.max(0, Math.abs(r) - N * a) / A[j][j]; mv = Math.max(mv, Math.abs(nw - w[j])); w[j] = nw; } if (mv < 1e-4) break; } L[k] = [...w]; }
    const col = [P.muted, P.violet, P.green, AMB, P.rose, P.blue, '#2f9d80', '#8a2fa8', P.blue, '#7a6a2a'], x0 = 92, y0 = 16, pw = W - 170, ph = H - 100, top = L[0].map((v, j) => [v, j]).sort((a, c) => c[0] - a[0]);
    const ly = []; let last = -99; top.forEach(([v, j]) => { ly[j] = v; });
    return { dur: 5.5, draw(t) {
      ctx.clearRect(0, 0, W, H); const s = g.axes(x0, y0, pw, ph, [lo, hi], [-900, 900], { xt: ridge ? [-3, -2, -1, 0, 1, 2] : [-3, -2, -1, 0], yt: [-800, -400, 0, 400, 800], fx: v => ({ '-3': '0.001', '-2': '0.01', '-1': '0.1', 0: '1', 1: '10', 2: '100' })[v], xl: 'α' });
      const u = clamp((t - .3) / 4.8), k = K * u, i = Math.min(K - 1, Math.floor(k)), f = k - i; g.line(x0, s.Y(0), x0 + pw, s.Y(0), '#9db3ab', 2);
      for (let j = 0; j < p; j++) { const pts = []; for (let q = 0; q <= i; q++) pts.push([s.X(mix(lo, hi, q / K)), s.Y(L[q][j])]); const v = mix(L[i][j], L[i + 1][j], f); pts.push([s.X(mix(lo, hi, k / K)), s.Y(v)]); g.path(pts, col[j], 4); g.dot(...pts.at(-1), 7, v === 0 ? '#fff' : col[j], col[j], 3); }
      [[2, 'bmi'], [8, 's5'], [4, 's1'], [3, 'bp'], [1, 'sex']].forEach(([j, n]) => g.text(n, s.X(lo) + 14, s.Y(L[0][j]) - 12, 23, col[j], 'left', 700));
      const cur = L[Math.round(k)], nz = cur.filter(v => v !== 0).length; g.box(x0 + pw - 268, y0 + 6, 268, 54, '#ffffffee', P.line, 2, 12); g.text(`non-zero: ${nz} of 10`, x0 + pw - 134, y0 + 42, 27, ridge ? P.blue : P.green, 'center', 700);
    } };
  };
  demo('lasso-path', paths('lasso')); demo('ridge-path', paths('ridge'));

  /* ---------- linear against logistic, while far away points come in ---------- */
  demo('logistic', ({ ctx, W, H, P }) => {
    const g = pen(ctx, P), xs = [...DATA.logi].sort((a, b) => a - b), n = xs.length, sig = v => 1 / (1 + Math.exp(-v));
    const lin = X => { const Y = X.map(v => v > 0 ? 1 : -1), mx = mean(X), my = mean(Y), a = sum(X.map((v, i) => (v - mx) * (Y[i] - my))) / sum(X.map(v => (v - mx) ** 2)); return [a, my - a * mx]; };
    const logi = X => { let a = 0, b = 0; for (let k = 0; k < 60; k++) { let g1 = a, g2 = 0, h11 = 1, h12 = 0, h22 = 1e-9; X.forEach(v => { const p = sig(a * v + b), e = p - (v > 0), q = p * (1 - p); g1 += e * v; g2 += e; h11 += q * v * v; h12 += q * v; h22 += q; }); const D = h11 * h22 - h12 * h12; a -= (h22 * g1 - h12 * g2) / D; b -= (h11 * g2 - h12 * g1) / D; } return [a, b]; };   // same penalty as scikit-learn, C = 1
    const m0 = xs.filter(v => v < 3).length, S = []; for (let m = m0; m <= n; m++) S.push([lin(xs.slice(0, m)), logi(xs.slice(0, m))]);
    const at = m => .8 + 5.2 * (m - m0) / (n - m0);
    return { dur: 7, draw(t) {
      ctx.clearRect(0, 0, W, H); const s = g.axes(80, 16, W - 100, H - 90, [-10.5, 17], [-1.7, 1.9], { xt: [-10, -5, 0, 5, 10, 15], yt: [-1.5, -1, -.5, 0, .5, 1, 1.5], xl: 'x', fy: v => v.toFixed(1) });
      const k = clamp((t - .8) / 5.2) * (n - m0), i = Math.min(S.length - 2, Math.floor(k)), f = k - i, L = [0, 1].map(j => mix(S[i][0][j], S[i + 1][0][j], f)), Q = [0, 1].map(j => mix(S[i][1][j], S[i + 1][1][j], f));
      const cut = [-L[1] / L[0], -Q[1] / Q[0]];
      g.line(s.X(cut[0]), s.Y(-1.5), s.X(cut[0]), s.Y(1.5), P.rose, 3.5, [14, 10]); g.line(s.X(cut[1]), s.Y(-1.5), s.X(cut[1]), s.Y(1.5), P.green, 3.5, [14, 10]);
      g.clip(80, 16, W - 100, H - 90, () => { g.path([-10.5, 17].map(v => [s.X(v), s.Y(L[0] * v + L[1])]), P.rose, 5); g.path([...Array(331)].map((_, j) => { const v = -10.5 + j / 12; return [s.X(v), s.Y(2 * sig(Q[0] * v + Q[1]) - 1)]; }), P.green, 5); });
      xs.forEach((v, j) => { const u = j < m0 ? 1 : part(t, at(j) - .35, at(j)); if (u > 0) g.fade(u, () => g.cross(s.X(v), s.Y(v > 0 ? 1 : -1) - (1 - u) * 60, 9, P.blue, 3.5)); });
      const lx = W - 470, ly = H - 268; g.box(lx, ly, 440, 176, '#ffffffee', P.line, 2, 14); g.cross(lx + 40, ly + 38, 9, P.blue, 3.5); g.text('data, label = sign(x)', lx + 82, ly + 47, 26, P.ink, 'left'); g.line(lx + 18, ly + 88, lx + 62, ly + 88, P.rose, 5); g.text('linear regression', lx + 82, ly + 97, 26, P.ink, 'left'); g.line(lx + 18, ly + 138, lx + 62, ly + 138, P.green, 5); g.text('logistic regression', lx + 82, ly + 147, 26, P.ink, 'left');
      const lab = (v, c, y) => g.text(v.toFixed(2).replace('-', '−'), s.X(v), y, 25, c, 'center', 700); lab(cut[0], P.rose, s.Y(1.5) - 10); lab(cut[1], P.green, s.Y(-1.5) + 28);
    } };
  });

  /* ---------- SVM: turn the street until it is as wide as possible ---------- */
  demo('margin', ({ ctx, W, H, P }) => {
    ctx.scale(H / 780, H / 780); const g = pen(ctx, P), A = [[283, 81], [217, 130], [362, 106], [301, 186], [411, 161], [217, 265], [283, 306], [402, 282]], B = [[742, 400], [649, 447], [817, 488], [739, 521], [898, 532], [483, 614], [605, 601], [672, 626]];
    const at = a => { const u = [Math.cos(a), Math.sin(a)], d = q => q[0] * u[0] + q[1] * u[1], lo = Math.max(...A.map(d)), hi = Math.min(...B.map(d)); return { u, d, lo, hi, m: hi - lo }; };
    let best = 0, amin = 9, amax = -9; for (let a = 0; a < 1.57; a += .0005) { const m = at(a).m; if (m > at(best).m) best = a; if (m > 0) { amin = Math.min(amin, a); amax = Math.max(amax, a); } }
    const keys = [[0, amin + .02], [2.2, amax - .02], [4, mix(amin, best, .45)], [5.4, best], [7, best]];
    return { dur: 7, draw(t) {
      ctx.clearRect(0, 0, 1000, 780); let k = 0; while (k < keys.length - 2 && t > keys[k + 1][0]) k++; const a = mix(keys[k][1], keys[k + 1][1], part(t, keys[k][0], keys[k + 1][0])), s = at(a), end = part(t, 5.4, 6), full = clamp(s.m / at(best).m);
      const pt = (c, e) => [s.u[0] * c - s.u[1] * e, s.u[1] * c + s.u[0] * e], ln = (c, col, w, dash) => g.line(...pt(c, -1500), ...pt(c, 1500), col, w, dash);
      g.clip(62, 14, 938, 704, () => { ctx.beginPath(); [[s.lo, -1500], [s.lo, 1500], [s.hi, 1500], [s.hi, -1500]].forEach(q => ctx.lineTo(...pt(...q))); ctx.fillStyle = P.greenBg; ctx.fill(); ln(s.lo, P.ink, 4, [16, 12]); ln(s.hi, P.ink, 4, [16, 12]); ln((s.lo + s.hi) / 2, P.green, 6, []); });
      g.line(60, 720, 60, 30, P.ink, 4); g.line(60, 720, 936, 720, P.ink, 4); ctx.fillStyle = P.ink; for (const q of [[[50, 34], [60, 10], [70, 34]], [[930, 710], [954, 720], [930, 730]]]) { ctx.beginPath(); q.forEach(p => ctx.lineTo(...p)); ctx.fill(); }
      A.forEach(q => g.dot(...q, 15, P.ink)); B.forEach(q => g.dot(...q, 14, '#fff', P.ink, 4));
      [...A.filter(q => Math.abs(s.d(q) - s.lo) < 2.5), ...B.filter(q => Math.abs(s.d(q) - s.hi) < 2.5)].forEach(q => g.dot(...q, 25, null, P.rose, 5));
      const cm = (s.lo + s.hi) / 2, f = Math.min((s.u[0] * cm - 215) / Math.max(.1, s.u[1]), (560 - s.u[1] * cm) / Math.max(.1, s.u[0])), p1 = pt(s.lo, f), p2 = pt(s.hi, f); g.line(...p1, ...p2, P.amber, 5); g.dot(...p1, 9, P.amber); g.dot(...p2, 9, P.amber);
      { const q = pt(cm, f + 70); g.box(q[0] - 44 * s.u[1] - 68, q[1] - 20, 136, 44, P.greenBg, null, 0, 10); g.text('2 / ||w||', q[0] - 44 * s.u[1], q[1] + 12, 32, P.amber, 'center', 700); }
      g.fade(end, () => [['w·x − b = 1', s.lo, -250, -16, P.ink], ['w·x − b = 0', (s.lo + s.hi) / 2, -350, -16, P.green], ['w·x − b = −1', s.hi, -455, 48, P.ink]].forEach(([str, c, q, dy, col]) => { ctx.save(); ctx.translate(...pt(c, q)); ctx.rotate(a - Math.PI / 2); g.text(str, 0, dy, 32, col, 'center', 700); ctx.restore(); }));
      g.text('x₂', 26, 50, 34, P.ink, 'center', 700); g.text('x₁', 952, 766, 34, P.ink, 'center', 700);
    } };
  });

  /* ---------- lifting the circle: the decision function on the five features ---------- */
  demo('lift', ({ ctx, W, H, P }) => {
    const g = pen(ctx, P), c = DATA.circ, w = DATA.w, pts = []; for (let i = 0; i < c.length; i += 2) pts.push([c[i], c[i + 1]]);
    const F = (x, y) => w[0] * x + w[1] * y + w[2] * x * x + w[3] * y * y + w[4] * x * y + w[5], n = 14, R = 1.6;
    return { dur: 7, draw(t) {
      ctx.clearRect(0, 0, W, H); const u = part(t, .8, 3.4), pl = part(t, 3.6, 4.5), az = mix(-.15, .62, part(t, .8, 7)), el = mix(1.15, .36, part(t, .6, 3.2)), ca = Math.cos(az), sa = Math.sin(az), ce = Math.cos(el), se = Math.sin(el);
      const pr = (x, y, z) => { const X = x * ca - y * sa, Y = x * sa + y * ca, Z = z * u / 26; return [W / 2 + X * 150, H * mix(.5, .66, u) - (Y * se + Z * ce) * 150, -Y * ce + Z * se]; };
      const quads = []; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const q = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map(([a, b]) => { const x = -R + 2 * R * a / n, y = -R + 2 * R * b / n; return [x, y, F(x, y)]; }), z = mean(q.map(v => v[2])); quads.push({ z, p: q.map(v => pr(...v)), d: mean(q.map(v => pr(...v)[2])) }); }
      const plane = () => g.fade(pl, () => { const q = [[-R, -R], [R, -R], [R, R], [-R, R]].map(([x, y]) => pr(x, y, 0)); ctx.beginPath(); q.forEach(p => ctx.lineTo(p[0], p[1])); ctx.closePath(); ctx.fillStyle = 'rgba(106,69,176,.16)'; ctx.fill(); ctx.strokeStyle = P.violet; ctx.lineWidth = 3; ctx.stroke(); });
      const dots = s => pts.map(([x, y]) => [x, y, F(x, y)]).filter(p => s ? p[2] > 0 : p[2] <= 0).map(p => [pr(...p), p]).sort((a, b) => a[0][2] - b[0][2]).forEach(([q]) => g.dot(q[0], q[1], 8, s ? AMB : P.blue, '#fff', 2));
      const face = up => quads.filter(q => (q.z > 0) === up).sort((a, b) => a.d - b.d).forEach(q => { ctx.beginPath(); q.p.forEach(p => ctx.lineTo(p[0], p[1])); ctx.closePath(); ctx.fillStyle = up ? 'rgba(217,130,0,.10)' : 'rgba(29,95,174,.12)'; ctx.fill(); ctx.strokeStyle = 'rgba(86,113,106,.32)'; ctx.lineWidth = 1.5; ctx.stroke(); });
      face(false); dots(false); plane(); face(true); dots(true);
      g.fade(pl, () => { ctx.beginPath(); for (let k = 0; k <= 90; k++) { const a = k / 90 * 2 * Math.PI, X = Math.cos(a), Y = Math.sin(a); let lo = .2, hi = 1.6; for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; F(m * X, m * Y) > 0 ? hi = m : lo = m; } const q = pr(lo * X, lo * Y, 0); ctx.lineTo(q[0], q[1]); } ctx.strokeStyle = P.ink; ctx.lineWidth = 5; ctx.stroke(); const q = pr(-R, -R, 0); g.text('height 0', q[0], q[1] + 32, 26, P.violet, 'center', 700); });
    } };
  });

  /* ---------- decision tree: one cut at a time ---------- */
  demo('treecuts', ({ ctx, W, H, P }) => {
    const g = pen(ctx, P), s = DATA.iris, pts = []; for (let i = 0; i < 150; i++) pts.push([+s.slice(i * 4, i * 4 + 2) / 10, +s.slice(i * 4 + 2, i * 4 + 4) / 10, Math.floor(i / 50)]);
    const cnt = a => [0, 1, 2].map(k => a.filter(p => p[2] === k).length), gini = a => { const c = cnt(a), n = a.length; return 1 - sum(c.map(v => (v / n) ** 2)); }, maj = a => { const c = cnt(a); return c.indexOf(Math.max(...c)); };
    const xa = 3.3, xb = 8.9, ya = 1, yb = 5.4, cuts = [];          // the box each node covers
    const root = { a: pts, b: [xa, xb, ya, yb], d: 0 }, queue = [root], leaves = [];
    while (queue.length) { const q = queue.shift(); if (q.d === 4 || gini(q.a) === 0) { continue; } let best = null; for (const f of [0, 1]) { const v = [...new Set(q.a.map(p => p[f]))].sort((a, b) => a - b); for (let i = 1; i < v.length; i++) { const c = (v[i] + v[i - 1]) / 2, l = q.a.filter(p => p[f] <= c), r = q.a.filter(p => p[f] > c), m = (l.length * gini(l) + r.length * gini(r)) / q.a.length; if (!best || m < best.m - 1e-9) best = { m, f, c, l, r }; } } const b = q.b, L = [...b], R = [...b]; L[best.f * 2 + 1] = best.c; R[best.f * 2] = best.c; q.cut = best; q.k = cuts.length; q.kids = [{ a: best.l, b: L, d: q.d + 1 }, { a: best.r, b: R, d: q.d + 1 }]; cuts.push(q); queue.push(...q.kids); }
    const T = .75, REG = ['#dbece6', '#dee9f7', '#fcebcc'], C = [P.green, P.blue, AMB], x0 = 92, y0 = 14, pw = W - 110, ph = H - 100;
    return { dur: .6 + cuts.length * T + .8, draw(t) {
      ctx.clearRect(0, 0, W, H); const X = v => x0 + (v - xa) / (xb - xa) * pw, Y = v => y0 + ph - (v - ya) / (yb - ya) * ph, k = (t - .6) / T;
      const paint = (n, f = 1) => { const [a, b, c, d] = n.b; g.fade(f, () => { ctx.fillStyle = REG[maj(n.a)]; ctx.fillRect(X(a) - .5, Y(d) - .5, X(b) - X(a) + 1, Y(c) - Y(d) + 1); }); if (n.kids && k > n.k) n.kids.forEach(q => paint(q, ease(k - n.k))); };
      if (t > .1) paint(root); else { ctx.fillStyle = REG[0]; ctx.fillRect(x0, y0, pw, ph); }
      const done = t >= .6 + cuts.length * T;
      const cls = (x, y) => { let q = root; while (q.kids) q = q.kids[(q.cut.f ? y : x) <= q.cut.c ? 0 : 1]; return maj(q.a); };
      const outline = () => cuts.forEach(q => { const { f, c } = q.cut, [a, b, l, h] = q.b, lo = f ? a : l, hi = f ? b : h; let from = null; for (let i = 0; i <= 400; i++) { const v = mix(lo, hi, i / 400), w = mix(lo, hi, (i + .5) / 400), diff = i < 400 && (f ? cls(w, c - .001) !== cls(w, c + .001) : cls(c - .001, w) !== cls(c + .001, w)); if (diff && from === null) from = v; if (!diff && from !== null) { f ? g.line(X(from), Y(c), X(v), Y(c), P.ink, 4) : g.line(X(c), Y(from), X(c), Y(v), P.ink, 4); from = null; } } });
      if (done) outline(); else cuts.forEach(q => { if (k <= q.k) return; const u = ease((k - q.k) * 1.6), { f, c } = q.cut, [a, b, l, h] = q.b, now = k < q.k + 1, col = now ? P.rose : P.ink, w = now ? 6 : 4; f ? g.line(X(a), Y(c), X(mix(a, b, u)), Y(c), col, w) : g.line(X(c), Y(l), X(c), Y(mix(l, h, u)), col, w); });
      pts.forEach(p => g.dot(X(p[0]), Y(p[1]), 7.5, C[p[2]], '#fff', 1.5));
      g.axes(x0, y0, pw, ph, [xa, xb], [ya, yb], {}); [4, 5, 6, 7, 8].forEach(v => g.text(v, X(v), y0 + ph + 34, 24)); [1, 2, 3, 4, 5].forEach(v => g.text(v.toFixed(1), x0 - 10, Y(v) + 8, 24, P.muted, 'right')); g.text('sepal length (cm)', x0 + pw / 2, H - 12, 26, P.ink); ctx.save(); ctx.translate(26, y0 + ph / 2); ctx.rotate(-Math.PI / 2); g.text('sepal width (cm)', 0, 0, 26, P.ink); ctx.restore();
      g.box(X(8.9) - 208, y0 + 14, 194, 132, '#ffffffee', P.line, 2, 12); ['setosa', 'versicolor', 'virginica'].forEach((v, i) => { g.dot(X(8.9) - 184, y0 + 42 + i * 38, 8, C[i]); g.text(v, X(8.9) - 166, y0 + 50 + i * 38, 25, P.ink, 'left'); });
      if (!done && k > 0) { const q = cuts[Math.min(cuts.length - 1, Math.floor(k))]; g.box(x0 + 16, y0 + 14, 470, 58, '#fff', P.rose, 3, 12); g.text(`cut ${q.k + 1}: sepal ${['length', 'width'][q.cut.f]} ≤ ${q.cut.c.toFixed(2)}`, x0 + 34, y0 + 53, 28, P.rose, 'left', 700); }
      g.fade(part(t, .6 + cuts.length * T, .6 + cuts.length * T + .6), () => [[7.2, 3.6], [7.7, 3.8], [7.9, 3.8], [7.7, 2.6]].forEach(([a, b]) => { ctx.setLineDash([12, 8]); g.box(X(a - .09), Y(b + .16), X(.18) - X(0), Y(0) - Y(.32), null, P.violet, 4, 2); ctx.setLineDash([]); }));
    } };
  });

  /* ---------- gradient boosting: small trees, added one after another ---------- */
  demo('boosting', ({ ctx, W, H, P }) => {
    const g = pen(ctx, P), r = rng(5), n = 60, x = [...Array(n)].map((_, i) => (i + .5) / n), y = x.map(v => Math.sin(v * 7) * 1.1 + (v > .62 ? .9 : 0) + gauss(r) * .16), lr = .5, M = 24;
    const pred = [x.map(() => mean(y))], stumps = []; for (let m = 0; m < M; m++) { const e = y.map((v, i) => v - pred[m][i]); let b = { s: 1e9 }; for (let i = 3; i < n - 2; i++) { const l = mean(e.slice(0, i)), q = mean(e.slice(i)), s = sum(e.map((v, j) => (v - (j < i ? l : q)) ** 2)); if (s < b.s) b = { s, i, l, q }; } stumps.push(b); pred.push(pred[m].map((v, j) => v + lr * (j < b.i ? b.l : b.q))); }
    const mse = pred.map(p => mean(p.map((v, i) => (v - y[i]) ** 2)));
    const start = m => .5 + (m < 4 ? m * 1.1 : 4.4 + (m - 4) * .2), end = start(M) + .4;
    return { dur: end, draw(t) {
      ctx.clearRect(0, 0, W, H); let m = 0; while (m < M && t >= start(m + 1)) m++; const len = m < 4 ? 1.1 : .2, u = m < M ? clamp((t - start(m)) / len) : 0, add = ease((u - .5) * 2), pw = (W - 170) / 2, ph = H - 92, y0 = 56;
      const step = (s, X, Y, f, col, w) => { const p = []; for (let i = 0; i < n; i++) { p.push([X(i / n), Y(f(i))], [X((i + 1) / n), Y(f(i))]); } g.path(p, col, w); };
      const cur = pred[m], nx = pred[Math.min(M, m + 1)], show = i => mix(cur[i], nx[i], add);
      const a = g.axes(20, y0, pw, ph, [0, 1], [-1.9, 2.2]), b = g.axes(pw + 150, y0, pw, ph, [0, 1], [-1.9, 2.2]);
      const k = Math.min(M, m + (u > .5 ? 1 : 0)); g.text(k === 1 ? '1 tree added up' : `${k} trees added up`, 20 + pw / 2, 34, 28, P.green, 'center', 700); g.text('what is left, and the next tree', pw + 150 + pw / 2, 34, 28, P.rose, 'center', 700); g.text('+', pw + 85, y0 + ph / 2 + 18, 60, P.muted, 'center', 700);
      x.forEach((v, i) => { g.dot(a.X(v), a.Y(y[i]), 6.5, P.blue); }); step(0, a.X, a.Y, show, P.green, 6);
      b.X && g.line(b.X(0), b.Y(0), b.X(1), b.Y(0), '#9db3ab', 2); x.forEach((v, i) => g.dot(b.X(v), b.Y(y[i] - show(i)), 6.5, 'rgba(179,54,74,.65)'));
      if (m < M && t > start(0)) { const s = stumps[m]; g.fade(1 - clamp((u - .8) * 5) * (m < 4 ? 1 : 0), () => step(0, b.X, i => b.Y(0) + (b.Y(1) - b.Y(0)) * (lr * (i)), i => (i < s.i ? s.l : s.q), P.amber, 6)); }
      g.text(`mean squared error ${(mix(mse[m], mse[Math.min(M, m + 1)], add)).toFixed(3)}`, 20 + pw - 14, y0 + ph - 18, 26, P.ink, 'right', 650);
    } };
  });

  /* ---------- k-means on the digits (first two principal components) ---------- */
  demo('kmeans', ({ ctx, W, H, P }) => {
    const g = pen(ctx, P), Z = unpack(DATA.dig, 10), K = 10, r = rng(9), pal = [[191, 224, 211], [198, 220, 243], [243, 219, 168], [242, 201, 207], [220, 207, 242], [228, 239, 185], [246, 207, 174], [185, 227, 234], [217, 222, 220], [207, 210, 246]];
    const xs = Z.map(p => p[0]), ys = Z.map(p => p[1]), xa = Math.min(...xs) - 1, xb = Math.max(...xs) + 1, ya = Math.min(...ys) - 1, yb = Math.max(...ys) + 1, X = v => (v - xa) / (xb - xa) * W, Y = v => H - (v - ya) / (yb - ya) * H;
    const near = (C, p) => { let b = 0, d = 1e9; for (let k = 0; k < K; k++) { const q = (p[0] - C[k][0]) ** 2 + (p[1] - C[k][1]) ** 2; if (q < d) d = q, b = k; } return [b, d]; };
    const all = [[...Array(K)].map(() => Z[Math.floor(r() * Z.length)])], cost = []; for (let it = 0; it < 100; it++) { const C = all.at(-1), S = C.map(() => [0, 0, 0]); let J = 0; Z.forEach(p => { const [k, d] = near(C, p); J += d; S[k][0] += p[0]; S[k][1] += p[1]; S[k][2]++; }); cost.push(J); const N = S.map((s, k) => s[2] ? [s[0] / s[2], s[1] / s[2]] : C[k]); if (Math.max(...N.map((q, k) => Math.hypot(q[0] - C[k][0], q[1] - C[k][1]))) < .01) break; all.push(N); }
    const n = all.length - 1, GW = Math.round(W / 3), GH = Math.round(H / 3), off = document.createElement('canvas'); off.width = GW; off.height = GH; const oc = off.getContext('2d'), im = oc.createImageData(GW, GH);
    const time = k => 1 + (k < 5 ? k * .7 : 3.5 + (k - 5) * 3.5 / Math.max(1, n - 5));
    return { dur: time(n) + .6, draw(t) {
      let i = 0; while (i < n && t >= time(i + 1)) i++; const f = i < n ? ease((t - time(i)) / (Math.min(.6, time(i + 1) - time(i)))) : 0, C = all[i].map((c, k) => i < n && t > time(i) ? [mix(c[0], all[i + 1][k][0], f), mix(c[1], all[i + 1][k][1], f)] : c);
      for (let y = 0, q = 0; y < GH; y++) for (let x = 0; x < GW; x++) { const c = pal[near(C, [xa + (x + .5) / GW * (xb - xa), yb - (y + .5) / GH * (yb - ya)])[0]]; im.data[q++] = c[0]; im.data[q++] = c[1]; im.data[q++] = c[2]; im.data[q++] = 255; }
      oc.putImageData(im, 0, 0); ctx.drawImage(off, 0, 0, W, H); ctx.fillStyle = P.ink; Z.forEach(p => { ctx.beginPath(); ctx.arc(X(p[0]), Y(p[1]), 2.4, 0, 7); ctx.fill(); });
      all[0].forEach((_, k) => { if (n && i > 0) { const tr = all.slice(0, i + 1).map(a => [X(a[k][0]), Y(a[k][1])]); tr.push([X(C[k][0]), Y(C[k][1])]); g.path(tr, 'rgba(179,54,74,.55)', 3); } });
      C.forEach(([x, y]) => { g.cross(X(x), Y(y), 14, '#fff', 14); g.cross(X(x), Y(y), 14, P.rose, 8); });
      g.box(16, 16, 260, 54, '#ffffffee', P.line, 2, 12); g.text(`iteration ${i + (t > time(i) && i < n ? 1 : 0)}`, 146, 52, 28, P.ink, 'center', 700);
    } };
  });

  /* ---------- DBSCAN: clusters grow from core sample to core sample ---------- */
  demo('dbscan', ({ ctx, W, H, P }) => {
    const g = pen(ctx, P), Z = unpack(DATA.db, 500), n = Z.length, eps = .3, min = 10, nb = Z.map(p => Z.map((q, j) => j).filter(j => Math.hypot(p[0] - Z[j][0], p[1] - Z[j][1]) <= eps)), core = nb.map(a => a.length >= min), lab = Array(n).fill(-1), when = Array(n).fill(1e9), par = Array(n).fill(-1);
    // breadth first from one core sample of each cluster; every round goes one step further
    let c = 0; const seeds = []; let rounds = 0; for (let i = 0; i < n; i++) if (core[i] && lab[i] < 0) { let mx = [], q = [i]; const all = [i]; lab[i] = c; when[i] = 0; seeds.push(i); let d = 0; while (q.length) { d++; const nx = []; q.forEach(a => { if (core[a]) nb[a].forEach(b => { if (lab[b] < 0) { lab[b] = c; when[b] = d; par[b] = a; nx.push(b); } }); }); q = nx; } rounds = Math.max(rounds, d); c++; }
    const D = 5.2, xa = -2.45, xb = 2.55, ya = -2.35, yb = 2.35, s0 = { x: 80, y: 10, w: W - 96, h: H - 56 }, col = [P.blue, AMB, P.green];
    return { dur: 1 + D + .8, draw(t) {
      ctx.clearRect(0, 0, W, H); const s = g.axes(s0.x, s0.y, s0.w, s0.h, [xa, xb], [ya, yb], { xt: [-2, -1, 0, 1, 2], yt: [-2, -1, 0, 1, 2] }), k = (t - 1) / D * rounds, rx = s.X(eps) - s.X(0), ry = s.Y(0) - s.Y(eps);
      if (k < rounds) Z.forEach((p, i) => { const age = k - when[i]; if (core[i] && age >= -.3 && age < 1.2 && t > .3) { ctx.beginPath(); ctx.ellipse(s.X(p[0]), s.Y(p[1]), rx, ry, 0, 0, 7); ctx.strokeStyle = col[lab[i]]; ctx.globalAlpha = .5 * (1 - Math.abs(age - .45) / .8); ctx.lineWidth = 2; ctx.stroke(); ctx.globalAlpha = 1; } });
      const end = part(t, 1 + D, 1 + D + .5);
      Z.forEach((p, i) => { const x = s.X(p[0]), y = s.Y(p[1]), u = clamp((k - when[i]) * 1.4 + (when[i] === 0 ? 1 : 0)); if (lab[i] < 0) { end > 0 ? g.fade(end, () => g.cross(x, y, 7, P.ink, 3.5)) : g.dot(x, y, 5, '#b7c6c0'); return; } if (u <= 0) return g.dot(x, y, 5, '#b7c6c0'); g.fade(core[i] ? .88 : 1, () => g.dot(x, y, core[i] ? mix(5, 10, u) : 5, col[lab[i]], '#fff', 1.2)); });
      g.box(s0.x + 16, s0.y + 8, 150, 48, '#ffffffee', P.line, 2, 10); g.cross(s0.x + 42, s0.y + 32, 7, P.ink, 3.5); g.text('noise', s0.x + 62, s0.y + 41, 26, P.ink, 'left');
      g.fade(1 - end, () => { const x = s0.x + s0.w - 210, y = s0.y + s0.h - 62; ctx.beginPath(); ctx.ellipse(x, y + 10, rx, ry, 0, 0, 7); ctx.strokeStyle = P.muted; ctx.lineWidth = 3; ctx.stroke(); g.line(x, y + 10, x + rx, y + 10, P.muted, 3); g.dot(x, y + 10, 5, P.muted); g.text(`eps = ${eps}`, x + rx + 16, y + 19, 26, P.ink, 'left', 650); });
    } };
  });

  /* ---------- PCA: turn a direction until the projected variance is largest ---------- */
  demo('pca', ({ ctx, W, H, P }) => {
    const g = pen(ctx, P), r = rng(11), n = 5000, Q = [...Array(n)].map(() => { const a = 3 * gauss(r), b = gauss(r); return [1 + .866 * a - .5 * b, 3 + .5 * a + .866 * b]; }), m = [mean(Q.map(q => q[0])), mean(Q.map(q => q[1]))], cv = (i, j) => mean(Q.map(q => (q[i] - m[i]) * (q[j] - m[j]))), a = cv(0, 0), b = cv(0, 1), c = cv(1, 1);
    const V = th => a * Math.cos(th) ** 2 + 2 * b * Math.cos(th) * Math.sin(th) + c * Math.sin(th) ** 2, best = .5 * Math.atan2(2 * b, a - c), off = document.createElement('canvas');
    const x0 = 62, y0 = 10, sz = Math.min(W - 76, H - 58), k = sz / 18, X = v => x0 + (v + 8) * k, Y = v => y0 + sz - (v + 6) * k; off.width = W * 1.5; off.height = H * 1.5; const oc = off.getContext('2d'); oc.scale(1.5, 1.5); oc.fillStyle = 'rgba(29,95,174,.16)'; Q.forEach(q => { if (q[0] < -8 || q[0] > 10 || q[1] < -6 || q[1] > 12) return; oc.beginPath(); oc.arc(X(q[0]), Y(q[1]), 3.4, 0, 7); oc.fill(); });
    const t0 = best - Math.PI * .92, some = Q.slice(0, 46);
    return { dur: 7, draw(t) {
      ctx.clearRect(0, 0, W, H); g.axes(x0, y0, sz, sz, [-8, 10], [-6, 12], { xt: [-8, -4, 0, 4, 8], yt: [-4, 0, 4, 8, 12], fx: v => String(v).replace('-', '−'), fy: v => String(v).replace('-', '−') }); ctx.drawImage(off, 0, 0, W, H);
      const u = part(t, .5, 5.4), th = mix(t0, best, u), d = [Math.cos(th), Math.sin(th)], end = part(t, 5.5, 6.4), P0 = [X(m[0]), Y(m[1])];
      g.clip(x0, y0, sz, sz, () => {
        g.fade(1 - end, () => { g.line(X(m[0] - 20 * d[0]), Y(m[1] - 20 * d[1]), X(m[0] + 20 * d[0]), Y(m[1] + 20 * d[1]), P.green, 3); some.forEach(q => { const s = (q[0] - m[0]) * d[0] + (q[1] - m[1]) * d[1], z = [m[0] + s * d[0], m[1] + s * d[1]]; g.line(X(q[0]), Y(q[1]), X(z[0]), Y(z[1]), 'rgba(8,125,102,.28)', 2); g.dot(X(q[0]), Y(q[1]), 4.5, P.blue); g.dot(X(z[0]), Y(z[1]), 5.5, P.green); }); });
        const pts = [], steps = Math.max(2, Math.round(160 * u)); for (let i = 0; i <= steps; i++) { const q = mix(t0, th, i / steps), s = Math.sqrt(V(q)); pts.push([X(m[0] + s * Math.cos(q)), Y(m[1] + s * Math.sin(q))]); } g.path(pts, 'rgba(168,90,0,.75)', 3.5);
      });
      const s1 = Math.sqrt(V(th)); g.arrow(...P0, X(m[0] + s1 * d[0]), Y(m[1] + s1 * d[1]), P.rose, 6); g.fade(end, () => { const s2 = Math.sqrt(V(best + Math.PI / 2)); g.arrow(...P0, X(m[0] - s2 * Math.sin(best)), Y(m[1] + s2 * Math.cos(best)), P.rose, 6); });
      g.box(x0 + 14, y0 + 10, 316, 58, '#ffffffee', P.line, 2, 12); g.text(`‖Xw‖² / n = ${V(th).toFixed(2)}`, x0 + 172, y0 + 49, 29, P.ink, 'center', 700);
    } };
  });
})();
