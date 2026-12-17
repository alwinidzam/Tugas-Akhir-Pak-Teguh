/*
   Licensed to the Apache Software Foundation (ASF) under one or more
   contributor license agreements.  See the NOTICE file distributed with
   this work for additional information regarding copyright ownership.
   The ASF licenses this file to You under the Apache License, Version 2.0
   (the "License"); you may not use this file except in compliance with
   the License.  You may obtain a copy of the License at

       http://www.apache.org/licenses/LICENSE-2.0

   Unless required by applicable law or agreed to in writing, software
   distributed under the License is distributed on an "AS IS" BASIS,
   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   See the License for the specific language governing permissions and
   limitations under the License.
*/
$(document).ready(function() {

    $(".click-title").mouseenter( function(    e){
        e.preventDefault();
        this.style.cursor="pointer";
    });
    $(".click-title").mousedown( function(event){
        event.preventDefault();
    });

    // Ugly code while this script is shared among several pages
    try{
        refreshHitsPerSecond(true);
    } catch(e){}
    try{
        refreshResponseTimeOverTime(true);
    } catch(e){}
    try{
        refreshResponseTimePercentiles();
    } catch(e){}
});


var responseTimePercentilesInfos = {
        data: {"result": {"minY": 116.0, "minX": 0.0, "maxY": 855.0, "series": [{"data": [[0.0, 116.0], [0.1, 116.0], [0.2, 116.0], [0.3, 116.0], [0.4, 116.0], [0.5, 116.0], [0.6, 116.0], [0.7, 116.0], [0.8, 116.0], [0.9, 116.0], [1.0, 116.0], [1.1, 116.0], [1.2, 116.0], [1.3, 116.0], [1.4, 116.0], [1.5, 116.0], [1.6, 116.0], [1.7, 116.0], [1.8, 116.0], [1.9, 116.0], [2.0, 117.0], [2.1, 117.0], [2.2, 117.0], [2.3, 117.0], [2.4, 117.0], [2.5, 117.0], [2.6, 117.0], [2.7, 117.0], [2.8, 117.0], [2.9, 117.0], [3.0, 117.0], [3.1, 117.0], [3.2, 117.0], [3.3, 117.0], [3.4, 117.0], [3.5, 117.0], [3.6, 117.0], [3.7, 117.0], [3.8, 117.0], [3.9, 117.0], [4.0, 129.0], [4.1, 129.0], [4.2, 129.0], [4.3, 129.0], [4.4, 129.0], [4.5, 129.0], [4.6, 129.0], [4.7, 129.0], [4.8, 129.0], [4.9, 129.0], [5.0, 129.0], [5.1, 129.0], [5.2, 129.0], [5.3, 129.0], [5.4, 129.0], [5.5, 129.0], [5.6, 129.0], [5.7, 129.0], [5.8, 129.0], [5.9, 129.0], [6.0, 142.0], [6.1, 142.0], [6.2, 142.0], [6.3, 142.0], [6.4, 142.0], [6.5, 142.0], [6.6, 142.0], [6.7, 142.0], [6.8, 142.0], [6.9, 142.0], [7.0, 142.0], [7.1, 142.0], [7.2, 142.0], [7.3, 142.0], [7.4, 142.0], [7.5, 142.0], [7.6, 142.0], [7.7, 142.0], [7.8, 142.0], [7.9, 142.0], [8.0, 162.0], [8.1, 162.0], [8.2, 162.0], [8.3, 162.0], [8.4, 162.0], [8.5, 162.0], [8.6, 162.0], [8.7, 162.0], [8.8, 162.0], [8.9, 162.0], [9.0, 162.0], [9.1, 162.0], [9.2, 162.0], [9.3, 162.0], [9.4, 162.0], [9.5, 162.0], [9.6, 162.0], [9.7, 162.0], [9.8, 162.0], [9.9, 162.0], [10.0, 177.0], [10.1, 177.0], [10.2, 177.0], [10.3, 177.0], [10.4, 177.0], [10.5, 177.0], [10.6, 177.0], [10.7, 177.0], [10.8, 177.0], [10.9, 177.0], [11.0, 177.0], [11.1, 177.0], [11.2, 177.0], [11.3, 177.0], [11.4, 177.0], [11.5, 177.0], [11.6, 177.0], [11.7, 177.0], [11.8, 177.0], [11.9, 177.0], [12.0, 190.0], [12.1, 190.0], [12.2, 190.0], [12.3, 190.0], [12.4, 190.0], [12.5, 190.0], [12.6, 190.0], [12.7, 190.0], [12.8, 190.0], [12.9, 190.0], [13.0, 190.0], [13.1, 190.0], [13.2, 190.0], [13.3, 190.0], [13.4, 190.0], [13.5, 190.0], [13.6, 190.0], [13.7, 190.0], [13.8, 190.0], [13.9, 190.0], [14.0, 208.0], [14.1, 208.0], [14.2, 208.0], [14.3, 208.0], [14.4, 208.0], [14.5, 208.0], [14.6, 208.0], [14.7, 208.0], [14.8, 208.0], [14.9, 208.0], [15.0, 208.0], [15.1, 208.0], [15.2, 208.0], [15.3, 208.0], [15.4, 208.0], [15.5, 208.0], [15.6, 208.0], [15.7, 208.0], [15.8, 208.0], [15.9, 208.0], [16.0, 218.0], [16.1, 218.0], [16.2, 218.0], [16.3, 218.0], [16.4, 218.0], [16.5, 218.0], [16.6, 218.0], [16.7, 218.0], [16.8, 218.0], [16.9, 218.0], [17.0, 218.0], [17.1, 218.0], [17.2, 218.0], [17.3, 218.0], [17.4, 218.0], [17.5, 218.0], [17.6, 218.0], [17.7, 218.0], [17.8, 218.0], [17.9, 218.0], [18.0, 235.0], [18.1, 235.0], [18.2, 235.0], [18.3, 235.0], [18.4, 235.0], [18.5, 235.0], [18.6, 235.0], [18.7, 235.0], [18.8, 235.0], [18.9, 235.0], [19.0, 235.0], [19.1, 235.0], [19.2, 235.0], [19.3, 235.0], [19.4, 235.0], [19.5, 235.0], [19.6, 235.0], [19.7, 235.0], [19.8, 235.0], [19.9, 235.0], [20.0, 254.0], [20.1, 254.0], [20.2, 254.0], [20.3, 254.0], [20.4, 254.0], [20.5, 254.0], [20.6, 254.0], [20.7, 254.0], [20.8, 254.0], [20.9, 254.0], [21.0, 254.0], [21.1, 254.0], [21.2, 254.0], [21.3, 254.0], [21.4, 254.0], [21.5, 254.0], [21.6, 254.0], [21.7, 254.0], [21.8, 254.0], [21.9, 254.0], [22.0, 265.0], [22.1, 265.0], [22.2, 265.0], [22.3, 265.0], [22.4, 265.0], [22.5, 265.0], [22.6, 265.0], [22.7, 265.0], [22.8, 265.0], [22.9, 265.0], [23.0, 265.0], [23.1, 265.0], [23.2, 265.0], [23.3, 265.0], [23.4, 265.0], [23.5, 265.0], [23.6, 265.0], [23.7, 265.0], [23.8, 265.0], [23.9, 265.0], [24.0, 281.0], [24.1, 281.0], [24.2, 281.0], [24.3, 281.0], [24.4, 281.0], [24.5, 281.0], [24.6, 281.0], [24.7, 281.0], [24.8, 281.0], [24.9, 281.0], [25.0, 281.0], [25.1, 281.0], [25.2, 281.0], [25.3, 281.0], [25.4, 281.0], [25.5, 281.0], [25.6, 281.0], [25.7, 281.0], [25.8, 281.0], [25.9, 281.0], [26.0, 298.0], [26.1, 298.0], [26.2, 298.0], [26.3, 298.0], [26.4, 298.0], [26.5, 298.0], [26.6, 298.0], [26.7, 298.0], [26.8, 298.0], [26.9, 298.0], [27.0, 298.0], [27.1, 298.0], [27.2, 298.0], [27.3, 298.0], [27.4, 298.0], [27.5, 298.0], [27.6, 298.0], [27.7, 298.0], [27.8, 298.0], [27.9, 298.0], [28.0, 311.0], [28.1, 311.0], [28.2, 311.0], [28.3, 311.0], [28.4, 311.0], [28.5, 311.0], [28.6, 311.0], [28.7, 311.0], [28.8, 311.0], [28.9, 311.0], [29.0, 311.0], [29.1, 311.0], [29.2, 311.0], [29.3, 311.0], [29.4, 311.0], [29.5, 311.0], [29.6, 311.0], [29.7, 311.0], [29.8, 311.0], [29.9, 311.0], [30.0, 328.0], [30.1, 328.0], [30.2, 328.0], [30.3, 328.0], [30.4, 328.0], [30.5, 328.0], [30.6, 328.0], [30.7, 328.0], [30.8, 328.0], [30.9, 328.0], [31.0, 328.0], [31.1, 328.0], [31.2, 328.0], [31.3, 328.0], [31.4, 328.0], [31.5, 328.0], [31.6, 328.0], [31.7, 328.0], [31.8, 328.0], [31.9, 328.0], [32.0, 340.0], [32.1, 340.0], [32.2, 340.0], [32.3, 340.0], [32.4, 340.0], [32.5, 340.0], [32.6, 340.0], [32.7, 340.0], [32.8, 340.0], [32.9, 340.0], [33.0, 340.0], [33.1, 340.0], [33.2, 340.0], [33.3, 340.0], [33.4, 340.0], [33.5, 340.0], [33.6, 340.0], [33.7, 340.0], [33.8, 340.0], [33.9, 340.0], [34.0, 357.0], [34.1, 357.0], [34.2, 357.0], [34.3, 357.0], [34.4, 357.0], [34.5, 357.0], [34.6, 357.0], [34.7, 357.0], [34.8, 357.0], [34.9, 357.0], [35.0, 357.0], [35.1, 357.0], [35.2, 357.0], [35.3, 357.0], [35.4, 357.0], [35.5, 357.0], [35.6, 357.0], [35.7, 357.0], [35.8, 357.0], [35.9, 357.0], [36.0, 374.0], [36.1, 374.0], [36.2, 374.0], [36.3, 374.0], [36.4, 374.0], [36.5, 374.0], [36.6, 374.0], [36.7, 374.0], [36.8, 374.0], [36.9, 374.0], [37.0, 374.0], [37.1, 374.0], [37.2, 374.0], [37.3, 374.0], [37.4, 374.0], [37.5, 374.0], [37.6, 374.0], [37.7, 374.0], [37.8, 374.0], [37.9, 374.0], [38.0, 390.0], [38.1, 390.0], [38.2, 390.0], [38.3, 390.0], [38.4, 390.0], [38.5, 390.0], [38.6, 390.0], [38.7, 390.0], [38.8, 390.0], [38.9, 390.0], [39.0, 390.0], [39.1, 390.0], [39.2, 390.0], [39.3, 390.0], [39.4, 390.0], [39.5, 390.0], [39.6, 390.0], [39.7, 390.0], [39.8, 390.0], [39.9, 390.0], [40.0, 410.0], [40.1, 410.0], [40.2, 410.0], [40.3, 410.0], [40.4, 410.0], [40.5, 410.0], [40.6, 410.0], [40.7, 410.0], [40.8, 410.0], [40.9, 410.0], [41.0, 410.0], [41.1, 410.0], [41.2, 410.0], [41.3, 410.0], [41.4, 410.0], [41.5, 410.0], [41.6, 410.0], [41.7, 410.0], [41.8, 410.0], [41.9, 410.0], [42.0, 422.0], [42.1, 422.0], [42.2, 422.0], [42.3, 422.0], [42.4, 422.0], [42.5, 422.0], [42.6, 422.0], [42.7, 422.0], [42.8, 422.0], [42.9, 422.0], [43.0, 422.0], [43.1, 422.0], [43.2, 422.0], [43.3, 422.0], [43.4, 422.0], [43.5, 422.0], [43.6, 422.0], [43.7, 422.0], [43.8, 422.0], [43.9, 422.0], [44.0, 438.0], [44.1, 438.0], [44.2, 438.0], [44.3, 438.0], [44.4, 438.0], [44.5, 438.0], [44.6, 438.0], [44.7, 438.0], [44.8, 438.0], [44.9, 438.0], [45.0, 438.0], [45.1, 438.0], [45.2, 438.0], [45.3, 438.0], [45.4, 438.0], [45.5, 438.0], [45.6, 438.0], [45.7, 438.0], [45.8, 438.0], [45.9, 438.0], [46.0, 457.0], [46.1, 457.0], [46.2, 457.0], [46.3, 457.0], [46.4, 457.0], [46.5, 457.0], [46.6, 457.0], [46.7, 457.0], [46.8, 457.0], [46.9, 457.0], [47.0, 457.0], [47.1, 457.0], [47.2, 457.0], [47.3, 457.0], [47.4, 457.0], [47.5, 457.0], [47.6, 457.0], [47.7, 457.0], [47.8, 457.0], [47.9, 457.0], [48.0, 472.0], [48.1, 472.0], [48.2, 472.0], [48.3, 472.0], [48.4, 472.0], [48.5, 472.0], [48.6, 472.0], [48.7, 472.0], [48.8, 472.0], [48.9, 472.0], [49.0, 472.0], [49.1, 472.0], [49.2, 472.0], [49.3, 472.0], [49.4, 472.0], [49.5, 472.0], [49.6, 472.0], [49.7, 472.0], [49.8, 472.0], [49.9, 472.0], [50.0, 486.0], [50.1, 486.0], [50.2, 486.0], [50.3, 486.0], [50.4, 486.0], [50.5, 486.0], [50.6, 486.0], [50.7, 486.0], [50.8, 486.0], [50.9, 486.0], [51.0, 486.0], [51.1, 486.0], [51.2, 486.0], [51.3, 486.0], [51.4, 486.0], [51.5, 486.0], [51.6, 486.0], [51.7, 486.0], [51.8, 486.0], [51.9, 486.0], [52.0, 503.0], [52.1, 503.0], [52.2, 503.0], [52.3, 503.0], [52.4, 503.0], [52.5, 503.0], [52.6, 503.0], [52.7, 503.0], [52.8, 503.0], [52.9, 503.0], [53.0, 503.0], [53.1, 503.0], [53.2, 503.0], [53.3, 503.0], [53.4, 503.0], [53.5, 503.0], [53.6, 503.0], [53.7, 503.0], [53.8, 503.0], [53.9, 503.0], [54.0, 513.0], [54.1, 513.0], [54.2, 513.0], [54.3, 513.0], [54.4, 513.0], [54.5, 513.0], [54.6, 513.0], [54.7, 513.0], [54.8, 513.0], [54.9, 513.0], [55.0, 513.0], [55.1, 513.0], [55.2, 513.0], [55.3, 513.0], [55.4, 513.0], [55.5, 513.0], [55.6, 513.0], [55.7, 513.0], [55.8, 513.0], [55.9, 513.0], [56.0, 530.0], [56.1, 530.0], [56.2, 530.0], [56.3, 530.0], [56.4, 530.0], [56.5, 530.0], [56.6, 530.0], [56.7, 530.0], [56.8, 530.0], [56.9, 530.0], [57.0, 530.0], [57.1, 530.0], [57.2, 530.0], [57.3, 530.0], [57.4, 530.0], [57.5, 530.0], [57.6, 530.0], [57.7, 530.0], [57.8, 530.0], [57.9, 530.0], [58.0, 546.0], [58.1, 546.0], [58.2, 546.0], [58.3, 546.0], [58.4, 546.0], [58.5, 546.0], [58.6, 546.0], [58.7, 546.0], [58.8, 546.0], [58.9, 546.0], [59.0, 546.0], [59.1, 546.0], [59.2, 546.0], [59.3, 546.0], [59.4, 546.0], [59.5, 546.0], [59.6, 546.0], [59.7, 546.0], [59.8, 546.0], [59.9, 546.0], [60.0, 559.0], [60.1, 559.0], [60.2, 559.0], [60.3, 559.0], [60.4, 559.0], [60.5, 559.0], [60.6, 559.0], [60.7, 559.0], [60.8, 559.0], [60.9, 559.0], [61.0, 559.0], [61.1, 559.0], [61.2, 559.0], [61.3, 559.0], [61.4, 559.0], [61.5, 559.0], [61.6, 559.0], [61.7, 559.0], [61.8, 559.0], [61.9, 559.0], [62.0, 577.0], [62.1, 577.0], [62.2, 577.0], [62.3, 577.0], [62.4, 577.0], [62.5, 577.0], [62.6, 577.0], [62.7, 577.0], [62.8, 577.0], [62.9, 577.0], [63.0, 577.0], [63.1, 577.0], [63.2, 577.0], [63.3, 577.0], [63.4, 577.0], [63.5, 577.0], [63.6, 577.0], [63.7, 577.0], [63.8, 577.0], [63.9, 577.0], [64.0, 594.0], [64.1, 594.0], [64.2, 594.0], [64.3, 594.0], [64.4, 594.0], [64.5, 594.0], [64.6, 594.0], [64.7, 594.0], [64.8, 594.0], [64.9, 594.0], [65.0, 594.0], [65.1, 594.0], [65.2, 594.0], [65.3, 594.0], [65.4, 594.0], [65.5, 594.0], [65.6, 594.0], [65.7, 594.0], [65.8, 594.0], [65.9, 594.0], [66.0, 605.0], [66.1, 605.0], [66.2, 605.0], [66.3, 605.0], [66.4, 605.0], [66.5, 605.0], [66.6, 605.0], [66.7, 605.0], [66.8, 605.0], [66.9, 605.0], [67.0, 605.0], [67.1, 605.0], [67.2, 605.0], [67.3, 605.0], [67.4, 605.0], [67.5, 605.0], [67.6, 605.0], [67.7, 605.0], [67.8, 605.0], [67.9, 605.0], [68.0, 626.0], [68.1, 626.0], [68.2, 626.0], [68.3, 626.0], [68.4, 626.0], [68.5, 626.0], [68.6, 626.0], [68.7, 626.0], [68.8, 626.0], [68.9, 626.0], [69.0, 626.0], [69.1, 626.0], [69.2, 626.0], [69.3, 626.0], [69.4, 626.0], [69.5, 626.0], [69.6, 626.0], [69.7, 626.0], [69.8, 626.0], [69.9, 626.0], [70.0, 637.0], [70.1, 637.0], [70.2, 637.0], [70.3, 637.0], [70.4, 637.0], [70.5, 637.0], [70.6, 637.0], [70.7, 637.0], [70.8, 637.0], [70.9, 637.0], [71.0, 637.0], [71.1, 637.0], [71.2, 637.0], [71.3, 637.0], [71.4, 637.0], [71.5, 637.0], [71.6, 637.0], [71.7, 637.0], [71.8, 637.0], [71.9, 637.0], [72.0, 650.0], [72.1, 650.0], [72.2, 650.0], [72.3, 650.0], [72.4, 650.0], [72.5, 650.0], [72.6, 650.0], [72.7, 650.0], [72.8, 650.0], [72.9, 650.0], [73.0, 650.0], [73.1, 650.0], [73.2, 650.0], [73.3, 650.0], [73.4, 650.0], [73.5, 650.0], [73.6, 650.0], [73.7, 650.0], [73.8, 650.0], [73.9, 650.0], [74.0, 666.0], [74.1, 666.0], [74.2, 666.0], [74.3, 666.0], [74.4, 666.0], [74.5, 666.0], [74.6, 666.0], [74.7, 666.0], [74.8, 666.0], [74.9, 666.0], [75.0, 666.0], [75.1, 666.0], [75.2, 666.0], [75.3, 666.0], [75.4, 666.0], [75.5, 666.0], [75.6, 666.0], [75.7, 666.0], [75.8, 666.0], [75.9, 666.0], [76.0, 683.0], [76.1, 683.0], [76.2, 683.0], [76.3, 683.0], [76.4, 683.0], [76.5, 683.0], [76.6, 683.0], [76.7, 683.0], [76.8, 683.0], [76.9, 683.0], [77.0, 683.0], [77.1, 683.0], [77.2, 683.0], [77.3, 683.0], [77.4, 683.0], [77.5, 683.0], [77.6, 683.0], [77.7, 683.0], [77.8, 683.0], [77.9, 683.0], [78.0, 698.0], [78.1, 698.0], [78.2, 698.0], [78.3, 698.0], [78.4, 698.0], [78.5, 698.0], [78.6, 698.0], [78.7, 698.0], [78.8, 698.0], [78.9, 698.0], [79.0, 698.0], [79.1, 698.0], [79.2, 698.0], [79.3, 698.0], [79.4, 698.0], [79.5, 698.0], [79.6, 698.0], [79.7, 698.0], [79.8, 698.0], [79.9, 698.0], [80.0, 717.0], [80.1, 717.0], [80.2, 717.0], [80.3, 717.0], [80.4, 717.0], [80.5, 717.0], [80.6, 717.0], [80.7, 717.0], [80.8, 717.0], [80.9, 717.0], [81.0, 717.0], [81.1, 717.0], [81.2, 717.0], [81.3, 717.0], [81.4, 717.0], [81.5, 717.0], [81.6, 717.0], [81.7, 717.0], [81.8, 717.0], [81.9, 717.0], [82.0, 733.0], [82.1, 733.0], [82.2, 733.0], [82.3, 733.0], [82.4, 733.0], [82.5, 733.0], [82.6, 733.0], [82.7, 733.0], [82.8, 733.0], [82.9, 733.0], [83.0, 733.0], [83.1, 733.0], [83.2, 733.0], [83.3, 733.0], [83.4, 733.0], [83.5, 733.0], [83.6, 733.0], [83.7, 733.0], [83.8, 733.0], [83.9, 733.0], [84.0, 744.0], [84.1, 744.0], [84.2, 744.0], [84.3, 744.0], [84.4, 744.0], [84.5, 744.0], [84.6, 744.0], [84.7, 744.0], [84.8, 744.0], [84.9, 744.0], [85.0, 744.0], [85.1, 744.0], [85.2, 744.0], [85.3, 744.0], [85.4, 744.0], [85.5, 744.0], [85.6, 744.0], [85.7, 744.0], [85.8, 744.0], [85.9, 744.0], [86.0, 760.0], [86.1, 760.0], [86.2, 760.0], [86.3, 760.0], [86.4, 760.0], [86.5, 760.0], [86.6, 760.0], [86.7, 760.0], [86.8, 760.0], [86.9, 760.0], [87.0, 760.0], [87.1, 760.0], [87.2, 760.0], [87.3, 760.0], [87.4, 760.0], [87.5, 760.0], [87.6, 760.0], [87.7, 760.0], [87.8, 760.0], [87.9, 760.0], [88.0, 780.0], [88.1, 780.0], [88.2, 780.0], [88.3, 780.0], [88.4, 780.0], [88.5, 780.0], [88.6, 780.0], [88.7, 780.0], [88.8, 780.0], [88.9, 780.0], [89.0, 780.0], [89.1, 780.0], [89.2, 780.0], [89.3, 780.0], [89.4, 780.0], [89.5, 780.0], [89.6, 780.0], [89.7, 780.0], [89.8, 780.0], [89.9, 780.0], [90.0, 793.0], [90.1, 793.0], [90.2, 793.0], [90.3, 793.0], [90.4, 793.0], [90.5, 793.0], [90.6, 793.0], [90.7, 793.0], [90.8, 793.0], [90.9, 793.0], [91.0, 793.0], [91.1, 793.0], [91.2, 793.0], [91.3, 793.0], [91.4, 793.0], [91.5, 793.0], [91.6, 793.0], [91.7, 793.0], [91.8, 793.0], [91.9, 793.0], [92.0, 806.0], [92.1, 806.0], [92.2, 806.0], [92.3, 806.0], [92.4, 806.0], [92.5, 806.0], [92.6, 806.0], [92.7, 806.0], [92.8, 806.0], [92.9, 806.0], [93.0, 806.0], [93.1, 806.0], [93.2, 806.0], [93.3, 806.0], [93.4, 806.0], [93.5, 806.0], [93.6, 806.0], [93.7, 806.0], [93.8, 806.0], [93.9, 806.0], [94.0, 824.0], [94.1, 824.0], [94.2, 824.0], [94.3, 824.0], [94.4, 824.0], [94.5, 824.0], [94.6, 824.0], [94.7, 824.0], [94.8, 824.0], [94.9, 824.0], [95.0, 824.0], [95.1, 824.0], [95.2, 824.0], [95.3, 824.0], [95.4, 824.0], [95.5, 824.0], [95.6, 824.0], [95.7, 824.0], [95.8, 824.0], [95.9, 824.0], [96.0, 839.0], [96.1, 839.0], [96.2, 839.0], [96.3, 839.0], [96.4, 839.0], [96.5, 839.0], [96.6, 839.0], [96.7, 839.0], [96.8, 839.0], [96.9, 839.0], [97.0, 839.0], [97.1, 839.0], [97.2, 839.0], [97.3, 839.0], [97.4, 839.0], [97.5, 839.0], [97.6, 839.0], [97.7, 839.0], [97.8, 839.0], [97.9, 839.0], [98.0, 855.0], [98.1, 855.0], [98.2, 855.0], [98.3, 855.0], [98.4, 855.0], [98.5, 855.0], [98.6, 855.0], [98.7, 855.0], [98.8, 855.0], [98.9, 855.0], [99.0, 855.0], [99.1, 855.0], [99.2, 855.0], [99.3, 855.0], [99.4, 855.0], [99.5, 855.0], [99.6, 855.0], [99.7, 855.0], [99.8, 855.0], [99.9, 855.0]], "isOverall": false, "label": "POST Concurrent Dispense RX-RACE", "isController": false}], "supportsControllersDiscrimination": true, "maxX": 100.0, "title": "Response Time Percentiles"}},
        getOptions: function() {
            return {
                series: {
                    points: { show: false }
                },
                legend: {
                    noColumns: 2,
                    show: true,
                    container: '#legendResponseTimePercentiles'
                },
                xaxis: {
                    tickDecimals: 1,
                    axisLabel: "Percentiles",
                    axisLabelUseCanvas: true,
                    axisLabelFontSizePixels: 12,
                    axisLabelFontFamily: 'Verdana, Arial',
                    axisLabelPadding: 20,
                },
                yaxis: {
                    axisLabel: "Percentile value in ms",
                    axisLabelUseCanvas: true,
                    axisLabelFontSizePixels: 12,
                    axisLabelFontFamily: 'Verdana, Arial',
                    axisLabelPadding: 20
                },
                grid: {
                    hoverable: true // IMPORTANT! this is needed for tooltip to
                                    // work
                },
                tooltip: true,
                tooltipOpts: {
                    content: "%s : %x.2 percentile was %y ms"
                },
                selection: { mode: "xy" },
            };
        },
        createGraph: function() {
            var data = this.data;
            var dataset = prepareData(data.result.series, $("#choicesResponseTimePercentiles"));
            var options = this.getOptions();
            prepareOptions(options, data);
            $.plot($("#flotResponseTimesPercentiles"), dataset, options);
            // setup overview
            $.plot($("#overviewResponseTimesPercentiles"), dataset, prepareOverviewOptions(options));
        }
};

