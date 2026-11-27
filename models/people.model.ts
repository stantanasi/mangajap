import { createReduxHelpers } from '@/redux/helpers/createReduxHelpers';
import { AppDispatch } from '@/redux/store';
import { model, Schema } from '@stantanasi/jsonapi-client';
import Change from './change.model';
import Staff from './staff.model';

export interface IPeople {
  name: string;
  portrait: string | null;
  biography: string | null;
  height: number | null;
  birthday: Date | null;
  deathday: Date | null;
  createdAt: Date;
  updatedAt: Date;

  staff?: Staff[];
  'anime-staff'?: Staff[];
  'manga-staff'?: Staff[];
  changes?: Change[];
}

export const PeopleSchema = new Schema<IPeople>({
  attributes: {
    name: {},

    portrait: {},

    biography: {},

    height: {},

    birthday: {
      type: Date,
      transform: function (val) {
        return val?.toISOString().slice(0, 10) ?? val;
      },
    },

    deathday: {
      type: Date,
      transform: function (val) {
        return val?.toISOString().slice(0, 10) ?? val;
      },
    },

    createdAt: {
      type: Date,
    },

    updatedAt: {
      type: Date,
    },
  },

  relationships: {
    staff: {},

    'anime-staff': {},

    'manga-staff': {},

    changes: {},
  },
});


class People extends model<IPeople>(PeopleSchema) {

  static redux = {
    ...createReduxHelpers<IPeople, typeof People>(People).register('peoples'),
    sync: (dispatch: AppDispatch, people: People) => {
      dispatch(People.redux.actions.saveOne(people));
    },
  };


  get age(): number | null {
    if (!this.birthday) return null;

    const date = this.deathday ?? new Date();

    const years = date.getFullYear() - this.birthday.getFullYear();
    const monthDiff = date.getMonth() - this.birthday.getMonth();
    const dayDiff = date.getDate() - this.birthday.getDate();

    if (monthDiff < 0 || (monthDiff === 0 && dayDiff < 0)) {
      return years - 1;
    }

    return years;
  }
}

People.register('peoples');

export default People;
