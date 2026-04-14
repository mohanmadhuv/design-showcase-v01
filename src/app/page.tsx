import { getPersonalDetails, getProjectsByOrder } from '@/lib/data-loader';
import { Navbar } from '@/components/Navbar';
import { HomePage } from '@/components/HomePage';
import { ReactElement } from 'react';

export default async function Home(): Promise<ReactElement> {
  const personal = await getPersonalDetails();
  const projects = await getProjectsByOrder();

  return (
    <>
      <Navbar personal={personal} />
      <HomePage personal={personal} projects={projects} />
    </>
  );
}