/**
 * @param elementId Id of element where we display message
 */
function setEmptyGraph(elementId) {
    $(function() {
        $(elementId).text("No graph series with filter="+seriesFilter);
    });
}

// Response times percentiles
function refreshResponseTimePercentiles() {
    var infos = responseTimePercentilesInfos;
    prepareSeries(infos.data);
    if(infos.data.result.series.length == 0) {
        setEmptyGraph("#bodyResponseTimePercentiles");
        return;
    }
    if (isGraph($("#flotResponseTimesPercentiles"))){
        infos.createGraph();
    } else {
        var choiceContainer = $("#choicesResponseTimePercentiles");
        createLegend(choiceContainer, infos);
        infos.createGraph();
        setGraphZoomable("#flotResponseTimesPercentiles", "#overviewResponseTimesPercentiles");
        $('#bodyResponseTimePercentiles .legendColorBox > div').each(function(i){
            $(this).clone().prependTo(choiceContainer.find("li").eq(i));
        });
    }
}

var responseTimeDistributionInfos = {
        data: {"result": {"minY": 4.0, "minX": 100.0, "maxY": 7.0, "series": [{"data": [[300.0, 6.0], [600.0, 7.0], [700.0, 6.0], [100.0, 7.0], [200.0, 7.0], [400.0, 6.0], [800.0, 4.0], [500.0, 7.0]], "isOverall": false, "label": "POST Concurrent Dispense RX-RACE", "isController": false}], "supportsControllersDiscrimination": true, "granularity": 100, "maxX": 800.0, "title": "Response Time Distribution"}},
        getOptions: function() {
            var granularity = this.data.result.granularity;
            return {
                legend: {
                    noColumns: 2,
                    show: true,
                    container: '#legendResponseTimeDistribution'
                },
                xaxis:{
                    axisLabel: "Response times in ms",
                    axisLabelUseCanvas: true,
                    axisLabelFontSizePixels: 12,
                    axisLabelFontFamily: 'Verdana, Arial',
                    axisLabelPadding: 20,
                },
                yaxis: {
                    axisLabel: "Number of responses",
                    axisLabelUseCanvas: true,
                    axisLabelFontSizePixels: 12,
                    axisLabelFontFamily: 'Verdana, Arial',
                    axisLabelPadding: 20,
                },
                bars : {
                    show: true,
                    barWidth: this.data.result.granularity
                },
                grid: {
                    hoverable: true // IMPORTANT! this is needed for tooltip to
                                    // work
                },
                tooltip: true,
                tooltipOpts: {
                    content: function(label, xval, yval, flotItem){
                        return yval + " responses for " + label + " were between " + xval + " and " + (xval + granularity) + " ms";
                    }
                }
            };
        },
        createGraph: function() {
            var data = this.data;
            var options = this.getOptions();
            prepareOptions(options, data);
            $.plot($("#flotResponseTimeDistribution"), prepareData(data.result.series, $("#choicesResponseTimeDistribution")), options);
        }

};

