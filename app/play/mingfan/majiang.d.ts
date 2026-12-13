declare module "@kobalab/majiang-core" {
  export class Shoupai {
    constructor(tiles:string[]);
    zimo(tile:string):Shoupai;
  }
  export const Util:{
    tingpai(hand:Shoupai):string[];
    xiangting(hand:Shoupai):number;
    hule_param(options:{menfeng:number; zhuangfeng:number; lizhi:number; baopai:string[]; fubaopai:string[]}):unknown;
    hule(hand:Shoupai,ron:string|null,param:unknown):{
      hupai?:{name:string;fanshu:string|number}[];
      fanshu:number;fu:number;defen:number;fenpei:number[];damanguan?:number;
    }|undefined;
  };
}