// Response time distribution
function refreshResponseTimeDistribution() {
    var infos = responseTimeDistributionInfos;
    prepareSeries(infos.data);
    if(infos.data.result.series.length == 0) {
        setEmptyGraph("#bodyResponseTimeDistribution");
        return;
    }
    if (isGraph($("#flotResponseTimeDistribution"))){
        infos.createGraph();
    }else{
        var choiceContainer = $("#choicesResponseTimeDistribution");
        createLegend(choiceContainer, infos);
        infos.createGraph();
        $('#footerResponseTimeDistribution .legendColorBox > div').each(function(i){
            $(this).clone().prependTo(choiceContainer.find("li").eq(i));
        });
    }
};


var syntheticResponseTimeDistributionInfos = {
        data: {"result": {"minY": 24.0, "minX": 0.0, "ticks": [[0, "Requests having \nresponse time <= 500ms"], [1, "Requests having \nresponse time > 500ms and <= 1,500ms"], [2, "Requests having \nresponse time > 1,500ms"], [3, "Requests in error"]], "maxY": 26.0, "series": [{"data": [[0.0, 26.0]], "color": "#9ACD32", "isOverall": false, "label": "Requests having \nresponse time <= 500ms", "isController": false}, {"data": [[1.0, 24.0]], "color": "yellow", "isOverall": false, "label": "Requests having \nresponse time > 500ms and <= 1,500ms", "isController": false}, {"data": [], "color": "orange", "isOverall": false, "label": "Requests having \nresponse time > 1,500ms", "isController": false}, {"data": [], "color": "#FF6347", "isOverall": false, "label": "Requests in error", "isController": false}], "supportsControllersDiscrimination": false, "maxX": 1.0, "title": "Synthetic Response Times Distribution"}},
        getOptions: function() {
            return {
                legend: {
                    noColumns: 2,
                    show: true,
                    container: '#legendSyntheticResponseTimeDistribution'
                },
                xaxis:{
                    axisLabel: "Response times ranges",
                    axisLabelUseCanvas: true,
                    axisLabelFontSizePixels: 12,
                    axisLabelFontFamily: 'Verdana, Arial',
                    axisLabelPadding: 20,
                    tickLength:0,
                    min:-0.5,
                    max:3.5
                },
                yaxis: {
                    axisLabel: "Number of responses",
                    axisLabelUseCanvas: true,
                    axisLabelFontSizePixels: 12,
                    axisLabelFontFamily: 'Verdana, Arial',
                    axisLabelPadding: 20,
                },
                bars : {
                    show: true,
                    align: "center",
                    barWidth: 0.25,
                    fill:.75
                },
                grid: {
                    hoverable: true // IMPORTANT! this is needed for tooltip to
                                    // work
                },
                tooltip: true,
                tooltipOpts: {
                    content: function(label, xval, yval, flotItem){
                        return yval + " " + label;
                    }
                }
            };
        },
        createGraph: function() {
            var data = this.data;
            var options = this.getOptions();
            prepareOptions(options, data);
            options.xaxis.ticks = data.result.ticks;
            $.plot($("#flotSyntheticResponseTimeDistribution"), prepareData(data.result.series, $("#choicesSyntheticResponseTimeDistribution")), options);
        }

};

// Response time distribution
function refreshSyntheticResponseTimeDistribution() {
    var infos = syntheticResponseTimeDistributionInfos;
    prepareSeries(infos.data, true);
    if (isGraph($("#flotSyntheticResponseTimeDistribution"))){
        infos.createGraph();
    }else{
        var choiceContainer = $("#choicesSyntheticResponseTimeDistribution");
        createLegend(choiceContainer, infos);
        infos.createGraph();
        $('#footerSyntheticResponseTimeDistribution .legendColorBox > div').each(function(i){
            $(this).clone().prependTo(choiceContainer.find("li").eq(i));
        });
    }
};

var activeThreadsOverTimeInfos = {
        data: {"result": {"minY": 25.52, "minX": 1.79753382E12, "maxY": 25.52, "series": [{"data": [[1.79753382E12, 25.52]], "isOverall": false, "label": "50 Concurrent Dispense Threads", "isController": false}], "supportsControllersDiscrimination": false, "granularity": 60000, "maxX": 1.79753382E12, "title": "Active Threads Over Time"}},
        getOptions: function() {
            return {
                series: {
                    stack: true,
                    lines: {
                        show: true,
                        fill: true
                    },
                    points: {
                        show: true
                    }
                },
                xaxis: {
                    mode: "time",
                    timeformat: getTimeFormat(this.data.result.granularity),
                    axisLabel: getElapsedTimeLabel(this.data.result.granularity),
                    axisLabelUseCanvas: true,
                    axisLabelFontSizePixels: 12,
                    axisLabelFontFamily: 'Verdana, Arial',
                    axisLabelPadding: 20,
                },
                yaxis: {
                    axisLabel: "Number of active threads",
                    axisLabelUseCanvas: true,
                    axisLabelFontSizePixels: 12,
                    axisLabelFontFamily: 'Verdana, Arial',
                    axisLabelPadding: 20
                },
                legend: {
                    noColumns: 6,
                    show: true,
                    container: '#legendActiveThreadsOverTime'
                },
                grid: {
                    hoverable: true // IMPORTANT! this is needed for tooltip to
                                    // work
                },
                selection: {
                    mode: 'xy'
                },
                tooltip: true,
                tooltipOpts: {
                    content: "%s : At %x there were %y active threads"
                }
            };
        },
        createGraph: function() {
            var data = this.data;
            var dataset = prepareData(data.result.series, $("#choicesActiveThreadsOverTime"));
            var options = this.getOptions();
            prepareOptions(options, data);
            $.plot($("#flotActiveThreadsOverTime"), dataset, options);
            // setup overview
            $.plot($("#overviewActiveThreadsOverTime"), dataset, prepareOverviewOptions(options));
        }
};

// Active Threads Over Time
function refreshActiveThreadsOverTime(fixTimestamps) {
    var infos = activeThreadsOverTimeInfos;
    prepareSeries(infos.data);
    if(fixTimestamps) {
        fixTimeStamps(infos.data.result.series, 25200000);
    }
    if(isGraph($("#flotActiveThreadsOverTime"))) {
        infos.createGraph();
    }else{
        var choiceContainer = $("#choicesActiveThreadsOverTime");
        createLegend(choiceContainer, infos);
        infos.createGraph();
        setGraphZoomable("#flotActiveThreadsOverTime", "#overviewActiveThreadsOverTime");
        $('#footerActiveThreadsOverTime .legendColorBox > div').each(function(i){
            $(this).clone().prependTo(choiceContainer.find("li").eq(i));
        });
    }
};

var timeVsThreadsInfos = {
        data: {"result": {"minY": 116.5, "minX": 1.0, "maxY": 855.0, "series": [{"data": [[2.0, 839.0], [3.0, 824.0], [4.0, 806.0], [5.0, 793.0], [6.0, 780.0], [7.0, 760.0], [8.0, 744.0], [9.0, 733.0], [10.0, 717.0], [11.0, 698.0], [12.0, 683.0], [13.0, 666.0], [14.0, 650.0], [15.0, 637.0], [16.0, 626.0], [17.0, 605.0], [18.0, 594.0], [19.0, 577.0], [20.0, 559.0], [21.0, 546.0], [22.0, 530.0], [23.0, 513.0], [24.0, 503.0], [25.0, 486.0], [26.0, 472.0], [27.0, 457.0], [28.0, 438.0], [29.0, 422.0], [30.0, 410.0], [31.0, 390.0], [33.0, 357.0], [32.0, 374.0], [35.0, 328.0], [34.0, 340.0], [37.0, 298.0], [36.0, 311.0], [39.0, 265.0], [38.0, 281.0], [41.0, 235.0], [40.0, 254.0], [43.0, 208.0], [42.0, 218.0], [45.0, 177.0], [44.0, 190.0], [47.0, 142.0], [46.0, 162.0], [48.0, 129.0], [50.0, 116.5], [1.0, 855.0]], "isOverall": false, "label": "POST Concurrent Dispense RX-RACE", "isController": false}, {"data": [[25.52, 476.3]], "isOverall": false, "label": "POST Concurrent Dispense RX-RACE-Aggregated", "isController": false}], "supportsControllersDiscrimination": true, "maxX": 50.0, "title": "Time VS Threads"}},
        getOptions: function() {
            return {
                series: {
                    lines: {
                        show: true
                    },
                    points: {
                        show: true
                    }
                },
                xaxis: {
                    axisLabel: "Number of active threads",
                    axisLabelUseCanvas: true,
                    axisLabelFontSizePixels: 12,
                    axisLabelFontFamily: 'Verdana, Arial',
                    axisLabelPadding: 20,
                },
                yaxis: {
                    axisLabel: "Average response times in ms",
                    axisLabelUseCanvas: true,
                    axisLabelFontSizePixels: 12,
                    axisLabelFontFamily: 'Verdana, Arial',
                    axisLabelPadding: 20
                },
                legend: { noColumns: 2,show: true, container: '#legendTimeVsThreads' },
                selection: {
                    mode: 'xy'
                },
                grid: {
                    hoverable: true // IMPORTANT! this is needed for tooltip to work
                },
                tooltip: true,
                tooltipOpts: {
                    content: "%s: At %x.2 active threads, Average response time was %y.2 ms"
                }
            };
        },
        createGraph: function() {
            var data = this.data;
            var dataset = prepareData(data.result.series, $("#choicesTimeVsThreads"));
            var options = this.getOptions();
            prepareOptions(options, data);
            $.plot($("#flotTimesVsThreads"), dataset, options);
            // setup overview
            $.plot($("#overviewTimesVsThreads"), dataset, prepareOverviewOptions(options));
        }
};

// Time vs threads
function refreshTimeVsThreads(){
    var infos = timeVsThreadsInfos;
    prepareSeries(infos.data);
    if(infos.data.result.series.length == 0) {
        setEmptyGraph("#bodyTimeVsThreads");
        return;
    }
    if(isGraph($("#flotTimesVsThreads"))){
        infos.createGraph();
    }else{
        var choiceContainer = $("#choicesTimeVsThreads");
        createLegend(choiceContainer, infos);
        infos.createGraph();
        setGraphZoomable("#flotTimesVsThreads", "#overviewTimesVsThreads");
        $('#footerTimeVsThreads .legendColorBox > div').each(function(i){
            $(this).clone().prependTo(choiceContainer.find("li").eq(i));
        });
    }
};

var bytesThroughputOverTimeInfos = {
        data : {"result": {"minY": 637.4, "minX": 1.79753382E12, "maxY": 820.5333333333333, "series": [{"data": [[1.79753382E12, 637.4]], "isOverall": false, "label": "Bytes received per second", "isController": false}, {"data": [[1.79753382E12, 820.5333333333333]], "isOverall": false, "label": "Bytes sent per second", "isController": false}], "supportsControllersDiscrimination": false, "granularity": 60000, "maxX": 1.79753382E12, "title": "Bytes Throughput Over Time"}},
        getOptions : function(){
            return {
                series: {
                    lines: {
                        show: true
                    },
                    points: {
                        show: true
                    }
                },
                xaxis: {
                    mode: "time",
                    timeformat: getTimeFormat(this.data.result.granularity),
                    axisLabel: getElapsedTimeLabel(this.data.result.granularity) ,
                    axisLabelUseCanvas: true,
                    axisLabelFontSizePixels: 12,
                    axisLabelFontFamily: 'Verdana, Arial',
                    axisLabelPadding: 20,
                },
                yaxis: {
                    axisLabel: "Bytes / sec",
                    axisLabelUseCanvas: true,
                    axisLabelFontSizePixels: 12,
                    axisLabelFontFamily: 'Verdana, Arial',
                    axisLabelPadding: 20,
                },
                legend: {
                    noColumns: 2,
                    show: true,
                    container: '#legendBytesThroughputOverTime'
                },
                selection: {
                    mode: "xy"
                },
                grid: {
                    hoverable: true // IMPORTANT! this is needed for tooltip to
                                    // work
                },
                tooltip: true,
                tooltipOpts: {
                    content: "%s at %x was %y"
                }
            };
        },
        createGraph : function() {
            var data = this.data;
            var dataset = prepareData(data.result.series, $("#choicesBytesThroughputOverTime"));
            var options = this.getOptions();
            prepareOptions(options, data);
            $.plot($("#flotBytesThroughputOverTime"), dataset, options);
            // setup overview
            $.plot($("#overviewBytesThroughputOverTime"), dataset, prepareOverviewOptions(options));
        }
};

// Bytes throughput Over Time
function refreshBytesThroughputOverTime(fixTimestamps) {
    var infos = bytesThroughputOverTimeInfos;
    prepareSeries(infos.data);
    if(fixTimestamps) {
        fixTimeStamps(infos.data.result.series, 25200000);
    }
    if(isGraph($("#flotBytesThroughputOverTime"))){
        infos.createGraph();
    }else{
        var choiceContainer = $("#choicesBytesThroughputOverTime");
        createLegend(choiceContainer, infos);
        infos.createGraph();
        setGraphZoomable("#flotBytesThroughputOverTime", "#overviewBytesThroughputOverTime");
        $('#footerBytesThroughputOverTime .legendColorBox > div').each(function(i){
            $(this).clone().prependTo(choiceContainer.find("li").eq(i));
        });
    }
}

var responseTimesOverTimeInfos = {
        data: {"result": {"minY": 476.3, "minX": 1.79753382E12, "maxY": 476.3, "series": [{"data": [[1.79753382E12, 476.3]], "isOverall": false, "label": "POST Concurrent Dispense RX-RACE", "isController": false}], "supportsControllersDiscrimination": true, "granularity": 60000, "maxX": 1.79753382E12, "title": "Response Time Over Time"}},
        getOptions: function(){
            return {
                series: {
                    lines: {
                        show: true
                    },
                    points: {
                        show: true
                    }
                },
                xaxis: {
                    mode: "time",
                    timeformat: getTimeFormat(this.data.result.granularity),
                    axisLabel: getElapsedTimeLabel(this.data.result.granularity),
                    axisLabelUseCanvas: true,
                    axisLabelFontSizePixels: 12,
                    axisLabelFontFamily: 'Verdana, Arial',
                    axisLabelPadding: 20,
                },
                yaxis: {
                    axisLabel: "Average response time in ms",
                    axisLabelUseCanvas: true,
                    axisLabelFontSizePixels: 12,
                    axisLabelFontFamily: 'Verdana, Arial',
                    axisLabelPadding: 20,
                },
                legend: {
                    noColumns: 2,
                    show: true,
                    container: '#legendResponseTimesOverTime'
                },
                selection: {
                    mode: 'xy'
                },
                grid: {
                    hoverable: true // IMPORTANT! this is needed for tooltip to
                                    // work
                },
                tooltip: true,
                tooltipOpts: {
                    content: "%s : at %x Average response time was %y ms"
                }
            };
        },
        createGraph: function() {
            var data = this.data;
            var dataset = prepareData(data.result.series, $("#choicesResponseTimesOverTime"));
            var options = this.getOptions();
            prepareOptions(options, data);
            $.plot($("#flotResponseTimesOverTime"), dataset, options);
            // setup overview
            $.plot($("#overviewResponseTimesOverTime"), dataset, prepareOverviewOptions(options));
        }
};

// Response Times Over Time
function refreshResponseTimeOverTime(fixTimestamps) {
    var infos = responseTimesOverTimeInfos;
    prepareSeries(infos.data);
    if(infos.data.result.series.length == 0) {
        setEmptyGraph("#bodyResponseTimeOverTime");
        return;
    }
    if(fixTimestamps) {
        fixTimeStamps(infos.data.result.series, 25200000);
    }
    if(isGraph($("#flotResponseTimesOverTime"))){
        infos.createGraph();
    }else{
        var choiceContainer = $("#choicesResponseTimesOverTime");
        createLegend(choiceContainer, infos);
        infos.createGraph();
        setGraphZoomable("#flotResponseTimesOverTime", "#overviewResponseTimesOverTime");
        $('#footerResponseTimesOverTime .legendColorBox > div').each(function(i){
            $(this).clone().prependTo(choiceContainer.find("li").eq(i));
        });
    }
};

var latenciesOverTimeInfos = {
        data: {"result": {"minY": 476.0399999999999, "minX": 1.79753382E12, "maxY": 476.0399999999999, "series": [{"data": [[1.79753382E12, 476.0399999999999]], "isOverall": false, "label": "POST Concurrent Dispense RX-RACE", "isController": false}], "supportsControllersDiscrimination": true, "granularity": 60000, "maxX": 1.79753382E12, "title": "Latencies Over Time"}},
        getOptions: function() {
            return {
                series: {
                    lines: {
                        show: true
                    },
                    points: {
                        show: true
                    }
                },
                xaxis: {
                    mode: "time",
                    timeformat: getTimeFormat(this.data.result.granularity),
                    axisLabel: getElapsedTimeLabel(this.data.result.granularity),
                    axisLabelUseCanvas: true,
                    axisLabelFontSizePixels: 12,
                    axisLabelFontFamily: 'Verdana, Arial',
                    axisLabelPadding: 20,
                },
                yaxis: {
                    axisLabel: "Average response latencies in ms",
                    axisLabelUseCanvas: true,
                    axisLabelFontSizePixels: 12,
                    axisLabelFontFamily: 'Verdana, Arial',
                    axisLabelPadding: 20,
                },
                legend: {
                    noColumns: 2,
                    show: true,
                    container: '#legendLatenciesOverTime'
                },
                selection: {
                    mode: 'xy'
                },
                grid: {
                    hoverable: true // IMPORTANT! this is needed for tooltip to
                                    // work
                },
                tooltip: true,
                tooltipOpts: {
                    content: "%s : at %x Average latency was %y ms"
                }
            };
        },
        createGraph: function () {
            var data = this.data;
            var dataset = prepareData(data.result.series, $("#choicesLatenciesOverTime"));
            var options = this.getOptions();
            prepareOptions(options, data);
            $.plot($("#flotLatenciesOverTime"), dataset, options);
            // setup overview
            $.plot($("#overviewLatenciesOverTime"), dataset, prepareOverviewOptions(options));
        }
};

// Latencies Over Time
function refreshLatenciesOverTime(fixTimestamps) {
    var infos = latenciesOverTimeInfos;
    prepareSeries(infos.data);
    if(infos.data.result.series.length == 0) {
        setEmptyGraph("#bodyLatenciesOverTime");
        return;
    }
    if(fixTimestamps) {
        fixTimeStamps(infos.data.result.series, 25200000);
    }
    if(isGraph($("#flotLatenciesOverTime"))) {
        infos.createGraph();
    }else {
        var choiceContainer = $("#choicesLatenciesOverTime");
        createLegend(choiceContainer, infos);
        infos.createGraph();
        setGraphZoomable("#flotLatenciesOverTime", "#overviewLatenciesOverTime");
        $('#footerLatenciesOverTime .legendColorBox > div').each(function(i){
            $(this).clone().prependTo(choiceContainer.find("li").eq(i));
        });
    }
};

var connectTimeOverTimeInfos = {
        data: {"result": {"minY": 68.39999999999998, "minX": 1.79753382E12, "maxY": 68.39999999999998, "series": [{"data": [[1.79753382E12, 68.39999999999998]], "isOverall": false, "label": "POST Concurrent Dispense RX-RACE", "isController": false}], "supportsControllersDiscrimination": true, "granularity": 60000, "maxX": 1.79753382E12, "title": "Connect Time Over Time"}},
        getOptions: function() {
            return {
                series: {
                    lines: {
                        show: true
                    },
                    points: {
                        show: true
                    }
                },
                xaxis: {
                    mode: "time",
                    timeformat: getTimeFormat(this.data.result.granularity),
                    axisLabel: getConnectTimeLabel(this.data.result.granularity),
                    axisLabelUseCanvas: true,
                    axisLabelFontSizePixels: 12,
                    axisLabelFontFamily: 'Verdana, Arial',
                    axisLabelPadding: 20,
                },
                yaxis: {
                    axisLabel: "Average Connect Time in ms",
                    axisLabelUseCanvas: true,
                    axisLabelFontSizePixels: 12,
                    axisLabelFontFamily: 'Verdana, Arial',
                    axisLabelPadding: 20,
                },
                legend: {
                    noColumns: 2,
                    show: true,
                    container: '#legendConnectTimeOverTime'
                },
                selection: {
                    mode: 'xy'
                },
                grid: {
                    hoverable: true // IMPORTANT! this is needed for tooltip to
                                    // work
                },
                tooltip: true,
                tooltipOpts: {
                    content: "%s : at %x Average connect time was %y ms"
                }
            };
        },
        createGraph: function () {
            var data = this.data;
            var dataset = prepareData(data.result.series, $("#choicesConnectTimeOverTime"));
            var options = this.getOptions();
            prepareOptions(options, data);
            $.plot($("#flotConnectTimeOverTime"), dataset, options);
            // setup overview
            $.plot($("#overviewConnectTimeOverTime"), dataset, prepareOverviewOptions(options));
        }
};

// Connect Time Over Time
function refreshConnectTimeOverTime(fixTimestamps) {
    var infos = connectTimeOverTimeInfos;
    prepareSeries(infos.data);
    if(infos.data.result.series.length == 0) {
        setEmptyGraph("#bodyConnectTimeOverTime");
        return;
    }
    if(fixTimestamps) {
        fixTimeStamps(infos.data.result.series, 25200000);
    }
    if(isGraph($("#flotConnectTimeOverTime"))) {
        infos.createGraph();
    }else {
        var choiceContainer = $("#choicesConnectTimeOverTime");
        createLegend(choiceContainer, infos);
        infos.createGraph();
        setGraphZoomable("#flotConnectTimeOverTime", "#overviewConnectTimeOverTime");
        $('#footerConnectTimeOverTime .legendColorBox > div').each(function(i){
            $(this).clone().prependTo(choiceContainer.find("li").eq(i));
        });
    }
};

var responseTimePercentilesOverTimeInfos = {
        data: {"result": {"minY": 116.0, "minX": 1.79753382E12, "maxY": 855.0, "series": [{"data": [[1.79753382E12, 855.0]], "isOverall": false, "label": "Max", "isController": false}, {"data": [[1.79753382E12, 791.6999999999999]], "isOverall": false, "label": "90th percentile", "isController": false}, {"data": [[1.79753382E12, 855.0]], "isOverall": false, "label": "99th percentile", "isController": false}, {"data": [[1.79753382E12, 830.7499999999999]], "isOverall": false, "label": "95th percentile", "isController": false}, {"data": [[1.79753382E12, 116.0]], "isOverall": false, "label": "Min", "isController": false}, {"data": [[1.79753382E12, 479.0]], "isOverall": false, "label": "Median", "isController": false}], "supportsControllersDiscrimination": false, "granularity": 60000, "maxX": 1.79753382E12, "title": "Response Time Percentiles Over Time (successful requests only)"}},
        getOptions: function() {
            return {
                series: {
                    lines: {
                        show: true,
                        fill: true
                    },
                    points: {
                        show: true
                    }
                },
                xaxis: {
                    mode: "time",
                    timeformat: getTimeFormat(this.data.result.granularity),
                    axisLabel: getElapsedTimeLabel(this.data.result.granularity),
                    axisLabelUseCanvas: true,
                    axisLabelFontSizePixels: 12,
                    axisLabelFontFamily: 'Verdana, Arial',
                    axisLabelPadding: 20,
                },
                yaxis: {
                    axisLabel: "Response Time in ms",
                    axisLabelUseCanvas: true,
                    axisLabelFontSizePixels: 12,
                    axisLabelFontFamily: 'Verdana, Arial',
                    axisLabelPadding: 20,
                },
                legend: {
                    noColumns: 2,
                    show: true,
                    container: '#legendResponseTimePercentilesOverTime'
                },
                selection: {
                    mode: 'xy'
                },
                grid: {
                    hoverable: true // IMPORTANT! this is needed for tooltip to
                                    // work
                },
                tooltip: true,
                tooltipOpts: {
                    content: "%s : at %x Response time was %y ms"
                }
            };
        },
        createGraph: function () {
            var data = this.data;
            var dataset = prepareData(data.result.series, $("#choicesResponseTimePercentilesOverTime"));
            var options = this.getOptions();
            prepareOptions(options, data);
            $.plot($("#flotResponseTimePercentilesOverTime"), dataset, options);
            // setup overview
            $.plot($("#overviewResponseTimePercentilesOverTime"), dataset, prepareOverviewOptions(options));
        }
};

// Response Time Percentiles Over Time
function refreshResponseTimePercentilesOverTime(fixTimestamps) {
    var infos = responseTimePercentilesOverTimeInfos;
    prepareSeries(infos.data);
    if(fixTimestamps) {
        fixTimeStamps(infos.data.result.series, 25200000);
    }
    if(isGraph($("#flotResponseTimePercentilesOverTime"))) {
        infos.createGraph();
    }else {
        var choiceContainer = $("#choicesResponseTimePercentilesOverTime");
        createLegend(choiceContainer, infos);
        infos.createGraph();
        setGraphZoomable("#flotResponseTimePercentilesOverTime", "#overviewResponseTimePercentilesOverTime");
        $('#footerResponseTimePercentilesOverTime .legendColorBox > div').each(function(i){
            $(this).clone().prependTo(choiceContainer.find("li").eq(i));
        });
    }
};


var responseTimeVsRequestInfos = {
    data: {"result": {"minY": 479.0, "minX": 50.0, "maxY": 479.0, "series": [{"data": [[50.0, 479.0]], "isOverall": false, "label": "Successes", "isController": false}], "supportsControllersDiscrimination": false, "granularity": 1000, "maxX": 50.0, "title": "Response Time Vs Request"}},
    getOptions: function() {
        return {
            series: {
                lines: {
                    show: false
                },
                points: {
                    show: true
                }
            },
            xaxis: {
                axisLabel: "Global number of requests per second",
                axisLabelUseCanvas: true,
                axisLabelFontSizePixels: 12,
                axisLabelFontFamily: 'Verdana, Arial',
                axisLabelPadding: 20,
            },
            yaxis: {
                axisLabel: "Median Response Time in ms",
                axisLabelUseCanvas: true,
                axisLabelFontSizePixels: 12,
                axisLabelFontFamily: 'Verdana, Arial',
                axisLabelPadding: 20,
            },
            legend: {
                noColumns: 2,
                show: true,
                container: '#legendResponseTimeVsRequest'
            },
            selection: {
                mode: 'xy'
            },
            grid: {
                hoverable: true // IMPORTANT! this is needed for tooltip to work
            },
            tooltip: true,
            tooltipOpts: {
                content: "%s : Median response time at %x req/s was %y ms"
            },
            colors: ["#9ACD32", "#FF6347"]
        };
    },
    createGraph: function () {
        var data = this.data;
        var dataset = prepareData(data.result.series, $("#choicesResponseTimeVsRequest"));
        var options = this.getOptions();
        prepareOptions(options, data);
        $.plot($("#flotResponseTimeVsRequest"), dataset, options);
        // setup overview
        $.plot($("#overviewResponseTimeVsRequest"), dataset, prepareOverviewOptions(options));

    }
};

// Response Time vs Request
function refreshResponseTimeVsRequest() {
    var infos = responseTimeVsRequestInfos;
    prepareSeries(infos.data);
    if (isGraph($("#flotResponseTimeVsRequest"))){
        infos.createGraph();
    }else{
        var choiceContainer = $("#choicesResponseTimeVsRequest");
        createLegend(choiceContainer, infos);
        infos.createGraph();
        setGraphZoomable("#flotResponseTimeVsRequest", "#overviewResponseTimeVsRequest");
        $('#footerResponseRimeVsRequest .legendColorBox > div').each(function(i){
            $(this).clone().prependTo(choiceContainer.find("li").eq(i));
        });
    }
};


var latenciesVsRequestInfos = {
    data: {"result": {"minY": 478.5, "minX": 50.0, "maxY": 478.5, "series": [{"data": [[50.0, 478.5]], "isOverall": false, "label": "Successes", "isController": false}], "supportsControllersDiscrimination": false, "granularity": 1000, "maxX": 50.0, "title": "Latencies Vs Request"}},
    getOptions: function() {
        return{
            series: {
                lines: {
                    show: false
                },
                points: {
                    show: true
                }
            },
            xaxis: {
                axisLabel: "Global number of requests per second",
                axisLabelUseCanvas: true,
                axisLabelFontSizePixels: 12,
                axisLabelFontFamily: 'Verdana, Arial',
                axisLabelPadding: 20,
            },
            yaxis: {
                axisLabel: "Median Latency in ms",
                axisLabelUseCanvas: true,
                axisLabelFontSizePixels: 12,
                axisLabelFontFamily: 'Verdana, Arial',
                axisLabelPadding: 20,
            },
            legend: { noColumns: 2,show: true, container: '#legendLatencyVsRequest' },
            selection: {
                mode: 'xy'
            },
            grid: {
                hoverable: true // IMPORTANT! this is needed for tooltip to work
            },
            tooltip: true,
            tooltipOpts: {
                content: "%s : Median Latency time at %x req/s was %y ms"
            },
            colors: ["#9ACD32", "#FF6347"]
        };
    },
    createGraph: function () {
        var data = this.data;
        var dataset = prepareData(data.result.series, $("#choicesLatencyVsRequest"));
        var options = this.getOptions();
        prepareOptions(options, data);
        $.plot($("#flotLatenciesVsRequest"), dataset, options);
        // setup overview
        $.plot($("#overviewLatenciesVsRequest"), dataset, prepareOverviewOptions(options));
    }
};

// Latencies vs Request
function refreshLatenciesVsRequest() {
        var infos = latenciesVsRequestInfos;
        prepareSeries(infos.data);
        if(isGraph($("#flotLatenciesVsRequest"))){
            infos.createGraph();
        }else{
            var choiceContainer = $("#choicesLatencyVsRequest");
            createLegend(choiceContainer, infos);
            infos.createGraph();
            setGraphZoomable("#flotLatenciesVsRequest", "#overviewLatenciesVsRequest");
            $('#footerLatenciesVsRequest .legendColorBox > div').each(function(i){
                $(this).clone().prependTo(choiceContainer.find("li").eq(i));
            });
        }
};

var hitsPerSecondInfos = {
        data: {"result": {"minY": 0.8333333333333334, "minX": 1.79753382E12, "maxY": 0.8333333333333334, "series": [{"data": [[1.79753382E12, 0.8333333333333334]], "isOverall": false, "label": "hitsPerSecond", "isController": false}], "supportsControllersDiscrimination": false, "granularity": 60000, "maxX": 1.79753382E12, "title": "Hits Per Second"}},
        getOptions: function() {
            return {
                series: {
                    lines: {
                        show: true
                    },
                    points: {
                        show: true
                    }
                },
                xaxis: {
                    mode: "time",
                    timeformat: getTimeFormat(this.data.result.granularity),
                    axisLabel: getElapsedTimeLabel(this.data.result.granularity),
                    axisLabelUseCanvas: true,
                    axisLabelFontSizePixels: 12,
                    axisLabelFontFamily: 'Verdana, Arial',
                    axisLabelPadding: 20,
                },
                yaxis: {
                    axisLabel: "Number of hits / sec",
                    axisLabelUseCanvas: true,
                    axisLabelFontSizePixels: 12,
                    axisLabelFontFamily: 'Verdana, Arial',
                    axisLabelPadding: 20
                },
                legend: {
                    noColumns: 2,
                    show: true,
                    container: "#legendHitsPerSecond"
                },
                selection: {
                    mode : 'xy'
                },
                grid: {
                    hoverable: true // IMPORTANT! this is needed for tooltip to
                                    // work
                },
                tooltip: true,
                tooltipOpts: {
                    content: "%s at %x was %y.2 hits/sec"
                }
            };
        },
        createGraph: function createGraph() {
            var data = this.data;
            var dataset = prepareData(data.result.series, $("#choicesHitsPerSecond"));
            var options = this.getOptions();
            prepareOptions(options, data);
            $.plot($("#flotHitsPerSecond"), dataset, options);
            // setup overview
            $.plot($("#overviewHitsPerSecond"), dataset, prepareOverviewOptions(options));
        }
};

// Hits per second
function refreshHitsPerSecond(fixTimestamps) {
    var infos = hitsPerSecondInfos;
    prepareSeries(infos.data);
    if(fixTimestamps) {
        fixTimeStamps(infos.data.result.series, 25200000);
    }
    if (isGraph($("#flotHitsPerSecond"))){
        infos.createGraph();
    }else{
        var choiceContainer = $("#choicesHitsPerSecond");
        createLegend(choiceContainer, infos);
        infos.createGraph();
        setGraphZoomable("#flotHitsPerSecond", "#overviewHitsPerSecond");
        $('#footerHitsPerSecond .legendColorBox > div').each(function(i){
            $(this).clone().prependTo(choiceContainer.find("li").eq(i));
        });
    }
}

var codesPerSecondInfos = {
        data: {"result": {"minY": 0.16666666666666666, "minX": 1.79753382E12, "maxY": 0.6666666666666666, "series": [{"data": [[1.79753382E12, 0.16666666666666666]], "isOverall": false, "label": "200", "isController": false}, {"data": [[1.79753382E12, 0.6666666666666666]], "isOverall": false, "label": "409", "isController": false}], "supportsControllersDiscrimination": false, "granularity": 60000, "maxX": 1.79753382E12, "title": "Codes Per Second"}},
        getOptions: function(){
            return {
                series: {
                    lines: {
                        show: true
                    },
                    points: {
                        show: true
                    }
                },
                xaxis: {
                    mode: "time",
                    timeformat: getTimeFormat(this.data.result.granularity),
                    axisLabel: getElapsedTimeLabel(this.data.result.granularity),
                    axisLabelUseCanvas: true,
                    axisLabelFontSizePixels: 12,
                    axisLabelFontFamily: 'Verdana, Arial',
                    axisLabelPadding: 20,
                },
                yaxis: {
                    axisLabel: "Number of responses / sec",
                    axisLabelUseCanvas: true,
                    axisLabelFontSizePixels: 12,
                    axisLabelFontFamily: 'Verdana, Arial',
                    axisLabelPadding: 20,
                },
                legend: {
                    noColumns: 2,
                    show: true,
                    container: "#legendCodesPerSecond"
                },
                selection: {
                    mode: 'xy'
                },
                grid: {
                    hoverable: true // IMPORTANT! this is needed for tooltip to
                                    // work
                },
                tooltip: true,
                tooltipOpts: {
                    content: "Number of Response Codes %s at %x was %y.2 responses / sec"
                }
            };
        },
    createGraph: function() {
        var data = this.data;
        var dataset = prepareData(data.result.series, $("#choicesCodesPerSecond"));
        var options = this.getOptions();
        prepareOptions(options, data);
        $.plot($("#flotCodesPerSecond"), dataset, options);
        // setup overview
        $.plot($("#overviewCodesPerSecond"), dataset, prepareOverviewOptions(options));
    }
};

// Codes per second
function refreshCodesPerSecond(fixTimestamps) {
    var infos = codesPerSecondInfos;
    prepareSeries(infos.data);
    if(fixTimestamps) {
        fixTimeStamps(infos.data.result.series, 25200000);
    }
    if(isGraph($("#flotCodesPerSecond"))){
        infos.createGraph();
    }else{
        var choiceContainer = $("#choicesCodesPerSecond");
        createLegend(choiceContainer, infos);
        infos.createGraph();
        setGraphZoomable("#flotCodesPerSecond", "#overviewCodesPerSecond");
        $('#footerCodesPerSecond .legendColorBox > div').each(function(i){
            $(this).clone().prependTo(choiceContainer.find("li").eq(i));
        });
    }
};

var transactionsPerSecondInfos = {
        data: {"result": {"minY": 0.8333333333333334, "minX": 1.79753382E12, "maxY": 0.8333333333333334, "series": [{"data": [[1.79753382E12, 0.8333333333333334]], "isOverall": false, "label": "POST Concurrent Dispense RX-RACE-success", "isController": false}], "supportsControllersDiscrimination": true, "granularity": 60000, "maxX": 1.79753382E12, "title": "Transactions Per Second"}},
        getOptions: function(){
            return {
                series: {
                    lines: {
                        show: true
                    },
                    points: {
                        show: true
                    }
                },
                xaxis: {
                    mode: "time",
                    timeformat: getTimeFormat(this.data.result.granularity),
                    axisLabel: getElapsedTimeLabel(this.data.result.granularity),
                    axisLabelUseCanvas: true,
                    axisLabelFontSizePixels: 12,
                    axisLabelFontFamily: 'Verdana, Arial',
                    axisLabelPadding: 20,
                },
                yaxis: {
                    axisLabel: "Number of transactions / sec",
                    axisLabelUseCanvas: true,
                    axisLabelFontSizePixels: 12,
                    axisLabelFontFamily: 'Verdana, Arial',
                    axisLabelPadding: 20
                },
                legend: {
                    noColumns: 2,
                    show: true,
                    container: "#legendTransactionsPerSecond"
                },
                selection: {
                    mode: 'xy'
                },
                grid: {
                    hoverable: true // IMPORTANT! this is needed for tooltip to
                                    // work
                },
                tooltip: true,
                tooltipOpts: {
                    content: "%s at %x was %y transactions / sec"
                }
            };
        },
    createGraph: function () {
        var data = this.data;
        var dataset = prepareData(data.result.series, $("#choicesTransactionsPerSecond"));
        var options = this.getOptions();
        prepareOptions(options, data);
        $.plot($("#flotTransactionsPerSecond"), dataset, options);
        // setup overview
        $.plot($("#overviewTransactionsPerSecond"), dataset, prepareOverviewOptions(options));
    }
};

// Transactions per second
function refreshTransactionsPerSecond(fixTimestamps) {
    var infos = transactionsPerSecondInfos;
    prepareSeries(infos.data);
    if(infos.data.result.series.length == 0) {
        setEmptyGraph("#bodyTransactionsPerSecond");
        return;
    }
    if(fixTimestamps) {
        fixTimeStamps(infos.data.result.series, 25200000);
    }
    if(isGraph($("#flotTransactionsPerSecond"))){
        infos.createGraph();
    }else{
        var choiceContainer = $("#choicesTransactionsPerSecond");
        createLegend(choiceContainer, infos);
        infos.createGraph();
        setGraphZoomable("#flotTransactionsPerSecond", "#overviewTransactionsPerSecond");
        $('#footerTransactionsPerSecond .legendColorBox > div').each(function(i){
            $(this).clone().prependTo(choiceContainer.find("li").eq(i));
        });
    }
};

var totalTPSInfos = {
        data: {"result": {"minY": 0.8333333333333334, "minX": 1.79753382E12, "maxY": 0.8333333333333334, "series": [{"data": [[1.79753382E12, 0.8333333333333334]], "isOverall": false, "label": "Transaction-success", "isController": false}, {"data": [], "isOverall": false, "label": "Transaction-failure", "isController": false}], "supportsControllersDiscrimination": true, "granularity": 60000, "maxX": 1.79753382E12, "title": "Total Transactions Per Second"}},
        getOptions: function(){
            return {
                series: {
                    lines: {
                        show: true
                    },
                    points: {
                        show: true
                    }
                },
                xaxis: {
                    mode: "time",
                    timeformat: getTimeFormat(this.data.result.granularity),
                    axisLabel: getElapsedTimeLabel(this.data.result.granularity),
                    axisLabelUseCanvas: true,
                    axisLabelFontSizePixels: 12,
                    axisLabelFontFamily: 'Verdana, Arial',
                    axisLabelPadding: 20,
                },
                yaxis: {
                    axisLabel: "Number of transactions / sec",
                    axisLabelUseCanvas: true,
                    axisLabelFontSizePixels: 12,
                    axisLabelFontFamily: 'Verdana, Arial',
                    axisLabelPadding: 20
                },
                legend: {
                    noColumns: 2,
                    show: true,
                    container: "#legendTotalTPS"
                },
                selection: {
                    mode: 'xy'
                },
                grid: {
                    hoverable: true // IMPORTANT! this is needed for tooltip to
                                    // work
                },
                tooltip: true,
                tooltipOpts: {
                    content: "%s at %x was %y transactions / sec"
                },
                colors: ["#9ACD32", "#FF6347"]
            };
        },
    createGraph: function () {
        var data = this.data;
        var dataset = prepareData(data.result.series, $("#choicesTotalTPS"));
        var options = this.getOptions();
        prepareOptions(options, data);
        $.plot($("#flotTotalTPS"), dataset, options);
        // setup overview
        $.plot($("#overviewTotalTPS"), dataset, prepareOverviewOptions(options));
    }
};

// Total Transactions per second
function refreshTotalTPS(fixTimestamps) {
    var infos = totalTPSInfos;
    // We want to ignore seriesFilter
    prepareSeries(infos.data, false, true);
    if(fixTimestamps) {
        fixTimeStamps(infos.data.result.series, 25200000);
    }
    if(isGraph($("#flotTotalTPS"))){
        infos.createGraph();
    }else{
        var choiceContainer = $("#choicesTotalTPS");
        createLegend(choiceContainer, infos);
        infos.createGraph();
        setGraphZoomable("#flotTotalTPS", "#overviewTotalTPS");
        $('#footerTotalTPS .legendColorBox > div').each(function(i){
            $(this).clone().prependTo(choiceContainer.find("li").eq(i));
        });
    }
};

// Collapse the graph matching the specified DOM element depending the collapsed
// status
function collapse(elem, collapsed){
    if(collapsed){
        $(elem).parent().find(".fa-chevron-up").removeClass("fa-chevron-up").addClass("fa-chevron-down");
    } else {
        $(elem).parent().find(".fa-chevron-down").removeClass("fa-chevron-down").addClass("fa-chevron-up");
        if (elem.id == "bodyBytesThroughputOverTime") {
            if (isGraph($(elem).find('.flot-chart-content')) == false) {
                refreshBytesThroughputOverTime(true);
            }
            document.location.href="#bytesThroughputOverTime";
        } else if (elem.id == "bodyLatenciesOverTime") {
            if (isGraph($(elem).find('.flot-chart-content')) == false) {
                refreshLatenciesOverTime(true);
            }
            document.location.href="#latenciesOverTime";
        } else if (elem.id == "bodyCustomGraph") {
            if (isGraph($(elem).find('.flot-chart-content')) == false) {
                refreshCustomGraph(true);
            }
            document.location.href="#responseCustomGraph";
        } else if (elem.id == "bodyConnectTimeOverTime") {
            if (isGraph($(elem).find('.flot-chart-content')) == false) {
                refreshConnectTimeOverTime(true);
            }
            document.location.href="#connectTimeOverTime";
        } else if (elem.id == "bodyResponseTimePercentilesOverTime") {
            if (isGraph($(elem).find('.flot-chart-content')) == false) {
                refreshResponseTimePercentilesOverTime(true);
            }
            document.location.href="#responseTimePercentilesOverTime";
        } else if (elem.id == "bodyResponseTimeDistribution") {
            if (isGraph($(elem).find('.flot-chart-content')) == false) {
                refreshResponseTimeDistribution();
            }
            document.location.href="#responseTimeDistribution" ;
        } else if (elem.id == "bodySyntheticResponseTimeDistribution") {
            if (isGraph($(elem).find('.flot-chart-content')) == false) {
                refreshSyntheticResponseTimeDistribution();
            }
            document.location.href="#syntheticResponseTimeDistribution" ;
        } else if (elem.id == "bodyActiveThreadsOverTime") {
            if (isGraph($(elem).find('.flot-chart-content')) == false) {
                refreshActiveThreadsOverTime(true);
            }
            document.location.href="#activeThreadsOverTime";
        } else if (elem.id == "bodyTimeVsThreads") {
            if (isGraph($(elem).find('.flot-chart-content')) == false) {
                refreshTimeVsThreads();
            }
            document.location.href="#timeVsThreads" ;
        } else if (elem.id == "bodyCodesPerSecond") {
            if (isGraph($(elem).find('.flot-chart-content')) == false) {
                refreshCodesPerSecond(true);
            }
            document.location.href="#codesPerSecond";
        } else if (elem.id == "bodyTransactionsPerSecond") {
            if (isGraph($(elem).find('.flot-chart-content')) == false) {
                refreshTransactionsPerSecond(true);
            }
            document.location.href="#transactionsPerSecond";
        } else if (elem.id == "bodyTotalTPS") {
            if (isGraph($(elem).find('.flot-chart-content')) == false) {
                refreshTotalTPS(true);
            }
            document.location.href="#totalTPS";
        } else if (elem.id == "bodyResponseTimeVsRequest") {
            if (isGraph($(elem).find('.flot-chart-content')) == false) {
                refreshResponseTimeVsRequest();
            }
            document.location.href="#responseTimeVsRequest";
        } else if (elem.id == "bodyLatenciesVsRequest") {
            if (isGraph($(elem).find('.flot-chart-content')) == false) {
                refreshLatenciesVsRequest();
            }
            document.location.href="#latencyVsRequest";
        }
    }
}

/*
 * Activates or deactivates all series of the specified graph (represented by id parameter)
 * depending on checked argument.
 */
function toggleAll(id, checked){
    var placeholder = document.getElementById(id);

    var cases = $(placeholder).find(':checkbox');
    cases.prop('checked', checked);
    $(cases).parent().children().children().toggleClass("legend-disabled", !checked);

    var choiceContainer;
    if ( id == "choicesBytesThroughputOverTime"){
        choiceContainer = $("#choicesBytesThroughputOverTime");
        refreshBytesThroughputOverTime(false);
    } else if(id == "choicesResponseTimesOverTime"){
        choiceContainer = $("#choicesResponseTimesOverTime");
        refreshResponseTimeOverTime(false);
    }else if(id == "choicesResponseCustomGraph"){
        choiceContainer = $("#choicesResponseCustomGraph");
        refreshCustomGraph(false);
    } else if ( id == "choicesLatenciesOverTime"){
        choiceContainer = $("#choicesLatenciesOverTime");
        refreshLatenciesOverTime(false);
    } else if ( id == "choicesConnectTimeOverTime"){
        choiceContainer = $("#choicesConnectTimeOverTime");
        refreshConnectTimeOverTime(false);
    } else if ( id == "choicesResponseTimePercentilesOverTime"){
        choiceContainer = $("#choicesResponseTimePercentilesOverTime");
        refreshResponseTimePercentilesOverTime(false);
    } else if ( id == "choicesResponseTimePercentiles"){
        choiceContainer = $("#choicesResponseTimePercentiles");
        refreshResponseTimePercentiles();
    } else if(id == "choicesActiveThreadsOverTime"){
        choiceContainer = $("#choicesActiveThreadsOverTime");
        refreshActiveThreadsOverTime(false);
    } else if ( id == "choicesTimeVsThreads"){
        choiceContainer = $("#choicesTimeVsThreads");
        refreshTimeVsThreads();
    } else if ( id == "choicesSyntheticResponseTimeDistribution"){
        choiceContainer = $("#choicesSyntheticResponseTimeDistribution");
        refreshSyntheticResponseTimeDistribution();
    } else if ( id == "choicesResponseTimeDistribution"){
        choiceContainer = $("#choicesResponseTimeDistribution");
        refreshResponseTimeDistribution();
    } else if ( id == "choicesHitsPerSecond"){
        choiceContainer = $("#choicesHitsPerSecond");
        refreshHitsPerSecond(false);
    } else if(id == "choicesCodesPerSecond"){
        choiceContainer = $("#choicesCodesPerSecond");
        refreshCodesPerSecond(false);
    } else if ( id == "choicesTransactionsPerSecond"){
        choiceContainer = $("#choicesTransactionsPerSecond");
        refreshTransactionsPerSecond(false);
    } else if ( id == "choicesTotalTPS"){
        choiceContainer = $("#choicesTotalTPS");
        refreshTotalTPS(false);
    } else if ( id == "choicesResponseTimeVsRequest"){
        choiceContainer = $("#choicesResponseTimeVsRequest");
        refreshResponseTimeVsRequest();
    } else if ( id == "choicesLatencyVsRequest"){
        choiceContainer = $("#choicesLatencyVsRequest");
        refreshLatenciesVsRequest();
    }
    var color = checked ? "black" : "#818181";
    if(choiceContainer != null) {
        choiceContainer.find("label").each(function(){
            this.style.color = color;
        });
    }
}

